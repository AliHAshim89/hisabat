const C='hb-v18';const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
function save(req,res){if(res&&res.ok){const cl=res.clone();caches.open(C).then(c=>c.put(req,cl))}return res}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||/supabase\.co$/.test(u.hostname))return;
 if(e.request.mode==='navigate'){ // network first (3s), then cache: updates show on next open
  e.respondWith(new Promise(res=>{let done=false;const t=setTimeout(()=>{caches.match(e.request,{ignoreSearch:true}).then(h=>{if(h&&!done){done=true;res(h)}})},3000);
   fetch(e.request.url,{cache:'no-cache'}).then(r=>{save(e.request,r.clone());if(!done){done=true;clearTimeout(t);res(r)}}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>{if(!done){done=true;res(h||Response.error())}}))}));return}
 e.respondWith(caches.match(e.request).then(hit=>{const net=fetch(e.request).then(r=>{if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com/.test(u.hostname))save(e.request,r.clone());return r}).catch(()=>hit);return hit||net}))});
