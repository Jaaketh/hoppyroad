const C='hoppyroad-v4';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-512.png','https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'];
// Install: fetch fresh copies (bypass the browser's HTTP cache) so a new version never caches an old page.
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>
  fetch(new Request(u,{cache:'reload'})).then(r=>{if(r.ok)return c.put(u,r)}).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  if(new URL(r.url).searchParams.has('check'))return; // update checks always go straight to the network
  // The game page: always try the network first so updates show up right away; use the saved copy only offline.
  if(r.mode==='navigate'){
    e.respondWith(fetch(r.url,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put('./index.html',cp))}return res})
      .catch(()=>caches.match('./index.html').then(h=>h||caches.match('./'))));
    return}
  // Everything else (three.js, icon, fonts): saved copy first, network if missing.
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})));
});
