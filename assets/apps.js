/* ============================================================
   Uygulama kayıt defteri — Adnan Devs
   30 araca kadar genişlemeye hazır.
   status: "live"   ·   cat: doc|security|dev|image|calc|text
   ============================================================ */
window.AD_APPS = [
  /* ---------- GÜVENLİK / ANALİZ ---------- */
  {
    id: "link",
    cat: "security",
    status: "live",
    icon: "./apps/link/icon-192.png",
    featured: true,
    short: "LINK",
    url: "./apps/link/index.html",
    name: { tr: "Link Okuyucu", en: "Link Inspector" },
    desc: {
      tr: "Link sağlam mı, sahte mi? Güvenlik puanını ölç: oltalama, marka taklidi, @ hilesi, kısa link, riskli uzantı, takip parametreleri. Cihazında.",
      en: "Break a link apart and score it: brand spoofing, @ trick, shorteners, risky TLDs and tracking parameters. On your device."
    },
    tags: { tr: ["Güvenlik puanı", "Sahte link", "Oltalama"], en: ["Safety score", "Fake link", "Phishing"] }
  },
  /* ---------- BELGE & PDF ---------- */
  {
    id: "pdf",
    cat: "doc",
    status: "live",
    icon: "./apps/pdf/icon-192.png",
    short: "PDF",
    url: "./apps/pdf/index.html",
    name: { tr: "PDF Araçları", en: "PDF Tools" },
    desc: {
      tr: "PDF birleştir, sayfa aralığıyla ayır, döndür, filigran ekle, form doldur. Dosya sunucuya gitmez.",
      en: "Merge PDFs, split by page range, rotate, watermark, fill forms. Nothing is uploaded."
    },
    tags: { tr: ["Birleştir", "Ayır", "Filigran"], en: ["Merge", "Split", "Watermark"] }
  },
  {
    id: "gorsel",
    cat: "image",
    status: "live",
    icon: "./apps/gorsel/icon-192.png",
    short: "IMG",
    url: "./apps/gorsel/index.html",
    name: { tr: "Görsel Dönüştürücü", en: "Image Converter" },
    desc: {
      tr: "PNG, JPEG ve WebP arasında toplu dönüştür; kalite ve boyut ayarla, ZIP olarak indir.",
      en: "Batch convert between PNG, JPEG and WebP; set quality and size, download as ZIP."
    },
    tags: { tr: ["Toplu", "WebP", "ZIP"], en: ["Batch", "WebP", "ZIP"] }
  },

  /* ---------- GÜVENLİK ---------- */
  {
    id: "kasa",
    cat: "security",
    status: "live",
    icon: "./apps/kasa/icon-192.png",
    short: "SK",
    url: "./apps/kasa/index.html",
    name: { tr: "Sağlam Kasa", en: "Solid Vault" },
    desc: {
      tr: "AES-256-GCM şifreli şifre yöneticisi: güçlü parola üret, güvenlik denetimi yap, şifreli yedek al.",
      en: "AES-256-GCM password manager: generate strong passwords, run a security audit, keep encrypted backups."
    },
    tags: { tr: ["AES-256", "Şifreli", "Çevrimdışı"], en: ["AES-256", "Encrypted", "Offline"] }
  },
  {
    id: "parola",
    cat: "security",
    status: "live",
    icon: "./apps/parola/icon-192.png",
    short: "PW",
    url: "./apps/parola/index.html",
    name: { tr: "Parola Üretici", en: "Password Generator" },
    desc: {
      tr: "Kriptografik rastgelelikle güçlü parola ve cümle-parola üret; entropi ölçümü ve pano temizleme.",
      en: "Generate strong passwords and passphrases with cryptographic randomness, entropy scoring and clipboard clearing."
    },
    tags: { tr: ["Rastgele", "Cümle-parola", "Entropi"], en: ["Random", "Passphrase", "Entropy"] }
  },

  /* ---------- GELİŞTİRİCİ ---------- */
  {
    id: "qr",
    cat: "dev",
    status: "live",
    icon: "./apps/qr/icon-192.png",
    short: "QR",
    url: "./apps/qr/index.html",
    name: { tr: "QR Kod Stüdyosu", en: "QR Code Studio" },
    desc: {
      tr: "Link, metin, Wi-Fi, e-posta ve telefon için QR kod üret; PNG indir veya yazdır.",
      en: "Create QR codes for links, text, Wi-Fi, email and phone; download as PNG or print."
    },
    tags: { tr: ["Wi-Fi QR", "PNG", "Çevrimdışı"], en: ["Wi-Fi QR", "PNG", "Offline"] }
  },
  {
    id: "renk",
    cat: "dev",
    status: "live",
    icon: "./apps/renk/icon-192.png",
    short: "RGB",
    url: "./apps/renk/index.html",
    name: { tr: "Renk & Kontrast", en: "Colour & Contrast" },
    desc: {
      tr: "HEX, RGB, HSL dönüşümü; uyumlu palet üretimi ve WCAG kontrast denetimi.",
      en: "HEX, RGB and HSL conversion, harmonious palettes and WCAG contrast checking."
    },
    tags: { tr: ["Palet", "WCAG", "HEX"], en: ["Palette", "WCAG", "HEX"] }
  },

  /* ---------- METİN ---------- */
  {
    id: "metin",
    cat: "text",
    status: "live",
    icon: "./apps/metin/icon-192.png",
    short: "Aa",
    url: "./apps/metin/index.html",
    name: { tr: "Metin Araçları", en: "Text Tools" },
    desc: {
      tr: "Büyük/küçük harf, Türkçe karakter sadeleştirme, URL slug, JSON biçimlendirme, Base64 ve sayaç.",
      en: "Case conversion, Turkish character folding, URL slug, JSON formatting, Base64 and counters."
    },
    tags: { tr: ["Slug", "JSON", "Base64"], en: ["Slug", "JSON", "Base64"] }
  },

  /* ---------- HESAPLAMA ---------- */
  {
    id: "birim",
    cat: "calc",
    status: "live",
    icon: "./apps/birim/icon-192.png",
    short: "BR",
    url: "./apps/birim/index.html",
    name: { tr: "Birim & Kur Dönüştürücü", en: "Unit & Currency Converter" },
    desc: {
      tr: "Uzunluk, ağırlık, sıcaklık, alan, hacim, hız ve veri dönüşümü; 10 saniyede yenilenen canlı döviz kuru.",
      en: "Length, weight, temperature, area, volume, speed and data conversion plus live exchange rates refreshed every 10 seconds."
    },
    tags: { tr: ["9 kategori", "Canlı kur", "Yakıt"], en: ["9 categories", "Live rates", "Fuel"] }
  },
  {
    id: "zaman",
    cat: "calc",
    status: "live",
    icon: "./apps/zaman/icon-192.png",
    short: "30",
    url: "./apps/zaman/index.html",
    name: { tr: "Gün & Zaman", en: "Date & Time" },
    desc: {
      tr: "İki tarih arası gün farkı, yaş hesabı, resmî tatiller hariç iş günü sayısı ve canlı geri sayım.",
      en: "Day difference between dates, age calculation, business days excluding public holidays and a live countdown."
    },
    tags: { tr: ["Gün farkı", "İş günü", "Geri sayım"], en: ["Day diff", "Business days", "Countdown"] }
  },

  /* ---------- BELGE, GÜVENLİK, GELİŞTİRİCİ, GÖRSEL, HESAPLAMA, METİN ---------- */
  {
    id: "imza",
    cat: "doc",
    status: "live",
    icon: "./apps/imza/icon-192.png",
    short: "İM",
    url: "./apps/imza/index.html",
    name: { tr: "PDF İmza & Damga", en: "PDF Sign & Stamp" },
    desc: {
      tr: "PDF'e el yazısı imza çiz, tarih damgası bas ve sayfa numarası ekle.",
      en: "Draw a handwritten signature, stamp dates and add page numbers to PDFs."
    },
    tags: { tr: ["İmza", "Damga", "Numara"], en: ["Signature", "Stamp", "Numbers"] }
  },
  {
    id: "ocr",
    cat: "doc",
    status: "live",
    icon: "./apps/ocr/icon-192.png",
    short: "OCR",
    url: "./apps/ocr/index.html",
    name: { tr: "PDF Metin Çıkarma", en: "PDF Text Extraction" },
    desc: {
      tr: "Taranmış PDF ve fotoğraflardan metin çıkar, kopyala veya TXT olarak indir.",
      en: "Extract text from scanned PDFs and photos, copy it or download as TXT."
    },
    tags: { tr: ["OCR", "TXT", "Taranmış"], en: ["OCR", "TXT", "Scanned"] }
  },
  {
    id: "zip",
    cat: "doc",
    status: "live",
    icon: "./apps/zip/icon-192.png",
    short: "ZIP",
    url: "./apps/zip/index.html",
    name: { tr: "Arşiv Aç & Sıkıştır", en: "Archive & Unzip" },
    desc: {
      tr: "ZIP dosyalarını aç, seçtiğin dosyaları ZIP veya TAR olarak paketle.",
      en: "Open ZIP archives and pack selected files as ZIP or TAR."
    },
    tags: { tr: ["ZIP", "TAR", "Paket"], en: ["ZIP", "TAR", "Pack"] }
  },
  {
    id: "sozlesme",
    cat: "doc",
    status: "live",
    icon: "./apps/sozlesme/icon-192.png",
    short: "SZ",
    url: "./apps/sozlesme/index.html",
    name: { tr: "Sözleşme Şablonları", en: "Contract Templates" },
    desc: {
      tr: "Kira, hizmet ve gizlilik sözleşmesi şablonlarını doldur, PDF olarak indir.",
      en: "Fill in rent, service and NDA templates and download them as PDF."
    },
    tags: { tr: ["Kira", "Hizmet", "NDA"], en: ["Rent", "Service", "NDA"] }
  },
  {
    id: "2fa",
    cat: "security",
    status: "live",
    icon: "./apps/2fa/icon-192.png",
    short: "2FA",
    url: "./apps/2fa/index.html",
    name: { tr: "İki Adımlı Doğrulama", en: "Two-Factor Codes" },
    desc: {
      tr: "TOTP kodları üret; hesaplarını QR ile ekle, kodlar cihazında kalsın.",
      en: "Generate TOTP codes, add accounts by QR and keep every code on your device."
    },
    tags: { tr: ["TOTP", "QR", "Çevrimdışı"], en: ["TOTP", "QR", "Offline"] }
  },
  {
    id: "guvenlik",
    cat: "security",
    status: "live",
    icon: "./apps/guvenlik/icon-192.png",
    short: "GH",
    url: "./apps/guvenlik/index.html",
    name: { tr: "Parola Sağlık Taraması", en: "Password Health Scan" },
    desc: {
      tr: "Parolalarını cihazda tarayarak tekrar eden, zayıf ve eski olanları işaretle.",
      en: "Scan your passwords locally and flag reused, weak and stale ones."
    },
    tags: { tr: ["Denetim", "Tekrar", "Zayıf"], en: ["Audit", "Reuse", "Weak"] }
  },
  {
    id: "hash",
    cat: "security",
    status: "live",
    icon: "./apps/hash/icon-192.png",
    short: "#",
    url: "./apps/hash/index.html",
    name: { tr: "Hash & Şifreleme", en: "Hash & Encrypt" },
    desc: {
      tr: "SHA-256/512 ve MD5 özeti al; metni AES ile şifrele ve tekrar çöz.",
      en: "Compute SHA-256/512 and MD5 digests; encrypt and decrypt text with AES."
    },
    tags: { tr: ["SHA-256", "AES", "MD5"], en: ["SHA-256", "AES", "MD5"] }
  },
  {
    id: "jwt",
    cat: "dev",
    status: "live",
    icon: "./apps/jwt/icon-192.png",
    short: "JWT",
    url: "./apps/jwt/index.html",
    name: { tr: "JWT Çözümleyici", en: "JWT Decoder" },
    desc: {
      tr: "Token'ı çöz, header ve payload alanlarını süreleriyle birlikte oku.",
      en: "Decode tokens and read header and payload claims with their expiry."
    },
    tags: { tr: ["Token", "Payload", "Süre"], en: ["Token", "Payload", "Expiry"] }
  },
  {
    id: "regex",
    cat: "dev",
    status: "live",
    icon: "./apps/regex/icon-192.png",
    short: ".*",
    url: "./apps/regex/index.html",
    name: { tr: "Regex Test Aracı", en: "Regex Tester" },
    desc: {
      tr: "Düzenli ifadeyi canlı test et, eşleşmeleri vurgula ve açıklamasını gör.",
      en: "Test regular expressions live, highlight matches and see an explanation."
    },
    tags: { tr: ["Regex", "Eşleşme", "Canlı"], en: ["Regex", "Matches", "Live"] }
  },
  {
    id: "json",
    cat: "dev",
    status: "live",
    icon: "./apps/json/icon-192.png",
    short: "{}",
    url: "./apps/json/index.html",
    name: { tr: "JSON Biçimlendirici", en: "JSON Formatter" },
    desc: {
      tr: "JSON'u güzelleştir, küçült, doğrula ve YAML'a çevir.",
      en: "Beautify, minify, validate JSON and convert it to YAML."
    },
    tags: { tr: ["Beautify", "Doğrula", "YAML"], en: ["Beautify", "Validate", "YAML"] }
  },
  {
    id: "base64",
    cat: "dev",
    status: "live",
    icon: "./apps/base64/icon-192.png",
    short: "B64",
    url: "./apps/base64/index.html",
    name: { tr: "Base64 & URL Kodlayıcı", en: "Base64 & URL Encoder" },
    desc: {
      tr: "Metin ve dosyaları Base64'e çevir, URL kodla veya çöz.",
      en: "Convert text and files to Base64 and encode or decode URLs."
    },
    tags: { tr: ["Base64", "URL", "Dosya"], en: ["Base64", "URL", "File"] }
  },
  {
    id: "favicon",
    cat: "dev",
    status: "live",
    icon: "./apps/favicon/icon-192.png",
    short: "ICO",
    url: "./apps/favicon/index.html",
    name: { tr: "Favicon Üretici", en: "Favicon Generator" },
    desc: {
      tr: "Bir görselden 16–512 px favicon ve apple-touch-icon seti üret.",
      en: "Generate a 16–512 px favicon and apple-touch-icon set from one image."
    },
    tags: { tr: ["Favicon", "PNG", "Set"], en: ["Favicon", "PNG", "Set"] }
  },
  {
    id: "ekran",
    cat: "image",
    status: "live",
    icon: "./apps/ekran/icon-192.png",
    short: "SCR",
    url: "./apps/ekran/index.html",
    name: { tr: "Ekran Görüntüsü Aracı", en: "Screenshot Tool" },
    desc: {
      tr: "Ekran görüntüsünü kırp, oklarla işaretle, bulanıklaştır ve indir.",
      en: "Crop screenshots, annotate with arrows, blur sensitive parts and download."
    },
    tags: { tr: ["Kırp", "İşaretle", "Bulanıklaştır"], en: ["Crop", "Annotate", "Blur"] }
  },
  {
    id: "arkaplan",
    cat: "image",
    status: "live",
    icon: "./apps/arkaplan/icon-192.png",
    short: "BG",
    url: "./apps/arkaplan/index.html",
    name: { tr: "Arkaplan Silici", en: "Background Remover" },
    desc: {
      tr: "Ürün ve portre fotoğraflarının arkaplanını cihazında temizle.",
      en: "Remove backgrounds from product and portrait photos on your device."
    },
    tags: { tr: ["Portre", "Ürün", "PNG"], en: ["Portrait", "Product", "PNG"] }
  },
  {
    id: "kucult",
    cat: "image",
    status: "live",
    icon: "./apps/kucult/icon-192.png",
    short: "PX",
    url: "./apps/kucult/index.html",
    name: { tr: "Boyutlandırıcı", en: "Image Resizer" },
    desc: {
      tr: "Fotoğrafları tam piksel ölçüsüne getir; kırp, döndür, oranı kilitle.",
      en: "Resize photos to exact pixel dimensions; crop, rotate and lock the ratio."
    },
    tags: { tr: ["Piksel", "Kırp", "Oran"], en: ["Pixels", "Crop", "Ratio"] }
  },
  {
    id: "kredi",
    cat: "calc",
    status: "live",
    icon: "./apps/kredi/icon-192.png",
    short: "KR",
    url: "./apps/kredi/index.html",
    name: { tr: "Kredi & Faiz", en: "Loan & Interest" },
    desc: {
      tr: "Kredi taksiti, toplam faiz ve ödeme planını hesapla; BSMV ve KKDF dahil.",
      en: "Calculate instalments, total interest and a payment schedule including taxes."
    },
    tags: { tr: ["Taksit", "Faiz", "Plan"], en: ["Instalment", "Interest", "Schedule"] }
  },
  {
    id: "yuzde",
    cat: "calc",
    status: "live",
    icon: "./apps/yuzde/icon-192.png",
    short: "%",
    url: "./apps/yuzde/index.html",
    name: { tr: "Yüzde & İndirim", en: "Percent & Discount" },
    desc: {
      tr: "Yüzde artış/azalış, indirimli fiyat, KDV dahil/hariç ve bahşiş hesabı.",
      en: "Percentage change, discounted price, VAT included/excluded and tip calculation."
    },
    tags: { tr: ["İndirim", "KDV", "Bahşiş"], en: ["Discount", "VAT", "Tip"] }
  },
  {
    id: "bmi",
    cat: "calc",
    status: "live",
    icon: "./apps/bmi/icon-192.png",
    short: "BMI",
    url: "./apps/bmi/index.html",
    name: { tr: "Beden & Kalori", en: "Body & Calories" },
    desc: {
      tr: "VKİ, ideal kilo aralığı, bazal metabolizma ve günlük kalori ihtiyacı.",
      en: "BMI, ideal weight range, basal metabolic rate and daily calorie needs."
    },
    tags: { tr: ["VKİ", "Kalori", "BMR"], en: ["BMI", "Calories", "BMR"] }
  },
  {
    id: "vade",
    cat: "calc",
    status: "live",
    icon: "./apps/vade/icon-192.png",
    short: "VD",
    url: "./apps/vade/index.html",
    name: { tr: "Vade & Mevduat", en: "Deposit & Maturity" },
    desc: {
      tr: "Mevduat getirisini, stopaj kesintisini ve vade sonu tutarını hesapla.",
      en: "Calculate deposit returns, withholding tax and the maturity amount."
    },
    tags: { tr: ["Faiz", "Stopaj", "Vade"], en: ["Interest", "Tax", "Maturity"] }
  },
  {
    id: "karakter",
    cat: "text",
    status: "live",
    icon: "./apps/karakter/icon-192.png",
    short: "Aa",
    url: "./apps/karakter/index.html",
    name: { tr: "Karakter & Sembol", en: "Characters & Symbols" },
    desc: {
      tr: "Ok, para, matematik ve emoji sembollerini kopyala; HTML kodlarını gör.",
      en: "Copy arrows, currency, maths and emoji symbols and see their HTML codes."
    },
    tags: { tr: ["Emoji", "Sembol", "HTML"], en: ["Emoji", "Symbols", "HTML"] }
  },
  {
    id: "lorem",
    cat: "text",
    status: "live",
    icon: "./apps/lorem/icon-192.png",
    short: "Lr",
    url: "./apps/lorem/index.html",
    name: { tr: "Lorem & Metin Üretici", en: "Lorem & Text Generator" },
    desc: {
      tr: "Türkçe veya Latince dolgu metni, cümle ve paragraf sayısı seçerek üret.",
      en: "Generate Turkish or Latin placeholder text by sentence and paragraph count."
    },
    tags: { tr: ["Dolgu", "Paragraf", "Türkçe"], en: ["Placeholder", "Paragraph", "Turkish"] }
  },
  {
    id: "ceviri",
    cat: "text",
    status: "live",
    icon: "./apps/ceviri/icon-192.png",
    short: "TR",
    url: "./apps/ceviri/index.html",
    name: { tr: "Yazım & Düzeltme", en: "Spelling & Cleanup" },
    desc: {
      tr: "Fazla boşlukları, yinelenen satırları ve karışık harfleri tek tıkla temizle.",
      en: "Clean up extra spaces, duplicate lines and mixed-up characters in one click."
    },
    tags: { tr: ["Temizlik", "Boşluk", "Satır"], en: ["Cleanup", "Spaces", "Lines"] }
  }
];
