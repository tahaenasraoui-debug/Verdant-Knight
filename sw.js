const CACHE_NAME = 'verdant-knight-shell-v9';
const SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './game-logic.js',
  './rpg-lore.js',
  './expedition-logic.js',
  './pixel-art.js',
  './pixel-world.js',
  './audio-engine.js',
  './ui-map.js',
  './ui-lens.js',
  './vision-prompts.js',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './fonts/pixelify.woff2',
  './fonts/silkscreen.woff2',
  './fonts/silkscreen-bold.woff2',
  './fonts/jakarta.woff2',
  './art/px-title-valley.png',
  './art/px-forest-canopy.png',
  './art/px-glade-day.png',
  './art/px-glade-night.png',
  './art/px-portrait-oak.png',
  './art/px-portrait-wind.png',
  './art/px-portrait-earth.png',
  './art/px-portrait-wild.png',
  './art/px-portrait-marrow.png',
  './art/px-hero-oak.png',
  './art/px-hero-wind.png',
  './art/px-hero-earth.png',
  './art/px-hero-wild.png',
  './art/px-hero-marrow.png',
  './art/px-boss-briar.png',
  './art/px-boss-golem.png',
  './art/px-boss-moth.png',
  './art/px-boss-spore.png',
  './art/px-boss-stag.png',
  './art/px-mob-briar.png',
  './art/px-mob-granite.png',
  './art/px-mob-glade.png',
  './art/px-mob-hollow.png',
  './art/px-mob-crown.png',
  './art/px-arena-briar.png',
  './art/px-arena-granite.png',
  './art/px-arena-glade.png',
  './art/px-arena-hollow.png',
  './art/px-arena-crown.png',
  './art/px-npc-alden.png',
  './art/px-npc-veyra.png',
  './art/px-npc-orin.png',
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
