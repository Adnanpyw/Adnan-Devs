/*! Adnan Devs · çevrimdışı önbellek · guvenlik */
'use strict';
const C = 'adnan-guvenlik-v2';
const F = ['./', './index.html', './ad.js', './app.js', '../qr/styles.css', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(C).then((c) => Promise.allSettled(F.map((u) => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  // gezinme isteği: uygulama modunda sayfa her zaman açılsın
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match(req).then((h) => h || caches.match('./index.html'))));
    return;
  }
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req).then((r) => {
    if (r && r.ok) { const c2 = r.clone(); caches.open(C).then((c) => c.put(req, c2)).catch(() => {}); }
    return r;
  }).catch(() => caches.match(req).then((h) => h || caches.match('./index.html'))));
});
