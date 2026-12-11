/* ============================================================
   İki Adımlı Doğrulama (TOTP) — Adnan Devs
   RFC 6238 TOTP, QR ile ekleme, yerel şifreli saklama.
   ============================================================ */
(function () {
  "use strict";
  var $ = AD.$;

  var STORE = "ad_2fa_v1";

  document.getElementById("app").innerHTML =
    '<section class="card">' +
      '<div class="panel-header"><h3>Hesap ekle</h3><span class="muted tiny">QR okut ya da gizli anahtarı yapıştır</span></div>' +
      '<div class="tabs" id="tabs">' +
        '<button class="tab active" data-tab="manual" type="button">Gizli anahtar</button>' +
        '<button class="tab" data-tab="qr" type="button">QR kodu</button>' +
      '</div>' +
      '<div id="manualPane">' +
        '<div class="opt-grid">' +
          '<label class="field"><span>Hesap adı</span><input type="text" id="label" placeholder="ör. Gmail" /></label>' +
          '<label class="field"><span>Gizli anahtar (Base32)</span><input type="text" id="secret" spellcheck="false" placeholder="JBSWY3DPEHPK3PXP" /></label>' +
          '<label class="field"><span>Veren (issuer)</span><input type="text" id="issuer" placeholder="ör. Google" /></label>' +
          '<label class="field"><span>Hane</span><select id="digits"><option value="6" selected>6</option><option value="8">8</option></select></label>' +
        '</div>' +
        '<div class="action-row" style="margin-top:14px"><button id="addBtn" class="btn btn-primary" type="button">Hesabı ekle</button></div>' +
      '</div>' +
      '<div id="qrPane" style="display:none">' +
        '<label class="field"><span>QR kodu görseli (Google Authenticator → dışa aktar, ya da ekran görüntüsü)</span><input type="file" id="qrFile" accept="image/*" /></label>' +
        '<div id="qrResult" class="status-line"></div>' +
        '<div class="muted tiny">QR okuma cihazında yapılır (BarcodeDetector destekli tarayıcı gerekir). Desteklenmiyorsa gizli anahtarı elle yapıştır.</div>' +
      '</div>' +
      '<div id="note" class="status-line"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Kodlar</h3><span id="tickInfo" class="muted tiny"></span></div>' +
      '<div id="list"></div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="panel-header"><h3>Hesap yönetimi</h3><span class="muted tiny">Kodlar cihazında saklanır</span></div>' +
      '<div class="action-row">' +
        '<button id="exportBtn" class="btn btn-secondary" type="button">Hesapları dışa aktar</button>' +
        '<label class="btn btn-ghost" style="cursor:pointer">İçe aktar<input type="file" id="importFile" hidden accept=".json" /></label>' +
        '<button id="wipeBtn" class="btn btn-ghost" type="button">Tümünü sil</button>' +
      '</div>' +
      '<div id="mgmtNote" class="status-line"></div>' +
    '</section>';

  var accounts = load();
  var timer = null;

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE) || "[]"); } catch (e) { return []; }
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(accounts)); } catch (e) {}
  }

  /* ---------- Base32 ---------- */
  var B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  function base32Decode(str) {
    var clean = String(str).toUpperCase().replace(/[\s=-]/g, "");
    var bits = 0, value = 0;
    var out = [];
    for (var i = 0; i < clean.length; i++) {
      var idx = B32.indexOf(clean[i]);
      if (idx === -1) throw new Error("Geçersiz Base32 karakteri: " + clean[i]);
      value = (value << 5) | idx;
      bits += 5;
      if (bits >= 8) {
        out.push((value >>> (bits - 8)) & 255);
        bits -= 8;
      }
    }
    return new Uint8Array(out);
  }

  /* ---------- HOTP / TOTP ---------- */
  function hotp(keyBytes, counter, digits) {
    var buf = new ArrayBuffer(8);
    var view = new DataView(buf);
    view.setUint32(0, Math.floor(counter / 0x100000000));
    view.setUint32(4, counter >>> 0);
    return crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-1" }, false, ["sign"])
      .then(function (key) { return crypto.subtle.sign("HMAC", key, buf); })
      .then(function (sig) {
        var h = new Uint8Array(sig);
        var offset = h[h.length - 1] & 0x0f;
        var code = ((h[offset] & 0x7f) << 24) | ((h[offset + 1] & 0xff) << 16) | ((h[offset + 2] & 0xff) << 8) | (h[offset + 3] & 0xff);
        var str = String(code % Math.pow(10, digits));
        while (str.length < digits) str = "0" + str;
        return str;
      });
  }

  function totp(secret, digits, offset) {
    var keyBytes = base32Decode(secret);
    var step = 30;
    var counter = Math.floor(Date.now() / 1000 / step) + (offset || 0);
    return hotp(keyBytes, counter, digits || 6);
  }

  function remaining() { return 30 - (Math.floor(Date.now() / 1000) % 30); }

  function render() {
    if (!accounts.length) {
      $("list").innerHTML = '<div class="status-line">Henüz hesap yok. Yukarıdan ekle.</div>';
      return;
    }
    $("list").innerHTML = accounts.map(function (a, i) {
      return '<div class="totp-row" data-i="' + i + '">' +
        '<div class="totp-meta"><b>' + AD.esc(a.label) + '</b><span class="tiny muted">' + AD.esc(a.issuer || "") + '</span></div>' +
        '<div class="totp-code" data-code="' + i + '">------</div>' +
        '<div class="totp-bar"><span data-bar="' + i + '"></span></div>' +
        '<div class="totp-actions">' +
          '<button class="btn btn-primary btn-sm" data-copy="' + i + '" type="button">Kopyala</button>' +
          '<button class="btn btn-ghost btn-sm" data-remove="' + i + '" type="button">Sil</button>' +
        '</div>' +
      '</div>';
    }).join("");

    AD.$$("[data-copy]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = Number(b.dataset.copy);
        var code = document.querySelector('[data-code="' + i + '"]').textContent.replace(/\s/g, "");
        AD.copy(code, "Kod kopyalandı.");
      });
    });
    AD.$$("[data-remove]").forEach(function (b) {
      b.addEventListener("click", function () {
        accounts.splice(Number(b.dataset.remove), 1);
        save();
        render();
        AD.toast("Hesap silindi.", "ok");
      });
    });

    tick();
  }

  function tick() {
    var left = remaining();
    $("tickInfo").textContent = "Kodlar " + left + " saniye sonra yenilenir";
    accounts.forEach(function (a, i) {
      totp(a.secret, Number(a.digits) || 6).then(function (code) {
        var el = document.querySelector('[data-code="' + i + '"]');
        if (el) {
          var shown = code.slice(0, Math.ceil(code.length / 2)) + " " + code.slice(Math.ceil(code.length / 2));
          if (el.textContent !== shown) el.textContent = shown;
        }
        var bar = document.querySelector('[data-bar="' + i + '"]');
        if (bar) bar.style.width = (left / 30 * 100) + "%";
      }).catch(function () {});
    });
  }

  function addAccount(label, secret, issuer, digits) {
    try {
      base32Decode(secret);
    } catch (e) {
      $("note").textContent = "Gizli anahtar okunamadı: " + e.message;
      $("note").className = "status-line bad";
      return false;
    }
    accounts.push({ label: label, secret: secret.toUpperCase().replace(/\s/g, ""), issuer: issuer, digits: digits || 6 });
    save();
    render();
    return true;
  }

  $("addBtn").addEventListener("click", function () {
    var label = $("label").value.trim();
    var secret = $("secret").value.trim();
    if (!label) { AD.toast("Hesap adı gir.", "bad"); return; }
    if (!secret) { AD.toast("Gizli anahtar gir.", "bad"); return; }
    if (addAccount(label, secret, $("issuer").value.trim(), $("digits").value)) {
      $("label").value = ""; $("secret").value = ""; $("issuer").value = "";
      $("note").textContent = "Hesap eklendi. Kodlar her 30 saniyede yenilenir.";
      $("note").className = "status-line ok";
      AD.toast("Hesap eklendi.", "ok");
    }
  });

  // otpauth:// bağlantısından hesap çözme
  function parseOtpauth(uri) {
    try {
      var u = new URL(uri);
      if (u.protocol !== "otpauth:") return null;
      var label = decodeURIComponent(u.pathname.replace(/^\//, ""));
      var parts = label.split(":");
      var issuer = u.searchParams.get("issuer") || (parts.length > 1 ? parts[0] : "");
      var acc = parts.length > 1 ? parts[1] : parts[0];
      var secret = u.searchParams.get("secret");
      var digits = Number(u.searchParams.get("digits") || 6);
      if (!secret) return null;
      return { label: acc, issuer: issuer, secret: secret, digits: digits };
    } catch (e) { return null; }
  }

  AD.$$("#tabs .tab").forEach(function (t) {
    t.addEventListener("click", function () {
      AD.$$("#tabs .tab").forEach(function (x) {
        x.classList.toggle("active", x === t);
        x.setAttribute("aria-selected", String(x === t));
      });
      $("manualPane").style.display = t.dataset.tab === "manual" ? "" : "none";
      $("qrPane").style.display = t.dataset.tab === "qr" ? "" : "none";
    });
  });

  $("qrFile").addEventListener("change", function (e) {
    var f = e.target.files[0];
    if (!f) return;
    if (!("BarcodeDetector" in window)) {
      $("qrResult").textContent = "Bu tarayıcı QR okumayı desteklemiyor. Gizli anahtarı elle yapıştır.";
      $("qrResult").className = "status-line bad";
      return;
    }
    var detector = new window.BarcodeDetector({ formats: ["qr_code"] });
    var img = new Image();
    var url = URL.createObjectURL(f);
    img.onload = function () {
      detector.detect(img).then(function (codes) {
        URL.revokeObjectURL(url);
        if (!codes.length) {
          $("qrResult").textContent = "QR kodda veri bulunamadı.";
          $("qrResult").className = "status-line bad";
          return;
        }
        var acc = parseOtpauth(codes[0].rawValue);
        if (!acc) {
          $("qrResult").textContent = "QR kod bir otpauth bağlantısı değil.";
          $("qrResult").className = "status-line bad";
          return;
        }
        if (addAccount(acc.label, acc.secret, acc.issuer, acc.digits)) {
          $("qrResult").textContent = "✓ " + acc.label + " eklendi.";
          $("qrResult").className = "status-line ok";
        }
      }).catch(function () {
        $("qrResult").textContent = "QR kod okunamadı.";
        $("qrResult").className = "status-line bad";
      });
    };
    img.src = url;
  });

  $("exportBtn").addEventListener("click", function () {
    if (!accounts.length) { AD.toast("Dışa aktarılacak hesap yok.", "bad"); return; }
    AD.download(JSON.stringify({ uygulama: "Adnan Devs 2FA", surum: 1, hesaplar: accounts }, null, 2),
      "2fa-hesaplar-" + Date.now() + ".json", "application/json");
    $("mgmtNote").textContent = "Dışa aktarıldı. Bu dosyayı güvenli bir yerde sakla.";
    $("mgmtNote").className = "status-line ok";
  });

  $("importFile").addEventListener("change", function (e) {
    var f = e.target.files[0];
    if (!f) return;
    AD.readFile(f, "text").then(function (t) {
      var data = JSON.parse(t);
      var list = data.hesaplar || data;
      if (!Array.isArray(list)) throw new Error("Biçim tanınmadı.");
      var n = 0;
      list.forEach(function (a) {
        if (a && a.secret && a.label) {
          accounts.push({ label: a.label, secret: a.secret, issuer: a.issuer || "", digits: a.digits || 6 });
          n++;
        }
      });
      save();
      render();
      $("mgmtNote").textContent = "✓ " + n + " hesap içe aktarıldı.";
      $("mgmtNote").className = "status-line ok";
    }).catch(function (err) {
      $("mgmtNote").textContent = "İçe aktarılamadı: " + err.message;
      $("mgmtNote").className = "status-line bad";
    });
  });

  $("wipeBtn").addEventListener("click", function () {
    if (!accounts.length) { AD.toast("Silinecek hesap yok.", "bad"); return; }
    if (!confirm(accounts.length + " hesap bu cihazdan silinecek. Devam edilsin mi?")) return;
    accounts = [];
    save();
    render();
    AD.toast("Tüm hesaplar silindi.", "ok");
  });

  render();
  timer = setInterval(tick, 1000);
  window.addEventListener("beforeunload", function () { clearInterval(timer); });
})();
