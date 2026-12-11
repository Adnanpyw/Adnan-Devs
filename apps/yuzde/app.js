/* ============================================================
   Yüzde & İndirim — Adnan Devs
   Yüzde artış/azalış, indirim, KDV dahil/hariç, oran, fark.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  var TABS = [
    ["yuzde", "Yüzde hesapla"],
    ["indirim", "İndirim"],
    ["kdv", "KDV"],
    ["degisim", "Artış / azalış"],
  ];

  var html = '<section class="card">' +
    '<div class="tabs" id="tabs">' +
      TABS.map(function (t, i) {
        return '<button class="tab' + (i === 0 ? " active" : "") + '" type="button" data-tab="' + t[0] + '">' + t[1] + '</button>';
      }).join("") +
    '</div>' +
    '<div id="panes"></div>' +
  '</section>' +
  '<section class="card">' +
    '<div class="panel-header"><h3>Sonuç</h3></div>' +
    '<div class="result-big" id="result">—</div>' +
    '<div id="detail" class="stats-grid" style="margin-top:16px"></div>' +
    '<div id="note" class="status-line"></div>' +
  '</section>';

  document.getElementById("app").innerHTML = html;

  var PANES = {
    yuzde: {
      fields: [["a", "Sayı", "1000"], ["b", "Yüzde (%)", "18"]],
      calc: function (a, b) {
        var v = a * b / 100;
        return {
          big: AD.fmt(v, 2) + " (sayının %" + AD.fmt(b, 0) + "’i)",
          boxes: [["Sayı", AD.fmt(a)], ["Yüzde", "%" + AD.fmt(b)], ["Sonuç", AD.fmt(v)], ["Sayı + yüzde", AD.fmt(a + v)], ["Sayı − yüzde", AD.fmt(a - v)]],
        };
      },
    },
    indirim: {
      fields: [["a", "Fiyat (TL)", "1500"], ["b", "İndirim (%)", "25"]],
      calc: function (a, b) {
        var d = a * b / 100;
        return {
          big: AD.fmt(a - d, 2) + " TL",
          boxes: [["Liste fiyatı", AD.fmt(a) + " TL"], ["İndirim", AD.fmt(d) + " TL"], ["Ödenen", AD.fmt(a - d) + " TL"], ["Kazanç", "%" + AD.fmt(b, 0)], ["1000 TL'de", AD.fmt(1000 * (1 - b / 100)) + " TL"]],
        };
      },
    },
    kdv: {
      fields: [["a", "Tutar (TL)", "1000"], ["b", "KDV oranı (%)", "20"]],
      calc: function (a, b) {
        var hariç = a / (1 + b / 100);
        var kdv = a - hariç;
        return {
          big: "KDV hariç " + AD.fmt(hariç, 2) + " TL",
          boxes: [["KDV dahil", AD.fmt(a) + " TL"], ["KDV hariç", AD.fmt(hariç) + " TL"], ["KDV tutarı", AD.fmt(kdv) + " TL"], ["Oran", "%" + AD.fmt(b, 0)], ["Hariç + KDV", AD.fmt(hariç + kdv) + " TL"]],
        };
      },
    },
    degisim: {
      fields: [["a", "Eski değer", "200"], ["b", "Yeni değer", "250"]],
      calc: function (a, b) {
        if (!a) return { big: "Eski değer 0 olamaz.", boxes: [] };
        var pct = (b - a) / Math.abs(a) * 100;
        return {
          big: (pct >= 0 ? "+" : "") + AD.fmt(pct, 2) + "%",
          boxes: [["Eski", AD.fmt(a)], ["Yeni", AD.fmt(b)], ["Fark", AD.fmt(b - a)], ["Yön", pct >= 0 ? "Artış" : "Azalış"], ["Oran", AD.fmt(b / a, 4) + "×"]],
        };
      },
    },
  };

  var active = "yuzde";

  function paneHtml(key) {
    var p = PANES[key];
    return '<div class="opt-grid">' + p.fields.map(function (f) {
      return '<label class="field"><span>' + f[1] + '</span><input type="text" inputmode="decimal" id="f_' + f[0] + '" value="' + f[2] + '" /></label>';
    }).join("") + '</div>' +
    '<div class="action-row" style="margin-top:14px"><button id="calcBtn" class="btn btn-primary" type="button">Hesapla</button></div>';
  }

  function bind() {
    $("calcBtn").addEventListener("click", calc);
    PANES[active].fields.forEach(function (f) {
      $("f_" + f[0]).addEventListener("keydown", function (e) { if (e.key === "Enter") calc(); });
    });
  }

  function calc() {
    var p = PANES[active];
    var a = AD.num($("f_a").value);
    var b = AD.num($("f_b").value);
    if (!isFinite(a) || !isFinite(b)) {
      $("note").textContent = "Lütfen iki alanı da sayı olarak gir.";
      $("note").className = "status-line bad";
      return;
    }
    var r = p.calc(a, b);
    $("result").textContent = r.big;
    $("detail").innerHTML = r.boxes.map(function (bx) {
      return '<div class="stat-box"><strong>' + AD.esc(bx[1]) + '</strong><span>' + AD.esc(bx[0]) + '</span></div>';
    }).join("");
    $("note").textContent = "";
    $("note").className = "status-line";
  }

  function show(key) {
    active = key;
    AD.$$("#tabs .tab").forEach(function (t) {
      t.classList.toggle("active", t.dataset.tab === key);
      t.setAttribute("aria-selected", String(t.dataset.tab === key));
    });
    $("panes").innerHTML = paneHtml(key);
    bind();
    calc();
  }

  AD.$$("#tabs .tab").forEach(function (t) {
    t.addEventListener("click", function () { show(t.dataset.tab); });
  });

  show("yuzde");
})();
