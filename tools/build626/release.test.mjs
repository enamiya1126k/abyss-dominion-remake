import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';

const ROOT=new URL('../../',import.meta.url);
const read=path=>fs.readFileSync(new URL(path,ROOT),'utf8');
const sha256=value=>createHash('sha256').update(value).digest('hex');
const baseline=JSON.parse(read('tools/build626/fixtures/release625.json'));
const changed=JSON.parse(read('tools/build626/changed-modules.json'));
const html=read('index.html');
const imports=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
const entryScript=[...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)]
 .map(match=>match[1]).find(source=>source.includes('const ASSET_VERSION'));
const VERSION='3.1.305-build626',PREVIOUS='3.1.304-build625';
const WORKER='world-raid-offline626-sw.js';
const SCROLL_MODULE='./src/ui/EquipmentScroll625.js';
assert.ok(entryScript,'The production application boot script is required');

test('All four release modules and every historical alias share Build626',()=>{
 assert.equal(changed.length,4);
 assert.deepEqual([...changed].sort(),Object.keys(baseline.aliasSuffixes).sort());
 const assets=new Set(JSON.parse(read('world-raid-offline626-assets.json')).map(path=>path.replace(/^\.\//,'').split('?')[0]));
 for(const path of changed){
  const base='./'+path,target=base+'?v='+VERSION;
  assert.equal(imports[base],target,path+' unversioned alias');
  assert.equal(imports[target],target,path+' canonical self-alias');
  for(const suffix of baseline.aliasSuffixes[path]??[])assert.equal(imports[base+suffix],target,'Historical alias '+base+suffix);
  for(const [alias,value]of Object.entries(imports))if(alias.split('?')[0]===base)assert.equal(value,target,alias);
  assert.ok(assets.has(path),path+' is available offline');
 }
 const changedBases=new Set(changed.map(path=>'./'+path));
 const unchanged=Object.fromEntries(Object.entries(imports).filter(([alias])=>!changedBases.has(alias.split('?')[0])));
 assert.equal(Object.keys(unchanged).length,2279);
 assert.equal(Object.keys(unchanged).length,baseline.unchangedImportMapCount);
 assert.equal(sha256(JSON.stringify(unchanged)),baseline.unchangedImportMapSha256,'All unrelated module identities remain untouched');
});

test('Config changes only the application version and retains the save key, schema and balance values',()=>{
 const config=read('src/core/config.js');assert.match(config,/APP_VERSION="3\.1\.305"/);
 assert.equal(sha256(config.replace('APP_VERSION="3.1.305"','APP_VERSION="3.1.304"')),baseline.sourceHashes['src/core/config.js']);
});

function offlineWorkerContext(){
 const context=vm.createContext({URL,self:{location:{href:'https://example.test/abyss-dominion-remake/'+WORKER},addEventListener(){}}});
 new vm.Script(read(WORKER),{filename:WORKER}).runInContext(context);
 return context;
}

test('Offline manifest keeps all 1161 assets byte-identical to Build625',()=>{
 const before=read('world-raid-offline625-assets.json'),after=read('world-raid-offline626-assets.json');
 assert.equal(sha256(after),baseline.assetSha256);assert.equal(after,before);
 const assets=JSON.parse(after);assert.equal(assets.length,1161);assert.equal(assets.length,baseline.assetCount);
 const kept=new Set(assets);assert.equal(baseline.retainedMenuImages.length,25);
 for(const path of baseline.retainedMenuImages)assert.ok(kept.has(path),path+' keeps the offline menu appearance');
 assert.ok(kept.has(SCROLL_MODULE),'Build625 scroll helper remains available offline');
 const context=offlineWorkerContext();
 for(const path of assets)assert.equal(context.isOnlineOnlyImage623(path),false,path+' remains eligible for this cache');
});

test('Worker, cache transport and readiness change only release identities, preserving the Build625 cache policy',()=>{
 const worker=read(WORKER).replaceAll('build626','build625').replaceAll('__offline-ready626','__offline-ready625').replaceAll('build:626','build:625').replaceAll('record?.build===626','record?.build===625');
 assert.equal(sha256(worker),baseline.identitySourceHashes['world-raid-offline625-sw.js']);
 const transport=read('src/worldRaid/WorldRaidOfflineCache430.js').replace('const OFFLINE_BUILD622=626;','const OFFLINE_BUILD622=625;').replaceAll('world-raid-offline626-','world-raid-offline625-').replaceAll('Build 626','Build 625');
 assert.equal(sha256(transport),baseline.identitySourceHashes['src/worldRaid/WorldRaidOfflineCache430.js']);
 const readiness=read('src/worldRaid/OfflineReadiness621.js').replace('build:626','build:625');
 assert.equal(sha256(readiness),baseline.identitySourceHashes['src/worldRaid/OfflineReadiness621.js']);
});

test('Canonical module URLs and manifest paths address the same keys in the new cache namespace',()=>{
 const context=offlineWorkerContext();assert.equal(vm.runInContext('CACHE',context),'abyss-world-offline-build626');
 assert.equal(vm.runInContext('READY',context),'https://example.test/abyss-dominion-remake/__offline-ready626');
 const key=path=>vm.runInContext('key('+JSON.stringify(path)+')',context);
 for(const path of changed)assert.equal(key('./'+path+'?v='+VERSION),key('./'+path),path);
 assert.equal(key(SCROLL_MODULE+'?v='+VERSION),key(SCROLL_MODULE));
});

test('All 311 existing stylesheets retain their exact URLs and order without additions',()=>{
 const links=[...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map(match=>match[1]);
 assert.equal(baseline.stylesheetUrls.length,311);assert.equal(links.length,311);
 assert.deepEqual(links,baseline.stylesheetUrls);
 assert.equal(sha256(JSON.stringify(links)),baseline.stylesheetUrlsSha256);
});

test('All 27 retained source files, including scroll, recovery, balance and CSS, remain byte-identical',()=>{
 const retained=Object.keys(baseline.sourceHashes).filter(path=>path!=='src/core/config.js');assert.equal(retained.length,27);
 for(const path of retained)assert.equal(sha256(read(path)),baseline.sourceHashes[path],path);
 const bases=new Set(retained.map(path=>'./'+path));
 const identities=Object.fromEntries(Object.entries(imports).filter(([alias])=>bases.has(alias.split('?')[0])));
 assert.deepEqual(identities,baseline.retainedAliases);
});

function functionSpan(source,name){
 const match=new RegExp('^(?:async )?function '+name+'\\(','m').exec(source);assert.ok(match,name);
 const following=/^(?:(?:async )?function |const |let |window\.addEventListener\(|setSaveProtectionHandler621\()/m.exec(source.slice(match.index+match[0].length));
 return [match.index,following?match.index+match[0].length+following.index:source.length];
}
function functionText(source,name){const [start,end]=functionSpan(source,name);return source.slice(start,end);}
function withoutFunctions(source,names){
 for(const name of names){const [start,end]=functionSpan(source,name);source=source.slice(0,start)+source.slice(end);}
 return source;
}

test('Main source outside showContextGuide is byte-identical to the published Build625',()=>{
 assert.deepEqual(baseline.approvedMainFunctions,['showContextGuide']);
 assert.equal(sha256(withoutFunctions(read('src/main.js'),baseline.approvedMainFunctions)),baseline.mainOutsideScopeSha256);
});

test('Guide markup, progress, dismiss and confirm behavior are unchanged outside the narrow scroll condition',()=>{
 const current=functionText(read('src/main.js'),'showContextGuide');
 const addition=' const equipmentPage=node?.closest(".equipment-screen-v2 .equipment-page");\n';
 assert.ok(current.includes(addition),'The target equipment scroller is detected');
 const normalized=current.replace(addition,'').replace('if(node&&!(equipmentPage?.scrollTop>0)&&','if(node&&');
 assert.notEqual(normalized,current);
 assert.equal(normalized,baseline.oldShowContextGuide);
});

function previousBootIdentities(value){
 return value.replace('const ASSET_VERSION = "3.1.305";','const ASSET_VERSION = "3.1.304";')
  .replace('const ASSET_BUILD = "build626";','const ASSET_BUILD = "build625";')
  .replaceAll('world-raid-offline626-sw.js','world-raid-offline625-sw.js');
}

test('The full HTML outside the import map and the boot script change only release identities',()=>{
 const match=/<script type="importmap">([\s\S]*?)<\/script>/.exec(html);assert.ok(match);
 const start=match.index+match[0].indexOf(match[1]),end=start+match[1].length;
 const outside=html.slice(0,start)+'IMPORT_MAP'+html.slice(end);
 assert.equal(sha256(previousBootIdentities(outside)),baseline.indexOutsideImportMapSha256);
 assert.equal(sha256(previousBootIdentities(entryScript)),baseline.bootSha256);
});

test('All changed modules, the actual entry script and the worker compile',()=>{
 for(const path of changed)assert.doesNotThrow(()=>new vm.SourceTextModule(read(path),{identifier:path}),path);
 assert.doesNotThrow(()=>new vm.SourceTextModule(entryScript,{identifier:'Build626 production boot'}));
 const worker=read(WORKER);assert.match(worker,/abyss-world-offline-build626/);
 assert.doesNotThrow(()=>new vm.Script(worker,{filename:WORKER}));
});

const settle=async()=>{for(let i=0;i<20;i++)await new Promise(resolve=>setImmediate(resolve));};
async function boot(previous,{gate=true,delayActivation=false,delayGate=false,readinessPending=false,serviceWorker=true}={}){
 const base='https://example.test/abyss-dominion-remake/';
 const saveKey=read('src/core/config.js').match(/SAVE_KEY="([^"]+)"/)[1];
 const saved=JSON.stringify({schemaVersion:84,player:{gold:4028366,currentFloor:36},party:['one','two','three','four'],
  activeBattle:{turn:7,manualEndgameChallenge:true,specialBattleType:'emergency',preludeChoiceId:'manifest100',trialAdaptation415:{version:1,tier:'manifest100',units:{one:{hp:12345}}}},
  onlineParty:{pendingRewards:['unclaimed-result'],processedBattleEventIds:['completed-1']}});
 const preserved=new Map([[saveKey,saved],['abyss-test-pending-result','unclaimed'],[saveKey+':writer621','existing-writer-marker'],['unrelated-preference','keep']]);
 const stored=new Map([...preserved,['abyss-dominion-asset-version',previous]]);
 const events={order:[],deleted:[],unregistered:[],registered:[],imported:[],gateCalls:0,readiness:[],writes:[],removed:[],warnings:[]};
 const caches={async keys(){events.order.push('cache-keys');return ['abyss-world-offline-build625','unrelated-app'];},async delete(name){events.order.push('delete:'+name);events.deleted.push(name);return true;}};
 const listeners=new Set(),timers=new Set();
 const worker={
  controller:{scriptURL:base+(delayActivation?'world-raid-offline625-sw.js':WORKER)},
  async getRegistrations(){return [base,base+'other-app/'].map(scope=>({scope,async unregister(){events.unregistered.push(scope);events.order.push('unregister:'+scope);return true;}}));},
  async register(url,options){events.registered.push({url,scope:options.scope,updateViaCache:options.updateViaCache});events.order.push('register:'+url);return {};},
  addEventListener(name,listener){assert.equal(name,'controllerchange');listeners.add(listener);},
  removeEventListener(name,listener){assert.equal(name,'controllerchange');listeners.delete(listener);},
 };
 let resolveGate;
 const pendingGate=delayGate?new Promise(resolve=>{resolveGate=resolve;}):null;
 const window={caches,__abyssBootComplete:false};
 const context=vm.createContext({URL,window,caches,document:{baseURI:base},location:{href:base},navigator:serviceWorker?{serviceWorker:worker}:{},
  console:{warn(...args){events.warnings.push(args.map(String).join(' '));}},
  setTimeout(callback,ms){const timer=setTimeout(callback,ms);timers.add(timer);return timer;},clearTimeout(timer){timers.delete(timer);clearTimeout(timer);},
  localStorage:{getItem:key=>stored.get(key)??null,setItem(key,value){events.writes.push(key);events.order.push('write:'+key);stored.set(key,String(value));},removeItem(key){events.removed.push(key);stored.delete(key);},clear(){events.removed.push('*');stored.clear();}},
 });
 const module=new vm.SourceTextModule(entryScript,{context,identifier:'Build626 actual entry',async importModuleDynamically(specifier){
  events.imported.push(specifier);events.order.push('import:'+specifier);
  const recovery=specifier.includes('/SaveRecovery621.js'),main=specifier.includes('/src/main.js'),readiness=specifier.includes('/OfflineReadiness621.js');
  assert.ok(recovery||main||readiness,'Unexpected boot dependency '+specifier);
  const names=recovery?['prepareSaveStartup621']:readiness?['startOfflineReadiness621']:[];
  const dependency=new vm.SyntheticModule(names,function(){
   if(recovery)this.setExport('prepareSaveStartup621',async()=>{events.gateCalls++;events.order.push('gate:start');const result=pendingGate?await pendingGate:gate;events.order.push('gate:'+result);return result;});
   if(main)events.order.push('main:evaluated');
   if(readiness)this.setExport('startOfflineReadiness621',options=>{events.readiness.push({...options});events.order.push('readiness:start');return readinessPending?new Promise(()=>{}):Promise.resolve();});
  },{context});await dependency.link(()=>{});await dependency.evaluate();return dependency;
 }});
 try{
  await module.link(()=>{});await module.evaluate();await settle();
  if(delayActivation){
   assert.equal(events.imported.length,0,'The old worker must be replaced before importing even the save gate');assert.equal(events.gateCalls,0);assert.equal(window.__abyssBootComplete,false);assert.equal(listeners.size,1);
   events.order.push('activate:build626');worker.controller={scriptURL:base+WORKER};for(const listener of [...listeners])listener();await settle();
  }
  if(delayGate){
   assert.equal(events.gateCalls,1);assert.equal(events.imported.length,1);assert.ok(events.imported[0].includes('/SaveRecovery621.js'));
   assert.equal(events.readiness.length,0);assert.equal(window.__abyssBootComplete,false,'A pending writer gate cannot be treated as success');
   resolveGate(gate);await settle();
  }
  assert.equal(window.__abyssBootComplete,true,'Successful and protected startups both complete their own UI');
  assert.equal(listeners.size,0);assert.equal(timers.size,0);
  assert.deepEqual(events.removed,[],'Never remove saved progress, claims, writer markers or results');
  for(const [key,value]of preserved)assert.equal(stored.get(key),value,'Preserve '+key);
  return {events,stored,base,context};
 }finally{for(const timer of timers)clearTimeout(timer);}
}

test('A protected startup completes recovery without importing gameplay or starting offline work',async()=>{
 const {events,context}=await boot(VERSION,{gate:false,delayGate:true});
 assert.equal(events.gateCalls,1);assert.equal(events.imported.length,1);assert.ok(events.imported[0].includes('/SaveRecovery621.js'));
 assert.deepEqual(events.readiness,[]);assert.equal(context.__abyssMainUrl483,undefined);assert.deepEqual(events.writes,[]);
});

test('Upgrade waits for worker takeover, then writer approval, then game, then readiness while preserving saves',async()=>{
 const {events,stored,base}=await boot(PREVIOUS,{delayActivation:true,delayGate:true});
 assert.deepEqual(events.deleted,['abyss-world-offline-build625']);assert.deepEqual(events.unregistered,[base]);
 assert.deepEqual(events.registered,[{url:'./'+WORKER,scope:'./',updateViaCache:'none'}]);
 assert.equal(events.imported.filter(path=>path.includes('/src/main.js')).length,1);assert.ok(events.imported.includes(base+'src/main.js?v='+VERSION));
 assert.deepEqual(events.readiness,[{version:VERSION}]);assert.deepEqual(events.writes,['abyss-dominion-asset-version']);assert.equal(stored.get('abyss-dominion-asset-version'),VERSION);
 const stages=['delete:abyss-world-offline-build625','unregister:'+base,'register:./'+WORKER,'activate:build626','gate:start','gate:true','import:'+base+'src/main.js?v='+VERSION,'main:evaluated','readiness:start'].map(stage=>events.order.indexOf(stage));
 assert.ok(stages.every((at,i)=>at>=0&&(i===0||at>stages[i-1])),JSON.stringify(events.order));
});

test('Same-version startup still checks readiness and leaves completed-cache decisions to its controller',async()=>{
 const {events,stored,base}=await boot(VERSION);
 assert.deepEqual(events.deleted,[]);assert.deepEqual(events.unregistered,[]);assert.deepEqual(events.writes,[]);assert.equal(stored.get('abyss-dominion-asset-version'),VERSION);
 assert.equal(events.gateCalls,1);assert.deepEqual(events.readiness,[{version:VERSION}]);assert.ok(events.imported.includes(base+'src/main.js?v='+VERSION));
 assert.ok(!events.imported.some(path=>path.includes('WorldRaidOfflineCache430')),'Boot invokes the readiness controller, not unconditional preparation');
});

test('A pending background readiness task does not delay the completed game startup',async()=>{
 const {events,context}=await boot(VERSION,{readinessPending:true});
 assert.equal(events.order.filter(value=>value==='main:evaluated').length,1);assert.equal(events.readiness.length,1);assert.ok(context.__abyssMainUrl483.endsWith('/src/main.js?v='+VERSION));
});

test('Without service-worker support the writer gate still protects startup and readiness handles support',async()=>{
 const denied=await boot(VERSION,{gate:false,serviceWorker:false});assert.equal(denied.events.gateCalls,1);assert.equal(denied.events.imported.length,1);assert.equal(denied.events.readiness.length,0);
 const allowed=await boot(VERSION,{serviceWorker:false});assert.equal(allowed.events.gateCalls,1);assert.equal(allowed.events.readiness.length,1);assert.deepEqual(allowed.events.registered,[]);
});

function runMainStartup({readonly=false,paused=false,practice=false,resumed=false}={}){
 const main=read('src/main.js'),start=main.indexOf('if(globalThis.__practiceBoot450){globalThis.__practiceStart483=startPracticeChild450}'),end=main.indexOf('\nfunction drawChapterTwoFieldLabels()',start);
 assert.ok(start>=0&&end>start,'Extract the actual complete main startup block');
 const calls=[],timeouts=[],intervals=[],microtasks=[],listeners=[];
 const call=(name,value)=>()=>{calls.push(name);return value;};
 const context=vm.createContext({URLSearchParams,Date,
  save:{readOnlyReason621:readonly?{code:'SAVE_CONFLICT'}:null,state:{player:{inRun:false},activeBattle:null},save:call('save',true)},
  saveProtectionPaused621:paused,__practiceBoot450:practice?{state:{}}:undefined,startPracticeChild450:call('practice:start'),screen:'home',
  retireLegacyCampaignSairanBattle:call('retire:campaign',false),normalizeEquipmentState:call('normalize:equipment'),retireLegacyCampaignBossRewardChoices:call('retire:rewards',false),
  location:{search:''},sessionStorage:{getItem:()=>null,setItem:call('session:write')},INVITE_SESSION_KEY:'invite',SCREEN_SESSION_KEY:'screen',REFRESHABLE_SCREENS:new Set(['home']),
  resumeSavedBattle:call('resume:battle',resumed),render:call('render'),resumePendingEmergency:call('resume:emergency'),notifyInterruptedGuestProgressRecovery:call('recovery:guest'),showLegacyOnlineProgressRecovery:call('recovery:legacy'),showToast:call('toast'),
  ensureOnlinePartyController:call('online:controller'),ensurePowerRankingConnection:call('online:connect'),schedulePowerRankingPublish:call('online:schedule'),publishPowerRankingSnapshot:call('online:publish'),powerRankingLastPublishedAt:0,
  queueMicrotask(fn){microtasks.push(fn);},setTimeout(fn,ms){timeouts.push({fn,ms});return timeouts.length;},setInterval(fn,ms){intervals.push({fn,ms});return intervals.length;},
  document:{visibilityState:'visible',addEventListener(type,fn){listeners.push({type,fn});}},
 });
 new vm.Script(main.slice(start,end),{filename:'production main startup block'}).runInContext(context);
 return {context,calls,timeouts,intervals,microtasks,listeners};
}

test('A conflict during dependency loading stops actual main startup before render, resume or online work',()=>{
 for(const options of [{readonly:true},{paused:true},{readonly:true,paused:true}]){
  const run=runMainStartup(options);assert.deepEqual(run.calls,[]);assert.deepEqual(run.timeouts,[]);assert.deepEqual(run.intervals,[]);assert.deepEqual(run.microtasks,[]);assert.deepEqual(run.listeners,[]);assert.equal(run.context.__practiceStart483,undefined);
 }
 const normal=runMainStartup();assert.ok(normal.calls.includes('render'));assert.ok(normal.calls.includes('resume:battle'));assert.ok(normal.calls.includes('online:controller'));
 const resumed=runMainStartup({resumed:true});assert.ok(resumed.calls.includes('resume:battle'));assert.ok(!resumed.calls.includes('render'));assert.equal(resumed.timeouts.length,0);
});

test('Practice startup still only registers its isolated start callback even when normal saves are blocked',()=>{
 const run=runMainStartup({practice:true,readonly:true,paused:true});assert.equal(run.context.__practiceStart483,run.context.startPracticeChild450);
 assert.deepEqual(run.calls,[]);assert.deepEqual(run.timeouts,[]);assert.deepEqual(run.intervals,[]);assert.deepEqual(run.microtasks,[]);assert.deepEqual(run.listeners,[]);
});

test('Already scheduled startup resume and visibility callbacks do not restart a protected session',()=>{
 const run=runMainStartup();for(const fn of run.microtasks)fn();run.calls.length=0;
 run.context.save.readOnlyReason621={code:'SAVE_CONFLICT'};run.context.saveProtectionPaused621=true;
 for(const timer of run.timeouts)timer.fn();for(const timer of run.intervals)timer.fn();for(const listener of run.listeners)listener.fn();
 assert.deepEqual(run.calls,[],'A late protection event must also invalidate pending startup callbacks');
});

test('Actual ranking entry points return before constructing or connecting a controller after protection',()=>{
 const main=read('src/main.js'),start=main.indexOf('function publishPowerRankingSnapshot('),end=main.indexOf('\nfunction updateHomeServerStatus()',start);
 assert.ok(start>=0&&end>start);
 const controller={existing:true},context=vm.createContext({save:{readOnlyReason621:{code:'SAVE_CONFLICT'}},onlinePartyController:controller});
 new vm.Script(main.slice(start,end),{filename:'production ranking gates'}).runInContext(context);
 vm.runInContext('publishPowerRankingSnapshot({force:true});schedulePowerRankingPublish({initial:true});',context);
 assert.equal(vm.runInContext('ensurePowerRankingConnection({force:true})',context),controller);
});
