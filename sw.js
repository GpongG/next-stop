/* 一次性清理：注销站点根的旧 SW，删除手动版本号的旧缓存（*-v数字） */
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => /-v\d+$/.test(k)).map((k) => caches.delete(k))))
      .then(() => self.registration.unregister())
  );
});
