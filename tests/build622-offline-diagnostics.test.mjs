import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const workerSource=read('world-raid-offline622-sw.js'),transportSource=read('src/worldRaid/WorldRaidOfflineCache430.js'),controllerSource=read('src/worldRaid/OfflineReadiness621.js');
const BASE='https://example.test/game/',READY=BASE+'__offline-ready622',version='3.1.301-build622';
const clean=value=>JSON.parse(JSON.stringify(value));
const error=(name,message)=>Object.assign(new Error(message),{name});
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const makeStorage=()=>{const data=new Map();return {data,getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,String(value)),removeItem:key=>data.delete(key)};};

function loadWorker({fetcher=async()=>new Response('asset'),hooks={}}={}){
 const listeners=new Map(),entries=new Map(),fetches=[];
 const cache={
  async delete(key){if(hooks.delete)throw hooks.delete;return entries.delete(String(key));},
  async match(key){const cause=key===READY?hooks.markerRead:hooks.match;if(cause)throw cause;return entries.get(String(key))?.clone();},
  async put(key,response){const cause=key===READY?hooks.markerPut:hooks.put;if(cause)throw cause;assert.equal(response.bodyUsed,false);const body=await response.arrayBuffer();entries.set(String(key),new Response(body,{status:response.status,headers:response.headers}));},
 };
 const context=vm.createContext({URL,Response,Date,self:{location:{href:BASE+'world-raid-offline622-sw.js'},addEventListener:(name,handler)=>listeners.set(name,handler),skipWaiting:async()=>{},clients:{claim:async()=>{}}},caches:{async open(name){assert.equal(name,'abyss-world-offline-build622');if(hooks.open)throw hooks.open;return cache;}},fetch:async(url,options)=>{fetches.push(url);assert.equal(options.cache,'reload');return fetcher(url);}});
 vm.runInContext(workerSource,context);
 async function message(data){let pending,result;listeners.get('message')({data,ports:[{postMessage:value=>{result=value;}}],waitUntil:promise=>{pending=promise;}});await pending;return clean(result);}
 return {message,entries,fetches,hooks,prepare:urls=>message({type:'prepareWorldRaid430',urls}),inspect:()=>message({type:'worldRaidCacheStatus621'})};
}

function makeCard(){
 const fields=new Map(['build','at','stage','path','status','name','message'].map(name=>[name,{textContent:''}]));
 const detail={hidden:true,open:false,querySelector:selector=>fields.get(selector.match(/data-offline-failure-(\w+)622/)?.[1])};
 const label={textContent:''},button={disabled:true,textContent:'',addEventListener(type,fn){this[type]=fn;}};
 const card={dataset:{},isConnected:true,querySelector:selector=>selector==='[data-offline-failure622]'?detail:selector==='[data-offline-readiness-label621]'?label:selector==='[data-offline-readiness-retry621]'?button:null};
 return {card,detail,fields,label,button};
}

async function loadClient(options={}){
 const store=options.storage??makeStorage(),timers=new Map(),events={fetches:0,posts:0,closed:0,aborted:0},ui=makeCard();let id=0;
 const config={result:{ok:true},status:{ready:false},...options};
 class Channel{constructor(){this.port1={onmessage:null,close:()=>{events.closed++;}};this.port2={reply:value=>this.port1.onmessage?.({data:value})};}}
 const active={scriptURL:BASE+'world-raid-offline622-sw.js',postMessage(message,ports){events.posts++;if(config.postError)throw config.postError;if(config.postPending)return;Promise.resolve().then(()=>ports[0].reply(message.type==='worldRaidCacheStatus621'?config.status:config.result));}};
 const context=vm.createContext({console,URL,Response,Date,MessageChannel:Channel,localStorage:store,navigator:{onLine:true,serviceWorker:{ready:Promise.resolve({active})}},document:{baseURI:BASE+'index.html',querySelectorAll:()=>[ui.card]},window:{addEventListener(){}},AbortController:class{constructor(){this.signal={};}abort(){events.aborted++;}},fetch:async()=>{events.fetches++;if(config.fetchError)throw config.fetchError;if(config.fetchPending)return new Promise(()=>{});return new Response(config.manifest??JSON.stringify(['./index.html','./asset.png']),{status:config.manifestStatus??200});},setTimeout(callback,ms){const next=++id;timers.set(next,{callback,ms});return next;},clearTimeout:key=>timers.delete(key)});
 const transport=new vm.SourceTextModule(transportSource,{context});
 const art=new vm.SyntheticModule(['onlineAvatarVisual','onlineMagicCircleArt','monsterVisual','raidSpriteBase'],function(){for(const name of ['onlineAvatarVisual','onlineMagicCircleArt','monsterVisual','raidSpriteBase'])this.setExport(name,()=>null);},{context});
 await transport.link(()=>art);await transport.evaluate();
 const controller=new vm.SourceTextModule(controllerSource,{context});await controller.link(()=>transport);await controller.evaluate();
 return {transport:transport.namespace,controller:controller.namespace,config,store,ui,events,timers,active,fire(ms){const found=[...timers].find(([,t])=>t.ms===ms);assert.ok(found,'Expected '+ms+' ms timer');timers.delete(found[0]);found[1].callback();}};
}

test('HTTP failures retain a safe scoped path and exact status, settle workers, and clear after retry',async()=>{
 const held=deferred();let fail=true;
 const worker=loadWorker({fetcher:async url=>{if(url.includes('/bad.png')&&fail)return new Response('',{status:404});await held.promise;return new Response('asset');}});
 const urls=['https://user:password@example.test/game/bad.png?token=PRIVATE#secret','./a.png','./b.png','./c.png'];
 let settled=false;const first=worker.prepare(urls).then(value=>{settled=true;return value;}),second=worker.prepare(urls);
 await flush();assert.equal(settled,false);held.resolve();const result=await first;
 assert.deepEqual(await second,result);assert.equal(worker.fetches.length,4);assert.equal(result.ok,false);
 assert.equal(result.error.stage,'asset-http');assert.equal(result.error.path,'./bad.png');assert.equal(result.error.status,404);assert.equal(result.error.name,'HTTPError');assert.equal(result.error.build,622);assert.ok(result.error.at>0);
 assert.doesNotMatch(JSON.stringify(result),/password|PRIVATE|secret|user:/);assert.equal(worker.entries.has(READY),false);
 assert.deepEqual((await worker.inspect()).lastFailure,result.error);
 fail=false;assert.equal((await worker.prepare(urls)).ok,true);assert.equal(worker.fetches.length,5);
 const ready=await worker.inspect();assert.equal(ready.ready,true);assert.equal(ready.lastFailure,null);
});

test('network exceptions retain their name without leaking query, credentials or foreign URLs',async()=>{
 const worker=loadWorker({fetcher:async()=>{throw error('TypeError','Failed to fetch https://user:password@example.test/game/a.png?token=PRIVATE#hidden https://other.test/private?secret=HIDDEN Authorization: Bearer SECRET');}});
 const result=await worker.prepare(['./a.png?token=PRIVATE']);
 assert.equal(result.error.stage,'asset-fetch');assert.equal(result.error.name,'TypeError');assert.equal(result.error.status,null);assert.equal(result.error.path,'./a.png');
 assert.match(result.error.message,/Failed to fetch/);assert.doesNotMatch(JSON.stringify(result),/password|PRIVATE|HIDDEN|SECRET|other\.test|user:/);
});

test('JSON credential fields and complete Cookie headers are redacted by both worker and client',async()=>{
 const samples=['{"access_token":"TEST_SECRET_123"}','{"password":"TEST_PASSWORD_123"}',"{'refresh_token': 'TEST_REFRESH_123'}",'Cookie: session=TEST_ONE; private_session=TEST_TWO','Set-Cookie: session=TEST_ONE; token=TEST_TWO; Path=/','{"Cookie":"session=TEST_ONE; private_session=TEST_TWO"}'];
 const client=await loadClient();
 for(const message of samples){
  const sanitized=client.transport.normalizeOfflineFailure622({stage:'cache-open',path:'',name:'TypeError',message});assert.equal(sanitized.path,'');assert.doesNotMatch(sanitized.message,/TEST_/,message);
  const worker=loadWorker({fetcher:async()=>{throw error('TypeError',message);}}),result=await worker.prepare(['./a.png']);assert.doesNotMatch(result.error.message,/TEST_/,message);
 }
});

test('cache open, old marker removal, matching, asset writes and completion writes keep their own stage',async()=>{
 for(const [hook,stage,path] of [['open','cache-open',''],['delete','marker-delete','./__offline-ready622'],['match','asset-match','./a.png'],['put','asset-put','./a.png'],['markerPut','marker-put','./__offline-ready622']]){
  const worker=loadWorker({hooks:{[hook]:error('QuotaExceededError','The quota has been exceeded.')}}),result=await worker.prepare(['./a.png']);
  assert.equal(result.ok,false,hook);assert.equal(result.error.stage,stage,hook);assert.equal(result.error.path,path,hook);assert.equal(result.error.name,'QuotaExceededError',hook);assert.equal(result.error.status,hook==='put'?200:null,hook);assert.equal(worker.entries.has(READY),false,hook);
 }
});

test('readiness inspection reports cache and marker failures instead of silently treating them as an empty cache',async()=>{
 const worker=loadWorker({hooks:{open:error('SecurityError','Cache storage is disabled')}});
 assert.equal((await worker.inspect()).error.stage,'cache-open');delete worker.hooks.open;
 worker.hooks.markerRead=error('UnknownError','read failed');assert.equal((await worker.inspect()).error.stage,'marker-read');delete worker.hooks.markerRead;
 worker.entries.set(READY,new Response('{invalid json'));const result=await worker.inspect();assert.equal(result.ready,false);assert.equal(result.error.stage,'marker-json');assert.equal(result.error.name,'SyntaxError');
});

test('worker preserves media exclusion, validates inputs and keeps the previous fetch handler byte-identical',async()=>{
 const worker=loadWorker();assert.equal((await worker.prepare([])).error.stage,'manifest-validate');
 assert.equal((await worker.prepare(['http://[invalid'])).error.stage,'manifest-normalize');
 assert.equal((await worker.prepare(['./index.html','./song.mp3','https://elsewhere.test/a.png'])).ok,true);assert.deepEqual(worker.fetches,[BASE+'index.html']);
 const marker="self.addEventListener('fetch',event=>{";assert.equal(workerSource.slice(workerSource.indexOf(marker)),read('world-raid-offline621-sw.js').split(marker).map((part,index)=>index?marker+part:part).slice(1).join(''));
});

test('transport propagates worker diagnostics, preserves shared attempts, and does not invent a quota cause',async()=>{
 const failure={build:622,at:1000,stage:'asset-http',path:BASE+'a.png?v=123#x',status:503,name:'HTTPError',message:'HTTP 503',privateSave:{gold:123}};
 const client=await loadClient({result:{ok:false,error:failure}}),first=client.transport.prepareOfflineCache430(),second=client.transport.prepareOfflineCache430();assert.equal(first,second);
 await assert.rejects(first,cause=>{assert.equal(cause.offlineFailure622.path,'./a.png');assert.equal(cause.offlineFailure622.status,503);assert.match(cause.message,/HTTP 503/);assert.equal(cause.offlineFailure622.privateSave,undefined);return true;});
 assert.equal(client.events.fetches,1);assert.equal(client.events.posts,1);assert.equal(client.timers.size,0);
 client.config.result={ok:false};await assert.rejects(client.transport.prepareOfflineCache430(),cause=>{assert.equal(cause.offlineFailure622.stage,'preparation');assert.doesNotMatch(cause.message,/容量が不足/);return true;});
 client.config.result={ok:true};assert.equal((await client.transport.prepareOfflineCache430()).reload,true);
 assert.match(client.transport.offlineFailureMessage622({name:'QuotaExceededError',status:null,stage:'asset-put'}),/容量が不足/);
});

test('manifest HTTP, fetch and JSON failures report the correct stage and keep fetch targets separate from private data',async()=>{
 for(const [options,stage,status] of [[{manifestStatus:404},'manifest-http',404],[{fetchError:error('TypeError','Failed to fetch')},'manifest-fetch',null],[{manifest:'bad json'},'manifest-json',200],[{manifest:'{}'},'manifest-validate',200]]){
  const client=await loadClient(options);await assert.rejects(client.transport.prepareOfflineCache430(),cause=>{assert.equal(cause.offlineFailure622.stage,stage);assert.equal(cause.offlineFailure622.status,status);assert.equal(cause.offlineFailure622.path,'./world-raid-offline622-assets.json');return true;});assert.equal(client.events.posts,0);
 }
});

test('timeouts and postMessage exceptions keep diagnostics and still close channels and abort pending requests',async()=>{
 const post=await loadClient({postPending:true}),running=post.transport.prepareOfflineCache430();await flush();post.fire(120000);await assert.rejects(running,cause=>cause.offlineFailure622.stage==='worker-timeout'&&cause.offlineFailure622.name==='TimeoutError');assert.equal(post.events.closed,1);
 const fetch=await loadClient({fetchPending:true}),pending=fetch.transport.prepareOfflineCache430();await flush();fetch.fire(15000);await assert.rejects(pending,cause=>cause.offlineFailure622.stage==='manifest-fetch'&&cause.offlineFailure622.name==='TimeoutError');assert.equal(fetch.events.aborted,1);
 const blocked=await loadClient({postError:error('DataCloneError','The worker message could not be sent')});await assert.rejects(blocked.transport.prepareOfflineCache430(),cause=>cause.offlineFailure622.stage==='worker-message');assert.equal(blocked.events.closed,1);
 const inspect=await loadClient({status:{ready:false,error:{stage:'cache-open',name:'SecurityError',message:'denied'}}});await assert.rejects(inspect.transport.offlineCacheState621(),cause=>cause.offlineFailure622.name==='SecurityError');
});

test('the controller persists only the latest sanitized failure and clears it on successful readiness',async()=>{
 const client=await loadClient(),{controller:ns,transport,store}=client;store.setItem('save-fixture','KEEP');store.setItem('abyss-dominion-asset-version',version);
 let next=1;const createFailure=()=>Object.assign(new Error('failed'),{offlineFailure622:{build:622,at:next,stage:'asset-http',path:BASE+'a.png?token=PRIVATE',status:404,name:'HTTPError',message:'HTTP 404',userData:'DO NOT STORE'}});
 const controller=ns.createOfflineReadiness621({version,storage:store,inspect:async()=>({supported:true,ready:false}),prepare:async()=>{throw createFailure();}});
 await controller.check();next=2;await controller.retry();
 const recorded=JSON.parse(store.getItem(ns.OFFLINE_FAILURE_KEY622));assert.equal(recorded.at,2);assert.equal(recorded.path,'./a.png');assert.equal(recorded.userData,undefined);assert.doesNotMatch(JSON.stringify(recorded),/PRIVATE|DO NOT STORE/);
 const returned=controller.getState();returned.lastFailure.path='tampered';assert.equal(controller.getState().lastFailure.path,'./a.png');
 const reloaded=ns.createOfflineReadiness621({version,storage:store,online:()=>false,inspect:async()=>({supported:true,ready:false})});assert.equal(reloaded.getState().lastFailure.at,2);await reloaded.check();assert.equal(reloaded.getState().phase,'waiting');
 const ready=ns.createOfflineReadiness621({version,storage:store,inspect:async()=>({supported:true,ready:true,completedAt:3})});await ready.check();assert.equal(ready.getState().lastFailure,null);assert.equal(store.getItem(ns.OFFLINE_FAILURE_KEY622),null);assert.equal(store.getItem('save-fixture'),'KEEP');assert.equal(store.getItem('abyss-dominion-asset-version'),version);
 const normalized=transport.normalizeOfflineFailure622({stage:'asset-fetch',path:'https://elsewhere.test/private?password=SECRET',name:'<script>',message:'Authorization: Bearer SECRET',privateSave:'KEEP OUT'});assert.equal(normalized.path,'');assert.equal(normalized.name,'Error');assert.doesNotMatch(JSON.stringify(normalized),/SECRET|KEEP OUT|elsewhere/);
});

test('storage refusal leaves diagnostic details readable in Settings, collapsed by default, and success hides them',async()=>{
 const denied={getItem(){throw Error('denied');},setItem(){throw Error('denied');},removeItem(){throw Error('denied');}};
 const client=await loadClient({storage:denied,result:{ok:false,error:{build:622,at:1730000000000,stage:'asset-put',path:'./a.png?token=PRIVATE',status:200,name:'QuotaExceededError',message:'The quota has been exceeded.'}}});
 const controller=client.controller.startOfflineReadiness621({version});await controller.check();
 assert.equal(controller.getState().phase,'error');assert.equal(client.ui.detail.hidden,false);assert.equal(client.ui.detail.open,false);assert.equal(client.ui.fields.get('path').textContent,'./a.png');assert.equal(client.ui.fields.get('name').textContent,'QuotaExceededError');assert.match(client.ui.fields.get('stage').textContent,/asset-put/);assert.match(client.ui.fields.get('at').textContent,/日本時間/);assert.match(client.ui.label.textContent,/容量が不足/);
 client.ui.detail.open=true;client.config.result={ok:true};await controller.retry();assert.equal(controller.getState().lastFailure,null);assert.equal(client.ui.detail.hidden,true);assert.equal(client.ui.detail.open,false);
 const settings=read('src/ui/screens/SettingsScreen.js'),css=read('src/Styles/build622-offline-diagnostics.css');assert.match(settings,/<details[^>]*data-offline-failure622 hidden>/);assert.doesNotMatch(settings,/<details[^>]*data-offline-failure622[^>]*\bopen\b/);assert.match(css,/overflow-wrap:\s*anywhere/);assert.doesNotMatch(css,/position:\s*(?:absolute|fixed)/);
});

test('a disposed older attempt cannot replace the failure of the current controller',async()=>{
 const client=await loadClient(),ns=client.controller,gate=deferred();
 const old=ns.createOfflineReadiness621({version:'old',storage:client.store,inspect:async()=>({supported:true,ready:false}),prepare:()=>gate.promise});const first=old.check();await flush();old.dispose();
 const next=ns.createOfflineReadiness621({version,storage:client.store,inspect:async()=>({supported:true,ready:false}),prepare:async()=>{throw Object.assign(new Error('current'),{offlineFailure622:{stage:'asset-http',path:'./new.png',status:404,name:'HTTPError',message:'HTTP 404',at:20}});}});await next.check();
 gate.reject(error('TypeError','old failure'));await first;assert.equal(JSON.parse(client.store.getItem(ns.OFFLINE_FAILURE_KEY622)).path,'./new.png');
});
