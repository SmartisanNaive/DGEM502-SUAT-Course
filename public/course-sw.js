// __COURSE_VERSION__ is substituted from the emitted manifest after next build.
const version = '__COURSE_VERSION__';
const cacheName = `dgem502-course-${version}`;

self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('dgem502-course-') && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (version.includes('__COURSE_VERSION__')) return;
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname === '/course-assets.json') {
    event.respondWith(fetch(event.request, { cache: 'no-cache' }));
    return;
  }
  event.respondWith((async () => {
    const isRsc = event.request.headers.get('rsc') === '1' || url.searchParams.has('_rsc');
    if (isRsc && !url.pathname.endsWith('.txt')) {
      return fetch(event.request);
    }
    const cache = await caches.open(cacheName);
    const key = event.request.mode === 'navigate' ? url.pathname.replace(/\/$/, '') : url.pathname;
    const cached = await cache.match(key, { ignoreSearch: event.request.mode === 'navigate' });
    if (cached) return cached;
    return fetch(event.request);
  })());
});
