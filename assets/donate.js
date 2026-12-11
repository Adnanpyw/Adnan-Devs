/* ============================================================
   Bağış (destek) modülü — Adnan Devs
   TEK AYAR YERİ: aşağıdaki HESAP nesnesini kendi bilgilerinle doldur.
   Para doğrudan sana gelir: site hiçbir ödeme almaz, kart bilgisi görmez.
   ============================================================ */
(function () {
  "use strict";

  var HESAP = {
    // Stripe Payment Link (en hızlı yol): dashboard.stripe.com → Ödeme Bağlantıları →
    // Yeni → "Müşteri tutarı kendisi seçsin" → oluşan https://buy.stripe.com/... bağlantısı.
    // Stripe parayı doğrudan senin Stripe bakiyene alır, haftalık banka hesabına yatırır.
    stripe: "",

    // PayPal: paypal.me adresin ya da PayPal.me kullanıcı adın.
    // Örnek: "https://paypal.me/adnanpyw" veya "adnanpyw"
    // Boş bırakırsan düğme gizlenir.
    paypal: "",

    // Türkiye içi: IBAN (TR ile başlayan 26 hane). Boş bırakılırsa gizlenir.
    iban: "",

    // IBAN hangi isme ait (dekontta görünsün diye)
    ibanSahibi: "",

    // Kripto: USDT TRC20 adresi (T ile başlar). Boş bırakılırsa gizlenir.
    usdtTrc20: "",
  };

  function $(id) { return document.getElementById(id); }
  function toast(msg, kind) {
    if (window.ADToast && window.ADToast.show) { window.ADToast.show(msg, kind === "warn" ? "info" : kind || "ok"); return; }
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (res, rej) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        res();
      } catch (e) { rej(e); }
    });
  }

  function normPaypal(v) {
    if (!v) return "";
    if (/^https?:\/\//i.test(v)) return v;
    return "https://paypal.me/" + v.replace(/^@/, "");
  }

  function init() {
    var box = $("destek");
    if (!box) return;

    /* --- Stripe --- */
    if (stBtn) {
      if (HESAP.stripe) {
        stBtn.href = HESAP.stripe;
        stBtn.removeAttribute("aria-disabled");
        stBtn.removeAttribute("data-placeholder");
      } else {
        stBtn.setAttribute("href", "#");
        stBtn.setAttribute("aria-disabled", "true");
        stBtn.setAttribute("data-placeholder", "1");
        stBtn.addEventListener("click", function (e) {
          e.preventDefault();
          toast("Stripe bağlantısı henüz eklenmedi.", "warn");
        });
      }
    }

    /* --- Stripe --- */
    var stBtn = $("stripeLink");
    if (stBtn) {
      if (HESAP.stripe) {
        stBtn.href = HESAP.stripe;
        stBtn.removeAttribute("aria-disabled");
        stBtn.removeAttribute("data-placeholder");
      } else {
        stBtn.setAttribute("href", "#");
        stBtn.setAttribute("aria-disabled", "true");
        stBtn.setAttribute("data-placeholder", "1");
        stBtn.addEventListener("click", function (e) {
          e.preventDefault();
          toast("Stripe bağlantısı henüz eklenmedi.", "warn");
        });
      }
    }

    /* --- PayPal --- */
    var ppBtn = $("paypalLink");
    var ppUrl = normPaypal(HESAP.paypal);
    if (ppBtn) {
      if (ppUrl) {
        ppBtn.href = ppUrl;
        ppBtn.removeAttribute("aria-disabled");
        ppBtn.removeAttribute("data-placeholder");
      } else {
        ppBtn.setAttribute("href", "#");
        ppBtn.setAttribute("aria-disabled", "true");
        ppBtn.setAttribute("data-placeholder", "1");
        ppBtn.addEventListener("click", function (e) {
          e.preventDefault();
          toast("PayPal bağlantısı henüz eklenmedi.", "warn");
        });
      }
    }

    /* --- IBAN --- */
    var ibanBtn = $("ibanCopyBtn");
    if (ibanBtn) {
      ibanBtn.addEventListener("click", function () {
        if (!HESAP.iban) {
          toast("IBAN henüz eklenmedi (assets/donate.js).", "warn");
          return;
        }
        var pretty = HESAP.iban.replace(/\s+/g, "").replace(/(.{4})/g, "$1 ").trim();
        var owner = HESAP.ibanSahibi ? " — " + HESAP.ibanSahibi : "";
        copy(pretty + owner).then(function () {
          toast("IBAN kopyalandı: " + pretty, "ok");
        }).catch(function () {
          toast("Kopyalanamadı, elle seç: " + pretty, "warn");
        });
      });
    }

    /* --- Kripto --- */
    var cryptoBtn = $("cryptoCopyBtn");
    if (cryptoBtn) {
      cryptoBtn.addEventListener("click", function () {
        if (!HESAP.usdtTrc20) {
          toast("Kripto adresi henüz eklenmedi (assets/donate.js).", "warn");
          return;
        }
        copy(HESAP.usdtTrc20).then(function () {
          toast("USDT (TRC20) adresi kopyalandı.", "ok");
        }).catch(function () {
          toast("Kopyalanamadı, elle seç.", "warn");
        });
      });
    }

    // hepsi boşsa uyarı satırını gizleme, açık bırak (kullanıcı doldurana kadar)
    var anyConfigured = Boolean(HESAP.stripe || ppUrl || HESAP.iban || HESAP.usdtTrc20);
    var warn = box.querySelector(".donate-warn");
    if (warn && anyConfigured) warn.hidden = true;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.AD_DONATE = HESAP;
})();
