/* ============================================================
   Karakter & Sembol — Adnan Devs
   Ok, para, matematik, emoji ve özel karakter tablosu; kopyalama.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  var GROUPS = {
    "Oklar": "← ↑ → ↓ ↔ ↕ ⇐ ⇒ ⇔ ⟵ ⟶ ⬅ ➡ ⬆ ⬇ ↖ ↗ ↘ ↙ ⟲ ⟳ ↺ ↻ ⇄ ⇅ ⇆ ⇋",
    "Para": "$ € £ ¥ ₺ ₽ ₹ ₩ ₪ ₫ ₦ ₴ ₱ ₡ ₲ ₵ ₸ ₮ ₭ ₾ ₿ ¢ ¤",
    "Matematik": "± × ÷ ≠ ≈ ≤ ≥ ∞ ∑ ∏ √ ∫ ∂ ∆ ∇ ∈ ∉ ∅ ∩ ∪ ⊂ ⊃ ⊆ ⊇ ∧ ∨ ¬ ∀ ∃ ∴ ∵ ∝ ≡ ≅",
    "Tırnak & Tire": "« » ‹ › „ “ ” ‚ ‘ ’ – — ‐ ‑ ‒ ― … · • ‰ ‱ ′ ″ ‴ † ‡",
    "Şekiller": "● ○ ◐ ◑ ◒ ◓ ◔ ◕ ◖ ◗ ■ □ ▲ △ ▶ ▷ ▼ ▽ ◀ ◁ ◆ ◇ ◈ ★ ☆ ✦ ✧ ✩ ✪ ✫ ✬ ✭ ✮ ✯ ✰",
    "Onay & İşaret": "✓ ✔ ✗ ✘ ☑ ☒ ☐ ⚠ ⚡ ✱ ✳ ✴ ❄ ❈ ✻ ✼ ❋ ❆ ❅ ⁂ ⁎ ⁑ ☞ ☜ ☝ ☟",
    "Ok & Sembol Ek": "⇧ ⇩ ⇦ ⇨ ⇧ ⇪ ⌘ ⌥ ⌃ ⌫ ⏎ ⌤ ␣ ⇥ ⇤ ⌦ ⎋ ⌧ ⏏ ⏯ ⏸ ⏹ ⏺ ⏭ ⏮",
    "Sayı & Kesir": "① ② ③ ④ ⑤ ⑥ ⑦ ⑧ ⑨ ⑩ ⑪ ⑫ ⑬ ⑭ ⑮ ⑯ ⑰ ⑱ ⑲ ⑳ ½ ⅓ ⅔ ¼ ¾ ⅛ ⅜ ⅝ ⅞ ⅟",
    "Emoji & Yüz": "😀 😃 😄 😁 😆 😅 🤣 😂 🙂 🙃 😉 😊 😇 🥰 😍 🤩 😘 😗 😚 😙 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🤫 🤔 🤐 🤨 😐 😑 😶 😏 😒 🙄 😬 😮 😯 😲 😳 🤯 😱 😨 😰 😥 😢 😭 😤 😠 😡 🤬 😈 💀 💩 🤡 👻 👽 🤖",
    "Emoji & Nesne": "❤️ 🧡 💛 💚 💙 💜 🖤 🤍 💔 ✨ ⭐ 🌟 🔥 💧 🌈 ☀️ 🌙 ⚡ 🎉 🎁 🎈 🎂 🍀 🌸 🌺 🌻 🌹 🍎 🍕 ☕ 🍺 🎵 🎶 📌 📎 🔑 🔒 🔓 💡 🔔 📣 💬",
    "Para Birimi & Ölçü": "° ℃ ℉ ㎜ ㎝ ㎞ ㎎ ㎏ ㎖ ℓ ㎡ ㎥ № ™ © ® § ¶ µ Ω",
  };

  var ENTITIES = {
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    "©": "&copy;", "®": "&reg;", "™": "&trade;", "€": "&euro;", "£": "&pound;", "¥": "&yen;",
    "→": "&rarr;", "←": "&larr;", "↑": "&uarr;", "↓": "&darr;", "✓": "&#10003;", "★": "&#9733;",
    "•": "&bull;", "…": "&hellip;", "—": "&mdash;", "–": "&ndash;", "«": "&laquo;", "»": "&raquo;",
    "°": "&deg;", "±": "&plusmn;", "×": "&times;", "÷": "&divide;", "≠": "&ne;", "≤": "&le;", "≥": "&ge;", "∞": "&infin;",
  };

  var html = '<section class="card">' +
    '<div class="panel-header"><h3>Sembol tabloları</h3><span class="muted tiny">Bir sembole bas → kopyalanır</span></div>' +
    '<div class="field"><input id="search" type="search" placeholder="Sembol ara… (ör. ok, para, yıldız)" /></div>' +
    '<div id="groups"></div>' +
  '</section>' +
  '<section class="card">' +
    '<div class="panel-header"><h3>HTML kodu</h3><span class="muted tiny">Son tıkladığın sembolün kodları</span></div>' +
    '<div id="entityBox" class="stats-grid"><div class="stat-box"><strong id="eChar">—</strong><span>sembol</span></div>' +
      '<div class="stat-box"><strong id="eCode" class="tiny">—</strong><span>Unicode</span></div>' +
      '<div class="stat-box"><strong id="eHtml" class="tiny">—</strong><span>HTML</span></div></div>' +
    '<div class="action-row" style="margin-top:12px">' +
      '<button id="copyHtml" class="btn btn-secondary" type="button">HTML kodunu kopyala</button>' +
      '<button id="copyUni" class="btn btn-ghost" type="button">Unicode kodunu kopyala</button>' +
    '</div>' +
    '<div id="note" class="status-line"></div>' +
  '</section>' +
  '<section class="card">' +
    '<div class="panel-header"><h3>Kendi metnin</h3><span class="muted tiny">Türkçe karakterleri sembole çevir</span></div>' +
    '<label class="field"><textarea id="input" rows="3" placeholder="Metnini yaz…"></textarea></label>' +
    '<div class="action-row">' +
      '<button id="toEntity" class="btn btn-secondary" type="button">HTML koduna çevir</button>' +
      '<button id="copyOut" class="btn btn-ghost" type="button">Kopyala</button>' +
    '</div>' +
    '<label class="field"><textarea id="output" rows="3" readonly placeholder="Sonuç"></textarea></label>' +
  '</section>';

  document.getElementById("app").innerHTML = html;

  var lastChar = "";

  function render(filter) {
    var q = (filter || "").toLocaleLowerCase("tr-TR").trim();
    var out = "";
    Object.keys(GROUPS).forEach(function (name) {
      if (q && name.toLocaleLowerCase("tr-TR").indexOf(q) === -1) {
        // grup adı eşleşmiyorsa içindeki sembollere bak
        var any = GROUPS[name].split(/\s+/).filter(function (c) { return c.indexOf(q) > -1; });
        if (!any.length) return;
      }
      out += '<div class="sym-group"><div class="panel-header"><h3>' + AD.esc(name) + '</h3></div><div class="sym-grid">';
      GROUPS[name].split(/\s+/).filter(Boolean).forEach(function (ch) {
        out += '<button class="sym" type="button" data-ch="' + AD.esc(ch) + '">' + AD.esc(ch) + '</button>';
      });
      out += '</div></div>';
    });
    if (!out) out = '<div class="status-line bad">Eşleşen sembol bulunamadı.</div>';
    $("groups").innerHTML = out;

    AD.$$(".sym", $("groups")).forEach(function (b) {
      b.addEventListener("click", function () {
        lastChar = b.dataset.ch;
        AD.copy(lastChar, lastChar + " kopyalandı");
        showEntity();
      });
    });
  }

  function showEntity() {
    if (!lastChar) return;
    var cp = lastChar.codePointAt(0).toString(16).toUpperCase().padStart(4, "0");
    $("eChar").textContent = lastChar;
    $("eCode").textContent = "U+" + cp;
    $("eHtml").textContent = ENTITIES[lastChar] || "&#x" + cp + ";";
  }

  $("search").addEventListener("input", function () { render(this.value); });

  $("copyHtml").addEventListener("click", function () {
    if (!lastChar) { AD.toast("Önce bir sembol seç.", "bad"); return; }
    AD.copy($("eHtml").textContent, "HTML kodu kopyalandı.");
  });
  $("copyUni").addEventListener("click", function () {
    if (!lastChar) { AD.toast("Önce bir sembol seç.", "bad"); return; }
    AD.copy($("eCode").textContent, "Unicode kodu kopyalandı.");
  });

  $("toEntity").addEventListener("click", function () {
    var v = $("input").value;
    if (!v) { AD.toast("Önce metin gir.", "bad"); return; }
    var out = v.replace(/[&<>"'©®™€£¥→←↑↓✓★•…—–«»°±×÷≠≤≥∞]/g, function (c) {
      return ENTITIES[c] || c;
    });
    $("output").value = out;
    $("note").textContent = "Çevrildi · " + out.length + " karakter";
    $("note").className = "status-line ok";
  });
  $("copyOut").addEventListener("click", function () {
    if (!$("output").value) { AD.toast("Önce çevir.", "bad"); return; }
    AD.copy($("output").value, "Kopyalandı.");
  });

  render();
})();
