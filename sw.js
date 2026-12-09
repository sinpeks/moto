/* Синпекс Мото – Моја гаража: кеш за брзо отворање и работа без интернет */
const V='sm-v2';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).catch(()=>{}));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.hostname.endsWith('script.google.com')||u.hostname.endsWith('googleusercontent.com'))return; // податоците секогаш свежи
  // страната: прво интернет (најнова верзија), ако нема – од кеш
  if(r.mode==='navigate'){
    e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put('./index.html',c));return res;}).catch(()=>caches.match('./index.html').then(m=>m||caches.match('./'))));
    return;}
  // слики во a/ имаат хаш во името – не се менуваат, па прво од кеш
  const same=u.origin===location.origin;
  if((same&&u.pathname.includes('/a/'))||u.hostname.includes('fonts.g')){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(r,c));}return res;})));
    return;}
  if(same)e.respondWith(fetch(r,{cache:'no-cache'}).catch(()=>caches.match(r)));
});
