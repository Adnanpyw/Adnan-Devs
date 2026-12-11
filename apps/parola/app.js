(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.add('hidden'), 2000);
  }

  // Kriptografik rastgele sayı (modulo sapması olmadan)
  function randInt(max) {
    const limit = Math.floor(0xFFFFFFFF / max) * max;
    const buf = new Uint32Array(1);
    let v;
    do {
      crypto.getRandomValues(buf);
      v = buf[0];
    } while (v >= limit);
    return v % max;
  }

  const SETS = {
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lower: 'abcdefghijklmnopqrstuvwxyz',
    digit: '0123456789',
    symbol: '!@#$%^&*()-_=+[]{};:,.?/'
  };
  const AMBIGUOUS = /[lIO01]/g;

  function activeSets() {
    const out = [];
    if ($('useUpper').checked) out.push(SETS.upper);
    if ($('useLower').checked) out.push(SETS.lower);
    if ($('useDigit').checked) out.push(SETS.digit);
    if ($('useSymbol').checked) out.push(SETS.symbol);
    return out;
  }

  function generate() {
    const len = Number($('length').value);
    const sets = activeSets();
    if (!sets.length) {
      $('output').textContent = 'En az bir karakter grubu seç.';
      return '';
    }
    let pool = sets.join('');
    if ($('noAmbiguous').checked) {
      pool = pool.replace(AMBIGUOUS, '');
      for (let i = 0; i < sets.length; i++) sets[i] = sets[i].replace(AMBIGUOUS, '');
    }
    if (!pool.length) { $('output').textContent = 'Karakter kalmadı; ayarları değiştir.'; return ''; }

    const chars = [];
    if ($('requireEach').checked && len >= sets.length) {
      sets.forEach((s) => chars.push(s[randInt(s.length)]));
    }
    while (chars.length < len) chars.push(pool[randInt(pool.length)]);
    // Karıştır (Fisher-Yates)
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
  }

  function entropy(pw, poolSize) {
    if (!pw) return 0;
    return Math.round(pw.length * Math.log2(poolSize));
  }

  function render() {
    const pw = generate();
    $('output').textContent = pw || (activeSets().length ? '—' : 'En az bir karakter grubu seç.');
    $('lenLabel').textContent = $('length').value;
    if (!pw) {
      $('entropyBadge').textContent = '—';
      $('strengthFill').style.width = '0%';
      $('strengthText').textContent = '';
      return;
    }

    let poolSize = activeSets().join('').length;
    if ($('noAmbiguous').checked) poolSize = activeSets().join('').replace(AMBIGUOUS, '').length;
    const bits = entropy(pw, poolSize);
    $('entropyBadge').textContent = `≈ ${bits} bit entropi`;

    const pct = Math.min(100, Math.round((bits / 128) * 100));
    const fill = $('strengthFill');
    fill.style.width = pct + '%';
    fill.style.background = bits >= 90 ? '#4ade80' : bits >= 60 ? '#facc15' : '#f87171';
    $('strengthText').textContent = bits >= 90 ? 'Çok güçlü' : bits >= 60 ? 'Güçlü' : bits >= 40 ? 'Orta — uzunluğu artır' : 'Zayıf';
    $('strengthText').className = 'status-line ' + (bits >= 60 ? 'ok' : 'bad');
  }

  // Hatırlanabilir cümle-parola (EFF kısa listesi)
  const WORDS = ('elma kedi masa deniz kalem bulut tarla nehir kuzey güneş yıldız orman taş yol kitap cam kapı saat renk ses ışık toprak ateş su hava kar yağmur rüzgar dağ ova ada köprü tren uçak gemi balık kuş arı çiçek yaprak dal kök tohum meyve ekmek tuz şeker bal süt çay kahve fincan tabak kaşık çatal bıçak tencere soba halı yastık yatak oda pencere çatı bahçe duvar sokak şehir köy ülke dünya gökyüzü ay gezegen yörünge roket motor tekerlek pedal zincir anahtar kilit sandık kutu çanta cüzdan defter kalemlik silgi cetvel makas ip düğüm tahta metal demir bakır altın gümüş para pul kart mektup zarf damga posta haber gazete dergi roman şiir şarkı nota ritim dans oyun top takım kale kalkan kılıç ok yay mızrak bayrak davul kaval saz gitar piyano keman flüt boru zil çan').split(' ');

  function phrase() {
    const words = [];
    const n = 4 + randInt(3); // 4-6 kelime
    for (let i = 0; i < n; i++) words.push(WORDS[randInt(WORDS.length)]);
    const num = randInt(90) + 10;
    const sym = '!@#$%&*'[randInt(7)];
    const pw = words.join('-') + '-' + num + sym;
    $('output').textContent = pw;
    const bits = Math.round(n * Math.log2(WORDS.length) + Math.log2(90) + Math.log2(7));
    $('entropyBadge').textContent = `≈ ${bits} bit entropi`;
    $('strengthFill').style.width = Math.min(100, Math.round((bits / 128) * 100)) + '%';
    $('strengthFill').style.background = bits >= 60 ? '#4ade80' : '#facc15';
    $('strengthText').textContent = 'Hatırlanabilir cümle-parola · ' + n + ' kelime';
    $('strengthText').className = 'status-line ok';
    $('phraseNote').textContent = `Kelime havuzu: ${WORDS.length} kelime`;
    return pw;
  }

  $('copyBtn').addEventListener('click', async () => {
    const text = $('output').textContent;
    if (!text || text === '—') return;
    try {
      await navigator.clipboard.writeText(text);
      toast('Parola kopyalandı. 30 sn içinde pano temizlenir.');
      setTimeout(async () => {
        try {
          const now = await navigator.clipboard.readText();
          if (now === text) await navigator.clipboard.writeText('');
        } catch { /* izin yok */ }
      }, 30000);
    } catch {
      toast('Kopyalanamadı; elle seçip kopyala.');
    }
  });

  $('regenBtn').addEventListener('click', render);
  $('phraseBtn').addEventListener('click', phrase);
  ['length', 'useUpper', 'useLower', 'useDigit', 'useSymbol', 'noAmbiguous', 'requireEach'].forEach((id) => {
    $(id).addEventListener('input', render);
    $(id).addEventListener('change', render);
  });

  render();
})();
