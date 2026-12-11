/* Bağış (destek) modülü — Adnan Devs
   TEK AYAR YERİ: aşağıdaki HESAP nesnesi.
   Para doğrudan sana gelir: site hiçbir ödeme almaz, kart bilgisi görmez. */
(function () {
  "use strict";

  var HESAP = {
    // Paycell / Paysell ödeme bağlantısı.
    // Paycell işyeri panelinden oluşturduğun ödeme (link) adresini buraya yaz.
    // Örnek: "https://odeme.paycell.com.tr/..." veya "https://paysell.com/..."
    paysell: ""
  };

  function $(id) { return document.getElementById(id); }

  function toast(msg, kind) {
    if (window.ADToast && window.ADToast.show) {
      window.ADToast.show(msg, kind === "warn" ? "info" : kind || "ok");
      return;
    }
    var t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.className = "toast show " + (kind || "ok");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.className = "toast"; }, 2600);
  }

  function init() {
    var box = $("destek");
    if (!box) return;

    var btn = $("paysellLink");
    if (btn) {
      if (HESAP.paysell) {
        btn.href = HESAP.paysell;
        btn.removeAttribute("aria-disabled");
        btn.removeAttribute("data-placeholder");
      } else {
        btn.setAttribute("href", "#");
        btn.setAttribute("aria-disabled", "true");
        btn.setAttribute("data-placeholder", "1");
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          toast("Paycell ödeme bağlantısı henüz eklenmedi.", "warn");
        });
      }
    }

    var warn = box.querySelector(".donate-warn");
    if (warn && HESAP.paysell) warn.hidden = true;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.AD_DONATE = HESAP;
})();
