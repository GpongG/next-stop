/* 庐山 · 元旦 3 天 · 全量预缓存。改内容后把 CACHE 版本 +1 */
const CACHE = 'lushan-v10';
const CORE = [
  "./",
  "./index.html",
  "./day-1.html",
  "./day-2.html",
  "./day-3.html",
  "./spots.html",
  "./spot-hanpokou.html",
  "./spot-wulaofeng.html",
  "./spot-sandiequan.html",
  "./spot-jinxiugu.html",
  "./spot-huaijing.html",
  "./spot-datianchi.html",
  "./spot-meilu.html",
  "./spot-donglin.html",
  "./transport.html",
  "./backup.html",
  "./info.html",
  "./404.html",
  "./assets/app.css",
  "./assets/app.js",
  "./apple-touch-icon.png"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    const network = fetch(req).catch(() => null);
    const timeout = new Promise((r) => setTimeout(r, 1500));
    e.respondWith(
      Promise.race([network, timeout])
        .then((res) => res || caches.match(req, { ignoreSearch: true }))
        .then((res) => res || caches.match('./index.html'))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    }))
  );
});
