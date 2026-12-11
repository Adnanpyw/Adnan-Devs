/* ============================================================
   i18n — Türkçe / İngilizce
   Kullanım:  <span data-i18n="hero.title">…</span>
              <input data-i18n-ph="search.placeholder" />
              <meta data-i18n-content="meta.desc" />
   Dil: <html lang> + localStorage("ad_lang") + ?lang=xx
   ============================================================ */
(function () {
  "use strict";

  var KEY = "ad_lang";
  var SUPPORTED = ["tr", "en"];

  var DICT = {
    tr: {
      /* --- genel --- */
      "brand.tag": "Ücretsiz araçlar · Cihazında çalışır",
      "brand.name": "Adnan Devs",
      "nav.apps": "Uygulamalar",
      "nav.howto": "Nasıl çalışır",
      "nav.faq": "S.S.S.",
      "nav.contact": "İletişim",
      "nav.privacy": "Gizlilik",

      /* --- üst çubuk --- */
      "top.lang": "Dili değiştir",
      "top.theme": "Temayı değiştir",
      "top.theme.light": "Açık temaya geç",
      "top.theme.dark": "Koyu temaya geç",
      "top.login": "Oturum aç",
      "top.signup": "Kayıt ol",
      "top.menu": "Hesap menüsü",
      "top.profile": "Hesabım",
      "top.messages": "Mesajlarım",
      "top.logout": "Çıkış yap",

      /* --- hero --- */
      "hero.badge": "Tarayıcıda çalışır · Kurulum yok · Kayıt gerekmez",
      "hero.title1": "Günlük işlerin için",
      "hero.title2": "tek bir zarif merkez",
      "hero.lead": "PDF birleştir, şifrelerini kasada sakla, döviz çevir, QR üret, görsel sıkıştır. Tüm araçlar tarayıcında çalışır; dosyaların cihazından çıkmaz. Günlük araçlar için kayıt gerekmez.",
      "hero.cta.apps": "Araçları keşfet",
      "hero.cta.contact": "İletişim",
      "hero.cta.install": "Siteyi uygulama olarak kur",
      "hero.metric.apps": "yayında araç",
      "hero.metric.local": "cihazında çalışır",
      "hero.metric.signup": "kayıt gerekmez",
      "hero.metric.free": "tamamen ücretsiz",

      /* --- arama --- */
      "search.placeholder": "Araç ara… (pdf, kasa, kur, qr)",
      "search.kbd": "Ara",
      "search.empty.title": "Sonuç bulunamadı",
      "search.empty.body": "Farklı bir kelime dene ya da kategori seç.",
      "search.clear": "Aramayı temizle",

      /* --- uygulamalar --- */
      "apps.eyebrow": "Araç koleksiyonu",
      "apps.title": "Tüm araçlar",
      "apps.sub": "Hepsi cihazında çalışır, dosyaların hiçbir sunucuya gitmez. Kurmak için hesap açman gerekmez.",
      "apps.cat.all": "Tümü",
      "apps.cat.doc": "Belge & PDF",
      "apps.cat.security": "Güvenlik",
      "apps.cat.dev": "Geliştirici",
      "apps.cat.image": "Görsel",
      "apps.cat.calc": "Hesaplama",
      "apps.cat.text": "Metin",
      "apps.featured": "Öne çıkan",
      "apps.status.live": "Yayında",
      "apps.status.soon": "Yakında",
      "apps.open": "Aç",
      "apps.install": "Kur",
      "apps.soon": "Yakında",
      "apps.count": "araç",

      /* --- özellikler --- */
      "feat.eyebrow": "Neden Adnan Devs",
      "feat.title": "Basit görünür, ciddiye alır",
      "feat.local.t": "Cihazında çalışır",
      "feat.local.d": "Dosyaların ve şifrelerin sunucuya yüklenmez. Tüm işlem tarayıcının içinde tamamlanır.",
      "feat.fast.t": "Anında açılır",
      "feat.fast.d": "Kurulum, güncelleme ve bekleme yok. Sayfayı aç, aracı kullan, kapat.",
      "feat.offline.t": "İnternetsiz çalışır",
      "feat.offline.d": "Uygulama olarak kurduğunda bağlantı olmadan da kullanabilirsin.",
      "feat.free.t": "Ücretsiz ve açık",
      "feat.free.d": "Günlük araçlar için kayıt gerekmez, kredi kartı istenmez, süre sınırı yok.",

      /* --- nasıl çalışır --- */
      "how.eyebrow": "Kurulum",
      "how.title": "Üç adımda cihazına kur",
      "how.s1.t": "Aracı aç",
      "how.s1.d": "Karttaki Aç düğmesiyle aracı tarayıcında başlat.",
      "how.s2.t": "Kur düğmesine bas",
      "how.s2.d": "Tarayıcı kurulum istemini gösterirse onayla; göstermezse adres çubuğundaki ⊕ simgesini kullan.",
      "how.s3.t": "Ana ekrana ekle",
      "how.s3.d": "Android'de menüden Ana ekrana ekle, iOS'ta Safari'de Paylaş → Ana Ekrana Ekle.",

      /* --- SSS --- */
      "faq.eyebrow": "Sık sorulan sorular",
      "faq.title": "Merak edilenler",
      "faq.q1": "Dosyalarım bir sunucuya yükleniyor mu?",
      "faq.a1": "Hayır. PDF işlemleri, şifreleme ve hesaplamalar tarayıcının içinde yapılır. Dosya yükleme diye bir adım yok.",
      "faq.q2": "Kayıt olmadan araçları kullanabilir miyim?",
      "faq.a2": "Evet. Günlük araçların tamamı kayıt olmadan, ücretsiz kullanılır. Kayıt yalnızca bana mesaj göndermek istersen gerekir.",
      "faq.q3": "Neden iletişim için kayıt istiyorsunuz?",
      "faq.a3": "Gelen mesajları takip edebilmek ve cevabı doğru kişiye ulaştırmak için. Kayıt sadece bir kullanıcı adı ve paroladan oluşur; e-posta doğrulaması istemez.",
      "faq.q4": "Kasa şifremi unutursam ne olur?",
      "faq.a4": "Ana parola sıfırlanamaz: kasa yalnızca o parolayla açılır. Bu yüzden düzenli olarak şifreli yedek indirmen önerilir.",
      "faq.q5": "Döviz kurları güncel mi?",
      "faq.a5": "Kurlar piyasa kaynağından alınır ve 10 saniyede bir yenilenir. İşlem yapmadan önce bankanın kuru geçerlidir.",
      "faq.q6": "Adnan Devs nedir?",
      "faq.a6": "Tarayıcıda çalışan ücretsiz günlük araçlar koleksiyonu: şifre yöneticisi, PDF araçları, birim ve döviz dönüştürücü, QR kod üretici, parola üretici, görsel dönüştürücü, metin araçları, renk aracı ve zaman hesaplayıcı. Hepsi tek sitede; üyelik, e-posta veya kurulum gerekmez.",
      "faq.q7": "Ücretli sürüm var mı, neden ücretsiz?",
      "faq.a7": "Tüm araçlar ücretsizdir. Site, sayfalarda gösterilen reklamlar sayesinde ayakta kalıyor; reklamlar içeriği engellemez ve takip eden bir hesap açman gerekmez.",
      "faq.q8": "Verilerim nerede saklanıyor?",
      "faq.a8": "Kasa kayıtları, ayarlar ve dönüştürücü tercihleri tarayıcının yerel depolamasında tutulur. Bu veriler yalnızca senin cihazında kalır; tarayıcı verilerini temizlersen silinir, bu yüzden kasadan düzenli şifreli yedek alman önerilir.",
      "faq.q9": "Hangi tarayıcılarda çalışır?",
      "faq.a9": "Chrome, Edge, Firefox, Safari ve Samsung Internet'in güncel sürümlerinde çalışır. Kurulum özelliği (PWA) Chrome, Edge ve Android tarayıcılarında desteklenir; iOS'ta Safari'de Paylaş → Ana Ekrana Ekle ile aynı sonucu alırsın.",
      "faq.q10": "Bir hata bulursam ne yapmalıyım?",
      "faq.a10": "İletişim formundan mesaj gönder. Hangi araç, hangi tarayıcı ve ne olduğunu yazarsan düzeltmesi hızlı olur.",

      /* --- iletişim --- */
      "contact.title": "İletişim",
      "contact.sub": "Soru, öneri ve hata bildirimleri için yaz. Mesajları takip edebilmek için kayıt gerekiyor.",
      "users.menu": "Kayıtlı kişiler",
      "users.title": "Kayıtlı kişiler",
      "users.sub": "Bu cihazda kayıt olan kişiler. Toplam: ",
      "users.col.user": "Kullanıcı",
      "users.col.email": "E-posta",
      "users.col.date": "Kayıt tarihi",
      "users.empty": "Henüz kayıt olan kimse yok.",
      "users.copy": "Listeyi kopyala",
      "users.copied": "Liste kopyalandı.",
      "install.gate": "Siteyi uygulama olarak indirmek için önce kayıt ol.",
      "install.ok": "Hesabın hazır. Kurulum penceresi açılıyor…",
      "contact.gate.title": "Mesaj göndermek için kayıt ol",
      "contact.gate.body": "Araçları kayıt olmadan kullanmaya devam edebilirsin. Yalnızca bana mesaj göndermek için kısa bir hesap açman gerekiyor — sadece kullanıcı adı ve parola.",
      "contact.gate.cta": "Kayıt ol ve yaz",
      "contact.gate.login": "Zaten hesabım var",
      "contact.subject": "Konu",
      "contact.subject.ph": "Kısa bir başlık",
      "contact.message": "Mesaj",
      "contact.message.ph": "Ne olduğunu, hangi aracı ve hangi tarayıcıyı kullandığını yaz…",
      "contact.send": "Mesajı gönder",
      "contact.sent": "Mesajın alındı. Teşekkürler!",
      "contact.err.empty": "Konu ve mesaj alanlarını doldur.",
      "contact.err.short": "Mesaj en az 10 karakter olmalı.",
      "contact.mine": "Gönderdiğim mesajlar",
      "contact.none": "Henüz mesaj göndermedin.",
      "contact.reply": "Yanıt",
      "contact.pending": "Beklemede",
      "contact.copy": "Adresi kopyala",
      "contact.copied": "E-posta adresi kopyalandı",
      "contact.mail": "veya doğrudan e-posta yaz",

      /* --- auth --- */
      "auth.signup.title": "Hesap oluştur",
      "auth.signup.sub": "Araçlar için gerekmez — yalnızca mesaj göndermek istersen.",
      "auth.login.title": "Tekrar hoş geldin",
      "auth.login.sub": "Hesabına giriş yap ve kaldığın yerden devam et.",
      "auth.user": "Kullanıcı adı",
      "auth.user.ph": "en az 3 karakter",
      "auth.email": "E-posta",
      "auth.email.ph": "ornek@eposta.com",
      "auth.email.optional": "isteğe bağlı",
      "auth.password": "Parola",
      "auth.password.ph": "en az 8 karakter",
      "auth.password2": "Parola (tekrar)",
      "auth.terms": "Kullanım koşullarını ve gizlilik politikasını okudum, kabul ediyorum.",
      "auth.submit.signup": "Hesap oluştur",
      "auth.submit.login": "Giriş yap",
      "auth.have": "Hesabın var mı?",
      "auth.have.cta": "Giriş yap",
      "auth.no": "Hesabın yok mu?",
      "auth.no.cta": "Kayıt ol",
      "auth.forgot": "Parolamı unuttum",
      "auth.err.user": "Kullanıcı adı en az 3 karakter olmalı.",
      "auth.err.usertaken": "Bu kullanıcı adı alınmış.",
      "auth.err.email": "Geçerli bir e-posta gir.",
      "auth.err.pw": "Parola en az 8 karakter olmalı.",
      "auth.err.pwmatch": "Parolalar eşleşmiyor.",
      "auth.err.terms": "Devam etmek için koşulları kabul et.",
      "auth.err.credentials": "Kullanıcı adı veya parola hatalı.",
      "auth.ok.signup": "Hesabın oluşturuldu. Hoş geldin!",
      "auth.ok.login": "Giriş yapıldı.",
      "auth.ok.logout": "Çıkış yapıldı.",
      "auth.note": "Hesabın bu cihazda saklanır; parolan geri döndürülemez şekilde özetlenir (PBKDF2).",
      "auth.welcome": "Hoş geldin",

      /* --- alt bilgi --- */
      "foot.desc": "Cihazında çalışan, ücretsiz günlük araçlar. Dosyaların ve şifrelerin sunucuya gitmez.",
      "foot.apps": "Uygulamalar",
      "foot.site": "Site",
      "foot.legal": "Yasal",
      "foot.rights": "Tüm hakları saklıdır.",
      "foot.ads": "Reklamlarla desteklenir · Ücretsiz",
      "foot.made": "Türkiye'de yapıldı",
      "foot.privacy": "Gizlilik",
      "foot.terms": "Koşullar",
      "foot.contact": "İletişim",
      "foot.allapps": "Tüm araçlar",
      "foot.source": "Kaynak kodu",

      /* --- toast --- */
      "toast.lang.tr": "Dil Türkçe olarak ayarlandı",
      "toast.lang.en": "Dil İngilizce olarak ayarlandı",
      "toast.theme": "Tema değiştirildi",
      "toast.palette": "Renk paleti değiştirildi",
      "toast.install.ios": "Safari'de Paylaş → Ana Ekrana Ekle ile kurabilirsin.",
      "toast.install.manual": "Tarayıcı menüsünden \"Uygulamayı yükle\" seçeneğini kullan."
    },

    en: {
      "brand.tag": "Free tools · Runs on your device",
      "brand.name": "Adnan Devs",
      "nav.apps": "Tools",
      "nav.howto": "How it works",
      "nav.faq": "FAQ",
      "nav.contact": "Contact",
      "nav.privacy": "Privacy",

      "top.lang": "Change language",
      "top.theme": "Change theme",
      "top.theme.light": "Switch to light theme",
      "top.theme.dark": "Switch to dark theme",
      "top.login": "Sign in",
      "top.signup": "Sign up",
      "top.menu": "Account menu",
      "top.profile": "My account",
      "top.messages": "My messages",
      "top.logout": "Sign out",

      "hero.badge": "Runs in your browser · No install · No sign-up",
      "hero.title1": "One elegant home",
      "hero.title2": "for your everyday tools",
      "hero.lead": "Merge PDFs, store passwords in an encrypted vault, convert currencies, generate QR codes, compress images. Every tool runs in your browser; your files never leave your device. No sign-up needed for everyday tools.",
      "hero.cta.apps": "Explore tools",
      "hero.cta.contact": "Contact",
      "hero.cta.install": "Install this site as an app",
      "hero.metric.apps": "tools live",
      "hero.metric.local": "runs on your device",
      "hero.metric.signup": "no sign-up needed",
      "hero.metric.free": "completely free",

      "search.placeholder": "Search tools… (pdf, vault, rate, qr)",
      "search.kbd": "Search",
      "search.empty.title": "No results",
      "search.empty.body": "Try a different word or pick a category.",
      "search.clear": "Clear search",

      "apps.eyebrow": "Tool collection",
      "apps.title": "All tools",
      "apps.sub": "Everything runs on your device and nothing is uploaded. Installing never requires an account.",
      "apps.cat.all": "All",
      "apps.cat.doc": "Documents & PDF",
      "apps.cat.security": "Security",
      "apps.cat.dev": "Developer",
      "apps.cat.image": "Images",
      "apps.cat.calc": "Calculators",
      "apps.cat.text": "Text",
      "apps.featured": "Featured",
      "apps.status.live": "Live",
      "apps.status.soon": "Soon",
      "apps.open": "Open",
      "apps.install": "Install",
      "apps.soon": "Coming soon",
      "apps.count": "tools",

      "feat.eyebrow": "Why Adnan Devs",
      "feat.title": "Simple on the surface, serious underneath",
      "feat.local.t": "Runs on your device",
      "feat.local.d": "Your files and passwords are never uploaded. Everything is processed inside your browser.",
      "feat.fast.t": "Opens instantly",
      "feat.fast.d": "No setup, no updates, no waiting. Open the page, use the tool, close it.",
      "feat.offline.t": "Works offline",
      "feat.offline.d": "Install it as an app and keep using it without a connection.",
      "feat.free.t": "Free and open",
      "feat.free.d": "No account, no credit card, no time limit for everyday tools.",

      "how.eyebrow": "Install",
      "how.title": "Three steps to your device",
      "how.s1.t": "Open the tool",
      "how.s1.d": "Start it in your browser with the Open button on its card.",
      "how.s2.t": "Press Install",
      "how.s2.d": "Accept the browser prompt, or use the ⊕ icon in the address bar.",
      "how.s3.t": "Add to home screen",
      "how.s3.d": "On Android use Add to Home screen; on iOS, Share → Add to Home Screen in Safari.",

      "faq.eyebrow": "Frequently asked",
      "faq.title": "Common questions",
      "faq.q1": "Are my files uploaded to a server?",
      "faq.a1": "No. PDF processing, encryption and calculations all happen inside your browser. There is no upload step.",
      "faq.q2": "Can I use the tools without an account?",
      "faq.a2": "Yes. Every everyday tool is free and needs no sign-up. An account is only required to message me.",
      "faq.q3": "Why is an account required for contact?",
      "faq.a3": "So I can keep track of incoming messages and reply to the right person. The account is just a username and password — no email verification.",
      "faq.q4": "What if I forget my vault password?",
      "faq.a4": "The master password cannot be reset: the vault only opens with it. That is why you should download an encrypted backup regularly.",
      "faq.q5": "Are the exchange rates current?",
      "faq.a5": "Rates come from a market source and refresh every 10 seconds. Your bank's rate applies when you actually transact.",
      "faq.q6": "What is Adnan Devs?",
      "faq.a6": "A collection of free everyday tools that run in the browser: password manager, PDF tools, unit and currency converter, QR generator, password generator, image converter, text tools, colour tool and date calculator. All in one site, no membership or email needed.",
      "faq.q7": "Is there a paid version? Why is it free?",
      "faq.a7": "All tools are free. The site is supported by the ads shown on its pages; ads never block content and you never need a tracking account.",
      "faq.q8": "Where is my data stored?",
      "faq.a8": "Vault entries, settings and converter preferences live in your browser's local storage. They stay on your device; clearing browser data removes them, so keep encrypted vault backups.",
      "faq.q9": "Which browsers are supported?",
      "faq.a9": "Current versions of Chrome, Edge, Firefox, Safari and Samsung Internet. Installation (PWA) works in Chrome, Edge and Android browsers; on iOS use Share → Add to Home Screen in Safari.",
      "faq.q10": "What should I do if I find a bug?",
      "faq.a10": "Send me a message through the contact form. Tell me which tool, which browser and what happened — that makes the fix quick.",

      "contact.title": "Contact",
      "contact.sub": "Questions, suggestions and bug reports. An account is required so I can keep track of messages.",
      "users.menu": "Registered users",
      "users.title": "Registered users",
      "users.sub": "People who signed up on this device. Total: ",
      "users.col.user": "User",
      "users.col.email": "Email",
      "users.col.date": "Signed up",
      "users.empty": "Nobody has signed up yet.",
      "users.copy": "Copy list",
      "users.copied": "List copied.",
      "install.gate": "Sign up first to install the site as an app.",
      "install.ok": "Your account is ready. Opening the install window…",
      "contact.gate.title": "Create an account to send a message",
      "contact.gate.body": "You can keep using every tool without an account. Only messaging me needs a short account — just a username and password.",
      "contact.gate.cta": "Sign up and write",
      "contact.gate.login": "I already have an account",
      "contact.subject": "Subject",
      "contact.subject.ph": "A short title",
      "contact.message": "Message",
      "contact.message.ph": "What happened, which tool and which browser you used…",
      "contact.send": "Send message",
      "contact.sent": "Message received. Thank you!",
      "contact.err.empty": "Fill in the subject and message.",
      "contact.err.short": "The message needs at least 10 characters.",
      "contact.mine": "My messages",
      "contact.none": "You have not sent any messages yet.",
      "contact.reply": "Reply",
      "contact.pending": "Pending",
      "contact.copy": "Copy address",
      "contact.copied": "Email address copied",
      "contact.mail": "or email directly",

      "auth.signup.title": "Create an account",
      "auth.signup.sub": "Not needed for the tools — only if you want to send a message.",
      "auth.login.title": "Welcome back",
      "auth.login.sub": "Sign in and pick up where you left off.",
      "auth.user": "Username",
      "auth.user.ph": "at least 3 characters",
      "auth.email": "Email",
      "auth.email.ph": "you@example.com",
      "auth.email.optional": "optional",
      "auth.password": "Password",
      "auth.password.ph": "at least 8 characters",
      "auth.password2": "Password (again)",
      "auth.terms": "I have read and accept the terms of use and privacy policy.",
      "auth.submit.signup": "Create account",
      "auth.submit.login": "Sign in",
      "auth.have": "Already have an account?",
      "auth.have.cta": "Sign in",
      "auth.no": "No account yet?",
      "auth.no.cta": "Sign up",
      "auth.forgot": "I forgot my password",
      "auth.err.user": "Username must be at least 3 characters.",
      "auth.err.usertaken": "That username is taken.",
      "auth.err.email": "Enter a valid email.",
      "auth.err.pw": "Password must be at least 8 characters.",
      "auth.err.pwmatch": "Passwords do not match.",
      "auth.err.terms": "Accept the terms to continue.",
      "auth.err.credentials": "Wrong username or password.",
      "auth.ok.signup": "Account created. Welcome!",
      "auth.ok.login": "Signed in.",
      "auth.ok.logout": "Signed out.",
      "auth.note": "Your account is stored on this device; the password is hashed with PBKDF2 and cannot be recovered.",
      "auth.welcome": "Welcome",

      "foot.desc": "Free everyday tools that run on your device. Your files and passwords never leave it.",
      "foot.apps": "Tools",
      "foot.site": "Site",
      "foot.legal": "Legal",
      "foot.rights": "All rights reserved.",
      "foot.ads": "Supported by ads · Free",
      "foot.made": "Made in Türkiye",
      "foot.privacy": "Privacy",
      "foot.terms": "Terms",
      "foot.contact": "Contact",
      "foot.allapps": "All tools",
      "foot.source": "Source code",

      "toast.lang.tr": "Language set to Turkish",
      "toast.lang.en": "Language set to English",
      "toast.theme": "Theme changed",
      "toast.palette": "Colour palette changed",
      "toast.install.ios": "In Safari use Share → Add to Home Screen.",
      "toast.install.manual": "Use \"Install app\" from your browser menu."
    }
  };

  function detect() {
    var fromUrl = new URLSearchParams(location.search).get("lang");
    if (fromUrl && SUPPORTED.indexOf(fromUrl) > -1) return fromUrl;
    try {
      var saved = localStorage.getItem(KEY);
      if (saved && SUPPORTED.indexOf(saved) > -1) return saved;
    } catch (e) {}
    var nav = (navigator.language || "tr").slice(0, 2).toLowerCase();
    return nav === "tr" ? "tr" : "en";
  }

  var lang = detect();

  function t(key, fallback) {
    var d = DICT[lang] || DICT.tr;
    if (d[key] != null) return d[key];
    if (DICT.tr[key] != null) return DICT.tr[key];
    return fallback != null ? fallback : key;
  }

  function apply(root) {
    root = root || document;

    root.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var inline = el.getAttribute("data-" + lang);
      var val = inline != null ? inline : t(key, null);
      if (val == null) return;
      var attr = el.getAttribute("data-i18n-attr");
      if (attr) el.setAttribute(attr, val);
      else el.textContent = val;
    });

    root.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph"), ""));
    });

    root.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      var v = t(el.getAttribute("data-i18n-title"), "");
      el.setAttribute("title", v);
      el.setAttribute("aria-label", v);
    });

    root.querySelectorAll("[data-i18n-content]").forEach(function (el) {
      el.setAttribute("content", t(el.getAttribute("data-i18n-content"), ""));
    });

    document.documentElement.lang = lang;
    document.documentElement.dir = "ltr";
  }

  function set(next, opts) {
    if (SUPPORTED.indexOf(next) < 0 || next === lang) return;
    lang = next;
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    apply();
    document.dispatchEvent(new CustomEvent("ad:lang", { detail: { lang: lang } }));
    if (opts && opts.silent !== true && window.ADToast) {
      window.ADToast.info(t("toast.lang." + lang));
    }
  }

  function toggle() { set(lang === "tr" ? "en" : "tr"); }

  window.ADI18n = {
    t: t,
    get lang() { return lang; },
    set: set,
    toggle: toggle,
    apply: apply,
    SUPPORTED: SUPPORTED
  };

  // İlk uygulama: DOM hazır olduğunda
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { apply(); });
  } else {
    apply();
  }
})();
