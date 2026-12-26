/* Keeps a copy of the pages on the phone: always the newest page when the internet answers, the saved one when it is slow or off. */
const CACHE = 'nb-2';
const SORRY = '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Naeem Builders</title><body style="margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;gap:14px;padding:24px;background:#13243A;color:#F2F5FA;font:18px/1.5 system-ui,sans-serif;text-align:center"><b style="font-size:28px;line-height:1.15">The page could not load</b><div>Check your internet, or switch between Wi-Fi and mobile data.</div><a href="" style="padding:14px 24px;border-radius:10px;background:#F2A900;color:#1A1300;font-weight:700;text-decoration:none">Try again</a></body></html>';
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
    if (!saved) return r.mode === 'navigate' ? net.catch(() => fetch(r.url)).catch(() => new Response(SORRY, {status: 503, headers: {'content-type': 'text/html; charset=utf-8'}})) : net;
    const slow = new Promise(res => setTimeout(() => res(saved), 4000));
    return Promise.race([net.catch(() => saved), slow]);
  })());
});
