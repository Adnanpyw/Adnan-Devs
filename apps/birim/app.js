(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const RATES_KEY = 'birim_fx_rates_v1';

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

  const DEFAULT_RATES = { TRY: 1, USD: 42.5, EUR: 49.8, GBP: 57.4, CHF: 52.9, JPY: 0.28, AED: 11.6, SAR: 11.3 };
  const CURRENCY_NAMES = { TRY: 'Türk Lirası', USD: 'ABD Doları', EUR: 'Euro', GBP: 'İngiliz Sterlini', CHF: 'İsviçre Frangı', JPY: 'Japon Yeni', AED: 'BAE Dirhemi', SAR: 'Suudi Riyali' };

  let activeCat = 'uzunluk';
  let rates = loadRates();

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
      if (isFx) renderFx();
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
    updateFx();
  }

  function renderRateGrid() {
    $('rateGrid').innerHTML = Object.keys(DEFAULT_RATES).map((code) => `
      <label class="rate-item">
        <span>${code}</span>
        <input type="text" inputmode="decimal" data-rate="${code}" value="${String(rates[code]).replace('.', ',')}" />
      </label>`).join('');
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
    $('fxNote').textContent = `1 ${from} = ${fmt(rates[from] / rates[to], 4)} ${to}`;
  }

  $('fxAmount').addEventListener('input', updateFx);
  $('fxFrom').addEventListener('change', updateFx);
  $('fxTo').addEventListener('change', updateFx);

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
    try {
      localStorage.setItem(RATES_KEY, JSON.stringify(rates));
      showToast('Kurlar kaydedildi.');
    } catch {
      showToast('Kurlar kaydedilemedi.');
    }
    updateFx();
  });

  $('resetRatesBtn').addEventListener('click', () => {
    rates = { ...DEFAULT_RATES };
    try { localStorage.removeItem(RATES_KEY); } catch { /* yoksay */ }
    renderRateGrid();
    updateFx();
    showToast('Referans kurlara dönüldü.');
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
})();
