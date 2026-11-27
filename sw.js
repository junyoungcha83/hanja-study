// 오프라인에서도 공부할 수 있게 화면·자료·글꼴을 모두 담아 둔다. 새 버전은 CACHE 이름과 ?v= 를 함께 올린다.
const CACHE = 'hanja-v2';
const FILES = ['./', 'index.html', 'assets/app.css?v=2', 'assets/app.js?v=2', 'assets/hanja-serif.woff2', 'data/hanja.json', 'manifest.webmanifest', 'assets/icon-192.png', 'assets/icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).catch(() => caches.match('index.html'))); return; }
  e.respondWith(caches.match(e.request).then((m) => m || fetch(e.request)));
});
