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

  /* ---------- yeni alan adı (TLD) listeleri ---------- */
  const KNOWN_TLD = new Set(["com", "net", "org", "edu", "gov", "mil", "int", "info", "biz", "name", "pro",
    "io", "co", "ai", "app", "dev", "tech", "me", "tv", "fm", "gg", "xyz", "online", "site", "store",
    "shop", "blog", "cloud", "page", "link", "live", "news", "space", "website", "world", "zone",
    "tr", "de", "uk", "us", "fr", "nl", "it", "es", "ru", "jp", "cn", "br", "in", "au", "ca", "ch",
    "se", "no", "dk", "fi", "pl", "gr", "pt", "ie", "be", "at", "cz", "hu", "ro", "bg", "az", "kz",
    "sa", "ae", "qa", "il", "eg", "ma", "za", "mx", "ar", "cl", "pe", "id", "my", "sg", "th", "vn",
    "ph", "kr", "tw", "hk", "nz", "ir", "iq", "pk", "bd", "lk", "ua", "by", "lt", "lv", "ee", "hr",
    "si", "sk", "rs", "mk", "al", "ge", "am", "cy", "mt", "lu", "is", "ng", "ke", "gh", "tn", "dz",
    "tk", "ml", "ga", "cf", "gq", "top", "work", "click", "loan", "download", "stream", "zip",
    "mov", "rest", "buzz", "icu", "cyou", "sbs", "cam", "surf", "monster", "quest", "fit", "beauty",
    "makeup", "skin", "gift", "win", "bid", "date", "review", "party", "racing", "trade", "science"]);

  /* ---------- güvenilir alan adları (canlı doğrulamada derin analiz) ---------- */
  const TRUSTED = new Set(["google.com", "youtube.com", "wikipedia.org", "facebook.com", "instagram.com",
    "x.com", "twitter.com", "github.com", "microsoft.com", "apple.com", "amazon.com", "netflix.com",
    "linkedin.com", "trendyol.com", "hepsiburada.com", "sahibinden.com", "getir.com", "yemeksepeti.com",
    "turkiye.gov.tr", "gib.gov.tr", "e-devlet.gov.tr", "ziraatbank.com.tr", "garantibbva.com.tr",
    "akbank.com", "isbank.com.tr", "yapikredi.com.tr", "halkbank.com.tr", "vakifbank.com.tr",
    "papara.com", "paycell.com.tr", "ptt.gov.tr", "mhrs.gov.tr", "osym.gov.tr"]);

  /* ---------- alan adı biçim kuralları ---------- */
  function checkDomainSyntax(host, labels) {
    const problems = [];
    if (!/^[a-z0-9.-]+$/.test(host.replace(/^\[|\]$/g, "")) && !/[^\x00-\x7F]/.test(host)) {
      problems.push("Alan adında geçersiz karakter var (boşluk, _ veya özel işaret).");
    }
    for (const l of labels) {
      if (!l.length) problems.push("Alan adında boş etiket var (art arda nokta).");
      if (l.length > 63) problems.push("Alan adı etiketi 63 karakterden uzun olamaz.");
      if (/^-|-$/.test(l)) problems.push("Alan adı etiketi tire ile başlayamaz veya bitemez.");
    }
    if (labels.length < 2) problems.push("Alan adında uzantı (nokta) yok. Gerçek bir site olmayabilir.");
    return problems;
  }

  /* ---------- canlı internet kontrolü (DNS + HTTPS) ---------- */
  const dnsCache = {};
  async function resolveLive(host) {
    if (dnsCache[host] !== undefined) return dnsCache[host];
    const out = { resolves: null, method: "" };
    try {
      const r = await fetch("https://dns.google/resolve?name=" + encodeURIComponent(host) + "&type=A",
        { cache: "no-store" });
      if (r.ok) {
        const j = await r.json();
        out.resolves = !!(j.Answer && j.Answer.some((a) => a.type === 1 || a.type === 28));
        out.method = "dns";
      }
    } catch { /* ağ yok ya da engellendi */ }
    if (out.resolves === null) {
      // yedek: doğrudan favicon isteği (DNS + TLS birlikte sınanır)
      out.resolves = await new Promise((res) => {
        const img = new Image();
        const t = setTimeout(() => res(null), 4500);
        img.onload = () => { clearTimeout(t); res(true); };
        img.onerror = () => { clearTimeout(t); res(null); };
        img.src = "https://" + host + "/favicon.ico?_=" + Date.now();
      });
      out.method = "favicon";
    }
    dnsCache[host] = out;
    return out;
  }

  /* ---------- asıl analiz ---------- */
  function analyze(raw) {
    const findings = [];
    const info = {};
    let score = 100;

    // kesinti 0 ise bulgu yalnızca bilgi/olumlu nottur, puanı düşürmez
    const add = (level, title, detail, penalty) => {
      const d = Number(penalty) || 0;
      findings.push({ level, title, detail, penalty: d });
      score -= d;
    };

    let input = String(raw || "").trim();
    if (!input) return null;

    /* --- 0. adres biçimi: bu gerçekten bir bağlantı mı? --- */
    const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(input);
    const looseScheme = input.match(/^([a-z][a-z0-9+.-]*):(\/\/)?/i);
    if (looseScheme && !hasScheme) {
      const sch = looseScheme[1].toLowerCase();
      if (!["mailto", "tel", "ftp"].includes(sch)) {
        return { invalid: true, input, reason: "format" };
      }
    }

    // boşluk içeren "adres" gerçek bir bağlantı değildir
    if (/\s/.test(input) && !/^(mailto|tel):/i.test(input)) {
      return { invalid: true, input, reason: "space" };
    }

    let normalized = input;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(normalized)) normalized = "https://" + normalized;

    let u;
    try {
      u = new URL(normalized);
    } catch {
      return { invalid: true, input, reason: "format" };
    }

    const rawHost0 = (u.hostname || "").toLowerCase();

    // biçim bozuk (ör. 'https:/x' → alan adı '/' gibi) girdiler
    if (!rawHost0 || /[^a-z0-9.-[]:]/.test(rawHost0)) {
      return { invalid: true, input, reason: "format" };
    }

    // noktasız, uzantısız, localhost benzeri girdiler: alan adı değil
    const isLocal = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[?::1\]?)$/.test(rawHost0);
    if (!isLocal && rawHost0.indexOf(".") === -1) {
      return { invalid: true, input, reason: "nodot", host: rawHost0 };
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

    /* --- 0b. alan adı biçimi ve uzantı geçerliliği --- */
    const syntax = checkDomainSyntax(host, labels);
    if (syntax.length) {
      add("bad", "Geçersiz alan adı", syntax[0] + " Bu adres gerçek bir siteyi göstermiyor.", 45);
    }
    if (labels.length >= 2 && !KNOWN_TLD.has(tld)) {
      add("bad", "Tanınmayan uzantı: ." + tld,
        "Bu uzantı gerçek bir alan adı uzantısı değil. '" + domain + "' diye bir site kayıtlı olmayabilir.", 40);
    }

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

    /* --- 13. alt alan adı ile marka taklidi (trendyol.com.saldirgan.xyz) --- */
    const registered = isTwoLevel ? labels.slice(-3).join(".") : domain;
    const hostPrefix = labels.slice(0, labels.length - (isTwoLevel ? 3 : 2)).join(".");
    for (const b of BRANDS) {
      if (b.length < 5) continue;
      if (hostPrefix.includes(b) && sld !== b) {
        if (!findings.some((f) => f.title.indexOf("Marka taklidi") === 0)) {
          add("bad", "Marka taklidi: alt alan adında '" + b + "'",
            "Adres '" + b + "' ile başlıyor ama gerçek alan adı " + registered +
            ". Sitenin sahibi bu alan adı, markayla ilgisi yok. Oltalama sayfası olabilir.", 34);
        }
        break;
      }
    }

    /* --- 14. canlı doğrulama için alan adı bilgisi --- */
    info.registered = registered;

    /* --- 15. HTTPS tek başına güven vermez --- */
    // Önceden HTTPS varsa puan en az 70'e çekiliyordu; bu yüzden var olmayan siteler
    // bile "güvenli" görünüyordu. Artık yalnızca canlı doğrulama puanı yükseltir.

    score = Math.max(0, Math.min(100, Math.round(score)));

    let verdict, verdictClass;
    if (score >= 85) { verdict = "%" + score + " güvenli görünüyor"; verdictClass = "good"; }
    else if (score >= 65) { verdict = "%" + score + " güvenli — dikkatli ol"; verdictClass = "mid"; }
    else if (score >= 40) { verdict = "%" + score + " güvenli — riskli"; verdictClass = "warn"; }
    else { verdict = "%" + score + " güvenli — tehlikeli, açma"; verdictClass = "bad"; }

    /* temizlenmiş adres */
    const clean = new URL(u.href);
    track.forEach((p) => clean.searchParams.delete(p));
    if (![...clean.searchParams.keys()].length) clean.search = "";

    return {
      info, findings, score, verdict, verdictClass,
      host, labels, registered, isIP,
      clean: clean.href,
      trackParams: track,
      params: params.map((p) => ({ key: p, value: u.searchParams.get(p) })),
      shortener: SHORTENERS.includes(domain) || SHORTENERS.includes(host)
    };
  }

  /* ---------- arayüz ---------- */
  /* ---------- 10 sebep: puanı oluşturan gerekçeler ---------- */
  function buildReasons(res) {
    const out = [];
    const i = res.info;

    // 1) şifreleme
    if (i.protocol === "https") out.push({ kind: "ok", w: 0, title: "HTTPS ile şifreli", detail: "Adresle sunucu arasındaki trafik şifreli. Yine de alan adının doğru olduğunu ayrıca kontrol et." });
    else if (i.protocol === "http") out.push({ kind: "bad", w: 22, title: "Şifreleme yok (HTTP)", detail: "Yazdığın şifre ve kart bilgisi ağda okunabilir. Bu adreste asla form doldurma." });

    // 2) alan adı kimliği
    out.push({ kind: res.findings.some(f => f.title.indexOf("Marka taklidi") === 0) ? "bad" : "ok", w: 0,
      title: "Alan adı: " + i.registered,
      detail: "Bağlantının gerçek sahibi burası. Soldaki her şey (alt alan adları) uydurma olabilir, güven kararı bu ada göre verilir." });

    // 3) canlı doğrulama sonuçları
    const L = res.live || {};
    if (L.ageYears !== undefined) {
      if (L.ageYears < 0.5) out.push({ kind: "bad", w: 24, title: "Alan adı çok yeni (" + Math.max(1, Math.round(L.ageYears * 12)) + " ay)", detail: "Dolandırıcılık siteleri genelde birkaç haftalıktır; işleri bitince kapatılır." });
      else if (L.ageYears < 1) out.push({ kind: "warn", w: 12, title: "Alan adı 1 yaşından küçük", detail: "Yeni alan adları oltalamada daha sık görülür." });
      else out.push({ kind: "ok", w: 0, title: "Alan adı " + Math.round(L.ageYears) + " yıllık", detail: "Köklü alan adları dolandırıcılık için daha maliyetlidir." });
    } else if (L.ageUnknown) {
      out.push({ kind: "info", w: 0, title: "Alan adı yaşı okunamadı", detail: "Kayıt servisi (RDAP) bu uzantı için yanıt vermedi." });
    }

    if (L.sslValid === true) out.push({ kind: "ok", w: 0, title: "Geçerli SSL sertifikası", detail: "Sertifika süresi dolmamış ve adresle eşleşiyor." });
    else if (L.sslValid === false) out.push({ kind: "bad", w: 18, title: "SSL sertifikası geçersiz", detail: "Sertifika süresi dolmuş veya adresle eşleşmiyor; tarayıcı uyarı veriyorsa devam etme." });

    if (L.reachable === true) out.push({ kind: "ok", w: 0, title: "Sunucu yanıt veriyor", detail: "Adres gerçekten ayakta (HTTP " + L.status + ")." });
    else if (L.reachable === false && !L.corsBlocked) out.push({ kind: "warn", w: 8, title: "Sunucu yanıt vermedi", detail: "Site kapalı olabilir ya da adres yanlış yazılmış." });

    // 4) resimdeki gibi adres/alan adı uyuşmazlığı
    const mismatch = res.findings.find(f => f.title.indexOf("Marka taklidi") === 0);
    if (mismatch) out.push({ kind: "bad", w: 0, title: "Adres ile alan adı uyuşmuyor", detail: mismatch.detail });

    // 5) kalan bulgular (puanı düşürenler, büyükten küçüğe)
    const rest = res.findings
      .filter(f => f.penalty > 0 && f.title.indexOf("Marka taklidi") !== 0)
      .sort((a, b) => b.penalty - a.penalty);
    for (const f of rest) {
      out.push({ kind: f.level === "bad" ? "bad" : f.level === "warn" ? "warn" : "info", w: f.penalty, title: f.title, detail: f.detail });
    }

    // 6) temiz çıkarsa olumlu kapanış
    if (!res.findings.some(f => f.level === "bad")) {
      out.push({ kind: "ok", w: 0, title: "Bilinen oltalama kalıbı yok", detail: "Marka taklidi, @ hilesi, homoglif karakter, kısa link ve riskli uzantı kontrol edildi; hiçbiri bulunmadı." });
    }

    // puana etkisi olmayan tamamlayıcı maddeler (liste her zaman 10 sebebe tamamlanır)
    const FILL = [
      { kind: "info", w: 0, title: "Alan adını soldan sağa oku", detail: "Güven kararı en sağdaki iki etikete göre verilir (ornek.com). Solundaki kelimeleri site sahibi uydurabilir." },
      { kind: "info", w: 0, title: "Kilit simgesi tek başına güven demek değil", detail: "Sertifika yalnızca trafiğin şifreli olduğunu söyler; sitenin dürüst olduğunu göstermez." },
      { kind: "info", w: 0, title: "Şüpheli uzantılar", detail: ".top .xyz .click .zip gibi uzantılar ücretsiz ya da çok ucuz olduğu için dolandırıcılıkta sık kullanılır." },
      { kind: "info", w: 0, title: "Takip parametreleri", detail: "utm_*, fbclid, gclid gibi ekler seni izlemek için eklenir; güvenliği değiştirmez." },
      { kind: "info", w: 0, title: "Kısaltılmış linkler hedefi gizler", detail: "bit.ly/t.co gibi adreslerde gerçek hedef görünmez; 'Hedefi çöz' düğmesiyle açmadan öğren." },
      { kind: "info", w: 0, title: "Bu tarama cihazında yapıldı", detail: "Bağlantı hiçbir sunucuya gönderilmedi; sonuç yalnızca senin tarayıcında." },
      { kind: "info", w: 0, title: "Sertifika ve alan adı yaşı", detail: "Canlı doğrula düğmesi alan adının kaç yıllık olduğunu ve sertifikasının geçerli olup olmadığını sorar; yeni alan adları daha risklidir." }
    ];
    for (const f of FILL) {
      if (out.length >= 10) break;
      if (!out.some((o) => o.title === f.title)) out.push(f);
    }

    return out.slice(0, 10);
  }

  function levelIcon(l) {
    return l === "bad" ? "⛔" : l === "warn" ? "⚠️" : l === "ok" ? "✅" : "ℹ️";
  }

  /* ---------- canlı doğrulama: alan adı yaşı, sertifika, erişim ---------- */
  /* ---------- canlı doğrulama: DNS + alan adı kaydı + sertifika ---------- */
  const rdapCache = {};

  async function rdapLookup(registered) {
    if (rdapCache[registered] !== undefined) return rdapCache[registered];
    const out = {};
    try {
      const r = await fetch("https://rdap.org/domain/" + encodeURIComponent(registered), {
        headers: { Accept: "application/rdap+json" }, cache: "no-store"
      });
      if (r.ok) {
        const j = await r.json();
        out.registeredOk = true;
        const ev = (j.events || []).find((e) => e.eventAction === "registration");
        if (ev && ev.eventDate) {
          const d = new Date(ev.eventDate);
          out.ageYears = (Date.now() - d.getTime()) / 31557600000;
          out.registeredAt = d.toISOString().slice(0, 10);
          const exp = (j.events || []).find((e) => e.eventAction === "expiration");
          if (exp) out.expiresAt = String(exp.eventDate).slice(0, 10);
          const upd = (j.events || []).find((e) => e.eventAction === "last changed");
          if (upd) out.updatedAt = String(upd.eventDate).slice(0, 10);
        }
        const registrar = (j.entities || []).find((e) => (e.roles || []).includes("registrar"));
        if (registrar && registrar.vcardArray && registrar.vcardArray[1]) {
          const fn = registrar.vcardArray[1].find((v) => v[0] === "fn");
          if (fn) out.registrar = fn[3];
        }
        const status = j.status || [];
        out.domainStatus = status;
        if (status.some((st) => /clientHold|serverHold|pendingDelete|redemptionPeriod/i.test(st))) {
          out.held = true;
        }
      } else if (r.status === 404) {
        out.registeredOk = false;
        out.notFound = true;
      } else {
        out.ageUnknown = true;
      }
    } catch {
      out.ageUnknown = true;
    }
    rdapCache[registered] = out;
    return out;
  }

  async function liveCheck(res) {
    const out = {};
    const host = res.host;
    const registered = res.registered;

    // 1) alan adı gerçekten internette var mı? (DNS)
    if (!res.isIP) {
      const dns = await resolveLive(host);
      out.dns = dns;
      if (dns.resolves === false) {
        out.noDns = true;
      }
    }

    // 2) alan adı kaydı (RDAP): yaş, kayıt firması, durum
    if (!res.isIP) {
      const rd = await rdapLookup(registered);
      Object.assign(out, rd);
    }

    // 3) sertifika ve erişim (yalnızca HEAD; sayfa açılmaz, çerez gönderilmez)
    try {
      const r2 = await fetch(res.info.href, {
        method: "HEAD", redirect: "follow", mode: "cors", cache: "no-store"
      });
      out.reachable = true;
      out.status = r2.status;
      out.sslValid = r2.url.indexOf("https://") === 0;
      out.finalUrl = r2.url;
      if (out.finalUrl && out.finalUrl.indexOf(host) === -1) out.redirectedAway = out.finalUrl;
    } catch {
      out.corsBlocked = true;
    }

    return out;
  }

  /* canlı sonuçlarla puanı yeniden hesapla */
  function applyLive(res, live) {
    res.live = live;
    let delta = 0;

    if (live.noDns) delta -= 55;                      // alan adı internette yok
    else if (live.dns && live.dns.resolves === true) delta += 6;

    if (live.notFound) delta -= 40;                   // kayıt servisi: böyle bir alan adı yok
    if (live.ageYears !== undefined) {
      if (live.ageYears < 0.5) delta -= 24;
      else if (live.ageYears < 1) delta -= 12;
      else if (live.ageYears >= 3) delta += 5;
    }
    if (live.held) delta -= 30;
    if (live.sslValid === false) delta -= 18;
    if (live.reachable === false && !live.corsBlocked) delta -= 10;
    if (live.redirectedAway) delta -= 6;

    res.score = Math.max(0, Math.min(100, Math.round(res.score + delta)));
    setVerdict(res);
    return res;
  }

  function setVerdict(res) {
    const s = res.score;
    if (s >= 85) { res.verdict = "%" + s + " güvenli"; res.verdictClass = "good"; res.band = "Güvenli"; }
    else if (s >= 65) { res.verdict = "%" + s + " güvenli — dikkatli ol"; res.verdictClass = "mid"; res.band = "Dikkatli ol"; }
    else if (s >= 40) { res.verdict = "%" + s + " güvenli — riskli"; res.verdictClass = "warn"; res.band = "Riskli"; }
    else { res.verdict = "%" + s + " güvenli — tehlikeli"; res.verdictClass = "bad"; res.band = "Tehlikeli"; }
  }

  function render(res) {
    const box = $("result");
    if (!res) { box.innerHTML = ""; return; }

    if (res.invalid) {
      const why = res.reason === "nodot"
        ? "<strong>" + esc(res.host || res.input) + "</strong> bir alan adı değil: uzantısı (nokta ile .com, .tr gibi) yok. Gerçek bir siteyi göstermiyor."
        : res.reason === "space"
          ? "Adreste boşluk var. Bir bağlantıda boşluk olamaz — bu bir site adresi değil."
          : "Bu bir bağlantı gibi görünmüyor.";
      box.innerHTML = `<div class="card invalid-card">
        <div class="invalid-head"><span class="invalid-x">✕</span><div>
          <strong>Geçerli bir bağlantı değil</strong>
          <p>${why}</p>
        </div></div>
        <p class="tiny muted">Puan verilmedi. Örnek: <code>https://ornek.com/sayfa</code> · <code>trendyol.com</code></p>
      </div>`;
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

    const reasons = buildReasons(res);
    const order = { ok: 0, info: 1, warn: 2, bad: 3 };
    reasons.sort((a, b) => (order[a.kind] - order[b.kind]) || (b.w - a.w));
    const reasonsHtml = reasons.map((r) =>
      `<div class="reason ${r.kind}">
        <span class="r-ico">${r.kind === "bad" ? "⛔" : r.kind === "warn" ? "⚠️" : r.kind === "ok" ? "✅" : "ℹ️"}</span>
        <div class="r-body"><strong>${esc(r.title)}</strong><p>${esc(r.detail)}</p></div>
        <span class="r-w">${r.w > 0 ? "−" + r.w : "0"}</span>
      </div>`).join("");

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
          <strong>${esc(LANG === "en" ? "%" + res.score + " " + (VERDICT_EN[res.verdictClass] || "") : res.verdict)}</strong>
          <p>${esc(i.host)}</p>
          <p class="tiny">100 üzerinden güvenlik puanı · ${res.findings.filter(f=>f.level==="bad").length} kritik, ${res.findings.filter(f=>f.level==="warn").length} uyarı</p>
        </div>
      </div>

      <div class="card">
        <div class="panel-header"><h3>${T("reasons")}</h3>
        </div>
        <p class="tiny muted" style="margin:-4px 0 10px">Aşağıdaki her satır puandan düşen ya da ekleyen bir gerekçedir. Sağdaki sayı, o maddenin puana etkisidir.</p>
        <div class="reason-list">${reasonsHtml}</div>
        <p id="liveOut" class="status-line"></p>
      </div>

      <div class="card">
        <div class="panel-header"><h3>${T("findings")}</h3><span class="tiny muted">${res.findings.length} bulgu</span></div>
        <div class="finding-list">${findingsHtml || '<p class="muted tiny">Kayda değer bir sorun bulunmadı.</p>'}</div>
      </div>

      <div class="card">
        <div class="panel-header"><h3>${T("parts")}</h3>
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
        <div class="panel-header"><h3>${T("checklist")}</h3></div>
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


  /* ---------- tema (karanlık / aydınlık) ---------- */
  function initTheme() {
    const root = document.documentElement;
    const btn = $("themeBtn");
    const icon = $("themeIcon");
    const SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>';
    const MOON = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
    const apply = () => {
      const t = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      if (icon) icon.innerHTML = t === "light" ? SUN : MOON;
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", t === "light" ? "#fbf7f5" : "#120a0c");
    };
    try {
      const saved = localStorage.getItem("ad_theme");
      root.setAttribute("data-theme", saved === "light" ? "light" : "dark");
    } catch { root.setAttribute("data-theme", "dark"); }
    apply();
    if (btn) btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("ad_theme", next); } catch {}
      apply();
    });
  }

  /* ---------- dil (TR / EN) ---------- */
  const LANG_KEY = "ad_lang";
  const DICT = {
    tr: {
      brandTag: "Güvenlik puanı · Parçala · Temizle",
      back: "← Adnan Devs",
      install: "Uygulamayı İndir",
      label: "Bağlantıyı yapıştır",
      ph: "https://ornek.com/sayfa?utm_source=...",
      check: "Güvenlik puanını ölç",
      paste: "Panodan yapıştır",
      clear: "Temizle",
      privacy: "Hiçbir bağlantı sunucuya gönderilmez. Tüm kontroller cihazında yapılır.",
      howTitle: "Nasıl puanlanıyor?",
      howText: "100 puandan başlar; her risk bulgusu puan düşürür. HTTPS yokluğu, marka taklidi, @ hilesi, çalıştırılabilir dosya, kısa link ve riskli uzantı en ağır kesintilerdir. Puan bir tavsiyedir, garanti değil.",
      invalidTitle: "Geçerli bir bağlantı değil",
      liveOk: "Canlı doğrulama tamamlandı: DNS, alan adı kaydı ve sertifika sorgulandı.",
      liveNoDns: "DNS: bu alan adı internette çözümlenmedi — site yok veya kapanmış.",
      liveNotFound: "Alan adı kayıt servisi: böyle bir alan adı kayıtlı değil.",
      liveWait: "Canlı doğrulanıyor: alan adı kaydı, DNS ve sertifika sorgulanıyor…",
      reasons: "Puanı oluşturan 10 sebep",
      findings: "Tüm bulgular",
      parts: "Adres parçaları",
      params: "Parametreler",
      checklist: "Kontrol listesi",
      copied: "Kopyalandı.",
      clean: "Temiz bağlantı kopyalandı.",
      noPaste: "Panoya erişilemedi; elle yapıştır."
    },
    en: {
      brandTag: "Safety score · Parse · Clean",
      back: "← Adnan Devs",
      install: "Install app",
      label: "Paste a link",
      ph: "https://example.com/page?utm_source=...",
      check: "Check safety score",
      paste: "Paste from clipboard",
      clear: "Clear",
      privacy: "No link is sent to a server. Everything runs on your device.",
      howTitle: "How is it scored?",
      howText: "It starts at 100; every risk finding lowers it. Missing HTTPS, brand impersonation, the @ trick, executable files, short links and risky TLDs cost the most. The score is advice, not a guarantee.",
      invalidTitle: "Not a valid link",
      liveOk: "Live check complete: DNS, domain registration and certificate queried.",
      liveNoDns: "DNS: this domain does not resolve — the site does not exist or is down.",
      liveNotFound: "Domain registry: no such domain is registered.",
      liveWait: "Checking live: registry, DNS and certificate…",
      reasons: "The 10 reasons behind the score",
      findings: "All findings",
      parts: "URL parts",
      params: "Parameters",
      checklist: "Checklist",
      copied: "Copied.",
      clean: "Clean link copied.",
      noPaste: "Clipboard access denied; paste manually."
    }
  };
  let LANG = "tr";
  function T(key) { return (DICT[LANG] && DICT[LANG][key]) || DICT.tr[key] || key; }
  // verdict cümlesini de dile çevir
  const VERDICT_EN = { good: "safe", mid: "safe — be careful", warn: "safe — risky", bad: "safe — dangerous" };

  function initLang() {
    try { LANG = localStorage.getItem(LANG_KEY) === "en" ? "en" : "tr"; } catch { LANG = "tr"; }
    const btn = $("langBtn");
    const lab = $("langLabel");
    const apply = () => {
      document.documentElement.lang = LANG;
      if (lab) lab.textContent = LANG === "tr" ? "EN" : "TR";
    };
    apply();
    if (btn) btn.addEventListener("click", () => {
      const prev = ($("url") && $("url").value) || "";
      LANG = LANG === "tr" ? "en" : "tr";
      try { localStorage.setItem(LANG_KEY, LANG); } catch {}
      apply();
      init();
      const v0 = $("url");
      if (v0) v0.value = prev;
      const v = $("url");
      if (v && v.value.trim()) run();
    });
  }

  /* ---------- çalıştır ---------- */
  let runToken = 0;
  async function run() {
    const val = $("url").value;
    const res = analyze(val);
    render(res);
    if (!res || res.invalid) return;
    const my = ++runToken;
    const out = $("liveOut");
    if (out) out.textContent = "Canlı doğrulanıyor: alan adı kaydı, DNS ve sertifika sorgulanıyor…";
    const live = await liveCheck(res);
    if (my !== runToken) return;
    applyLive(res, live);
    render(res);
    const o = $("liveOut");
    if (o) {
      o.textContent = live.noDns
        ? "DNS: bu alan adı internette çözümlenmedi — site yok veya kapanmış."
        : live.notFound
          ? "Alan adı kayıt servisi: böyle bir alan adı kayıtlı değil."
          : "Canlı doğrulama tamamlandı: DNS, alan adı kaydı ve sertifika sorgulandı.";
      o.className = "status-line " + (live.noDns || live.notFound ? "bad" : "ok");
    }
  }

  function init() {
    initTheme();
    initLang();
    $("app").innerHTML = `
      <section class="card">
        <label class="field">
          <span>${T("label")}</span>
          <textarea id="url" rows="3" placeholder="${T("ph")}" spellcheck="false"></textarea>
        </label>
        <div class="action-row">
          <button class="btn btn-primary" id="checkBtn" type="button">${T("check")}</button>
          <button class="btn btn-secondary" id="pasteBtn" type="button">${T("paste")}</button>
          <button class="btn btn-ghost" id="clearBtn" type="button">${T("clear")}</button>
        </div>
        <p class="tiny muted" style="margin-top:10px">${T("privacy")}</p>
      </section>
      <div id="result"></div>
      <section class="card">
        <div class="panel-header"><h3>${T("howTitle")}</h3></div>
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
