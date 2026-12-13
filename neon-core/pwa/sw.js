// 네온 코어 PWA service worker.
// Game files: network first (so web updates show up without a new Store package), cached copy when offline.
// Google Fonts: network first, cached copy when offline; without either the game uses system fonts.
const VERSION = 'v1';
const SHELL_CACHE = 'neon-core-shell-' + VERSION;
const FONT_CACHE = 'neon-core-fonts-' + VERSION;
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL_CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('neon-core-') && k !== SHELL_CACHE && k !== FONT_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function networkFirst(req, cacheName, fallbackUrl) {
  return fetch(req)
    .then((res) => {
      if (res && (res.ok || res.type === 'opaque')) {
        const copy = res.clone();
        caches.open(cacheName).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    })
    .catch(() =>
      caches.match(req, { ignoreSearch: true, ignoreVary: true })
        .then((hit) => hit || (fallbackUrl ? caches.match(fallbackUrl) : undefined))
        .then((hit) => hit || Response.error())
    );
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(networkFirst(req, FONT_CACHE));
    return;
  }
  if (url.origin !== self.location.origin || !url.pathname.startsWith(new URL('./', self.location).pathname)) return;
  e.respondWith(networkFirst(req, SHELL_CACHE, req.mode === 'navigate' ? './' : undefined));
});
