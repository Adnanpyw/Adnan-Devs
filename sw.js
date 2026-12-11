'use strict';
/* Adnan Devs — site service worker (ağ öncelikli, çevrimdışı yedek) */
const CACHE = 'adnan-devs-v24';
const SHELL = [
  './', './index.html', './assets/design.css', './assets/i18n.js', './assets/theme.js',
  './assets/auth.js', './assets/apps.js', './assets/home.js', './ads.js',
  './ads.txt', './robots.txt', './privacy.html', './manifest.webmanifest', './favicon.svg',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(SHELL.map((u) => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* uygulama olarak kurulunca tüm araçlar açılsın: gezinme isteklerinde
   ağ önce, çevrimdışıyken önbellek, en son kabuk sayfası */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }

  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // uygulama klasörlerinin kendi SW'si var
  if (url.pathname.indexOf('/apps/') !== -1) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
