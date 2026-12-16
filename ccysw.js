
'use strict';

const CACHE_NAME = 'exchange-app-v1';
const APP_FILES = [
  './',
  './index.html'
];

/* 安装时缓存网页 */
self.addEventListener('install',event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

/* 激活时清理旧版本缓存 */
self.addEventListener('activate',event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

/* 网页优先使用网络，失败时读取缓存 */
self.addEventListener('fetch',event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  /* API 请求交给页面处理，页面会使用 localStorage 汇率缓存 */
  if (url.origin !== self.location.origin) return;

  /* 页面导航：网络优先，离线时回退缓存 */
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME)
              .then(cache => cache.put('./index.html',copy));
          }
          return response;
        })
        .catch(() =>
          caches.match('./index.html')
            .then(cached => cached || caches.match('./'))
        )
    );
    return;
  }

  /* 同源静态文件：缓存优先 */
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;

      return fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME)
            .then(cache => cache.put(request,copy));
        }
        return response;
      });
    })
  );
});
