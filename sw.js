// Faz o app abrir sem internet. Rede primeiro (pega versão nova); sem rede, usa a cópia guardada.
// Os pacotes .bin quem guarda é a própria página.
const CACHE='galpao-casca';
const FILES=['./','./manifest.webmanifest','./versao.json','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('.bin'))return;
  const guardada=()=>caches.open(CACHE).then(c=>c.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?c.match('./'):undefined)));
  const rede=fetch(q,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(q,k)))}return r});
  // internet ruim: depois de 4 s usa a cópia guardada
  const espera=new Promise(r=>setTimeout(r,4000)).then(guardada).then(r=>r||rede);
  e.respondWith(Promise.race([rede,espera]).catch(()=>guardada().then(r=>r||Response.error())));
});
