(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  let mode = 'diff';

  const iso = (d) => d.toISOString().slice(0, 10);
  const parse = (v) => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };
  const DAY = 86400000;
  const dayDiff = (a, b) => Math.round((b - a) / DAY);
  const fmt = (n) => n.toLocaleString('tr-TR');

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.add('hidden'), 2200);
  }

  function setResult(big, sub, boxes) {
    $('result').textContent = big;
    $('resultSub').textContent = sub || '';
    $('resultDetail').innerHTML = (boxes || [])
      .map(([k, v]) => `<div class="stat-box"><strong>${v}</strong><span>${k}</span></div>`).join('');
  }

  function calcDiff() {
    if (!$('diffStart').value || !$('diffEnd').value) { toast('İki tarihi de seç.'); return; }
    let a = parse($('diffStart').value), b = parse($('diffEnd').value);
    const swapped = a > b;
    if (swapped) [a, b] = [b, a];
    let days = dayDiff(a, b);
    if ($('diffIncludeEnd').checked) days += 1;
    const weeks = Math.floor(days / 7), rest = days % 7;
    setResult(`${fmt(days)} gün`, swapped ? '(tarihler yer değiştirildi)' : `${iso(a)} → ${iso(b)}`, [
      ['Hafta', `${weeks} hafta ${rest} gün`],
      ['Saat', fmt(days * 24)],
      ['Dakika', fmt(days * 1440)],
      ['Ay (ort.)', (days / 30.4375).toFixed(1)],
      ['Yıl (ort.)', (days / 365.25).toFixed(2)]
    ]);
  }

  function calcAge() {
    if (!$('birthDate').value) { toast('Doğum tarihini seç.'); return; }
    const birth = parse($('birthDate').value);
    const at = $('ageAt').value ? parse($('ageAt').value) : new Date();
    if (at < birth) { toast('Hesaplama tarihi doğumdan önce olamaz.'); return; }
    let years = at.getFullYear() - birth.getFullYear();
    let months = at.getMonth() - birth.getMonth();
    let days = at.getDate() - birth.getDate();
    if (days < 0) {
      months--;
      days += new Date(at.getFullYear(), at.getMonth(), 0).getDate();
    }
    if (months < 0) { years--; months += 12; }
    const totalDays = dayDiff(birth, at);
    const next = new Date(at.getFullYear(), birth.getMonth(), birth.getDate());
    if (next < at) next.setFullYear(next.getFullYear() + 1);
    const toBirthday = dayDiff(new Date(at.getFullYear(), at.getMonth(), at.getDate()), next);
    setResult(`${years} yaşında`, `${years} yıl ${months} ay ${days} gün`, [
      ['Toplam gün', fmt(totalDays)],
      ['Toplam hafta', fmt(Math.floor(totalDays / 7))],
      ['Sonraki yaş günü', toBirthday === 0 ? 'Bugün!' : toBirthday + ' gün'],
      ['Doğum günü', birth.toLocaleDateString('tr-TR')]
    ]);
  }

  function calcWork() {
    if (!$('workStart').value || !$('workEnd').value) { toast('İki tarihi de seç.'); return; }
    let a = parse($('workStart').value), b = parse($('workEnd').value);
    if (a > b) [a, b] = [b, a];
    const holidays = new Set(($('holidays').value || '').split('\n').map((s) => s.trim()).filter(Boolean));
    const satWork = $('workSat').checked, sunWork = $('workSun').checked;
    let total = 0, work = 0, holidayHit = 0;
    for (let d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) {
      total++;
      const dow = d.getDay();
      const isHoliday = holidays.has(iso(d));
      if (isHoliday) holidayHit++;
      const weekend = (dow === 0 && !sunWork) || (dow === 6 && !satWork);
      if (!weekend && !isHoliday) work++;
    }
    setResult(`${fmt(work)} iş günü`, `${total} takvim günü içinde`, [
      ['Tatil günü', holidayHit],
      ['Hafta sonu', total - work - holidayHit],
      ['Hafta', (work / 5).toFixed(1)],
      ['Saat (8s)', fmt(work * 8)]
    ]);
  }

  let timer = null;
  function calcCountdown() {
    if (!$('targetDate').value) { toast('Hedef tarihi seç.'); return; }
    const target = new Date($('targetDate').value + 'T' + ($('targetTime').value || '00:00') + ':00');
    clearInterval(timer);
    const tick = () => {
      const now = new Date();
      const ms = target - now;
      if (ms <= 0) {
        setResult('Süre doldu', target.toLocaleString('tr-TR') + ' geçmişte kaldı — ileri bir tarih seç', []);
        clearInterval(timer);
        return;
      }
      const days = Math.floor(ms / DAY);
      const hours = Math.floor((ms % DAY) / 3600000);
      const mins = Math.floor((ms % 3600000) / 60000);
      const secs = Math.floor((ms % 60000) / 1000);
      setResult(`${days} gün ${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
        target.toLocaleString('tr-TR') + ' tarihine kalan', [
          ['Toplam saat', fmt(Math.floor(ms / 3600000))],
          ['Toplam dakika', fmt(Math.floor(ms / 60000))],
          ['Hafta', Math.floor(days / 7)]
        ]);
    };
    tick();
    timer = setInterval(tick, 1000);
  }

  function calc() {
    if (mode === 'diff') calcDiff();
    else if (mode === 'age') calcAge();
    else if (mode === 'work') calcWork();
    else calcCountdown();
  }

  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      mode = tab.dataset.mode;
      document.querySelectorAll('.tab').forEach((t) => {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      ['diff', 'age', 'work', 'countdown'].forEach((m) => {
        $('mode' + m[0].toUpperCase() + m.slice(1)).classList.toggle('hidden', m !== mode);
      });
      if (mode !== 'countdown') clearInterval(timer);
      calc();
    });
  });

  $('calcBtn').addEventListener('click', calc);
  $('todayBtn').addEventListener('click', () => {
    const t = iso(new Date());
    ['diffEnd', 'ageAt', 'workEnd', 'targetDate'].forEach((id) => { $(id).value = t; });
    calc();
  });

  // Türkiye resmî tatilleri (2026) — yaklaşanları listele
  const HOLIDAYS_2026 = [
    ['2026-01-01', 'Yılbaşı'],
    ['2026-03-20', 'Ramazan Bayramı 1. gün'],
    ['2026-03-21', 'Ramazan Bayramı 2. gün'],
    ['2026-03-22', 'Ramazan Bayramı 3. gün'],
    ['2026-04-23', 'Ulusal Egemenlik ve Çocuk Bayramı'],
    ['2026-05-01', 'Emek ve Dayanışma Günü'],
    ['2026-05-19', 'Atatürk\'ü Anma, Gençlik ve Spor Bayramı'],
    ['2026-05-27', 'Kurban Bayramı 1. gün'],
    ['2026-05-28', 'Kurban Bayramı 2. gün'],
    ['2026-05-29', 'Kurban Bayramı 3. gün'],
    ['2026-05-30', 'Kurban Bayramı 4. gün'],
    ['2026-07-15', 'Demokrasi ve Millî Birlik Günü'],
    ['2026-08-30', 'Zafer Bayramı'],
    ['2026-10-29', 'Cumhuriyet Bayramı'],
    ['2027-01-01', 'Yılbaşı']
  ];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const upcoming = HOLIDAYS_2026
    .map(([d, n]) => ({ d: parse(d), n }))
    .filter((x) => x.d >= today)
    .sort((a, b) => a.d - b.d)
    .slice(0, 5);
  $('upcoming').innerHTML = upcoming.length
    ? upcoming.map((x) => {
      const left = dayDiff(today, x.d);
      return `<div class="upcoming-row"><span class="up-name">${x.n}</span>
        <span class="muted tiny">${x.d.toLocaleDateString('tr-TR')}</span>
        <strong>${left === 0 ? 'Bugün' : left + ' gün'}</strong></div>`;
    }).join('')
    : '<span class="muted tiny">Yaklaşan tatil bulunamadı.</span>';

  // Başlangıç değerleri
  const now = iso(new Date());
  $('diffStart').value = now;
  $('diffEnd').value = now;
  $('ageAt').value = now;
  $('workStart').value = now;
  $('workEnd').value = now;
  $('targetDate').value = now;
  calc();
})();
