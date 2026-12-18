const CACHE = 'psc-shell-v1';
const SHELL = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

// ആപ്പ് ഷെൽ ഫയലുകൾ മാത്രം: ആദ്യം നെറ്റ്‌വർക്ക്, ഇല്ലെങ്കിൽ കാഷെ.
// ക്വിസ് ഉള്ളടക്കം (Apps Script) ഒരിക്കലും കാഷെ ചെയ്യില്ല.
self.addEventListener('fetch', function (e) {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(r)
      .then(function (res) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(r, copy); });
        return res;
      })
      .catch(function () {
        return caches.match(r).then(function (m) { return m || caches.match('index.html'); });
      })
  );
});
