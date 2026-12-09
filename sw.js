'use strict';

const SHELL_CACHE = 'sathi-shell-v1';
const ASSET_CACHE = 'sathi-assets-v1';
const PRECACHE_URLS = [
  '/assets/css/style.css',
  '/assets/images/app-icon.svg',
  '/offline/',
  '/ne/offline/'
];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then(function(cache) { return cache.addAll(PRECACHE_URLS); })
      .then(function() { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys()
      .then(function(keys) {
        return Promise.all(keys.map(function(key) {
          if (key.indexOf('sathi-') === 0 && key !== SHELL_CACHE && key !== ASSET_CACHE) {
            return caches.delete(key);
          }
          return Promise.resolve();
        }));
      })
      .then(function() { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(event) {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (url.pathname.indexOf('/data/') === 0) {
    event.respondWith(fetch(new Request(request, { cache: 'no-store' })));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(function() {
        const fallback = url.pathname.indexOf('/ne/') === 0 ? '/ne/offline/' : '/offline/';
        return caches.open(SHELL_CACHE).then(function(cache) {
          return cache.match(fallback);
        });
      })
    );
    return;
  }

  if (/^\/assets\/.+\.(?:css|js|png|jpe?g|webp|svg|woff2?)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(ASSET_CACHE).then(function(cache) {
        return cache.match(request).then(function(cached) {
          if (cached) return cached;
          return fetch(request).then(function(response) {
            if (response.ok) cache.put(request, response.clone());
            return response;
          });
        });
      })
    );
  }
});
