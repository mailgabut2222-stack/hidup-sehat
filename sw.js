// Service worker Hidup Sehat: jaringan dulu, cadangan dari cache saat offline
const V = 'hidupsehat-v7';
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

// Notifikasi push dari server (FCM). Jika aplikasi sedang terlihat, bunyikan alarm di dalam aplikasi.
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) {}
  const n = d.data || d.notification || d;
  const title = n.title || 'Hidup Sehat', body = n.body || '', tag = n.tag || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    // Jika aplikasi terlihat, bunyikan alarm di dalamnya; notifikasi sistem tetap selalu ditampilkan
    cs.filter(c => c.visibilityState === 'visible').forEach(c => c.postMessage({ type: 'alarm', title, body, tag }));
    return self.registration.showNotification(title, {
      body, icon: 'icon-192.png', badge: 'icon-192.png', tag: (tag || 'hs') + '|' + title,
      renotify: false, requireInteraction: true, vibrate: [300, 150, 300, 150, 300], data: { url: './' }
    });
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow('./')));
});
