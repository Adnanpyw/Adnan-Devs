/* ============================================================
   e-İmza / İmza Panosu — Adnan Devs
   İmzanı çiz, beyaz arkaplandan ayır, PNG olarak indir.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>İmzanı çiz</h3><span class="muted tiny">Fare, parmak ya da kalemle</span></div>' +
      '<div class="sig-wrap"><canvas id="pad" width="900" height="320"></canvas></div>' +
      '<div class="opt-grid" style="margin-top:14px">' +
        '<label class="field"><span>Kalem kalınlığı</span><input type="range" id="pen" min="1" max="12" value="3" /></label>' +
        '<label class="field"><span>Renk</span><input type="color" id="color" value="#111827" /></label>' +
        '<label class="field"><span>Arkaplan</span><select id="bg"><option value="transparent" selected>Şeffaf</option><option value="#ffffff">Beyaz</option></select></label>' +
        '<label class="field"><span>Kırp</span><select id="trim"><option value="1" selected>Boşlukları kes</option><option value="0">Kesme</option></select></label>' +
      '</div>' +
      '<div class="action-row" style="margin-top:14px">' +
        '<button id="undoBtn" class="btn btn-ghost" type="button">Geri al</button>' +
        '<button id="clearBtn" class="btn btn-ghost" type="button">Temizle</button>' +
        '<button id="pngBtn" class="btn btn-primary" type="button">PNG indir</button>' +
        '<button id="jpgBtn" class="btn btn-secondary" type="button">JPEG indir</button>' +
      '</div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>İmza ekle (yazı ile)</h3><span class="muted tiny">El yazısı stili seç</span></div>' +
      '<div class="opt-grid">' +
        '<label class="field"><span>Ad Soyad</span><input type="text" id="name" placeholder="ör. Adnan Yılmaz" /></label>' +
        '<label class="field"><span>Stil</span><select id="style">' +
          '<option value="cursive">El yazısı</option>' +
          '<option value="serif">Klasik serif</option>' +
          '<option value="italic">İtalik</option>' +
          '<option value="mono">Daktilo</option>' +
        '</select></label>' +
        '<label class="field"><span>Boyut</span><input type="number" id="fsize" value="64" min="20" max="140" /></label>' +
      '</div>' +
      '<div class="action-row" style="margin-top:12px">' +
        '<button id="textBtn" class="btn btn-secondary" type="button">Panoya yaz</button>' +
      '</div>' +
    '</section>';

  var pad = $("pad");
  var ctx = pad.getContext("2d");
  var strokes = [];
  var current = null;
  var drawing = false;

  function clearPad() {
    ctx.clearRect(0, 0, pad.width, pad.height);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, pad.width, pad.height);
  }

  function redraw() {
    clearPad();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    strokes.forEach(function (s) {
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.beginPath();
      s.points.forEach(function (p, i) {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      if (s.points.length === 1) {
        ctx.arc(s.points[0].x, s.points[0].y, s.width / 2, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
      } else ctx.stroke();
    });
  }

  function pos(e) {
    var r = pad.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (pad.width / r.width),
      y: (e.clientY - r.top) * (pad.height / r.height),
    };
  }

  pad.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    drawing = true;
    current = { color: $("color").value, width: Number($("pen").value), points: [pos(e)] };
    strokes.push(current);
    pad.setPointerCapture(e.pointerId);
    redraw();
  });
  pad.addEventListener("pointermove", function (e) {
    if (!drawing || !current) return;
    e.preventDefault();
    current.points.push(pos(e));
    redraw();
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) {
    pad.addEventListener(ev, function () { drawing = false; current = null; });
  });

  $("pen").addEventListener("input", function () {
    $("note").textContent = "Kalınlık: " + this.value + " px";
    $("note").className = "status-line";
  });
  $("undoBtn").addEventListener("click", function () {
    if (!strokes.length) { AD.toast("Geri alınacak çizgi yok.", "bad"); return; }
    strokes.pop();
    redraw();
  });
  $("clearBtn").addEventListener("click", function () {
    strokes = [];
    redraw();
    AD.toast("Pano temizlendi.", "ok");
  });

  /* içerik sınırlarını bul */
  function contentBox() {
    var data = ctx.getImageData(0, 0, pad.width, pad.height).data;
    var minX = pad.width, minY = pad.height, maxX = 0, maxY = 0, found = false;
    for (var y = 0; y < pad.height; y++) {
      for (var x = 0; x < pad.width; x++) {
        var i = (y * pad.width + x) * 4;
        // beyaz olmayan piksel
        if (data[i] < 245 || data[i + 1] < 245 || data[i + 2] < 245) {
          found = true;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (!found) return null;
    var pad10 = 12;
    return {
      x: Math.max(0, minX - pad10),
      y: Math.max(0, minY - pad10),
      w: Math.min(pad.width, maxX + pad10) - Math.max(0, minX - pad10),
      h: Math.min(pad.height, maxY + pad10) - Math.max(0, minY - pad10),
    };
  }

  function exportCanvas(withBg) {
    var bgMode = $("bg").value;
    var box = $("trim").value === "1" ? contentBox() : { x: 0, y: 0, w: pad.width, h: pad.height };
    if (!box) return null;
    var out = document.createElement("canvas");
    out.width = Math.round(box.w);
    out.height = Math.round(box.h);
    var o = out.getContext("2d");
    if (withBg || bgMode !== "transparent") {
      o.fillStyle = withBg ? "#ffffff" : (bgMode === "transparent" ? "#ffffff" : bgMode);
      o.fillRect(0, 0, out.width, out.height);
    }
    // çizgileri yeniden çiz (saydam zemin için)
    o.lineCap = "round";
    o.lineJoin = "round";
    o.translate(-box.x, -box.y);
    strokes.forEach(function (s) {
      o.strokeStyle = s.color;
      o.lineWidth = s.width;
      o.beginPath();
      s.points.forEach(function (p, i) {
        if (i === 0) o.moveTo(p.x, p.y);
        else o.lineTo(p.x, p.y);
      });
      if (s.points.length === 1) {
        o.arc(s.points[0].x, s.points[0].y, s.width / 2, 0, Math.PI * 2);
        o.fillStyle = s.color;
        o.fill();
      } else o.stroke();
    });
    return out;
  }

  $("pngBtn").addEventListener("click", function () {
    if (!strokes.length) { AD.toast("Önce imza çiz.", "bad"); return; }
    var c = exportCanvas(false);
    if (!c) { AD.toast("İmza bulunamadı.", "bad"); return; }
    c.toBlob(function (blob) {
      AD.download(blob, "imza-" + Date.now() + ".png", "image/png");
      $("note").textContent = "✓ PNG indirildi · " + c.width + "×" + c.height;
      $("note").className = "status-line ok";
    }, "image/png");
  });

  $("jpgBtn").addEventListener("click", function () {
    if (!strokes.length) { AD.toast("Önce imza çiz.", "bad"); return; }
    var c = exportCanvas(true);
    if (!c) { AD.toast("İmza bulunamadı.", "bad"); return; }
    c.toBlob(function (blob) {
      AD.download(blob, "imza-" + Date.now() + ".jpg", "image/jpeg");
      $("note").textContent = "✓ JPEG indirildi · " + c.width + "×" + c.height;
      $("note").className = "status-line ok";
    }, "image/jpeg", 0.92);
  });

  $("textBtn").addEventListener("click", function () {
    var name = $("name").value.trim();
    if (!name) { AD.toast("Ad soyad gir.", "bad"); return; }
    var fonts = {
      cursive: '"Brush Script MT", "Segoe Script", cursive',
      serif: 'Georgia, "Times New Roman", serif',
      italic: 'Georgia, serif',
      mono: '"Courier New", monospace',
    };
    var size = Number($("fsize").value) || 64;
    var tmp = document.createElement("canvas");
    var tctx = tmp.getContext("2d");
    var font = (($("style").value === "italic") ? "italic " : "") + "700 " + size + "px " + fonts[$("style").value];
    tctx.font = font;
    var w = Math.ceil(tctx.measureText(name).width) + 60;
    var h = Math.ceil(size * 1.8);
    tmp.width = w;
    tmp.height = h;
    tctx.font = font;
    tctx.fillStyle = $("color").value;
    tctx.textBaseline = "middle";
    tctx.fillText(name, 30, h / 2);
    tmp.toBlob(function (blob) {
      AD.download(blob, "imza-yazi-" + Date.now() + ".png", "image/png");
      AD.toast("Yazı imzası indirildi.", "ok");
    }, "image/png");
  });

  redraw();
})();
