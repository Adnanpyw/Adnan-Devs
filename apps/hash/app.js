/* ============================================================
   Hash & Şifreleme — Adnan Devs
   SHA-1/256/384/512, MD5 (kendi uygulaması), AES-256-GCM.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>Metin</h3><span id="lenInfo" class="muted tiny">0 karakter</span></div>' +
      '<label class="field"><textarea id="input" rows="6" spellcheck="false" placeholder="Özeti alınacak ya da şifrelenecek metin…"></textarea></label>' +
      '<div class="action-row">' +
        '<button id="pasteBtn" class="btn btn-ghost" type="button">Panodan yapıştır</button>' +
        '<button id="clearBtn" class="btn btn-ghost" type="button">Temizle</button>' +
      '</div>' +
      '<div class="panel-header" style="margin-top:18px"><h3>Hash</h3><span class="muted tiny">Tek yönlü özet</span></div>' +
      '<div class="action-row">' +
        '<button class="btn btn-primary" data-hash="SHA-256" type="button">SHA-256</button>' +
        '<button class="btn btn-secondary" data-hash="SHA-512" type="button">SHA-512</button>' +
        '<button class="btn btn-secondary" data-hash="SHA-384" type="button">SHA-384</button>' +
        '<button class="btn btn-secondary" data-hash="SHA-1" type="button">SHA-1</button>' +
        '<button class="btn btn-secondary" data-hash="MD5" type="button">MD5</button>' +
        '<button id="allBtn" class="btn btn-ghost" type="button">Hepsini hesapla</button>' +
      '</div>' +
      '<div id="hashOut" class="hash-list" style="margin-top:14px"></div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>AES-256-GCM şifreleme</h3><span class="muted tiny">Parola cihazdan çıkmaz · PBKDF2 210.000 tur</span></div>' +
      '<label class="field"><span>Parola</span><input type="password" id="password" placeholder="Şifreleme parolası" autocomplete="new-password" /></label>' +
      '<div class="action-row" style="margin-top:12px">' +
        '<button id="encBtn" class="btn btn-primary" type="button">Şifrele</button>' +
        '<button id="decBtn" class="btn btn-secondary" type="button">Şifreyi çöz</button>' +
      '</div>' +
      '<label class="field"><textarea id="cipher" rows="6" spellcheck="false" placeholder="ADENC1.… biçiminde şifreli metin"></textarea></label>' +
      '<div class="action-row">' +
        '<button id="copyCipher" class="btn btn-ghost" type="button">Şifreli metni kopyala</button>' +
        '<button id="copyPlain" class="btn btn-ghost" type="button">Çözülen metni kopyala</button>' +
      '</div>' +
      '<div id="cipherNote" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Dosya özeti</h3><span class="muted tiny">Dosya cihazından çıkmaz</span></div>' +
      '<label class="field"><input type="file" id="fileIn" /></label>' +
      '<div id="fileOut" class="hash-list" style="margin-top:12px"></div>' +
    '</section>';

  /* ---------- MD5 (RFC 1321, kendi uygulaması) ---------- */
  function md5(str) {
    function cmn(q, a, b, x, s, t) {
      a = add32(add32(a, q), add32(x, t));
      return add32((a << s) | (a >>> (32 - s)), b);
    }
    function ff(a, b, c, d, x, s, t) { return cmn((b & c) | (~b & d), a, b, x, s, t); }
    function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & ~d), a, b, x, s, t); }
    function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t); }
    function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | ~d), a, b, x, s, t); }
    function md5cycle(x, k) {
      var a = x[0], b = x[1], c = x[2], d = x[3];
      a = ff(a, b, c, d, k[0], 7, -680876936); d = ff(d, a, b, c, k[1], 12, -389564586);
      c = ff(c, d, a, b, k[2], 17, 606105819); b = ff(b, c, d, a, k[3], 22, -1044525330);
      a = ff(a, b, c, d, k[4], 7, -176418897); d = ff(d, a, b, c, k[5], 12, 1200080426);
      c = ff(c, d, a, b, k[6], 17, -1473231341); b = ff(b, c, d, a, k[7], 22, -45705983);
      a = ff(a, b, c, d, k[8], 7, 1770035416); d = ff(d, a, b, c, k[9], 12, -1958414417);
      c = ff(c, d, a, b, k[10], 17, -42063); b = ff(b, c, d, a, k[11], 22, -1990404162);
      a = ff(a, b, c, d, k[12], 7, 1804603682); d = ff(d, a, b, c, k[13], 12, -40341101);
      c = ff(c, d, a, b, k[14], 17, -1502002290); b = ff(b, c, d, a, k[15], 22, 1236535329);
      a = gg(a, b, c, d, k[1], 5, -165796510); d = gg(d, a, b, c, k[6], 9, -1069501632);
      c = gg(c, d, a, b, k[11], 14, 643717713); b = gg(b, c, d, a, k[0], 20, -373897302);
      a = gg(a, b, c, d, k[5], 5, -701558691); d = gg(d, a, b, c, k[10], 9, 38016083);
      c = gg(c, d, a, b, k[15], 14, -660478335); b = gg(b, c, d, a, k[4], 20, -405537848);
      a = gg(a, b, c, d, k[9], 5, 568446438); d = gg(d, a, b, c, k[14], 9, -1019803690);
      c = gg(c, d, a, b, k[3], 14, -187363961); b = gg(b, c, d, a, k[8], 20, 1163531501);
      a = gg(a, b, c, d, k[13], 5, -1444681467); d = gg(d, a, b, c, k[2], 9, -51403784);
      c = gg(c, d, a, b, k[7], 14, 1735328473); b = gg(b, c, d, a, k[12], 20, -1926607734);
      a = hh(a, b, c, d, k[5], 4, -378558); d = hh(d, a, b, c, k[8], 11, -2022574463);
      c = hh(c, d, a, b, k[11], 16, 1839030562); b = hh(b, c, d, a, k[14], 23, -35309556);
      a = hh(a, b, c, d, k[1], 4, -1530992060); d = hh(d, a, b, c, k[4], 11, 1272893353);
      c = hh(c, d, a, b, k[7], 16, -155497632); b = hh(b, c, d, a, k[10], 23, -1094730640);
      a = hh(a, b, c, d, k[13], 4, 681279174); d = hh(d, a, b, c, k[0], 11, -358537222);
      c = hh(c, d, a, b, k[3], 16, -722521979); b = hh(b, c, d, a, k[6], 23, 76029189);
      a = hh(a, b, c, d, k[9], 4, -640364487); d = hh(d, a, b, c, k[12], 11, -421815835);
      c = hh(c, d, a, b, k[15], 16, 530742520); b = hh(b, c, d, a, k[2], 23, -995338651);
      a = ii(a, b, c, d, k[0], 6, -198630844); d = ii(d, a, b, c, k[7], 10, 1126891415);
      c = ii(c, d, a, b, k[14], 15, -1416354905); b = ii(b, c, d, a, k[5], 21, -57434055);
      a = ii(a, b, c, d, k[12], 6, 1700485571); d = ii(d, a, b, c, k[3], 10, -1894986606);
      c = ii(c, d, a, b, k[10], 15, -1051523); b = ii(b, c, d, a, k[1], 21, -2054922799);
      a = ii(a, b, c, d, k[8], 6, 1873313359); d = ii(d, a, b, c, k[15], 10, -30611744);
      c = ii(c, d, a, b, k[6], 15, -1560198380); b = ii(b, c, d, a, k[13], 21, 1309151649);
      a = ii(a, b, c, d, k[4], 6, -145523070); d = ii(d, a, b, c, k[11], 10, -1120210379);
      c = ii(c, d, a, b, k[2], 15, 718787259); b = ii(b, c, d, a, k[9], 21, -343485551);
      x[0] = add32(a, x[0]); x[1] = add32(b, x[1]); x[2] = add32(c, x[2]); x[3] = add32(d, x[3]);
    }
    function md5blk(s) {
      var md5blks = [];
      for (var i = 0; i < 64; i += 4) {
        md5blks[i >> 2] = s.charCodeAt(i) + (s.charCodeAt(i + 1) << 8) + (s.charCodeAt(i + 2) << 16) + (s.charCodeAt(i + 3) << 24);
      }
      return md5blks;
    }
    function add32(a, b) { return (a + b) & 0xFFFFFFFF; }
    function rhex(n) {
      var s = "", j;
      for (j = 0; j < 4; j++) s += ("0" + ((n >> (j * 8)) & 255).toString(16)).slice(-2);
      return s;
    }

    // UTF-8'e çevir
    var utf8 = unescape(encodeURIComponent(str));
    var n = utf8.length;
    var state = [1732584193, -271733879, -1732584194, 271733878];
    var i;
    for (i = 64; i <= n; i += 64) md5cycle(state, md5blk(utf8.substring(i - 64, i)));
    utf8 = utf8.substring(i - 64);
    var tail = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (i = 0; i < utf8.length; i++) tail[i >> 2] |= utf8.charCodeAt(i) << ((i % 4) << 3);
    tail[i >> 2] |= 0x80 << ((i % 4) << 3);
    if (i > 55) {
      md5cycle(state, tail);
      for (i = 0; i < 16; i++) tail[i] = 0;
    }
    tail[14] = n * 8;
    md5cycle(state, tail);
    return state.map(rhex).join("");
  }

  function showHash(name, hex) {
    var box = document.createElement("div");
    box.className = "hash-item";
    box.innerHTML = '<div class="hash-name">' + AD.esc(name) + '</div>' +
      '<code class="hash-val">' + AD.esc(hex) + '</code>' +
      '<button class="btn btn-ghost btn-sm" type="button">Kopyala</button>';
    box.querySelector("button").addEventListener("click", function () { AD.copy(hex, name + " kopyalandı."); });
    $("hashOut").prepend(box);
  }

  function computeHash(algo) {
    var v = $("input").value;
    if (!v) { AD.toast("Önce metin gir.", "bad"); return Promise.resolve(); }
    if (algo === "MD5") {
      var h = md5(v);
      showHash("MD5", h);
      $("note").textContent = "✓ MD5 hesaplandı (güvenlik için değil, bütünlük kontrolü için).";
      $("note").className = "status-line ok";
      return Promise.resolve();
    }
    return crypto.subtle.digest(algo, new TextEncoder().encode(v)).then(function (buf) {
      showHash(algo, AD.hex(buf));
      $("note").textContent = "✓ " + algo + " hesaplandı.";
      $("note").className = "status-line ok";
    });
  }

  AD.$$("[data-hash]").forEach(function (b) {
    b.addEventListener("click", function () { computeHash(b.dataset.hash); });
  });
  $("allBtn").addEventListener("click", function () {
    $("hashOut").innerHTML = "";
    ["SHA-256", "SHA-512", "SHA-384", "SHA-1", "MD5"].reduce(function (p, algo) {
      return p.then(function () { return computeHash(algo); });
    }, Promise.resolve());
  });

  $("encBtn").addEventListener("click", function () {
    var v = $("input").value;
    var pw = $("password").value;
    if (!v) { AD.toast("Önce metin gir.", "bad"); return; }
    if (pw.length < 6) { AD.toast("Parola en az 6 karakter olmalı.", "bad"); return; }
    $("cipherNote").textContent = "Şifreleniyor…";
    $("cipherNote").className = "status-line";
    AD.encrypt(pw, v).then(function (out) {
      $("cipher").value = out;
      $("cipherNote").textContent = "✓ Şifrelendi · " + out.length + " karakter. Parolayı kaybetme, geri döndürülemez.";
      $("cipherNote").className = "status-line ok";
    }).catch(function (e) {
      $("cipherNote").textContent = "Şifrelenemedi: " + e.message;
      $("cipherNote").className = "status-line bad";
    });
  });

  $("decBtn").addEventListener("click", function () {
    var v = $("cipher").value.trim() || $("input").value.trim();
    var pw = $("password").value;
    if (!v) { AD.toast("Şifreli metni gir.", "bad"); return; }
    if (!pw) { AD.toast("Parolayı gir.", "bad"); return; }
    $("cipherNote").textContent = "Çözülüyor…";
    AD.decrypt(pw, v).then(function (plain) {
      $("input").value = plain;
      $("cipherNote").textContent = "✓ Çözüldü · " + plain.length + " karakter";
      $("cipherNote").className = "status-line ok";
      lenInfo();
    }).catch(function (e) {
      $("cipherNote").textContent = "✗ " + e.message;
      $("cipherNote").className = "status-line bad";
    });
  });

  $("copyCipher").addEventListener("click", function () {
    if (!$("cipher").value) { AD.toast("Şifreli metin yok.", "bad"); return; }
    AD.copy($("cipher").value, "Şifreli metin kopyalandı.");
  });
  $("copyPlain").addEventListener("click", function () {
    if (!$("input").value) { AD.toast("Metin yok.", "bad"); return; }
    AD.copy($("input").value, "Metin kopyalandı.");
  });

  $("fileIn").addEventListener("change", function (e) {
    var f = e.target.files[0];
    if (!f) return;
    AD.readFile(f, "arrayBuffer").then(function (buf) {
      $("fileOut").innerHTML = "";
      var algos = ["SHA-256", "SHA-512", "SHA-1"];
      return algos.reduce(function (p, algo) {
        return p.then(function () {
          return crypto.subtle.digest(algo, buf).then(function (d) { showHash(algo, AD.hex(d)); });
        });
      }, Promise.resolve());
    }).then(function () {
      AD.toast("Dosya özeti hazır.", "ok");
    }).catch(function () { AD.toast("Dosya okunamadı.", "bad"); });
  });

  function lenInfo() { $("lenInfo").textContent = $("input").value.length + " karakter"; }
  $("input").addEventListener("input", lenInfo);
  $("pasteBtn").addEventListener("click", function () {
    if (!navigator.clipboard || !navigator.clipboard.readText) { AD.toast("Panoya erişilemedi.", "bad"); return; }
    navigator.clipboard.readText().then(function (t) { $("input").value = t; lenInfo(); })
      .catch(function () { AD.toast("Panoya erişilemedi.", "bad"); });
  });
  $("clearBtn").addEventListener("click", function () {
    $("input").value = ""; $("cipher").value = ""; $("hashOut").innerHTML = "";
    $("note").textContent = ""; $("cipherNote").textContent = ""; lenInfo();
  });

  lenInfo();
})();
