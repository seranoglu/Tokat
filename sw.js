/* Tokat: internetsiz çalışma. Oyun dosyası her açılışta önce internetten denenir (yeni sürüm gelsin), yoksa önbellekten açılır. */
const CACHE='tokat-v3';
const DOSYALAR=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./muzik.mp3','./muzik2.mp3'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(DOSYALAR)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  /* müzik: Safari ses dosyasını parça parça (Range) ister; önbellekteki dosyadan istenen parçayı 206 ile ver */
  const rng=r.headers.get('range');
  if(rng&&u.pathname.endsWith('.mp3')){
    e.respondWith(caches.match(u.pathname.endsWith('/muzik.mp3')?'./muzik.mp3':r.url).then(async m=>{
      if(!m)return fetch(r);const buf=await m.arrayBuffer(),n=buf.byteLength,mm=/bytes=(\d*)-(\d*)/.exec(rng)||[];
      let a=mm[1]?parseInt(mm[1]):0,b=mm[2]?parseInt(mm[2]):n-1;if(!mm[1]&&mm[2]){a=n-parseInt(mm[2]);b=n-1}b=Math.min(b,n-1);
      return new Response(buf.slice(a,b+1),{status:206,statusText:'Partial Content',headers:{'Content-Type':'audio/mpeg','Content-Range':`bytes ${a}-${b}/${n}`,'Content-Length':String(b-a+1),'Accept-Ranges':'bytes'}})}).catch(()=>fetch(r)));return}
  /* sayfanın kendisi: önce ağ, olmazsa önbellek */
  if(r.mode==='navigate'||u.pathname.endsWith('/index.html')){
    e.respondWith(fetch(r).then(res=>{const k=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',k));return res}).catch(()=>caches.match('./index.html').then(m=>m||caches.match('./'))));return}
  /* diğerleri (ikonlar, yazı tipi): önce önbellek, yoksa ağdan alıp sakla */
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const k=res.clone();caches.open(CACHE).then(c=>c.put(r,k))}return res}).catch(()=>m)));
});
