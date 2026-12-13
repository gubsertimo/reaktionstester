// Projekt Reaktionstester V8: die Seite auch ohne Internet (Turnhalle ohne Empfang).
// Zuerst aus dem Internet (dann ist sie immer neu), ohne Internet die gespeicherte Kopie.
const SPEICHER = 'reaktion-v8';
const DATEIEN = ['./', 'index.html', 'symbol.png', 'manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SPEICHER).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k != SPEICHER).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // die Firmware nicht speichern (gross, und sie soll immer neu sein)
  if (e.request.method != 'GET' || url.origin != location.origin || url.pathname.includes('/firmware/')) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const k = r.clone(); caches.open(SPEICHER).then(c => c.put(e.request, k)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
