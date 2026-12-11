/* ============================================================
   Arşiv Aç & Sıkıştır — Adnan Devs
   ZIP aç (inflate kendi uygulaması), dosyaları ZIP olarak indir.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="tabs" id="tabs">' +
        '<button class="tab active" data-tab="open" type="button">Arşiv aç</button>' +
        '<button class="tab" data-tab="make" type="button">Arşiv oluştur</button>' +
      '</div>' +
      '<div id="openPane">' +
        '<label class="drop-zone" id="drop"><input type="file" id="zipFile" accept=".zip,application/zip" hidden />' +
          '<span>ZIP dosyasını sürükle ya da tıkla</span><span class="tiny muted">Dosyalar cihazından çıkmaz</span></label>' +
        '<div class="action-row" style="margin-top:12px">' +
          '<button id="extractAll" class="btn btn-primary" type="button" disabled>Tümünü indir</button>' +
          '<button id="copyList" class="btn btn-ghost" type="button" disabled>Listeyi kopyala</button>' +
        '</div>' +
        '<div id="note" class="status-line"></div>' +
        '<div class="table-wrap" style="margin-top:12px"><table id="entries" class="data-table"></table></div>' +
      '</div>' +
      '<div id="makePane" style="display:none">' +
        '<label class="drop-zone" id="drop2"><input type="file" id="anyFiles" multiple hidden />' +
          '<span>ZIP\'lenecek dosyaları seç</span><span class="tiny muted">Her tür dosya · toplam 200 MB\'a kadar</span></label>' +
        '<div class="opt-grid" style="margin-top:14px">' +
          '<label class="field"><span>Arşiv adı</span><input type="text" id="zipName" value="arsiv" /></label>' +
        '</div>' +
        '<div class="action-row" style="margin-top:12px">' +
          '<button id="makeBtn" class="btn btn-primary" type="button">ZIP oluştur ve indir</button>' +
          '<button id="clearMake" class="btn btn-ghost" type="button">Temizle</button>' +
        '</div>' +
        '<div id="makeNote" class="status-line"></div>' +
        '<div id="makeList" class="thumb-grid" style="margin-top:12px"></div>' +
      '</div>' +
    '</section>';

  /* ---------------- CRC32 ---------------- */
  var CRC_TABLE = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(u8) {
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < u8.length; i++) crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ u8[i]) & 0xFF];
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  /* ---------------- ZIP yazma (store) ---------------- */
  function makeZip(entries) {
    var enc = new TextEncoder();
    var chunks = [], central = [], offset = 0;
    entries.forEach(function (e) {
      var nameBytes = enc.encode(e.name);
      var data = new Uint8Array(e.data);
      var crc = crc32(data);
      var local = new Uint8Array(30 + nameBytes.length);
      var dv = new DataView(local.buffer);
      dv.setUint32(0, 0x04034b50, true);
      dv.setUint16(4, 20, true);
      dv.setUint16(6, 0x0800, true);
      dv.setUint32(14, crc, true);
      dv.setUint32(18, data.length, true);
      dv.setUint32(22, data.length, true);
      dv.setUint16(26, nameBytes.length, true);
      local.set(nameBytes, 30);
      chunks.push(local, data);

      var cd = new Uint8Array(46 + nameBytes.length);
      var cv = new DataView(cd.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      cd.set(nameBytes, 46);
      central.push(cd);
      offset += local.length + data.length;
    });
    var centralSize = central.reduce(function (s, c) { return s + c.length; }, 0);
    var end = new Uint8Array(22);
    var ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    return new Blob(chunks.concat(central, [end]), { type: "application/zip" });
  }

  /* ---------------- ZIP okuma ---------------- */
  async function readZip(buffer) {
    var u8 = new Uint8Array(buffer);
    var dv = new DataView(buffer);

    // EOCD ara
    var eocd = -1;
    for (var i = u8.length - 22; i >= Math.max(0, u8.length - 66000); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error("Geçerli bir ZIP dosyası değil (merkezi dizin bulunamadı).");

    var count = dv.getUint16(eocd + 10, true);
    var cdOffset = dv.getUint32(eocd + 16, true);
    var entries = [];
    var p = cdOffset;

    for (var n = 0; n < count; n++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      var method = dv.getUint16(p + 10, true);
      var compSize = dv.getUint32(p + 20, true);
      var uncompSize = dv.getUint32(p + 24, true);
      var nameLen = dv.getUint16(p + 28, true);
      var extraLen = dv.getUint16(p + 30, true);
      var commentLen = dv.getUint16(p + 32, true);
      var localOffset = dv.getUint32(p + 42, true);
      var name = new TextDecoder("utf-8", { fatal: false }).decode(u8.subarray(p + 46, p + 46 + nameLen));

      // yerel başlık
      var lNameLen = dv.getUint16(localOffset + 26, true);
      var lExtraLen = dv.getUint16(localOffset + 28, true);
      var dataStart = localOffset + 30 + lNameLen + lExtraLen;
      var raw = u8.subarray(dataStart, dataStart + compSize);

      entries.push({
        name: name,
        method: method,
        compSize: compSize,
        size: uncompSize,
        isDir: /\/$/.test(name),
        raw: raw,
      });

      p += 46 + nameLen + extraLen + commentLen;
    }
    return entries;
  }

  async function inflateRaw(raw) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("Bu tarayıcı sıkıştırılmış ZIP açmayı desteklemiyor (DecompressionStream yok). Güncel Chrome/Edge/Firefox dene.");
    }
    var ds = new DecompressionStream("deflate-raw");
    var stream = new Blob([raw]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  var current = [];

  async function openZip(file) {
    $("note").textContent = "Arşiv okunuyor…";
    $("note").className = "status-line";
    try {
      var buf = await file.arrayBuffer();
      current = await readZip(buf);
      renderEntries();
      $("extractAll").disabled = !current.length;
      $("copyList").disabled = !current.length;
      var total = current.reduce(function (s, e) { return s + e.size; }, 0);
      $("note").textContent = "✓ " + current.length + " dosya · açılmış boyut " + (total / 1024 / 1024).toFixed(2) + " MB";
      $("note").className = "status-line ok";
    } catch (e) {
      $("note").textContent = "✗ " + e.message;
      $("note").className = "status-line bad";
      current = [];
      $("entries").innerHTML = "";
    }
  }

  function renderEntries() {
    if (!current.length) { $("entries").innerHTML = ""; return; }
    var rows = '<thead><tr><th>Dosya</th><th>Boyut</th><th>Sıkıştırma</th><th></th></tr></thead><tbody>';
    current.slice(0, 500).forEach(function (e, i) {
      rows += '<tr><td><code>' + AD.esc(e.name) + '</code></td><td>' + (e.isDir ? "—" : (e.size / 1024).toFixed(1) + " KB") + '</td>' +
        '<td class="tiny">' + (e.method === 0 ? "sıkıştırmasız" : e.method === 8 ? "deflate" : "yöntem " + e.method) + '</td>' +
        '<td>' + (e.isDir ? "" : '<button class="btn btn-ghost btn-sm" data-x="' + i + '" type="button">İndir</button>') + '</td></tr>';
    });
    rows += '</tbody>';
    if (current.length > 500) rows += '<caption class="tiny muted">İlk 500 dosya gösteriliyor.</caption>';
    $("entries").innerHTML = rows;
    AD.$$("[data-x]").forEach(function (b) {
      b.addEventListener("click", function () { extractOne(Number(b.dataset.x)); });
    });
  }

  async function extractOne(i) {
    var e = current[i];
    try {
      var data = e.method === 0 ? e.raw : await inflateRaw(e.raw);
      AD.download(new Blob([data]), e.name.split("/").pop(), "application/octet-stream");
    } catch (err) {
      AD.toast("Açılamadı: " + err.message, "bad");
    }
  }

  $("extractAll").addEventListener("click", async function () {
    if (!current.length) return;
    var files = current.filter(function (e) { return !e.isDir; });
    var done = 0;
    for (var i = 0; i < files.length; i++) {
      await extractOne(current.indexOf(files[i]));
      done++;
      $("note").textContent = "İndiriliyor… " + done + "/" + files.length;
      await new Promise(function (r) { setTimeout(r, 120); });
    }
    $("note").textContent = "✓ " + done + " dosya indirildi.";
    $("note").className = "status-line ok";
  });

  $("copyList").addEventListener("click", function () {
    if (!current.length) return;
    AD.copy(current.map(function (e) { return e.name + "\t" + e.size; }).join("\n"), "Liste kopyalandı.");
  });

  /* ---------------- oluşturma ---------------- */
  var makeFiles = [];

  $("anyFiles").addEventListener("change", function (e) {
    addMake(Array.prototype.slice.call(e.target.files));
  });
  $("drop2").addEventListener("click", function () { $("anyFiles").click(); });
  ["dragenter", "dragover"].forEach(function (ev) {
    $("drop2").addEventListener(ev, function (e) { e.preventDefault(); $("drop2").classList.add("over"); });
  });
  ["dragleave", "drop"].forEach(function (ev) {
    $("drop2").addEventListener(ev, function (e) { e.preventDefault(); $("drop2").classList.remove("over"); });
  });
  $("drop2").addEventListener("drop", function (e) {
    if (e.dataTransfer.files.length) addMake(Array.prototype.slice.call(e.dataTransfer.files));
  });

  function addMake(list) {
    var total = makeFiles.reduce(function (s, f) { return s + f.size; }, 0);
    list.forEach(function (f) {
      if (total + f.size > 200 * 1024 * 1024) { AD.toast("200 MB sınırı aşıldı.", "bad"); return; }
      total += f.size;
      makeFiles.push(f);
    });
    renderMake();
  }

  function renderMake() {
    $("makeList").innerHTML = makeFiles.map(function (f, i) {
      return '<div class="thumb"><span class="tiny">' + AD.esc(f.name) + '</span><span class="tiny muted">' + (f.size / 1024).toFixed(1) + ' KB</span>' +
        '<button class="btn btn-ghost btn-sm" data-mrm="' + i + '" type="button">Kaldır</button></div>';
    }).join("");
    AD.$$("[data-mrm]").forEach(function (b) {
      b.addEventListener("click", function () {
        makeFiles.splice(Number(b.dataset.mrm), 1);
        renderMake();
      });
    });
    $("makeNote").textContent = makeFiles.length ? makeFiles.length + " dosya hazır." : "";
    $("makeNote").className = "status-line ok";
  }

  $("makeBtn").addEventListener("click", async function () {
    if (!makeFiles.length) { AD.toast("Önce dosya ekle.", "bad"); return; }
    $("makeNote").textContent = "Arşiv oluşturuluyor…";
    $("makeNote").className = "status-line";
    var entries = [];
    for (var i = 0; i < makeFiles.length; i++) {
      var f = makeFiles[i];
      entries.push({ name: f.name, data: await f.arrayBuffer() });
      $("makeNote").textContent = "Ekleniyor… " + (i + 1) + "/" + makeFiles.length;
    }
    var name = ($("zipName").value.trim() || "arsiv") + ".zip";
    AD.download(makeZip(entries), name, "application/zip");
    $("makeNote").textContent = "✓ " + entries.length + " dosya · " + name + " indirildi.";
    $("makeNote").className = "status-line ok";
  });

  $("clearMake").addEventListener("click", function () {
    makeFiles = [];
    renderMake();
  });

  /* ---------------- sekmeler ---------------- */
  AD.$$("#tabs .tab").forEach(function (t) {
    t.addEventListener("click", function () {
      AD.$$("#tabs .tab").forEach(function (x) {
        x.classList.toggle("active", x === t);
        x.setAttribute("aria-selected", String(x === t));
      });
      $("openPane").style.display = t.dataset.tab === "open" ? "" : "none";
      $("makePane").style.display = t.dataset.tab === "make" ? "" : "none";
    });
  });

  $("drop").addEventListener("click", function () { $("zipFile").click(); });
  ["dragenter", "dragover"].forEach(function (ev) {
    $("drop").addEventListener(ev, function (e) { e.preventDefault(); $("drop").classList.add("over"); });
  });
  ["dragleave", "drop"].forEach(function (ev) {
    $("drop").addEventListener(ev, function (e) { e.preventDefault(); $("drop").classList.remove("over"); });
  });
  $("drop").addEventListener("drop", function (e) {
    if (e.dataTransfer.files[0]) openZip(e.dataTransfer.files[0]);
  });
  $("zipFile").addEventListener("change", function (e) {
    if (e.target.files[0]) openZip(e.target.files[0]);
  });
})();
