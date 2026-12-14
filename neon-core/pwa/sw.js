// The 네온 코어 PWA moved to https://hyunki0709.github.io/ .
// This worker replaces the old one at this address: it deletes the old game's two caches, sends any open old game
// window to the new address and unregisters itself. It has no fetch handler, so it never answers requests.
const NEW_URL = 'https://hyunki0709.github.io/';
const OLD_CACHES = ['neon-core-shell-v1', 'neon-core-fonts-v1'];

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    await Promise.all(OLD_CACHES.map((k) => caches.delete(k).catch(() => false)));
    await self.clients.claim().catch(() => {});
    const wins = await self.clients.matchAll({ type: 'window' }); // only windows of this old address
    await Promise.allSettled(wins.map((c) => c.navigate(NEW_URL)));
    await self.registration.unregister().catch(() => false);
  })());
});
