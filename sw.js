// 電波がなくても遊べるよう、保存した分をすぐ出し、裏で新しい版を取っておく（次に開いたときに変わる）
const NAME = 'tsuki-trump';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(NAME).then(async c => {
    const key = e.request.mode === 'navigate' ? './' : e.request;
    const old = await c.match(key);
    const fresh = fetch(e.request, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(key, r.clone()); return r; });
    if (!old) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return old;
  }));
});
