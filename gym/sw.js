/* ---------------------------------------------------------------------------
   Tombstone worker.

   The gym planner was an installed PWA, so her phone has a service worker that
   answers from cache. Replacing index.html alone would not reach her: the old
   worker would keep serving the old app, offline and indefinitely.

   A service worker can only be replaced by another service worker at the same
   URL. So this one takes over, deletes every cache the old one made, stops
   controlling the page, and unregisters itself. After it has run once, the
   browser is back to fetching this site normally, and the notice is what loads.

   Nothing here touches localStorage or IndexedDB. Her saved data stays on the
   phone, which is what lets the notice page hand it back to her.
   --------------------------------------------------------------------------- */
self.addEventListener('install', (e) => { self.skipWaiting(); });

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    await self.clients.claim();
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    clients.forEach((c) => { try { c.navigate(c.url); } catch (err) { /* older browsers */ } });
  })());
});

/* Everything goes to the network from here on. No fetch handler on purpose. */
