/* ============================================================
   Link Okuyucu — bağlantı güvenlik analizi
   Hiçbir veri sunucuya gitmez; tüm kontroller tarayıcıda.
   ============================================================ */
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  /* ---------- yardımcılar ---------- */
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.add("hidden"), 2400);
  }
  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  /* ---------- bilinen kısa link servisleri ---------- */
  const SHORTENERS = [
    "bit.ly", "bitly.com", "tinyurl.com", "goo.gl", "t.co", "ow.ly", "is.gd", "buff.ly",
    "rebrand.ly", "cutt.ly", "shorturl.at", "rb.gy", "tiny.cc", "s.id", "lnkd.in",
    "t.ly", "shorte.st", "adf.ly", "bc.vc", "bl.ink", "v.gd", "x.gd", "clck.ru",
    "kutt.it", "shrtco.de", "1url.com", "urlz.fr", "surl.li", "trib.al", "dlvr.it"
  ];

  /* ---------- yaygın markalar (benzer alan adı hilesi için) ---------- */
  const BRANDS = [
    "google", "gmail", "youtube", "facebook", "instagram", "whatsapp", "twitter", "x",
    "apple", "icloud", "microsoft", "outlook", "office", "amazon", "netflix", "spotify",
    "paypal", "stripe", "papara", "paycell", "garanti", "akbank", "isbank", "ziraat",
    "yapikredi", "halkbank", "vakifbank", "qnb", "denizbank", "teb", "enpara",
    "trendyol", "hepsiburada", "n11", "amazon", "getir", "yemeksepeti", "sahibinden",
    "linkedin", "github", "discord", "telegram", "tiktok", "twitch", "steam",
    "binance", "coinbase", "btcturk", "paribu", "metamask", "trustwallet",
    "ptt", "turkcell", "vodafone", "turktelekom", "edevlet", "gib", "sgk", "mhrs",
    "yok", "osym", "kpss", "turkiye", "gov", "e-devlet"
  ];

  /* ---------- şüpheli dosya uzantıları ---------- */
  const BAD_EXT = ["exe", "scr", "bat", "cmd", "com", "pif", "msi", "vbs", "js", "jse",
    "wsf", "wsh", "ps1", "jar", "apk", "dll", "hta", "cpl", "reg", "lnk", "zip", "rar", "7z"];

  /* ---------- takip parametreleri ---------- */
  const TRACK_PARAMS = [
    "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id",
    "utm_name", "utm_reader", "utm_social", "utm_brand", "utm_place",
    "fbclid", "gclid", "dclid", "msclkid", "twclid", "ttclid", "yclid", "igshid",
    "mc_cid", "mc_eid", "_ga", "_gl", "ref", "ref_src", "ref_url", "referrer",
    "source", "campaign", "affiliate", "aff_id", "partner", "tracking_id"
  ];

  /* ---------- harf benzerliği (homoglif) ---------- */
  const HOMOGLYPHS = {
    "а": "a", "е": "e", "о": "o", "р": "p", "с": "c", "х": "x", "у": "y", "і": "i",
    "ј": "j", "ѕ": "s", "ԁ": "d", "ԛ": "q", "ԝ": "w", "ɡ": "g", "ⅼ": "l", "ⅰ": "i",
    "ο": "o", "α": "a", "ε": "e", "ι": "i", "κ": "k", "ν": "v", "ρ": "p", "τ": "t",
    "υ": "u", "χ": "x", "ӏ": "l", "ı": "i", "ɡ": "g"
  };

  /* ---------- TLD risk skoru ---------- */
  const RISKY_TLD = ["tk", "ml", "ga", "cf", "gq", "xyz", "top", "work", "click", "link",
    "loan", "download", "stream", "zip", "mov", "rest", "buzz", "icu", "cyou", "sbs",
    "cam", "surf", "monster", "quest", "fit", "beauty", "makeup", "skin"];

  /* ---------- yardımcı: levenshtein ---------- */
  function lev(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    let prev = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      let cur = [i];
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(
          prev[j] + 1,
          cur[j - 1] + 1,
          prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
      }
      prev = cur;
    }
    return prev[n];
  }

  /* ---------- asıl analiz ---------- */
  function analyze(raw) {
    const findings = [];
    const info = {};
    let score = 100;

    const add = (level, title, detail, penalty) => {
      findings.push({ level, title, detail });
      score -= penalty;
    };

    let input = String(raw || "").trim();
    if (!input) return null;

    // şema yoksa ekle (kullanıcı "google.com" yazdıysa)
    let normalized = input;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(normalized)) normalized = "https://" + normalized;

    let u;
    try {
      u = new URL(normalized);
    } catch {
      return { invalid: true, input };
    }

    info.raw = input;
    info.href = u.href;
    info.protocol = u.protocol.replace(":", "");
    info.username = u.username;
    info.password = u.password;
    info.host = u.hostname;
    info.port = u.port;
    info.path = u.pathname;
    info.search = u.search;
    info.hash = u.hash;

    const host = u.hostname.toLowerCase();
    const labels = host.split(".");
    const tld = labels.length > 1 ? labels[labels.length - 1] : "";
    const domain = labels.length > 1 ? labels.slice(-2).join(".") : host;
    const sub = labels.length > 2 ? labels.slice(0, -2).join(".") : "";

    info.tld = tld;
    info.domain = domain;
    info.subdomain = sub;

    /* --- 1. protokol --- */
    if (u.protocol === "http:") {
      add("warn", "Şifrelenmemiş bağlantı (HTTP)",
        "Bu adreste yazdığın bilgiler ağda okunabilir. Adres çubuğunda kilit simgesi yoksa form doldurma, şifre girme.", 22);
    } else if (u.protocol === "https:") {
      add("ok", "HTTPS ile şifreli", "Trafik şifreli; yine de alan adının doğru olduğundan emin ol.", 0);
    } else if (u.protocol === "javascript:") {
      add("bad", "JavaScript bağlantısı", "Bu bağlantı sayfada kod çalıştırır. Güvenilir olmayan yerlerde asla tıklama.", 70);
    } else if (u.protocol === "data:") {
      add("bad", "Gömülü veri bağlantısı", "Adresin içine dosya/kod gömülmüş; kaynağı bilinmiyorsa açma.", 60);
    } else if (!["https:", "http:", "mailto:", "tel:", "ftp:"].includes(u.protocol)) {
      add("warn", "Olağan dışı protokol: " + u.protocol, "Bu şema normal web bağlantısı değil; başka bir uygulama açabilir.", 18);
    }

    /* --- 2. kullanıcı adı / @ hilesi --- */
    if (u.username || u.password) {
      add("bad", "@ hilesi (gerçek adres gizlenmiş)",
        "Bağlantıda kullanıcı adı var. Tarayıcı '@' işaretinden SONRAKİ adrese gider: gerçek hedef " +
        domain + ". Baştaki isim sadece göz boyamak için.", 35);
    }
    if (input.includes("@") && !u.username && !u.password && u.protocol !== "mailto:") {
      // yol kısmında @ varsa da şüpheli
      if (u.pathname.includes("@")) {
        add("warn", "Yolda '@' karakteri", "Bazı tarayıcılar bu tür adresleri farklı yorumlar; hedefi kontrol et.", 10);
      }
    }

    /* --- 3. IP adresi --- */
    const isIP = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || /^\[?[0-9a-f:]+\]?$/i.test(host) && host.includes(":");
    if (isIP) {
      add("warn", "Alan adı yerine IP adresi", "Gerçek siteler nadiren çıplak IP kullanır. Sertifika ve sahiplik kontrol edilemez.", 25);
    }

    /* --- 4. Unicode / homoglif --- */
    const rawHostMatch = normalized.match(/^[a-z][a-z0-9+.-]*:\/\/([^/?#]+)/i);
    const rawHost = rawHostMatch ? rawHostMatch[1].split("@").pop().split(":")[0] : host;
    if (/[^\x00-\x7F]/.test(rawHost)) {
      let shown = "";
      for (const ch of host) {
        shown += HOMOGLYPHS[ch] ? HOMOGLYPHS[ch] : ch;
      }
      const isPuny = host.startsWith("xn--") || host.includes(".xn--");
      add("bad", "Latin dışı karakter içeren alan adı",
        "Adreste normal görünüp farklı harf içeren karakterler var (IDN homoglif hilesi). " +
        (isPuny ? "Punycode karşılığı: " + host + ". " : "") +
        "Görünen okunuşu: " + shown, 40);
    }

    /* --- 5. marka taklidi --- */
    const brandHit = [];
    const domainNoTld = domain.split(".")[0] || "";
    const flat = (rawHost || host).replace(/[^a-z0-9]/g, "");
    const TWO_LEVEL = ["com","net","org","gov","edu","co","ac","gen","web","info","biz"];
    const isTwoLevel = labels.length >= 3 && TWO_LEVEL.includes(labels[labels.length - 2]);
    const sld = labels.length >= 2 ? labels[labels.length - (isTwoLevel ? 3 : 2)] : "";
    for (const b of BRANDS) {
      // kısa markalar (x, gib, teb...) sadece birebir eşleşmede sayılır
      if (domainNoTld === b || sld === b) continue;   // gerçek marka
      if (flat === b || flat === b + tld) continue;   // www.google.com gibi
      if (lev(sld, b) === 1 && b.length >= 5) { brandHit.push(b + " (1 harf farklı)"); continue; }
      if (flat === b) continue; // gerçek marka
      if (sld === b) continue; // markanın kendi alan adı (trendyol.com.tr gibi)
      if (flat.includes(b) && b.length >= 6) {
        // marka adı, alan adının içinde geçiyor ama tam değil
        if (domainNoTld !== b) brandHit.push(b);
      } else if (lev(domainNoTld, b) === 1 && b.length >= 5) {
        brandHit.push(b + " (1 harf farklı)");
      }
    }
    // leetspeak: 0->o 1->l/i 3->e 4->a 5->s 7->t
    const deleet = domainNoTld.replace(/0/g,"o").replace(/1/g,"l").replace(/3/g,"e").replace(/4/g,"a").replace(/5/g,"s").replace(/7/g,"t");
    for (const b of BRANDS) {
      if (b.length < 5) continue;
      if (sld === b || domainNoTld === b) continue;
      if (deleet === b && domainNoTld !== b) { brandHit.push(b + " (sayı-harf hilesi)"); continue; }
      if (deleet.includes(b) && deleet !== b && !brandHit.some(h=>h.startsWith(b))) brandHit.push(b);
    }
    if (brandHit.length) {
      add("bad", "Marka taklidi olabilir: " + brandHit.slice(0, 4).join(", "),
        "Alan adı tanıdık bir markaya benziyor ama birebir aynı değil. Resmî siteyi adres çubuğuna kendin yaz.", 36);
    }

    /* --- 6. kısa link --- */
    if (SHORTENERS.includes(domain) || SHORTENERS.includes(host)) {
      add("warn", "Kısaltılmış bağlantı",
        "Gerçek hedef gizli. Aşağıdaki 'Hedefi çöz' düğmesiyle açmadan öğrenebilirsin.", 25);
    }

    /* --- 7. riskli TLD --- */
    if (RISKY_TLD.includes(tld)) {
      add("warn", "Riskli uzantı: ." + tld,
        "Bu uzantı ücretsiz veya çok ucuza alındığı için dolandırıcılıkta sık kullanılır.", 12);
    }

    /* --- 8. aşırı uzunluk --- */
    if (input.length > 200) {
      add("warn", "Çok uzun bağlantı (" + input.length + " karakter)",
        "Uzun adresler gerçek hedefi gizlemek için kullanılır.", 10);
    }
    if (labels.length > 4) {
      add("info", "Çok sayıda alt alan adı (" + (labels.length - 2) + ")",
        "Gerçek alan adı: " + domain + ". Solundaki her şey sahibi tarafından uydurulabilir.", 5);
    }

    /* --- 9. şüpheli dosya --- */
    const ext = (u.pathname.split(".").pop() || "").toLowerCase();
    if (BAD_EXT.includes(ext) && u.pathname.includes(".")) {
      add("bad", "Çalıştırılabilir / arşiv dosyası: ." + ext,
        "İndirme bağlantısı bir program veya arşiv gösteriyor. Kaynağa güvenmiyorsan indirme.", 28);
    }

    /* --- 10. takip parametreleri --- */
    const params = [...u.searchParams.keys()];
    const track = params.filter((p) => TRACK_PARAMS.includes(p.toLowerCase()));
    if (track.length) {
      add("info", "Takip parametresi: " + track.length + " adet",
        "Bu parametreler seni izlemek için eklenir: " + track.join(", "), 4);
    }

    /* --- 11. port --- */
    if (u.port && !["80", "443"].includes(u.port)) {
      add("warn", "Standart dışı port: " + u.port,
        "Normal siteler 443 kullanır. Farklı port, geliştirici sunucusu veya tuzak olabilir.", 10);
    }

    /* --- 12. kimlik bilgisi kelimeleri --- */
    const all = (host + u.pathname + u.search).toLowerCase();
    const baitWords = ["login", "signin", "verify", "account", "update", "secure", "bank",
      "sifre", "parola", "odeme", "kart", "dogrula", "giris", "hesap", "onay", "iade",
      "hediye", "cekilis", "kazandiniz", "bedava", "free-gift", "wallet", "recovery"];
    const baitHit = baitWords.filter((w) => all.includes(w));
    if (baitHit.length >= 2) {
      add("warn", "Giriş/ödeme çağrıştıran kelimeler",
        "Adreste " + baitHit.slice(0, 5).join(", ") + " geçiyor. Oltalama (phishing) sayfaları bu kelimeleri kullanır.", 14);
    }

    /* --- 13. HTTPS + iyi işaretler --- */
    if (u.protocol === "https:" && !findings.some((f) => f.level === "bad")) {
      score = Math.max(score, 70);
    }

    score = Math.max(0, Math.min(100, Math.round(score)));

    let verdict, verdictClass;
    if (score >= 85) { verdict = "Güvenli görünüyor"; verdictClass = "good"; }
    else if (score >= 65) { verdict = "Dikkatli ol"; verdictClass = "mid"; }
    else if (score >= 40) { verdict = "Riskli"; verdictClass = "warn"; }
    else { verdict = "Tehlikeli — açma"; verdictClass = "bad"; }

    /* temizlenmiş adres */
    const clean = new URL(u.href);
    track.forEach((p) => clean.searchParams.delete(p));
    if (![...clean.searchParams.keys()].length) clean.search = "";

    return {
      info, findings, score, verdict, verdictClass,
      clean: clean.href,
      trackParams: track,
      params: params.map((p) => ({ key: p, value: u.searchParams.get(p) })),
      shortener: SHORTENERS.includes(domain) || SHORTENERS.includes(host)
    };
  }

  /* ---------- arayüz ---------- */
  function levelIcon(l) {
    return l === "bad" ? "⛔" : l === "warn" ? "⚠️" : l === "ok" ? "✅" : "ℹ️";
  }

  function render(res) {
    const box = $("result");
    if (!res) { box.innerHTML = ""; return; }

    if (res.invalid) {
      box.innerHTML = `<div class="card"><p class="bad-text">Bu bir bağlantı gibi görünmüyor: <code>${esc(res.input)}</code></p>
        <p class="tiny muted">Örnek: <code>https://ornek.com/sayfa?x=1</code></p></div>`;
      return;
    }

    const i = res.info;
    const rows = [
      ["Protokol", i.protocol],
      ["Alan adı", i.domain],
      ["Alt alan adı", i.subdomain || "—"],
      ["Uzantı", "." + i.tld],
      ["Port", i.port || "varsayılan"],
      ["Yol", i.path || "/"],
      ["Parametre", i.search || "—"],
      ["Parça (#)", i.hash || "—"]
    ];

    const findingsHtml = res.findings.map((f) =>
      `<div class="finding ${f.level}">
        <span class="f-ico">${levelIcon(f.level)}</span>
        <div><strong>${esc(f.title)}</strong><p>${esc(f.detail)}</p></div>
      </div>`).join("");

    const paramRows = res.params.length
      ? res.params.map((p) => `<tr><td><code>${esc(p.key)}</code></td><td>${esc(p.value || "")}</td></tr>`).join("")
      : `<tr><td colspan="2" class="muted">Parametre yok</td></tr>`;

    box.innerHTML = `
      <div class="score-card ${res.verdictClass}">
        <div class="score-ring" style="--p:${res.score}">
          <span>${res.score}</span>
        </div>
        <div class="score-text">
          <strong>${esc(res.verdict)}</strong>
          <p>${esc(i.host)}</p>
          <p class="tiny">100 üzerinden güvenlik puanı · ${res.findings.filter(f=>f.level==="bad").length} kritik, ${res.findings.filter(f=>f.level==="warn").length} uyarı</p>
        </div>
      </div>

      <div class="card">
        <div class="panel-header"><h3>Bulunan riskler</h3><span class="tiny muted">${res.findings.length} bulgu</span></div>
        <div class="finding-list">${findingsHtml || '<p class="muted tiny">Kayda değer bir sorun bulunmadı.</p>'}</div>
      </div>

      <div class="card">
        <div class="panel-header"><h3>Adres parçaları</h3>
          <button class="btn mini" id="copyPartsBtn" type="button">Tümünü kopyala</button></div>
        <table class="parts">${rows.map((r) => `<tr><th>${esc(r[0])}</th><td><code>${esc(r[1])}</code></td></tr>`).join("")}</table>
      </div>

      <div class="card">
        <div class="panel-header"><h3>Parametreler (${res.params.length})</h3></div>
        <table class="parts">${paramRows}</table>
        ${res.trackParams.length ? `<div class="action-row" style="margin-top:12px">
          <button class="btn btn-secondary" id="cleanBtn" type="button">Takip parametrelerini temizle (${res.trackParams.length})</button>
          <button class="btn mini" id="copyCleanBtn" type="button">Temiz bağlantıyı kopyala</button>
        </div>` : ""}
      </div>

      ${res.shortener ? `<div class="card">
        <div class="panel-header"><h3>Kısa link hedefi</h3></div>
        <p class="tiny muted">Yönlendirmeyi yalnızca HEAD isteğiyle sorar; sayfayı açmaz, çerez göndermez.</p>
        <div class="action-row"><button class="btn btn-primary" id="resolveBtn" type="button">Hedefi çöz</button></div>
        <p id="resolveOut" class="status-line"></p>
      </div>` : ""}

      <div class="card">
        <div class="panel-header"><h3>Kontrol listesi</h3></div>
        <ul class="tips">
          <li>Ödeme/giriş sayfasına gelmeden adres çubuğundaki <strong>alan adını</strong> oku, sadece logoya bakma.</li>
          <li>Kilit simgesi "site güvenli" demek değildir; sadece şifreli demektir. Dolandırıcılar da sertifika alır.</li>
          <li>Banka/e-devlet linkleri mesajla geliyorsa uygulamaya kendin gir, linke tıklama.</li>
          <li>Kısaltılmış linki açmadan önce burada çöz; hedef tanıdık değilse açma.</li>
          <li>İndirilen dosya .exe/.scr/.apk/.js ise kaynağa güvenmiyorsan çalıştırma.</li>
        </ul>
      </div>
    `;

    /* butonlar */
    const copy = async (txt, msg) => {
      try { await navigator.clipboard.writeText(txt); toast(msg); }
      catch { toast("Kopyalanamadı, elle seç."); }
    };
    $("copyPartsBtn").addEventListener("click", () => copy(JSON.stringify(res.info, null, 2), "Adres parçaları kopyalandı."));
    const cb = $("cleanBtn");
    if (cb) cb.addEventListener("click", () => { $("url").value = res.clean; run(); toast("Parametreler temizlendi."); });
    const ccb = $("copyCleanBtn");
    if (ccb) ccb.addEventListener("click", () => copy(res.clean, "Temiz bağlantı kopyalandı."));

    const rb = $("resolveBtn");
    if (rb) rb.addEventListener("click", async () => {
      const out = $("resolveOut");
      out.textContent = "Sorgulanıyor…";
      out.className = "status-line";
      try {
        const r = await fetch(res.info.href, { method: "HEAD", redirect: "follow", mode: "cors", cache: "no-store" });
        const finalUrl = r.url || "(bilinmiyor)";
        out.textContent = "Hedef: " + finalUrl + " · HTTP " + r.status;
        out.className = "status-line ok";
      } catch {
        out.textContent = "Tarayıcı bu adrese sorgu izni vermedi (CORS). Hedefi öğrenmek için bağlantıyı açmadan önce kısaltıcı sitesine bak.";
        out.className = "status-line bad";
      }
    });
  }

  /* ---------- çalıştır ---------- */
  function run() {
    const val = $("url").value;
    render(analyze(val));
  }

  function init() {
    $("app").innerHTML = `
      <section class="card">
        <label class="field">
          <span>Bağlantıyı yapıştır</span>
          <textarea id="url" rows="3" placeholder="https://ornek.com/sayfa?utm_source=..." spellcheck="false"></textarea>
        </label>
        <div class="action-row">
          <button class="btn btn-primary" id="checkBtn" type="button">Güvenlik puanını ölç</button>
          <button class="btn btn-secondary" id="pasteBtn" type="button">Panodan yapıştır</button>
          <button class="btn btn-ghost" id="clearBtn" type="button">Temizle</button>
        </div>
        <p class="tiny muted" style="margin-top:10px">Hiçbir bağlantı sunucuya gönderilmez. Tüm kontroller cihazında yapılır.</p>
      </section>
      <div id="result"></div>
      <section class="card">
        <div class="panel-header"><h3>Nasıl puanlanıyor?</h3></div>
        <p class="tiny muted">100 puandan başlar; her risk bulgusu puan düşürür. HTTPS yokluğu, marka taklidi, @ hilesi,
        şifrelenmemiş form, çalıştırılabilir dosya, kısa link ve riskli uzantı en ağır kesintilerdir.
        Puan bir tavsiyedir, garanti değil: son kararı sen ver.</p>
      </section>
    `;

    $("checkBtn").addEventListener("click", run);
    $("clearBtn").addEventListener("click", () => { $("url").value = ""; $("result").innerHTML = ""; $("url").focus(); });
    $("pasteBtn").addEventListener("click", async () => {
      try { $("url").value = await navigator.clipboard.readText(); run(); }
      catch { toast("Panoya erişilemedi; elle yapıştır."); }
    });
    $("url").addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) run();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
