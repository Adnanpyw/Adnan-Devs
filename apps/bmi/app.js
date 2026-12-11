/* ============================================================
   Beden & Kalori — Adnan Devs
   VKİ, ideal kilo aralığı, bazal metabolizma, günlük kalori.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>Bilgiler</h3><span class="muted tiny">Hiçbir veri cihazdan çıkmaz</span></div>' +
      '<div class="opt-grid">' +
        '<label class="field"><span>Cinsiyet</span><select id="sex"><option value="m">Erkek</option><option value="f">Kadın</option></select></label>' +
        '<label class="field"><span>Yaş</span><input type="number" id="age" value="30" min="10" max="100" /></label>' +
        '<label class="field"><span>Boy (cm)</span><input type="number" id="height" value="175" min="100" max="250" /></label>' +
        '<label class="field"><span>Kilo (kg)</span><input type="number" id="weight" value="75" min="25" max="300" step="0.1" /></label>' +
        '<label class="field"><span>Bel (cm, opsiyonel)</span><input type="number" id="waist" value="" min="40" max="200" placeholder="—" /></label>' +
        '<label class="field"><span>Hareket düzeyi</span><select id="act">' +
          '<option value="1.2">Hareketsiz (masa başı)</option>' +
          '<option value="1.375">Az hareket (haftada 1-3 gün)</option>' +
          '<option value="1.55" selected>Orta (haftada 3-5 gün)</option>' +
          '<option value="1.725">Çok (haftada 6-7 gün)</option>' +
          '<option value="1.9">Aşırı (günde 2 antrenman)</option>' +
        '</select></label>' +
      '</div>' +
      '<div class="action-row" style="margin-top:14px">' +
        '<button id="calcBtn" class="btn btn-primary" type="button">Hesapla</button>' +
        '<button id="resetBtn" class="btn btn-ghost" type="button">Sıfırla</button>' +
      '</div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Sonuç</h3><span id="bmiBadge" class="badge"></span></div>' +
      '<div class="result-big" id="result">—</div>' +
      '<div id="detail" class="stats-grid" style="margin-top:16px"></div>' +
      '<div id="scale" class="bmi-scale" style="margin-top:20px"></div>' +
    '</section>';

  var BANDS = [
    [0, 18.5, "Zayıf", "#60a5fa"],
    [18.5, 25, "Normal", "#22c55e"],
    [25, 30, "Fazla kilolu", "#facc15"],
    [30, 35, "Obez (1. derece)", "#fb923c"],
    [35, 40, "Obez (2. derece)", "#f87171"],
    [40, 99, "Obez (3. derece)", "#dc2626"],
  ];

  function band(bmi) {
    for (var i = 0; i < BANDS.length; i++) if (bmi < BANDS[i][1]) return BANDS[i];
    return BANDS[BANDS.length - 1];
  }

  function calc() {
    var sex = $("sex").value;
    var age = Number($("age").value);
    var h = Number($("height").value);
    var w = Number($("weight").value);
    var waist = Number($("waist").value);
    var act = Number($("act").value);

    if (!(h > 80 && h < 260) || !(w > 20 && w < 400) || !(age > 5 && age < 120)) {
      $("note").textContent = "Boy, kilo ve yaş alanlarını geçerli aralıkta gir.";
      $("note").className = "status-line bad";
      return;
    }
    $("note").textContent = "";
    $("note").className = "status-line";

    var m = h / 100;
    var bmi = w / (m * m);
    var b = band(bmi);
    var idealMin = 18.5 * m * m;
    var idealMax = 24.9 * m * m;

    // Mifflin-St Jeor
    var bmr = 10 * w + 6.25 * h - 5 * age + (sex === "m" ? 5 : -161);
    var tdee = bmr * act;

    // Vücut yüzeyi (Mosteller)
    var bsa = Math.sqrt((h * w) / 3600);

    $("result").textContent = AD.fmt(bmi, 1) + " kg/m²";
    var badge = $("bmiBadge");
    badge.textContent = b[2];
    badge.className = "badge " + (bmi >= 18.5 && bmi < 25 ? "ok" : "bad");

    var boxes = [
      ["VKİ", AD.fmt(bmi, 1)],
      ["Durum", b[2]],
      ["İdeal kilo", AD.fmt(idealMin, 1) + "–" + AD.fmt(idealMax, 1) + " kg"],
      ["Bazal metabolizma", AD.fmt(bmr, 0) + " kcal"],
      ["Günlük ihtiyaç", AD.fmt(tdee, 0) + " kcal"],
      ["Kilo vermek için", AD.fmt(tdee - 500, 0) + " kcal"],
      ["Kilo almak için", AD.fmt(tdee + 400, 0) + " kcal"],
      ["Vücut yüzeyi", AD.fmt(bsa, 2) + " m²"],
    ];
    if (waist > 0) {
      var ratio = waist / h;
      boxes.push(["Bel/boy oranı", AD.fmt(ratio, 2) + (ratio < 0.5 ? " (sağlıklı)" : " (yüksek)")]);
    }
    if (w < idealMin) boxes.push(["Hedef", AD.fmt(idealMin - w, 1) + " kg almalısın"]);
    else if (w > idealMax) boxes.push(["Hedef", AD.fmt(w - idealMax, 1) + " kg vermelisin"]);
    else boxes.push(["Hedef", "İdeal aralıktasın"]);

    $("detail").innerHTML = boxes.map(function (bx) {
      return '<div class="stat-box"><strong>' + AD.esc(bx[1]) + '</strong><span>' + AD.esc(bx[0]) + '</span></div>';
    }).join("");

    var pct = Math.max(0, Math.min(100, (bmi - 14) / (45 - 14) * 100));
    $("scale").innerHTML =
      '<div class="bmi-bar"><span class="bmi-marker" style="left:' + pct + '%"></span></div>' +
      '<div class="bmi-legend">' + BANDS.map(function (x) {
        return '<span><i style="background:' + x[3] + '"></i>' + x[2] + '</span>';
      }).join("") + '</div>';
  }

  $("calcBtn").addEventListener("click", calc);
  $("resetBtn").addEventListener("click", function () {
    $("sex").value = "m"; $("age").value = 30; $("height").value = 175; $("weight").value = 75;
    $("waist").value = ""; $("act").value = "1.55";
    calc();
  });
  ["age", "height", "weight", "waist"].forEach(function (id) {
    $(id).addEventListener("keydown", function (e) { if (e.key === "Enter") calc(); });
  });

  calc();
})();
