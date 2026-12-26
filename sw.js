const C='elina-v8';
const A=['./','index.html','manifest.webmanifest','icon.svg'];
self.addEventListener('install',e=>{
  e.waitUntil(
    caches.open(C)
      .then(c=>Promise.all(A.map(u=>fetch(u,{cache:'no-store'}).then(r=>{if(r.ok)return c.put(u,r);}).catch(()=>{}))))
      .then(()=>self.skipWaiting())
  );
});
self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys()
      .then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==self.location.origin)return;
  const isNav=e.request.mode==='navigate';
  const isAppFile=/\/(index\.html|manifest\.webmanifest|sw\.js)?$/.test(url.pathname)||url.pathname.endsWith('/');
  if(isNav||isAppFile){
    // Network-first, bypassing HTTP cache, so updates appear immediately.
    e.respondWith(
      fetch(e.request,{cache:'no-store'})
        .then(r=>{
          if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(isNav?'index.html':e.request,cp));}
          return r;
        })
        .catch(()=>caches.match(isNav?'index.html':e.request,{ignoreSearch:true})
          .then(m=>m||caches.match('index.html')))
    );
    return;
  }
  e.respondWith(
    fetch(e.request)
      .then(r=>{
        if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));}
        return r;
      })
      .catch(()=>caches.match(e.request,{ignoreSearch:true}))
  );
});
