import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ROOT=new URL('../',import.meta.url),read=path=>fs.readFileSync(new URL(path,ROOT),'utf8');
const html=read('index.html');
const earlyScript=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(match=>match[1]).find(source=>source.includes('window.__abyssOpaqueErrors = []'));
const entryScript=[...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].at(-1)[1];
const recoverySource=read('src/ui/SaveRecovery621.js'),coordinationSource=read('src/services/SaveCoordination621.js'),serviceSource=read('src/services/SaveService.js');
const SAVE_KEY='build625-isolated-test-save',VERSION_KEY='abyss-dominion-asset-version';
const version=entryScript.match(/const ASSET_VERSION = "([^"]+)"/)[1]+'-'+entryScript.match(/const ASSET_BUILD = "([^"]+)"/)[1];
const deferred=()=>{let resolve;const promise=new Promise(done=>{resolve=done;});return {promise,resolve};};
const flush=async()=>{for(let index=0;index<12;index++)await new Promise(resolve=>setImmediate(resolve));};

class Events625{
  listeners=new Map();
  addEventListener(type,listener){if(!this.listeners.has(type))this.listeners.set(type,new Set());this.listeners.get(type).add(listener);}
  dispatchEvent(event){event.defaultPrevented??=false;event.preventDefault??=()=>{event.defaultPrevented=true;};for(const listener of this.listeners.get(event.type)??[])listener(event);return !event.defaultPrevented;}
}

class Element625 extends Events625{
  constructor(document,tag){super();this.ownerDocument=document;this.tagName=tag.toUpperCase();this.children=[];this.parentNode=null;this.attributes=new Map();this.style={};this._text='';}
  set id(value){this.setAttribute('id',value);}get id(){return this.getAttribute('id')??'';}
  set className(value){this.setAttribute('class',value);}get className(){return this.getAttribute('class')??'';}
  set textContent(value){for(const child of this.children)child.parentNode=null;this.children=[];this._text=String(value);}get textContent(){return this._text+this.children.map(child=>child.textContent).join('');}
  set innerHTML(_value){throw new Error('Recovery must retain the game DOM and render errors as text');}
  setAttribute(name,value){this.attributes.set(name,String(value));}getAttribute(name){return this.attributes.get(name)??null;}
  appendChild(child){child.remove();child.parentNode=this;this.children.push(child);if(this===this.ownerDocument.body&&child.id)this.ownerDocument.order.push('ui:'+child.id);return child;}
  append(...children){for(const child of children)this.appendChild(child);}
  remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(child=>child!==this);this.parentNode=null;}
  get isConnected(){let root=this;while(root.parentNode)root=root.parentNode;return root===this.ownerDocument.body;}
  focus(){if(this.isConnected)this.ownerDocument.activeElement=this;}
  click(){if(this.disabled)return;if(this.tagName==='A')this.ownerDocument.downloads.push({href:this.href,filename:this.download});this.dispatchEvent({type:'click'});}
  querySelectorAll(selectors){const choices=selectors.split(',').map(value=>value.trim()),found=[];const matches=node=>choices.some(selector=>selector.startsWith('#')?node.id===selector.slice(1):selector.startsWith('.')?node.className.split(/\s+/).includes(selector.slice(1)):node.tagName===selector.toUpperCase());const walk=parent=>{for(const child of parent.children){if(matches(child))found.push(child);walk(child);}};walk(this);return found;}
}

function document625(order){
  const document={order,downloads:[],baseURI:'https://example.test/abyss-dominion-remake/'};
  document.createElement=tag=>new Element625(document,tag);document.body=document.createElement('body');
  document.getElementById=id=>document.body.querySelectorAll('#'+id)[0]??null;
  document.app=document.createElement('main');document.app.id='app';
  document.game=document.createElement('button');document.game.textContent='完成済みのゲーム画面';document.app.appendChild(document.game);document.body.appendChild(document.app);
  return document;
}

async function harness625(options={}){
  const order=[],window=new Events625(),document=document625(order),calls={construct:0,initialize:0,readiness:0,reload:0,normalizations:0};
  const stored=new Map([[SAVE_KEY,JSON.stringify({schemaVersion:84,player:{gold:1200},flags:{},settings:{},inventory:{},activeBattle:{turn:7}})],[VERSION_KEY,version]]),writes=[],blobs=new Map(),timers=[],imported=[];
  const claim=deferred(),saveImport=deferred(),gate=deferred();
  const storage={getItem:key=>stored.get(key)??null,setItem(key,value){writes.push({key,value:String(value)});stored.set(key,String(value));},removeItem(key){writes.push({key,value:null});stored.delete(key);}};
  class TestURL extends URL{static createObjectURL(blob){const url='blob:test625/'+blobs.size;blobs.set(url,blob);return url;}static revokeObjectURL(){} }
  const locks={request:async(_name,_options,callback)=>{calls.initialize++;if(options.delayClaim)await claim.promise;return callback({name:'test-writer'});}};
  const context=vm.createContext({window,document,localStorage:storage,navigator:{locks},Blob,URL:TestURL,Date,Math,Number,String,Object,Set,Map,Promise,JSON,TextEncoder,structuredClone,
    location:{href:document.baseURI,reload(){calls.reload++;}},console:{warn(){},error(){}},
    setTimeout(callback,delay){timers.push({callback,delay});return timers.length;},clearTimeout(){},setInterval(){return 1;},clearInterval(){},
    CustomEvent:class{constructor(type,options){this.type=type;this.detail=options?.detail;}},crypto:{randomUUID:()=> 'isolated-writer625'},
    SAVE_KEY,APP_VERSION:'test-build625',SAVE_SCHEMA_VERSION:84,
    initialState:()=>({schemaVersion:84,player:{gold:1000},flags:{},settings:{},inventory:{}}),plainRecord:value=>value!==null&&typeof value==='object'&&!Array.isArray(value),
    normalizeLionelAvatarState(){calls.normalizations++;},syncCollectionRewardInbox(){},syncAchievementRewardInbox(){},
  });
  vm.runInContext(earlyScript,context,{filename:'index runtime router'});
  const config=new vm.SyntheticModule(['SAVE_KEY'],function(){this.setExport('SAVE_KEY',SAVE_KEY);},{context});
  const coordination=new vm.SourceTextModule(coordinationSource,{context,identifier:'SaveCoordination621.js'});await coordination.link(()=>config);await coordination.evaluate();
  for(const name of ['getSaveCoordination621','readStoredSave621','reportSaveProtection621','saveProtectionError621'])context[name]=coordination.namespace[name];
  const SaveService=vm.runInContext(serviceSource.slice(serviceSource.indexOf('export class SaveService')).replace('export class SaveService','class SaveService')+'\nSaveService;',context);
  SaveService.prototype.migrate=function(value){return value;};
  class CountedSave extends SaveService{constructor(){calls.construct++;super();}}
  let recovery;
  async function loadRecovery(){
    if(recovery)return recovery;
    recovery=new vm.SourceTextModule(recoverySource,{context,identifier:'SaveRecovery621.js',async importModuleDynamically(specifier){
      assert.equal(specifier,'../services/SaveService.js');imported.push('save');
      if(options.delaySaveImport)await saveImport.promise;
      const module=new vm.SyntheticModule(['SaveService'],function(){this.setExport('SaveService',CountedSave);},{context});await module.link(()=>{});await module.evaluate();return module;
    }});await recovery.link(specifier=>{assert.equal(specifier,'../services/SaveCoordination621.js');return coordination;});await recovery.evaluate();return recovery;
  }
  async function start(){const module=await loadRecovery();return module.namespace.prepareSaveStartup621();}
  function watchRelease(){const guard=coordination.namespace.getSaveCoordination621(),release=guard.release.bind(guard);guard.release=reason=>{order.push('writer:release');return release(reason);};return guard;}
  async function boot(){
    const entry=new vm.SourceTextModule(entryScript,{context,identifier:'index boot625',async importModuleDynamically(specifier){
      imported.push(specifier);
      if(specifier.includes('/SaveRecovery621.js')){if(options.recoveryImportError)throw new TypeError('recovery module unavailable');if(options.delayRecoveryImport)await gate.promise;return loadRecovery();}
      if(specifier.includes('/src/main.js')){
        if(options.mainImportError)throw new Error('main module unavailable');
        const module=new vm.SyntheticModule([],function(){order.push('main:evaluated');if(options.mainEvaluationFatal)window.dispatchEvent({type:'error',message:'fatal during main evaluation'});},{context});await module.link(()=>{});await module.evaluate();return module;
      }
      assert.ok(specifier.includes('/OfflineReadiness621.js'),specifier);
      const module=new vm.SyntheticModule(['startOfflineReadiness621'],function(){this.setExport('startOfflineReadiness621',()=>{calls.readiness++;});},{context});await module.link(()=>{});await module.evaluate();return module;
    }});await entry.link(()=>{});await entry.evaluate();await flush();
  }
  return {context,window,document,calls,stored,writes,blobs,timers,imported,order,claim,saveImport,gate,start,boot,loadRecovery,watchRelease,
    get api(){return recovery?.namespace;},get save(){return recovery?.namespace.getStartupSave621();},get guard(){return coordination.namespace.getSaveCoordination621();},
    fatal(message='test runtime failure'){window.dispatchEvent({type:'error',error:new Error(message),message});},
    overlay(){return document.getElementById('save-protection621')??document.getElementById('runtime-recovery625');},
    raw(){return stored.get(SAVE_KEY);},saveWrites(){return writes.filter(write=>write.key===SAVE_KEY);},
  };
}

test('ordinary startup still constructs one save and starts the existing game and readiness',async()=>{
  const h=await harness625();await h.boot();
  assert.equal(h.calls.construct,1);assert.equal(h.window.__abyssBootComplete,true);assert.equal(h.calls.readiness,1);
  assert.equal(h.window.__abyssRuntimeFailure625,null);assert.equal(h.overlay(),null);assert.ok(h.order.includes('main:evaluated'));
  h.guard.release();
});

test('fatal runtime errors block writes before the recovery UI and cleanup, including pagehide saves',async()=>{
  const h=await harness625();assert.equal(await h.start(),true);h.window.__abyssBootComplete=true;h.watchRelease();
  const raw=h.raw(),writes=h.saveWrites().length,normalizations=h.calls.normalizations;h.save.state.player.gold=999999;
  h.api.setSaveProtectionHandler621(()=>{h.order.push('cleanup');assert.equal(h.save.save(),false);});
  h.order.length=0;h.fatal();
  assert.deepEqual(h.order,['writer:release','ui:save-protection621','cleanup']);
  assert.equal(h.guard.ok,false);assert.equal(h.save.readOnlyReason621.code,'SAVE_RUNTIME_ERROR625');
  // Execute the production pagehide callback against the actual SaveService,
  // with a battle checkpoint that would otherwise persist the mutated state.
  const pagehide=read('src/main.js').match(/window\.addEventListener\("pagehide",\(\)=>\{[\s\S]*?\}\);/)[0];
  Object.assign(h.context,{game:null,battle:{},save:h.save,saveProtectionPaused621:true,saveBattleCheckpoint:()=>h.save.save()});
  vm.runInContext(pagehide,h.context,{filename:'actual main pagehide'});h.window.dispatchEvent({type:'pagehide'});
  assert.equal(h.raw(),raw);assert.equal(h.saveWrites().length,writes);assert.equal(h.calls.normalizations,normalizations);
  assert.equal(h.document.game.isConnected,true);assert.equal(h.document.app.getAttribute('inert'),'');
  assert.match(h.overlay().textContent,/保存前の変更は戻る場合があります/);
  assert.match(h.overlay().textContent,/この画面で最後に保存できた時刻/);
});

test('recovery downloads only the exact persisted bytes and reload never saves memory',async()=>{
  const h=await harness625();await h.start();const raw=h.raw(),writes=h.saveWrites().length;
  h.save.state.player.gold=3456789;h.fatal();
  const buttons=h.overlay().querySelectorAll('button');buttons.find(button=>button.textContent==='保存済みデータを保存').click();
  assert.equal(h.document.downloads.length,1);
  const download=h.document.downloads[0];assert.equal(download.filename,'ABYSS_saved_data_recovery.json');
  assert.equal(await h.blobs.get(download.href).text(),raw);assert.equal(h.saveWrites().length,writes);
  buttons.find(button=>button.textContent==='読み直す').click();assert.equal(h.calls.reload,1);assert.equal(h.raw(),raw);
});

test('error and rejection duplicates retain the first diagnostic and notify cleanup once',async()=>{
  const h=await harness625();await h.start();let stops=0;
  h.api.setSaveProtectionHandler621(()=>{stops++;h.fatal('cleanup secondary error');});
  h.fatal('FIRST FAILURE');const first=h.overlay();
  h.window.dispatchEvent({type:'unhandledrejection',reason:new Error('LATER FAILURE')});h.save.save();h.window.dispatchEvent({type:'pageshow',persisted:true});
  assert.equal(h.overlay(),first);assert.equal(stops,1);assert.equal(h.document.body.querySelectorAll('#save-protection621').length,1);
  assert.match(first.textContent,/FIRST FAILURE/);assert.doesNotMatch(first.textContent,/LATER FAILURE|cleanup secondary/);
});

test('a throwing cleanup still leaves a usable recovery dialog and blocked persistence',async()=>{
  const h=await harness625();await h.start();const raw=h.raw();
  h.api.setSaveProtectionHandler621(()=>{throw new Error('disposer failed');});assert.doesNotThrow(()=>h.fatal());
  assert.ok(h.overlay());assert.equal(h.guard.ok,false);assert.equal(h.save.save(),false);assert.equal(h.raw(),raw);
  h.overlay().querySelectorAll('button')[0].click();assert.equal(h.calls.reload,1);
});

test('a failure before dialog construction still invokes the stop hook before falling back',async()=>{
  const h=await harness625();await h.start();h.watchRelease();const raw=h.raw(),lookup=h.document.getElementById;
  let failed=false,stops=0;
  h.document.getElementById=id=>{if(id==='runtime-recovery625'&&!failed){failed=true;h.order.push('ui:lookup-failed');throw new Error('lookup failed');}return lookup(id);};
  h.api.setSaveProtectionHandler621(()=>{stops++;h.order.push('cleanup');assert.equal(h.guard.ok,false);});h.order.length=0;
  assert.doesNotThrow(()=>h.fatal());assert.equal(stops,1);assert.equal(h.raw(),raw);
  assert.deepEqual(h.order,['writer:release','ui:lookup-failed','cleanup','ui:runtime-recovery625']);
  assert.equal(h.overlay().id,'runtime-recovery625');assert.equal(h.save.save(),false);
  assert.equal(h.overlay().id,'runtime-recovery625');assert.equal(h.document.body.querySelectorAll('#save-protection621').length,0);
  assert.match(h.overlay().textContent,/test runtime failure/);
});

test('an unhandled rejection blocks writes and preserves the persisted state',async()=>{
  const h=await harness625();await h.start();h.window.__abyssBootComplete=true;const raw=h.raw(),writes=h.saveWrites().length;
  let stops=0;h.save.state.player.gold=123456;h.api.setSaveProtectionHandler621(()=>{stops++;});
  h.window.dispatchEvent({type:'unhandledrejection',reason:new Error('asynchronous action failed')});
  assert.equal(stops,1);assert.equal(h.guard.ok,false);assert.equal(h.save.save(),false);
  assert.equal(h.raw(),raw);assert.equal(h.saveWrites().length,writes);assert.match(h.overlay().textContent,/asynchronous action failed/);
  assert.match(h.overlay().textContent,/処理を続けられませんでした/);
});

test('a fatal event before module loading prevents cache work, save construction and gameplay import',async()=>{
  const h=await harness625(),raw=h.raw();h.fatal('early startup failure');const fallback=h.overlay();
  assert.equal(fallback.id,'runtime-recovery625');assert.equal(h.document.game.isConnected,true);
  await h.boot();assert.equal(h.calls.initialize,0);assert.equal(h.calls.construct,0);assert.deepEqual(h.imported,[]);
  assert.equal(h.window.__abyssBootComplete,false);assert.equal(h.raw(),raw);assert.equal(h.saveWrites().length,0);
  // A later direct startup call must respect the earlier latch as well.
  assert.equal(await h.start(),false);assert.equal(h.calls.initialize,0);assert.equal(h.calls.construct,0);
  assert.equal(h.document.getElementById('runtime-recovery625'),null);assert.equal(h.overlay().id,'save-protection621');
});

test('a fatal event during writer acquisition releases a writer acquired later without creating a save',async()=>{
  const h=await harness625({delayClaim:true}),raw=h.raw();const started=h.start();await flush();assert.equal(h.calls.initialize,1);
  h.fatal('failure while claiming writer');assert.equal(h.calls.construct,0);
  h.claim.resolve();assert.equal(await started,false);assert.equal(h.guard.ok,false);assert.equal(h.guard.reason,'SAVE_RUNTIME_ERROR625');
  assert.equal(h.calls.construct,0);assert.equal(h.raw(),raw);assert.equal(h.saveWrites().length,0);assert.deepEqual(h.imported,[]);
});

test('a fatal event while importing SaveService prevents construction after that import resolves',async()=>{
  const h=await harness625({delaySaveImport:true}),raw=h.raw();const started=h.start();await flush();assert.deepEqual(h.imported,['save']);
  h.fatal('failure while importing save');assert.equal(h.guard.ok,false);h.saveImport.resolve();
  assert.equal(await started,false);assert.equal(h.calls.construct,0);assert.equal(h.raw(),raw);assert.equal(h.saveWrites().length,0);
});

test('a failed main import has an explicit recovery path and never starts offline work',async()=>{
  const h=await harness625({mainImportError:true});await h.boot();
  assert.equal(h.calls.construct,1);assert.equal(h.window.__abyssBootComplete,false);assert.equal(h.calls.readiness,0);assert.equal(h.guard.ok,false);
  assert.match(h.overlay().textContent,/main module unavailable/);assert.match(h.overlay().textContent,/ゲームを起動できませんでした/);
  const writes=h.saveWrites().length;assert.equal(h.save.save(),false);assert.equal(h.saveWrites().length,writes);
});

test('failed recovery-module import leaves the standalone reload dialog without touching saves',async()=>{
  const h=await harness625({recoveryImportError:true}),raw=h.raw();await h.boot();
  assert.equal(h.overlay().id,'runtime-recovery625');assert.match(h.overlay().textContent,/recovery module unavailable/);
  assert.equal(h.calls.construct,0);assert.equal(h.calls.initialize,0);assert.equal(h.calls.readiness,0);assert.equal(h.raw(),raw);assert.equal(h.saveWrites().length,0);
  h.overlay().querySelectorAll('button')[0].click();assert.equal(h.calls.reload,1);
});

test('fatal events during dynamic boot imports prevent the next boot stage',async()=>{
  const delayed=await harness625({delayRecoveryImport:true}),raw=delayed.raw();await delayed.boot();
  delayed.fatal('failure while boot import was pending');delayed.gate.resolve();await flush();
  assert.equal(delayed.calls.initialize,0);assert.equal(delayed.calls.construct,0);assert.equal(delayed.raw(),raw);assert.equal(delayed.calls.readiness,0);
  const evaluating=await harness625({mainEvaluationFatal:true});await evaluating.boot();
  assert.equal(evaluating.window.__abyssBootComplete,false);assert.equal(evaluating.calls.readiness,0);assert.equal(evaluating.guard.ok,false);
});

test('redacted post-boot Safari errors still preserve gameplay and retain only twenty diagnostics',async()=>{
  const h=await harness625();await h.start();h.window.__abyssBootComplete=true;
  for(let index=0;index<30;index++)h.window.dispatchEvent({type:'error',message:'Script error.',error:null,filename:'',lineno:0,colno:0});
  assert.equal(h.window.__abyssOpaqueErrors.length,20);assert.equal(h.window.__abyssRuntimeFailure625,null);assert.equal(h.overlay(),null);assert.equal(h.guard.ok,true);
  h.guard.release();
  const early=await harness625();early.window.dispatchEvent({type:'error',message:'Script error.'});assert.ok(early.overlay());
});

test('error text is inert, bounded and keyboard focus remains in the recovery dialog',async()=>{
  for(const loaded of [false,true]){
    const h=await harness625();if(loaded)await h.start();h.fatal('<img src=x onerror=alert(1)>'+('X'.repeat(1500)));
    const overlay=h.overlay(),controls=overlay.querySelectorAll('button,summary'),first=controls[0],last=controls.at(-1),details=overlay.querySelectorAll('details')[0];
    assert.equal(overlay.querySelectorAll('img,script').length,0);assert.ok(details.querySelectorAll('p')[0].textContent.length<=800);assert.match(details.textContent,/<img src=x/);
    first.focus();const back={type:'keydown',key:'Tab',shiftKey:true};overlay.dispatchEvent(back);assert.equal(back.defaultPrevented,true);assert.equal(h.document.activeElement,last);
    const forward={type:'keydown',key:'Tab'};overlay.dispatchEvent(forward);assert.equal(forward.defaultPrevented,true);assert.equal(h.document.activeElement,first);
    const escape={type:'keydown',key:'Escape'};overlay.dispatchEvent(escape);assert.equal(escape.defaultPrevented,true);assert.equal(h.overlay(),overlay);
  }
});

test('an existing save protection stays visible when a secondary runtime error arrives',async()=>{
  const h=await harness625();await h.start();h.guard.release('SAVE_CONFLICT');h.api.showSaveProtection621({code:'SAVE_CONFLICT'});const first=h.overlay();
  h.fatal('secondary runtime error');assert.equal(h.overlay(),first);assert.match(first.textContent,/別の画面でセーブが更新されました/);
  assert.equal(h.document.body.querySelectorAll('#runtime-recovery625').length,0);assert.equal(h.guard.ok,false);
});
