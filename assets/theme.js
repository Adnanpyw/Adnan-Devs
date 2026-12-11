/* ============================================================
   Tema + palet + toast — küçük yardımcılar
   localStorage: ad_theme (light|dark|system), ad_palette (red|orange)
   ============================================================ */
(function () {
  "use strict";

  var THEME_KEY = "ad_theme";
  var PALETTE_KEY = "ad_palette";
  var root = document.documentElement;

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- tema ---------- */
  function systemDark() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function resolvedTheme() {
    var pref = read(THEME_KEY) || "system";
    if (pref === "system") return systemDark() ? "dark" : "light";
    return pref;
  }

  function applyTheme() {
    root.setAttribute("data-theme", resolvedTheme());
    var pref = read(THEME_KEY) || "system";
    root.setAttribute("data-theme-pref", pref);
    // tarayıcı çubuğu rengi
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      var light = resolvedTheme() === "light";
      var orange = (read(PALETTE_KEY) || "red") === "orange";
      meta.setAttribute("content", light ? (orange ? "#fffdfa" : "#fbfaf9") : "#0e0b0a");
    }
    document.dispatchEvent(new CustomEvent("ad:theme", { detail: { theme: resolvedTheme() } }));
  }

  function applyPalette() {
    root.setAttribute("data-palette", read(PALETTE_KEY) || "red");
  }

  function toggleTheme() {
    var next = resolvedTheme() === "light" ? "dark" : "light";
    store(THEME_KEY, next);
    applyTheme();
    if (window.ADToast) window.ADToast.info(window.ADI18n ? window.ADI18n.t("toast.theme") : "Tema değiştirildi");
    syncThemeButton();
  }

  function setPalette(p) {
    store(PALETTE_KEY, p);
    applyPalette();
    applyTheme();
    if (window.ADToast) window.ADToast.info(window.ADI18n ? window.ADI18n.t("toast.palette") : "Renk paleti değiştirildi");
  }

  function syncThemeButton() {
    var btn = document.getElementById("themeBtn");
    if (!btn) return;
    var dark = resolvedTheme() === "dark";
    btn.innerHTML = dark ? ICON.sun : ICON.moon;
    var label = window.ADI18n ? window.ADI18n.t(dark ? "top.theme.light" : "top.theme.dark") : "Tema";
    btn.setAttribute("title", label);
    btn.setAttribute("aria-label", label);
  }

  var ICON = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.2A8.6 8.6 0 0 1 9.8 3.5a8.6 8.6 0 1 0 10.7 10.7z"/></svg>'
  };

  /* ---------- toast ---------- */
  var wrap = null;
  var TICON = {
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
    err: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.2v.1"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.1"/></svg>'
  };

  function ensureWrap() {
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "toast-wrap";
      wrap.setAttribute("role", "status");
      wrap.setAttribute("aria-live", "polite");
      document.body.appendChild(wrap);
    }
    return wrap;
  }

  function toast(msg, type, ms) {
    if (!msg) return;
    type = type || "info";
    ensureWrap();
    var el = document.createElement("div");
    el.className = "toast " + type;
    el.innerHTML = (TICON[type] || TICON.info) + "<span></span>";
    el.querySelector("span").textContent = msg;
    wrap.appendChild(el);
    var life = ms || 3600;
    var timer = setTimeout(remove, life);
    function remove() {
      clearTimeout(timer);
      el.classList.add("out");
      setTimeout(function () { el.remove(); }, 200);
    }
    el.addEventListener("click", remove);
    return el;
  }

  window.ADToast = {
    show: toast,
    ok: function (m, ms) { return toast(m, "ok", ms); },
    err: function (m, ms) { return toast(m, "err", ms || 4600); },
    info: function (m, ms) { return toast(m, "info", ms); }
  };

  /* ---------- tema uygula (mümkün olduğunca erken) ---------- */
  applyPalette();
  applyTheme();

  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onChange = function () { if ((read(THEME_KEY) || "system") === "system") applyTheme(); };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  document.addEventListener("DOMContentLoaded", function () {
    syncThemeButton();
    var btn = document.getElementById("themeBtn");
    if (btn) btn.addEventListener("click", toggleTheme);
  });

  document.addEventListener("ad:lang", syncThemeButton);

  window.ADTheme = {
    toggle: toggleTheme,
    setPalette: setPalette,
    get current() { return resolvedTheme(); },
    get palette() { return read(PALETTE_KEY) || "red"; },
    sync: syncThemeButton,
    ICON: ICON
  };
})();
