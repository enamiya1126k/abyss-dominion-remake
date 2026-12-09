import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';

const ROOT=new URL('../../',import.meta.url);
const read=path=>fs.readFileSync(new URL(path,ROOT),'utf8');
const sha256=value=>createHash('sha256').update(value).digest('hex');
const baseline=JSON.parse(read('tools/build627/fixtures/release626.json'));
const changed=JSON.parse(read('tools/build627/changed-modules.json'));
const html=read('index.html');
const imports=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
const entryScript=[...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map(match=>match[1]).find(source=>source.includes('const ASSET_VERSION'));
const VERSION='3.1.306-build627',PREVIOUS='3.1.305-build626';
const WORKER='world-raid-offline627-sw.js';
const sheets=['src/Styles/build627-secret-room.css','src/Styles/build627-casino.css'];
assert.ok(entryScript,'The actual production boot script is required');

test('Build627 updates release identities and retains every unrelated module mapping',()=>{
 const normalized={...imports};
 for(const path of changed){
  const base='./'+path,target=base+'?v='+VERSION;
  assert.equal(imports[base],target);
  assert.equal(imports[target],target);
  for(const suffix of baseline.aliasSuffixes[path])assert.equal(imports[base+suffix],target,base+suffix);
  for(const key of Object.keys(normalized))if(key.split('?')[0]===base)normalized[key]=base+'?v='+PREVIOUS;
  delete normalized[target];
 }
 assert.equal(sha256(JSON.stringify(normalized)),baseline.importsSha256);
});

test('Gameplay, main UI handlers, save safeguards and existing CSS are byte-identical to Build626',()=>{
 const identityOnly=new Set(['src/core/config.js','src/worldRaid/WorldRaidOfflineCache430.js','src/worldRaid/OfflineReadiness621.js']);
 for(const [path,hash] of Object.entries(baseline.sourceHashes)){
  if(!identityOnly.has(path))assert.equal(sha256(read(path)),hash,path);
 }
 const config=read('src/core/config.js');
 assert.match(config,/APP_VERSION="3\.1\.306"/);
 assert.equal(sha256(config.replace('APP_VERSION="3.1.306"','APP_VERSION="3.1.305"')),baseline.sourceHashes['src/core/config.js']);
});

test('All 311 original stylesheet URLs keep their order; only the two scoped visual sheets are appended',()=>{
 const links=[...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map(match=>match[1]);
 assert.equal(baseline.stylesheetUrls.length,311);
 assert.deepEqual(links,[...baseline.stylesheetUrls,...sheets.map(path=>'./'+path+'?v='+VERSION)]);
});

test('Offline assets retain the previous 1161 entries and reuse existing frame artwork',()=>{
 const before=read('world-raid-offline626-assets.json');
 assert.equal(sha256(before),baseline.manifestSha256);
 const previous=JSON.parse(before),assets=JSON.parse(read('world-raid-offline627-assets.json'));
 assert.equal(previous.length,1161);
 assert.deepEqual(assets,[...previous,...sheets.map(path=>'./'+path)]);
 assert.equal(new Set(assets).size,assets.length);
 for(const path of ['./assets/ui/build437/frame.webp','./assets/ui/build437/button.webp'])assert.ok(assets.includes(path),path);
});

test('Offline worker and preparation retain the previous behavior, with release numbers changed only',()=>{
 const worker=read(WORKER).replaceAll('build627','build626').replaceAll('__offline-ready627','__offline-ready626').replaceAll('build:627','build:626').replaceAll('record?.build===627','record?.build===626');
 assert.equal(sha256(worker),baseline.workerSha256);
 const transport=read('src/worldRaid/WorldRaidOfflineCache430.js').replace('const OFFLINE_BUILD622=627;','const OFFLINE_BUILD622=626;').replaceAll('world-raid-offline627-','world-raid-offline626-').replaceAll('Build 627','Build 626');
 assert.equal(sha256(transport),baseline.sourceHashes['src/worldRaid/WorldRaidOfflineCache430.js']);
 assert.equal(sha256(read('src/worldRaid/OfflineReadiness621.js').replaceAll('build:627','build:626')),baseline.sourceHashes['src/worldRaid/OfflineReadiness621.js']);
});

function previousBootIdentities(value){
 return value.replace('const ASSET_VERSION = "3.1.306";','const ASSET_VERSION = "3.1.305";')
  .replace('const ASSET_BUILD = "build627";','const ASSET_BUILD = "build626";')
  .replaceAll('world-raid-offline627-sw.js','world-raid-offline626-sw.js');
}

test('Boot, recovery fallback and page markup are unchanged outside stylesheet links and release identities',()=>{
 const match=/<script type="importmap">([\s\S]*?)<\/script>/.exec(html);
 const start=match.index+match[0].indexOf(match[1]),end=start+match[1].length;
 let normalized=previousBootIdentities(html.slice(0,start)+'IMPORT_MAP'+html.slice(end));
 for(const path of sheets)normalized=normalized.replace('\n<link rel="stylesheet" href="./'+path+'?v='+VERSION+'">','');
 assert.equal(sha256(normalized),baseline.indexOutsideImportMapSha256);
 assert.equal(sha256(previousBootIdentities(entryScript)),baseline.bootSha256);
});

test('Current boot, modules and worker compile and share the offline cache identity',()=>{
 for(const path of changed)assert.doesNotThrow(()=>new vm.SourceTextModule(read(path),{identifier:path}),path);
 assert.doesNotThrow(()=>new vm.SourceTextModule(entryScript,{identifier:'Build627 production boot'}));
 const context=vm.createContext({URL,self:{location:{href:'https://example.test/abyss-dominion-remake/'+WORKER},addEventListener(){}}});
 new vm.Script(read(WORKER),{filename:WORKER}).runInContext(context);
 assert.equal(vm.runInContext('CACHE',context),'abyss-world-offline-build627');
 for(const path of [...changed,...sheets]){
  const key=value=>vm.runInContext('key('+JSON.stringify(value)+')',context);
  assert.equal(key('./'+path+'?v='+VERSION),key('./'+path));
 }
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
 const caches={async keys(){events.order.push('cache-keys');return ['abyss-world-offline-build626','unrelated-app'];},async delete(name){events.order.push('delete:'+name);events.deleted.push(name);return true;}};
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
 const module=new vm.SourceTextModule(entryScript,{context,identifier:'Build627 actual entry',async importModuleDynamically(specifier){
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
   events.order.push('activate:build627');worker.controller={scriptURL:base+WORKER};for(const listener of [...listeners])listener();await settle();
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
 assert.deepEqual(events.deleted,['abyss-world-offline-build626']);assert.deepEqual(events.unregistered,[base]);
 assert.deepEqual(events.registered,[{url:'./'+WORKER,scope:'./',updateViaCache:'none'}]);
 assert.equal(events.imported.filter(path=>path.includes('/src/main.js')).length,1);assert.ok(events.imported.includes(base+'src/main.js?v='+VERSION));
 assert.deepEqual(events.readiness,[{version:VERSION}]);assert.deepEqual(events.writes,['abyss-dominion-asset-version']);assert.equal(stored.get('abyss-dominion-asset-version'),VERSION);
 const stages=['delete:abyss-world-offline-build626','unregister:'+base,'register:./'+WORKER,'activate:build627','gate:start','gate:true','import:'+base+'src/main.js?v='+VERSION,'main:evaluated','readiness:start'].map(stage=>events.order.indexOf(stage));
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
