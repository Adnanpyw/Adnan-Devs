/* ============================================================
   JWT Çözümleyici — Adnan Devs
   Header/payload çözümü, süre kontrolü, talep açıklamaları.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>Token</h3><span class="muted tiny">Hiçbir yere gönderilmez</span></div>' +
      '<label class="field"><textarea id="token" rows="6" spellcheck="false" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMifQ.imza"></textarea></label>' +
      '<div class="action-row">' +
        '<button id="pasteBtn" class="btn btn-ghost" type="button">Panodan yapıştır</button>' +
        '<button id="sampleBtn" class="btn btn-ghost" type="button">Örnek token</button>' +
        '<button id="clearBtn" class="btn btn-ghost" type="button">Temizle</button>' +
      '</div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card" id="resultCard" style="display:none">' +
      '<div class="panel-header"><h3>Özet</h3><span id="statusBadge" class="badge"></span></div>' +
      '<div id="summary" class="stats-grid"></div>' +
    '</section>' +
    '<section class="card" id="headerCard" style="display:none">' +
      '<div class="panel-header"><h3>Header</h3><span class="muted tiny">Algoritma bilgisi</span></div>' +
      '<label class="field"><textarea id="headerOut" rows="6" readonly spellcheck="false"></textarea></label>' +
    '</section>' +
    '<section class="card" id="payloadCard" style="display:none">' +
      '<div class="panel-header"><h3>Payload</h3><span class="muted tiny">Talepler ve değerleri</span></div>' +
      '<label class="field"><textarea id="payloadOut" rows="10" readonly spellcheck="false"></textarea></label>' +
      '<div class="table-wrap" style="margin-top:14px"><table id="claims" class="data-table"></table></div>' +
    '</section>' +
    '<section class="card" id="sigCard" style="display:none">' +
      '<div class="panel-header"><h3>İmza</h3><span class="muted tiny">Doğrulama için gizli anahtar gerekir</span></div>' +
      '<label class="field"><input type="text" id="secret" placeholder="HS256 gizli anahtarı (opsiyonel)" /></label>' +
      '<div class="action-row"><button id="verifyBtn" class="btn btn-primary" type="button">HS256 imzasını doğrula</button></div>' +
      '<div id="verifyNote" class="status-line"></div>' +
    '</section>';

  var CLAIM_NAMES = {
    iss: "Veren (issuer)", sub: "Konu (subject)", aud: "Hedef kitle (audience)",
    exp: "Son geçerlilik (expires)", nbf: "Geçerlilik başlangıcı (not before)", iat: "Verilme zamanı (issued at)",
    jti: "Token kimliği (JWT ID)", scope: "Yetki kapsamı", role: "Rol", name: "Ad", email: "E-posta",
  };

  function b64urlDecode(str) {
    var s = String(str).replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    var bin = atob(s);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function b64urlEncode(bytes) {
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fmtDate(sec) {
    if (!sec) return "—";
    var d = new Date(sec * 1000);
    return d.toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "medium" });
  }

  function ago(sec) {
    var diff = sec * 1000 - Date.now();
    var abs = Math.abs(diff);
    var mins = Math.round(abs / 60000);
    var hours = Math.round(abs / 3600000);
    var days = Math.round(abs / 86400000);
    var txt = days >= 1 ? days + " gün" : hours >= 1 ? hours + " saat" : mins + " dakika";
    return diff >= 0 ? txt + " sonra" : txt + " önce";
  }

  function parse() {
    var raw = $("token").value.trim().replace(/^Bearer\s+/i, "");
    ["resultCard", "headerCard", "payloadCard", "sigCard"].forEach(function (id) { $(id).style.display = "none"; });
    $("verifyNote").textContent = "";

    if (!raw) {
      $("note").textContent = "";
      $("note").className = "status-line";
      return;
    }

    var parts = raw.split(".");
    if (parts.length < 2) {
      $("note").textContent = "Bu bir JWT değil (nokta ile ayrılmış 3 parça bekleniyor).";
      $("note").className = "status-line bad";
      return;
    }

    var header, payload;
    try {
      header = JSON.parse(b64urlDecode(parts[0]));
      payload = JSON.parse(b64urlDecode(parts[1]));
    } catch (e) {
      $("note").textContent = "Header veya payload çözülemedi: " + e.message;
      $("note").className = "status-line bad";
      return;
    }

    $("note").textContent = "✓ Çözüldü · " + parts.length + " parça";
    $("note").className = "status-line ok";

    ["resultCard", "headerCard", "payloadCard", "sigCard"].forEach(function (id) { $(id).style.display = ""; });
    $("headerOut").value = JSON.stringify(header, null, 2);
    $("payloadOut").value = JSON.stringify(payload, null, 2);

    // durum
    var badge = $("statusBadge");
    var now = Math.floor(Date.now() / 1000);
    var expired = payload.exp && payload.exp < now;
    var notYet = payload.nbf && payload.nbf > now;
    badge.textContent = expired ? "Süresi dolmuş" : notYet ? "Henüz geçerli değil" : "Geçerli";
    badge.className = "badge " + (expired || notYet ? "bad" : "ok");

    var boxes = [
      ["Algoritma", header.alg || "—"],
      ["Tür", header.typ || "JWT"],
      ["Son geçerlilik", payload.exp ? fmtDate(payload.exp) : "yok"],
      ["Kalan süre", payload.exp ? ago(payload.exp) : "—"],
      ["Verilme", payload.iat ? fmtDate(payload.iat) : "yok"],
      ["Veren", payload.iss || "—"],
      ["Konu", payload.sub || "—"],
      ["Token ömrü", payload.exp && payload.iat ? Math.round((payload.exp - payload.iat) / 60) + " dk" : "—"],
    ];
    $("summary").innerHTML = boxes.map(function (b) {
      return '<div class="stat-box"><strong>' + AD.esc(String(b[1])) + '</strong><span>' + AD.esc(b[0]) + '</span></div>';
    }).join("");

    var rows = '<thead><tr><th>Talep</th><th>Açıklama</th><th>Değer</th></tr></thead><tbody>';
    Object.keys(payload).forEach(function (k) {
      var v = payload[k];
      var shown = (k === "exp" || k === "iat" || k === "nbf") && typeof v === "number" ? fmtDate(v) + " (" + v + ")" : typeof v === "object" ? JSON.stringify(v) : String(v);
      rows += '<tr><td><code>' + AD.esc(k) + '</code></td><td>' + AD.esc(CLAIM_NAMES[k] || "—") + '</td><td class="tiny">' + AD.esc(shown) + '</td></tr>';
    });
    rows += '</tbody>';
    $("claims").innerHTML = rows;

    if (parts.length < 3) {
      $("sigCard").style.display = "none";
    }
  }

  $("verifyBtn").addEventListener("click", function () {
    var raw = $("token").value.trim().replace(/^Bearer\s+/i, "");
    var secret = $("secret").value;
    var parts = raw.split(".");
    if (parts.length !== 3) { $("verifyNote").textContent = "İmza parçası yok."; $("verifyNote").className = "status-line bad"; return; }
    if (!secret) { $("verifyNote").textContent = "Gizli anahtarı gir."; $("verifyNote").className = "status-line bad"; return; }

    var header;
    try { header = JSON.parse(b64urlDecode(parts[0])); } catch (e) { header = {}; }
    if (String(header.alg).toUpperCase() !== "HS256") {
      $("verifyNote").textContent = "Bu araç yalnızca HS256 imzasını doğrulayabilir (token: " + (header.alg || "?") + ").";
      $("verifyNote").className = "status-line bad";
      return;
    }

    var data = parts[0] + "." + parts[1];
    crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
      .then(function (key) { return crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data)); })
      .then(function (sig) {
        var computed = b64urlEncode(new Uint8Array(sig));
        var valid = computed === parts[2];
        $("verifyNote").textContent = valid ? "✓ İmza geçerli." : "✗ İmza geçersiz. Anahtar yanlış ya da token değiştirilmiş.";
        $("verifyNote").className = "status-line " + (valid ? "ok" : "bad");
      })
      .catch(function (e) {
        $("verifyNote").textContent = "Doğrulanamadı: " + e.message;
        $("verifyNote").className = "status-line bad";
      });
  });

  $("token").addEventListener("input", parse);
  $("clearBtn").addEventListener("click", function () { $("token").value = ""; $("secret").value = ""; parse(); });
  $("pasteBtn").addEventListener("click", function () {
    if (!navigator.clipboard || !navigator.clipboard.readText) { AD.toast("Panoya erişilemedi.", "bad"); return; }
    navigator.clipboard.readText().then(function (t) { $("token").value = t; parse(); })
      .catch(function () { AD.toast("Panoya erişilemedi.", "bad"); });
  });
  $("sampleBtn").addEventListener("click", function () {
    // HS256 ile gerçek bir örnek token üret
    var header = { alg: "HS256", typ: "JWT" };
    var now = Math.floor(Date.now() / 1000);
    var payload = { sub: "1234567890", name: "Adnan", role: "admin", iss: "adnan-devs", iat: now, exp: now + 3600 };
    var enc = function (o) {
      var b = new TextEncoder().encode(JSON.stringify(o));
      var bin = "";
      for (var i = 0; i < b.length; i++) bin += String.fromCharCode(b[i]);
      return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    };
    var data = enc(header) + "." + enc(payload);
    var secret = "ornek-anahtar-123";
    crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
      .then(function (key) { return crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data)); })
      .then(function (sig) {
        $("token").value = data + "." + b64urlEncode(new Uint8Array(sig));
        $("secret").value = secret;
        parse();
        AD.toast("Örnek token hazır. Gizli anahtar: " + secret, "ok");
      });
  });

  parse();
})();
