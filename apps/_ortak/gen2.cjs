/* Yeni araç iskeleti üreteci (v2) — index.html + manifest + sw.js + ad.js kopyası */
const fs = require("fs");
const path = require("path");

const APPS_DIR = path.resolve(__dirname, "..");
const AD_SRC = path.join(APPS_DIR, "qr", "ad.js");

const APPS = {
  link: {
    title: "Link Okuyucu",
    tag: "Güvenlik puanı · Parçala · Temizle",
    desc: "Bir bağlantıyı parçala, güvenlik puanını ölç, riskleri gör, takip parametrelerini temizle. Hepsi cihazında."
  }
};

const ICONS = ["icon-192.png", "icon-512.png", "icon-192-maskable.png", "icon-512-maskable.png", "apple-touch-icon.png", "icon.svg"];

function page(meta) {
  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="theme-color" content="#1b0d10" />
  <meta name="description" content="${meta.desc}" />
  <title>${meta.title} | Adnan Devs</title>
  <meta name="google-adsense-account" content="ca-pub-3056943716356730" />
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3056943716356730" crossorigin="anonymous"></script>
  <link rel="manifest" href="manifest.webmanifest" />
  <link rel="apple-touch-icon" href="apple-touch-icon.png" />
  <link rel="icon" type="image/png" sizes="192x192" href="icon-192.png" />
  <link rel="icon" type="image/svg+xml" href="icon.svg" />
  <link rel="stylesheet" href="styles.css" />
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
  <script src="ad.js"></script>
  <script src="app.js"></script>
  <script>AD.initInstall();</script>
</body>
</html>
`;
}

let made = 0;
for (const [id, meta] of Object.entries(APPS)) {
  const dir = path.join(APPS_DIR, id);
  fs.mkdirSync(dir, { recursive: true });

  // ad.js kopyası (GitHub Pages'te göreli yol şart)
  fs.copyFileSync(AD_SRC, path.join(dir, "ad.js"));

  fs.writeFileSync(path.join(dir, "index.html"), page(meta), "utf8");

  fs.writeFileSync(path.join(dir, "manifest.webmanifest"), JSON.stringify({
    name: meta.title + " — Adnan Devs",
    short_name: "Link Okuyucu",
    description: meta.desc,
    start_url: "./index.html",
    scope: "./",
    display: "standalone",
    background_color: "#1b0d10",
    theme_color: "#e0402e",
    lang: "tr",
    categories: ["utilities", "security", "productivity"],
    icons: [
      { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "icon-192-maskable.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }
    ],
    id: "./"
  }, null, 2), "utf8");

  fs.writeFileSync(path.join(dir, "sw.js"), `/*! Adnan Devs · çevrimdışı önbellek · ${id} */
'use strict';
const C = 'adnan-${id}-v1';
const F = ['./', './index.html', './app.js', './ad.js', './styles.css', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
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

  console.log("✓", id);
  made++;
}
console.log(`${made} araç iskeleti hazır`);
