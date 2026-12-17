/* Zero-G Grill, offline support. VERSION changes whenever any file changes. */
const VERSION='__VERSION__',CACHE='zero-g-grill-'+VERSION,FILES=__FILES__;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(async f=>{const r=await fetch(new Request(f,{cache:'reload'}));/* right after a deploy the old page can stand in for a new file: refuse it and try again next visit */if(!r.ok||f!=='./'&&/html/.test(r.headers.get('content-type')))throw Error('not ready: '+f);return c.put(f,r)}))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('zero-g-grill-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
/* the page itself: newest from the network, but never wait longer than 3 seconds for it */
async function page(req){const c=await caches.open(CACHE),saved=await c.match('./');
 const net=fetch(req).then(r=>{if(r.ok&&!r.redirected)c.put('./',r.clone());return r});
 if(!saved)return net;
 return Promise.race([net.then(r=>r.ok?r:saved),new Promise(r=>setTimeout(()=>r(saved),3000))]).catch(()=>saved)}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate')return e.respondWith(page(e.request));
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
