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

  const TR_MAP = { 'ç': 'c', 'Ç': 'C', 'ğ': 'g', 'Ğ': 'G', 'ı': 'i', 'İ': 'I', 'ö': 'o', 'Ö': 'O', 'ş': 's', 'Ş': 'S', 'ü': 'u', 'Ü': 'U', 'â': 'a', 'Â': 'A', 'î': 'i', 'Î': 'I', 'û': 'u', 'Û': 'U' };
  const toAscii = (s) => s.replace(/[çÇğĞıİöÖşŞüÜâÂîÎûÛ]/g, (c) => TR_MAP[c]);

  function slugify(s) {
    return toAscii(s)
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  const OPS = {
    upper: (s) => s.toLocaleUpperCase('tr-TR'),
    lower: (s) => s.toLocaleLowerCase('tr-TR'),
    title: (s) => s.toLocaleLowerCase('tr-TR').replace(/(^|\s)(\S)/g, (m, p, c) => p + c.toLocaleUpperCase('tr-TR')),
    sentence: (s) => s.toLocaleLowerCase('tr-TR').replace(/(^\s*\S|(?<=[.!?]\s+)\S)/g, (c) => c.toLocaleUpperCase('tr-TR')),
    trim: (s) => s.split('\n').map((l) => l.replace(/[ \t]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim(),
    slug: slugify,
    ascii: toAscii,
    dedupe: (s) => [...new Set(s.split('\n').map((l) => l.trim()).filter(Boolean))].join('\n'),
    sortAsc: (s) => s.split('\n').filter((l) => l.trim()).sort((a, b) => a.localeCompare(b, 'tr')).join('\n'),
    sortDesc: (s) => s.split('\n').filter((l) => l.trim()).sort((a, b) => b.localeCompare(a, 'tr')).join('\n'),
    reverse: (s) => s.split('\n').reverse().join('\n'),
    json: (s) => JSON.stringify(JSON.parse(s), null, 2),
    jsonMin: (s) => JSON.stringify(JSON.parse(s)),
    base64: (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))),
    base64dec: (s) => new TextDecoder().decode(Uint8Array.from(atob(s.trim()), (c) => c.charCodeAt(0))),
    quotes: (s) => s.replace(/[“”„]/g, '"').replace(/[‘’‚]/g, "'").replace(/[–—]/g, '-').replace(/\u00A0/g, ' ')
  };

  function apply(op) {
    const src = $('input').value;
    if (!src.trim()) { toast('Önce metin gir.'); return; }
    try {
      const out = OPS[op](src);
      $('output').value = out;
      $('note').textContent = `Uygulandı: ${op}`;
      $('note').className = 'status-line ok';
      stats();
    } catch (e) {
      $('output').value = '';
      $('note').textContent = op.startsWith('json')
        ? 'Geçerli JSON değil: ' + e.message
        : op === 'base64dec' ? 'Geçerli Base64 değil.' : 'İşlem yapılamadı.';
      $('note').className = 'status-line bad';
    }
  }

  function stats() {
    const src = $('input').value;
    const words = src.trim() ? src.trim().split(/\s+/).length : 0;
    const sentences = (src.match(/[.!?…]+/g) || []).length;
    const lines = src ? src.split('\n').length : 0;
    const reading = Math.ceil(words / 200);
    $('liveStats').textContent = `${src.length} karakter · ${words} kelime`;
    const outLen = $('output').value.length;
    $('outStats').textContent = outLen ? `${outLen} karakter` : '';
    $('stats').innerHTML = [
      ['Karakter', src.length],
      ['Kelime', words],
      ['Cümle', sentences],
      ['Satır', lines],
      ['Okuma süresi', reading + ' dk'],
      ['Boşluksuz', src.replace(/\s/g, '').length]
    ].map(([k, v]) => `<div class="stat-box"><strong>${v}</strong><span>${k}</span></div>`).join('');
  }

  document.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', () => apply(b.dataset.op)));
  $('input').addEventListener('input', stats);
  $('clearBtn').addEventListener('click', () => { $('input').value = ''; $('output').value = ''; $('note').textContent = ''; stats(); });
  $('pasteBtn').addEventListener('click', async () => {
    try { $('input').value = await navigator.clipboard.readText(); stats(); }
    catch { toast('Panoya erişilemedi.'); }
  });
  $('copyBtn').addEventListener('click', async () => {
    if (!$('output').value) return;
    try { await navigator.clipboard.writeText($('output').value); toast('Kopyalandı.'); }
    catch { toast('Kopyalanamadı.'); }
  });
  $('downloadBtn').addEventListener('click', () => {
    if (!$('output').value) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([$('output').value], { type: 'text/plain;charset=utf-8' }));
    a.download = 'metin-' + Date.now() + '.txt';
    a.click();
  });

  stats();
})();
