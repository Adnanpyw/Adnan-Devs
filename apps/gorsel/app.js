(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  let files = [];
  let results = [];

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.add('hidden'), 2200);
  }

  const fmtSize = (b) => b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(1) + ' KB' : (b / 1048576).toFixed(2) + ' MB';
  const extOf = (type) => type === 'image/webp' ? 'webp' : type === 'image/png' ? 'png' : 'jpg';

  function addFiles(list) {
    const incoming = Array.from(list).filter((f) => f.type.startsWith('image/'));
    if (!incoming.length) { toast('Görsel dosyası seçilmedi.'); return; }
    files = files.concat(incoming);
    $('status').textContent = `${files.length} görsel hazır. "Sıkıştır" düğmesine bas.`;
    $('status').className = 'status-line ok';
  }

  async function processOne(file) {
    const bitmap = await createImageBitmap(file);
    const maxSide = Number($('maxSide').value);
    let w = bitmap.width, h = bitmap.height;
    if (maxSide && Math.max(w, h) > maxSide) {
      const ratio = maxSide / Math.max(w, h);
      w = Math.round(w * ratio);
      h = Math.round(h * ratio);
    }
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close && bitmap.close();
    const format = $('format').value;
    const quality = Number($('quality').value) / 100;
    const blob = await new Promise((res) => canvas.toBlob(res, format, format === 'image/png' ? undefined : quality));
    return { name: file.name, originalSize: file.size, size: blob.size, w, h, blob, url: URL.createObjectURL(blob) };
  }

  async function run() {
    if (!files.length) { toast('Önce görsel seç.'); return; }
    $('processBtn').disabled = true;
    $('status').textContent = 'İşleniyor…';
    $('status').className = 'status-line';
    results.forEach((r) => URL.revokeObjectURL(r.url));
    results = [];
    for (const f of files) {
      try {
        results.push(await processOne(f));
      } catch {
        results.push({ name: f.name, error: true, originalSize: f.size });
      }
    }
    render();
    $('processBtn').disabled = false;
    const okCount = results.filter((r) => !r.error).length;
    $('status').textContent = `${okCount}/${files.length} görsel işlendi.`;
    $('status').className = 'status-line ok';
  }

  function render() {
    $('listCard').classList.remove('hidden');
    const ext = extOf($('format').value);
    $('results').innerHTML = results.map((r, i) => {
      if (r.error) {
        return `<div class="result-row"><span class="name">${r.name}</span><span class="status-line bad">İşlenemedi</span></div>`;
      }
      const saved = r.originalSize > 0 ? Math.max(0, Math.round((1 - r.size / r.originalSize) * 100)) : 0;
      return `<div class="result-row">
        <img src="${r.url}" alt="" class="thumb" />
        <div class="meta">
          <span class="name">${r.name}</span>
          <span class="muted tiny">${r.w}×${r.h} · ${fmtSize(r.originalSize)} → <strong>${fmtSize(r.size)}</strong> · %${saved} küçüldü</span>
        </div>
        <button class="btn btn-secondary" data-dl="${i}" type="button">İndir</button>
      </div>`;
    }).join('');

    const totalIn = results.filter((r) => !r.error).reduce((a, r) => a + r.originalSize, 0);
    const totalOut = results.filter((r) => !r.error).reduce((a, r) => a + r.size, 0);
    $('totalSaved').textContent = totalIn ? `${fmtSize(totalIn)} → ${fmtSize(totalOut)} · %${Math.round((1 - totalOut / totalIn) * 100)} tasarruf` : '';
    $('downloadAllBtn').disabled = !results.some((r) => !r.error);

    document.querySelectorAll('[data-dl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = results[Number(btn.dataset.dl)];
        const a = document.createElement('a');
        a.href = r.url;
        a.download = r.name.replace(/\.[^.]+$/, '') + '-' + (extOf($('format').value)) + '.' + ext;
        a.click();
      });
    });
  }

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
  $('clearBtn').addEventListener('click', () => {
    files = []; results = [];
    $('results').innerHTML = '';
    $('listCard').classList.add('hidden');
    $('status').textContent = '';
    $('downloadAllBtn').disabled = true;
  });

  $('downloadAllBtn').addEventListener('click', async () => {
    const zip = new JSZip();
    const ext = extOf($('format').value);
    results.filter((r) => !r.error).forEach((r) => {
      zip.file(r.name.replace(/\.[^.]+$/, '') + '-' + ext + '.' + ext, r.blob);
    });
    const blob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sikistirilmis-gorseller.zip';
    a.click();
    toast('ZIP indirildi.');
  });
})();
