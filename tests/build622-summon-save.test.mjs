import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';

const source=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const baseline=JSON.parse(fs.readFileSync(new URL('./fixtures/build622-summon621.json',import.meta.url),'utf8'));
const clone=value=>JSON.parse(JSON.stringify(value));
function functionSource(name){
 const start=source.search(new RegExp('^function '+name+'\\(','m'));
 assert.notEqual(start,-1,name);
 const rest=source.slice(start),next=rest.slice(rest.indexOf('(')+1).search(/^(?:function |const |let )/m);
 return next<0?rest:rest.slice(0,rest.indexOf('(')+1+next).trimEnd();
}
const initialState=()=>({
 player:{crystals:100000,gold:732,maxFloor:90},
 monsters:[{id:'kept-monster',speciesId:'kept',level:327}],
 equipment:[{id:'kept-equipment',level:93}],reserveEquipment:[],bossEquipmentVault:[],
 inventory:{experienceItems:4,captureCrystals:23},
 codex:{captures:{kept:1},encounters:{kept:2},equipment:{}},
 gacha:{firstTenUsed:false,tutorialFreeSummons:2,lastDailyKey:null,pity:{count:2},drawHistory:{}},
 settings:{contextualGuide:{pending:{starterGacha:true},completed:{},newestMonsterId:null}},
 flags:{existing:true},notices:{rewardInbox:[]},achievements:{progress:7},
 activeBattle:{turn:7,unclaimedReward:{id:'keep-result'}},onlineParty:{claimedRewards:['keep-receipt']}
});

// Run the real entry points and result presenter. Dependencies provide a
// deterministic draw stream and mutate all categories a draw can affect;
// no browser storage, production save or server is accessed.
function environment({old=false,...options}={}){
 const state=initialState();options.setup?.(state);
 const events=[],draws=[],random=[],presentations=[],modals=[],timers=[],messages=[];
 let disk=JSON.stringify(state),saveAttempts=0,writes=0,drawCount=0,seed=options.seed??622;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;const value=seed/4294967296;random.push(value);return value;};
 const math=Object.create(Math);math.random=rand;
 const node=()=>{
  const selectors=new Map(),classes=new Set();
  return {isConnected:true,hidden:false,disabled:false,dataset:{},innerHTML:'',
   classList:{add(...values){values.forEach(v=>classes.add(v));},remove(...values){values.forEach(v=>classes.delete(v));}},
   querySelector(selector){if(!selectors.has(selector))selectors.set(selector,node());return selectors.get(selector);},
   querySelectorAll(selector){return selector==='[data-chapter397-pull]'?this.pulls:[];},
   remove(){this.isConnected=false;},scrollIntoView(){},focus(){},
   pulls:[]
  };
 };
 const save={state,readOnlyReason621:options.readonly?{code:'SAVE_WRITER_LOST',readonly:true}:null,
  save(){
   saveAttempts++;events.push('save-attempt');
   // SaveService normalizes state before serializing: failed saves must undo
   // these state changes too, not only refund the visible currency.
   this.state.flags.normalizedSave=true;
   if(!this.state.notices.rewardInbox.length)this.state.notices.rewardInbox.push({id:'collection-receipt'});
   if(options.saveFailure==='conflict'){
    this.readOnlyReason621={code:'SAVE_CONFLICT',readonly:true};context.saveProtectionPaused621=true;
    disk=JSON.stringify({...initialState(),player:{crystals:199999,gold:1000,maxFloor:90}});
    return false;
   }
   if(options.saveFailure==='throw'||options.failAt===saveAttempts)throw new Error('injected save failure');
   if(options.saveFailure==='false')return false;
   disk=JSON.stringify(this.state);writes++;events.push('saved');return true;
  }
 };
 const context=vm.createContext({save,saveProtectionPaused621:Boolean(options.paused),game:null,battle:null,screen:'home',Math:math,JSON,
  showToast:message=>messages.push(message),alert:message=>messages.push(message),
  requestAnimationFrame:()=>0,render(){},
  setTimeout:(fn,delay)=>{timers.push({fn,delay});return timers.length;},clearTimeout(){},
  document:{querySelectorAll:()=>[],querySelector:()=>null},
  app:{insertAdjacentHTML(_position,html){const modal=node();modal.html=html;modal.pulls=[1,10].map(count=>Object.assign(node(),{dataset:{chapter397Pull:String(count)}}));modals.push(modal);}},
  Modal(title,body){if(options.presentationThrows&&title.endsWith('召喚結果'))throw new Error('injected presentation failure');return {title,body};},
  topModal:()=>modals.at(-1),closeTopModal:()=>modals.at(-1)?.remove(),
  RARITY_ORDER:{N:0,R:1,SR:2,SSR:3,UR:4,LR:5,'神話':6,'深淵':7},
  MONSTER_STORAGE_CAP:500,gachaCost:(count,campaign)=>['beginner','daily','tutorial'].includes(campaign)?0:Number(count)*9,
  premiumCrystalCost:cost=>cost*10,weekdayGachaCost:(_kind,count)=>count*30,
  weekdayGachaSchedule:()=>({kind:'sunday',factions:['abyss','signature','experience']}),
  weekdayGachaKindAllowed:(kind,schedule)=>schedule.factions.includes(kind),
  signatureEligibleOwners:()=>[{ownerId:'kept'}],
  validSummonCount439:(value,max)=>Number.isInteger(Number(value))&&Number(value)>=1&&Number(value)<=max?Number(value):null,
  maxSummons439:()=>100,localDayKey:()=>'2026-12-09',
  normalizeContextualGuide:guide=>guide,
  guideStepDone:(guide,id)=>Boolean(guide.completed[id]),
  setGuidePending:(guide,key,value)=>{guide.pending[key]=value;},
  completeGuideStep:(guide,id)=>{const changed=!guide.completed[id];guide.completed[id]=true;return changed;},
  scheduleContextGuide:()=>events.push('scheduled-guide'),
  chapterTwoGachaUnlocked397:()=>true,chapterTwoGachaBody397:()=>'',bindGachaTabs397(){},openRarityGuide(){},chapterTwoGachaRates397:()=>'',
 });
 const leaf=(kind,type,details={})=>{
  const n=++drawCount,a=rand(),b=rand();draws.push({kind,details:clone(details),a,b});
  const s=save.state,id='draw-'+n,item={id,speciesId:kind,level:1+Math.floor(a*100),roll:b};
  s.gacha.drawHistory[kind]=(s.gacha.drawHistory[kind]??0)+1;s.achievements.progress++;
  if(type==='monster'){
   s.monsters.push(item);s.codex.captures[kind]=(s.codex.captures[kind]??0)+1;s.codex.encounters[kind]=(s.codex.encounters[kind]??0)+1;
  }else if(type==='equipment'){
   s.equipment.push(item);s.reserveEquipment.push({id:'reserve-'+id});s.bossEquipmentVault.push({id:'vault-'+id});s.codex.equipment[kind]=(s.codex.equipment[kind]??0)+1;
  }else if(type==='experience')s.inventory.experienceItems++;
  else s.player.gold+=100;
  if(options.drawFailureAt===n){
   if(options.drawFailure==='throw')throw new Error('injected partial draw failure');
   if(options.drawFailure==='rejected')return{ok:false,message:'injected rejected reward'};
   return null;
  }
  return {type,item,name:kind,rarity:'R',displayRarity:'R',isNew:true};
 };
 Object.assign(context,{
  rollPermanentSignatureHit:()=>rand()<.5,
  rollWeekdayEndgameHit:()=>rand()<.5,
  summonPermanentSignatureGear:()=>leaf('permanent-signature','equipment'),
  summonSignatureGear:()=>leaf('weekday-signature','equipment'),
  summonExperiencePack:()=>leaf('experience','experience'),
  summonEndgameGacha:kind=>leaf(kind,'monster'),
  summonOne:details=>leaf('ordinary',details.guaranteedMonster?'monster':details.guaranteedEquipment?'equipment':rand()<(details.monsterRate??.5)?'monster':'equipment',details),
  summonGoldOne:()=>leaf('gold','gold'),summonGuerrillaOne:details=>leaf('guerrilla','monster',details),
  rollSummonRarity:mode=>{const r=rand();return r<.25?'神話':r<.5?'LR':mode==='guaranteed'?'SR':'N';},
  rollSummonRarityWithPity:(mode,pity)=>({rarity:rand()<.5?'SR':'N',pity:{count:pity.count+1,mode}}),
  drawChapterTwoGacha397(s,count){s.player.crystals-=count*17;s.gacha.chapterTwoPulls=(s.gacha.chapterTwoPulls??0)+count;const results=Array.from({length:count},()=>leaf('chapterTwo','monster'));return options.chapterRejected?{ok:false,message:'chapter draw rejected'}:{ok:true,results};},
 });
 const common=['contextualGuideState','contextGuideDone','clearContextGuide','completeContextGuide','markNewMonsterForGuide','chapterTwoCommit'];
 const names=Object.keys(baseline.functions);
 vm.runInContext(common.map(functionSource).join('\n')+'\n'+(old?'':functionSource('commitSummon622')+'\n')+names.map(name=>old?baseline.functions[name]:functionSource(name)).join('\n'),context);
 const presenter=context.showSummonResults;
 context.showSummonResults=(results,deep=false,settings={})=>{
  events.push('present');presentations.push({results:clone(results),deep,settings:clone(settings),disk:JSON.parse(disk)});
  return presenter(results,deep,settings);
 };
 return {context,save,options,events,draws,random,presentations,modals,timers,messages,
  get disk(){return disk;},get saveAttempts(){return saveAttempts;},get writes(){return writes;},
  run(scenario){
   if(scenario.name==='chapter'){
    context.openChapterTwoGacha397();const button=modals.at(-1).pulls.find(button=>Number(button.dataset.chapter397Pull)===scenario.count);button.onclick();return button;
   }
   const args={permanent:[scenario.count],weekday:[scenario.kind,scenario.count],deep:[scenario.kind+'-'+(scenario.count===10?'ten':'single')],normal:[scenario.kind,scenario.count,{campaign:scenario.campaign??'standard'}]}[scenario.name];
   return context[{permanent:'performPermanentSignatureGacha',weekday:'performWeekdayGacha',deep:'performDeepGacha',normal:'performGachaBatch'}[scenario.name]](...args);
  }
 };
}

const affected=[
 {name:'permanent',count:10},
 ...['signature','experience','abyss'].map(kind=>({name:'weekday',kind,count:10})),
 ...['monster','equipment'].map(kind=>({name:'deep',kind,count:10})),
 {name:'normal',kind:'mixed',count:10},
 {name:'normal',kind:'monster',count:10,campaign:'beginner'},
 {name:'chapter',count:10}
];
const successful=[
 ...affected,
 ...affected.filter(s=>s.campaign!=='beginner').map(s=>({...s,count:1})),
 ...['monster','equipment','weapon','armor','accessory','gold','guerrilla'].map(kind=>({name:'normal',kind,count:10})),
 {name:'normal',kind:'mixed',count:20},
 {name:'normal',kind:'mixed',count:1,campaign:'daily'},
 {name:'normal',kind:'mixed',count:1,campaign:'tutorial'}
];

test('draw kernels remain byte-identical to Build621',()=>{
 for(const[name,expected]of Object.entries(baseline.unchangedDrawFunctions)){
  assert.equal(createHash('sha256').update(functionSource(name)).digest('hex'),expected,name);
 }
});

test('successful draws retain the same charges, outcomes, guarantees, history and random call sequence as Build621',()=>{
 for(const scenario of successful){
  const old=environment({old:true}),now=environment();old.run(scenario);now.run(scenario);
  const label=JSON.stringify(scenario);
  assert.deepEqual(now.draws,old.draws,label+' draw arguments / order');
  assert.deepEqual(now.random,old.random,label+' random calls');
  assert.deepEqual(clone(now.save.state),clone(old.save.state),label+' final state');
  assert.deepEqual(JSON.parse(now.disk),JSON.parse(old.disk),label+' saved state');
  assert.deepEqual(now.presentations.map(({disk,...result})=>result),old.presentations.map(({disk,...result})=>result),label+' results');
  assert.equal(now.saveAttempts,1,label+' saves exactly once');assert.equal(now.writes,1,label);
  assert.equal(now.presentations.length,1,label);
  assert.deepEqual(now.presentations[0].disk,clone(now.save.state),label+' saved before presentation');
  assert.deepEqual(now.events.slice(0,3),['save-attempt','saved','present'],label+' commit order');
 }
});

for(const saveFailure of ['false','throw'])test('every summon rolls back the complete state when save '+saveFailure,()=>{
 for(const scenario of affected){
  const env=environment({saveFailure}),before=clone(env.save.state),disk=env.disk;env.run(scenario);
  assert.deepEqual(clone(env.save.state),before,JSON.stringify(scenario));assert.equal(env.disk,disk);
  assert.equal(env.saveAttempts,1);assert.equal(env.writes,0);assert.equal(env.presentations.length,0);
  assert.equal(env.timers.length,0,'no successful-result or guide timer on failure');
  assert.ok(env.messages.some(message=>message.includes('保存できませんでした')));
 }
});

for(const drawFailure of ['null','rejected','throw'])test('a partial '+drawFailure+' result undoes all earlier rewards, inventory, history and currency',()=>{
 for(const scenario of affected){
  const env=environment({drawFailure,drawFailureAt:4}),before=clone(env.save.state),disk=env.disk;env.run(scenario);
  assert.ok(env.draws.length>=4);assert.deepEqual(clone(env.save.state),before,JSON.stringify(scenario));
  assert.equal(env.disk,disk);assert.equal(env.saveAttempts,0);assert.equal(env.presentations.length,0);
  assert.ok(env.messages.length>0);
 }
});

test('Build621 read-only and paused sessions consume no currency or random draws',()=>{
 for(const blocked of [{readonly:true},{paused:true},{readonly:true,paused:true}])for(const scenario of affected){
  const env=environment(blocked),before=clone(env.save.state),disk=env.disk;env.run(scenario);
  assert.deepEqual(clone(env.save.state),before);assert.equal(env.disk,disk);
  assert.equal(env.random.length,0);assert.equal(env.saveAttempts,0);assert.equal(env.presentations.length,0);
 }
});

test('a writer conflict during save retains the newer stored state and rolls back only the rejected local draw',()=>{
 for(const scenario of affected){
  const env=environment({saveFailure:'conflict'}),before=clone(env.save.state);env.run(scenario);
  assert.deepEqual(clone(env.save.state),before);
  assert.equal(JSON.parse(env.disk).player.crystals,199999);assert.equal(env.writes,0);
  assert.equal(env.save.readOnlyReason621.code,'SAVE_CONFLICT');assert.equal(env.context.saveProtectionPaused621,true);
  assert.equal(env.presentations.length,0);
 }
});

test('a failure configured for a second save is never reached by result presentation',()=>{
 for(const scenario of affected){
  const env=environment({failAt:2});env.run(scenario);
  assert.equal(env.saveAttempts,1);assert.equal(env.writes,1);assert.equal(env.presentations.length,1);
  assert.deepEqual(JSON.parse(env.disk),clone(env.save.state));assert.equal(env.messages.length,0);
 }
});

test('a presentation exception cannot refund or undo an already saved summon',()=>{
 for(const scenario of affected){
  const env=environment({presentationThrows:true}),before=clone(env.save.state);
  assert.throws(()=>env.run(scenario),/injected presentation failure/);
  assert.notDeepEqual(clone(env.save.state),before);assert.deepEqual(JSON.parse(env.disk),clone(env.save.state));
  assert.equal(env.saveAttempts,1);assert.equal(env.writes,1);assert.equal(env.messages.length,0);
 }
});

test('beginner guide and newest-monster state are saved with rewards and its deferred guide obeys protection',()=>{
 const env=environment();env.run({name:'normal',kind:'monster',count:10,campaign:'beginner'});
 const guide=JSON.parse(env.disk).settings.contextualGuide;
 assert.equal(guide.completed.starter_gacha_pull,true);assert.equal(guide.pending.starterGacha,false);
 assert.equal(guide.pending.partyAdd,true);assert.equal(guide.newestMonsterId,'draw-10');
 const next=env.timers.find(timer=>timer.delay===180);assert.ok(next);
 env.context.saveProtectionPaused621=true;next.fn();assert.equal(env.events.includes('scheduled-guide'),false);
});

test('completed party-add guide is not reopened by a successful summon',()=>{
 const env=environment({setup:state=>{state.settings.contextualGuide.completed.party_add=true;}});
 env.run({name:'deep',kind:'monster',count:10});
 assert.equal(env.save.state.settings.contextualGuide.pending.partyAdd,undefined);
 assert.equal(env.save.state.settings.contextualGuide.newestMonsterId,null);
 assert.deepEqual(JSON.parse(env.disk),clone(env.save.state));
});

test('second-chapter rejected operations roll back and a failed save leaves the same button retryable',()=>{
 const rejected=environment({chapterRejected:true}),before=clone(rejected.save.state);
 rejected.run({name:'chapter',count:10});assert.deepEqual(clone(rejected.save.state),before);
 assert.equal(rejected.saveAttempts,0);assert.deepEqual(rejected.messages,['chapter draw rejected']);
 const env=environment({saveFailure:'false'}),button=env.run({name:'chapter',count:10});
 assert.equal(button.disabled,false);assert.equal(env.presentations.length,0);
 env.options.saveFailure=null;button.onclick();assert.equal(env.presentations.length,1);assert.equal(env.writes,1);
 const snapshot=clone(env.save.state);button.onclick();assert.equal(env.presentations.length,1);
 assert.deepEqual(clone(env.save.state),snapshot,'the committed chapter button cannot draw twice');
});

test('normal free counters and pity are restored on a failed write',()=>{
 for(const scenario of [{name:'normal',kind:'mixed',count:1,campaign:'daily'},{name:'normal',kind:'mixed',count:1,campaign:'tutorial'},{name:'normal',kind:'mixed',count:20}]){
  const env=environment({saveFailure:'false'}),before=clone(env.save.state);env.run(scenario);
  assert.deepEqual(clone(env.save.state),before);assert.equal(env.presentations.length,0);
 }
});
