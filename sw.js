const CACHE = 'forge-fit-v1-5-progress-1';
const FILES = [
  './', './index.html', './style.css', './diagrams.js', './progress.js', './app.js',
  './manifest.webmanifest', './icon-192.png', './icon-512.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(FILES.map(path => new Request(path, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys
      .filter(key => key.startsWith('forge-fit-') && key !== CACHE)
      .map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(caches.open(CACHE)
    .then(cache => cache.match(request, {ignoreSearch: request.mode === 'navigate'}))
    .then(hit => hit || fetch(request)));
});
