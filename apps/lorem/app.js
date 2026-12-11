/* ============================================================
   Lorem & Metin Üretici — Adnan Devs
   Türkçe / Latince dolgu metni, kelime-cümle-paragraf üretimi.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>Ayarlar</h3><span class="muted tiny">Üretim anında yapılır</span></div>' +
      '<div class="opt-grid">' +
        '<label class="opt"><span>Dil</span><select id="lang">' +
          '<option value="tr">Türkçe</option><option value="la">Latince (lorem ipsum)</option>' +
        '</select></label>' +
        '<label class="opt"><span>Üretim türü</span><select id="kind">' +
          '<option value="paragraph">Paragraf</option><option value="sentence">Cümle</option><option value="word">Kelime</option>' +
        '</select></label>' +
        '<label class="opt"><span>Adet</span><input type="number" id="count" value="3" min="1" max="200" /></label>' +
        '<label class="opt"><span>Cümle/paragraf</span><input type="number" id="perPara" value="5" min="1" max="20" /></label>' +
      '</div>' +
      '<div class="opt-grid" style="margin-top:12px">' +
        '<label class="opt"><input type="checkbox" id="oHtml" /> <span>HTML paragraf etiketleriyle (&lt;p&gt;)</span></label>' +
        '<label class="opt"><input type="checkbox" id="oStart" checked /> <span>"Lorem ipsum" ile başla</span></label>' +
      '</div>' +
      '<div class="action-row" style="margin-top:14px">' +
        '<button id="genBtn" class="btn btn-primary" type="button">Metin Üret</button>' +
        '<button id="copyBtn" class="btn btn-secondary" type="button">Kopyala</button>' +
        '<button id="downloadBtn" class="btn btn-ghost" type="button">.txt indir</button>' +
      '</div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Çıktı</h3><span id="outStats" class="muted tiny"></span></div>' +
      '<label class="field"><textarea id="output" rows="14" readonly placeholder="Metin Üret düğmesine bas…"></textarea></label>' +
    '</section>';

  var WORDS = {
    la: "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum".split(" "),
    tr: ("merhaba dünya bugün hava güzel insanlar işlerine gidiyor şehir sabahın erken saatlerinde uyanıyor " +
      "kahve kokusu mutfaktan yayılıyor çocuklar okula koşuyor sokakta kediler güneşin altında uzanıyor " +
      "deniz kenarında dalgalar yavaşça kıyıya vuruyor rüzgâr ağaçların yapraklarını hışırdatıyor " +
      "kitap okumak insana yeni dünyalar açar kalem kâğıt ve sabır en iyi öğretmendir " +
      "yolculuk bir yere varmaktan çok yolda öğrenmektir sessizlik bazen en iyi cevaptır " +
      "toprak yağmuru bekler gibi bekler baharı kuşlar sabahın ilk ışığında şarkı söyler " +
      "zaman hızla geçiyor anı yaşamak gerekiyor dostluk emek ister güven zamanla kazanılır " +
      "öğrenmek hiç bitmeyen bir yolculuktur her gün yeni bir başlangıçtır hayal kurmak " +
      "cesaretin ilk adımıdır başarı küçük adımların toplamıdır sabır en güçlü erdemdir").split(/\s+/),
  };

  var LA_START = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function sentence(lang) {
    var pool = WORDS[lang];
    var n = 8 + Math.floor(Math.random() * 10);
    var words = [];
    for (var i = 0; i < n; i++) words.push(pick(pool));
    var s = words.join(" ");
    s = s.charAt(0).toLocaleUpperCase(lang === "tr" ? "tr-TR" : "en") + s.slice(1);
    return s + pick([".", ".", ".", "!", "?"]);
  }

  function paragraph(lang, perPara) {
    var parts = [];
    for (var i = 0; i < perPara; i++) parts.push(sentence(lang));
    return parts.join(" ");
  }

  function generate() {
    var lang = $("lang").value;
    var kind = $("kind").value;
    var count = Math.max(1, Math.min(200, Number($("count").value) || 1));
    var perPara = Math.max(1, Math.min(20, Number($("perPara").value) || 5));
    var html = $("oHtml").checked;
    var out = [];

    if (kind === "word") {
      var pool = WORDS[lang];
      var ws = [];
      for (var i = 0; i < count; i++) ws.push(pick(pool));
      out.push(ws.join(" "));
    } else if (kind === "sentence") {
      for (var j = 0; j < count; j++) out.push(sentence(lang));
      out = [out.join(" ")];
    } else {
      for (var k = 0; k < count; k++) out.push(paragraph(lang, perPara));
    }

    var text = out.join("\n\n");
    if ($("oStart").checked && lang === "la" && kind !== "word") {
      text = LA_START + (kind === "paragraph" ? "\n\n" : " ") + text;
    }
    if (html) {
      text = text.split(/\n{2,}/).map(function (p) { return "<p>" + p.trim() + "</p>"; }).join("\n");
    }
    return text;
  }

  function run() {
    var text = generate();
    $("output").value = text;
    var words = text.trim() ? text.replace(/<[^>]+>/g, "").trim().split(/\s+/).length : 0;
    $("outStats").textContent = text.length + " karakter · " + words + " kelime";
    $("note").textContent = "Üretildi.";
    $("note").className = "status-line ok";
  }

  $("genBtn").addEventListener("click", run);
  $("copyBtn").addEventListener("click", function () {
    if (!$("output").value) { AD.toast("Önce metin üret.", "bad"); return; }
    AD.copy($("output").value, "Kopyalandı.");
  });
  $("downloadBtn").addEventListener("click", function () {
    if (!$("output").value) { AD.toast("Önce metin üret.", "bad"); return; }
    AD.download($("output").value, "lorem-" + Date.now() + ($("oHtml").checked ? ".html" : ".txt"), "text/plain;charset=utf-8");
  });
  $("kind").addEventListener("change", function () {
    $("perPara").disabled = $("kind").value !== "paragraph";
  });

  run();
})();
