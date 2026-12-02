// Service worker Hidup Sehat: jaringan dulu, cadangan dari cache saat offline
const V = 'hidupsehat-v5';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'peregangan-quad.jpg', 'peregangan-ham.jpg', 'peregangan-child.jpg', 'peregangan-cobra.jpg', 'peregangan-bfly.jpg', 'latihan-pushup.jpg', 'latihan-knee.jpg', 'latihan-plank.jpg', 'latihan-crunch.jpg', 'latihan-legr.jpg', 'latihan-mount.jpg', 'latihan-jack.jpg', 'latihan-squat.jpg', 'latihan-lunge.jpg', 'latihan-bridge.jpg', 'latihan-revc.jpg', 'latihan-side.jpg', 'latihan-super.jpg', 'latihan-bike.jpg', 'latihan-dead.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // API Google dan font tidak di-cache
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => caches.match(r).then(m => m || caches.match('index.html')))
  );
});
