const CACHE='abyss-world-offline-build694-preparation703-r13';
const base=new URL('./',self.location.href);
const READY=new URL('__offline-ready683',base).href;
const key=url=>{const u=new URL(url,base);u.search='';u.hash='';return u.href;};
// Streaming media still belongs to the browser: range requests must not reuse
// a cached full response, and Cache.put cannot accept a 206 response.
const isMedia=url=>/\.(?:mp3|ogg|wav|m4a|aac|mp4|webm)$/i.test(new URL(url,base).pathname);
// Online minigames fetch their large images while connected. Keep the shared
// menu artwork and all main-game/raid assets under the existing cache policy.
const ONLINE_MENU_IMAGES623=new Set([
 "./assets/runners587/cover.webp",
 "./assets/walls585/cover.webp",
 "./assets/chairs583/cover.webp",
 "./assets/sushi581/cover.webp",
 "./assets/lava580/cover.webp",
 "./assets/crane566/cover.webp",
 "./assets/hockey565/court.webp",
 "./assets/cart543/cover.webp",
 "./assets/bomb542/cover.webp",
 "./assets/tetra539/cover.webp",
 "./assets/hide538/cover.webp",
 "./assets/fishing525/cover.webp",
 "./assets/sumo523/cover.webp",
 "./assets/tower518/cover.webp",
 "./assets/quiz518/cover.webp",
 "./assets/luck507/stadium.png",
 "./assets/gorilla502/cover.png",
 "./assets/canal489/cover.png",
 "./assets/cabbage484/kitchen.png",
 "./assets/party462/monster-race.webp",
 "./assets/sugoroku463/cover.png",
 "./assets/lounge472/summoning-hall.png",
 "./assets/race453/gate.png",
 "./assets/race453/sand.png",
 "./assets/race456/turf.webp"
].map(path=>new URL(path,base).pathname));
function isOnlineOnlyImage623(value){
 try{
  const url=new URL(value,base);
  if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname)||ONLINE_MENU_IMAGES623.has(url.pathname))return false;
  const path=url.pathname.slice(base.pathname.length);
  return /^assets\/(?:bomb|cabbage|canal|cart|chairs|crane|elevator|fishing|gorilla|hide|hockey|lava|lounge|luck|party|quiz|race|ricochet|runners|sugoroku|sumo|sushi|tetra|tower|walls)[0-9]+\//.test(path)&&/\.(?:png|webp|gif|jpe?g|svg)$/i.test(path);
 }catch{return false;}
}
let pendingPreparation621=null,lastFailure622=null;
function diagnosticPath622(value){
 if(typeof value!=='string'||!value.trim())return '';
 try{const url=new URL(value,base);return url.origin===base.origin&&url.pathname.startsWith(base.pathname)?'./'+url.pathname.slice(base.pathname.length):'';}catch{return '';}
}
function diagnosticText622(value){
 if(typeof value!=='string')return '';
 return value.replace(/\b(?:set-cookie|cookie)\s*:\s*[^\r\n]*/gi,'[Cookie情報省略]').replace(/[\u0000-\u001f\u007f]/g,' ')
  .replace(/(?:https?:)?\/\/[^\s"'<>]+/gi,url=>diagnosticPath622(url)||'[URL省略]')
  .replace(/\S*[?#]\S*/g,token=>diagnosticPath622(token)||'[パラメーター省略]')
  .replace(/\b(?:bearer|basic)\s+\S+/gi,'[認証情報省略]')
  .replace(/(?:["']\s*)?\b(?:token|access_token|id_token|refresh_token|password|authorization|cookie|set-cookie|secret)\b(?:\s*["'])?\s*[:=]\s*(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\s;,}]+)/gi,'[認証情報省略]')
  .slice(0,320);
}
function diagnostic622(stage,error,{path='',status=null}={}){
 const name=error?.name;
 return {build:694,at:Date.now(),stage,path:diagnosticPath622(path),status:Number.isInteger(status)&&status>=0&&status<=599?status:null,name:typeof name==='string'&&/^[A-Za-z][A-Za-z0-9_.-]{0,79}$/.test(name)?name:'Error',message:diagnosticText622(typeof error?.message==='string'?error.message:String(error??''))};
}
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
async function prepareAssets622(input){
 let stage='cache-open',failure=null;
 const fail=(operation,error,details)=>{failure??=diagnostic622(operation,error,details);};
 try{
  const cache=await caches.open(CACHE);
  stage='marker-delete';await cache.delete(READY);
  stage='manifest-validate';
  if(!Array.isArray(input)||!input.length||input.some(url=>typeof url!=='string'))throw Object.assign(new Error('Expected a non-empty list of asset URLs'),{name:'ManifestFormatError'});
  stage='manifest-normalize';
  const urls=[...new Set(input)].map(u=>new URL(u,base)).filter(u=>u.origin===base.origin&&u.pathname.startsWith(base.pathname)&&!isMedia(u)&&!isOnlineOnlyImage623(u));
  if(!urls.length)throw Object.assign(new Error('No eligible assets within this game scope'),{name:'ManifestFormatError'});
  let index=0;
  const worker=async()=>{while(!failure&&index<urls.length){
   const url=urls[index++];let operation='asset-match',status=null;
   try{
    if(await cache.match(key(url)))continue;
    operation='asset-fetch';const response=await fetch(url.href,{cache:'reload'});status=response.status;
    if(status!==200){operation='asset-http';throw Object.assign(new Error(`HTTP ${status}`),{name:'HTTPError'});}
    operation='asset-put';await cache.put(key(url),response);
   }catch(error){fail(operation,error,{path:url.href,status});}
  }};
  // Preserve successful partial entries and settle all running workers before
  // replying. The first failure of this attempt is the only diagnostic kept.
  await Promise.all(Array.from({length:4},worker));
  if(!failure){stage='marker-put';await cache.put(READY,new Response(JSON.stringify({build:694,completedAt:Date.now(),count:urls.length}),{headers:{'content-type':'application/json'}}));}
 }catch(error){fail(stage,error,{path:stage.startsWith('marker-')?READY:''});}
 if(failure){lastFailure622=failure;return {ok:false,error:failure};}
 lastFailure622=null;return {ok:true};
}
self.addEventListener('message',event=>{
 if(event.data?.type==='worldRaidCacheStatus621'){
  event.waitUntil((async()=>{
   let stage='cache-open';
   try{
    const cache=await caches.open(CACHE);stage='marker-read';const response=await cache.match(READY);
    stage='marker-json';const record=response?await response.json():null,ready=record?.build===694&&record.count>0;
    if(ready)lastFailure622=null;
    event.ports[0]?.postMessage({ready,completedAt:record?.completedAt??0,lastFailure:lastFailure622});
   }catch(error){lastFailure622=diagnostic622(stage,error,{path:stage.startsWith('marker-')?READY:''});event.ports[0]?.postMessage({ready:false,error:lastFailure622});}
  })());return;
 }
 if(event.data?.type!=='prepareWorldRaid430')return;
 if(!pendingPreparation621)pendingPreparation621=prepareAssets622(event.data.urls).catch(error=>{lastFailure622=diagnostic622('preparation',error);return {ok:false,error:lastFailure622};}).finally(()=>{pendingPreparation621=null;});
 const current=pendingPreparation621;
 event.waitUntil(current.then(result=>event.ports[0]?.postMessage(result)));
});
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
 if(isOnlineOnlyImage623(u))return;
 if(u.pathname===new URL('gm-aurecia.html',base).pathname||u.pathname===new URL('gm-aurecia-654.html',base).pathname||/\.gm-aurecia\d+\.js$/.test(u.pathname))return;
 if(r.headers.has('range')||r.destination==='audio'||r.destination==='video'||isMedia(u))return;
 if(r.mode==='navigate'&&u.pathname!==base.pathname&&u.pathname!==new URL('index.html',base).pathname)return;
 if(r.mode==='navigate'){event.respondWith((async()=>{let cache;try{cache=await caches.open(CACHE);}catch{}const index=new URL('index.html',base).href;try{const response=await fetch(r);if(response.status===200&&cache)event.waitUntil(cache.put(index,response.clone()).catch(()=>{}));return response;}catch{return await cache?.match(index)||Response.error();}})());return;}
 if(!/\.(?:js|css|png|webp|gif|jpe?g|svg|woff2?)$/.test(u.pathname))return;
 event.respondWith((async()=>{let cache;try{cache=await caches.open(CACHE);const cached=await cache.match(key(u));if(cached)return cached;}catch{}const response=await fetch(r);if(response.status===200&&cache)event.waitUntil(cache.put(key(u),response.clone()).catch(()=>{}));return response;})());
});
