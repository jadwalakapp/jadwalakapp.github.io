/* Keeps the site on the phone after the first visit: it opens at once, and without internet. Touches only its own store. */
const V = 'bd497282', STORE = 'manakir-1', FILES = ["./", "nails.js?v=bd497282", "designs.js?v=bd497282", "words.js?v=bd497282", "suits.js?v=bd497282", "rooms.js?v=bd497282", "gl.js?v=bd497282", "plate.js?v=bd497282", "lift.js?v=bd497282", "demo.js?v=bd497282", "net.js?v=bd497282", "netrun.js?v=bd497282", "hands.js?v=bd497282", "hand.js?v=bd497282", "live.js?v=bd497282", "app.js?v=bd497282", "hand.jpg?v=bd497282", "manifest.webmanifest?v=bd497282", "light/salon.jpg?v=bd497282", "light/sky.jpg?v=bd497282", "light/studio.jpg?v=bd497282", "light/window.jpg?v=bd497282", "fonts/alexandria-ar.woff2", "fonts/alexandria-la.woff2", "fonts/ruqaa-ar.woff2", "fonts/ruqaa-la.woff2", "icon-192.png"], here = new URL('./', location).pathname;
addEventListener('install', e => e.waitUntil(caches.open(STORE).then(s => Promise.all(FILES.map(f => s.match(f).then(r => r || s.add(f)).catch(() => { })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('manakir-') && k != STORE) await caches.delete(k);
  const s = await caches.open(STORE); for (const q of await s.keys()) { const v = new URL(q.url).searchParams.get('v'); if (v && v != V) await s.delete(q) }
  await clients.claim()
})()));
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method != 'GET' || u.origin != location.origin || !u.pathname.startsWith(here)) return;
  const keep = (key, r) => { if (r.status == 200 && r.type == 'basic') { const c = r.clone(); e.waitUntil(caches.open(STORE).then(s => s.put(key, c)).catch(() => { })) } return r };
  /* the page itself always comes fresh when there is a connection */
  if (q.mode == 'navigate') return e.respondWith(fetch(q).then(r => u.pathname == here ? keep(here, r) : r).catch(async () => (await caches.open(STORE).then(s => s.match(here))) || Response.error()));
  e.respondWith(caches.open(STORE).then(s => s.match(q)).catch(() => { }).then(r => r || fetch(q).then(r => keep(q, r))))
});
