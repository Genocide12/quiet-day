// Quiet Day service worker — network-first for navigation, cache-first for static
const CACHE = 'quiet-day-v1';
const ASSETS = ['/', '/manifest.json', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
    ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Skip cross-origin (TTS, Telegram API, etc.)
  if (url.origin !== self.location.origin) return;
  // Skip /api/* (always network)
  if (url.pathname.startsWith('/api/')) return;

  // Network-first for navigation
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).catch(() => caches.match('/').then((r) => r || Response.error())),
    );
    return;
  }
  // Cache-first for assets
  e.respondWith(caches.match(req).then((c) => c || fetch(req).then((res) => {
    // cache successful same-origin GETs
    if (res.ok && res.type === 'basic') {
      const clone = res.clone();
      caches.open(CACHE).then((cache) => cache.put(req, clone)).catch(() => {});
    }
    return res;
  }).catch(() => c)));
});
