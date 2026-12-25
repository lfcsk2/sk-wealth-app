// เก็บเฉพาะหน้าตาแอปไว้เปิดตอนเน็ตหลุด ไม่เก็บข้อมูลการเงิน (คำขอข้อมูลไปคนละเว็บและเป็น POST จึงไม่ผ่านตรงนี้)
const CACHE = 'sk-wealth';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  // เน็ตมาก่อนเสมอ และข้ามแคชของเบราว์เซอร์ เวอร์ชันใหม่จึงขึ้นทันที
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), key = url.origin + url.pathname;
    try {
      const res = await fetch(key, { cache: 'no-cache' });
      if (res.ok) await cache.put(key, res.clone());
      return res;
    } catch (err) {
      return (await cache.match(key)) || Response.error();
    }
  })());
});
