import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ROOT=new URL('../',import.meta.url);
const helperSource=fs.readFileSync(new URL('src/services/SaveCoordination621.js',ROOT),'utf8');
const serviceSource=fs.readFileSync(new URL('src/services/SaveService.js',ROOT),'utf8');
const KEY='test-abyss-save';
class Events {
 constructor(){this.listeners=new Map();this.sent=[];}
 addEventListener(type,fn){const list=this.listeners.get(type)??[];list.push(fn);this.listeners.set(type,list);}
 dispatchEvent(event){this.sent.push(event);for(const fn of this.listeners.get(event.type)??[])fn(event);return true;}
}
class StorageHub {
 constructor(raw=null){this.data=new Map(raw===null?[]:[[KEY,raw]]);this.views=[];this.writes=[];this.failWrites=false;}
 view(events){const hub=this;const storage={getItem:key=>hub.data.get(key)??null,setItem(key,value){if(hub.failWrites)throw Object.assign(new Error('quota'),{name:'QuotaExceededError'});hub.change(storage,key,String(value));},removeItem(key){hub.change(storage,key,null);}};this.views.push({storage,events});return storage;}
 change(sender,key,value){const oldValue=this.data.get(key)??null;if(value===null)this.data.delete(key);else this.data.set(key,value);this.writes.push({key,value});if(oldValue===value)return;for(const view of this.views)if(view.storage!==sender)view.events.dispatchEvent({type:'storage',key,oldValue,newValue:value,storageArea:view.storage});}
 external(raw){this.change(null,KEY,raw);}
}
class Locks {
 constructor(){this.held=new Set();}
 request(name,options,callback){assert.equal(options.ifAvailable,true);assert.equal(options.mode,'exclusive');if(this.held.has(name))return Promise.resolve(callback(null));this.held.add(name);return Promise.resolve().then(()=>callback({name})).finally(()=>this.held.delete(name));}
}
const timers={setInterval:()=>1,clearInterval:()=>{},setTimeout,clearTimeout};
const flush=()=>new Promise(resolve=>setImmediate(resolve));
async function environment(hub,locks=new Locks(),extra={}){
 const events=new Events(),storage=hub.view(events),ledger={clears:0,restores:0};
 const context=vm.createContext({console:{error(){},warn(){}},window:events,localStorage:storage,navigator:{locks},Date,JSON,Math,Number,String,Object,Set,Map,Promise,TextEncoder,structuredClone,setTimeout,clearTimeout,setInterval,clearInterval,
  CustomEvent:class {constructor(type,options){this.type=type;this.detail=options?.detail;}},crypto:{randomUUID:()=>extra.id??'writer-'+hub.views.length},
  SAVE_KEY:KEY,APP_VERSION:'3.1.300',SAVE_SCHEMA_VERSION:84,
  initialState:()=>({schemaVersion:84,player:{gold:1000},settings:{musicVolume:1},flags:{}}),
  plainRecord:value=>value!==null&&typeof value==='object'&&!Array.isArray(value),
  normalizeLionelAvatarState(){},syncCollectionRewardInbox(){},syncAchievementRewardInbox(){},
  clearSerialRedemptionLedgerForFullReset(){ledger.clears++;return {ok:true,previous:'receipt'};},restoreSerialRedemptionLedgerAfterFailedReset(){ledger.restores++;},
 });
 const config=new vm.SyntheticModule(['SAVE_KEY'],function(){this.setExport('SAVE_KEY',KEY);},{context});
 const helper=new vm.SourceTextModule(helperSource,{context});await helper.link(()=>config);await helper.evaluate();
 for(const name of ['getSaveCoordination621','readStoredSave621','reportSaveProtection621','saveProtectionError621'])context[name]=helper.namespace[name];
 const Class=vm.runInContext(serviceSource.slice(serviceSource.indexOf('export class SaveService')).replace('export class SaveService','class SaveService')+'\nSaveService;',context);
 // Migration internals are unchanged; tests exercise the actual surrounding
 // read/normalize/commit flow and inject successful or failing migrations.
 Class.prototype.migrate=function(value){value.schemaVersion=84;value.migrated=true;return value;};
 const opts={storage,locks,eventTarget:events,timers,id:extra.id??'writer-'+hub.views.length,now:extra.now??Date.now,pause:extra.pause??(()=>Promise.resolve()),leaseMs:15000,...extra};
 return {helper:helper.namespace,Class,context,events,storage,ledger,opts,async start(){this.guard=await helper.namespace.initializeSaveCoordination621(opts);return this.guard;}};
}

test('Web Locks allow one normal writer and a released owner cannot save again',async()=>{
 const hub=new StorageHub(JSON.stringify({player:{gold:1000},flags:{}})),locks=new Locks();
 const a=await environment(hub,locks,{id:'a'}),b=await environment(hub,locks,{id:'b'});
 assert.equal((await a.start()).ok,true);const sa=new a.Class();sa.state.player.gold=5000;assert.equal(sa.save(),true);
 const blocked=await b.start();assert.equal(blocked.ok,false);assert.equal(blocked.reason,'SAVE_WRITER_BUSY');
 const sb=new b.Class();assert.equal(sb.save(),false);assert.equal(JSON.parse(hub.data.get(KEY)).player.gold,5000);
 a.guard.release();assert.equal(sa.save(),false);await flush();
 const c=await environment(hub,locks,{id:'c'});assert.equal((await c.start()).ok,true);assert.equal(new c.Class().state.player.gold,5000);c.guard.release();
});

test('an external write blocks stale state before an unrelated setting can overwrite progress',async()=>{
 const hub=new StorageHub(JSON.stringify({player:{gold:1000},settings:{},flags:{}})),a=await environment(hub);await a.start();const save=new a.Class();
 hub.external(JSON.stringify({player:{gold:5000},settings:{musicVolume:1},flags:{}}));
 save.state.settings.musicVolume=.5;assert.equal(save.save(),false);
 assert.equal(save.readOnlyReason621.code,'SAVE_CONFLICT');assert.equal(JSON.parse(hub.data.get(KEY)).player.gold,5000);
 assert.ok(a.events.sent.some(e=>e.type==='abyss-save-protected'&&e.detail.code==='SAVE_CONFLICT'));
});

test('a rejected supported Web Locks API fails closed instead of entering a different lease domain',async()=>{
 const hub=new StorageHub(),a=await environment(hub,{request:()=>Promise.reject(Object.assign(new Error('lock denied'),{name:'SecurityError'}))});
 const guard=await a.start();assert.equal(guard.ok,false);assert.equal(guard.reason,'SAVE_COORDINATION_FAILED');assert.equal(hub.data.has(KEY+':writer621'),false);assert.equal(hub.writes.length,0);
});

test('raw comparison also rejects conflicts without receiving a storage event',async()=>{
 const hub=new StorageHub(JSON.stringify({player:{gold:1000},flags:{}})),a=await environment(hub);await a.start();const save=new a.Class();
 const newer=JSON.stringify({player:{gold:6000},flags:{}});hub.data.set(KEY,newer);
 save.state.player.gold=2000;assert.equal(save.save(),false);assert.equal(hub.data.get(KEY),newer);assert.equal(save.lastSaveError.code,'SAVE_CONFLICT');
});

test('a new save, ordinary migration, repeated saves, imported state and checkpoint fields still persist',async()=>{
 const hub=new StorageHub(),a=await environment(hub);await a.start();const save=new a.Class();
 assert.equal(save.loadFailed,false);assert.equal(save.getOriginalSaveRaw621().exists,false);assert.equal(JSON.parse(hub.data.get(KEY)).player.gold,1000);
 save.state={schemaVersion:84,player:{gold:321},flags:{},activeBattle:{turn:7,hp:43},onlineParty:{pendingRewards:['reward-1']}};
 assert.equal(save.save(),true);assert.equal(save.save(),true);a.guard.release();await flush();
 const b=await environment(hub);await b.start();const reloaded=new b.Class();assert.equal(reloaded.state.player.gold,321);assert.equal(reloaded.state.activeBattle.turn,7);assert.equal(reloaded.state.onlineParty.pendingRewards[0],'reward-1');assert.equal(reloaded.state.migrated,true);b.guard.release();
});

test('empty, malformed and non-object saves are protected and are never mistaken for a new game',async()=>{
 for(const raw of ['', '{bad json', 'null', '[]']){
  const hub=new StorageHub(raw),a=await environment(hub);await a.start();const before=hub.writes.length,save=new a.Class();
  assert.equal(save.loadFailed,true,raw);assert.equal(save.lastLoadError.code,'SAVE_LOAD_FAILED');assert.equal(save.save(),false);assert.equal(hub.data.get(KEY),raw);assert.equal(hub.writes.length,before);
  const original=save.getOriginalSaveRaw621();assert.equal(original.ok,true);assert.equal(original.raw,raw);assert.equal(original.exists,true);
  assert.ok(a.events.sent.some(e=>e.type==='abyss-save-protected'&&e.detail.code==='SAVE_LOAD_FAILED'));a.guard.release();
 }
});

test('migration exceptions preserve the exact original raw and provide a visible recovery reason',async()=>{
 const raw=' {"schemaVersion":70,"player":{"gold":987}} ',hub=new StorageHub(raw),a=await environment(hub);await a.start();
 a.Class.prototype.migrate=()=>{throw new Error('migration failed')};const save=new a.Class();
 assert.equal(save.readOnlyReason621.code,'SAVE_LOAD_FAILED');assert.equal(save.lastLoadError.causeMessage,'migration failed');assert.equal(hub.data.get(KEY),raw);assert.equal(save.getOriginalSaveRaw621().raw,raw);a.guard.release();
});

test('storage access failures fail closed and rescue reads report the failure without writing',async()=>{
 const hub=new StorageHub(),a=await environment(hub);a.storage.getItem=()=>{throw Object.assign(new Error('denied'),{name:'SecurityError'});};
 const guard=await a.start();assert.equal(guard.ok,false);assert.equal(guard.reason,'SAVE_STORAGE_UNAVAILABLE');const read=a.helper.readStoredSave621();assert.equal(read.ok,false);assert.equal(read.error.code,'SAVE_STORAGE_UNAVAILABLE');assert.equal(hub.writes.length,0);
});

test('quota failures retain the previous raw and a later retry can save normally',async()=>{
 const hub=new StorageHub(JSON.stringify({player:{gold:1000},flags:{}})),a=await environment(hub);await a.start();const save=new a.Class(),before=hub.data.get(KEY);
 save.state.player.gold=2000;hub.failWrites=true;assert.equal(save.save(),false);assert.equal(save.lastSaveError.quota,true);assert.equal(hub.data.get(KEY),before);assert.equal(a.guard.ok,true);
 hub.failWrites=false;assert.equal(save.save(),true);assert.equal(JSON.parse(hub.data.get(KEY)).player.gold,2000);a.guard.release();
});

test('explicit reset may replace protected invalid data, but failed reset restores data and redemption ledger',async()=>{
 const hub=new StorageHub('invalid'),a=await environment(hub);await a.start();const save=new a.Class();hub.failWrites=true;
 assert.equal(save.reset(),false);assert.equal(hub.data.get(KEY),'invalid');assert.equal(save.loadFailed,true);assert.equal(a.ledger.restores,1);
 hub.failWrites=false;assert.equal(save.reset(),true);assert.equal(save.loadFailed,false);assert.equal(JSON.parse(hub.data.get(KEY)).player.gold,1000);a.guard.release();
});

test('reset cannot clear a ledger or replace data after another writer changed the save',async()=>{
 const hub=new StorageHub(JSON.stringify({player:{gold:1000},flags:{}})),a=await environment(hub);await a.start();const save=new a.Class(),latest=JSON.stringify({player:{gold:7000},flags:{}});hub.external(latest);
 assert.equal(save.reset(),false);assert.equal(a.ledger.clears,0);assert.equal(hub.data.get(KEY),latest);
});

test('practice sessions remain isolated clones with no normal-writer requirement or persistence',async()=>{
 const hub=new StorageHub('preserve-me'),a=await environment(hub);a.context.__practiceBoot450={state:{player:{gold:50}}};const save=new a.Class();save.state.player.gold=80;
 assert.equal(save.save(),true);assert.equal(save.readOnlyReason621,null);assert.equal(a.context.__practiceBoot450.state.player.gold,50);assert.equal(hub.data.get(KEY),'preserve-me');assert.equal(hub.writes.length,0);
});

test('lease fallback gates a second tab and refuses a resumed owner whose lease was lost',async()=>{
 let now=100;const hub=new StorageHub(JSON.stringify({player:{gold:1000},flags:{}})),a=await environment(hub,null,{id:'a',now:()=>now});await a.start();const save=new a.Class();
 const b=await environment(hub,null,{id:'b',now:()=>now});assert.equal((await b.start()).reason,'SAVE_WRITER_BUSY');
 // A sleeping tab misses events; after takeover it still checks ownership
 // synchronously before attempting any save.
 hub.data.set(KEY+':writer621',JSON.stringify({owner:'new-owner',expires:99999}));save.state.player.gold=1;
 assert.equal(save.save(),false);assert.equal(save.lastSaveError.code,'SAVE_WRITER_LOST');assert.equal(JSON.parse(hub.data.get(KEY)).player.gold,1000);
});

test('an expired lease is not enough to take over a responsive background owner',async()=>{
 let now=100;const hub=new StorageHub(),a=await environment(hub,null,{id:'a',now:()=>now});await a.start();now+=30000;
 const b=await environment(hub,null,{id:'b',now:()=>now});assert.equal((await b.start()).reason,'SAVE_WRITER_BUSY');assert.equal(a.guard.ok,true);assert.equal(JSON.parse(hub.data.get(KEY+':writer621')).owner,'a');a.guard.release();
});

test('an abandoned expired lease can recover, and simultaneous cooperative claims produce one owner',async()=>{
 const hub=new StorageHub();hub.data.set(KEY+':writer621',JSON.stringify({owner:'closed-tab',expires:1}));
 const a=await environment(hub,null,{id:'a',now:()=>50000}),b=await environment(hub,null,{id:'b',now:()=>50000});
 const guards=await Promise.all([a.start(),b.start()]);assert.equal(guards.filter(g=>g.ok).length,1);for(const guard of guards)guard.release();
});

test('pagehide release preserves the checkpoint first and bfcache restoration stays blocked',async()=>{
 const hub=new StorageHub(),a=await environment(hub);await a.start();const save=new a.Class();save.state.activeBattle={turn:9};assert.equal(save.save(),true);
 a.guard.release('SAVE_SESSION_SUSPENDED');a.events.dispatchEvent({type:'pageshow',persisted:true});assert.equal(save.save(),false);assert.equal(save.readOnlyReason621.code,'SAVE_SESSION_SUSPENDED');assert.equal(JSON.parse(hub.data.get(KEY)).activeBattle.turn,9);
 assert.ok(a.events.sent.some(e=>e.type==='abyss-save-protected'&&e.detail.code==='SAVE_SESSION_SUSPENDED'));
});
