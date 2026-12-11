/* ============================================================
   Ekran Görüntüsü Aracı — Adnan Devs
   Kırp, oklarla işaretle, yazı ekle, bulanıklaştır, indir.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>Görsel</h3><span class="muted tiny">Ekran görüntünü seç ya da panodan yapıştır</span></div>' +
      '<label class="drop-zone" id="drop"><input type="file" id="file" accept="image/*" hidden />' +
        '<span>Görseli sürükle, tıkla ya da Ctrl+V ile yapıştır</span></label>' +
      '<div class="action-row" style="margin-top:12px">' +
        '<button id="pasteBtn" class="btn btn-secondary" type="button">Panodan yapıştır</button>' +
        '<button id="undoBtn" class="btn btn-ghost" type="button">Geri al</button>' +
        '<button id="resetBtn" class="btn btn-ghost" type="button">Sıfırla</button>' +
      '</div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Araçlar</h3><span class="muted tiny">Görsel üzerinde sürükleyerek çiz</span></div>' +
      '<div class="tabs" id="tools">' +
        '<button class="tab active" data-tool="crop" type="button">Kırp</button>' +
        '<button class="tab" data-tool="arrow" type="button">Ok</button>' +
        '<button class="tab" data-tool="rect" type="button">Dikdörtgen</button>' +
        '<button class="tab" data-tool="text" type="button">Yazı</button>' +
        '<button class="tab" data-tool="blur" type="button">Bulanıklaştır</button>' +
      '</div>' +
      '<div class="opt-grid" style="margin-top:12px">' +
        '<label class="field"><span>Renk</span><input type="color" id="color" value="#d92b1f" /></label>' +
        '<label class="field"><span>Kalınlık</span><input type="number" id="width" value="4" min="1" max="30" /></label>' +
        '<label class="field"><span>Yazı boyutu</span><input type="number" id="fontSize" value="28" min="10" max="120" /></label>' +
      '</div>' +
      '<div class="action-row" style="margin-top:12px">' +
        '<button id="downloadBtn" class="btn btn-primary" type="button">PNG indir</button>' +
        '<button id="copyBtn" class="btn btn-secondary" type="button">Panoya kopyala</button>' +
      '</div>' +
    '</section>' +
    '<section class="card" id="stageCard" style="display:none">' +
      '<div class="panel-header"><h3>Düzenle</h3><span id="sizeInfo" class="muted tiny"></span></div>' +
      '<div class="canvas-wrap"><canvas id="canvas"></canvas></div>' +
    '</section>';

  var canvas = $("canvas");
  var ctx = canvas.getContext("2d");
  var base = null;       // orijinal görsel (Image)
  var history = [];
  var tool = "crop";
  var drag = null;
  var previewRect = null;

  function pushHistory() {
    if (canvas.width < 2) return;
    history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (history.length > 12) history.shift();
  }

  function fitCanvas() {
    canvas.style.maxWidth = "100%";
    canvas.style.height = "auto";
    $("sizeInfo").textContent = canvas.width + "×" + canvas.height + " px";
    $("stageCard").style.display = "";
  }

  function loadImage(im) {
    base = im;
    canvas.width = im.naturalWidth;
    canvas.height = im.naturalHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(im, 0, 0);
    history = [];
    fitCanvas();
    $("note").textContent = "✓ " + im.naturalWidth + "×" + im.naturalHeight + " görsel yüklendi.";
    $("note").className = "status-line ok";
  }

  function loadFile(f) {
    if (!f || f.type.indexOf("image/") !== 0) { AD.toast("Görsel dosyası seç.", "bad"); return; }
    var url = URL.createObjectURL(f);
    var im = new Image();
    im.onload = function () { loadImage(im); URL.revokeObjectURL(url); };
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

  $("pasteBtn").addEventListener("click", pasteFromClipboard);
  document.addEventListener("paste", function (e) {
    var items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (var i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image") === 0) {
        loadFile(items[i].getAsFile());
        e.preventDefault();
        return;
      }
    }
  });
  function pasteFromClipboard() {
    if (!navigator.clipboard || !navigator.clipboard.read) { AD.toast("Tarayıcı pano okumayı desteklemiyor. Ctrl+V dene.", "bad"); return; }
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
    }).catch(function () { AD.toast("Panoya erişilemedi. Ctrl+V dene.", "bad"); });
  }

  AD.$$("#tools .tab").forEach(function (t) {
    t.addEventListener("click", function () {
      tool = t.dataset.tool;
      AD.$$("#tools .tab").forEach(function (x) {
        x.classList.toggle("active", x === t);
        x.setAttribute("aria-selected", String(x === t));
      });
      canvas.style.cursor = tool === "text" ? "text" : "crosshair";
    });
  });

  function pos(e) {
    var r = canvas.getBoundingClientRect();
    var x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    var y = (e.touches ? e.touches[0].clientY : e.clientY) - r.top;
    return { x: x * (canvas.width / r.width), y: y * (canvas.height / r.height) };
  }

  canvas.addEventListener("pointerdown", function (e) {
    if (!base) return;
    var p = pos(e);
    if (tool === "text") {
      var text = prompt("Eklenecek yazı:");
      if (!text) return;
      pushHistory();
      ctx.fillStyle = $("color").value;
      ctx.font = "700 " + $("fontSize").value + "px system-ui, sans-serif";
      ctx.textBaseline = "top";
      ctx.fillText(text, p.x, p.y);
      return;
    }
    drag = { x0: p.x, y0: p.y, x1: p.x, y1: p.y };
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var p = pos(e);
    drag.x1 = p.x;
    drag.y1 = p.y;
    previewRect = drag;
    draw();
  });

  canvas.addEventListener("pointerup", function (e) {
    if (!drag) return;
    var d = drag;
    drag = null;
    previewRect = null;
    var x = Math.min(d.x0, d.x1), y = Math.min(d.y0, d.y1);
    var w = Math.abs(d.x1 - d.x0), h = Math.abs(d.y1 - d.y0);
    if (w < 4 || h < 4) { draw(); return; }

    pushHistory();

    if (tool === "crop") {
      var data = ctx.getImageData(x, y, w, h);
      canvas.width = Math.round(w);
      canvas.height = Math.round(h);
      ctx.putImageData(data, 0, 0);
      fitCanvas();
      return;
    }
    if (tool === "arrow") {
      drawArrow(x, y, d.x1, d.y1);
    } else if (tool === "rect") {
      ctx.strokeStyle = $("color").value;
      ctx.lineWidth = Number($("width").value);
      ctx.strokeRect(x, y, w, h);
    } else if (tool === "blur") {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      // pikselleştirme
      var blocks = Math.max(2, Math.round(w / 14));
      var tmp = document.createElement("canvas");
      tmp.width = blocks;
      tmp.height = Math.max(2, Math.round(h / 14));
      tmp.getContext("2d").drawImage(canvas, x, y, w, h, 0, 0, tmp.width, tmp.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tmp, 0, 0, tmp.width, tmp.height, x, y, w, h);
      ctx.restore();
    }
  });

  function drawArrow(x0, y0, x1, y1) {
    var color = $("color").value;
    var lw = Number($("width").value);
    var angle = Math.atan2(y1 - y0, x1 - x0);
    var head = Math.max(12, lw * 4);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1 - Math.cos(angle) * head * 0.8, y1 - Math.sin(angle) * head * 0.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - Math.cos(angle - 0.45) * head, y1 - Math.sin(angle - 0.45) * head);
    ctx.lineTo(x1 - Math.cos(angle + 0.45) * head, y1 - Math.sin(angle + 0.45) * head);
    ctx.closePath();
    ctx.fill();
  }

  function draw() {
    if (!base) return;
    // son geçmişten yeniden çiz
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (history.length) {
      var last = history[history.length - 1];
      ctx.putImageData(last, 0, 0);
    } else {
      ctx.drawImage(base, 0, 0, canvas.width, canvas.height);
    }
    if (previewRect) {
      var r = previewRect;
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = $("color").value;
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.min(r.x0, r.x1), Math.min(r.y0, r.y1), Math.abs(r.x1 - r.x0), Math.abs(r.y1 - r.y0));
      ctx.restore();
    }
  }

  $("undoBtn").addEventListener("click", function () {
    if (!history.length) { AD.toast("Geri alınacak adım yok.", "bad"); return; }
    var last = history.pop();
    if (history.length) ctx.putImageData(history[history.length - 1], 0, 0);
    else if (last) {
      canvas.width = base.naturalWidth;
      canvas.height = base.naturalHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(base, 0, 0);
      fitCanvas();
    }
    AD.toast("Geri alındı.", "ok");
  });

  $("resetBtn").addEventListener("click", function () {
    if (!base) return;
    history = [];
    canvas.width = base.naturalWidth;
    canvas.height = base.naturalHeight;
    ctx.drawImage(base, 0, 0);
    fitCanvas();
    AD.toast("Sıfırlandı.", "ok");
  });

  $("downloadBtn").addEventListener("click", function () {
    if (!base) { AD.toast("Önce görsel yükle.", "bad"); return; }
    canvas.toBlob(function (blob) {
      AD.download(blob, "ekran-" + Date.now() + ".png", "image/png");
      AD.toast("PNG indirildi.", "ok");
    }, "image/png");
  });

  $("copyBtn").addEventListener("click", function () {
    if (!base) { AD.toast("Önce görsel yükle.", "bad"); return; }
    canvas.toBlob(function (blob) {
      if (!navigator.clipboard || !window.ClipboardItem) { AD.toast("Tarayıcı görsel kopyalamayı desteklemiyor.", "bad"); return; }
      navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
        .then(function () { AD.toast("Panoya kopyalandı.", "ok"); })
        .catch(function () { AD.toast("Kopyalanamadı; PNG indir.", "bad"); });
    }, "image/png");
  });
})();
