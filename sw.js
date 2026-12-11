// Service Worker PWA — Lector Base Offline + Carga Bajo Demanda de Miniclips
const CORE_CACHE = 'horizonte2184-core-v1';
const MEDIA_CACHE = 'horizonte2184-media-v1';
const CORE_FILES = ['./', './index.html', './manifest.json', './estructura-comic.json', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CORE_CACHE).then((c) => c.addAll(CORE_FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url;

  // Videos MP4 y voces MP3 se guardan bajo demanda al leer cada viñeta (sin saturar datos móviles al instalar)
  if (/\.(mp4|webm|mp3|wav|ogg|webp)$/i.test(url)) {
    e.respondWith(
      caches.open(MEDIA_CACHE).then(async (cache) => {
        const hit = await cache.match(e.request);
        if (hit) return hit;
        const res = await fetch(e.request);
        if (res.status === 200) cache.put(e.request, res.clone());
        return res;
      })
    );
    return;
  }

  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
