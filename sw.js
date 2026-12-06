'use strict';
// Orbbitz.io's offline copy, for the web site and the Android app (which shows the site). The page, its manifest, its
// icons and its fonts are kept in a cache: each request goes to the network first (so a new version shows as soon as it
// is online) and falls back to the cache without a connection, so Practice offline works with no network. Requests to
// other origins (the online arena) are left alone.
const CACHE = 'orbbitz-v4';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png',
  './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png', './fonts/fredoka-latin.woff2',
  './fonts/chakra-petch-500-latin.woff2', './fonts/chakra-petch-600-latin.woff2', './fonts/chakra-petch-700-latin.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // 'no-cache' asks GitHub Pages whether the file changed instead of reusing the browser's copy for up to 10 minutes
  // (its max-age=600), so a deploy shows on the next load; an unchanged file costs only a tiny 304 reply.
  // Only whole files (200) are kept: the title music streams in parts (206), which a cache cannot store.
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => {
    if (res.status === 200) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});
