/* ============================================================
   Arkaplan Silici — Adnan Devs
   Köşe renklerinden taşan dolgu (flood fill) ile arkaplanı temizler.
   Tamamen cihazda çalışır; sonuç şeffaf PNG.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>Görsel</h3><span class="muted tiny">Düz/tek renk arkaplanlar için en iyi sonuç</span></div>' +
      '<label class="drop-zone" id="drop"><input type="file" id="file" accept="image/*" hidden />' +
        '<span>Görseli sürükle ya da tıkla</span><span class="tiny muted">Ürün fotoğrafı · portre · logo</span></label>' +
      '<div class="action-row" style="margin-top:12px">' +
        '<button id="pasteBtn" class="btn btn-secondary" type="button">Panodan yapıştır</button>' +
        '<button id="resetBtn" class="btn btn-ghost" type="button">Sıfırla</button>' +
      '</div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Ayarlar</h3><span class="muted tiny">Toleransı artırınca daha çok piksel silinir</span></div>' +
      '<div class="opt-grid">' +
        '<label class="field"><span>Tolerans (0–120)</span><input type="range" id="tolerance" min="0" max="120" value="28" /></label>' +
        '<label class="field"><span>Kenar yumuşatma</span><input type="range" id="feather" min="0" max="3" value="1" /></label>' +
        '<label class="field"><span>Kaynak renk</span><select id="pickMode">' +
          '<option value="corners" selected>Köşelerden otomatik</option>' +
          '<option value="custom">Görselden seç (tıkla)</option>' +
        '</select></label>' +
        '<label class="field"><span>Arkaplan</span><select id="bgMode">' +
          '<option value="transparent" selected>Şeffaf</option>' +
          '<option value="#ffffff">Beyaz</option>' +
          '<option value="#000000">Siyah</option>' +
          '<option value="#d92b1f">Kırmızı</option>' +
        '</select></label>' +
      '</div>' +
      '<div class="action-row" style="margin-top:14px">' +
        '<button id="applyBtn" class="btn btn-primary" type="button">Arkaplanı temizle</button>' +
        '<button id="downloadBtn" class="btn btn-secondary" type="button">PNG indir</button>' +
      '</div>' +
      '<div id="pickInfo" class="muted tiny" style="margin-top:8px"></div>' +
    '</section>' +
    '<section class="card" id="stageCard" style="display:none">' +
      '<div class="panel-header"><h3>Önizleme</h3><span id="sizeInfo" class="muted tiny"></span></div>' +
      '<div class="canvas-wrap checker"><canvas id="canvas"></canvas></div>' +
    '</section>';

  var canvas = $("canvas");
  var ctx = canvas.getContext("2d");
  var original = null;
  var img = null;
  var picked = null;

  function loadFile(f) {
    if (!f || f.type.indexOf("image/") !== 0) { AD.toast("Görsel dosyası seç.", "bad"); return; }
    var url = URL.createObjectURL(f);
    var im = new Image();
    im.onload = function () {
      img = im;
      // çok büyük görselleri ölçekle (performans)
      var maxDim = 1600;
      var scale = Math.min(1, maxDim / Math.max(im.naturalWidth, im.naturalHeight));
      canvas.width = Math.round(im.naturalWidth * scale);
      canvas.height = Math.round(im.naturalHeight * scale);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
      original = ctx.getImageData(0, 0, canvas.width, canvas.height);
      $("stageCard").style.display = "";
      $("sizeInfo").textContent = canvas.width + "×" + canvas.height + " px";
      $("note").textContent = "✓ Görsel yüklendi. \"Arkaplanı temizle\" düğmesine bas.";
      $("note").className = "status-line ok";
      URL.revokeObjectURL(url);
    };
    im.onerror = function () { AD.toast("Görsel okunamadı.", "bad"); };
    im.src = url;
  }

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
  $("pasteBtn").addEventListener("click", function () {
    if (!navigator.clipboard || !navigator.clipboard.read) { AD.toast("Panoya erişilemedi. Ctrl+V dene.", "bad"); return; }
    navigator.clipboard.read().then(function (items) {
      for (var i = 0; i < items.length; i++) {
        var types = items[i].types.filter(function (t) { return t.indexOf("image/") === 0; });
        if (types.length) {
          return items[i].getType(types[0]).then(function (blob) {
            loadFile(new File([blob], "pano.png", { type: blob.type }));
          });
        }
      }
      AD.toast("Panoda görsel yok.", "bad");
    }).catch(function () { AD.toast("Panoya erişilemedi.", "bad"); });
  });

  canvas.addEventListener("click", function (e) {
    if (!original || $("pickMode").value !== "custom") return;
    var r = canvas.getBoundingClientRect();
    var x = Math.round((e.clientX - r.left) * (canvas.width / r.width));
    var y = Math.round((e.clientY - r.top) * (canvas.height / r.height));
    var d = original.data;
    var i = (y * canvas.width + x) * 4;
    picked = [d[i], d[i + 1], d[i + 2]];
    $("pickInfo").textContent = "Seçilen renk: rgb(" + picked.join(", ") + ")";
    AD.toast("Renk seçildi. Şimdi temizle.", "ok");
  });

  function dist(a, b) {
    var dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
    return Math.sqrt(dr * dr + dg * dg + db * db);
  }

  function corners() {
    var d = original.data, w = canvas.width, h = canvas.height;
    var pts = [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]];
    return pts.map(function (p) {
      var i = (p[1] * w + p[0]) * 4;
      return [d[i], d[i + 1], d[i + 2]];
    });
  }

  function apply() {
    if (!original) { AD.toast("Önce görsel yükle.", "bad"); return; }
    var tol = Number($("tolerance").value);
    var w = canvas.width, h = canvas.height;
    var src = new Uint8ClampedArray(original.data);
    var out = new ImageData(new Uint8ClampedArray(src), w, h);
    var targets = $("pickMode").value === "custom" && picked ? [picked] : corners();

    // kenarlardan taşan dolgu (flood fill)
    var visited = new Uint8Array(w * h);
    var stack = [];
    for (var x = 0; x < w; x++) { stack.push(x); stack.push((h - 1) * w + x); }
    for (var y = 0; y < h; y++) { stack.push(y * w); stack.push(y * w + w - 1); }

    var alphaMask = new Uint8Array(w * h);

    while (stack.length) {
      var idx = stack.pop();
      if (idx < 0 || idx >= w * h) continue;
      if (visited[idx]) continue;
      visited[idx] = 1;
      var p = idx * 4;
      var px = [src[p], src[p + 1], src[p + 2]];
      var match = false;
      for (var t = 0; t < targets.length; t++) {
        if (dist(px, targets[t]) <= tol) { match = true; break; }
      }
      if (!match) continue;
      alphaMask[idx] = 1;
      var cx = idx % w, cy = (idx - cx) / w;
      if (cx > 0) stack.push(idx - 1);
      if (cx < w - 1) stack.push(idx + 1);
      if (cy > 0) stack.push(idx - w);
      if (cy < h - 1) stack.push(idx + w);
    }

    // alfa uygula
    var count = 0;
    for (var k = 0; k < w * h; k++) {
      if (alphaMask[k]) {
        out.data[k * 4 + 3] = 0;
        count++;
      }
    }

    // kenar yumuşatma: maskenin sınırındaki piksellerin alfasını yumuşat
    var feather = Number($("feather").value);
    if (feather > 0) {
      for (var pass = 0; pass < feather; pass++) {
        var copy = new Uint8ClampedArray(out.data);
        for (var yy = 1; yy < h - 1; yy++) {
          for (var xx = 1; xx < w - 1; xx++) {
            var ii = yy * w + xx;
            if (alphaMask[ii]) continue;
            var neighbors = [ii - 1, ii + 1, ii - w, ii + w];
            var hasTransparent = neighbors.some(function (n) { return out.data[n * 4 + 3] === 0; });
            if (hasTransparent) {
              var a = copy[ii * 4 + 3];
              out.data[ii * 4 + 3] = Math.round(a * 0.55);
            }
          }
        }
      }
    }

    // arkaplan rengi
    var bg = $("bgMode").value;
    var result = out;
    if (bg !== "transparent") {
      var rgb = [parseInt(bg.slice(1, 3), 16), parseInt(bg.slice(3, 5), 16), parseInt(bg.slice(5, 7), 16)];
      for (var m = 0; m < w * h; m++) {
        if (result.data[m * 4 + 3] === 0) {
          result.data[m * 4] = rgb[0];
          result.data[m * 4 + 1] = rgb[1];
          result.data[m * 4 + 2] = rgb[2];
          result.data[m * 4 + 3] = 255;
        }
      }
    }

    ctx.putImageData(result, 0, 0);
    var pct = Math.round(count / (w * h) * 100);
    $("note").textContent = "✓ Arkaplan temizlendi · " + pct + "% piksel şeffaf";
    $("note").className = "status-line ok";
    AD.toast("Arkaplan temizlendi.", "ok");
  }

  $("applyBtn").addEventListener("click", apply);
  $("resetBtn").addEventListener("click", function () {
    if (!original) return;
    ctx.putImageData(original, 0, 0);
    picked = null;
    $("pickInfo").textContent = "";
    $("note").textContent = "Sıfırlandı.";
    $("note").className = "status-line ok";
  });

  $("downloadBtn").addEventListener("click", function () {
    if (!original) { AD.toast("Önce görsel yükle.", "bad"); return; }
    canvas.toBlob(function (blob) {
      AD.download(blob, "arkaplan-temiz-" + Date.now() + ".png", "image/png");
      AD.toast("Şeffaf PNG indirildi.", "ok");
    }, "image/png");
  });
})();
