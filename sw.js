/* Abre el Hub y sus apps sin señal: primero red, si no hay, lo último guardado. */
const V='lopsar-10';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V&&k.startsWith('lopsar-'))await caches.delete(k);await clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 const own=u.origin===location.origin,sdk=u.host==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'),font=/^fonts\.(gstatic|googleapis)\.com$/.test(u.host);
 if(!own&&!sdk&&!font)return;
 e.respondWith((async()=>{const c=await caches.open(V);
  if(sdk||u.host==='fonts.gstatic.com'){const h=await c.match(r);if(h)return h}
  try{const n=await fetch(r);if(n.ok||n.type==='opaque')c.put(r,n.clone());return n}catch(x){const h=await c.match(r,{ignoreSearch:own});if(h)return h;throw x}})())});
