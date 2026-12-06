const STATIC_CACHE = 'fuyuan-trip-v4';
const DATA_CACHE = 'fuyuan-data-v3';
const RUNTIME_CACHE = 'fuyuan-runtime-v3';
const TILE_CACHE = 'fuyuan-tiles-v1';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles/app.css',
  './styles/map.css',
  './js/app.js',
  './js/brand-config.js',
  './js/data-curated.js',
  './js/sync-engine.js',
  './js/map-view.js',
  './icons/fuyuan-logo.svg',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './assets/illustrations/biei.svg',
  './assets/illustrations/fuji.svg',
  './assets/illustrations/harbor.svg',
  './assets/illustrations/penguins.svg'
];

const PLACE_PHOTOS = [
  './assets/place-photos/almont.webp',
  './assets/place-photos/asahiyama.webp',
  './assets/place-photos/bieifood.webp',
  './assets/place-photos/biei-tree.webp',
  './assets/place-photos/bluepond.webp',
  './assets/place-photos/bridge.webp',
  './assets/place-photos/cabin.webp',
  './assets/place-photos/clock.webp',
  './assets/place-photos/court.webp',
  './assets/place-photos/fujitoki.webp',
  './assets/place-photos/garaku.webp',
  './assets/place-photos/ginzan.webp',
  './assets/place-photos/goryokaku.webp',
  './assets/place-photos/grand.webp',
  './assets/place-photos/hakodateview.webp',
  './assets/place-photos/haostay.webp',
  './assets/place-photos/hirosaki.webp',
  './assets/place-photos/honcho.webp',
  './assets/place-photos/jalao.webp',
  './assets/place-photos/kaku.webp',
  './assets/place-photos/kanemori.webp',
  './assets/place-photos/kawaguchi.webp',
  './assets/place-photos/koku.webp',
  './assets/place-photos/kotte.webp',
  './assets/place-photos/lawson.webp',
  './assets/place-photos/letao.webp',
  './assets/place-photos/maruya.webp',
  './assets/place-photos/masazushi.webp',
  './assets/place-photos/mercure.webp',
  './assets/place-photos/miyagawa.webp',
  './assets/place-photos/mskanda.webp',
  './assets/place-photos/musicbox.webp',
  './assets/place-photos/mystays.webp',
  './assets/place-photos/nebuta.webp',
  './assets/place-photos/nokkedon.webp',
  './assets/place-photos/oazo.webp',
  './assets/place-photos/odori.webp',
  './assets/place-photos/oishi.webp',
  './assets/place-photos/onefive.webp',
  './assets/place-photos/oshino.webp',
  './assets/place-photos/otaru-aq.webp',
  './assets/place-photos/otaru-canal.webp',
  './assets/place-photos/richmond.webp',
  './assets/place-photos/shirafalls.webp',
  './assets/place-photos/shirakawa.webp',
  './assets/place-photos/taisho.webp',
  './assets/place-photos/takayama.webp',
  './assets/place-photos/tokyoramen.webp',
  './assets/place-photos/wat.webp',
  './assets/place-photos/yamagisi.webp',
  './assets/place-photos/yamanaka.webp',
  './assets/place-photos/zuihoden.webp',
  './assets/place-photos/zunda.webp'
];

const PRECACHE_URLS = [...APP_SHELL, ...PLACE_PHOTOS];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(async (cache) => {
      await Promise.allSettled(
        PRECACHE_URLS.map(async (url) => {
          try {
            const res = await fetch(url, { cache: 'reload' });
            if (res.ok) await cache.put(url, res);
          } catch {
            // Skip transient errors during precache; runtime fetch will populate later.
          }
        })
      );
    })
  );
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([STATIC_CACHE, DATA_CACHE, RUNTIME_CACHE, TILE_CACHE]);
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => !validCaches.has(key))
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING' || event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const isSameOrigin = url.origin === self.location.origin;

  // 1. Live Google Maps synced JSON: Network-first with cache fallback
  if (isSameOrigin && url.pathname.endsWith('/data/gmaps-list.json')) {
    const cacheKey = new Request(url.origin + url.pathname);
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(DATA_CACHE).then((cache) => cache.put(cacheKey, clone));
          }
          return res;
        })
        .catch(() => caches.match(cacheKey))
    );
    return;
  }

  // 2. Navigation requests: Network-first with offline index.html fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put('./index.html', clone));
          }
          return res;
        })
        .catch(async () => (await caches.match(request)) || (await caches.match('./index.html')))
    );
    return;
  }

  // 3. Same-origin static assets & place photos: Cache-first with network fallback
  if (isSameOrigin) {
    event.respondWith(
      caches.match(request, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone));
          }
          return res;
        });
      })
    );
    return;
  }

  // 4. OpenStreetMap map tiles: Cache-first so viewed areas use 0 mobile data and work offline
  if (url.hostname.endsWith('tile.openstreetmap.org')) {
    event.respondWith(
      caches.open(TILE_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const res = await fetch(request);
          if (res.ok || res.type === 'opaque') {
            cache.put(request, res.clone());
          }
          return res;
        } catch {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // 5. Cross-origin CDN assets (Leaflet / fonts): Stale-while-revalidate
  if (
    url.hostname.includes('unpkg.com') ||
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com')
  ) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((res) => {
            if (res.ok) cache.put(request, res.clone());
            return res;
          })
          .catch(() => cached);
        return cached || networkPromise;
      })
    );
  }
});
