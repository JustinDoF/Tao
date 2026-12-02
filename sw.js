/* 掐指神通 · 离线缓存 */
var CACHE = 'daoshu-v11';
var ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/lunar.js',
  './js/data.js',
  './js/engine.js',
  './js/liuren-detail-data.js',
  './js/liuren-detail.js',
  './js/meihua-data.js',
  './js/meihua-bai.js',
  './js/meihua.js',
  './js/qimen-data.js',
  './js/qimen.js',
  './js/liuyao-data.js',
  './js/liuyao.js',
  './js/zhuge-data.js',
  './js/zhuge.js',
  './js/jiaobei-data.js',
  './js/jiaobei.js',
  './js/compass.js',
  './js/glossary.js',
  './js/app.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      // 逐个加入：任一资源缺失（如仅托管 svg 图标）不影响整体缓存
      return Promise.all(ASSETS.map(function (u) {
        return c.add(u).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;

  // 页面导航：先网络，失败回缓存（保证更新及时又离线可用）
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put('./index.html', copy); });
        return res;
      }).catch(function () {
        return caches.match('./index.html').then(function (r) { return r || caches.match('./'); });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
    })
  );
});
