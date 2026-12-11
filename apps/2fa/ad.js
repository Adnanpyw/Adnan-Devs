/* ============================================================
   Adnan Devs — ortak araç motoru (v1)
   Tüm araçlar bu dosyayı kullanır: bildirim, pano, dosya indirme,
   basit kripto yardımcıları, sayı biçimlendirme.
   Harici bağımlılık yok.
   ============================================================ */
(function () {
  "use strict";

  var AD = {};

  /* ---------- DOM ---------- */
  AD.$ = function (id) { return document.getElementById(id); };
  AD.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- bildirim ---------- */
  AD.toast = function (msg, kind) {
    var t = AD.$("toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast";
      t.className = "toast hidden";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.className = "toast" + (kind ? " " + kind : "");
    clearTimeout(AD.toast._t);
    AD.toast._t = setTimeout(function () { t.className = "toast hidden"; }, 2400);
  };

  /* ---------- pano ---------- */
  AD.copy = function (text, okMsg) {
    var done = function () { AD.toast(okMsg || "Kopyalandı.", "ok"); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { AD.copyFallback(text, done); });
    } else AD.copyFallback(text, done);
  };
  AD.copyFallback = function (text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); if (done) done(); }
    catch (e) { AD.toast("Kopyalanamadı.", "bad"); }
    document.body.removeChild(ta);
  };

  /* ---------- dosya ---------- */
  AD.download = function (data, filename, mime) {
    var blob = data instanceof Blob ? data : new Blob([data], { type: mime || "application/octet-stream" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  };
  AD.readFile = function (file, as) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(fr.result); };
      fr.onerror = function () { rej(fr.error); };
      if (as === "dataURL") fr.readAsDataURL(file);
      else if (as === "arrayBuffer") fr.readAsArrayBuffer(file);
      else fr.readAsText(file, "utf-8");
    });
  };

  /* ---------- biçim ---------- */
  AD.fmt = function (n, digits) {
    if (!isFinite(n)) return "—";
    return Number(n).toLocaleString("tr-TR", {
      minimumFractionDigits: digits === undefined ? 2 : digits,
      maximumFractionDigits: digits === undefined ? 2 : digits,
    });
  };
  AD.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  AD.num = function (v) {
    if (typeof v === "number") return v;
    var s = String(v == null ? "" : v).trim().replace(/\s/g, "");
    if (!s) return NaN;
    // 1.234,56 → 1234.56
    if (s.indexOf(",") > -1) s = s.replace(/\./g, "").replace(",", ".");
    return Number(s);
  };

  /* ---------- kripto yardımcıları ---------- */
  AD.hex = function (buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return b.toString(16).padStart(2, "0");
    }).join("");
  };
  AD.fromHex = function (hex) {
    hex = String(hex).replace(/[^0-9a-f]/gi, "");
    var out = new Uint8Array(hex.length / 2);
    for (var i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
    return out;
  };
  AD.b64 = function (buf) {
    var bytes = new Uint8Array(buf);
    var s = "";
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s);
  };
  AD.fromB64 = function (b64) {
    var s = atob(String(b64).trim());
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  };
  AD.digest = function (algo, text) {
    return crypto.subtle.digest(algo, new TextEncoder().encode(text)).then(AD.hex);
  };
  AD.randomBytes = function (n) {
    var b = new Uint8Array(n);
    crypto.getRandomValues(b);
    return b;
  };
  /* AES-GCM: {iv, ct} base64 */
  AD.encrypt = function (password, plaintext) {
    var enc = new TextEncoder();
    var salt = AD.randomBytes(16);
    var iv = AD.randomBytes(12);
    return crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"])
      .then(function (base) {
        return crypto.subtle.deriveKey(
          { name: "PBKDF2", salt: salt, iterations: 210000, hash: "SHA-256" },
          base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]
        );
      })
      .then(function (key) { return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, enc.encode(plaintext)); })
      .then(function (ct) {
        return "ADENC1." + AD.b64(salt) + "." + AD.b64(iv) + "." + AD.b64(ct);
      });
  };
  AD.decrypt = function (password, payload) {
    var parts = String(payload).trim().split(".");
    if (parts.length !== 4 || parts[0] !== "ADENC1") return Promise.reject(new Error("Bu metin Adnan Devs şifre biçiminde değil."));
    var salt = AD.fromB64(parts[1]);
    var iv = AD.fromB64(parts[2]);
    var ct = AD.fromB64(parts[3]);
    var enc = new TextEncoder();
    return crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"])
      .then(function (base) {
        return crypto.subtle.deriveKey(
          { name: "PBKDF2", salt: salt, iterations: 210000, hash: "SHA-256" },
          base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]
        );
      })
      .then(function (key) { return crypto.subtle.decrypt({ name: "AES-GCM", iv: iv }, key, ct); })
      .then(function (buf) { return new TextDecoder().decode(buf); })
      .catch(function () { throw new Error("Parola yanlış ya da metin bozulmuş."); });
  };

  /* ---------- dil (opsiyonel) ---------- */
  AD.lang = function () {
    try { return localStorage.getItem("ad_lang") || "tr"; } catch (e) { return "tr"; }
  };

  /* ---------- kurulum düğmesi (tüm araçlarda) ---------- */
  /* Uygulama, ANA SİTEYİ kurar: tek simge, 32 araç birden.
     Araç sayfasından basılırsa ana siteye yönlendirir. */
  AD.initInstall = function (opts) {
    var o = opts || {};
    var btn = AD.$("installAppBtn");
    var prompt = null;
    var installed = false;

    try { installed = window.matchMedia("(display-mode: standalone)").matches ||
      window.matchMedia("(display-mode: fullscreen)").matches ||
      window.matchMedia("(display-mode: minimal-ui)").matches ||
      navigator.standalone === true; } catch (e) { installed = false; }

    var root = o.root || "../../";
    var inSubApp = !!o.subApp;

    function hide() { if (btn) btn.hidden = true; }
    function show() { if (btn) btn.hidden = false; }

    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      prompt = e;
      show();
    });

    window.addEventListener("appinstalled", function () {
      installed = true;
      hide();
      AD.toast("Uygulama kuruldu. Masaüstünde 'Adnan Devs' simgesiyle açılır.", "ok");
    });

    if (installed) hide(); else show();

    if (btn) btn.addEventListener("click", function () {
      // araç sayfasındayız: kurulumu ana site üzerinden yap
      if (inSubApp && !prompt) {
        location.href = root + "index.html?kur=1";
        return;
      }
      if (prompt) {
        try {
          prompt.prompt();
          prompt.userChoice.then(function (res) {
            if (res && res.outcome === "accepted") { installed = true; hide(); }
            prompt = null;
          }).catch(function () { prompt = null; });
        } catch (e) { prompt = null; }
        return;
      }
      AD.toast("Kurulum penceresi bu tarayıcıda açılmıyor. Ana sayfaya gidip adres çubuğundaki kur simgesine bas.", "bad");
      setTimeout(function () { location.href = root + "index.html?kur=1"; }, 900);
    });

    // araç sayfalarında ?kur=1 ile gelindiyse kurulumu burada dene
    if (location.search.indexOf("kur=1") !== -1) show();

    if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    }
  };

  window.AD = AD;
})();
