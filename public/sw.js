// Cleanup release: same deployed path as the old app-shell worker.
function isAppCache(name) {
  const workbox = /(^|-)precache-v\d+-|(^|-)runtime-|(^|-)googleAnalytics-/.test(name);
  return (workbox && name.endsWith(self.registration.scope)) || name === 'assets' || name === 'fonts';
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  try {
    const names = await caches.keys();
    const appCaches = names.filter(isAppCache);
    await Promise.allSettled(appCaches.map((name) => caches.delete(name)));
    await self.clients.claim();
    const clients = await self.clients.matchAll({ type: 'window' });
    // Do not navigate an active client: it may contain an unfinished answer.
    if (appCaches.length > 0) {
      clients.forEach((client) => client.postMessage({ type: 'MIRROR_CACHE_CLEARED' }));
    }
  } finally {
    await self.registration.unregister();
  }
})()));