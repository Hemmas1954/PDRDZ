const CACHE_NAME = 'apdz-mobile-v3';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './ops.js',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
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

  // Network-first when online so UI updates roll out immediately, with instant offline fallback
  event.respondWith(
    fetch(req).then((netRes) => {
      if (netRes && netRes.ok) {
        const clone = netRes.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
      }
      return netRes;
    }).catch(() => caches.match(req))
  );
});
