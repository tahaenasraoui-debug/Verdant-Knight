const CACHE_NAME = 'verdant-knight-shell-v3';
const SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './game-logic.js',
  './avatar-art.js',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './fonts/cinzel.woff2',
  './fonts/lora.woff2',
  './fonts/lora-italic.woff2',
  './fonts/jakarta.woff2',
  './fonts/jbmono.woff2',
  './art/world-bg.webp',
  './art/crest.webp',
  './art/class-oak.webp',
  './art/class-wind.webp',
  './art/class-earth.webp',
  './art/class-wild.webp',
  './art/class-marrow.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(async (response) => {
          if (response && response.ok && response.type === 'basic') {
            const cache = await caches.open(CACHE_NAME);
            await cache.put('./index.html', response.clone());
          }
          return response;
        })
        .catch(() =>
          caches
            .match('./index.html')
            .then((cached) => cached || caches.match('./'))
            .then((fallback) => fallback || new Response('Offline', { status: 503, statusText: 'Offline' }))
        )
    );
    return;
  }

  const networkPromise = fetch(event.request)
    .then(async (response) => {
      if (response && response.ok && response.type === 'basic') {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(event.request, response.clone());
      }
      return response;
    })
    .catch(() => null);

  event.waitUntil(networkPromise);

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return networkPromise.then(
        (response) => response || new Response('Offline', { status: 503, statusText: 'Offline' })
      );
    })
  );
});
