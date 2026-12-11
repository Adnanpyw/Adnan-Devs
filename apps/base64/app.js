/* ============================================================
   Base64 & URL Kodlayıcı — Adnan Devs
   Metin/dosya Base64, URL encode/decode, URL ayrıştırma.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="tabs" id="tabs">' +
        '<button class="tab active" data-tab="b64" type="button">Base64</button>' +
        '<button class="tab" data-tab="url" type="button">URL kodlama</button>' +
        '<button class="tab" data-tab="parse" type="button">URL ayrıştır</button>' +
      '</div>' +
      '<div id="panes"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Sonuç</h3><span id="outInfo" class="muted tiny"></span></div>' +
      '<label class="field"><textarea id="output" rows="8" spellcheck="false" readonly placeholder="Sonuç burada…"></textarea></label>' +
      '<div class="action-row">' +
        '<button id="copyBtn" class="btn btn-primary" type="button">Kopyala</button>' +
        '<button id="downloadBtn" class="btn btn-ghost" type="button">İndir</button>' +
      '</div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>';

  var PANES = {
    b64: '<div class="panel-header"><h3>Metin</h3><span class="muted tiny">UTF-8 destekli</span></div>' +
      '<label class="field"><textarea id="input" rows="6" spellcheck="false" placeholder="Kodlanacak metin ya da çözülecek Base64…"></textarea></label>' +
      '<div class="action-row">' +
        '<button id="encBtn" class="btn btn-primary" type="button">Base64\'e çevir</button>' +
        '<button id="decBtn" class="btn btn-secondary" type="button">Base64\'ten çöz</button>' +
        '<label class="btn btn-ghost" style="cursor:pointer">Dosya seç<input type="file" id="fileIn" hidden /></label>' +
        '<label class="btn btn-ghost" style="cursor:pointer">Base64 dosyası<input type="file" id="b64In" hidden accept=".txt,.b64" /></label>' +
      '</div>' +
      '<div id="fileInfo" class="muted tiny" style="margin-top:10px"></div>',
    url: '<div class="panel-header"><h3>Metin</h3><span class="muted tiny">encodeURIComponent / decodeURIComponent</span></div>' +
      '<label class="field"><textarea id="input" rows="6" spellcheck="false" placeholder="URL kodlanacak metin ya da çözülecek URL…"></textarea></label>' +
      '<div class="action-row">' +
        '<button id="urlEncBtn" class="btn btn-primary" type="button">URL kodla</button>' +
        '<button id="urlDecBtn" class="btn btn-secondary" type="button">URL çöz</button>' +
      '</div>' +
      '<div class="panel-header" style="margin-top:18px"><h3>Sorgu dizesi</h3></div>' +
      '<label class="field"><input type="text" id="qsInput" placeholder="?a=1&amp;b=merhaba dünya" /></label>' +
      '<div class="action-row"><button id="qsBtn" class="btn btn-secondary" type="button">Parametrelere ayır</button></div>',
    parse: '<div class="panel-header"><h3>URL</h3><span class="muted tiny">Parçalarına ayrılır</span></div>' +
      '<label class="field"><input type="text" id="parseInput" placeholder="https://ornek.com/yol?sayfa=2#bolum" /></label>' +
      '<div class="action-row"><button id="parseBtn" class="btn btn-primary" type="button">Ayrıştır</button></div>',
  };

  var active = "b64";

  function mount(key) {
    active = key;
    AD.$$("#tabs .tab").forEach(function (t) {
      t.classList.toggle("active", t.dataset.tab === key);
      t.setAttribute("aria-selected", String(t.dataset.tab === key));
    });
    $("panes").innerHTML = PANES[key];
    $("output").value = "";
    $("note").textContent = "";
    bind(key);
  }

  function out(text, msg) {
    $("output").value = text;
    $("outInfo").textContent = text.length + " karakter";
    $("note").textContent = msg || "";
    $("note").className = "status-line ok";
  }

  function fail(msg) {
    $("note").textContent = msg;
    $("note").className = "status-line bad";
  }

  function b64encode(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function b64decode(b64) {
    var clean = String(b64).replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/");
    while (clean.length % 4) clean += "=";
    var bin = atob(clean);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  }

  function bind(key) {
    if (key === "b64") {
      $("encBtn").addEventListener("click", function () {
        var v = $("input").value;
        if (!v) { fail("Önce metin gir."); return; }
        try { out(b64encode(v), "✓ Kodlandı · " + v.length + " → " + b64encode(v).length + " karakter"); }
        catch (e) { fail("Kodlanamadı: " + e.message); }
      });
      $("decBtn").addEventListener("click", function () {
        var v = $("input").value.trim();
        if (!v) { fail("Önce Base64 gir."); return; }
        try { out(b64decode(v), "✓ Çözüldü."); }
        catch (e) { fail("Geçerli Base64 değil."); }
      });
      $("fileIn").addEventListener("change", function (e) {
        var f = e.target.files[0];
        if (!f) return;
        if (f.size > 8 * 1024 * 1024) { fail("Dosya 8 MB'tan büyük. Daha küçük bir dosya seç."); return; }
        AD.readFile(f, "arrayBuffer").then(function (buf) {
          var bytes = new Uint8Array(buf);
          var bin = "";
          for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
          var b64 = btoa(bin);
          $("input").value = b64;
          out(b64, "✓ Dosya kodlandı · " + f.name + " · " + f.size + " bayt");
          $("fileInfo").textContent = f.name + " · " + (f.size / 1024).toFixed(1) + " KB · data URL için aşağıyı kopyala";
        }).catch(function () { fail("Dosya okunamadı."); });
      });
      $("b64In").addEventListener("change", function (e) {
        var f = e.target.files[0];
        if (!f) return;
        AD.readFile(f, "text").then(function (t) {
          $("input").value = t.trim();
          $("fileInfo").textContent = f.name + " yüklendi. \"Base64'ten çöz\" düğmesine bas.";
        }).catch(function () { fail("Dosya okunamadı."); });
      });
    } else if (key === "url") {
      $("urlEncBtn").addEventListener("click", function () {
        var v = $("input").value;
        if (!v) { fail("Önce metin gir."); return; }
        out(encodeURIComponent(v), "✓ URL kodlandı.");
      });
      $("urlDecBtn").addEventListener("click", function () {
        var v = $("input").value.trim();
        if (!v) { fail("Önce kodlanmış metin gir."); return; }
        try { out(decodeURIComponent(v), "✓ Çözüldü."); }
        catch (e) { fail("Geçersiz kodlama: " + e.message); }
      });
      $("qsBtn").addEventListener("click", function () {
        var v = $("qsInput").value.trim().replace(/^\?/, "");
        if (!v) { fail("Sorgu dizesi gir."); return; }
        try {
          var p = new URLSearchParams(v);
          var lines = [];
          p.forEach(function (val, k) { lines.push(k + " = " + val); });
          out(lines.length ? lines.join("\n") : "(parametre yok)", "✓ " + lines.length + " parametre");
        } catch (e) { fail("Ayrıştırılamadı."); }
      });
    } else {
      $("parseBtn").addEventListener("click", function () {
        var v = $("parseInput").value.trim();
        if (!v) { fail("URL gir."); return; }
        try {
          var u = new URL(v.indexOf("://") > -1 ? v : "https://" + v);
          var rows = [
            ["Protokol", u.protocol.replace(":", "")],
            ["Ana makine", u.hostname],
            ["Port", u.port || "(varsayılan)"],
            ["Yol", u.pathname || "/"],
            ["Sorgu", u.search || "(yok)"],
            ["Parça (#)", u.hash || "(yok)"],
            ["Kullanıcı", u.username || "(yok)"],
            ["Tam adres", u.href],
          ];
          u.searchParams.forEach(function (val, k) { rows.push(["Parametre: " + k, val]); });
          out(rows.map(function (r) { return r[0] + ": " + r[1]; }).join("\n"), "✓ Ayrıştırıldı.");
        } catch (e) { fail("Geçerli bir URL değil."); }
      });
    }
  }

  AD.$$("#tabs .tab").forEach(function (t) {
    t.addEventListener("click", function () { mount(t.dataset.tab); });
  });

  $("copyBtn").addEventListener("click", function () {
    if (!$("output").value) { AD.toast("Kopyalanacak sonuç yok.", "bad"); return; }
    AD.copy($("output").value, "Kopyalandı.");
  });
  $("downloadBtn").addEventListener("click", function () {
    if (!$("output").value) { AD.toast("İndirilecek sonuç yok.", "bad"); return; }
    AD.download($("output").value, "cikti-" + Date.now() + ".txt", "text/plain;charset=utf-8");
  });

  mount("b64");
})();
