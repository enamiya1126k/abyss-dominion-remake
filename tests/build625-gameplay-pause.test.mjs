import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');

// Compile the real production functions. V8 identifies the first complete
// declaration, so nested blocks, strings and templates are not hand-parsed.
function functionSource(name){
 const start=source.search(new RegExp('^(?:async )?function '+name+'\\(','m'));
 assert.notEqual(start,-1,name+' exists');
 const lines=source.slice(start).split('\n');let body='';
 for(const line of lines){body+=line+'\n';try{new vm.Script(body);return body;}catch(error){if(!(error instanceof SyntaxError))throw error;}}
 throw new Error('Could not extract '+name);
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));

function environment({failCleanup=null,asyncFailure=null}={}){
 const events=[],warnings=[],listeners=new Map(),timeouts=new Map();let nextTimer=1;
 const app={addEventListener(type,listener,capture){listeners.set(type,{listener,capture});}};
 const context=vm.createContext({
  saveProtectionPaused621:false,exploreActionGeneration:12,secretRoomAutoRunning:true,
  battle:{auto:true,busy:false,resultSettled:false},battleBiomePanelTimer:42,
  app,screen:'equipment',Promise,Math,Number,String,JSON,
  console:{warn:(...args)=>warnings.push(args)},
  setTimeout(fn,delay){const id=nextTimer++;timeouts.set(id,{fn,delay});events.push(['timer',id,delay]);return id;},
  clearTimeout:id=>{timeouts.delete(id);events.push(['clear-timeout',id]);},
  clearInterval:id=>events.push(['clear-interval',id]),
  battleSpeed:()=>2,
  save:{state:{player:{gold:1000,inRun:true},settings:{autoBattle:true},inventory:{potions:3}},readOnlyReason621:null,save(){events.push(['save']);return true;}},
 });
 const cleanup=name=>(...args)=>{
  assert.equal(context.saveProtectionPaused621,true,name+' runs after the stop flag');
  assert.equal(context.game?.running??false,false,name+' runs after the field stops');
  assert.equal(context.battle?.resultSettled??true,true,name+' runs after battle settlement is blocked');
  events.push([name,...args]);
  if(failCleanup===name)throw new Error('injected '+name);
  if(asyncFailure===name)return Promise.reject(new Error('injected async '+name));
 };
 context.game={running:true,paused:false,discardChapterTwoSave:false,elapsedTimer:43,
  disposeChapterTwo:cleanup('chapter-dispose'),disposeRoyal:cleanup('royal-dispose'),
  miniMapResizeObserver:{disconnect:cleanup('minimap-disconnect')},movableControlsResizeObserver:{disconnect:cleanup('controls-disconnect')},
  canvas:{onpointerdown(){},onpointermove(){},onpointerup(){},onpointercancel(){},onlostpointercapture(){}},
 };
 context.onlinePartyController={stopBackground:cleanup('background-stop'),disconnect:cleanup('socket-disconnect'),unmount:cleanup('online-unmount')};
 context.worldRaidClient428={unmount:cleanup('raid-unmount')};
 context.raceClient451={dispose:cleanup('race-dispose')};
 const load=(...names)=>vm.runInContext(names.map(functionSource).join('\n'),context);
 load('pauseProtectedGameplay625','scaledBattleDelay','wait');
 return {context,events,warnings,listeners,timeouts,load,fireTimers(){const pending=[...timeouts.values()];timeouts.clear();for(const {fn} of pending)fn();}};
}

test('protection stops field and battle before cleanup; disconnect precedes all client unmounts',()=>{
 const e=environment();e.context.pauseProtectedGameplay625();
 assert.equal(e.context.saveProtectionPaused621,true);
 assert.equal(e.context.exploreActionGeneration,13);
 assert.equal(e.context.secretRoomAutoRunning,false);
 assert.deepEqual({running:e.context.game.running,paused:e.context.game.paused,discard:e.context.game.discardChapterTwoSave},{running:false,paused:true,discard:true});
 assert.deepEqual({auto:e.context.battle.auto,busy:e.context.battle.busy,settled:e.context.battle.resultSettled},{auto:false,busy:true,settled:true});
 const names=e.events.map(row=>row[0]);
 for(const name of ['online-unmount','raid-unmount','race-dispose'])assert.ok(names.indexOf('socket-disconnect')<names.indexOf(name));
 assert.equal(e.events.find(row=>row[0]==='socket-disconnect')[1].leave,false);
 assert.equal(e.events.find(row=>row[0]==='online-unmount')[1].backgroundTransition,false);
 for(const key of ['onpointerdown','onpointermove','onpointerup','onpointercancel','onlostpointercapture'])assert.equal(e.context.game.canvas[key],null);
 assert.ok(e.events.some(row=>row[0]==='clear-interval'&&row[1]===43));
 assert.ok(e.events.some(row=>row[0]==='clear-timeout'&&row[1]===42));
 assert.equal(names.includes('save'),false);
});

test('one throwing or rejecting cleanup does not prevent remaining shutdown steps',async()=>{
 for(const failCleanup of ['background-stop','socket-disconnect','online-unmount','raid-unmount','race-dispose','chapter-dispose','royal-dispose','minimap-disconnect']){
  const e=environment({failCleanup,asyncFailure:'controls-disconnect'});
  assert.doesNotThrow(()=>e.context.pauseProtectedGameplay625());await flush();
  assert.equal(e.context.game.running,false,failCleanup);
  assert.equal(e.context.battle.resultSettled,true,failCleanup);
  assert.equal(e.context.game.canvas.onpointerdown,null,failCleanup);
  assert.ok(e.events.some(row=>row[0]==='controls-disconnect'),failCleanup);
  assert.equal(e.warnings.length,2,failCleanup);
 }
});

test('a disconnect notification failure still closes and detaches the old socket before views can send',()=>{
 for(const initialReadyState of [0,1,2,3]){
  const e=environment({failCleanup:'socket-disconnect'}),controller=e.context.onlinePartyController;
  let closes=0,sends=0,reconnects=0;
  const socket={readyState:initialReadyState,close(){closes++;this.readyState=2;},send(){sends++;}};
  controller.ws=socket;controller.connectionReady=true;controller.manualClose=false;
  controller.reconnectTimer=e.context.setTimeout(()=>reconnects++,800);
  const assertDetached=()=>{
   assert.equal(controller.ws,null);assert.equal(controller.connectionReady,false);assert.equal(controller.manualClose,true);
   if(controller.ws?.readyState===1)controller.ws.send('unexpected-unmount-message');
  };
  controller.unmount=assertDetached;e.context.worldRaidClient428.unmount=assertDetached;e.context.raceClient451.dispose=assertDetached;
  assert.doesNotThrow(()=>e.context.pauseProtectedGameplay625());e.fireTimers();
  assert.equal(closes,initialReadyState<2?1:0,'close only a connecting or open socket');
  assert.equal(sends,0);assert.equal(reconnects,0);assert.equal(controller.reconnectTimer,null);
  assert.equal(e.warnings.length,1);
 }
});

test('the fallback does not close a socket twice when ordinary disconnect already closed it',()=>{
 const e=environment(),controller=e.context.onlinePartyController;let closes=0;
 const socket={readyState:1,close(){closes++;this.readyState=2;}};controller.ws=socket;
 controller.disconnect=()=>{socket.close();controller.ws=null;};
 e.context.pauseProtectedGameplay625();assert.equal(closes,1);assert.equal(controller.ws,null);assert.equal(controller.connectionReady,false);
});

test('protection is idempotent and tolerates no active field, battle or online clients',()=>{
 const e=environment();e.context.game=null;e.context.battle=null;e.context.onlinePartyController=null;e.context.worldRaidClient428=null;e.context.raceClient451=null;
 e.context.pauseProtectedGameplay625();const count=e.events.length;
 assert.doesNotThrow(()=>e.context.pauseProtectedGameplay625());
 assert.equal(e.events.length,count);assert.equal(e.context.exploreActionGeneration,13);
});

test('capturing event guards also block scheduled programmatic clicks without blocking recovery outside app',()=>{
 const e=environment();e.context.pauseProtectedGameplay625();
 for(const type of ['click','change','input','submit','pointerdown','pointerup','keydown','keyup']){
  const registration=e.listeners.get(type);assert.equal(registration.capture,true,type);
  const event={prevented:false,stopped:false,preventDefault(){this.prevented=true;},stopImmediatePropagation(){this.stopped=true;}};
  registration.listener(event);assert.equal(event.prevented,true,type);assert.equal(event.stopped,true,type);
 }
 // Listeners are attached to #app only; body-mounted recovery actions do not
 // belong to this event path and stay usable.
 assert.equal(e.listeners.size,8);
});

test('normal battle wait preserves the same speed scaling, minimum delay and single completion',async()=>{
 const e=environment();let completed=0;
 const first=e.context.wait(300).then(()=>completed++),second=e.context.wait(0).then(()=>completed++);
 assert.deepEqual([...e.timeouts.values()].map(timer=>timer.delay),[150,20]);
 assert.equal(completed,0);e.fireTimers();await Promise.all([first,second]);assert.equal(completed,2);
});

test('an in-flight wait never resumes a mutation after protection, and new waits allocate no timer',async()=>{
 const e=environment();let continued=0;
 e.context.wait(300).then(()=>{continued++;e.context.save.state.player.gold++;});
 e.context.pauseProtectedGameplay625();e.fireTimers();await flush();
 assert.equal(continued,0);assert.equal(e.context.save.state.player.gold,1000);
 e.context.wait(300).then(()=>continued++);assert.equal(e.timeouts.size,0);await flush();assert.equal(continued,0);
});

test('pagehide does not create or save a new checkpoint once protected, while still releasing the writer',()=>{
 const line=source.split('\n').find(line=>line.startsWith('window.addEventListener("pagehide"'));
 assert.ok(line,'actual pagehide registration exists');
 for(const mode of ['battle','chapterTwo','royal','explore']){
  const e=environment(),calls=[];let handler;
  e.context.saveProtectionPaused621=true;
  e.context.game={running:true,chapterTwo:mode==='chapterTwo',royal:mode==='royal',saveChapterTwo(){calls.push('chapter-save');},player:{x:1,y:1}};
  e.context.battle=mode==='battle'?{}:null;
  Object.assign(e.context,{window:{addEventListener(type,fn){assert.equal(type,'pagehide');handler=fn;}},getSaveCoordination621:()=>({release:reason=>calls.push(reason)}),
   saveBattleCheckpoint:()=>calls.push('battle-save'),persistExpeditionSnapshot:()=>calls.push('field-save'),expeditionSnapshotFromGame:()=>calls.push('new-snapshot'),royalState:()=>{calls.push('royal-state');return {};}});
  vm.runInContext(line,e.context);handler();
  assert.deepEqual(calls,['SAVE_SESSION_SUSPENDED'],mode);
  assert.equal(e.events.some(row=>row[0]==='save'),false,mode);
 }
});

test('ordinary pagehide still writes the current battle checkpoint before writer release',()=>{
 const e=environment(),calls=[];let handler;
 Object.assign(e.context,{window:{addEventListener(type,fn){handler=fn;}},getSaveCoordination621:()=>({release:reason=>calls.push(reason)}),saveBattleCheckpoint:()=>calls.push('battle-save')});
 vm.runInContext(source.split('\n').find(line=>line.startsWith('window.addEventListener("pagehide"')),e.context);
 handler();assert.deepEqual(calls,['battle-save','SAVE_SESSION_SUSPENDED']);
});

test('protected entry points do not redraw, start combat, move screens, consume items or mutate transactions',async()=>{
 const e=environment();e.context.saveProtectionPaused621=true;
 e.load('render','go','startBattle','requestEscape','resolveEscape','useBattleItem','chapterTwoCommit','runSecretRoomAuto','persistExpeditionSnapshot','queueExpeditionCheckpoint');
 const before=JSON.stringify(e.context.save.state);let changes=0;
 assert.doesNotThrow(()=>e.context.render());assert.doesNotThrow(()=>e.context.go('home'));assert.equal(e.context.screen,'equipment');
 assert.doesNotThrow(()=>e.context.startBattle([{id:'enemy'}]));
 await e.context.requestEscape();assert.equal(await e.context.resolveEscape(),false);
 await e.context.useBattleItem('potions','ally');await e.context.runSecretRoomAuto();
 assert.equal(e.context.persistExpeditionSnapshot({world:{}}),null);e.context.queueExpeditionCheckpoint();
 const result=e.context.chapterTwoCommit(()=>{changes++;return {ok:true};});assert.equal(result.ok,false);assert.equal(result.protected,true);assert.equal(changes,0);
 assert.equal(JSON.stringify(e.context.save.state),before);assert.equal(e.timeouts.size,0);assert.equal(e.events.some(row=>row[0]==='save'),false);
});

test('already settled battle blocks existing victory, defeat, command and round continuations',async()=>{
 const e=environment();e.context.pauseProtectedGameplay625();
 e.load('win','lose','command','enemyTurn','finishCurrentAction','endRound','continueBattleFlow','saveBattleCheckpoint','renderBattle','finishSpecialBattle');
 const before=JSON.stringify(e.context.save.state);
 for(const name of ['win','lose','command','enemyTurn','finishCurrentAction','endRound','continueBattleFlow','saveBattleCheckpoint','renderBattle','finishSpecialBattle'])await e.context[name]();
 assert.equal(JSON.stringify(e.context.save.state),before);assert.equal(e.events.some(row=>row[0]==='save'),false);
});

test('a consumable awaiting a natural trait cannot consume its item after protection',async()=>{
 const e=environment(),ally={id:'ally',currentHp:10,speciesId:'wolf'};let finishTrait;
 e.context.battle={auto:false,busy:false,resultSettled:false,itemMenu:true,itemTargetType:'potions',itemTargetActorId:'ally',party:[ally]};
 Object.assign(e.context,{actor:()=>ally,calculatedStats:()=>({hp:100}),currentTurnEntry:()=>({type:'ally'}),prepareBattleUltimates358(){},ultimateIsolated:()=>false,ultimateBasicOnly:()=>false,
  runSingleNatural410:()=>new Promise(resolve=>finishTrait=resolve),isHeroResonanceSpecies(){throw new Error('must not reach item commit');}});
 e.load('useBattleItem');const pending=e.context.useBattleItem('potions','ally');
 assert.equal(typeof finishTrait,'function');e.context.pauseProtectedGameplay625();finishTrait(false);await pending;
 assert.equal(e.context.save.state.inventory.potions,3);assert.equal(ally.currentHp,10);assert.equal(e.events.some(row=>row[0]==='save'),false);
});

test('a separate recovery-gauge RAF promise cannot resume its caller after protection',async()=>{
 const e=environment();let finishGauge,continued=false;
 const makeNode=()=>({style:{},classList:{add(){},remove(){}},setAttribute(){},appendChild(){},remove(){},isConnected:true,offsetWidth:10});
 const label=makeNode(),fill=makeNode(),bar=makeNode(),element=makeNode();
 bar.querySelector=selector=>selector==='.bar-label'?label:fill;element.querySelector=()=>bar;
 Object.assign(e.context,{document:{createElement:makeNode},window:{matchMedia:()=>({matches:false})},battleResourceState:()=>({max:100,current:60,rate:60}),battleTarget:()=>element,burstParticles(){},
  runBattleGaugeAnimation:()=>new Promise(resolve=>finishGauge=resolve)});
 e.load('animateBattleRecoveryGauge');e.context.animateBattleRecoveryGauge({target:'ally',resource:'hp',from:30}).then(()=>continued=true);
 assert.equal(typeof finishGauge,'function');e.context.pauseProtectedGameplay625();finishGauge();await flush();
 assert.equal(continued,false);assert.equal(e.timeouts.size,0);
});

test('a queued exploration checkpoint stops before constructing or saving a snapshot',()=>{
 const e=environment();e.context.expeditionSaveTimer=null;
 Object.assign(e.context,{expeditionSnapshotFromGame(){throw new Error('must not build a snapshot after protection');},persistExpeditionSnapshot(){throw new Error('must not persist after protection');}});
 e.load('queueExpeditionCheckpoint');e.context.queueExpeditionCheckpoint();assert.equal(e.timeouts.size,1);
 e.context.pauseProtectedGameplay625();assert.doesNotThrow(()=>e.fireTimers());assert.equal(e.context.expeditionSaveTimer,null);
});
