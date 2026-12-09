/* 庐山攻略 · 离线缓存（Stale-While-Revalidate）
   页面内容更新后，把 CACHE 版本号 +1 即可让老访客换新 */
const CACHE = 'lushan-v3';
const SCOPE = self.registration.scope;
const INDEX = new URL('index.html', SCOPE).href;
const CORE = [SCOPE, INDEX, new URL('apple-touch-icon.png', SCOPE).href];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* 页面：优先联网（最多等 1.8 秒），失败或太慢就用缓存 */
  if (req.mode === 'navigate') {
    const network = fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(INDEX, copy));
        }
        return res;
      })
      .catch(() => null);

    const cached = caches.match(INDEX);
    const timeout = new Promise((resolve) => setTimeout(resolve, 1800));

    event.respondWith(
      Promise.race([network, timeout])
        .then((res) => res || cached)
        .then((res) => res || offline())
    );
    event.waitUntil(network);
    return;
  }

  /* 静态资源：缓存优先 */
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});

function offline() {
  return new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>庐山攻略 · 离线</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0d1f1a;color:#f4efe2;font-family:-apple-system,\'PingFang SC\',sans-serif;text-align:center;padding:24px">' +
    '<div><p style="letter-spacing:.3em;font-size:11px;color:#9fb0a4">NEXT STOP</p>' +
    '<h1 style="font-size:26px;margin:14px 0 10px">暂时离线</h1>' +
    '<p style="font-size:14px;line-height:1.8;color:#c8d2c9">页面还没缓存到本机。连上网络刷新一次，<br>之后在山上没信号也能打开这份攻略。</p></div></body>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}
