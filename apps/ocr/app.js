/* ============================================================
   OCR — Görselden Yazı — Adnan Devs
   Tarayıcının yerleşik metin tanıma motoru + Tesseract (CDN) yedeği.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>Görsel</h3><span class="muted tiny">Görsel cihazından çıkmaz</span></div>' +
      '<label class="drop-zone" id="drop"><input type="file" id="file" accept="image/*" multiple hidden />' +
        '<span>Yazılı görseli sürükle ya da tıkla</span><span class="tiny muted">Ekran görüntüsü · fotoğraf · tarama</span></label>' +
      '<div class="opt-grid" style="margin-top:14px">' +
        '<label class="field"><span>Dil</span><select id="lang">' +
          '<option value="tur">Türkçe</option><option value="eng" selected>İngilizce</option>' +
          '<option value="tur+eng">Türkçe + İngilizce</option>' +
        '</select></label>' +
        '<label class="field"><span>Motor</span><select id="engine">' +
          '<option value="auto" selected>Otomatik (en iyisi)</option>' +
          '<option value="native">Tarayıcı yerleşik</option>' +
          '<option value="tesseract">Tesseract (çevrimdışı)</option>' +
        '</select></label>' +
      '</div>' +
      '<div class="action-row" style="margin-top:14px">' +
        '<button id="runBtn" class="btn btn-primary" type="button">Yazıyı çıkar</button>' +
        '<button id="clearBtn" class="btn btn-ghost" type="button">Temizle</button>' +
      '</div>' +
      '<div id="progress" class="progress-line" hidden><span id="progressBar"></span></div>' +
      '<div id="note" class="status-line"></div>' +
      '<div id="thumbs" class="thumb-grid" style="margin-top:12px"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Sonuç</h3><span id="meta" class="muted tiny"></span></div>' +
      '<label class="field"><textarea id="out" rows="14" spellcheck="false" placeholder="Tanınan metin burada görünecek…"></textarea></label>' +
      '<div class="action-row" style="margin-top:12px">' +
        '<button id="copyBtn" class="btn btn-primary" type="button">Metni kopyala</button>' +
        '<button id="dlBtn" class="btn btn-secondary" type="button">.txt indir</button>' +
        '<button id="cleanBtn" class="btn btn-ghost" type="button">Boşlukları düzelt</button>' +
      '</div>' +
    '</section>';

  var images = [];

  $("drop").addEventListener("click", function () { $("file").click(); });
  ["dragenter", "dragover"].forEach(function (ev) {
    $("drop").addEventListener(ev, function (e) { e.preventDefault(); $("drop").classList.add("over"); });
  });
  ["dragleave", "drop"].forEach(function (ev) {
    $("drop").addEventListener(ev, function (e) { e.preventDefault(); $("drop").classList.remove("over"); });
  });
  $("drop").addEventListener("drop", function (e) {
    if (e.dataTransfer.files.length) addFiles(Array.prototype.slice.call(e.dataTransfer.files));
  });
  $("file").addEventListener("change", function (e) {
    addFiles(Array.prototype.slice.call(e.target.files));
  });

  function addFiles(list) {
    var imgs = list.filter(function (f) { return f.type.indexOf("image/") === 0; });
    if (!imgs.length) { AD.toast("Görsel dosyası seç.", "bad"); return; }
    imgs.forEach(function (f) { images.push({ file: f, url: URL.createObjectURL(f) }); });
    $("thumbs").innerHTML = images.map(function (im, i) {
      return '<div class="thumb"><img src="' + im.url + '" alt="" /><button class="thumb-x" data-rm="' + i + '" type="button">×</button></div>';
    }).join("");
    AD.$$("[data-rm]").forEach(function (b) {
      b.addEventListener("click", function () {
        images.splice(Number(b.dataset.rm), 1);
        $("file").dispatchEvent(new Event("change"));
      });
    });
    $("note").textContent = images.length + " görsel hazır. \"Yazıyı çıkar\" düğmesine bas.";
    $("note").className = "status-line ok";
  }

  function setProgress(pct, label) {
    var p = $("progress");
    p.hidden = false;
    $("progressBar").style.width = Math.round(pct * 100) + "%";
    if (label) $("note").textContent = label;
  }

  function loadTesseract() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    return new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
      s.onload = function () { res(window.Tesseract); };
      s.onerror = function () { rej(new Error("Tesseract yüklenemedi (internet gerekli).")); };
      document.head.appendChild(s);
    });
  }

  async function runNative(item) {
    if (!("TextDetector" in window) && !("BarcodeDetector" in window)) {
      throw new Error("Tarayıcı yerleşik OCR desteklemiyor.");
    }
    var im = new Image();
    await new Promise(function (r, j) { im.onload = r; im.onerror = j; im.src = item.url; });
    var canvas = document.createElement("canvas");
    canvas.width = im.naturalWidth;
    canvas.height = im.naturalHeight;
    canvas.getContext("2d").drawImage(im, 0, 0);
    // TextDetector dene
    if ("TextDetector" in window) {
      var det = new window.TextDetector();
      var blocks = await det.detect(canvas);
      if (blocks && blocks.length) {
        return blocks.map(function (b) { return b.rawValue; }).join("\n");
      }
    }
    throw new Error("Yerleşik motor metin bulamadı.");
  }

  async function runTesseract(item) {
    setProgress(0.1, "Tesseract yükleniyor…");
    var T = await loadTesseract();
    var lang = $("lang").value === "tur+eng" ? "tur+eng" : $("lang").value;
    setProgress(0.25, "Dil verisi hazırlanıyor (" + lang + ")…");
    var worker = await T.createWorker(lang, 1, {
      logger: function (m) {
        if (m.status === "recognizing text") setProgress(0.35 + m.progress * 0.6, "Metin tanınıyor… %" + Math.round(m.progress * 100));
        else if (m.status) setProgress(0.3, m.status);
      },
    });
    var res = await worker.recognize(item.url);
    await worker.terminate();
    setProgress(1, "Tamamlandı.");
    return res.data.text;
  }

  $("runBtn").addEventListener("click", async function () {
    if (!images.length) { AD.toast("Önce görsel ekle.", "bad"); return; }
    var engine = $("engine").value;
    var results = [];
    for (var i = 0; i < images.length; i++) {
      $("note").textContent = "İşleniyor… " + (i + 1) + "/" + images.length;
      $("note").className = "status-line";
      var text = "";
      try {
        if (engine === "native") text = await runNative(images[i]);
        else if (engine === "tesseract") text = await runTesseract(images[i]);
        else {
          try {
            text = await runNative(images[i]);
          } catch (e) {
            text = await runTesseract(images[i]);
          }
        }
      } catch (err) {
        text = "[HATA] " + err.message;
      }
      results.push(images.length > 1 ? "=== " + images[i].file.name + " ===\n" + text : text);
    }
    var joined = results.join("\n\n");
    $("out").value = joined;
    var words = joined.trim() ? joined.trim().split(/\s+/).length : 0;
    $("meta").textContent = words + " kelime · " + joined.length + " karakter";
    $("note").textContent = "✓ Metin çıkarıldı.";
    $("note").className = "status-line ok";
    $("progress").hidden = true;
    AD.toast("Tamamlandı.", "ok");
  });

  $("copyBtn").addEventListener("click", function () {
    var t = $("out").value.trim();
    if (!t) { AD.toast("Kopyalanacak metin yok.", "bad"); return; }
    AD.copy(t, "Metin kopyalandı.");
  });
  $("dlBtn").addEventListener("click", function () {
    var t = $("out").value;
    if (!t.trim()) { AD.toast("İndirilecek metin yok.", "bad"); return; }
    AD.download(new Blob([t], { type: "text/plain;charset=utf-8" }), "ocr-" + Date.now() + ".txt", "text/plain");
  });
  $("cleanBtn").addEventListener("click", function () {
    var t = $("out").value;
    if (!t.trim()) { AD.toast("Önce metin çıkar.", "bad"); return; }
    $("out").value = t
      .replace(/[ \t]+/g, " ")
      .replace(/ ?\n ?/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/([a-zçğıöşü])\n([a-zçğıöşü])/g, "$1 $2")
      .trim();
    AD.toast("Boşluklar düzeltildi.", "ok");
  });
  $("clearBtn").addEventListener("click", function () {
    images.forEach(function (i) { URL.revokeObjectURL(i.url); });
    images = [];
    $("thumbs").innerHTML = "";
    $("out").value = "";
    $("note").textContent = "";
    $("meta").textContent = "";
    $("progress").hidden = true;
  });
})();
