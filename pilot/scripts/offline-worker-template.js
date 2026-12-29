// Generated per release. No activation during a running old version.
const PREFIX='aurora-pwa-v1-';
const CACHE=PREFIX+MANIFEST.version;
const BASE=self.location.origin;
const entries=new Map(MANIFEST.entries.map(entry=>[entry.url,entry]));
const URLFor=path=>new URL(path,BASE).href;
const MARKER=URLFor('/.aurora-package-ready-'+MANIFEST.version);
let task=null;
async function verifiedFetch(entry){
 const response=await fetch(URLFor(entry.url),{cache:'no-store',credentials:'same-origin',redirect:'error'});
 if(!response.ok||response.type==='opaque')throw Error('Arquivo indisponível: '+entry.url);
 const data=await response.clone().arrayBuffer();
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('');
 if(data.byteLength!==entry.bytes||hash!==entry.sha256)throw Error('Versão incompatível: '+entry.url);
 return response;
}
async function ready(cache){
 if(!await cache.match(MARKER))return false;
 for(const entry of MANIFEST.entries)if(!await cache.match(URLFor(entry.url))){await cache.delete(MARKER);return false;}
 return true;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 for(const entry of MANIFEST.entries.filter(e=>e.shell))await cache.put(URLFor(entry.url),await verifiedFetch(entry));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // An old active worker is replaced only when no old controlled client remains.
 for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(!['GET','HEAD'].includes(req.method)||url.origin!==BASE)return;
 if(req.mode==='navigate'&&(url.pathname==='/'||url.pathname==='/index.html')){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);
   if(await ready(cache))return await cache.match(URLFor('/index.html'));
   try{await fetch(URLFor('/offline-manifest.json'),{cache:'no-store'});return await cache.match(URLFor('/index.html'));}catch{return await cache.match(URLFor('/offline.html'));}
  })());return;
 }
 const entry=entries.get(url.pathname);if(!entry)return;
 // The game deliberately preflights its real GLBs using HEAD before import.
 // A verified cached GET contains the same SHA and length, so answer HEAD
 // locally without fabricating a model or requiring a network connection.
 if(req.method==='HEAD'){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);let local=await cache.match(URLFor(entry.url));
   try{if(!local){local=await verifiedFetch(entry);await cache.put(URLFor(entry.url),local.clone()).catch(()=>{});}
    const headers=new Headers(local.headers);headers.set('content-length',String(entry.bytes));headers.delete('content-encoding');return new Response(null,{status:200,headers});
   }catch{return new Response(null,{status:503});}})());return;
 }
 event.respondWith((async()=>{const cache=await caches.open(CACHE);const local=await cache.match(URLFor(entry.url));if(local)return local;
  try{const response=await verifiedFetch(entry);await cache.put(URLFor(entry.url),response.clone()).catch(()=>{});return response;}catch{return new Response('Recurso indisponível nesta versão. Reconecte e atualize.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}
 })());
});
self.addEventListener('message',event=>{
 const msg=event.data||{},port=event.ports?.[0];if(!port)return;
 const reply=x=>port.postMessage({...x,version:MANIFEST.version});
 if(msg.type==='STATUS'){event.waitUntil((async()=>{const cache=await caches.open(CACHE);reply({type:'STATUS',ready:await ready(cache),bytes:MANIFEST.packs[0].bytes});})());return;}
 if(msg.type==='CANCEL'){if(task)task.cancelled=true;reply({type:'CANCELLED'});return;}
 if(msg.type==='CLEAR_PACK'){if(task){reply({type:'ERROR',message:'Cancele primeiro a preparação em andamento.'});return;}event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.delete(MARKER);for(const entry of MANIFEST.entries.filter(e=>!e.shell))await cache.delete(URLFor(entry.url));reply({type:'CLEARED',ready:false});})());return;}
 if(msg.type==='PREPARE'){
  if(task){reply({type:'ERROR',message:'Já existe uma preparação em andamento.'});return;}
  const active=task={cancelled:false};
  event.waitUntil((async()=>{const cache=await caches.open(CACHE),added=[];let bytes=0;
   try{for(const entry of MANIFEST.entries){if(active.cancelled)throw Error('Preparação cancelada.');const url=URLFor(entry.url);if(!await cache.match(url)){await cache.put(url,await verifiedFetch(entry));added.push(url);}bytes+=entry.bytes;reply({type:'PROGRESS',bytes,total:MANIFEST.packs[0].bytes});}
    if(active.cancelled)throw Error('Preparação cancelada.');await cache.put(MARKER,new Response(MANIFEST.version));reply({type:'READY',ready:true,bytes});
   }catch(e){for(const url of added)await cache.delete(url);await cache.delete(MARKER);reply({type:'ERROR',message:String(e.message||e)});}finally{task=null;}
  })());
 }
});
