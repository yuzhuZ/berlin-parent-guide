const CACHE = 'berlin-parent-guide-v1';
const ASSETS = [
  '/berlin-parent-guide/',
  '/berlin-parent-guide/index.html',
  '/berlin-parent-guide/style.css',
  '/berlin-parent-guide/app.js',
  '/berlin-parent-guide/manifest.json',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});
