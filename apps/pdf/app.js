(() => {
  'use strict';

  const { PDFDocument, degrees, StandardFonts, rgb } = window.PDFLib;

  const $ = (id) => document.getElementById(id);

  /* ---------------------------- yardımcılar ---------------------------- */
  function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => t.classList.add('hidden'), 3000);
  }

  function setStatus(id, msg, tone) {
    const el = $(id);
    el.textContent = msg || '';
    el.className = `status-line${tone ? ` ${tone}` : ''}`;
  }

  function formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  }

  function readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(new Uint8Array(reader.result));
      reader.onerror = () => reject(new Error(`${file.name} okunamadı.`));
      reader.readAsArrayBuffer(file);
    });
  }

  function download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function baseName(name) {
    return (name || 'belge').replace(/\.pdf$/i, '');
  }

  // "1-3, 5, 8-10" → [0,1,2,4,7,8,9] (0 tabanlı, tekrarsız, sıralı)
  function parseRanges(text, total) {
    const clean = String(text || '').trim();
    if (!clean) return Array.from({ length: total }, (_, i) => i);
    const out = new Set();
    clean.split(/[,;]/).forEach((part) => {
      const p = part.trim();
      if (!p) return;
      const m = p.match(/^(\d+)\s*-\s*(\d+)$/);
      if (m) {
        let a = parseInt(m[1], 10);
        let b = parseInt(m[2], 10);
        if (a > b) [a, b] = [b, a];
        for (let i = a; i <= b; i += 1) if (i >= 1 && i <= total) out.add(i - 1);
      } else if (/^\d+$/.test(p)) {
        const n = parseInt(p, 10);
        if (n >= 1 && n <= total) out.add(n - 1);
      } else {
        throw new Error(`Geçersiz aralık: "${p}"`);
      }
    });
    if (!out.size) throw new Error('Geçerli sayfa aralığı seçilmedi.');
    return Array.from(out).sort((x, y) => x - y);
  }

  // Aralıkları gruplara ayır: "1-3,5" → [[0,1,2],[4]]
  function parseRangeGroups(text, total) {
    const clean = String(text || '').trim();
    if (!clean) return [Array.from({ length: total }, (_, i) => i)];
    const groups = [];
    clean.split(/[,;]/).forEach((part) => {
      const p = part.trim();
      if (!p) return;
      const m = p.match(/^(\d+)\s*-\s*(\d+)$/);
      if (m) {
        let a = parseInt(m[1], 10);
        let b = parseInt(m[2], 10);
        if (a > b) [a, b] = [b, a];
        const g = [];
        for (let i = a; i <= b; i += 1) if (i >= 1 && i <= total) g.push(i - 1);
        if (g.length) groups.push(g);
      } else if (/^\d+$/.test(p)) {
        const n = parseInt(p, 10);
        if (n >= 1 && n <= total) groups.push([n - 1]);
      } else {
        throw new Error(`Geçersiz aralık: "${p}"`);
      }
    });
    if (!groups.length) throw new Error('Geçerli sayfa aralığı seçilmedi.');
    return groups;
  }

  async function copyPages(srcDoc, indices) {
    const out = await PDFDocument.create();
    const pages = await out.copyPages(srcDoc, indices);
    pages.forEach((p) => out.addPage(p));
    out.setProducer('Adnan Devs PDF Araçları');
    return out;
  }

  async function loadPdf(file) {
    const bytes = await readFile(file);
    try {
      return await PDFDocument.load(bytes, { ignoreEncryption: true });
    } catch {
      throw new Error(`${file.name} açılamadı (şifreli veya bozuk olabilir).`);
    }
  }

  /* ------------------------------- sekmeler ---------------------------- */
  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach((t) => {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      document.querySelectorAll('.tool-panel').forEach((p) => {
        p.classList.toggle('hidden', p.dataset.panel !== tab.dataset.tab);
      });
    });
  });

  /* ------------------------------ birleştir ---------------------------- */
  let mergeFiles = [];

  function renderMergeList() {
    const list = $('mergeList');
    list.innerHTML = '';
    mergeFiles.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'file-row';
      li.draggable = true;
      li.dataset.idx = String(idx);

      const grip = document.createElement('span');
      grip.className = 'grip';
      grip.textContent = '⠿';

      const info = document.createElement('span');
      info.className = 'file-info';
      info.innerHTML = `<strong>${escapeHtml(item.file.name)}</strong>
        <span class="muted tiny">${formatSize(item.file.size)}${item.pages ? ` · ${item.pages} sayfa` : ''}</span>`;

      const up = document.createElement('button');
      up.className = 'btn btn-ghost small';
      up.type = 'button';
      up.textContent = '↑';
      up.title = 'Yukarı taşı';
      up.disabled = idx === 0;
      up.addEventListener('click', () => {
        [mergeFiles[idx - 1], mergeFiles[idx]] = [mergeFiles[idx], mergeFiles[idx - 1]];
        renderMergeList();
      });

      const down = document.createElement('button');
      down.className = 'btn btn-ghost small';
      down.type = 'button';
      down.textContent = '↓';
      down.title = 'Aşağı taşı';
      down.disabled = idx === mergeFiles.length - 1;
      down.addEventListener('click', () => {
        [mergeFiles[idx + 1], mergeFiles[idx]] = [mergeFiles[idx], mergeFiles[idx + 1]];
        renderMergeList();
      });

      const del = document.createElement('button');
      del.className = 'btn btn-danger small';
      del.type = 'button';
      del.textContent = 'Kaldır';
      del.addEventListener('click', () => {
        mergeFiles.splice(idx, 1);
        renderMergeList();
      });

      li.append(grip, info, up, down, del);

      li.addEventListener('dragstart', (e) => {
        li.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(idx));
      });
      li.addEventListener('dragend', () => li.classList.remove('dragging'));
      li.addEventListener('dragover', (e) => {
        e.preventDefault();
        li.classList.add('drop-target');
      });
      li.addEventListener('dragleave', () => li.classList.remove('drop-target'));
      li.addEventListener('drop', (e) => {
        e.preventDefault();
        li.classList.remove('drop-target');
        const from = Number(e.dataTransfer.getData('text/plain'));
        const to = idx;
        if (Number.isNaN(from) || from === to) return;
        const [moved] = mergeFiles.splice(from, 1);
        mergeFiles.splice(to, 0, moved);
        renderMergeList();
      });

      list.appendChild(li);
    });

    $('mergeBtn').disabled = mergeFiles.length < 2;
    if (mergeFiles.length === 0) setStatus('mergeStatus', '');
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  async function addMergeFiles(fileList) {
    const files = Array.from(fileList).filter((f) => /\.pdf$/i.test(f.name) || f.type === 'application/pdf');
    if (!files.length) {
      showToast('Yalnızca PDF dosyaları eklenebilir.');
      return;
    }
    setStatus('mergeStatus', 'Dosyalar okunuyor…');
    for (const file of files) {
      try {
        const doc = await PDFDocument.load(await readFile(file), { ignoreEncryption: true });
        mergeFiles.push({ file, pages: doc.getPageCount() });
      } catch {
        showToast(`${file.name} açılamadı, atlandı.`);
      }
    }
    renderMergeList();
    const totalPages = mergeFiles.reduce((s, f) => s + (f.pages || 0), 0);
    setStatus('mergeStatus', `${mergeFiles.length} dosya · ${totalPages} sayfa hazır.`, 'ok');
  }

  $('mergeInput').addEventListener('change', (e) => {
    addMergeFiles(e.target.files);
    e.target.value = '';
  });
  $('mergeDrop').addEventListener('dragover', (e) => {
    e.preventDefault();
    $('mergeDrop').classList.add('over');
  });
  $('mergeDrop').addEventListener('dragleave', () => $('mergeDrop').classList.remove('over'));
  $('mergeDrop').addEventListener('drop', (e) => {
    e.preventDefault();
    $('mergeDrop').classList.remove('over');
    addMergeFiles(e.dataTransfer.files);
  });
  $('mergeClear').addEventListener('click', () => {
    mergeFiles = [];
    renderMergeList();
    setStatus('mergeStatus', 'Liste temizlendi.');
  });

  $('mergeBtn').addEventListener('click', async () => {
    const btn = $('mergeBtn');
    btn.disabled = true;
    setStatus('mergeStatus', 'Birleştiriliyor…');
    try {
      const out = await PDFDocument.create();
      for (const item of mergeFiles) {
        const src = await PDFDocument.load(await readFile(item.file), { ignoreEncryption: true });
        const pages = await out.copyPages(src, src.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      }
      out.setProducer('Adnan Devs PDF Araçları');
      out.setCreationDate(new Date());
      const bytes = await out.save();
      const name = `birlesik-${new Date().toISOString().slice(0, 10)}.pdf`;
      download(new Blob([bytes], { type: 'application/pdf' }), name);
      setStatus('mergeStatus', `${out.getPageCount()} sayfalık PDF indirildi.`, 'ok');
      showToast('Birleştirme tamamlandı.');
    } catch (err) {
      setStatus('mergeStatus', err.message || 'Birleştirme başarısız.', 'bad');
    } finally {
      btn.disabled = mergeFiles.length < 2;
    }
  });

  /* --------------------------------- ayır ------------------------------ */
  let splitFile = null;
  let splitDoc = null;

  $('splitInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      splitDoc = await loadPdf(file);
      splitFile = file;
      const n = splitDoc.getPageCount();
      $('splitInfo').textContent = `${file.name} · ${n} sayfa · ${formatSize(file.size)}`;
      $('splitInfo').className = 'status-line ok';
      $('splitRanges').placeholder = `1-${n}`;
      $('splitBtn').disabled = false;
    } catch (err) {
      splitDoc = null;
      $('splitBtn').disabled = true;
      setStatus('splitInfo', err.message, 'bad');
    }
  });

  $('splitBtn').addEventListener('click', async () => {
    if (!splitDoc) return;
    const btn = $('splitBtn');
    btn.disabled = true;
    setStatus('splitStatus', 'Ayırılıyor…');
    try {
      const total = splitDoc.getPageCount();
      const mode = $('splitMode').value;
      const base = baseName(splitFile.name);

      if (mode === 'pages') {
        if (!window.JSZip) throw new Error('ZIP oluşturucu yüklenemedi.');
        const zip = new window.JSZip();
        for (let i = 0; i < total; i += 1) {
          const single = await copyPages(splitDoc, [i]);
          const bytes = await single.save();
          zip.file(`${base}-sayfa-${String(i + 1).padStart(2, '0')}.pdf`, bytes);
        }
        const blob = await zip.generateAsync({ type: 'blob' });
        download(blob, `${base}-sayfalar.zip`);
        setStatus('splitStatus', `${total} ayrı PDF ZIP olarak indirildi.`, 'ok');
      } else if (mode === 'single') {
        const idx = parseRanges($('splitRanges').value, total);
        const doc = await copyPages(splitDoc, idx);
        const bytes = await doc.save();
        download(new Blob([bytes], { type: 'application/pdf' }), `${base}-secili.pdf`);
        setStatus('splitStatus', `${idx.length} sayfa indirildi.`, 'ok');
      } else {
        if (!window.JSZip) throw new Error('ZIP oluşturucu yüklenemedi.');
        const groups = parseRangeGroups($('splitRanges').value, total);
        if (groups.length < 2) throw new Error('Bu biçim için en az iki aralık gir (örn: 1-3, 4-6).');
        const zip = new window.JSZip();
        for (let g = 0; g < groups.length; g += 1) {
          const doc = await copyPages(splitDoc, groups[g]);
          const bytes = await doc.save();
          const first = groups[g][0] + 1;
          const last = groups[g][groups[g].length - 1] + 1;
          zip.file(`${base}-${String(g + 1).padStart(2, '0')}-s${first}-${last}.pdf`, bytes);
        }
        const blob = await zip.generateAsync({ type: 'blob' });
        download(blob, `${base}-parcalar.zip`);
        setStatus('splitStatus', `${groups.length} parça ZIP olarak indirildi.`, 'ok');
      }
      showToast('Ayırma tamamlandı.');
    } catch (err) {
      setStatus('splitStatus', err.message || 'Ayırma başarısız.', 'bad');
    } finally {
      btn.disabled = !splitDoc;
    }
  });

  /* ------------------------------- döndür ------------------------------ */
  let rotateDoc = null;
  let rotateFile = null;

  $('rotateInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      rotateDoc = await loadPdf(file);
      rotateFile = file;
      $('rotateInfo').textContent = `${file.name} · ${rotateDoc.getPageCount()} sayfa`;
      $('rotateInfo').className = 'status-line ok';
      $('rotateBtn').disabled = false;
    } catch (err) {
      rotateDoc = null;
      $('rotateBtn').disabled = true;
      setStatus('rotateInfo', err.message, 'bad');
    }
  });

  $('rotateBtn').addEventListener('click', async () => {
    if (!rotateDoc) return;
    const btn = $('rotateBtn');
    btn.disabled = true;
    setStatus('rotateStatus', 'Döndürülüyor…');
    try {
      const total = rotateDoc.getPageCount();
      const idx = parseRanges($('rotatePages').value, total);
      const angle = Number($('rotateAngle').value);
      const doc = await PDFDocument.load(await readFile(rotateFile), { ignoreEncryption: true });
      const pages = doc.getPages();
      idx.forEach((i) => {
        const page = pages[i];
        const current = page.getRotation().angle || 0;
        page.setRotation(degrees((current + angle) % 360));
      });
      const bytes = await doc.save();
      download(new Blob([bytes], { type: 'application/pdf' }), `${baseName(rotateFile.name)}-dondurulmus.pdf`);
      setStatus('rotateStatus', `${idx.length} sayfa döndürüldü.`, 'ok');
      showToast('Döndürme tamamlandı.');
    } catch (err) {
      setStatus('rotateStatus', err.message || 'Döndürme başarısız.', 'bad');
    } finally {
      btn.disabled = !rotateDoc;
    }
  });

  /* ------------------------------ filigran ----------------------------- */
  let wmDoc = null;
  let wmFile = null;

  $('wmOpacity').addEventListener('input', () => {
    $('wmOpacityVal').textContent = `%${$('wmOpacity').value}`;
  });

  $('wmInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      wmDoc = await loadPdf(file);
      wmFile = file;
      $('wmInfo').textContent = `${file.name} · ${wmDoc.getPageCount()} sayfa`;
      $('wmInfo').className = 'status-line ok';
      $('wmBtn').disabled = false;
    } catch (err) {
      wmDoc = null;
      $('wmBtn').disabled = true;
      setStatus('wmInfo', err.message, 'bad');
    }
  });

  $('wmBtn').addEventListener('click', async () => {
    if (!wmDoc) return;
    const text = $('wmText').value.trim();
    if (!text) {
      setStatus('wmStatus', 'Önce filigran metnini yaz.', 'bad');
      return;
    }
    const btn = $('wmBtn');
    btn.disabled = true;
    setStatus('wmStatus', 'Filigran ekleniyor…');
    try {
      const doc = await PDFDocument.load(await readFile(wmFile), { ignoreEncryption: true });
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const opacity = Number($('wmOpacity').value) / 100;

      doc.getPages().forEach((page) => {
        const { width, height } = page.getSize();
        const fontSize = Math.max(18, Math.min(width, height) / (text.length > 18 ? 14 : 10));
        const textWidth = font.widthOfTextAtSize(text, fontSize);
        const rad = Math.PI / 6; // 30°
        const cx = width / 2;
        const cy = height / 2;
        page.drawText(text, {
          x: cx - (Math.cos(rad) * textWidth) / 2,
          y: cy - (Math.sin(rad) * textWidth) / 2 - fontSize / 2,
          size: fontSize,
          font,
          color: rgb(0.85, 0.2, 0.3),
          opacity,
          rotate: degrees(30)
        });
      });

      const bytes = await doc.save();
      download(new Blob([bytes], { type: 'application/pdf' }), `${baseName(wmFile.name)}-filigranli.pdf`);
      setStatus('wmStatus', `${doc.getPageCount()} sayfaya filigran eklendi.`, 'ok');
      showToast('Filigran eklendi.');
    } catch (err) {
      setStatus('wmStatus', err.message || 'Filigran eklenemedi.', 'bad');
    } finally {
      btn.disabled = !wmDoc;
    }
  });
})();
