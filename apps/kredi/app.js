/* ============================================================
   Kredi & Faiz — Adnan Devs
   Aylık taksit, toplam faiz, BSMV, ödeme planı.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>Kredi bilgileri</h3><span class="muted tiny">Eşit taksitli (annüite) hesaplama</span></div>' +
      '<div class="opt-grid">' +
        '<label class="field"><span>Kredi tutarı (TL)</span><input type="text" inputmode="decimal" id="amount" value="250.000" /></label>' +
        '<label class="field"><span>Yıllık faiz (%)</span><input type="text" inputmode="decimal" id="rate" value="36" /></label>' +
        '<label class="field"><span>Vade (ay)</span><input type="number" id="months" value="36" min="1" max="240" /></label>' +
        '<label class="field"><span>Dosya masrafı (TL)</span><input type="text" inputmode="decimal" id="fee" value="0" /></label>' +
        '<label class="field"><span>BSMV (%5, faiz üzerinden)</span><select id="bsmv"><option value="1" selected>Dahil</option><option value="0">Hariç</option></select></label>' +
        '<label class="field"><span>Ödeme planı</span><select id="showPlan"><option value="1" selected>Göster</option><option value="0">Gizle</option></select></label>' +
      '</div>' +
      '<div class="action-row" style="margin-top:14px">' +
        '<button id="calcBtn" class="btn btn-primary" type="button">Hesapla</button>' +
        '<button id="copyBtn" class="btn btn-secondary" type="button">Planı kopyala</button>' +
        '<button id="csvBtn" class="btn btn-ghost" type="button">CSV indir</button>' +
      '</div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Sonuç</h3></div>' +
      '<div class="result-big" id="result">—</div>' +
      '<div id="detail" class="stats-grid" style="margin-top:16px"></div>' +
    '</section>' +
    '<section class="card" id="planCard">' +
      '<div class="panel-header"><h3>Ödeme planı</h3><span class="muted tiny">İlk 12 ay ve son ay</span></div>' +
      '<div class="table-wrap"><table id="plan" class="data-table"></table></div>' +
    '</section>';

  var lastPlan = [];

  function calc() {
    var P = AD.num($("amount").value);
    var annual = AD.num($("rate").value);
    var n = Number($("months").value);
    var fee = AD.num($("fee").value) || 0;
    var withBsmv = $("bsmv").value === "1";

    if (!(P > 0) || !(annual >= 0) || !(n > 0)) {
      $("note").textContent = "Tutar, faiz ve vade alanlarını geçerli gir.";
      $("note").className = "status-line bad";
      return;
    }
    $("note").textContent = "";
    $("note").className = "status-line";

    var monthlyRate = annual / 100 / 12;
    if (withBsmv) monthlyRate = monthlyRate * 1.05; // %5 BSMV faize eklenir

    var installment;
    if (monthlyRate === 0) installment = P / n;
    else installment = P * monthlyRate * Math.pow(1 + monthlyRate, n) / (Math.pow(1 + monthlyRate, n) - 1);

    var total = installment * n;
    var interest = total - P;
    var totalCost = total + fee;

    lastPlan = [];
    var remain = P;
    for (var i = 1; i <= n; i++) {
      var int = remain * monthlyRate;
      var prin = installment - int;
      remain = Math.max(0, remain - prin);
      lastPlan.push({ no: i, installment: installment, interest: int, principal: prin, remain: remain });
    }

    $("result").textContent = AD.fmt(installment, 2) + " TL / ay";
    var boxes = [
      ["Aylık taksit", AD.fmt(installment, 2) + " TL"],
      ["Toplam geri ödeme", AD.fmt(total, 2) + " TL"],
      ["Toplam faiz", AD.fmt(interest, 2) + " TL"],
      ["Faiz / anapara", AD.fmt(interest / P * 100, 1) + "%"],
      ["Aylık maliyet oranı", AD.fmt(monthlyRate * 100, 3) + "%"],
      ["Masrafla toplam", AD.fmt(totalCost, 2) + " TL"],
      ["Vade", n + " ay"],
      ["Yıllık maliyet", AD.fmt((Math.pow(1 + monthlyRate, 12) - 1) * 100, 2) + "%"],
    ];
    $("detail").innerHTML = boxes.map(function (bx) {
      return '<div class="stat-box"><strong>' + AD.esc(bx[1]) + '</strong><span>' + AD.esc(bx[0]) + '</span></div>';
    }).join("");

    renderPlan();
  }

  function renderPlan() {
    var show = $("showPlan").value === "1";
    $("planCard").style.display = show ? "" : "none";
    if (!show) return;

    var rows = lastPlan.length <= 14 ? lastPlan : lastPlan.slice(0, 12).concat([null], lastPlan.slice(-1));
    var html = '<thead><tr><th>#</th><th>Taksit</th><th>Faiz</th><th>Anapara</th><th>Kalan borç</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      if (!r) { html += '<tr class="dots"><td colspan="5">⋯</td></tr>'; return; }
      html += '<tr><td>' + r.no + '</td><td>' + AD.fmt(r.installment, 2) + '</td><td>' + AD.fmt(r.interest, 2) + '</td><td>' + AD.fmt(r.principal, 2) + '</td><td>' + AD.fmt(r.remain, 2) + '</td></tr>';
    });
    html += '</tbody>';
    $("plan").innerHTML = html;
  }

  $("calcBtn").addEventListener("click", calc);
  $("showPlan").addEventListener("change", renderPlan);
  $("copyBtn").addEventListener("click", function () {
    if (!lastPlan.length) { AD.toast("Önce hesapla.", "bad"); return; }
    var lines = ["#\tTaksit\tFaiz\tAnapara\tKalan"];
    lastPlan.forEach(function (r) {
      lines.push([r.no, AD.fmt(r.installment), AD.fmt(r.interest), AD.fmt(r.principal), AD.fmt(r.remain)].join("\t"));
    });
    AD.copy(lines.join("\n"), "Ödeme planı kopyalandı.");
  });
  $("csvBtn").addEventListener("click", function () {
    if (!lastPlan.length) { AD.toast("Önce hesapla.", "bad"); return; }
    var lines = ["Taksit;Taksit Tutari;Faiz;Anapara;Kalan Borc"];
    lastPlan.forEach(function (r) {
      lines.push([r.no, r.installment.toFixed(2), r.interest.toFixed(2), r.principal.toFixed(2), r.remain.toFixed(2)].join(";"));
    });
    AD.download("\uFEFF" + lines.join("\n"), "odeme-plani.csv", "text/csv;charset=utf-8");
  });

  calc();
})();
