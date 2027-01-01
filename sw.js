/* Islas Market service worker: offline app shell. Network first, cache as fallback, so updates show right away. */
const CACHE = 'islas-market-v44';
const SHELL = ['/app/', '/app/promos.js?v=1', '/app/profiles.js?v=4', '/app/art.js?v=9', '/site/count.js?v=1', '/site/signup.js?v=2', '/site/lenis.min.js', '/site/map.js?v=2', '/site/lang.js?v=4', '/site/island.js?v=3', '/site/fiesta.js?v=11', '/app/events.js', '/app/account.js?v=3', '/app/play.js?v=8', '/app/holiday.js?v=1', '/app/floor.js?v=1', '/app/plan.js?v=1', '/app/business.js?v=3', '/', '/manifest.webmanifest', '/favicon.svg', '/icons/icon-192.png', '/icons/icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; /* never touch Google Forms, fonts, or other sites */
  if (/^\/(api|_vercel)\//.test(url.pathname)) return; /* live lists and the visit counter: never serve an old copy */
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then(r => r || (req.mode === 'navigate' ? caches.match('/app/') : undefined))));
});
