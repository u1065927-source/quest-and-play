/* Quest & Play service worker — Build P6 · 26 Dec
   Offline shell only. HTML is network-first so new builds arrive
   promptly; Firebase/API traffic is never cached. Bump CACHE_VERSION
   (and the footer build marker) with every deploy. */
'use strict';

var CACHE_VERSION = 'quest-play-p6-26dec';
var SHELL_CACHE = CACHE_VERSION + '-shell';
var SHELL_URLS = ['./', './index.html', './manifest.webmanifest', './icon.svg'];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then(function (cache) { return cache.addAll(SHELL_URLS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          return key === SHELL_CACHE ? null : caches.delete(key);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

function isShellAsset(url) {
  return /\/(manifest\.webmanifest|icon\.svg)$/.test(url.pathname);
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;

  var url;
  try { url = new URL(request.url); } catch (e) { return; }

  /* Never intercept cross-origin traffic: Firebase Auth/Database,
     Google APIs and CDNs always go straight to the network. */
  if (url.origin !== self.location.origin) return;

  /* Navigations / HTML: network-first, fall back to cached shell
     offline so solo play still opens. */
  if (request.mode === 'navigate' || /\.html?$/.test(url.pathname) || url.pathname.endsWith('/')) {
    event.respondWith(
      fetch(request)
        .then(function (response) {
          if (response && response.ok) {
            var copy = response.clone();
            caches.open(SHELL_CACHE).then(function (cache) {
              cache.put('./index.html', copy);
            });
          }
          return response;
        })
        .catch(function () {
          return caches.match('./index.html', { ignoreSearch: true })
            .then(function (cached) { return cached || caches.match('./', { ignoreSearch: true }); });
        })
    );
    return;
  }

  /* Manifest + icon: cache-first (they change rarely; versioned
     cache above clears them on deploy). */
  if (isShellAsset(url)) {
    event.respondWith(
      caches.match(request, { ignoreSearch: true }).then(function (cached) {
        return cached || fetch(request).then(function (response) {
          if (response && response.ok) {
            var copy = response.clone();
            caches.open(SHELL_CACHE).then(function (cache) { cache.put(request, copy); });
          }
          return response;
        });
      })
    );
  }
  /* Everything else same-origin: default network handling. */
});
