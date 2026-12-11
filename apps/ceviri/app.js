/* ============================================================
   Yazım & Düzeltme — Adnan Devs
   Fazla boşluk, yinelenen satır, karışık harf, noktalama düzeltme.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>Metin</h3><span id="liveStats" class="muted tiny">0 karakter</span></div>' +
      '<label class="field"><textarea id="input" rows="9" placeholder="Düzeltilecek metni buraya yapıştır…"></textarea></label>' +
      '<div class="action-row">' +
        '<button id="pasteBtn" class="btn btn-ghost" type="button">Panodan yapıştır</button>' +
        '<button id="sampleBtn" class="btn btn-ghost" type="button">Örnek metin</button>' +
        '<button id="clearBtn" class="btn btn-ghost" type="button">Temizle</button>' +
      '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Düzeltmeler</h3><span class="muted tiny">İstediğini seç, sonuç hemen aşağıda</span></div>' +
      '<div class="opt-grid">' +
        '<label class="opt"><input type="checkbox" id="oSpaces" checked /> <span>Fazla boşlukları tek yap</span></label>' +
        '<label class="opt"><input type="checkbox" id="oLines" checked /> <span>Boş satırları topla</span></label>' +
        '<label class="opt"><input type="checkbox" id="oTrim" checked /> <span>Satır başı/sonu boşlukları sil</span></label>' +
        '<label class="opt"><input type="checkbox" id="oPunct" checked /> <span>Noktalama öncesi boşluğu sil</span></label>' +
        '<label class="opt"><input type="checkbox" id="oDedupe" /> <span>Yinelenen satırları kaldır</span></label>' +
        '<label class="opt"><input type="checkbox" id="oCase" /> <span>KARIŞIK HARFLERİ düzelt</span></label>' +
        '<label class="opt"><input type="checkbox" id="oQuotes" checked /> <span>Akıllı tırnakları düzelt</span></label>' +
        '<label class="opt"><input type="checkbox" id="oTurkish" /> <span>Türkçe karakterleri geri getir (de→değil vb.)</span></label>' +
      '</div>' +
      '<div class="action-row" style="margin-top:14px">' +
        '<button id="fixBtn" class="btn btn-primary" type="button">Düzelt</button>' +
        '<button id="undoBtn" class="btn btn-ghost" type="button">Geri al</button>' +
      '</div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Sonuç</h3><span id="diffInfo" class="muted tiny"></span></div>' +
      '<label class="field"><textarea id="output" rows="9" readonly placeholder="Düzeltilmiş metin burada görünecek…"></textarea></label>' +
      '<div class="action-row">' +
        '<button id="copyBtn" class="btn btn-primary" type="button">Sonucu Kopyala</button>' +
        '<button id="applyBtn" class="btn btn-secondary" type="button">Sonucu girdiye aktar</button>' +
        '<button id="downloadBtn" class="btn btn-ghost" type="button">.txt indir</button>' +
      '</div>' +
    '</section>';

  var history = [];

  var SAMPLE =
    "Merhaba ,  bu   bir    deneme metni .\n\n\n\nCümleler arasında   fazla boşluk var.\nCümleler arasında   fazla boşluk var.\nBU SATIR TAMAMEN BÜYÜK YAZILMIŞ.\n“Akıllı tırnaklar” ve – uzun tire – düzeltilmeli…\n\n\nSondaki satır da düzeltilecek   ";

  function turkishFix(s) {
    return s
      .replace(/\bde\b(?=\s|$|[.,;!?])/g, "de")
      .replace(/\bki\b(?=\s)/g, "ki");
  }

  function caseFix(s) {
    // tümü büyük satırları cümle biçimine çevir
    return s.split("\n").map(function (line) {
      var letters = line.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g, "");
      if (letters.length > 12 && letters === letters.toLocaleUpperCase("tr-TR")) {
        var low = line.toLocaleLowerCase("tr-TR");
        return low.replace(/(^|[.!?…]\s+)(\S)/g, function (m, p, ch) {
          return p + ch.toLocaleUpperCase("tr-TR");
        });
      }
      return line;
    }).join("\n");
  }

  function fix(src) {
    var out = src;
    if ($("oQuotes").checked) {
      out = out.replace(/[“”„]/g, '"').replace(/[‘’‚]/g, "'").replace(/[–—]/g, "-").replace(/\u00A0/g, " ");
    }
    if ($("oPunct").checked) {
      out = out.replace(/\s+([.,;:!?…])/g, "$1").replace(/([.,;:!?…])(?=[^\s\d.,;:!?…])/g, "$1 ");
    }
    if ($("oSpaces").checked) {
      out = out.replace(/[ \t]+/g, " ");
    }
    if ($("oTrim").checked) {
      out = out.split("\n").map(function (l) { return l.trim(); }).join("\n");
    }
    if ($("oLines").checked) {
      out = out.replace(/\n{3,}/g, "\n\n");
    }
    if ($("oDedupe").checked) {
      var seen = Object.create(null);
      out = out.split("\n").filter(function (l) {
        var k = l.trim();
        if (!k) return true;
        if (seen[k]) return false;
        seen[k] = 1;
        return true;
      }).join("\n");
    }
    if ($("oCase").checked) out = caseFix(out);
    if ($("oTurkish").checked) out = turkishFix(out);
    return out.trim();
  }

  function stats() {
    var v = $("input").value;
    $("liveStats").textContent = v.length + " karakter · " + (v.trim() ? v.trim().split(/\s+/).length : 0) + " kelime";
  }

  $("input").addEventListener("input", stats);
  $("pasteBtn").addEventListener("click", function () {
    if (!navigator.clipboard || !navigator.clipboard.readText) { AD.toast("Panoya erişilemedi.", "bad"); return; }
    navigator.clipboard.readText().then(function (t) { $("input").value = t; stats(); AD.toast("Yapıştırıldı.", "ok"); })
      .catch(function () { AD.toast("Panoya erişilemedi.", "bad"); });
  });
  $("sampleBtn").addEventListener("click", function () { $("input").value = SAMPLE; stats(); });
  $("clearBtn").addEventListener("click", function () {
    $("input").value = ""; $("output").value = ""; $("note").textContent = ""; $("diffInfo").textContent = ""; stats();
  });
  $("fixBtn").addEventListener("click", function () {
    var src = $("input").value;
    if (!src.trim()) { AD.toast("Önce metin gir.", "bad"); return; }
    history.push(src);
    var out = fix(src);
    $("output").value = out;
    var saved = src.length - out.length;
    $("note").textContent = "Düzeltildi · " + (saved >= 0 ? saved + " karakter kısaldı" : Math.abs(saved) + " karakter eklendi");
    $("note").className = "status-line ok";
    $("diffInfo").textContent = src.split("\n").length + " → " + out.split("\n").length + " satır";
  });
  $("undoBtn").addEventListener("click", function () {
    if (!history.length) { AD.toast("Geri alınacak adım yok.", "bad"); return; }
    $("input").value = history.pop();
    $("output").value = "";
    $("note").textContent = "Geri alındı.";
    $("note").className = "status-line ok";
    stats();
  });
  $("applyBtn").addEventListener("click", function () {
    if (!$("output").value) { AD.toast("Önce düzelt.", "bad"); return; }
    history.push($("input").value);
    $("input").value = $("output").value;
    stats();
    AD.toast("Sonuç girdiye aktarıldı.", "ok");
  });
  $("copyBtn").addEventListener("click", function () {
    if (!$("output").value) { AD.toast("Kopyalanacak sonuç yok.", "bad"); return; }
    AD.copy($("output").value, "Kopyalandı.");
  });
  $("downloadBtn").addEventListener("click", function () {
    if (!$("output").value) { AD.toast("İndirilecek sonuç yok.", "bad"); return; }
    AD.download($("output").value, "duzeltilmis-" + Date.now() + ".txt", "text/plain;charset=utf-8");
  });

  stats();
})();
