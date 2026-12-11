/* ============================================================
   Boyutlandırıcı — Adnan Devs
   Yeniden boyutlandır, kırp, döndür, oranla, toplu indir.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>Görsel seç</h3><span class="muted tiny">Dosyalar cihazından çıkmaz</span></div>' +
      '<label class="drop-zone" id="drop"><input type="file" id="file" accept="image/*" multiple hidden />' +
        '<span>Görseli buraya sürükle ya da tıkla</span><span class="tiny muted">PNG · JPEG · WebP · GIF</span></label>' +
      '<div id="fileList" class="thumb-grid" style="margin-top:14px"></div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Ayarlar</h3><span class="muted tiny">Tüm seçili görsellere uygulanır</span></div>' +
      '<div class="opt-grid">' +
        '<label class="field"><span>Genişlik (px)</span><input type="number" id="w" value="1200" min="1" max="8000" /></label>' +
        '<label class="field"><span>Yükseklik (px)</span><input type="number" id="h" value="1200" min="1" max="8000" /></label>' +
        '<label class="field"><span>Oranı koru</span><select id="keepRatio"><option value="1" selected>Evet (sığdır)</option><option value="0">Hayır (esnet)</option></select></label>' +
        '<label class="field"><span>Döndür</span><select id="rotate"><option value="0">Yok</option><option value="90">90° sağa</option><option value="180">180°</option><option value="270">90° sola</option></select></label>' +
        '<label class="field"><span>Format</span><select id="format"><option value="image/jpeg">JPEG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></label>' +
        '<label class="field"><span>Kalite (%)</span><input type="number" id="quality" value="88" min="10" max="100" /></label>' +
        '<label class="field"><span>Hazır ölçüler</span><select id="preset">' +
          '<option value="">Seç…</option>' +
          '<option value="1920x1080">Full HD (1920×1080)</option>' +
          '<option value="1280x720">HD (1280×720)</option>' +
          '<option value="1080x1080">Kare (1080×1080)</option>' +
          '<option value="1080x1350">Instagram dikey (1080×1350)</option>' +
          '<option value="1200x630">Sosyal kart (1200×630)</option>' +
          '<option value="800x600">Küçük (800×600)</option>' +
        '</select></label>' +
      '</div>' +
      '<div class="action-row" style="margin-top:14px">' +
        '<button id="applyBtn" class="btn btn-primary" type="button">Uygula ve indir</button>' +
        '<button id="zipBtn" class="btn btn-secondary" type="button">Hepsini ZIP indir</button>' +
        '<button id="resetBtn" class="btn btn-ghost" type="button">Temizle</button>' +
      '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Önizleme</h3><span id="outInfo" class="muted tiny"></span></div>' +
      '<div id="previews" class="thumb-grid"></div>' +
    '</section>';

  var files = [];

  $("drop").addEventListener("click", function () { $("file").click(); });
  ["dragenter", "dragover"].forEach(function (ev) {
    $("drop").addEventListener(ev, function (e) { e.preventDefault(); $("drop").classList.add("over"); });
  });
  ["dragleave", "drop"].forEach(function (ev) {
    $("drop").addEventListener(ev, function (e) { e.preventDefault(); $("drop").classList.remove("over"); });
  });
  $("drop").addEventListener("drop", function (e) {
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  });
  $("file").addEventListener("change", function (e) {
    if (e.target.files.length) addFiles(e.target.files);
  });

  function addFiles(list) {
    var imgs = Array.prototype.slice.call(list).filter(function (f) { return f.type.indexOf("image/") === 0; });
    if (!imgs.length) { AD.toast("Görsel dosyası seç.", "bad"); return; }
    imgs.forEach(function (f) {
      files.push({ file: f, url: URL.createObjectURL(f), out: null });
    });
    renderList();
    if (files.length === 1) loadSize(files[0]);
    AD.toast(imgs.length + " görsel eklendi.", "ok");
  }

  function loadSize(item) {
    var img = new Image();
    img.onload = function () {
      $("w").value = img.naturalWidth;
      $("h").value = img.naturalHeight;
      $("outInfo").textContent = "Orijinal: " + img.naturalWidth + "×" + img.naturalHeight;
    };
    img.src = item.url;
  }

  function renderList() {
    $("fileList").innerHTML = files.map(function (f, i) {
      return '<div class="thumb"><img src="' + f.url + '" alt="" /><button class="thumb-x" data-rm="' + i + '" type="button" aria-label="Kaldır">×</button></div>';
    }).join("");
    AD.$$("[data-rm]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = Number(b.dataset.rm);
        URL.revokeObjectURL(files[i].url);
        files.splice(i, 1);
        renderList();
      });
    });
    $("note").textContent = files.length ? files.length + " görsel hazır." : "";
    $("note").className = "status-line ok";
  }

  $("preset").addEventListener("change", function () {
    var v = this.value;
    if (!v) return;
    var p = v.split("x");
    $("w").value = p[0];
    $("h").value = p[1];
  });

  function process(item) {
    return new Promise(function (res, rej) {
      var img = new Image();
      img.onload = function () {
        var w = Math.max(1, Number($("w").value) || img.naturalWidth);
        var h = Math.max(1, Number($("h").value) || img.naturalHeight);
        var keep = $("keepRatio").value === "1";
        var rot = Number($("rotate").value);
        var sw = img.naturalWidth, sh = img.naturalHeight;

        var targetW = w, targetH = h;
        if (keep) {
          var scale = Math.min(w / sw, h / sh);
          targetW = Math.max(1, Math.round(sw * scale));
          targetH = Math.max(1, Math.round(sh * scale));
        }

        var rotated = rot === 90 || rot === 270;
        var canvas = document.createElement("canvas");
        canvas.width = rotated ? targetH : targetW;
        canvas.height = rotated ? targetW : targetH;
        var ctx = canvas.getContext("2d");
        var fmt = $("format").value;
        if (fmt === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(rot * Math.PI / 180);
        ctx.drawImage(img, -targetW / 2, -targetH / 2, targetW, targetH);

        var q = Math.max(0.1, Math.min(1, Number($("quality").value) / 100));
        var ext = fmt === "image/png" ? "png" : fmt === "image/webp" ? "webp" : "jpg";
        canvas.toBlob(function (blob) {
          if (!blob) { rej(new Error("Dönüştürülemedi")); return; }
          var base = item.file.name.replace(/\.[^.]+$/, "");
          item.out = { blob: blob, name: base + "-" + canvas.width + "x" + canvas.height + "." + ext, w: canvas.width, h: canvas.height, size: blob.size };
          res(item.out);
        }, fmt, q);
      };
      img.onerror = function () { rej(new Error("Görsel okunamadı")); };
      img.src = item.url;
    });
  }

  $("applyBtn").addEventListener("click", function () {
    if (!files.length) { AD.toast("Önce görsel ekle.", "bad"); return; }
    $("previews").innerHTML = "";
    var chain = files.reduce(function (p, item) {
      return p.then(function () {
        return process(item).then(function (o) {
          AD.download(o.blob, o.name);
          $("previews").innerHTML += '<div class="thumb"><img src="' + URL.createObjectURL(o.blob) + '" alt="" />' +
            '<span class="tiny">' + o.w + "×" + o.h + " · " + (o.size / 1024).toFixed(0) + " KB</span></div>";
        }).catch(function () { AD.toast(item.file.name + " dönüştürülemedi.", "bad"); });
      });
    }, Promise.resolve());
    chain.then(function () { AD.toast("İndirme tamamlandı.", "ok"); });
  });

  /* basit ZIP (store, sıkıştırmasız) */
  function makeZip(entries) {
    var enc = new TextEncoder();
    var chunks = [], central = [], offset = 0;
    function crc32(u8) {
      var c, crc = 0xFFFFFFFF;
      for (var i = 0; i < u8.length; i++) {
        c = (crc ^ u8[i]) & 0xFF;
        for (var k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xEDB88320 : c >>> 1;
        crc = (crc >>> 8) ^ c;
      }
      return (crc ^ 0xFFFFFFFF) >>> 0;
    }
    entries.forEach(function (e) {
      var nameBytes = enc.encode(e.name);
      var data = new Uint8Array(e.data);
      var crc = crc32(data);
      var local = new Uint8Array(30 + nameBytes.length);
      var dv = new DataView(local.buffer);
      dv.setUint32(0, 0x04034b50, true);
      dv.setUint16(4, 20, true);
      dv.setUint16(6, 0x0800, true);
      dv.setUint16(8, 0, true);
      dv.setUint16(10, 0, true);
      dv.setUint16(12, 0, true);
      dv.setUint32(14, crc, true);
      dv.setUint32(18, data.length, true);
      dv.setUint32(22, data.length, true);
      dv.setUint16(26, nameBytes.length, true);
      dv.setUint16(28, 0, true);
      local.set(nameBytes, 30);
      chunks.push(local, data);

      var cd = new Uint8Array(46 + nameBytes.length);
      var cv = new DataView(cd.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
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

  $("zipBtn").addEventListener("click", function () {
    if (!files.length) { AD.toast("Önce görsel ekle.", "bad"); return; }
    $("previews").innerHTML = "";
    var entries = [];
    var chain = files.reduce(function (p, item) {
      return p.then(function () {
        return process(item).then(function (o) {
          return o.blob.arrayBuffer().then(function (buf) { entries.push({ name: o.name, data: buf }); });
        }).catch(function () {});
      });
    }, Promise.resolve());
    chain.then(function () {
      if (!entries.length) { AD.toast("Hiçbiri dönüştürülemedi.", "bad"); return; }
      AD.download(makeZip(entries), "gorseller-" + Date.now() + ".zip", "application/zip");
      AD.toast(entries.length + " görsel ZIP olarak indirildi.", "ok");
    });
  });

  $("resetBtn").addEventListener("click", function () {
    files.forEach(function (f) { URL.revokeObjectURL(f.url); });
    files = [];
    renderList();
    $("previews").innerHTML = "";
    $("outInfo").textContent = "";
  });
})();
