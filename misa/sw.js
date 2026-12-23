const NAME = 'gomgom-chapel-1', FILES = ['./', 'index.html', 'icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gomgom-chapel-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const saved = () => caches.open(NAME).then(c => c.match(e.request, { ignoreSearch: true }));
  e.respondWith((async () => {
    const net = fetch(e.request.url, { cache: 'no-cache' }).then(async r => { if (r.ok) (await caches.open(NAME)).put(e.request, r.clone()); return r; });
    net.catch(() => {});
    const late = new Promise(ok => setTimeout(ok, 3000)).then(saved).then(r => r || net);
    return Promise.race([net, late]).catch(async () => (await saved()) || Response.error());
  })());
});
self.addEventListener('message', e => {
  if (e.data !== 'check') return;
  e.waitUntil((async () => {
    try {
      const url = new URL('./', location).href, c = await caches.open(NAME), r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) return;
      const t = await r.clone().text(), old = await c.match(url), was = old ? await old.text() : '';
      if (t !== was) { await c.put(url, r); if (was) e.source.postMessage('new'); }
    } catch (x) {}
  })());
});
