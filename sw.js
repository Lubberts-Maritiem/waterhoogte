// Service worker: maakt de site installeerbaar als app en toont de laatst
// opgehaalde gegevens als er even geen internet is (bijv. op het water).
// Pagina's en data: eerst het netwerk, anders de bewaarde versie.
// Iconen en manifest: eerst de bewaarde versie.

const CACHE = 'waterhoogte-nl-v1';
const PRECACHE = ['/', '/chart', '/waddenzee', '/stations.js', '/install.js', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function networkFirst(req, key, ignoreSearch = true) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(key, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(key, { ignoreSearch });
    if (hit) return hit;
    throw err;
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    // Elke pagina apart bewaren, zonder query, zodat elke locatie offline opent
    const page = url.pathname.replace(/\.html$/, '');
    const key = page === '/chart' || page === '/waddenzee' ? page : '/';
    e.respondWith(networkFirst(req, key));
  } else if (url.pathname === '/api/data') {
    // Per station apart (?code=...), anders overschrijft het ene station het andere
    const code = url.searchParams.get('code');
    e.respondWith(code ? networkFirst(req, '/api/data?code=' + code, false) : networkFirst(req, '/api/data', false));
  } else if (url.pathname === '/install.js' || url.pathname === '/stations.js') {
    e.respondWith(networkFirst(req, url.pathname));
  } else if (url.pathname.startsWith('/icons/') || url.pathname === '/manifest.webmanifest') {
    e.respondWith(cacheFirst(req));
  }
});
