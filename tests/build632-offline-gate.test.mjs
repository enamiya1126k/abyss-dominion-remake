import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('world-raid-offline632-sw.js'),old=read('world-raid-offline631-sw.js');
const base='https://game.test/abyss/',gate=base+'src/chapterThree/ChapterThreeGate632.js';
function fixture(){
 const handlers={},stores=new Map();let online=true;
 const cacheFor=name=>{if(!stores.has(name))stores.set(name,new Map());const store=stores.get(name);return {match:async key=>store.get(String(key))?.clone(),put:async(key,r)=>store.set(String(key),r.clone()),delete:async key=>store.delete(String(key))};};
 const ctx={URL,Response,Date,Set,Array,Promise,Error,self:{location:{href:base+'world-raid-offline632-sw.js'},addEventListener:(type,fn)=>handlers[type]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}},caches:{open:async name=>cacheFor(name)},fetch:async r=>{if(!online)throw Error('offline');return new Response('cached:'+String(r.url??r));}};
 vm.runInNewContext(source,ctx);
 async function message(data){let task,result;handlers.message({data,ports:[{postMessage:m=>result=m}],waitUntil:p=>task=p});await task;return result;}
 async function request(url,mode='cors'){let response;handlers.fetch({request:{method:'GET',url,mode,headers:{has:()=>false}},respondWith:p=>response=p,waitUntil:()=>{}});return(await response).text();}
 return {stores,cacheFor,message,request,online:v=>online=v,handlers};
}
test('worker implementation differs only by release identity',()=>{
 assert.equal(source,old.replaceAll('build631','build632').replaceAll('__offline-ready631','__offline-ready632').replaceAll('build:631','build:632').replaceAll('record?.build===631','record?.build===632'));
 const assets=JSON.parse(read('world-raid-offline632-assets.json')),prior=JSON.parse(read('world-raid-offline631-assets.json'));
 assert.deepEqual(assets,[...prior,'./src/chapterThree/ChapterThreeGate632.js']);
});
test('old readiness marker does not masquerade as new readiness; new gate and boot work offline after complete preparation',async()=>{
 const f=fixture(),oldCache=f.cacheFor('abyss-world-offline-build631');
 await oldCache.put(base+'__offline-ready631',new Response(JSON.stringify({build:631,count:1178,completedAt:1})));
 assert.equal((await f.message({type:'worldRaidCacheStatus621'})).ready,false);
 assert.equal((await f.message({type:'prepareWorldRaid430',urls:['./index.html','./src/main.js','./src/chapterThree/ChapterThreeGate632.js']})).ok,true);
 assert.equal((await f.message({type:'worldRaidCacheStatus621'})).ready,true);
 f.online(false);
 assert.equal(await f.request(gate+'?v=3.1.311-build632'),'cached:'+gate);
 assert.equal(await f.request(base,'navigate'),'cached:'+base+'index.html');
 assert.ok(await oldCache.match(base+'__offline-ready631'));
});
test('failed preparation is not ready, and external API traffic is not intercepted',async()=>{
 const f=fixture();f.online(false);
 assert.equal((await f.message({type:'prepareWorldRaid430',urls:['./src/chapterThree/ChapterThreeGate632.js']})).ok,false);
 assert.equal((await f.message({type:'worldRaidCacheStatus621'})).ready,false);
 f.handlers.fetch({request:{method:'POST',url:base+'api/chapter-three/gm-auth',headers:{has:()=>false}},respondWith:()=>assert.fail('POST intercepted')});
 f.handlers.fetch({request:{method:'GET',url:'https://other.test/x.js',headers:{has:()=>false}},respondWith:()=>assert.fail('foreign request intercepted')});
});
