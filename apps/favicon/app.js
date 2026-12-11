/* ============================================================
   Favicon Üretici — Adnan Devs
   Görselden 16–512 px favicon seti, HTML kodu, ICO ve ZIP.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  var SIZES = [16, 32, 48, 64, 96, 128, 180, 192, 256, 512];

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>Kaynak görsel</h3><span class="muted tiny">Kare görsel en iyi sonuç verir</span></div>' +
      '<label class="drop-zone" id="drop"><input type="file" id="file" accept="image/*" hidden />' +
        '<span>Görseli sürükle ya da tıkla</span><span class="tiny muted">PNG · JPEG · WebP · SVG</span></label>' +
      '<div class="opt-grid" style="margin-top:14px">' +
        '<label class="field"><span>Arka plan</span><select id="bg">' +
          '<option value="transparent" selected>Şeffaf</option><option value="#ffffff">Beyaz</option>' +
          '<option value="#0b1020">Koyu lacivert</option><option value="#d92b1f">Kırmızı</option><option value="#f97316">Turuncu</option>' +
        '</select></label>' +
        '<label class="field"><span>Kenar yuvarlama (%)</span><input type="number" id="radius" value="0" min="0" max="50" /></label>' +
        '<label class="field"><span>Kenar boşluğu (%)</span><input type="number" id="pad" value="0" min="0" max="40" /></label>' +
      '</div>' +
      '<div class="action-row" style="margin-top:14px">' +
        '<button id="genBtn" class="btn btn-primary" type="button">Seti oluştur</button>' +
        '<button id="zipBtn" class="btn btn-secondary" type="button">ZIP indir</button>' +
        '<button id="icoBtn" class="btn btn-secondary" type="button">favicon.ico indir</button>' +
      '</div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Üretilen simgeler</h3><span id="countInfo" class="muted tiny"></span></div>' +
      '<div id="grid" class="thumb-grid"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>HTML kodu</h3><span class="muted tiny">Sayfanın &lt;head&gt; bölümüne ekle</span></div>' +
      '<label class="field"><textarea id="htmlOut" rows="8" readonly spellcheck="false"></textarea></label>' +
      '<div class="action-row"><button id="copyHtml" class="btn btn-primary" type="button">Kodu kopyala</button></div>' +
    '</section>';

  var img = null;
  var results = [];

  $("drop").addEventListener("click", function () { $("file").click(); });
  ["dragenter", "dragover"].forEach(function (ev) {
    $("drop").addEventListener(ev, function (e) { e.preventDefault(); $("drop").classList.add("over"); });
  });
  ["dragleave", "drop"].forEach(function (ev) {
    $("drop").addEventListener(ev, function (e) { e.preventDefault(); $("drop").classList.remove("over"); });
  });
  $("drop").addEventListener("drop", function (e) {
    if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
  });
  $("file").addEventListener("change", function (e) {
    if (e.target.files[0]) loadFile(e.target.files[0]);
  });

  function loadFile(f) {
    if (f.type.indexOf("image/") !== 0 && !/\.svg$/i.test(f.name)) { AD.toast("Görsel dosyası seç.", "bad"); return; }
    var url = URL.createObjectURL(f);
    var im = new Image();
    im.onload = function () {
      img = im;
      $("note").textContent = "✓ " + f.name + " yüklendi · " + im.naturalWidth + "×" + im.naturalHeight;
      $("note").className = "status-line ok";
      generate();
    };
    im.onerror = function () { AD.toast("Görsel okunamadı.", "bad"); };
    im.src = url;
  }

  function draw(size) {
    var canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext("2d");
    var bg = $("bg").value;
    if (bg !== "transparent") {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);
    }
    var pad = Math.max(0, Math.min(40, Number($("pad").value) || 0)) / 100;
    var inner = size * (1 - pad * 2);
    // ortalayarak sığdır
    var scale = Math.min(inner / img.naturalWidth, inner / img.naturalHeight);
    var w = img.naturalWidth * scale;
    var h = img.naturalHeight * scale;
    ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
    return canvas;
  }

  function generate() {
    if (!img) return;
    results = [];
    $("grid").innerHTML = "";
    SIZES.forEach(function (s) {
      var canvas = draw(s);
      var url = canvas.toDataURL("image/png");
      results.push({ size: s, url: url, canvas: canvas });
      $("grid").innerHTML +=
        '<div class="thumb"><img src="' + url + '" alt="' + s + 'px" style="width:' + Math.min(72, s) + 'px;height:' + Math.min(72, s) + 'px" />' +
        '<span class="tiny">' + s + "×" + s + '</span>' +
        '<button class="btn btn-ghost btn-sm" data-dl="' + s + '" type="button">İndir</button></div>';
    });
    $("countInfo").textContent = SIZES.length + " simge hazır";
    AD.$$("[data-dl]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = results.filter(function (x) { return x.size === Number(b.dataset.dl); })[0];
        if (!r) return;
        r.canvas.toBlob(function (blob) {
          AD.download(blob, "favicon-" + r.size + "x" + r.size + ".png", "image/png");
        }, "image/png");
      });
    });
    $("htmlOut").value =
      '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n' +
      '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">\n' +
      '<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png">\n' +
      '<link rel="icon" type="image/png" sizes="512x512" href="/favicon-512x512.png">\n' +
      '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">\n' +
      '<link rel="manifest" href="/site.webmanifest">\n' +
      '<meta name="theme-color" content="' + ($("bg").value === "transparent" ? "#ffffff" : $("bg").value) + '">';
  }

  $("genBtn").addEventListener("click", generate);
  ["bg", "radius", "pad"].forEach(function (id) { $(id).addEventListener("change", generate); });

  $("copyHtml").addEventListener("click", function () {
    if (!$("htmlOut").value) { AD.toast("Önce seti oluştur.", "bad"); return; }
    AD.copy($("htmlOut").value, "HTML kodu kopyalandı.");
  });

  /* ---------- ICO (32×32 + 16×16 PNG gömülü) ---------- */
  $("icoBtn").addEventListener("click", function () {
    if (!img) { AD.toast("Önce görsel seç.", "bad"); return; }
    var sizes = [16, 32, 48];
    var pngs = sizes.map(function (s) {
      var c = draw(s);
      return dataURLtoBytes(c.toDataURL("image/png"));
    });
    var header = new Uint8Array(6 + 16 * sizes.length);
    var dv = new DataView(header.buffer);
    dv.setUint16(0, 0, true);
    dv.setUint16(2, 1, true);
    dv.setUint16(4, sizes.length, true);
    var offset = 6 + 16 * sizes.length;
    sizes.forEach(function (s, i) {
      var p = 6 + i * 16;
      header[p] = s === 256 ? 0 : s;
      header[p + 1] = s === 256 ? 0 : s;
      header[p + 2] = 0;
      header[p + 3] = 0;
      dv.setUint16(p + 4, 1, true);
      dv.setUint16(p + 6, 32, true);
      dv.setUint32(p + 8, pngs[i].length, true);
      dv.setUint32(p + 12, offset, true);
      offset += pngs[i].length;
    });
    AD.download(new Blob([header].concat(pngs), { type: "image/x-icon" }), "favicon.ico", "image/x-icon");
    AD.toast("favicon.ico indirildi.", "ok");
  });

  function dataURLtoBytes(url) {
    var b64 = url.split(",")[1];
    var bin = atob(b64);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  /* ---------- ZIP (store) ---------- */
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

  $("zipBtn").addEventListener("click", function () {
    if (!img) { AD.toast("Önce görsel seç.", "bad"); return; }
    if (!results.length) generate();
    var entries = results.map(function (r) {
      var name = r.size === 180 ? "apple-touch-icon.png" : "favicon-" + r.size + "x" + r.size + ".png";
      return { name: name, data: dataURLtoBytes(r.url) };
    });
    entries.push({
      name: "site.webmanifest",
      data: new TextEncoder().encode(JSON.stringify({
        icons: [
          { src: "/favicon-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "/favicon-512x512.png", sizes: "512x512", type: "image/png" },
        ],
      }, null, 2)),
    });
    AD.download(makeZip(entries), "favicon-seti.zip", "application/zip");
    AD.toast(entries.length + " dosya ZIP olarak indirildi.", "ok");
  });
})();
