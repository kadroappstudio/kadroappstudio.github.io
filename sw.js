// Мережа спершу, кеш як запас без інтернету.
const CACHE = 'kadro-v44';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'account.js', 'extras.js', 'xpost.js', 'social.js', 'compare.js', 'i18n.js', 'icon.svg?v=2', 'icon-192.png', 'favicon.ico', 'manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
