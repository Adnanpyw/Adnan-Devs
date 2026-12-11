(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const RATES_KEY = 'birim_fx_rates_v1';
  const LIVE_KEY = 'birim_fx_live_v1';
  const HISTORY_KEY = 'birim_fx_history_v1';
  const APP_VERSION = '2026-12-11-piyasa-kur-1';
  const REFRESH_MS = 10000;
  const HISTORY_MAX_AGE = 24 * 60 * 60 * 1000;
  // 24 saatten yeni kayıt yoksa değişim, o günkü Frankfurter kuruyla hesaplanır.
  const DAILY_KEY = (code) => `birim_fx_day_v2_${code}`;
  // Canlı kur kaynakları (hepsi CORS destekli, anahtarsız). Sırayla denenir:
  //   1. currency-api (fawazahmed0) — her gün güncellenir, 200+ para birimi
  //   2. open.er-api.com — günlük referans
  //   3. frankfurter.dev (ECB) — yedek
  // Piyasa (serbest piyasa) kurları: Google'ın gösterdiği kurla aynı sınıf.
  // TCMB/banka gişe kurları değil, gerçek alım-satım piyasası.
  const MARKET_SOURCES = [
    {
      name: 'piyasa (truncgil)',
      url: 'https://finance.truncgil.com/api/today.json',
      parse(data) {
        const r = data && data.Rates;
        if (!r || !r.USD) return null;
        const val = (o) => {
          if (!o) return NaN;
          const v = Number(String(o.Selling ?? o.Sell ?? '').replace(',', '.'));
          return Number.isFinite(v) && v > 0 ? v : NaN;
        };
        const out = {};
        Object.keys(DEFAULT_RATES).forEach((code) => {
          if (code === 'TRY') return;
          const v = val(r[code]);
          if (Number.isFinite(v)) out[code] = v;
        });
        return Object.keys(out).length >= 2 ? out : null;
      }
    }
  ];

  const FX_SOURCES = [
    {
      name: 'currency-api',
      url: 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/try.json',
      parse(data) {
        const r = data && data.try;
        if (!r) return null;
        const out = {};
        Object.keys(r).forEach((code) => { out[code.toUpperCase()] = 1 / Number(r[code]); });
        return out;
      }
    },
    {
      name: 'open.er-api.com',
      url: 'https://open.er-api.com/v6/latest/TRY',
      parse(data) {
        if (!data || (data.base_code || data.base) !== 'TRY' || !data.rates) return null;
        const out = {};
        Object.entries(data.rates).forEach(([code, perTry]) => { out[code] = 1 / Number(perTry); });
        return out;
      }
    },
    {
      name: 'frankfurter.dev',
      url: 'https://api.frankfurter.dev/v1/latest?base=TRY&symbols=USD,EUR,GBP,CHF,JPY,AED,SAR',
      parse(data) {
        if (!data || !data.rates) return null;
        const out = {};
        Object.entries(data.rates).forEach(([code, perTry]) => { out[code] = 1 / Number(perTry); });
        return out;
      }
    }
  ];

  /* ---------------------------- birim tabloları ------------------------ */
  // factor: 1 birim = factor * taban birim
  const UNITS = {
    uzunluk: {
      label: 'Uzunluk',
      base: 'metre',
      units: {
        'Milimetre (mm)': 0.001,
        'Santimetre (cm)': 0.01,
        'Metre (m)': 1,
        'Kilometre (km)': 1000,
        'İnç (in)': 0.0254,
        'Ayak (ft)': 0.3048,
        'Yarda (yd)': 0.9144,
        'Mil (mi)': 1609.344,
        'Deniz mili (nmi)': 1852
      }
    },
    agirlik: {
      label: 'Ağırlık',
      base: 'kilogram',
      units: {
        'Miligram (mg)': 0.000001,
        'Gram (g)': 0.001,
        'Kilogram (kg)': 1,
        'Ton (t)': 1000,
        'Ons (oz)': 0.028349523125,
        'Pound (lb)': 0.45359237,
        'Taş (st)': 6.35029318
      }
    },
    sicaklik: {
      label: 'Sıcaklık',
      base: 'santigrat',
      special: true,
      units: { 'Santigrat (°C)': 'C', 'Fahrenhayt (°F)': 'F', 'Kelvin (K)': 'K' }
    },
    alan: {
      label: 'Alan',
      base: 'metrekare',
      units: {
        'Milimetre kare (mm²)': 0.000001,
        'Santimetre kare (cm²)': 0.0001,
        'Metre kare (m²)': 1,
        'Kilometre kare (km²)': 1000000,
        'Hektar (ha)': 10000,
        'Dönüm (1000 m²)': 1000,
        'Ayak kare (ft²)': 0.09290304,
        'Yarda kare (yd²)': 0.83612736,
        'Akre (ac)': 4046.8564224
      }
    },
    hacim: {
      label: 'Hacim',
      base: 'litre',
      units: {
        'Mililitre (ml)': 0.001,
        'Santilitre (cl)': 0.01,
        'Litre (L)': 1,
        'Metreküp (m³)': 1000,
        'Çay kaşığı (5 ml)': 0.005,
        'Yemek kaşığı (15 ml)': 0.015,
        'Su bardağı (200 ml)': 0.2,
        'Galon (ABD)': 3.785411784,
        'Galon (İng)': 4.54609
      }
    },
    hiz: {
      label: 'Hız',
      base: 'm/s',
      units: {
        'Metre/saniye (m/s)': 1,
        'Kilometre/saat (km/s)': 0.2777777778,
        'Mil/saat (mph)': 0.44704,
        'Deniz mili/saat (kn)': 0.5144444444,
        'Ayak/saniye (ft/s)': 0.3048
      }
    },
    veri: {
      label: 'Veri',
      base: 'bayt',
      units: {
        'Bayt (B)': 1,
        'Kilobayt (KB)': 1024,
        'Megabayt (MB)': 1048576,
        'Gigabayt (GB)': 1073741824,
        'Terabayt (TB)': 1099511627776,
        'Kilobit (kbit)': 128,
        'Megabit (Mbit)': 131072
      }
    }
  };

  // Yedek (çevrimdışı) kurlar: 11 Aralık 2026, open.er-api.com. Canlı veri gelince
  // bunların yerine gerçek kurlar kullanılır; bayat sabit değer gösterme.
  const DEFAULT_RATES = { TRY: 1, USD: 51.21, EUR: 55.50, GBP: 66.42, CHF: 59.67, JPY: 0.318, AED: 13.95, SAR: 13.64 };
  const CURRENCY_NAMES = { TRY: 'Türk Lirası', USD: 'ABD Doları', EUR: 'Euro', GBP: 'İngiliz Sterlini', CHF: 'İsviçre Frangı', JPY: 'Japon Yeni', AED: 'BAE Dirhemi', SAR: 'Suudi Riyali' };

  let activeCat = 'uzunluk';
  let rates = loadRates();
  let liveState = loadLive();
  let manualOverride = (() => { try { return !!localStorage.getItem(RATES_KEY); } catch { return false; } })();
  let fxTimer = null;
  let fxInFlight = false;

  /* ------------------------------ yardımcılar ------------------------- */
  function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => t.classList.add('hidden'), 2400);
  }

  function num(text) {
    if (text === null || text === undefined) return NaN;
    const cleaned = String(text).trim().replace(/\s/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.');
    const v = Number(cleaned);
    return Number.isFinite(v) ? v : NaN;
  }

  function fmt(value, decimals) {
    if (!Number.isFinite(value)) return '—';
    const abs = Math.abs(value);
    if (abs !== 0 && (abs < 0.000001 || abs >= 1e12)) return value.toExponential(4).replace('.', ',');
    const d = decimals !== undefined ? decimals : abs >= 1000 ? 2 : abs >= 1 ? 4 : 6;
    return value.toLocaleString('tr-TR', { maximumFractionDigits: d });
  }

  function loadRates() {
    try {
      const raw = localStorage.getItem(RATES_KEY);
      if (!raw) return { ...DEFAULT_RATES };
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_RATES, ...parsed };
    } catch {
      return { ...DEFAULT_RATES };
    }
  }

  /* ------------------------- canlı kur yardımcıları -------------------- */
  // Kaynaklar 1 TRY = ? döviz verir; uygulama 1 döviz = ? TRY tutar.
  function loadLive() {
    try {
      const raw = localStorage.getItem(LIVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.rates ? parsed : null;
    } catch {
      return null;
    }
  }

  function saveLive(next) {
    liveState = next;
    try { localStorage.setItem(LIVE_KEY, JSON.stringify(next)); } catch { /* yoksay */ }
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      const cutoff = Date.now() - HISTORY_MAX_AGE;
      const clean = {};
      Object.entries(parsed || {}).forEach(([code, points]) => {
        const kept = (Array.isArray(points) ? points : [])
          .filter((p) => Array.isArray(p) && p[0] >= cutoff && Number.isFinite(p[1]));
        if (kept.length) clean[code] = kept;
      });
      return clean;
    } catch {
      return {};
    }
  }

  // Her ölçümde son 24 saatin geçmişine bir nokta ekler.
  function pushHistory(nextRates) {
    const history = loadHistory();
    const now = Date.now();
    Object.entries(nextRates).forEach(([code, value]) => {
      if (code === 'TRY' || !Number.isFinite(value) || value <= 0) return;
      const points = history[code] || [];
      const last = points[points.length - 1];
      if (last && now - last[0] < 30000 && last[1] === value) return;
      points.push([now, value]);
      history[code] = points.slice(-600);
    });
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); } catch { /* yoksay */ }
  }

  // 24 saatlik değişim: en eski noktaya (yoksa bir önceki ölçüme) göre.
  function change24h(code) {
    const history = loadHistory();
    const points = history[code];
    const current = rates[code];
    if (!Number.isFinite(current) || current <= 0) return null;
    let base = null;
    if (points && points.length > 1) {
      base = points[0][1];
    } else if (liveState && liveState.previous && Number.isFinite(liveState.previous[code])) {
      base = liveState.previous[code];
    }
    if (!base || base <= 0 || base === current) return null;
    const diff = current - base;
    return { diff, pct: (diff / base) * 100, base };
  }

  /* ------------------- dünkü kur (Frankfurter geçmişi) ---------------- */
  // Cihazda 24 saatlik kayıt yoksa, dünkü resmî kuru tek sefer çekip saklarız;
  // böylece siteyi ilk kez açan da yeşil/kırmızı değişimi görür.
  function yesterdayIso() {
    const d = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  }

  function cachedDay(code) {
    try {
      const raw = localStorage.getItem(DAILY_KEY(code));
      if (!raw) return null;
      const p = JSON.parse(raw);
      if (!p || p.date !== yesterdayIso() || !Number.isFinite(p.rate) || p.rate <= 0) return null;
      return p.rate;
    } catch {
      return null;
    }
  }

  // Yaklaşık (EUR çaprazından türetilmiş) taban mı?
  function isApproxDay(code) {
    try {
      const raw = localStorage.getItem(DAILY_KEY(code));
      if (!raw) return false;
      const p = JSON.parse(raw);
      return !!p && p.exact === false;
    } catch {
      return false;
    }
  }

  async function fetchDayRates() {
    const day = yesterdayIso();
    const need = Object.keys(DEFAULT_RATES).filter((c) => c !== 'TRY' && cachedDay(c) === null);
    if (!need.length) return;

    const save = (ratesObj, exact) => {
      let saved = 0;
      Object.entries(ratesObj || {}).forEach(([code, perTry]) => {
        if (!Number.isFinite(perTry) || perTry <= 0) return;
        // Yaklaşık kayıt, elimizdeki kesin kaydın üzerine yazmasın
        if (!exact && cachedDay(code) !== null && !isApproxDay(code)) return;
        try {
          localStorage.setItem(DAILY_KEY(code), JSON.stringify({ date: day, rate: 1 / perTry, exact: !!exact }));
          saved++;
        } catch { /* yoksay */ }
      });
      return saved;
    };

    // 1) Doğrudan TRY tabanlı geçmiş (en geniş para birimi listesi)
    try {
      const res = await fetch(`https://api.frankfurter.dev/v1/${day}?base=TRY&symbols=${need.join(',')}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        // Kaynak yalnızca birkaç para birimi dönebilir; eksik kalanlar için devam et
        save(data && data.rates, true);
        if (!need.some((c) => cachedDay(c) === null)) return;
      }
    } catch { /* sıradaki yöntem */ }

    // 2) EUR tabanlı geçmiş → TRY çapraz kuru (ECB: AED/SAR kapsam dışı)
    try {
      const res = await fetch(`https://api.frankfurter.dev/v1/${day}?base=EUR&symbols=TRY`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const tryPerEur = data && data.rates && Number(data.rates.TRY);
      if (!Number.isFinite(tryPerEur) || tryPerEur <= 0) return;
      const todayTryPerEur = rates.EUR;
      if (!Number.isFinite(todayTryPerEur) || todayTryPerEur <= 0) return;
      // ECB geçmişi yalnızca TRY/EUR verir; diğerleri için EUR'nun dünkü hareketini uygula
      const shift = tryPerEur / todayTryPerEur;
      const approx = {};
      need.forEach((code) => { approx[code] = (1 / rates[code]) * shift; });
      save(approx, false);
    } catch { /* geçmiş kur alınamadı */ }
  }

  // Değişim tabanı: önce cihazdaki 24 saatlik kayıtlar, sonra dünkü resmî kur.
  function baseRate(code) {
    const ch = change24h(code);
    if (ch) return ch.base;
    return cachedDay(code);
  }

  /* -------------------------- sıcaklık formülleri ---------------------- */
  function tempToC(value, unit) {
    if (unit === 'C') return value;
    if (unit === 'F') return (value - 32) * 5 / 9;
    return value - 273.15; // K
  }
  function tempFromC(c, unit) {
    if (unit === 'C') return c;
    if (unit === 'F') return c * 9 / 5 + 32;
    return c + 273.15;
  }

  /* --------------------------- birim dönüşümü -------------------------- */
  function convert(cat, value, from, to) {
    const def = UNITS[cat];
    if (!def || !Number.isFinite(value)) return NaN;
    if (def.special) {
      return tempFromC(tempToC(value, def.units[from]), def.units[to]);
    }
    const f = def.units[from];
    const t = def.units[to];
    if (!f || !t) return NaN;
    return (value * f) / t;
  }

  function fillUnitSelects(cat, keepFrom, keepTo) {
    const def = UNITS[cat];
    const names = Object.keys(def.units);
    const fromSel = $('fromUnit');
    const toSel = $('toUnit');
    fromSel.innerHTML = '';
    toSel.innerHTML = '';
    names.forEach((n) => {
      fromSel.add(new Option(n, n));
      toSel.add(new Option(n, n));
    });
    fromSel.value = names.includes(keepFrom) ? keepFrom : names[0];
    toSel.value = names.includes(keepTo) ? keepTo : (names[1] || names[0]);
    $('unitTitle').textContent = def.label;
  }

  function renderAllResults(value, fromUnit) {
    const def = UNITS[activeCat];
    const box = $('allResults');
    if (!Number.isFinite(value)) {
      box.innerHTML = '';
      return;
    }
    const rows = Object.keys(def.units)
      .filter((u) => u !== fromUnit)
      .map((u) => `<div class="all-row"><span>${u}</span><strong>${fmt(convert(activeCat, value, fromUnit, u))}</strong></div>`)
      .join('');
    box.innerHTML = rows;
  }

  function updateConversion() {
    const value = num($('fromValue').value);
    const from = $('fromUnit').value;
    const to = $('toUnit').value;
    const result = convert(activeCat, value, from, to);
    $('toValue').value = Number.isFinite(result) ? fmt(result, 8) : '';
    renderAllResults(value, from);
  }

  /* -------------------------------- sekmeler --------------------------- */
  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeCat = tab.dataset.cat;
      document.querySelectorAll('.tab').forEach((t) => {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      const isFx = activeCat === 'kur';
      const isFuel = activeCat === 'yakit';
      $('unitPanel').classList.toggle('hidden', isFx || isFuel);
      $('fxPanel').classList.toggle('hidden', !isFx);
      $('fuelPanel').classList.toggle('hidden', !isFuel);
      if (isFx) {
        renderFx();
        // Sekme ilk kez açıldığında elde canlı veri yoksa hemen çek
        if (!liveState) fetchLiveRates();
      }
      if (!isFx && !isFuel) {
        fillUnitSelects(activeCat);
        updateConversion();
      }
    });
  });

  $('fromValue').addEventListener('input', updateConversion);
  $('fromUnit').addEventListener('change', updateConversion);
  $('toUnit').addEventListener('change', updateConversion);
  $('swapBtn').addEventListener('click', () => {
    const f = $('fromUnit').value;
    $('fromUnit').value = $('toUnit').value;
    $('toUnit').value = f;
    const out = $('toValue').value;
    if (out) $('fromValue').value = out.replace(/\./g, '').replace(',', '.');
    updateConversion();
  });

  $('copyResultBtn').addEventListener('click', async () => {
    const text = $('toValue').value;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast('Sonuç kopyalandı.');
    } catch {
      showToast('Pano izni verilemedi.');
    }
  });

  /* --------------------------------- döviz ----------------------------- */
  function renderFx() {
    const fromSel = $('fxFrom');
    const toSel = $('fxTo');
    if (!fromSel.options.length) {
      Object.keys(DEFAULT_RATES).forEach((code) => {
        fromSel.add(new Option(`${code} — ${CURRENCY_NAMES[code]}`, code));
        toSel.add(new Option(`${code} — ${CURRENCY_NAMES[code]}`, code));
      });
      fromSel.value = 'USD';
      toSel.value = 'TRY';
    }
    renderRateGrid();
    renderFxBadge();
    updateFx();
  }

  function changeHtml(code) {
    const current = rates[code];
    const base = baseRate(code);
    if (!Number.isFinite(current) || !base || base <= 0 || base === current) {
      return '<span class="chg flat" title="24 saatlik değişim için henüz veri yok">—</span>';
    }
    const diff = current - base;
    const pct = (diff / base) * 100;
    const up = diff > 0;
    const cls = up ? 'up' : diff < 0 ? 'down' : 'flat';
    const arrow = up ? '▲' : diff < 0 ? '▼' : '•';
    const sign = up ? '+' : '';
    const approx = isApproxDay(code) && !change24h(code) ? '~' : '';
    return `<span class="chg ${cls}" title="24 saatte ${approx}${sign}${fmt(diff, 4)} ₺${approx ? ' (yaklaşık)' : ''}">${arrow} ${approx}${sign}${fmt(pct, 2)}%</span>`;
  }

  function renderRateGrid() {
    $('rateGrid').innerHTML = Object.keys(DEFAULT_RATES).map((code) => `
      <label class="rate-item">
        <span class="rate-top"><span>${code}</span>${changeHtml(code)}</span>
        <input type="text" inputmode="decimal" data-rate="${code}" value="${String(rates[code]).replace('.', ',')}" />
      </label>`).join('');
    renderChangeStrip();
  }

  // Döviz panelindeki yeşil/kırmızı 24 saatlik değişim kartları
  function renderChangeStrip() {
    const box = $('fxChanges');
    if (!box) return;
    box.innerHTML = Object.keys(DEFAULT_RATES)
      .filter((code) => code !== 'TRY')
      .map((code) => `<div class="chg-card">
        <span class="chg-code">${code}</span>
        <span class="chg-rate">${fmt(rates[code], 4)} ₺</span>
        ${changeHtml(code)}
      </div>`).join('');
  }

  function renderFxBadge() {
    const badge = $('fxBadge');
    if (!badge) return;
    if (manualOverride) {
      badge.textContent = 'Elle girilen kurlar kullanılıyor (canlı güncelleme duraklatıldı)';
      badge.className = 'muted tiny';
      return;
    }
    if (!liveState) {
      badge.textContent = 'Yedek kurlar — canlı veri yükleniyor…';
      badge.className = 'muted tiny';
      return;
    }
    const when = new Date(liveState.updatedAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    if (Date.now() - liveState.updatedAt > 120000) {
      badge.textContent = `Canlı kur: son güncelleme ${when} · bağlantı bekleniyor`;
      badge.className = 'muted tiny';
    } else {
      const src = liveState.source ? ` · ${liveState.source}` : '';
      badge.textContent = `Canlı kur · ${when}${src} · 10 sn'de bir`;
      badge.className = 'tiny live-badge';
    }
  }

  // Canlı kurları çeker: currency-api (ana), open.er-api.com, frankfurter.dev (yedek).
  async function fetchLiveRates() {
    if (fxInFlight) return false;
    fxInFlight = true;
    const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error('zaman aşımı')), ms));

    for (const src of [...MARKET_SOURCES, ...FX_SOURCES]) {
      try {
        const res = await Promise.race([fetch(src.url, { cache: 'no-store' }), timeout(8000)]);
        if (!res.ok) continue;
        const parsed = src.parse(await res.json());
        if (!parsed) continue;

        const next = { TRY: 1 };
        Object.keys(DEFAULT_RATES).forEach((code) => {
          if (code === 'TRY') return;
          let v = Number(parsed[code]);
          if (!Number.isFinite(v) || v <= 0) return;
          // Bazı kaynaklar JPY'yi 100 birim üzerinden verir; 1 birime indir
          if (code === 'JPY' && v < 0.05) v *= 100;
          next[code] = v;
        });
        if (Object.keys(next).length < 3) continue;

        const previous = (liveState && liveState.rates) || null;
        pushHistory(next);
        if (manualOverride) {
          // Elle girilen kurlar korunur; sadece durum bilgisi güncellenir
          saveLive({ rates: next, previous, updatedAt: Date.now(), source: src.name });
          renderFxBadge();
          fxInFlight = false;
          return true;
        }
        saveLive({ rates: next, previous, updatedAt: Date.now(), source: src.name });
        rates = { ...next };
        try { localStorage.removeItem(RATES_KEY); } catch { /* yoksay */ }
        renderRateGrid();
        renderFxBadge();
        updateFx();
        fxInFlight = false;
        return true;
      } catch {
        /* sıradaki kaynağı dene */
      }
    }

    fxInFlight = false;
    renderFxBadge();
    const note = $('fxNote');
    if (note && !liveState) {
      note.textContent = 'Canlı kura ulaşılamadı; yedek kurlar gösteriliyor. İnternet bağlantısını kontrol et.';
    }
    return false;
  }

  function startLiveLoop() {
    fetchDayRates().then(() => { renderRateGrid(); });
    fetchLiveRates();
    if (fxTimer) clearInterval(fxTimer);
    fxTimer = setInterval(() => {
      if (document.hidden) return; // sekme arkada kalınca boşa istek atma
      fetchLiveRates();
    }, REFRESH_MS);
  }

  function updateFx() {
    const amount = num($('fxAmount').value);
    const from = $('fxFrom').value;
    const to = $('fxTo').value;
    if (!Number.isFinite(amount) || !rates[from] || !rates[to]) {
      $('fxResult').textContent = '—';
      return;
    }
    const tryAmount = amount * rates[from];
    const result = tryAmount / rates[to];
    $('fxResult').textContent = `${fmt(result, 2)} ${to}`;
    const stamp = liveState
      ? ` · canlı kur ${new Date(liveState.updatedAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
      : ' · yedek kur (canlı veri bekleniyor)';
    $('fxNote').textContent = `1 ${from} = ${fmt(rates[from] / rates[to], 4)} ${to}${stamp}`;
  }

  $('fxAmount').addEventListener('input', updateFx);
  $('fxFrom').addEventListener('change', updateFx);
  $('fxTo').addEventListener('change', () => { updateFx(); renderChangeStrip(); });

  $('saveRatesBtn').addEventListener('click', () => {
    const next = { ...rates };
    let bad = false;
    document.querySelectorAll('[data-rate]').forEach((input) => {
      const v = num(input.value);
      if (!Number.isFinite(v) || v <= 0) { bad = true; return; }
      next[input.dataset.rate] = v;
    });
    if (bad) {
      showToast('Geçersiz kur var; 0’dan büyük sayı gir.');
      return;
    }
    rates = next;
    manualOverride = true;
    try {
      localStorage.setItem(RATES_KEY, JSON.stringify(rates));
      showToast('Kurlar kaydedildi. Canlı güncelleme duraklatıldı.');
    } catch {
      showToast('Kurlar kaydedilemedi.');
    }
    renderRateGrid();
    renderFxBadge();
    updateFx();
  });

  $('resetRatesBtn').addEventListener('click', () => {
    try { localStorage.removeItem(RATES_KEY); } catch { /* yoksay */ }
    try { localStorage.removeItem(LIVE_KEY); } catch { /* yoksay */ }
    try { localStorage.removeItem(HISTORY_KEY); } catch { /* yoksay */ }
    liveState = null;
    manualOverride = false;
    rates = { ...DEFAULT_RATES };
    renderRateGrid();
    renderFxBadge();
    updateFx();
    startLiveLoop();
    showToast('Referans kurlara dönüldü; canlı kur yeniden çekiliyor.');
  });

  const refreshBtn = $('refreshFxBtn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', async () => {
      refreshBtn.disabled = true;
      const ok = await fetchLiveRates();
      refreshBtn.disabled = false;
      showToast(ok ? 'Kurlar güncellendi.' : 'Canlı kura ulaşılamadı; son bilinen kurlar kullanılıyor.');
    });
  }

  // Sekmeye geri dönünce hemen tazele
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - ((liveState && liveState.updatedAt) || 0) > REFRESH_MS) fetchLiveRates();
  });

  /* ------------------------------ yakıt ------------------------------- */
  function updateFuel() {
    const km = num($('fuelDistance').value);
    const cons = num($('fuelConsumption').value);
    const price = num($('fuelPrice').value);
    const people = Math.max(1, Math.round(num($('fuelPeople').value)) || 1);

    if (![km, cons, price].every(Number.isFinite) || km <= 0 || cons <= 0 || price <= 0) {
      $('fuelResult').textContent = '—';
      return;
    }
    const liters = (km * cons) / 100;
    const cost = liters * price;
    const perKm = cost / km;
    $('fuelResult').innerHTML =
      `Toplam ${fmt(cost, 2)} ₺ · ${fmt(liters, 2)} litre · km başına ${fmt(perKm, 2)} ₺` +
      (people > 1 ? ` · kişi başı ${fmt(cost / people, 2)} ₺` : '');
  }

  ['fuelDistance', 'fuelConsumption', 'fuelPrice', 'fuelPeople'].forEach((id) => {
    $(id).addEventListener('input', updateFuel);
  });

  /* ------------------------------- başlat ------------------------------ */
  fillUnitSelects('uzunluk');
  updateConversion();
  $('fxNote').textContent = '';

  // Canlı kur: son bilinen değeri hemen göster, sonra 10 sn'de bir yenile
  if (liveState && liveState.rates) rates = { ...liveState.rates };
  renderRateGrid();
  renderFxBadge();
  updateFx();
  startLiveLoop();
  window.__BIRIM_SURUM__ = APP_VERSION;
})();
