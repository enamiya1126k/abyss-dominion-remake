import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const controllerSource=read('src/worldRaid/OfflineReadiness621.js');
const cacheSource=read('src/worldRaid/WorldRaidOfflineCache430.js');
const workerSource=read('world-raid-offline621-sw.js');
const version='3.1.300-build621';
const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
const storage=initial=>{const map=new Map(Object.entries(initial??{}));return {map,getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,String(value)),removeItem:key=>map.delete(key)};};
async function loadController(){
 const context=vm.createContext({console,setTimeout,clearTimeout});
 const module=new vm.SourceTextModule(controllerSource,{context});
 await module.link(()=>new vm.SyntheticModule(['prepareOfflineCache430','offlineCacheState621','normalizeOfflineFailure622','offlineFailureMessage622'],function(){this.setExport('prepareOfflineCache430',()=>{throw Error('Unexpected default preparation');});this.setExport('offlineCacheState621',()=>{throw Error('Unexpected default inspection');});this.setExport('normalizeOfflineFailure622',value=>value??null);this.setExport('offlineFailureMessage622',()=> 'オフライン用データを保存できません。');},{context}));
 await module.evaluate();return module.namespace;
}

test('a failed attempt stays incomplete and the same version retries on the next startup',async()=>{
 const ns=await loadController(),store=storage({'abyss-dominion-asset-version':version,'save-fixture':'KEEP'}),phases=[];let calls=0;
 const first=ns.createOfflineReadiness621({version,storage:store,inspect:async()=>({supported:true,ready:false}),prepare:async()=>{calls++;throw Error('Network failed');}});
 first.subscribe(state=>phases.push(state.phase));await first.check();
 assert.equal(first.getState().phase,'error');assert.equal(store.getItem(ns.OFFLINE_READY_KEY621),null);assert.equal(calls,1);
 const second=ns.createOfflineReadiness621({version,storage:store,inspect:async()=>({supported:true,ready:false}),prepare:async()=>{calls++;return {reload:true};},now:()=>1234});
 await second.check();assert.equal(calls,2);assert.equal(second.getState().phase,'ready');
 assert.deepEqual(JSON.parse(store.getItem(ns.OFFLINE_READY_KEY621)),{version,completedAt:1234});
 assert.equal(store.getItem('abyss-dominion-asset-version'),version);assert.equal(store.getItem('save-fixture'),'KEEP');
 assert.deepEqual(phases,['idle','checking','preparing','error']);
});

test('cache completion is authoritative, including offline startup and lost cache recovery',async()=>{
 const ns=await loadController(),store=storage({[ns.OFFLINE_READY_KEY621]:JSON.stringify({version,completedAt:100})});let calls=0;
 const cached=ns.createOfflineReadiness621({version,storage:store,online:()=>false,inspect:async()=>({supported:true,ready:true,completedAt:100}),prepare:async()=>{calls++;return {reload:true};}});
 await cached.check();assert.equal(cached.getState().phase,'ready');assert.equal(calls,0);
 const lost=ns.createOfflineReadiness621({version,storage:store,inspect:async()=>({supported:true,ready:false}),prepare:async()=>{calls++;return {reload:true};}});
 await lost.check();assert.equal(lost.getState().phase,'ready');assert.equal(calls,1,'A localStorage ready record cannot hide a missing cache marker');
 const newer=ns.createOfflineReadiness621({version:'next-build',storage:store,inspect:async()=>({supported:true,ready:false}),prepare:async()=>{calls++;return {reload:true};}});
 await newer.check();assert.equal(JSON.parse(store.getItem(ns.OFFLINE_READY_KEY621)).version,'next-build');
});

test('offline waiting resumes on connection and simultaneous retry calls share one preparation',async()=>{
 const ns=await loadController(),done=deferred();let connected=false,calls=0;
 const controller=ns.createOfflineReadiness621({version,storage:storage(),online:()=>connected,inspect:async()=>({supported:true,ready:false}),prepare:()=>{calls++;return done.promise;}});
 await controller.check();assert.equal(controller.getState().phase,'waiting');assert.equal(calls,0);
 connected=true;const first=controller.connectionChanged();await flush();
 assert.equal(controller.getState().phase,'preparing');const second=controller.retry(),third=controller.check();
 assert.equal(first,second);assert.equal(first,third);assert.equal(calls,1);
 done.resolve({reload:true});await first;assert.equal(controller.getState().phase,'ready');
});

test('reconnection during a failing in-flight request queues exactly one retry',async()=>{
 const ns=await loadController(),first=deferred();let connected=true,calls=0;
 const controller=ns.createOfflineReadiness621({version,storage:storage(),online:()=>connected,inspect:async()=>({supported:true,ready:false}),prepare:()=>{calls++;return calls===1?first.promise:Promise.resolve({reload:true});}});
 const pending=controller.check();await flush();connected=false;void controller.connectionChanged();assert.equal(controller.getState().phase,'waiting');
 connected=true;void controller.connectionChanged();void controller.connectionChanged();
 first.reject(Error('Earlier connection failed'));await pending;await flush();
 assert.equal(calls,2);assert.equal(controller.getState().phase,'ready');
});

test('unsupported storage, denied localStorage and ambiguous completion cannot report false readiness',async()=>{
 const ns=await loadController();let prepared=0;
 const unsupported=ns.createOfflineReadiness621({version,storage:storage(),inspect:async()=>({supported:false,ready:false}),prepare:async()=>{prepared++;return {reload:true};}});
 await unsupported.check();assert.equal(unsupported.getState().phase,'unsupported');assert.equal(prepared,0);
 const denied={getItem(){throw Error('denied');},setItem(){throw Error('quota');},removeItem(){throw Error('denied');}};
 const good=ns.createOfflineReadiness621({version,storage:denied,inspect:async()=>({supported:true,ready:false}),prepare:async()=>({reload:true})});
 await good.check();assert.equal(good.getState().phase,'ready','Successful cache preparation does not require localStorage access');
 const unknown=ns.createOfflineReadiness621({version,storage:storage(),inspect:async()=>({supported:true,ready:false}),prepare:async()=>undefined});
 await unknown.check();assert.equal(unknown.getState().phase,'error');
});

test('disposing an older controller prevents its later failure from clearing newer completion',async()=>{
 const ns=await loadController(),store=storage(),pending=deferred();
 const older=ns.createOfflineReadiness621({version:'old',storage:store,inspect:async()=>({supported:true,ready:false}),prepare:()=>pending.promise});
 const running=older.check();await flush();older.dispose();
 const next=ns.createOfflineReadiness621({version,storage:store,inspect:async()=>({supported:true,ready:true,completedAt:456})});
 await next.check();pending.reject(Error('old request'));await running;
 assert.equal(JSON.parse(store.getItem(ns.OFFLINE_READY_KEY621)).version,version);
});

async function loadTransport({response={ok:true},workerResult={ok:true},script='world-raid-offline626-sw.js',unsupported=false,fetchPending=false,postPending=false}={}){
 const timers=new Map(),events={fetches:0,posts:[],closed:0,aborted:0};let timerId=0;
 const channels=[];
 class Channel {constructor(){this.port1={onmessage:null,close:()=>events.closed++};this.port2={reply:data=>this.port1.onmessage?.({data})};channels.push(this);}}
 const active={scriptURL:'https://example.test/game/'+script,postMessage(message,ports){events.posts.push(message);if(!postPending)Promise.resolve().then(()=>ports[0].reply(message.type==='worldRaidCacheStatus621'?{ready:true,completedAt:789}:workerResult));}};
 const context=vm.createContext({console,MessageChannel:Channel,navigator:unsupported?{}:{serviceWorker:{ready:Promise.resolve({active})}},AbortController:class {constructor(){this.signal={};}abort(){events.aborted++;}},fetch:async()=>{events.fetches++;if(fetchPending)return new Promise(()=>{});return {...response,json:async()=>['./index.html','./src/main.js']};},setTimeout(callback,ms){const id=++timerId;timers.set(id,{callback,ms});return id;},clearTimeout:id=>timers.delete(id)});
 const module=new vm.SourceTextModule(cacheSource,{context});
 await module.link(()=>new vm.SyntheticModule(['onlineAvatarVisual','onlineMagicCircleArt','monsterVisual','raidSpriteBase'],function(){for(const key of ['onlineAvatarVisual','onlineMagicCircleArt','monsterVisual','raidSpriteBase'])this.setExport(key,()=>null);},{context}));await module.evaluate();
 return {api:module.namespace,timers,events,channels,active,fire(ms){const entry=[...timers.values()].find(t=>t.ms===ms);assert.ok(entry,'Expected timer '+ms);entry.callback();}};
}

test('ticket and background preparation share one actual transport and errors allow another attempt',async()=>{
 const fixture=await loadTransport({postPending:true}),{api,events,channels}=fixture;
 const first=api.prepareOfflineCache430(),second=api.prepareOfflineCache430();assert.equal(first,second);await flush();
 assert.equal(events.fetches,1);assert.equal(events.posts.length,1);channels.at(-1).port2.reply({ok:false});
 await assert.rejects(first,/保存できません/);assert.equal(fixture.timers.size,0);
 const again=api.prepareOfflineCache430();await flush();assert.equal(events.fetches,2);channels.at(-1).port2.reply({ok:true});
 assert.equal((await again).reload,true);assert.equal(fixture.timers.size,0);
});

test('transport timeouts release channels and in-flight slots, and reject the wrong worker',async()=>{
 const post=await loadTransport({postPending:true});const attempt=post.api.prepareOfflineCache430();await flush();post.fire(120000);await assert.rejects(attempt,/タイムアウト/);assert.equal(post.events.closed,1);assert.equal(post.timers.size,0);
 const fetch=await loadTransport({fetchPending:true});const waiting=fetch.api.prepareOfflineCache430();await flush();fetch.fire(15000);await assert.rejects(waiting,/取得できません/);assert.equal(fetch.events.aborted,1);assert.equal(fetch.events.posts.length,0);
 const old=await loadTransport({script:'world-raid-offline620-sw.js'});await assert.rejects(old.api.prepareOfflineCache430(),/再読み込み/);assert.equal(old.events.fetches,0);
 const unsupported=await loadTransport({unsupported:true});assert.equal((await unsupported.api.prepareOfflineCache430()).reload,false);assert.equal((await unsupported.api.offlineCacheState621()).supported,false);
 const ready=await loadTransport();assert.equal((await ready.api.offlineCacheState621()).ready,true);assert.equal(ready.events.fetches,0);
});

function loadWorker(fetcher=async()=>new Response('ok')){
 const listeners=new Map(),entries=new Map(),fetches=[],events=[];
 const cache={async match(url){return entries.get(String(url))?.clone();},async put(url,response){events.push('put:'+url);entries.set(String(url),response.clone());},async delete(url){events.push('delete:'+url);return entries.delete(String(url));}};
 const self={location:{href:'https://example.test/game/world-raid-offline621-sw.js'},addEventListener:(type,callback)=>listeners.set(type,callback),skipWaiting:async()=>{},clients:{claim:async()=>{}}};
 const context=vm.createContext({self,URL,Response,Date,caches:{open:async name=>{assert.equal(name,'abyss-world-offline-build621');return cache;}},fetch:async url=>{fetches.push(url);return fetcher(url);}});
 new vm.Script(workerSource).runInContext(context);
 function message(data){let waiting,reply;listeners.get('message')({data,ports:[{postMessage:data=>{reply=data;}}],waitUntil:p=>{waiting=p;}});return Promise.resolve(waiting).then(()=>reply);}
 return {message,entries,fetches,events,listeners,readyKey:'https://example.test/game/__offline-ready621'};
}

test('worker marks completion only after every asset succeeds, reuses partial cache and coalesces concurrent clients',async()=>{
 const gate=deferred();let failing=true;
 const worker=loadWorker(async url=>{if(url.endsWith('bad.png')&&failing)return new Response('',{status:500});await gate.promise;return new Response('asset');});
 const urls=['./bad.png','./a.png','./b.png','./c.png'];let settled=false;
 const first=worker.message({type:'prepareWorldRaid430',urls}).then(value=>{settled=true;return value;});
 const same=worker.message({type:'prepareWorldRaid430',urls});await flush();
 assert.equal(settled,false,'Failure waits for other outstanding workers');assert.equal(worker.entries.has(worker.readyKey),false);
 gate.resolve();assert.equal((await first).ok,false);assert.equal((await same).ok,false);assert.equal(worker.fetches.length,4);
 assert.equal((await worker.message({type:'worldRaidCacheStatus621'})).ready,false);
 failing=false;assert.equal((await worker.message({type:'prepareWorldRaid430',urls})).ok,true);
 assert.equal(worker.fetches.length,5,'Retry only fetches the missing asset');assert.equal(worker.entries.has(worker.readyKey),true);
 assert.equal((await worker.message({type:'worldRaidCacheStatus621'})).ready,true);
 worker.entries.clear();assert.equal((await worker.message({type:'worldRaidCacheStatus621'})).ready,false,'Cache loss also loses completion');
});

test('worker keeps media and foreign assets out of offline preparation and preserves the prior fetch behavior',async()=>{
 const worker=loadWorker();const result=await worker.message({type:'prepareWorldRaid430',urls:['./index.html','./src/main.js?v=new','./theme.mp3','https://other.test/image.png']});
 assert.equal(result.ok,true);assert.equal(worker.fetches.length,2);assert.ok(worker.entries.has('https://example.test/game/src/main.js'));assert.equal(worker.entries.has('https://example.test/game/theme.mp3'),false);
 const previous=read('world-raid-offline620-sw.js'),marker="self.addEventListener('fetch',event=>{";
 assert.equal(workerSource.slice(workerSource.indexOf(marker)),previous.slice(previous.indexOf(marker)),'Navigation, cache fallback and Safari range handling remain byte-identical');
});

test('notifications stay outside layout, announce phases politely and have a permanent settings retry entry',()=>{
 const css=read('src/Styles/build621-offline-status.css'),settings=read('src/ui/screens/SettingsScreen.js');
 assert.match(css,/#offline-readiness621\s*\{[^}]*position:\s*fixed;[^}]*pointer-events:\s*none;/s);
 assert.match(css,/#offline-readiness621 button\s*\{[^}]*pointer-events:\s*auto;/s);
 assert.match(controllerSource,/setAttribute\('aria-live','polite'\)/);assert.doesNotMatch(controllerSource,/\.focus\(|role','dialog'/);
 assert.match(settings,/data-offline-readiness621/);assert.match(settings,/data-offline-readiness-retry621 disabled/);
});
