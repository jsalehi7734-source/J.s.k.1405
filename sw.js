const CACHE_NAME = 'kardan-v1';
const urlsToCache = [
  '/J.s.k1405/',
  '/J.s.k1405/index.html',
  '/J.s.k1405/manifest.json',
  '/J.s.k1405/sw.js',
  '/J.s.k1405/icon-192.png',
  '/J.s.k1405/icon-512.png'
];

// نصب Service Worker و کش کردن فایل‌ها
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('📦 کش کردن فایل‌های برنامه کاردان');
        return cache.addAll(urlsToCache);
      })
      .catch(err => console.error('خطا در کش کردن فایل‌ها:', err))
  );
  self.skipWaiting();
});

// دریافت فایل‌ها از کش یا اینترنت
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request)
          .then(response => {
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            const responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });
            return response;
          });
      })
      .catch(() => {
        return new Response('⚠️ شما آفلاین هستید. لطفاً اتصال اینترنت خود را بررسی کنید.', {
          status: 503,
          statusText: 'Service Unavailable'
        });
      })
  );
});

// حذف کش‌های قدیمی هنگام فعال‌سازی
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (!cacheWhitelist.includes(cacheName)) {
            console.log('🗑️ حذف کش قدیمی:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  event.waitUntil(clients.claim());
});

// پیام‌های دریافتی از برنامه
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});