/* ============================================================
   Yerel hesap sistemi — Adnan Devs
   Amaç: iletişim formunu kullanmak isteyenler için kimlik.
   Araçlar (PDF, kasa, dönüştürücü…) hesap GEREKTİRMEZ.

   Depolama (localStorage):
     ad_users_v1     → { "kullanici": { u, salt, hash, iter, email, createdAt } }
     ad_session_v1   → { u, at }
     ad_messages_v1  → [ { id, u, subject, body, at, read } ]

   Parola: PBKDF2-SHA256, 210.000 tur, 16 bayt tuz.
   Hiçbir veri sunucuya gitmez; her şey bu cihazda kalır.
   ============================================================ */
(function () {
  "use strict";

  var USERS_KEY = "ad_users_v1";
  var SESSION_KEY = "ad_session_v1";
  var MSGS_KEY = "ad_messages_v1";
  var ITER = 210000;

  var memory = {}; // localStorage yoksa yedek

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return memory[key] !== undefined ? memory[key] : fallback;
  }

  function writeJSON(key, val) {
    memory[key] = val;
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  /* ---------- kripto ---------- */
  function subtle() {
    return (window.crypto && window.crypto.subtle) || null;
  }

  function toHex(buf) {
    var b = new Uint8Array(buf), s = "";
    for (var i = 0; i < b.length; i++) s += ("0" + b[i].toString(16)).slice(-2);
    return s;
  }

  function fromHex(hex) {
    var out = new Uint8Array(hex.length / 2);
    for (var i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
    return out;
  }

  function randomHex(bytes) {
    var arr = new Uint8Array(bytes);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(arr);
    else for (var i = 0; i < bytes; i++) arr[i] = Math.floor(Math.random() * 256);
    return toHex(arr);
  }

  // Fallback: subtle yoksa (http üzerinden açılmışsa) basit ama yine de yavaş özet
  function fallbackHash(password, saltHex) {
    var input = password + ":" + saltHex, h1 = 0x811c9dc5, h2 = 0x01000193;
    for (var round = 0; round < 20000; round++) {
      for (var i = 0; i < input.length; i++) {
        h1 ^= input.charCodeAt(i);
        h1 = (h1 * 16777619) >>> 0;
        h2 = ((h2 << 5) - h2 + h1 + i + round) >>> 0;
      }
    }
    return ("00000000" + h1.toString(16)).slice(-8) + ("00000000" + h2.toString(16)).slice(-8);
  }

  function hashPassword(password, saltHex) {
    var s = subtle();
    if (!s) return Promise.resolve({ hash: fallbackHash(password, saltHex), iter: 20000, algo: "fnv" });

    var enc = new TextEncoder();
    return s.importKey("raw", enc.encode(password), { name: "PBKDF2" }, false, ["deriveBits"])
      .then(function (key) {
        return s.deriveBits(
          { name: "PBKDF2", salt: fromHex(saltHex), iterations: ITER, hash: "SHA-256" },
          key,
          256
        );
      })
      .then(function (bits) {
        return { hash: toHex(bits), iter: ITER, algo: "pbkdf2" };
      })
      .catch(function () {
        return { hash: fallbackHash(password, saltHex), iter: 20000, algo: "fnv" };
      });
  }

  /* ---------- kullanıcılar ---------- */
  function users() { return readJSON(USERS_KEY, {}); }

  function normalizeUser(u) {
    return String(u || "").trim().toLowerCase();
  }

  function findByUsername(username) {
    var list = users();
    var key = normalizeUser(username);
    return list[key] || null;
  }

  function publicUser(rec) {
    if (!rec) return null;
    return { u: rec.u, email: rec.email || "", createdAt: rec.createdAt };
  }

  function signup(opts) {
    opts = opts || {};
    var username = String(opts.username || "").trim();
    var email = String(opts.email || "").trim();
    var password = String(opts.password || "");
    var key = normalizeUser(username);

    if (username.length < 3) return Promise.reject(new Error("auth.err.user"));
    if (!/^[a-zA-Z0-9._-]+$/.test(username)) return Promise.reject(new Error("auth.err.user"));
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return Promise.reject(new Error("auth.err.email"));
    if (password.length < 8) return Promise.reject(new Error("auth.err.pw"));

    var list = users();
    if (list[key]) return Promise.reject(new Error("auth.err.usertaken"));

    var salt = randomHex(16);
    return hashPassword(password, salt).then(function (res) {
      list = users();
      if (list[key]) throw new Error("auth.err.usertaken");
      list[key] = {
        u: username,
        salt: salt,
        hash: res.hash,
        iter: res.iter,
        algo: res.algo,
        email: email,
        createdAt: Date.now()
      };
      writeJSON(USERS_KEY, list);
      writeJSON(SESSION_KEY, { u: username, at: Date.now() });
      emit();
      return publicUser(list[key]);
    });
  }

  function login(username, password) {
    var rec = findByUsername(username);
    if (!rec) return Promise.reject(new Error("auth.err.credentials"));
    return hashPassword(String(password || ""), rec.salt).then(function (res) {
      if (res.hash !== rec.hash) throw new Error("auth.err.credentials");
      writeJSON(SESSION_KEY, { u: rec.u, at: Date.now() });
      emit();
      return publicUser(rec);
    });
  }

  function logout() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
    delete memory[SESSION_KEY];
    emit();
  }

  function current() {
    var s = readJSON(SESSION_KEY, null);
    if (!s || !s.u) return null;
    var rec = findByUsername(s.u);
    if (!rec) { logout(); return null; }
    return publicUser(rec);
  }

  function emit() {
    document.dispatchEvent(new CustomEvent("ad:auth", { detail: { user: current() } }));
  }

  /* ---------- mesajlar ---------- */
  function messages() { return readJSON(MSGS_KEY, []); }

  function sendMessage(opts) {
    opts = opts || {};
    var me = current();
    if (!me) return Promise.reject(new Error("contact.err.needlogin"));
    var subject = String(opts.subject || "").trim();
    var body = String(opts.body || "").trim();
    if (!subject || !body) return Promise.reject(new Error("contact.err.empty"));
    if (body.length < 10) return Promise.reject(new Error("contact.err.short"));

    var list = messages();
    list.unshift({
      id: "m_" + Date.now().toString(36) + "_" + randomHex(3),
      u: me.u,
      subject: subject.slice(0, 140),
      body: body.slice(0, 4000),
      at: Date.now(),
      read: false
    });
    writeJSON(MSGS_KEY, list);
    document.dispatchEvent(new CustomEvent("ad:messages"));
    return Promise.resolve(list);
  }

  function myMessages() {
    var me = current();
    if (!me) return [];
    return messages().filter(function (m) { return m.u === me.u; });
  }

  /* ---------- dışa aç ---------- */
  window.ADAuth = {
    signup: signup,
    login: login,
    logout: logout,
    current: current,
    sendMessage: sendMessage,
    myMessages: myMessages,
    userCount: function () { return Object.keys(users()).length; },
    messageCount: function () { return messages().length; },
    on: function (fn) {
      document.addEventListener("ad:auth", fn);
      return function () { document.removeEventListener("ad:auth", fn); };
    }
  };

  // Açılışta oturum bilgisini yay
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", emit);
  } else {
    setTimeout(emit, 0);
  }
})();
