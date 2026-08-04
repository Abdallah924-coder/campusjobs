self.addEventListener('install', (event) => {
  event.waitUntil(caches.open('campusjobs-v1').then((cache) => cache.addAll(['/', '/logo.svg', '/manifest.webmanifest'])));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
});
