// Black Book offline cache. Change VERSION whenever any app file changes.
const VERSION = 'blackbook-1.6.0';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', event => {
  // The ?v= part skips any old copy GitHub still has, so phones always get the new files.
  event.waitUntil(caches.open(VERSION).then(cache => Promise.all(FILES.map(async f => {
    const res = await fetch(new Request(f + '?v=' + VERSION, { cache: 'reload' }));
    if (!res.ok) throw new Error('Could not download ' + f);
    await cache.put(f, res);
  }))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('blackbook-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Pages: always answer from the saved copy so the app opens with no signal.
  if (req.mode === 'navigate') {
    event.respondWith(caches.match('./index.html').then(hit => hit || fetch(req)));
    return;
  }
  event.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req)));
});
