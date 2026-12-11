/* ============================================================
   Parola Sağlık Taraması — Adnan Devs
   Parolaları cihazda tarar: zayıf, tekrar eden, eski, sızmış desen.
   Hiçbir parola kaydedilmez, hiçbir yere gönderilmez.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>Parola ekle</h3><span class="muted tiny">Yalnızca bu sekmede, bellekte tutulur</span></div>' +
      '<div class="opt-grid">' +
        '<label class="field"><span>Etiket (hangi hesap?)</span><input type="text" id="label" placeholder="ör. Gmail" /></label>' +
        '<label class="field"><span>Parola</span><input type="password" id="pw" placeholder="Parola" autocomplete="new-password" /></label>' +
        '<label class="field"><span>Son değişim (opsiyonel)</span><input type="date" id="changed" /></label>' +
      '</div>' +
      '<div class="action-row" style="margin-top:14px">' +
        '<button id="addBtn" class="btn btn-primary" type="button">Listeye ekle</button>' +
        '<button id="bulkBtn" class="btn btn-secondary" type="button">Toplu yapıştır</button>' +
        '<button id="clearBtn" class="btn btn-ghost" type="button">Listeyi temizle</button>' +
      '</div>' +
      '<div id="bulkWrap" style="display:none;margin-top:14px">' +
        '<label class="field"><span>Her satıra bir parola (etiket;parola biçimi de olur)</span>' +
        '<textarea id="bulk" rows="6" spellcheck="false" placeholder="Gmail;Sifre123&#10;Instagram;qwerty"></textarea></label>' +
        '<div class="action-row"><button id="bulkAdd" class="btn btn-secondary" type="button">Hepsini ekle</button></div>' +
      '</div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Tarama özeti</h3><span id="countBadge" class="badge"></span></div>' +
      '<div id="summary" class="stats-grid"></div>' +
      '<div id="issues" style="margin-top:18px"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Liste</h3><span class="muted tiny">Parolalar gizli gösterilir</span></div>' +
      '<div class="table-wrap"><table id="table" class="data-table"></table></div>' +
    '</section>';

  var items = [];

  var COMMON = ("123456 password 123456789 12345678 12345 qwerty abc123 111111 1234567 iloveyou " +
    "adobe123 admin 123123 letmein 1234 monkey shadow sunshine password1 princess azerty " +
    "000000 trustno1 dragon baseball 654321 superman qwerty123 welcome login passw0rd " +
    "starwars 121212 555555 mustang 666666 777777 football 888888 1234567890 turkiye istanbul " +
    "ankara merhaba sifre sifre123 parola parola123").split(/\s+/);

  var KEYBOARD_RUNS = ["qwerty", "asdf", "zxcv", "1234", "abcd", "qazwsx", "1q2w3e"];

  function score(pw) {
    var reasons = [];
    var bits = 0;
    var classes = 0;
    if (/[a-z]/.test(pw)) classes++;
    if (/[A-Z]/.test(pw)) classes++;
    if (/[0-9]/.test(pw)) classes++;
    if (/[^A-Za-z0-9]/.test(pw)) classes++;
    var pool = 0;
    if (/[a-z]/.test(pw)) pool += 26;
    if (/[A-Z]/.test(pw)) pool += 26;
    if (/[0-9]/.test(pw)) pool += 10;
    if (/[^A-Za-z0-9]/.test(pw)) pool += 33;
    bits = pw.length * Math.log2(pool || 1);

    var low = pw.toLowerCase();

    if (pw.length < 8) reasons.push("8 karakterden kısa");
    else if (pw.length < 12) reasons.push("12 karakterin altında");
    if (classes < 3) reasons.push("karakter çeşidi az (" + classes + "/4)");
    if (COMMON.indexOf(low) > -1) reasons.push("çok kullanılan parola listesinde");
    if (/^(.)\1+$/.test(pw)) reasons.push("tek karakterin tekrarı");
    if (/^\d+$/.test(pw)) reasons.push("sadece rakam");
    if (/^[a-zA-Z]+$/.test(pw)) reasons.push("sadece harf");
    KEYBOARD_RUNS.forEach(function (run) { if (low.indexOf(run) > -1) reasons.push("klavye dizisi (" + run + ")"); });
    if (/(19|20)\d{2}$/.test(pw)) reasons.push("yıl ile bitiyor");
    if (/^[A-Z][a-zçğıöşü]+[0-9!]{1,3}$/.test(pw)) reasons.push("tahmin edilebilir kalıp (Ad+sayı)");
    if (/(.)\1{2,}/.test(pw)) reasons.push("aynı karakter 3+ kez tekrar");

    var level = bits >= 90 && !reasons.length ? "Güçlü" : bits >= 60 && reasons.length < 2 ? "Orta" : "Zayıf";
    return { bits: Math.round(bits), reasons: reasons, level: level, classes: classes };
  }

  function ageDays(dateStr) {
    if (!dateStr) return null;
    var d = new Date(dateStr);
    if (isNaN(d)) return null;
    return Math.floor((Date.now() - d.getTime()) / 86400000);
  }

  function render() {
    var counts = { "Güçlü": 0, "Orta": 0, "Zayıf": 0 };
    var seen = {};
    var weak = [], dupes = [], old = [];
    var rows = "";

    items.forEach(function (it, i) {
      var s = score(it.pw);
      counts[s.level]++;
      if (s.level === "Zayıf") weak.push(it);
      if (seen[it.pw] !== undefined) dupes.push(it.label + " ↔ " + seen[it.pw]);
      else seen[it.pw] = it.label;
      var age = ageDays(it.changed);
      if (age !== null && age > 365) old.push(it.label + " (" + Math.floor(age / 365) + " yıl)");

      rows += '<tr><td><b>' + AD.esc(it.label) + '</b></td>' +
        '<td><code class="pw-mask" data-i="' + i + '">••••••••</code> <button class="btn btn-ghost btn-sm" data-show="' + i + '" type="button">Göster</button></td>' +
        '<td>' + it.pw.length + '</td>' +
        '<td>' + s.bits + ' bit</td>' +
        '<td><span class="badge ' + (s.level === "Güçlü" ? "ok" : s.level === "Orta" ? "" : "bad") + '">' + s.level + '</span></td>' +
        '<td class="tiny">' + (s.reasons.length ? AD.esc(s.reasons.join(", ")) : "—") + '</td>' +
        '<td class="tiny">' + (it.changed || "—") + '</td>' +
        '<td><button class="btn btn-ghost btn-sm" data-del="' + i + '" type="button">Sil</button></td></tr>';
    });

    $("table").innerHTML = rows
      ? '<thead><tr><th>Hesap</th><th>Parola</th><th>Uzunluk</th><th>Güç</th><th>Durum</th><th>Sorunlar</th><th>Değişim</th><th></th></tr></thead><tbody>' + rows + '</tbody>'
      : '<tbody><tr><td class="muted">Liste boş. Yukarıdan parola ekle.</td></tr></tbody>';

    $("countBadge").textContent = items.length + " parola";
    $("countBadge").className = "badge " + (items.length ? "ok" : "");

    $("summary").innerHTML = [
      ["Toplam", items.length],
      ["Güçlü", counts["Güçlü"]],
      ["Orta", counts["Orta"]],
      ["Zayıf", counts["Zayıf"]],
      ["Tekrar eden", dupes.length],
      ["1 yıldan eski", old.length],
    ].map(function (b) {
      return '<div class="stat-box"><strong>' + b[1] + '</strong><span>' + b[0] + '</span></div>';
    }).join("");

    var issueHtml = "";
    if (!items.length) issueHtml = '<div class="muted tiny">Tarama için en az bir parola ekle.</div>';
    else {
      if (weak.length) {
        issueHtml += '<div class="issue bad"><b>' + weak.length + ' zayıf parola</b><span>' + AD.esc(weak.map(function (x) { return x.label; }).join(", ")) + '</span></div>';
      }
      if (dupes.length) {
        issueHtml += '<div class="issue bad"><b>' + dupes.length + ' tekrar eden parola</b><span>' + AD.esc(dupes.join(" · ")) + '</span></div>';
      }
      if (old.length) {
        issueHtml += '<div class="issue"><b>' + old.length + ' eski parola</b><span>' + AD.esc(old.join(" · ")) + '</span></div>';
      }
      if (!weak.length && !dupes.length && !old.length) {
        issueHtml += '<div class="issue ok"><b>Tarama temiz</b><span>Zayıf, tekrar eden ya da eski parola bulunmadı.</span></div>';
      }
    }
    $("issues").innerHTML = issueHtml;

    AD.$$("[data-show]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = Number(b.dataset.show);
        var code = b.previousElementSibling;
        var shown = code.dataset.shown === "1";
        code.textContent = shown ? "••••••••" : items[i].pw;
        code.dataset.shown = shown ? "0" : "1";
        b.textContent = shown ? "Göster" : "Gizle";
      });
    });
    AD.$$("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        items.splice(Number(b.dataset.del), 1);
        render();
      });
    });
  }

  $("addBtn").addEventListener("click", function () {
    var pw = $("pw").value;
    if (!pw) { AD.toast("Parola gir.", "bad"); return; }
    items.push({ label: $("label").value.trim() || ("Hesap " + (items.length + 1)), pw: pw, changed: $("changed").value });
    $("pw").value = ""; $("label").value = ""; $("changed").value = "";
    $("note").textContent = "Eklendi. " + items.length + " parola tarandı.";
    $("note").className = "status-line ok";
    render();
  });
  $("pw").addEventListener("keydown", function (e) { if (e.key === "Enter") $("addBtn").click(); });

  $("bulkBtn").addEventListener("click", function () {
    var w = $("bulkWrap");
    w.style.display = w.style.display === "none" ? "" : "none";
  });
  $("bulkAdd").addEventListener("click", function () {
    var lines = $("bulk").value.split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
    if (!lines.length) { AD.toast("Satır yok.", "bad"); return; }
    lines.forEach(function (l) {
      var p = l.split(";");
      if (p.length >= 2) items.push({ label: p[0].trim() || "Hesap", pw: p.slice(1).join(";"), changed: "" });
      else items.push({ label: "Hesap " + (items.length + 1), pw: l, changed: "" });
    });
    $("bulk").value = "";
    $("bulkWrap").style.display = "none";
    render();
    AD.toast(lines.length + " parola eklendi.", "ok");
  });

  $("clearBtn").addEventListener("click", function () {
    items = [];
    render();
    AD.toast("Liste temizlendi.", "ok");
  });

  window.addEventListener("beforeunload", function () { items = []; });

  render();
})();
