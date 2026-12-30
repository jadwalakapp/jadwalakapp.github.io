// Keeps the site working offline. The page itself is always fetched fresh when there is a connection.
const V='jadwalak-99d61a620f',F=["./", "fonts/fonts.css", "fonts/lalezar-arabic-400-normal.woff2", "fonts/lalezar-latin-400-normal.woff2", "fonts/readex-pro-arabic-400-normal.woff2", "fonts/readex-pro-arabic-500-normal.woff2", "fonts/readex-pro-arabic-600-normal.woff2", "fonts/readex-pro-arabic-700-normal.woff2", "fonts/readex-pro-latin-400-normal.woff2", "fonts/readex-pro-latin-500-normal.woff2", "fonts/readex-pro-latin-600-normal.woff2", "fonts/readex-pro-latin-700-normal.woff2", "icon-180.png", "icon-192.png", "icon-512.png", "manifest.webmanifest", "privacy.html"];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
 if(e.request.mode=='navigate')e.respondWith(fetch(e.request).catch(()=>caches.match(u.pathname.endsWith('privacy.html')?'privacy.html':'./')));
 else e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
