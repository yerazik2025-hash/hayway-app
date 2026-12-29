// HayWay — service worker.
// 08.12.2026 (Գարիկ. «Երազի հավելվածը կախում է և ուշ է բացվում»). Առաջ ցանցն էր առաջինը. ամեն բացելիս 450 ԿԲ ֆայլ
// (app.js, styles.css, supabase…) նորից էր բերվում, իսկ վատ ցանցում fetch-ը կախվում էր տասնյակ վայրկյաններ։
// Հիմա՝ «պահածից անմիջապես, թարմը՝ ետևում» (stale-while-revalidate). էկրանը բացվում է հեռախոսի հիշողությունից,
// նոր տարբերակը բերվում է ետևում, ու եթե index.html-ը փոխվել է, էջին ասում ենք {upd:1} → app.js-ը թարմացնում է, երբ ապահով է։
// Տվյալները (Supabase) այստեղ չեն պահվում. դրանք անցնում են ուղիղ։ /si/ (Քվանտային SI) — միշտ ցանցից։
const VERSION = 'hw-v93';
const EXT = 'hw-ext-1';   // supabase-ը vendor/-ում է; այստեղ՝ Google Fonts (տառատեսակները չեն փոխվում)
const EXT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'];

self.addEventListener('install', (e) => {
  // գլխավոր էջը՝ անմիջապես, որ հաջորդ բացումը ցանցի չսպասի
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(['./'])).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== EXT).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// ցանցից բերել ու պահել (միայն լավ պատասխանը)
function refresh(cacheName, req) {
  return fetch(req).then((r) => {
    if (r && (r.ok || r.type === 'opaque')) { const c = r.clone(); caches.open(cacheName).then((cache) => cache.put(req, c)); }
    return r;
  });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);

  if (u.origin !== location.origin) {
    if (!EXT_HOSTS.includes(u.hostname)) return;   // Supabase և մնացածը՝ ուղիղ
    e.respondWith(caches.match(req).then((hit) => {
      const net = refresh(EXT, req);
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      return net;
    }));
    return;
  }
  if (u.pathname.startsWith('/si')) return;   // Քվանտային SI-ն՝ իր սերվերից, առանց պահածի

  // էջը (index.html / team/) — պահածից, ետևում թարմը; փոխվել է → ասել էջին
  if (req.mode === 'navigate') {
    const key = new Request(u.origin + u.pathname);   // ?… ու #… առանց
    e.respondWith(caches.match(key).then((hit) => {
      const oldText = hit ? hit.clone().text() : null;   // հիմա, քանի դեռ hit-ը էջին չի տրվել (հետո body-ն «օգտագործված» է)
      // no-cache. GitHub Pages-ը տալիս է max-age=600 → առանց սրա բրաուզերը 10 ր հինը կտար ու թարմացումը չէր երևա
      const net = fetch(key.url, { cache: 'no-cache', credentials: 'same-origin' }).then(async (r) => {
        if (r && r.ok) {
          const fresh = await r.clone().text();
          const old = oldText ? await oldText : null;
          const cache = await caches.open(VERSION);
          await cache.put(key, r.clone());
          if (old !== null && old !== fresh) {
            const cid = e.resultingClientId || e.clientId;
            setTimeout(async () => {
              const cs = await self.clients.matchAll({ type: 'window' });
              cs.filter((c) => !cid || c.id === cid).forEach((c) => c.postMessage({ upd: 1 }));
            }, 1500);
          }
        }
        return r;
      });
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      return net.catch(() => caches.match(new Request(u.origin + '/')));
    }));
    return;
  }

  // ֆայլերը (app.js?v=…, styles.css?v=…, նկարներ) — պահածից, ետևում թարմը
  e.respondWith(caches.match(req).then((hit) => {
    const net = refresh(VERSION, req);
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});

// Գարիկի ծանուցումները (db\0014_push.sql, ուղարկում է owner-bot ֆունկցիան)
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'HayWay', {
    body: d.body || '', tag: d.tag || undefined, icon: 'icon-192.png', badge: 'icon-192.png', data: { url: d.url || '#/garik' },
  }));
});
// Սեղմելիս՝ բաց հավելվածը բերել առաջ և բացել ճիշտ էջը, իսկ եթե բաց չէ՝ բացել
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const hash = (e.notification.data && e.notification.data.url) || '#/garik';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if ('focus' in c) { c.postMessage({ go: hash }); return c.focus(); } }
    return self.clients.openWindow(new URL('./' + hash, self.registration.scope).href);
  }));
});
