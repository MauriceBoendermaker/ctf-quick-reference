// Network first, so updates show up right away; the cached copy is used offline or on slow wifi.
// Raise VERSION together with the ?v= numbers in index.html on every release.
const VERSION = 2;
const CACHE = `ctf-reference-v${VERSION}`;
const FILES = ['./', `index.css?v=${VERSION}`, `index.js?v=${VERSION}`];
const TIMEOUT_MS = 3000;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('ctf-reference-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  const network = fetch(request, { cache: 'no-cache' }).then(async response => {
    if (response.ok) await (await caches.open(CACHE)).put(request, response.clone());
    return response;
  });
  const cached = async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(request)) || cache.match(request, { ignoreSearch: true });
  };
  const slow = new Promise(resolve => setTimeout(resolve, TIMEOUT_MS)).then(cached);

  event.waitUntil(network.catch(() => {}));
  event.respondWith(
    Promise.race([network, slow.then(hit => hit || network)])
      .catch(async () => (await cached()) || Response.error())
  );
});
