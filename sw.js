/* Keeps a copy of the pages on the phone: always the newest page when the internet answers, the saved one when it is slow or off. */
const CACHE = 'nb-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.searchParams.has('live')) return;
  const key = u.origin + u.pathname;
  const net = fetch(r).then(res => { if (res.ok && res.type === 'basic') { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy))); } return res; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const saved = await caches.match(key);
    if (!saved) return net;
    const slow = new Promise(res => setTimeout(() => res(saved), 4000));
    return Promise.race([net.catch(() => saved), slow]);
  })());
});
