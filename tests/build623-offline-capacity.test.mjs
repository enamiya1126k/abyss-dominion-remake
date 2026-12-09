import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';

const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const source=read('world-raid-offline623-sw.js'),previous=read('world-raid-offline622-sw.js');
const BASE='https://example.test/game/';
const families=['bomb','cabbage','canal','cart','chairs','crane','elevator','fishing','gorilla','hide','hockey','lava','lounge','luck','party','quiz','race','ricochet','runners','sugoroku','sumo','sushi','tetra','tower','walls'];
const menuImages=[
 './assets/runners587/cover.webp','./assets/walls585/cover.webp','./assets/chairs583/cover.webp','./assets/sushi581/cover.webp','./assets/lava580/cover.webp',
 './assets/crane566/cover.webp','./assets/hockey565/court.webp','./assets/cart543/cover.webp','./assets/bomb542/cover.webp','./assets/tetra539/cover.webp',
 './assets/hide538/cover.webp','./assets/fishing525/cover.webp','./assets/sumo523/cover.webp','./assets/tower518/cover.webp','./assets/quiz518/cover.webp',
 './assets/luck507/stadium.png','./assets/gorilla502/cover.png','./assets/canal489/cover.png','./assets/cabbage484/kitchen.png','./assets/party462/monster-race.webp',
 './assets/sugoroku463/cover.png','./assets/lounge472/summoning-hall.png','./assets/race453/gate.png','./assets/race453/sand.png','./assets/race456/turf.webp',
];
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const deferred=()=>{let resolve;const promise=new Promise(done=>{resolve=done;});return {promise,resolve};};

function loadWorker({workerSource=source,build=623,fetcher=async url=>new Response('network:'+url),putFailure=null,capacityBytes=Infinity}={}){
 const handlers=new Map(),entries=new Map(),sizes=new Map(),fetches=[],opens=[],puts=[],deletes=[];let usedBytes=0;
 const readyKey=BASE+'__offline-ready'+build;
 const cache={
  async match(url){return entries.get(String(url))?.clone();},
  async delete(url){const key=String(url);deletes.push(key);usedBytes-=sizes.get(key)??0;sizes.delete(key);return entries.delete(key);},
  async put(url,response){const key=String(url);if(putFailure?.(key))throw Object.assign(new Error('The quota has been exceeded.'),{name:'QuotaExceededError'});assert.equal(response.bodyUsed,false);const body=await response.arrayBuffer(),nextSize=usedBytes-(sizes.get(key)??0)+body.byteLength;if(nextSize>capacityBytes)throw Object.assign(new Error('The quota has been exceeded.'),{name:'QuotaExceededError'});usedBytes=nextSize;sizes.set(key,body.byteLength);entries.set(key,new Response(body,{status:response.status,headers:response.headers}));puts.push(key);},
 };
 const context=vm.createContext({URL,Response,Date,self:{location:{href:BASE+`world-raid-offline${build}-sw.js`},addEventListener:(name,callback)=>handlers.set(name,callback),skipWaiting:async()=>{},clients:{claim:async()=>{}}},caches:{async open(name){assert.equal(name,'abyss-world-offline-build'+build);opens.push(name);return cache;}},fetch:async(value,options)=>{const url=typeof value==='string'?value:value.url;fetches.push(url);return fetcher(url,options);}});
 vm.runInContext(workerSource,context);
 async function message(data){let pending,result;handlers.get('message')({data,ports:[{postMessage:value=>{result=value;}}],waitUntil:promise=>{pending=promise;}});await pending;return JSON.parse(JSON.stringify(result));}
 async function request(url,{method='GET',mode='cors',destination='image',headers={}}={}){
  let response=null;const waits=[];
  handlers.get('fetch')({request:{url:new URL(url,BASE).href,method,mode,destination,headers:new Headers(headers)},respondWith:promise=>{response=promise;},waitUntil:promise=>waits.push(promise)});
  if(!response)return {intercepted:false};
  const result=await response;await Promise.all(waits);return {intercepted:true,response:result};
 }
 return {context,entries,fetches,opens,puts,deletes,readyKey,request,get usedBytes(){return usedBytes;},isExcluded:context.isOnlineOnlyImage623,prepare:urls=>message({type:'prepareWorldRaid430',urls}),inspect:()=>message({type:'worldRaidCacheStatus621'})};
}

test('only numbered directories in the 25 online-game families exclude images',()=>{
 const worker=loadWorker();
 for(const family of families){
  for(const extension of ['png','webp','gif','jpg','jpeg','svg','PNG'])assert.equal(worker.isExcluded(`./assets/${family}999/level.${extension}?v=623#frame`),true,family+'.'+extension);
  for(const extension of ['js','css','json','woff','woff2','mp3','mp4'])assert.equal(worker.isExcluded(`./assets/${family}999/data.${extension}`),false,family+'.'+extension);
 }
 for(const path of ['./assets/newfamily999/scene.png','./assets/canal/scene.png','./assets/canal501extra/scene.png','./assets/online/raid/boss.png','./assets/monsters/hero/attack.png','./assets/magic-circles/raid.png','./assets/ui/home.png','./src/canal/View489.js','../assets/canal501/scene.png','https://elsewhere.test/game/assets/canal501/scene.png'])assert.equal(worker.isExcluded(path),false,path);
});

test('all 21 covers and four shared lobby images remain cacheable even with query or fragment',()=>{
 const worker=loadWorker();assert.equal(menuImages.length,25);assert.equal(new Set(menuImages).size,25);
 for(const path of menuImages){assert.equal(worker.isExcluded(path),false,path);assert.equal(worker.isExcluded(new URL(path+'?v=next#thumb',BASE)),false,path);}
 assert.equal(worker.isExcluded('./assets/canal501/countdown-medallion.png'),true);
 assert.equal(worker.isExcluded('./assets/luck512/another-stadium.png'),true,'Only exact exceptions are retained');
});

test('the generated manifest changes only the excluded image entries and retains every code and JSON entry',()=>{
 const worker=loadWorker(),old=JSON.parse(read('world-raid-offline622-assets.json')),current=JSON.parse(read('world-raid-offline623-assets.json'));
 const expected=old.filter(path=>!worker.isExcluded(path));assert.deepEqual(current,expected,'Existing ordering and query strings are preserved');
 const retained=new Set(current);for(const path of old.filter(path=>/\.(?:js|css|html|json)(?:[?#]|$)/i.test(path)))assert.equal(retained.has(path),true,path);
 for(const path of menuImages)assert.equal(retained.has(path),true,path);
 const shared=old.filter(path=>/^\.\/assets\/(?:monsters|magic-circles|ui)\//.test(path));assert.equal(shared.length,58);for(const path of shared)assert.equal(retained.has(path),true,path);
 assert.equal(old.length,1497);assert.equal(current.length,1159);assert.equal(old.length-current.length,338);
});

test('old broad manifests cannot download or store online-only images in the new worker',async()=>{
 const worker=loadWorker(),old=JSON.parse(read('world-raid-offline622-assets.json'));
 const result=await worker.prepare(old);assert.equal(result.ok,true);
 assert.equal(worker.fetches.some(path=>worker.isExcluded(path)),false);assert.equal([...worker.entries.keys()].some(path=>worker.isExcluded(path)),false);
 assert.equal((await worker.inspect()).ready,true);
 const record=await worker.entries.get(worker.readyKey).clone().json();assert.equal(record.build,623);assert.equal(record.count,1159);
 for(const path of menuImages)assert.equal(worker.entries.has(new URL(path,BASE).href),true,path);
 assert.equal(worker.entries.has(BASE+'assets/runners602/SOURCES.json'),true,'Metadata is preserved even in excluded image directories');
});

test('the observed canal image quota error cannot block basic preparation after exclusion',async()=>{
 const failing=url=>url.endsWith('/assets/canal501/countdown-medallion.png'),capacityBytes=160,fetcher=async url=>new Response('x'.repeat(failing(url)?256:8));
 const urls=['./index.html','./assets/canal501/countdown-medallion.png','./assets/canal489/cover.png','./src/worldRaid/runtime430/online-server/src/WorldRaidBattle428.js','./assets/online/raid/boss.png'];
 const old=loadWorker({workerSource:previous,build:622,fetcher,capacityBytes}),before=await old.prepare(urls);
 assert.equal(before.ok,false);assert.equal(before.error.stage,'asset-put');assert.equal(before.error.status,200);assert.equal(before.error.name,'QuotaExceededError');assert.equal(old.entries.has(old.readyKey),false);
 const current=loadWorker({fetcher,capacityBytes});assert.equal((await current.prepare(urls)).ok,true);assert.equal(current.fetches.some(failing),false);assert.equal((await current.inspect()).ready,true);assert.ok(current.usedBytes<=capacityBytes);
});

test('excluded runtime images bypass cache lookup and writes while ordinary assets still render and cache',async()=>{
 const worker=loadWorker(),excluded=BASE+'assets/canal501/countdown-medallion.png';worker.entries.set(excluded,new Response('old cached image'));
 const bypass=await worker.request(excluded+'?v=623');assert.equal(bypass.intercepted,false);assert.equal(worker.opens.length,0);assert.equal(worker.puts.length,0);assert.equal(worker.fetches.length,0);
 for(const path of ['./assets/canal489/cover.png','./assets/race453/gate.png','./assets/online/raid/boss.png','./assets/monsters/hero/attack.png','./assets/magic-circles/raid.png','./assets/ui/home.png','./assets/unknown623/new.png','./src/canal/View489.js','./src/Styles/build489-canal.css']){
  const result=await worker.request(path+'?v=623');assert.equal(result.intercepted,true,path);assert.equal(result.response.status,200);assert.equal(await result.response.text(),'network:'+new URL(path+'?v=623',BASE).href);assert.equal(worker.entries.has(new URL(path,BASE).href),true,path);
 }
});

test('media/range bypass and the navigation fallback are unchanged',async()=>{
 const worker=loadWorker();
 for(const [path,options] of [['./song.mp3',{}],['./clip.webm',{}],['./sound.bin',{destination:'audio'}],['./video.bin',{destination:'video'}],['./assets/ui/a.png',{headers:{range:'bytes=0-10'}}]])assert.equal((await worker.request(path,options)).intercepted,false,path);
 const fetchStart="self.addEventListener('fetch',event=>{",current=source.slice(source.indexOf(fetchStart)).replace(' if(isOnlineOnlyImage623(u))return;\n','');assert.equal(current,previous.slice(previous.indexOf(fetchStart)),'Only the new early bypass changes the fetch handler');
 const online=await worker.request('./',{mode:'navigate',destination:'document'});assert.equal(online.intercepted,true);assert.equal(worker.entries.has(BASE+'index.html'),true);
 const offline=loadWorker({fetcher:async()=>{throw new TypeError('offline');}});offline.entries.set(BASE+'index.html',new Response('saved shell'));const restored=await offline.request('./',{mode:'navigate',destination:'document'});assert.equal(await restored.response.text(),'saved shell');
});

test('four workers settle, share concurrent preparation, and reuse partial entries after a retained failure',async()=>{
 const gate=deferred();let fail=true,active=0,maximum=0;
 const worker=loadWorker({fetcher:async url=>{active++;maximum=Math.max(maximum,active);try{if(url.endsWith('/assets/online/raid/bad.png')&&fail)return new Response('',{status:503});await gate.promise;return new Response('asset');}finally{active--;}}});
 const urls=['./assets/canal501/countdown-medallion.png','./assets/online/raid/bad.png','./assets/ui/a.png','./assets/ui/b.png','./assets/ui/c.png','./src/last.js'];
 let settled=false;const first=worker.prepare(urls).then(value=>{settled=true;return value;}),second=worker.prepare(urls);await flush();assert.equal(settled,false);assert.ok(maximum<=4);assert.equal(worker.fetches.length,4);gate.resolve();
 const result=await first;assert.deepEqual(await second,result);assert.equal(result.ok,false);assert.equal(result.error.path,'./assets/online/raid/bad.png');assert.equal(result.error.status,503);assert.equal(result.error.build,623);assert.equal(worker.entries.has(worker.readyKey),false);
 fail=false;const before=worker.fetches.length;assert.equal((await worker.prepare(urls)).ok,true);assert.equal(worker.fetches.length-before,2,'Only the failed and not-yet-attempted retained assets need fetching');assert.equal((await worker.inspect()).lastFailure,null);
});

test('retained asset capacity failures remain visible and never produce a false ready marker',async()=>{
 const worker=loadWorker({putFailure:url=>url.endsWith('/assets/online/raid/boss.png')});
 const result=await worker.prepare(['./index.html','./assets/online/raid/boss.png','./assets/canal501/countdown-medallion.png']);assert.equal(result.ok,false);assert.equal(result.error.name,'QuotaExceededError');assert.equal(result.error.path,'./assets/online/raid/boss.png');assert.equal((await worker.inspect()).ready,false);assert.equal(worker.entries.has(worker.readyKey),false);
});

test('ticket artwork warmup is unchanged and completion wording describes basic data',()=>{
 const helper=read('src/worldRaid/WorldRaidOfflineCache430.js'),body=helper.slice(helper.indexOf('export function warmTicketImages430'));
 assert.equal(crypto.createHash('sha256').update(body).digest('hex'),'fa1d55ded3127ec6bf1adad01df3cb49085bb459aa2f87fca97eab775360082f');
 assert.match(helper,/world-raid-offline627-sw\.js/);assert.match(helper,/world-raid-offline627-assets\.json/);assert.match(helper,/OFFLINE_BUILD622=627/);
 const controller=read('src/worldRaid/OfflineReadiness621.js');assert.match(controller,/基本データの準備ができています。/);assert.doesNotMatch(controller,/message:'ゲームデータの準備ができています。'/);assert.match(controller,/offlineFailure622\?\?\{build:627/);
});
