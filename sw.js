/**
 * One release is served from one cache, so HTML and scripts can never be mixed
 * across versions. Bump VERSION together with APP_VERSION in src/game-logic.js.
 */
const VERSION = '3.2.0';
const SHELL_PREFIX = 'verdant-knight-shell-';
const CACHE_NAME = `${SHELL_PREFIX}${VERSION}`;
/** Version-pinned AI runtime files from the CDN. Kept across game updates. */
const RUNTIME_CACHE = 'verdant-knight-ai-runtime';
const RUNTIME_PREFIX = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@';

const SHELL_ASSETS = [
  './',
  './index.html',
  './src/styles.css',
  './src/app.js',
  './src/game-logic.js',
  './src/rpg-lore.js',
  './src/expedition-logic.js',
  './src/pixel-art.js',
  './src/pixel-world.js',
  './src/audio-engine.js',
  './src/ui-map.js',
  './src/ui-lens.js',
  './src/vision-engine.js',
  './src/vision-prompts.js',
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
  // `reload` skips the HTTP cache, which may still hold files from the last release.
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
  );
});

self.addEventListener('activate', (event) => {
  // Only old game shells are removed. The AI model and runtime caches are left alone.
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(SHELL_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'version') event.ports[0]?.postMessage(VERSION);
  if (event.data?.type === 'activate') self.skipWaiting();
});

/**
 * The runtime includes a 21 MB file that Chrome can refuse to stream into a cache,
 * so the body is read first. A failed cache write must never fail the request.
 */
async function runtimeFile(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (!response.ok) return response;
  const body = await response.arrayBuffer();
  const copy = () => new Response(body, { status: response.status, headers: response.headers });
  await cache.put(request, copy()).catch((err) => console.warn('AI runtime not cached:', err));
  return copy();
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  if (request.url.startsWith(RUNTIME_PREFIX)) {
    event.respondWith(runtimeFile(request));
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const scope = new URL(self.registration.scope);
  const isShellPage = request.mode === 'navigate' && [scope.pathname, `${scope.pathname}index.html`].includes(url.pathname);
  event.respondWith(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.match(isShellPage ? './index.html' : request, { ignoreSearch: isShellPage }))
      .then((hit) => hit || fetch(request))
  );
});
