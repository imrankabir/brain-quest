/* BrainQuest v0.6.0 — complete offline application shell */
const CACHE_NAME = 'brainquest-v0.6.0';
const CACHE_PREFIX = 'brainquest-';
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/styles.css",
  "./js/algorithms/pathfinding.js",
  "./js/app.js",
  "./js/core/game-engine.js",
  "./js/core/game-registry.js",
  "./js/data/islands.js",
  "./js/data/translations.js",
  "./js/games/logic-game.js",
  "./js/games/memory-game.js",
  "./js/games/number-game.js",
  "./js/games/pattern-game.js",
  "./js/services/achievement-manager.js",
  "./js/services/achievements.js",
  "./js/services/adaptive-difficulty.js",
  "./js/services/child-profiles.js",
  "./js/services/data-management.js",
  "./js/services/i18n.js",
  "./js/services/parent-auth.js",
  "./js/services/parent-controls.js",
  "./js/services/playtime-tracker.js",
  "./js/services/scoring.js",
  "./js/services/sound.js",
  "./js/storage/database.js",
  "./js/storage/repositories.js",
  "./assets/audio/ambient-loop.wav",
  "./assets/audio/crystal.wav",
  "./assets/audio/success.wav",
  "./assets/audio/tap.wav",
  "./assets/audio/wrong.wav",
  "./assets/bobo.svg",
  "./assets/fonts/NotoNaskhArabic-Bold.ttf",
  "./assets/fonts/NotoNaskhArabic-Regular.ttf",
  "./assets/fonts/NotoSans-Bold.ttf",
  "./assets/fonts/NotoSans-Regular.ttf",
  "./assets/fonts/OFL-1.1.txt",
  "./assets/icon.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png"
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // addAll is intentionally atomic: don't activate a partial offline shell.
    await cache.addAll(CORE_ASSETS);
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clients) client.postMessage({ type: 'BRAINQUEST_OFFLINE_READY', version: CACHE_NAME });
    // Wait for the user to accept the in-app update prompt before replacing the
    // currently running worker. First install takes control during activate.
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data?.type === 'GET_VERSION') {
    event.source?.postMessage({ type: 'BRAINQUEST_VERSION', version: CACHE_NAME });
  }
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clients) client.postMessage({ type: 'BRAINQUEST_ACTIVATED', version: CACHE_NAME });
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, { ignoreSearch: false });
    if (cached) return cached;

    try {
      const response = await fetch(request);
      if (response && response.ok && response.type === 'basic') {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      if (request.mode === 'navigate') {
        const shell = await cache.match('./index.html');
        if (shell) return shell;
      }
      return new Response('BrainQuest is offline. Reconnect once to load this resource.', {
        status: 503,
        statusText: 'Offline',
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
      });
    }
  })());
});
