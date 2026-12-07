const CACHE_NAME = 'cfe-supervision-v7';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icono.png',
  './icono-512.png'
];
const FONDOS_OPCIONALES = [
  './fondo-portada.png',
  './fondo-diapositiva.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(ASSETS);
      await Promise.all(
        FONDOS_OPCIONALES.map((ruta) => cache.add(ruta).catch(() => {}))
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  const esMismoOrigen = url.origin === self.location.origin;
  const esLibreriaDoc = url.hostname === 'cdn.jsdelivr.net';
  if (!esMismoOrigen && !esLibreriaDoc) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && (response.status === 200 || response.type === 'opaque')) {
          const copia = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copia));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});