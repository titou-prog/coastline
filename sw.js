/* Coastline hors connexion : réseau d'abord (mises à jour), copie locale sinon */
const CACHE = 'coastline-1';
const FICHIERS = ['./', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(l => Promise.all(l.filter(n => n.startsWith('coastline-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const cle = r.mode === 'navigate' ? './' : r;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), copie = await cache.match(cle);
    const reseau = (r.mode === 'navigate' ? fetch(r.url, {cache: 'no-cache'}) : fetch(r)).then(async rep => { if (rep.ok) await cache.put(cle, rep.clone()); return rep; });
    if (!copie) return reseau;
    const delai = new Promise(ok => setTimeout(() => ok(copie), 3000));
    return Promise.race([reseau.catch(() => copie), delai]);
  })());
});
