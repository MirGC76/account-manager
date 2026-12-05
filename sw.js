// 계정관리 서비스 워커 — 앱 화면 파일만 저장해 두고 오프라인에서도 열리게 함 (계정 데이터는 다루지 않음)
// 앱을 수정해 다시 올릴 때는 VERSION 숫자를 올리면 휴대폰에도 새 버전이 반영됩니다.
const VERSION = 'v3';
const CACHE = 'account-manager-' + VERSION;
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('account-manager-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// 저장된 화면을 먼저 보여 주고(오프라인 가능), 인터넷이 되면 뒤에서 최신 파일로 갱신
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(req, { ignoreSearch: true }) ||
                   (req.mode === 'navigate' ? await cache.match('./index.html') : undefined);
    const net = fetch(req).then(res => { if (res && res.ok) cache.put(req, res.clone()); return res; }).catch(() => cached);
    return cached || net;
  }));
});
