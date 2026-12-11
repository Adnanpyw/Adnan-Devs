/* ============================================================
   Araç iskeleti üreteci — her araç için index.html, sw.js,
   manifest.webmanifest ve simgeleri hazırlar.
   Kullanım: node _ortak/gen.cjs
   ============================================================ */
const fs = require("fs");
const path = require("path");

const APPS_DIR = path.resolve(__dirname, "..");
const ICON_SRC = path.join(APPS_DIR, "qr");

const APPS = {
  imza: { title: "PDF İmza & Damga", tag: "İmza çiz · Damga bas · İndir", desc: "PDF'e el yazısı imza çiz, tarih damgası bas ve indir. Dosya sunucuya gitmez." },
  ocr: { title: "PDF Metin Çıkarma", tag: "PDF'ten metin al · Kopyala", desc: "PDF sayfalarındaki metni çıkar, kopyala veya indir. Tamamen cihazında çalışır." },
  zip: { title: "Arşiv Aç & Sıkıştır", tag: "Aç · Sıkıştır · İndir", desc: "ZIP dosyalarını aç, seçtiğin dosyaları ZIP olarak indir. Dosyalar cihazından çıkmaz." },
  sozlesme: { title: "Sözleşme Şablonları", tag: "Doldur · PDF indir", desc: "Kira, hizmet ve gizlilik sözleşmesi şablonlarını doldur, yazdır veya PDF al." },
  "2fa": { title: "İki Adımlı Doğrulama", tag: "TOTP · QR ile ekle", desc: "TOTP kodları üret; hesaplarını QR ile ekle, kodlar cihazında kalsın." },
  guvenlik: { title: "Parola Sağlık Taraması", tag: "Zayıf · Tekrar eden · Eski", desc: "Parolalarını cihazda tarayarak tekrar eden, zayıf ve eski olanları bul." },
  hash: { title: "Hash & Şifreleme", tag: "SHA · MD5 · AES", desc: "SHA-256/512 ve MD5 özeti al; metni AES-256 ile şifrele ve geri çöz." },
  jwt: { title: "JWT Çözümleyici", tag: "Header · Payload · Süre", desc: "Token'ı çöz, header ve payload alanlarını süreleriyle birlikte incele." },
  regex: { title: "Regex Test Aracı", tag: "Canlı test · Vurgula", desc: "Düzenli ifadeyi canlı test et, eşleşmeleri vurgula ve açıklamasını al." },
  json: { title: "JSON Biçimlendirici", tag: "Güzelleştir · Doğrula", desc: "JSON'u güzelleştir, küçült, doğrula ve alan ağacını incele." },
  base64: { title: "Base64 & URL Kodlayıcı", tag: "Kodla · Çöz", desc: "Metin ve dosyaları Base64'e çevir, URL kodla veya çöz." },
  favicon: { title: "Favicon Üretici", tag: "16–512 px · ZIP", desc: "Bir görselden 16–512 px favicon ve apple-touch-icon seti üret, ZIP indir." },
  ekran: { title: "Ekran Görüntüsü Aracı", tag: "Kırp · İşaretle · İndir", desc: "Ekran görüntüsünü kırp, oklarla işaretle, bulanıklaştır ve indir." },
  arkaplan: { title: "Arkaplan Silici", tag: "Cihazda · Şeffaf PNG", desc: "Ürün ve portre fotoğraflarının arkaplanını cihazında temizle, şeffaf PNG al." },
  kucult: { title: "Boyutlandırıcı", tag: "Kırp · Döndür · Yeniden boyutla", desc: "Fotoğrafları tam piksel ölçüsüne getir; kırp, döndür, oranla ve indir." },
  kredi: { title: "Kredi & Faiz", tag: "Taksit · Faiz · Plan", desc: "Kredi taksiti, toplam faiz ve ödeme planını hesapla; BSMV dahil." },
  yuzde: { title: "Yüzde & İndirim", tag: "Artış · İndirim · KDV", desc: "Yüzde artış/azalış, indirimli fiyat, KDV dahil/hariç hesapla." },
  bmi: { title: "Beden & Kalori", tag: "VKİ · BMH · Kalori", desc: "VKİ, ideal kilo aralığı, bazal metabolizma ve günlük kalori ihtiyacı." },
  vade: { title: "Vade & Mevduat", tag: "Getiri · Stopaj · Net", desc: "Mevduat getirisini, stopaj kesintisini ve vade sonu tutarı hesapla." },
  karakter: { title: "Karakter & Sembol", tag: "Ok · Para · Emoji", desc: "Ok, para, matematik ve emoji sembollerini kopyala; HTML kodlarını gör." },
  lorem: { title: "Lorem & Metin Üretici", tag: "Türkçe · Latince · Paragraf", desc: "Türkçe veya Latince dolgu metni, cümle ve paragraf sayısı seçerek üret." },
  ceviri: { title: "Yazım & Düzeltme", tag: "Boşluk · Tekrar · Harf", desc: "Fazla boşlukları, yinelenen satırları ve karışık harfleri tek tıkla düzelt." },
};

const ICONS = ["icon-192.png", "icon-512.png", "icon-192-maskable.png", "icon-512-maskable.png", "apple-touch-icon.png", "icon.svg"];

let made = 0, skipped = 0;

for (const [id, meta] of Object.entries(APPS)) {
  const dir = path.join(APPS_DIR, id);
  fs.mkdirSync(dir, { recursive: true });

  // simgeleri kopyala (yoksa)
  for (const f of ICONS) {
    const src = path.join(ICON_SRC, f);
    const dst = path.join(dir, f);
    if (fs.existsSync(src) && !fs.existsSync(dst)) fs.copyFileSync(src, dst);
  }

  // manifest
  const manifestPath = path.join(dir, "manifest.webmanifest");
  if (!fs.existsSync(manifestPath)) {
    fs.writeFileSync(manifestPath, JSON.stringify({
      name: meta.title + " — Adnan Devs",
      short_name: meta.title.split(" ")[0],
      description: meta.desc,
      start_url: "./index.html",
      scope: "./",
      display: "standalone",
      background_color: "#fbfaf9",
      theme_color: "#d92b1f",
      lang: "tr",
      icons: [
        { src: "icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "icon-512.png", sizes: "512x512", type: "image/png" },
        { src: "icon-192-maskable.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
        { src: "icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    }, null, 2), "utf8");
  }

  // sw.js
  const swPath = path.join(dir, "sw.js");
  if (!fs.existsSync(swPath)) {
    fs.writeFileSync(swPath, `/*! Adnan Devs · çevrimdışı önbellek · ${id} */
'use strict';
const C = 'adnan-${id}-v1';
const F = ['./', './index.html', './app.js', './styles.css', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(C).then((c) => Promise.allSettled(F.map((u) => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req).then((r) => {
    if (r && r.ok) { const c2 = r.clone(); caches.open(C).then((c) => c.put(req, c2)).catch(() => {}); }
    return r;
  }).catch(() => caches.match(req).then((h) => h || caches.match('./index.html'))));
});
`, "utf8");
  }

  // index.html — sadece yoksa (app.js içeriği korunur)
  const htmlPath = path.join(dir, "index.html");
  if (!fs.existsSync(htmlPath)) {
    fs.writeFileSync(htmlPath, page(id, meta), "utf8");
    made++;
  } else skipped++;
}

function page(id, meta) {
  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="theme-color" content="#d92b1f" />
  <meta name="description" content="${meta.desc}" />
  <title>${meta.title} | Adnan Devs</title>
  <meta name="google-adsense-account" content="ca-pub-3056943716356730" />
  <link rel="manifest" href="manifest.webmanifest" />
  <link rel="apple-touch-icon" href="apple-touch-icon.png" />
  <link rel="icon" type="image/png" sizes="192x192" href="icon-192.png" />
  <link rel="icon" type="image/svg+xml" href="icon.svg" />
  <link rel="stylesheet" href="../qr/styles.css" />
</head>
<body>
  <div class="app-shell">
    <header class="topbar">
      <div class="brand">
        <img src="icon-192.png" alt="${meta.title} simgesi" class="brand-icon" />
        <div>
          <span class="brand-name">${meta.title}</span>
          <span class="brand-tag">${meta.tag}</span>
        </div>
      </div>
      <div class="topbar-actions">
        <button class="btn btn-primary" id="installAppBtn" type="button" hidden>Uygulamayı İndir</button>
        <a class="btn btn-ghost" href="../../index.html">← Adnan Devs</a>
      </div>
    </header>
    <main id="app"></main>
  </div>
  <div id="toast" class="toast hidden"></div>
  <script src="../_ortak/ad.js"></script>
  <script src="app.js"></script>
  <script>AD.initInstall();</script>
</body>
</html>
`;
}

console.log(`İskelet: ${made} yeni sayfa, ${skipped} mevcut korundu`);
