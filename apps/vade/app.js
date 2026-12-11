/* ============================================================
   Vade & Mevduat — Adnan Devs
   Mevduat getirisi, stopaj kesintisi, net kazanç, vade karşılaştırma.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>Mevduat bilgileri</h3><span class="muted tiny">Basit faiz · stopaj kesintili</span></div>' +
      '<div class="opt-grid">' +
        '<label class="field"><span>Anapara (TL)</span><input type="text" inputmode="decimal" id="amount" value="100.000" /></label>' +
        '<label class="field"><span>Yıllık faiz (%)</span><input type="text" inputmode="decimal" id="rate" value="48" /></label>' +
        '<label class="field"><span>Vade (gün)</span><input type="number" id="days" value="32" min="1" max="1000" /></label>' +
        '<label class="field"><span>Stopaj (%)</span><select id="tax">' +
          '<option value="0">Muaf (%0)</option>' +
          '<option value="5" selected>%5 (6 aya kadar)</option>' +
          '<option value="3">%3 (6 ay – 1 yıl)</option>' +
          '<option value="2.5">%2,5 (1 yıl ve üzeri)</option>' +
          '<option value="7.5">%7,5 (eski dönem)</option>' +
        '</select></label>' +
        '<label class="field"><span>Vade sonu yenilensin mi?</span><select id="roll"><option value="1" selected>Evet (12 dönem)</option><option value="0">Hayır</option></select></label>' +
      '</div>' +
      '<div class="action-row" style="margin-top:14px">' +
        '<button id="calcBtn" class="btn btn-primary" type="button">Hesapla</button>' +
        '<button id="resetBtn" class="btn btn-ghost" type="button">Sıfırla</button>' +
      '</div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Sonuç</h3></div>' +
      '<div class="result-big" id="result">—</div>' +
      '<div id="detail" class="stats-grid" style="margin-top:16px"></div>' +
    '</section>' +
    '<section class="card" id="rollCard">' +
      '<div class="panel-header"><h3>Dönem dönem</h3><span class="muted tiny">Vade sonu tekrar bağlanırsa</span></div>' +
      '<div class="table-wrap"><table id="plan" class="data-table"></table></div>' +
    '</section>';

  var lastRows = [];

  function calc() {
    var P = AD.num($("amount").value);
    var rate = AD.num($("rate").value);
    var days = Number($("days").value);
    var tax = Number($("tax").value);
    var roll = $("roll").value === "1";

    if (!(P > 0) || !(rate >= 0) || !(days > 0)) {
      $("note").textContent = "Anapara, faiz ve vade alanlarını geçerli gir.";
      $("note").className = "status-line bad";
      return;
    }
    $("note").textContent = "";
    $("note").className = "status-line";

    function period(principal) {
      var gross = principal * (rate / 100) * (days / 365);
      var taxAmount = gross * (tax / 100);
      var net = gross - taxAmount;
      return { gross: gross, tax: taxAmount, net: net, end: principal + net };
    }

    var first = period(P);
    var monthlyEq = first.net / days * 30;

    $("result").textContent = AD.fmt(first.end, 2) + " TL";
    $("detail").innerHTML = [
      ["Brüt getiri", AD.fmt(first.gross, 2) + " TL"],
      ["Stopaj", AD.fmt(first.tax, 2) + " TL"],
      ["Net getiri", AD.fmt(first.net, 2) + " TL"],
      ["Vade sonu", AD.fmt(first.end, 2) + " TL"],
      ["Net oran", AD.fmt(first.net / P * 100, 2) + "%"],
      ["Yıllık net (bileşik)", AD.fmt((Math.pow(first.end / P, 365 / days) - 1) * 100, 2) + "%"],
      ["30 günde", AD.fmt(monthlyEq, 2) + " TL"],
      ["Günlük", AD.fmt(first.net / days, 2) + " TL"],
    ].map(function (bx) {
      return '<div class="stat-box"><strong>' + AD.esc(bx[1]) + '</strong><span>' + AD.esc(bx[0]) + '</span></div>';
    }).join("");

    $("rollCard").style.display = roll ? "" : "none";
    if (!roll) return;

    lastRows = [];
    var p = P;
    for (var i = 1; i <= 12; i++) {
      var r = period(p);
      lastRows.push({ no: i, start: p, gross: r.gross, tax: r.tax, net: r.net, end: r.end });
      p = r.end;
    }
    var html = '<thead><tr><th>#</th><th>Başlangıç</th><th>Brüt</th><th>Stopaj</th><th>Net</th><th>Dönem sonu</th></tr></thead><tbody>';
    lastRows.forEach(function (r) {
      html += '<tr><td>' + r.no + '</td><td>' + AD.fmt(r.start, 2) + '</td><td>' + AD.fmt(r.gross, 2) + '</td><td>' +
        AD.fmt(r.tax, 2) + '</td><td>' + AD.fmt(r.net, 2) + '</td><td><b>' + AD.fmt(r.end, 2) + '</b></td></tr>';
    });
    html += '</tbody>';
    $("plan").innerHTML = html;
  }

  $("calcBtn").addEventListener("click", calc);
  $("roll").addEventListener("change", calc);
  $("resetBtn").addEventListener("click", function () {
    $("amount").value = "100.000"; $("rate").value = "48"; $("days").value = 32; $("tax").value = "5"; $("roll").value = "1";
    calc();
  });

  calc();
})();
