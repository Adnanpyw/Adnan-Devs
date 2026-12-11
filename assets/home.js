/* ============================================================
   Ana sayfa mantığı — Adnan Devs
   Kart listesi, arama, kategori, dil, tema, hesap, iletişim
   ============================================================ */
(function () {
  "use strict";

  var APPS = window.AD_APPS || [];
  var I18n = window.ADI18n;
  var T = function (k, f) { return I18n ? I18n.t(k, f) : k; };
  var L = function () { return I18n ? I18n.lang : "tr"; };

  var state = { cat: "all", q: "", user: null };
  var els = {};

  var ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.4-3.4"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.2 9.5h17.6M3.2 14.5h17.6"/><path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.8 20.2a7.4 7.4 0 0 1 14.4 0"/></svg>',
    userPlus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="8" r="3.6"/><path d="M3 20.2a7.4 7.4 0 0 1 12.6-5.1"/><path d="M18.5 14.5v5M16 17h5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.4"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.6"/><path d="m3.6 7 8.4 6 8.4-6"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4.5h3.2A1.8 1.8 0 0 1 20 6.3v11.4a1.8 1.8 0 0 1-1.8 1.8H15"/><path d="M10 8l-4 4 4 4M6 12h9"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7.5 3v6c0 4.4-3.1 8-7.5 9.4C7.6 20 4.5 16.4 4.5 12V6L12 3z"/><path d="m9 12 2.2 2.2L15.4 10"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8z"/></svg>',
    offline: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M8.6 15.4a5 5 0 0 1 6.8 0"/><path d="M5.4 12.2a9.4 9.4 0 0 1 4.1-2.3M18.6 12.2a9.4 9.4 0 0 0-3.2-2"/><path d="M12 19.2v.1"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="9" width="17" height="11.5" rx="1.8"/><path d="M2.5 9h19v3.5h-19zM12 9v11.5"/><path d="M12 9S10.5 4 8 4a2.2 2.2 0 0 0 0 5M12 9s1.5-5 4-5a2.2 2.2 0 0 1 0 5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5v11M7.5 10.5 12 15l4.5-4.5"/><path d="M4.5 18.5h15"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.1"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2A10 10 0 0 0 8.8 21.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5A4 4 0 0 1 7 8.9a3.7 3.7 0 0 1 .1-2.7s.8-.3 2.8 1a9.4 9.4 0 0 1 5 0c2-1.3 2.8-1 2.8-1a3.7 3.7 0 0 1 .1 2.7 4 4 0 0 1 1.1 2.8c0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7.5-4.4-7.5-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 3C19.5 15.6 12 20 12 20z"/></svg>'
  };

  /* ---------------- yardımcılar ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function toast(msg, type) {
    if (window.ADToast) window.ADToast.show(msg, type);
  }

  /* ---------------- kartlar ---------------- */
  function appName(a) { return a.name[L()] || a.name.tr; }
  function appDesc(a) { return a.desc[L()] || a.desc.tr; }
  function appTags(a) { return a.tags[L()] || a.tags.tr; }

  function catLabel(c) {
    return T("apps.cat." + c, c);
  }

  function renderApps() {
    var grid = els.grid;
    if (!grid) return;
    var q = state.q.trim().toLowerCase();

    var items = APPS.filter(function (a) {
      if (state.cat !== "all" && a.cat !== state.cat) return false;
      if (!q) return true;
      var hay = (appName(a) + " " + appDesc(a) + " " + appTags(a).join(" ") + " " + a.id).toLowerCase();
      return hay.indexOf(q) > -1;
    });

    if (!items.length) {
      grid.innerHTML =
        '<div class="empty"><strong>' + escapeHtml(T("search.empty.title")) + "</strong>" +
        escapeHtml(T("search.empty.body")) + "</div>";
      return;
    }

    // öne çıkanlar her zaman en başta (süzme sırasını bozmadan)
    items = items.slice().sort(function (x, y) {
      return (y.featured ? 1 : 0) - (x.featured ? 1 : 0);
    });

    grid.innerHTML = items.map(function (a) {
      var live = a.status === "live";
      var pill = live
        ? (a.featured
            ? '<span class="pill pill-hot">★ ' + escapeHtml(T("apps.featured")) + "</span>"
            : '<span class="pill pill-live">' + escapeHtml(T("apps.status.live")) + "</span>")
        : '<span class="pill pill-soon">' + escapeHtml(T("apps.status.soon")) + "</span>";

      var icon = a.icon
        ? '<img src="' + escapeHtml(a.icon) + '" alt="" loading="lazy" width="46" height="46" />'
        : '<span class="fallback">' + escapeHtml(a.short) + "</span>";

      var title = live
        ? '<h3><a href="' + escapeHtml(a.url) + '">' + escapeHtml(appName(a)) + "</a></h3>"
        : "<h3>" + escapeHtml(appName(a)) + "</h3>";

      var actions = live
        ? '<div class="app-actions">' +
            '<a class="btn btn-primary" href="' + escapeHtml(a.url) + '">' +
              escapeHtml(T("apps.open")) + " " + ICON.arrow + "</a>" +
            '<button class="btn btn-secondary" type="button" data-install="' + escapeHtml(a.url) + '">' +
              escapeHtml(T("apps.install")) + "</button>" +
          "</div>"
        : '<div class="app-actions"><span class="btn btn-secondary" style="pointer-events:none;opacity:.55">' +
            escapeHtml(T("apps.soon")) + "</span></div>";

      return (
        '<article class="app-card' + (a.featured ? " app-card-featured" : "") + '" data-id="' + escapeHtml(a.id) + '">' +
          '<div class="app-card-top">' +
            '<div class="app-icon">' + icon + "</div>" + pill +
          "</div>" +
          title +
          '<p class="app-desc">' + escapeHtml(appDesc(a)) + "</p>" +
          '<div class="chips">' +
            appTags(a).map(function (t) { return '<span class="chip">' + escapeHtml(t) + "</span>"; }).join("") +
          "</div>" +
          actions +
        "</article>"
      );
    }).join("");

    $$("[data-install]", grid).forEach(function (btn) {
      btn.addEventListener("click", function () {
        window.location.href = btn.getAttribute("data-install") + "?kur=1";
      });
    });
  }

  function renderCategories() {
    var box = els.cats;
    if (!box) return;
    var cats = ["all", "doc", "security", "dev", "image", "calc", "text"];
    box.innerHTML = cats.map(function (c) {
      var n = c === "all" ? APPS.length : APPS.filter(function (a) { return a.cat === c; }).length;
      return (
        '<button class="cat-tab" type="button" role="tab" data-cat="' + c + '" aria-selected="' +
        (state.cat === c ? "true" : "false") + '">' +
          escapeHtml(T("apps.cat." + c)) +
          '<span class="count">' + n + "</span>" +
        "</button>"
      );
    }).join("");

    $$("[data-cat]", box).forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.cat = btn.getAttribute("data-cat");
        renderCategories();
        renderApps();
      });
    });
  }

  function renderMetrics() {
    var live = APPS.filter(function (a) { return a.status === "live"; }).length;
    var soon = APPS.length - live;
    if (els.mApps) els.mApps.textContent = String(live);
    if (els.mSoon) els.mSoon.textContent = String(APPS.length);
    if (els.appsTitleCount) els.appsTitleCount.textContent = String(APPS.length);
    var sub = $("#appsSub");
    if (sub) {
      sub.textContent = T("apps.sub") + (soon ? " · " + soon + " " + (L() === "tr" ? "araç yolda" : "more on the way") : "");
    }
  }

  /* ---------------- hesap ---------------- */
  function renderAuth() {
    var box = els.auth;
    if (!box) return;
    var u = state.user;

    if (!u) {
      box.innerHTML =
        '<button class="btn btn-ghost btn-sm" type="button" data-auth="login" aria-label="' + escapeHtml(T("top.login")) + '" title="' + escapeHtml(T("top.login")) + '">' +
          '<span class="ico">' + ICON.user + "</span>" +
          '<span class="btn-label">' + escapeHtml(T("top.login")) + "</span></button>" +
        '<button class="btn btn-primary btn-sm" type="button" data-auth="signup" aria-label="' + escapeHtml(T("top.signup")) + '" title="' + escapeHtml(T("top.signup")) + '">' +
          '<span class="ico">' + ICON.userPlus + "</span>" +
          '<span class="btn-label">' + escapeHtml(T("top.signup")) + "</span></button>";
    } else {
      var initial = (u.u || "?").charAt(0).toUpperCase();
      box.innerHTML =
        '<div style="position:relative">' +
          '<button class="auth-user" type="button" data-menu-toggle aria-haspopup="true" aria-expanded="false" aria-label="' + escapeHtml(T("top.menu")) + '">' +
            '<span class="avatar">' + escapeHtml(initial) + "</span>" +
            '<span class="u-name">' + escapeHtml(u.u) + "</span>" +
          "</button>" +
          '<div class="menu" id="userMenu" hidden>' +
            '<div class="menu-head"><b>' + escapeHtml(u.u) + "</b>" +
              "<span>" + escapeHtml(u.email || T("top.profile")) + "</span></div>" +
            '<button class="menu-item" type="button" data-menu="messages">' + ICON.mail +
              escapeHtml(T("top.messages")) + "</button>" +
            '<button class="menu-item" type="button" data-menu="contact">' + ICON.mail +
              escapeHtml(T("nav.contact")) + "</button>" +
            '<div class="menu-sep"></div>' +
            '<button class="menu-item danger" type="button" data-menu="logout">' + ICON.logout +
              escapeHtml(T("top.logout")) + "</button>" +
          "</div>" +
        "</div>";
    }

    $$("[data-auth]", box).forEach(function (b) {
      b.addEventListener("click", function () { openAuth(b.getAttribute("data-auth")); });
    });

    var toggle = $("[data-menu-toggle]", box);
    var menu = $("#userMenu", box);
    if (toggle && menu) {
      toggle.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = !menu.hidden;
        menu.hidden = open;
        toggle.setAttribute("aria-expanded", open ? "false" : "true");
      });
      document.addEventListener("click", function () { if (menu) menu.hidden = true; });
      $$("[data-menu]", menu).forEach(function (b) {
        b.addEventListener("click", function () {
          var act = b.getAttribute("data-menu");
          menu.hidden = true;
          if (act === "logout") doLogout();
          else if (act === "messages") openContact("messages");
          else if (act === "contact") openContact();
        });
      });
    }
  }

  function doLogout() {
    window.ADAuth.logout();
    toast(T("auth.ok.logout"), "ok");
  }

  /* ---------------- auth modal ---------------- */
  var authMode = "signup";

  function openAuth(mode) {
    authMode = mode === "login" ? "login" : "signup";
    var m = els.authModal;
    if (!m) return;
    syncAuthModal();
    m.hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(function () {
      var f = m.querySelector("input");
      if (f) f.focus();
    }, 60);
  }

  function closeModal(m) {
    if (!m) return;
    m.hidden = true;
    document.body.style.overflow = "";
  }

  function syncAuthModal() {
    var m = els.authModal;
    if (!m) return;
    var signup = authMode === "signup";
    $("[data-auth-title]", m).textContent = T(signup ? "auth.signup.title" : "auth.login.title");
    $("[data-auth-sub]", m).textContent = T(signup ? "auth.signup.sub" : "auth.login.sub");
    $("[data-auth-submit]", m).textContent = T(signup ? "auth.submit.signup" : "auth.submit.login");
    $("[data-only-signup]", m).hidden = !signup;
    $("[data-auth-switch-label]", m).textContent = T(signup ? "auth.have" : "auth.no");
    $("[data-auth-switch]", m).textContent = T(signup ? "auth.have.cta" : "auth.no.cta");
    $("[data-auth-note]", m).textContent = T("auth.note");
    var pw = $("#authPassword", m);
    if (pw) pw.setAttribute("autocomplete", signup ? "new-password" : "current-password");
    clearErrors(m);
  }

  function clearErrors(root) {
    $$(".field-err", root).forEach(function (e) { e.classList.remove("show"); e.textContent = ""; });
    $$(".invalid", root).forEach(function (e) { e.classList.remove("invalid"); });
  }

  function showError(root, name, key) {
    var box = $('[data-err="' + name + '"]', root);
    if (box) { box.textContent = T(key); box.classList.add("show"); }
    var input = $('[name="' + name + '"]', root);
    if (input) input.classList.add("invalid");
  }

  function pwScore(p) {
    var s = 0;
    if (p.length >= 8) s++;
    if (p.length >= 12) s++;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
    if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
    return Math.min(s, 4);
  }

  function submitAuth(e) {
    e.preventDefault();
    var m = els.authModal;
    clearErrors(m);
    var username = $("#authUser", m).value.trim();
    var email = $("#authEmail", m) ? $("#authEmail", m).value.trim() : "";
    var password = $("#authPassword", m).value;
    var password2 = $("#authPassword2", m) ? $("#authPassword2", m).value : "";
    var terms = $("#authTerms", m) ? $("#authTerms", m).checked : true;
    var ok = true;

    if (username.length < 3) { showError(m, "user", "auth.err.user"); ok = false; }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { showError(m, "email", "auth.err.email"); ok = false; }
    if (password.length < 8) { showError(m, "password", "auth.err.pw"); ok = false; }
    if (authMode === "signup") {
      if (password !== password2) { showError(m, "password2", "auth.err.pwmatch"); ok = false; }
      if (!terms) { showError(m, "terms", "auth.err.terms"); ok = false; }
    }
    if (!ok) return;

    var btn = $("[data-auth-submit]", m);
    btn.disabled = true;
    var oldText = btn.textContent;
    btn.textContent = "…";

    var p = authMode === "signup"
      ? window.ADAuth.signup({ username: username, email: email, password: password })
      : window.ADAuth.login(username, password);

    p.then(function (user) {
      state.user = user;
      renderAuth();
      closeModal(m);
      toast(T(authMode === "signup" ? "auth.ok.signup" : "auth.ok.login"), "ok");
      if (pendingInstall && authMode === "login") {
        pendingInstall = false;
        setTimeout(function () { var ib2 = $("#installSiteBtn"); if (ib2) ib2.click(); }, 420);
      }
      if (authMode === "signup" && pendingContact) {
        pendingContact = false;
        setTimeout(function () { openContact(); }, 320);
      }
    }).catch(function (err) {
      var key = (err && err.message) || "auth.err.credentials";
      if (key === "auth.err.usertaken") showError(m, "user", key);
      else if (key === "auth.err.user") showError(m, "user", key);
      else if (key === "auth.err.email") showError(m, "email", key);
      else if (key === "auth.err.pw") showError(m, "password", key);
      else toast(T(key), "err");
    }).then(function () {
      btn.disabled = false;
      btn.textContent = oldText;
    });
  }


  /* ---------------- iletişim ---------------- */
  var pendingContact = false;
  var pendingInstall = false;

  function openContact(view) {
    var m = els.contactModal;
    if (!m) return;
    if (!state.user) {
      pendingContact = true;
      openAuth("signup");
      toast(T("contact.gate.title"), "info");
      return;
    }
    renderContact();
    m.hidden = false;
    document.body.style.overflow = "hidden";
    if (view !== "messages") setTimeout(function () { var f = $("#cSubject", m); if (f) f.focus(); }, 60);
  }

  function renderContact() {
    var m = els.contactModal;
    if (!m) return;
    var mine = window.ADAuth.myMessages();
    var listBox = $("#msgList", m);
    var mineBox = $("#myMessages", m);

    if (mineBox) {
      mineBox.hidden = mine.length === 0;
      if (listBox) {
        listBox.innerHTML = mine.length
          ? mine.map(function (msg) {
              var d = new Date(msg.at);
              var when = d.toLocaleString(L() === "tr" ? "tr-TR" : "en-GB", {
                day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"
              });
              return (
                '<div class="msg-item">' +
                  '<div class="msg-subj">' + escapeHtml(msg.subject) + "</div>" +
                  '<div class="msg-meta">' + escapeHtml(when) + " · " +
                    escapeHtml(T("contact.pending")) + "</div>" +
                  '<div class="msg-body">' + escapeHtml(msg.body) + "</div>" +
                "</div>"
              );
            }).join("")
          : '<p class="muted">' + escapeHtml(T("contact.none")) + "</p>";
      }
    }
  }

  function submitContact(e) {
    e.preventDefault();
    var m = els.contactModal;
    clearErrors(m);
    var subject = $("#cSubject", m).value.trim();
    var body = $("#cBody", m).value.trim();
    if (!subject || !body) { toast(T("contact.err.empty"), "err"); return; }
    if (body.length < 10) { toast(T("contact.err.short"), "err"); return; }

    window.ADAuth.sendMessage({ subject: subject, body: body }).then(function () {
      $("#cSubject", m).value = "";
      $("#cBody", m).value = "";
      renderContact();
      toast(T("contact.sent"), "ok");
      closeModal(m);
    }).catch(function (err) {
      toast(T((err && err.message) || "contact.err.empty"), "err");
    });
  }

  /* ---------------- dil / tema düğmeleri ---------------- */
  function syncLangButton() {
    var btn = $("#langBtn");
    if (!btn) return;
    var next = L() === "tr" ? "EN" : "TR";
    btn.innerHTML = ICON.globe + '<span class="lang-label">' + next + "</span>";
    btn.setAttribute("title", T("top.lang"));
    btn.setAttribute("aria-label", T("top.lang"));
  }

  function initTopbar() {
    var lang = $("#langBtn");
    if (lang) {
      lang.addEventListener("click", function () {
        if (I18n) I18n.toggle();
      });
    }

    // kaydırınca üst çubuk çizgisi
    var bar = $(".topbar");
    if (bar) {
      var onScroll = function () {
        bar.classList.toggle("is-stuck", window.scrollY > 8);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    // Kısayol: "/" ile aramaya git
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && !/input|textarea|select/i.test((e.target.tagName || ""))) {
        e.preventDefault();
        if (els.search) els.search.focus();
      }
      if (e.key === "Escape") {
        closeModal(els.authModal);
        closeModal(els.contactModal);
      }
    });
  }

  /* ---------------- kurulum ---------------- */
  function initInstall() {
    var btn = $("#installSiteBtn");
    if (!btn) return;
    var prompt = null;

    // Kurulum düğmesi her zaman görünür: tarayıcı istemi vermese de yol gösterir
    btn.hidden = false;

    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      prompt = e;
      btn.hidden = false;
    });

    function showManualHelp() {
      var ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
      var android = /Android/i.test(navigator.userAgent);
      var msg = ios
        ? "Safari'de alttaki Paylaş düğmesine bas, \"Ana Ekrana Ekle\" seç. Uygulama simgesi telefonuna eklenir ve tüm araçlar çevrimdışı açılır."
        : android
          ? "Chrome menüsünden (⋮) \"Uygulamayı yükle\" ya da \"Ana ekrana ekle\" seç. Tüm araçlar uygulama gibi açılır."
          : "Bu tarayıcı kurulum penceresini açmıyor. Chrome ya da Edge'de adres çubuğunun sağındaki kur simgesine bas; uygulama masaüstüne simge olarak eklenir.";
      toast(msg, "info", 9000);
    }

    function tryInstall() {
      if (prompt) {
        try {
          prompt.prompt();
          prompt.userChoice.then(function (r) {
            if (r && r.outcome === "accepted") btn.hidden = true;
            prompt = null;
          }).catch(function () { prompt = null; });
        } catch (e) { prompt = null; showManualHelp(); }
        return;
      }
      showManualHelp();
    }

    btn.addEventListener("click", function () {
      // Siteyi uygulama olarak indirmek için hesap gerekir
      if (!state.user) {
        pendingInstall = true;
        openAuth("signup");
        toast(T("install.gate"), "info", 6000);
        return;
      }
      tryInstall();
    });
    window.addEventListener("appinstalled", function () {
      btn.hidden = true;
      toast("Uygulama kuruldu. Masaüstündeki 'Adnan Devs' simgesinden tüm araçlar açılır.", "ok", 7000);
    });

    // ?kur=1 ile gelindiyse: istem varsa doğrudan kurulum penceresini aç
    if (location.search.indexOf("kur=1") !== -1) {
      setTimeout(function () { if (prompt) tryInstall(); }, 600);
    }
  }

  /* ---------------- başlat ---------------- */
  function boot() {
    els.grid = $("#appsGrid");
    els.cats = $("#catTabs");
    els.auth = $("#authBox");
    els.search = $("#appSearch");
    els.authModal = $("#authModal");
    els.contactModal = $("#contactModal");
    els.mApps = $("#metricApps");
    els.mSoon = $("#metricTotal");
    els.appsTitleCount = $("#appsCount");

    // yıl
    var y = $("#yearNow");
    if (y) y.textContent = String(new Date().getFullYear());

    // arama
    if (els.search) {
      els.search.addEventListener("input", function () {
        state.q = els.search.value;
        renderApps();
      });
    }

    // hesap
    state.user = window.ADAuth ? window.ADAuth.current() : null;
    document.addEventListener("ad:auth", function (e) {
      state.user = e.detail.user;
      renderAuth();
    });

    // modallar
    $$("[data-close-modal]").forEach(function (b) {
      b.addEventListener("click", function () {
        closeModal(b.closest(".modal"));
      });
    });
    $$("[data-open-contact]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        openContact();
      });
    });
    var af = $("#authForm");
    if (af) af.addEventListener("submit", submitAuth);
    var cf = $("#contactForm");
    if (cf) cf.addEventListener("submit", submitContact);
    var sw = $("[data-auth-switch]");
    if (sw) {
      sw.addEventListener("click", function () {
        authMode = authMode === "signup" ? "login" : "signup";
        syncAuthModal();
      });
    }
    var pwm = $("#authPassword");
    if (pwm) {
      pwm.addEventListener("input", function () {
        var meter = $("#pwMeter");
        if (meter) meter.setAttribute("data-score", String(pwScore(pwm.value)));
      });
    }
    var copyBtn = $("[data-copy-mail]");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var mail = "bulgueradnan@gmail.com";
        if (navigator.clipboard) {
          navigator.clipboard.writeText(mail).then(function () { toast(T("contact.copied"), "ok"); });
        } else {
          toast(mail, "info");
        }
      });
    }

    // dil değişince yeniden çiz
    document.addEventListener("ad:lang", function () {
      syncLangButton();
      renderCategories();
      renderApps();
      renderMetrics();
      renderAuth();
      if (els.authModal && !els.authModal.hidden) syncAuthModal();
      if (els.contactModal && !els.contactModal.hidden) renderContact();
    });

    initTopbar();
    initInstall();
    syncLangButton();
    renderCategories();
    renderApps();
    renderMetrics();
    renderAuth();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
