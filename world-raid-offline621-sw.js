const CACHE='abyss-world-offline-build621';
const base=new URL('./',self.location.href);
const READY=new URL('__offline-ready621',base).href;
const key=url=>{const u=new URL(url,base);u.search='';u.hash='';return u.href;};
// Streaming media still belongs to the browser: range requests must not reuse
// a cached full response, and Cache.put cannot accept a 206 response.
const isMedia=url=>/\.(?:mp3|ogg|wav|m4a|aac|mp4|webm)$/i.test(new URL(url,base).pathname);
let pendingPreparation621=null;
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
async function prepareAssets621(input){
 const cache=await caches.open(CACHE);
 await cache.delete(READY);
 if(!Array.isArray(input)||!input.length||input.some(url=>typeof url!=='string'))return false;
 const urls=[...new Set(input)].map(u=>new URL(u,base)).filter(u=>u.origin===base.origin&&u.pathname.startsWith(base.pathname)&&!isMedia(u));
 if(!urls.length)return false;
 let index=0,failed=false;
 const worker=async()=>{while(!failed&&index<urls.length){const url=urls[index++];try{if(await cache.match(key(url)))continue;const response=await fetch(url.href,{cache:'reload'});if(response.status!==200)throw new Error('Asset unavailable');await cache.put(key(url),response);}catch{failed=true;}}};
 // Wait for all four workers to settle before reporting failure. Successful
// entries remain usable by retry, but no completion marker exists on failure.
 await Promise.all(Array.from({length:4},worker));
 if(failed)return false;
 await cache.put(READY,new Response(JSON.stringify({build:621,completedAt:Date.now(),count:urls.length}),{headers:{'content-type':'application/json'}}));
 return true;
}
self.addEventListener('message',event=>{
 if(event.data?.type==='worldRaidCacheStatus621'){
  event.waitUntil((async()=>{try{const response=await (await caches.open(CACHE)).match(READY),record=response?await response.json():null;event.ports[0]?.postMessage({ready:record?.build===621&&record.count>0,completedAt:record?.completedAt??0});}catch{event.ports[0]?.postMessage({ready:false});}})());return;
 }
 if(event.data?.type!=='prepareWorldRaid430')return;
 if(!pendingPreparation621)pendingPreparation621=prepareAssets621(event.data.urls).catch(()=>false).finally(()=>{pendingPreparation621=null;});
 const current=pendingPreparation621;
 event.waitUntil(current.then(ok=>event.ports[0]?.postMessage({ok})));
});
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
 if(r.headers.has('range')||r.destination==='audio'||r.destination==='video'||isMedia(u))return;
 if(r.mode==='navigate'){event.respondWith((async()=>{let cache;try{cache=await caches.open(CACHE);}catch{}const index=new URL('index.html',base).href;try{const response=await fetch(r);if(response.status===200&&cache)event.waitUntil(cache.put(index,response.clone()).catch(()=>{}));return response;}catch{return await cache?.match(index)||Response.error();}})());return;}
 if(!/\.(?:js|css|png|webp|gif|jpe?g|svg|woff2?)$/.test(u.pathname))return;
 event.respondWith((async()=>{let cache;try{cache=await caches.open(CACHE);const cached=await cache.match(key(u));if(cached)return cached;}catch{}const response=await fetch(r);if(response.status===200&&cache)event.waitUntil(cache.put(key(u),response.clone()).catch(()=>{}));return response;})());
});
