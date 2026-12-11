(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  let files = [];
  let results = [];

  const MIME_EXT = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'image/bmp': 'bmp',
    'image/avif': 'avif',
    'image/svg+xml': 'svg'
  };
  // Ekranda gösterilen biçim adı (dosya uzantısından farklı olabilir)
  const MIME_LABEL = {
    'image/jpeg': 'JPEG',
    'image/png': 'PNG',
    'image/webp': 'WebP',
    'image/gif': 'GIF',
    'image/bmp': 'BMP',
    'image/avif': 'AVIF',
    'image/svg+xml': 'SVG'
  };
  const label = (mime) => MIME_LABEL[mime] || 'PNG';

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.add('hidden'), 2200);
  }

  const fmtSize = (b) => b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(1) + ' KB' : (b / 1048576).toFixed(2) + ' MB';
  const baseName = (name) => name.replace(/\.[^.]+$/, '');

  function targetMime(sourceMime) {
    const sel = $('format').value;
    if (sel === 'keep') {
      // GIF/BMP/AVIF/SVG tarayıcıda kodlanamaz; PNG'ye düş
      if (['image/jpeg', 'image/png', 'image/webp'].includes(sourceMime)) return sourceMime;
      return 'image/png';
    }
    return sel;
  }

  function extFor(mime) { return MIME_EXT[mime] || 'png'; }

  function addFiles(list) {
    const incoming = Array.from(list).filter((f) => f.type.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp|avif|svg)$/i.test(f.name));
    if (!incoming.length) { toast('Görsel dosyası seçilmedi.'); return; }
    files = files.concat(incoming);
    $('status').textContent = `${files.length} görsel hazır. "Dönüştür" düğmesine bas.`;
    $('status').className = 'status-line ok';
  }

  async function loadBitmap(file) {
    // SVG ve bazı biçimler createImageBitmap ile açılmayabilir; img ile yedekle
    try {
      return await createImageBitmap(file);
    } catch {
      const url = URL.createObjectURL(file);
      try {
        const img = await new Promise((res, rej) => {
          const el = new Image();
          el.onload = () => res(el);
          el.onerror = () => rej(new Error('decode'));
          el.src = url;
        });
        return img;
      } finally {
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    }
  }

  async function processOne(file) {
    const sourceMime = file.type || 'image/png';
    const outMime = targetMime(sourceMime);
    const bitmap = await loadBitmap(file);
    const srcW = bitmap.width || bitmap.naturalWidth;
    const srcH = bitmap.height || bitmap.naturalHeight;

    const maxSide = Number($('maxSide').value);
    let w = srcW, h = srcH;
    if (maxSide && Math.max(w, h) > maxSide) {
      const ratio = maxSide / Math.max(w, h);
      w = Math.max(1, Math.round(w * ratio));
      h = Math.max(1, Math.round(h * ratio));
    }

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (outMime === 'image/jpeg') {
      // JPEG saydamlık desteklemez: arka planı doldur (yoksa siyah olur)
      if ($('transparentWhite').checked) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      }
    }
    ctx.drawImage(bitmap, 0, 0, w, h);
    if (bitmap.close) bitmap.close();

    const quality = Number($('quality').value) / 100;
    const blob = await new Promise((res) => canvas.toBlob(res, outMime, outMime === 'image/png' ? undefined : quality));
    if (!blob) throw new Error('encode');
    // canvas.toBlob istenen biçimi desteklemezse PNG'ye düşer; gerçek türü blob'dan al
    const realMime = blob.type || outMime;
    return {
      name: file.name,
      sourceMime,
      outMime: realMime,
      originalSize: file.size,
      size: blob.size,
      srcW, srcH, w, h,
      resized: w !== srcW || h !== srcH,
      blob,
      url: URL.createObjectURL(blob)
    };
  }

  async function run() {
    if (!files.length) { toast('Önce görsel seç.'); return; }
    $('processBtn').disabled = true;
    $('status').textContent = 'Dönüştürülüyor…';
    $('status').className = 'status-line';
    results.forEach((r) => r.url && URL.revokeObjectURL(r.url));
    results = [];
    for (const f of files) {
      try {
        results.push(await processOne(f));
      } catch {
        results.push({ name: f.name, error: true, originalSize: f.size, sourceMime: f.type });
      }
    }
    render();
    $('processBtn').disabled = false;
    const okCount = results.filter((r) => !r.error).length;
    $('status').textContent = `${okCount}/${files.length} görsel dönüştürüldü.`;
    $('status').className = okCount ? 'status-line ok' : 'status-line bad';
  }

  function render() {
    $('listCard').classList.remove('hidden');
    $('results').innerHTML = results.map((r, i) => {
      if (r.error) {
        return `<div class="result-row"><span class="name">${r.name}</span><span class="status-line bad">Dönüştürülemedi (desteklenmeyen dosya)</span></div>`;
      }
      const diff = r.originalSize > 0 ? Math.round((1 - r.size / r.originalSize) * 100) : 0;
      const diffText = diff > 0
        ? `%${diff} küçüldü`
        : diff < 0
          ? `%${Math.abs(diff) > 999 ? '999+' : Math.abs(diff)} büyüdü`
          : 'aynı boyut';
      const fromExt = label(r.sourceMime);
      const toExt = label(r.outMime);
      return `<div class="result-row">
        <img src="${r.url}" alt="" class="thumb" />
        <div class="meta">
          <span class="name">${baseName(r.name)}.${extFor(r.outMime)}</span>
          <span class="muted tiny">${fromExt} → <strong>${toExt}</strong> · ${r.w}×${r.h}${r.resized ? ` (${r.srcW}×${r.srcH} küçültüldü)` : ''}</span>
          <span class="muted tiny">${fmtSize(r.originalSize)} → <strong>${fmtSize(r.size)}</strong> · ${diffText}</span>
        </div>
        <button class="btn btn-secondary" data-dl="${i}" type="button">İndir</button>
      </div>`;
    }).join('');

    const ok = results.filter((r) => !r.error);
    const totalIn = ok.reduce((a, r) => a + r.originalSize, 0);
    const totalOut = ok.reduce((a, r) => a + r.size, 0);
    $('totalSaved').textContent = totalIn
      ? `${ok.length} dosya · ${fmtSize(totalIn)} → ${fmtSize(totalOut)}`
      : '';
    $('downloadAllBtn').disabled = !ok.length;

    document.querySelectorAll('[data-dl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = results[Number(btn.dataset.dl)];
        const a = document.createElement('a');
        a.href = r.url;
        a.download = `${baseName(r.name)}.${extFor(r.outMime)}`;
        a.click();
      });
    });
  }

  // --- Olaylar ---
  $('dropZone').addEventListener('click', () => $('fileInput').click());
  $('fileInput').addEventListener('change', (e) => addFiles(e.target.files));
  ['dragenter', 'dragover'].forEach((ev) => $('dropZone').addEventListener(ev, (e) => {
    e.preventDefault(); $('dropZone').classList.add('over');
  }));
  ['dragleave', 'drop'].forEach((ev) => $('dropZone').addEventListener(ev, (e) => {
    e.preventDefault(); $('dropZone').classList.remove('over');
  }));
  $('dropZone').addEventListener('drop', (e) => addFiles(e.dataTransfer.files));

  $('quality').addEventListener('input', () => { $('qualityLabel').textContent = $('quality').value; });
  $('processBtn').addEventListener('click', run);

  document.querySelectorAll('.preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      $('format').value = btn.dataset.to;
      if (btn.dataset.side !== undefined) $('maxSide').value = btn.dataset.side;
      const label = btn.textContent.trim();
      $('presetNote').textContent = `${label} seçildi — görselleri ekleyip "Dönüştür"e bas.`;
      $('presetNote').className = 'status-line ok';
      if (files.length) run();
    });
  });

  $('clearBtn').addEventListener('click', () => {
    results.forEach((r) => r.url && URL.revokeObjectURL(r.url));
    files = [];
    results = [];
    $('fileInput').value = '';
    $('results').innerHTML = '';
    $('listCard').classList.add('hidden');
    $('status').textContent = '';
    $('downloadAllBtn').disabled = true;
  });

  $('downloadAllBtn').addEventListener('click', async () => {
    const zip = new JSZip();
    const used = new Set();
    results.filter((r) => !r.error).forEach((r) => {
      let name = `${baseName(r.name)}.${extFor(r.outMime)}`;
      let n = 2;
      while (used.has(name)) name = `${baseName(r.name)}-${n++}.${extFor(r.outMime)}`;
      used.add(name);
      zip.file(name, r.blob);
    });
    const blob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'donusturulmus-gorseller.zip';
    a.click();
    toast('ZIP indirildi.');
  });
})();
