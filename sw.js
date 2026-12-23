// رفيق يشتغل بدون إنترنت: نحفظ الصفحة والخطوط في الجهاز
// غيّروا رقم النسخة كل ما عدّلتوا index.html عشان الأجهزة تجيب الجديد
const V = 'rafiq-v2';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // الصفحة نفسها: الشبكة أول (عشان التحديثات)، وإذا ما فيه نت نعطيه المحفوظة
  if (r.mode === 'navigate') { e.respondWith(fetch(r).then(res => { caches.open(V).then(c => c.put('index.html', res.clone())); return res; }).catch(() => caches.match('index.html'))); return; }
  // الخطوط والملفات: المحفوظ أول، وإذا ما لقيناه نجيبه ونحفظه
  if (u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; })));
  }
});
