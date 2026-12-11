// Adnan Devs ana sitesi service worker: sayfaları ağ-öncelikli önbelleğe alır,
// böylece site çevrimdışıyken de açılır ve güncellemeler anında gelir.
const CACHE_NAME = 'adnan-devs-v3';
const SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './privacy.html',
  './apps/kasa/icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(SHELL.map((u) => cache.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Uygulama klasörleri kendi başına çalışır: ana site SW'si onları önbelleğe almasın,
  // yoksa güncellemeler kullanıcıya eski sürümle ulaşır.
  if (url.pathname.includes('/apps/')) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
