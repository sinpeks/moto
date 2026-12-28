/* Синпекс Мото: кеш за брзо отворање и работа без интернет */
const V='sm-v3',S='sm-sliki';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).catch(()=>{}));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V&&n!==S).map(n=>caches.delete(n)))).then(cisti).then(()=>self.clients.claim()));});
const cisti=()=>caches.open(S).then(c=>c.keys().then(k=>k.length>900?Promise.all(k.slice(0,k.length-600).map(r=>c.delete(r))):0)).catch(()=>{});
const zemi=(r,o)=>fetch(r,o).then(res=>{if(res.ok&&res.status===200||res.type==='opaque'){const c=res.clone();caches.open(S).then(x=>x.put(r,c)).catch(()=>{});}return res;});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;
  const u=new URL(r.url);
  if(u.hostname.endsWith('script.google.com')||u.hostname.endsWith('googleusercontent.com'))return; // податоците секогаш свежи
  // страната: прво интернет (најнова верзија), ако нема – од кеш
  if(r.mode==='navigate'){
    e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok&&!/admin/.test(u.pathname)){const c=res.clone();caches.open(V).then(x=>x.put('./index.html',c));}return res;}).catch(()=>caches.match('./index.html').then(m=>m||caches.match('./'))));
    return;}
  const same=u.origin===location.origin,h=/\.[0-9a-f]{8}\.\w+$/.test(u.pathname);
  // со хаш во името: никогаш не се менуваат, веднаш од кеш
  if((same&&h)||u.hostname.includes('fonts.g')){e.respondWith(caches.match(r).then(m=>m||zemi(r)));return;}
  // слики од производите: веднаш од кеш, во позадина се проверува дали има нова
  if(same&&/\/img\d+\//.test(u.pathname)){e.respondWith(caches.match(r).then(m=>{const n=zemi(r,{cache:'no-cache'});if(m){n.catch(()=>{});return m;}return n;}));return;}
  if(same)e.respondWith(fetch(r,{cache:'no-cache'}).catch(()=>caches.match(r)));
});
