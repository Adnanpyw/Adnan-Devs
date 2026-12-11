/* ============================================================
   JSON Biçimlendirici — Adnan Devs
   Güzelleştir, küçült, doğrula, sırala, alan ağacı, CSV'ye çevir.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>JSON girdi</h3><span id="inInfo" class="muted tiny">0 karakter</span></div>' +
      '<label class="field"><textarea id="input" rows="10" spellcheck="false" placeholder=\'{"ornek": "JSON", "sayi": 42}\'></textarea></label>' +
      '<div class="action-row">' +
        '<button id="pasteBtn" class="btn btn-ghost" type="button">Panodan yapıştır</button>' +
        '<button id="sampleBtn" class="btn btn-ghost" type="button">Örnek</button>' +
        '<button id="clearBtn" class="btn btn-ghost" type="button">Temizle</button>' +
      '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>İşlem</h3><span class="muted tiny">Sonuç hemen aşağıda</span></div>' +
      '<div class="btn-grid">' +
        '<button class="btn btn-primary" data-op="pretty" type="button">Güzelleştir (2 boşluk)</button>' +
        '<button class="btn btn-secondary" data-op="pretty4" type="button">Güzelleştir (4 boşluk)</button>' +
        '<button class="btn btn-secondary" data-op="min" type="button">Küçült</button>' +
        '<button class="btn btn-secondary" data-op="sort" type="button">Anahtarları sırala</button>' +
        '<button class="btn btn-secondary" data-op="validate" type="button">Doğrula</button>' +
        '<button class="btn btn-secondary" data-op="tree" type="button">Alan ağacı</button>' +
        '<button class="btn btn-secondary" data-op="csv" type="button">CSV\'ye çevir</button>' +
        '<button class="btn btn-secondary" data-op="escape" type="button">String olarak kaçır</button>' +
      '</div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Sonuç</h3><span id="outInfo" class="muted tiny"></span></div>' +
      '<label class="field"><textarea id="output" rows="12" spellcheck="false" readonly placeholder="Sonuç burada görünecek…"></textarea></label>' +
      '<div class="action-row">' +
        '<button id="copyBtn" class="btn btn-primary" type="button">Kopyala</button>' +
        '<button id="downloadBtn" class="btn btn-secondary" type="button">.json indir</button>' +
      '</div>' +
    '</section>' +
    '<section class="card" id="treeCard" style="display:none">' +
      '<div class="panel-header"><h3>Alan ağacı</h3><span class="muted tiny">Türler ve örnek değerler</span></div>' +
      '<div class="table-wrap"><table id="tree" class="data-table"></table></div>' +
    '</section>';

  var SAMPLE = JSON.stringify({
    site: "Adnan Devs",
    surum: 2,
    ozellikler: ["PDF", "Kasa", "QR"],
    arac: { adet: 31, dil: ["tr", "en"], ucretsiz: true },
    iletisim: { mail: "bulgueradnan@gmail.com" },
  }, null, 2);

  function parse() {
    var raw = $("input").value.trim();
    if (!raw) throw new Error("Önce JSON gir.");
    return JSON.parse(raw);
  }

  function sortDeep(v) {
    if (Array.isArray(v)) return v.map(sortDeep);
    if (v && typeof v === "object") {
      var out = {};
      Object.keys(v).sort().forEach(function (k) { out[k] = sortDeep(v[k]); });
      return out;
    }
    return v;
  }

  function walk(v, prefix, rows) {
    if (Array.isArray(v)) {
      rows.push([prefix || "(kök)", "dizi", v.length + " öğe"]);
      v.slice(0, 3).forEach(function (item, i) { walk(item, (prefix || "") + "[" + i + "]", rows); });
      if (v.length > 3) rows.push([(prefix || "") + "[…]", "dizi", "+" + (v.length - 3) + " öğe daha"]);
      return;
    }
    if (v && typeof v === "object") {
      if (prefix) rows.push([prefix, "nesne", Object.keys(v).length + " alan"]);
      Object.keys(v).forEach(function (k) {
        walk(v[k], prefix ? prefix + "." + k : k, rows);
      });
      return;
    }
    rows.push([prefix || "(kök)", v === null ? "null" : typeof v, String(v).slice(0, 60)]);
  }

  function toCsv(arr) {
    if (!Array.isArray(arr)) throw new Error("CSV için kök bir dizi olmalı.");
    if (!arr.length) throw new Error("Dizi boş.");
    var keys = [];
    arr.forEach(function (o) {
      if (o && typeof o === "object") Object.keys(o).forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); });
    });
    if (!keys.length) throw new Error("Dizi içinde nesne yok.");
    var esc = function (v) {
      var s = v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
      return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    var lines = [keys.join(";")];
    arr.forEach(function (o) {
      lines.push(keys.map(function (k) { return esc(o && o[k]); }).join(";"));
    });
    return "\uFEFF" + lines.join("\n");
  }

  function run(op) {
    $("treeCard").style.display = "none";
    var data;
    try { data = parse(); }
    catch (e) {
      $("output").value = "";
      $("note").textContent = "Geçerli JSON değil: " + e.message;
      $("note").className = "status-line bad";
      return;
    }

    var out = "";
    try {
      if (op === "pretty") out = JSON.stringify(data, null, 2);
      else if (op === "pretty4") out = JSON.stringify(data, null, 4);
      else if (op === "min") out = JSON.stringify(data);
      else if (op === "sort") out = JSON.stringify(sortDeep(data), null, 2);
      else if (op === "escape") out = JSON.stringify(JSON.stringify(data));
      else if (op === "csv") out = toCsv(data);
      else if (op === "validate") {
        var rows = 0;
        (function count(v) { if (v && typeof v === "object") Object.keys(v).forEach(function (k) { rows++; count(v[k]); }); })(data);
        out = JSON.stringify(data, null, 2);
        $("note").textContent = "✓ Geçerli JSON · " + rows + " alan · " + (Array.isArray(data) ? "dizi" : "nesne");
        $("note").className = "status-line ok";
      } else if (op === "tree") {
        var trows = [];
        walk(data, "", trows);
        $("tree").innerHTML = '<thead><tr><th>Alan</th><th>Tür</th><th>Değer</th></tr></thead><tbody>' +
          trows.map(function (r) {
            return '<tr><td><code>' + AD.esc(r[0]) + '</code></td><td>' + AD.esc(r[1]) + '</td><td class="tiny">' + AD.esc(r[2]) + '</td></tr>';
          }).join("") + '</tbody>';
        $("treeCard").style.display = "";
        $("note").textContent = "✓ " + trows.length + " alan listelendi.";
        $("note").className = "status-line ok";
        $("output").value = JSON.stringify(data, null, 2);
        updateInfo();
        return;
      }
    } catch (e) {
      $("note").textContent = "İşlem yapılamadı: " + e.message;
      $("note").className = "status-line bad";
      return;
    }

    $("output").value = out;
    if (op !== "validate") {
      $("note").textContent = "✓ Hazır · " + out.length + " karakter";
      $("note").className = "status-line ok";
    }
    updateInfo();
  }

  function updateInfo() {
    $("inInfo").textContent = $("input").value.length + " karakter";
    $("outInfo").textContent = $("output").value.length + " karakter";
  }

  AD.$$("[data-op]").forEach(function (b) {
    b.addEventListener("click", function () { run(b.dataset.op); });
  });

  $("input").addEventListener("input", updateInfo);
  $("sampleBtn").addEventListener("click", function () { $("input").value = SAMPLE; updateInfo(); run("pretty"); });
  $("clearBtn").addEventListener("click", function () {
    $("input").value = ""; $("output").value = ""; $("note").textContent = ""; $("treeCard").style.display = "none"; updateInfo();
  });
  $("pasteBtn").addEventListener("click", function () {
    if (!navigator.clipboard || !navigator.clipboard.readText) { AD.toast("Panoya erişilemedi.", "bad"); return; }
    navigator.clipboard.readText().then(function (t) { $("input").value = t; updateInfo(); run("pretty"); })
      .catch(function () { AD.toast("Panoya erişilemedi.", "bad"); });
  });
  $("copyBtn").addEventListener("click", function () {
    if (!$("output").value) { AD.toast("Kopyalanacak sonuç yok.", "bad"); return; }
    AD.copy($("output").value, "Kopyalandı.");
  });
  $("downloadBtn").addEventListener("click", function () {
    if (!$("output").value) { AD.toast("İndirilecek sonuç yok.", "bad"); return; }
    var isCsv = $("output").value.indexOf(";") > -1 && $("output").value.indexOf("{") === -1;
    AD.download($("output").value, "veri-" + Date.now() + (isCsv ? ".csv" : ".json"), isCsv ? "text/csv;charset=utf-8" : "application/json");
  });

  updateInfo();
})();
