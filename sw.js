/* Tokat: internetsiz çalışma. Oyun dosyası her açılışta önce internetten denenir (yeni sürüm gelsin), yoksa önbellekten açılır. */
const CACHE='tokat-v2';
const DOSYALAR=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./muzik.mp3'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(DOSYALAR)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  /* sayfanın kendisi: önce ağ, olmazsa önbellek */
  if(r.mode==='navigate'||u.pathname.endsWith('/index.html')){
    e.respondWith(fetch(r).then(res=>{const k=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',k));return res}).catch(()=>caches.match('./index.html').then(m=>m||caches.match('./'))));return}
  /* diğerleri (ikonlar, yazı tipi): önce önbellek, yoksa ağdan alıp sakla */
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const k=res.clone();caches.open(CACHE).then(c=>c.put(r,k))}return res}).catch(()=>m)));
});
