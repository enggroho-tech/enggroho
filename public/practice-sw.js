// Service worker Enggroho Practice: simpan file tampilan supaya cepat dibuka; data soal & nilai selalu dari server.
const CACHE = 'enggroho-practice-v1';
const ASSETS = ['/practice/app.css', '/practice/app.js', '/practice/logo.png', '/practice/icon-192.png'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (ASSETS.includes(url.pathname)) {
    // pakai versi terbaru bila online, cadangan dari cache bila offline
    e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); return r; })
      .catch(() => caches.match(e.request)));
  }
});
