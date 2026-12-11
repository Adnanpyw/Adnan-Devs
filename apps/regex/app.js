/* ============================================================
   Regex Test Aracı — Adnan Devs
   Canlı eşleşme, gruplar, vurgulama, değiştirme, hazır desenler.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>Düzenli ifade</h3><span class="muted tiny">Desen değiştikçe sonuç anında güncellenir</span></div>' +
      '<label class="field"><span>Desen</span><input type="text" id="pattern" spellcheck="false" placeholder="\\b\\d{3,4}\\b" value="\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b" /></label>' +
      '<div class="opt-grid" style="margin-top:12px">' +
        '<label class="opt"><input type="checkbox" id="fGlobal" checked /> <span>global (g)</span></label>' +
        '<label class="opt"><input type="checkbox" id="fInsensitive" /> <span>büyük/küçük harf yok say (i)</span></label>' +
        '<label class="opt"><input type="checkbox" id="fMultiline" /> <span>çok satır (m)</span></label>' +
        '<label class="opt"><input type="checkbox" id="fDotAll" /> <span>satır sonu dahil (s)</span></label>' +
        '<label class="opt"><input type="checkbox" id="fUnicode" checked /> <span>Unicode (u)</span></label>' +
      '</div>' +
      '<div class="panel-header" style="margin-top:18px"><h3>Test metni</h3><span id="testInfo" class="muted tiny"></span></div>' +
      '<label class="field"><textarea id="test" rows="7" spellcheck="false" placeholder="Test edilecek metni buraya yapıştır…"></textarea></label>' +
      '<div class="action-row">' +
        '<button id="sampleBtn" class="btn btn-ghost" type="button">Örnek metin</button>' +
        '<button id="clearBtn" class="btn btn-ghost" type="button">Temizle</button>' +
      '</div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Vurgulanmış sonuç</h3><span id="matchCount" class="badge"></span></div>' +
      '<div id="highlight" class="regex-preview"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Eşleşmeler</h3><span class="muted tiny">Grup numaralarıyla</span></div>' +
      '<div id="matches" class="table-wrap"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Değiştir</h3><span class="muted tiny">$1, $2 ile grupları kullan</span></div>' +
      '<label class="field"><input type="text" id="replaceWith" placeholder="[$&]  ya da  $1-$2" /></label>' +
      '<div class="action-row">' +
        '<button id="replaceBtn" class="btn btn-primary" type="button">Değiştir</button>' +
        '<button id="copyReplaced" class="btn btn-ghost" type="button">Sonucu kopyala</button>' +
      '</div>' +
      '<label class="field"><textarea id="replaceOut" rows="6" readonly placeholder="Değiştirilmiş metin…"></textarea></label>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Hazır desenler</h3><span class="muted tiny">Birine bas, desen dolar</span></div>' +
      '<div class="btn-grid" id="presets"></div>' +
    '</section>';

  var PRESETS = [
    ["E-posta", "\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b", ""],
    ["Telefon (TR)", "\\b(0?5\\d{2})[\\s-]?\\d{3}[\\s-]?\\d{2}[\\s-]?\\d{2}\\b", ""],
    ["URL", "https?:\\/\\/[^\\s\"'<>]+", "g"],
    ["TC kimlik (11 hane)", "\\b[1-9]\\d{10}\\b", "g"],
    ["IBAN (TR)", "\\bTR\\d{2}[\\s]?(?:\\d{4}[\\s]?){5}\\d{2}\\b", "g"],
    ["Tarih (gg.aa.yyyy)", "\\b(0?[1-9]|[12]\\d|3[01])\\.(0?[1-9]|1[0-2])\\.(\\d{4})\\b", "g"],
    ["Saat", "\\b([01]?\\d|2[0-3]):[0-5]\\d(:[0-5]\\d)?\\b", "g"],
    ["IP adresi", "\\b(?:(?:25[0-5]|2[0-4]\\d|[01]?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|[01]?\\d?\\d)\\b", "g"],
    ["HTML etiketi", "<\\/?[a-zA-Z][^>]*>", "g"],
    ["Yinelenen kelime", "\\b(\\w+)\\s+\\1\\b", "gi"],
    ["Boşluk fazlalığı", "[ \\t]{2,}", "g"],
    ["Satır sonu", "\\r?\\n", "g"],
    ["Sayı (ondalık)", "\\b\\d+([.,]\\d+)?\\b", "g"],
    ["Renk kodu (#hex)", "#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\\b", "g"],
  ];

  var SAMPLE =
    "Merhaba, bize ulasın: destek@adnan.dev veya satis@ornek.com\n" +
    "Telefon: 0555 123 45 67, sabit: 0212-555-44-33\n" +
    "Site: https://adnanpyw.github.io/Adnan-Devs/ ve http://ornek.com/sayfa\n" +
    "Tarih: 11.12.2026 saat 14:35\n" +
    "IBAN: TR33 0006 1005 1978 6457 8413 26\n" +
    "Bu bu satırda yinelenen kelime var. Renk: #d92b1f";

  function flags() {
    var f = "";
    if ($("fGlobal").checked) f += "g";
    if ($("fInsensitive").checked) f += "i";
    if ($("fMultiline").checked) f += "m";
    if ($("fDotAll").checked) f += "s";
    if ($("fUnicode").checked) f += "u";
    return f;
  }

  function run() {
    var pattern = $("pattern").value;
    var text = $("test").value;
    $("testInfo").textContent = text.length + " karakter";
    var hl = $("highlight");
    var badge = $("matchCount");

    if (!pattern) {
      hl.textContent = text || "Test metni gir…";
      badge.textContent = "";
      $("matches").innerHTML = "";
      $("note").textContent = "";
      $("note").className = "status-line";
      return;
    }

    var re;
    try { re = new RegExp(pattern, flags()); }
    catch (e) {
      $("note").textContent = "Desen hatası: " + e.message;
      $("note").className = "status-line bad";
      hl.textContent = text;
      badge.textContent = "";
      return;
    }

    $("note").textContent = "";
    $("note").className = "status-line";

    var matches = [];
    if (flags().indexOf("g") > -1) {
      var m;
      var guard = 0;
      while ((m = re.exec(text)) !== null) {
        matches.push(m);
        if (m[0] === "") re.lastIndex++;
        if (++guard > 5000) break;
      }
    } else {
      var one = re.exec(text);
      if (one) matches.push(one);
    }

    badge.textContent = matches.length + " eşleşme";
    badge.className = "badge " + (matches.length ? "ok" : "bad");

    // vurgulama
    var html = "";
    var last = 0;
    matches.forEach(function (m) {
      var idx = m.index;
      html += AD.esc(text.slice(last, idx));
      html += '<mark>' + AD.esc(m[0]) + '</mark>';
      last = idx + m[0].length;
    });
    html += AD.esc(text.slice(last));
    hl.innerHTML = html || '<span class="muted">(boş)</span>';

    // tablo
    if (!matches.length) {
      $("matches").innerHTML = '<div class="status-line bad">Eşleşme yok.</div>';
    } else {
      var rows = '<table class="data-table"><thead><tr><th>#</th><th>Konum</th><th>Eşleşme</th><th>Gruplar</th></tr></thead><tbody>';
      matches.slice(0, 200).forEach(function (m, i) {
        var groups = m.slice(1).map(function (g, gi) {
          return g === undefined ? "$" + (gi + 1) + ": —" : "$" + (gi + 1) + ": " + g;
        }).join("  ·  ");
        rows += '<tr><td>' + (i + 1) + '</td><td>' + m.index + '</td><td><code>' + AD.esc(m[0]) + '</code></td><td class="tiny">' + AD.esc(groups) + '</td></tr>';
      });
      rows += '</tbody></table>';
      if (matches.length > 200) rows += '<div class="muted tiny">İlk 200 eşleşme gösteriliyor.</div>';
      $("matches").innerHTML = rows;
    }
  }

  $("replaceBtn").addEventListener("click", function () {
    var pattern = $("pattern").value;
    if (!pattern) { AD.toast("Önce desen gir.", "bad"); return; }
    var re;
    try { re = new RegExp(pattern, flags()); }
    catch (e) { AD.toast("Desen hatası: " + e.message, "bad"); return; }
    try {
      $("replaceOut").value = $("test").value.replace(re, $("replaceWith").value);
      AD.toast("Değiştirildi.", "ok");
    } catch (e) { AD.toast("Değiştirilemedi: " + e.message, "bad"); }
  });
  $("copyReplaced").addEventListener("click", function () {
    if (!$("replaceOut").value) { AD.toast("Önce değiştir.", "bad"); return; }
    AD.copy($("replaceOut").value, "Kopyalandı.");
  });

  $("presets").innerHTML = PRESETS.map(function (p, i) {
    return '<button class="btn btn-secondary" type="button" data-preset="' + i + '">' + AD.esc(p[0]) + '</button>';
  }).join("");
  AD.$$("[data-preset]").forEach(function (b) {
    b.addEventListener("click", function () {
      var p = PRESETS[Number(b.dataset.preset)];
      $("pattern").value = p[1];
      $("fGlobal").checked = p[2].indexOf("g") > -1;
      $("fInsensitive").checked = p[2].indexOf("i") > -1;
      if (!$("test").value) $("test").value = SAMPLE;
      run();
    });
  });

  ["pattern", "test"].forEach(function (id) { $(id).addEventListener("input", run); });
  ["fGlobal", "fInsensitive", "fMultiline", "fDotAll", "fUnicode"].forEach(function (id) {
    $(id).addEventListener("change", run);
  });
  $("sampleBtn").addEventListener("click", function () { $("test").value = SAMPLE; run(); });
  $("clearBtn").addEventListener("click", function () {
    $("pattern").value = ""; $("test").value = ""; $("replaceOut").value = ""; run();
  });

  $("test").value = SAMPLE;
  run();
})();
