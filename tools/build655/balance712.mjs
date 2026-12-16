// Native combat acceptance fixtures. No player data, artificial damage,
// forced hits, replenishment between waves or injected battle outcomes.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {loadNativeRuntime,createContext,rng} from '../build631/native-harness.mjs';
import {initialBattleBasis706,bindBattleBasis706,withNormalChapterThreeDraft706} from '../../src/chapterThree/ChapterThreeSaveCodec706.js';
import {beginCityGuardian681,restoreCityGuardian706,ELVARD681} from '../../src/chapterThree/CityGuardian681.js';
import {REGIONAL_TRIALS686,beginRegionalTrial686,restoreRegionalTrials706} from '../../src/chapterThree/RegionalTrials686.js';
import {beginRoyalCampaign691,settleRoyalCampaign691} from '../../src/chapterThree/RoyalCampaign691.js';
import {GUARDIAN_IDS702} from '../../src/chapterThree/GuardianAllies702.js';

export const teams={
 mixed:['ch2_dracia','ch2_rucie','ch2_velg','ch2_astera'],
 storm:['ch2_dracia','ch2_calista','ch2_solenne','ch2_ione'],
 dusk:['ch2_rostia','ch2_althea','ch2_shion','ch2_ione'],
 heroes:['myth_enami','myth_yori','myth_hide','myth_rion'],
};
const noop=()=>{};
export function fixture(runtime,{team='mixed',level=2000,grown=level,seed=712,gear=true}={}){
 const state=structuredClone(runtime.defaultState),{context:c,native,timers}=createContext(runtime,state,seed);
 Object.assign(c,{normalBattle708:{},chapterThreeCityRun649:null,game:{city649:true,running:true,saveChapterTwo:noop},
  stopGame:noop,Image:class{},abortNormalBattle708:message=>{throw Error(message);}});
 for(const name of ['guardianEffect692','battleTarget','setMonsterVisualFrame','elvardPose683','elvardEffect683','gradiosEffect691'])c[name]=noop;
 c.finishPractice450=verdict=>{assert.equal(verdict,'引き分け');c.battle.outcome='draw';c.battle.resultSettled=true;};
 state.player.inRun=false;state.player.maxFloor=100;state.chapterTwo376={areaClears378:{4:1}};
 state.primordial422={cleared:true,endingRead:true};state.activeBattle=null;
 state.settings.contextualGuide={disabled:true};state.settings.exploreAutoMode='off';state.inventory={};
 state.equipment=[];state.monsters=teams[team].map((id,i)=>{
  const m=c.createMonster(id,{level,rank:1,traitId:'steady'});m.id='member-'+i;
  if(gear){
   const w=team==='heroes'?c.createSignatureEquipment(id,0):Object.assign(c.createEquipment('weapon',{rarity:'LR'}),{level:1400,plus:15});
   w.id='weapon-'+i;w.equippedBy=m.id;m.equipment.weaponRight=w.id;state.equipment.push(w);
  }
  return m;
 });
 state.party=state.monsters.map(m=>m.id);c.normalizeEquipmentState();
 const opts={statsFor:c.calculatedStats,mpFor:c.maxMp};
 const basis=initialBattleBasis706(state,opts);
 if(grown!==level){
  for(const m of state.monsters){m.level=grown;m.totalExp=c.experienceBeforeLevel?.(m,grown)??m.totalExp;m.currentHp=m.currentMp=null;}
  c.normalizeEquipmentState();
 }
 return {state,c,native,timers,opts,basis};
}
export function startTrial(f,id,support=5){
 const {state,c,opts,basis}=f,royal=id==='royal',def=id==='elvard'?ELVARD681:REGIONAL_TRIALS686[id];
 const gate={id:royal?'defense:royal_marshal':'gate:'+def.route,x:1,y:1};
 const exterior={objects:[gate]},run={world:exterior,exterior,position:{x:1,y:1},routeBriefings680:[def?.route],defenseBriefed690:true};
 bindBattleBasis706(run,basis);
 if(royal){
  const record={cleared:true,attempts:1,last:'勝利'},defeated=GUARDIAN_IDS702.slice(support);
  if(defeated.includes('elvard'))restoreCityGuardian706(run,record);
  restoreRegionalTrials706(run,Object.fromEntries(defeated.filter(k=>k!=='elvard').map(k=>[k,{record:{...record,rewarded:false},support:null}])));
 }
 const begin=royal?beginRoyalCampaign691:id==='elvard'?beginCityGuardian681:beginRegionalTrial686;
 const started=withNormalChapterThreeDraft706(state,run,boot=>begin(state,run,{...opts,boot,id}));
 assert.ok(started,id);
 if(royal){assert.equal(started.ticket.defenseSupport690.count,support);assert.ok(c.startRoyalCampaignStage691(started));}
 else assert.ok(c.startCityGuardianPractice681(id,started));
 return run;
}
export async function simulate(runtime,{seed=712,id='elvard',support=5,...profile}={}){
 const prior=Math.random;
 try{
  Math.random=rng(712);
  const f=fixture(runtime,{...profile,seed}),{c,state,timers,native}=f;
  Math.random=rng(seed);
  const run=startTrial(f,id,support),stages=[];
  for(;;){
   const b=c.battle;
   b.auto=true;
   while(timers.length)await timers.shift()();
   for(let n=0;!b.resultSettled&&n<1000;n++)await native.continueBattleFlow();
   assert.ok(b.resultSettled&&b.outcome,'combat stalled at turn '+b.turn);
   const remaining=Math.round(100*b.enemies.reduce((s,m)=>s+m.hp,0)/b.enemies.reduce((s,m)=>s+m.maxHp,0));
   const health=Math.round(100*b.party.reduce((s,m)=>s+m.currentHp,0)/b.party.reduce((s,m)=>s+c.calculatedStats(m).hp,0));
   stages.push({result:b.outcome,turn:b.turn,remaining,health});
   if(id!=='royal'||b.outcome!=='win'||b.royalCampaignTicket691.stage===6)break;
   c.syncPersistentAilments(b);
   const receipt=withNormalChapterThreeDraft706(state,run,boot=>settleRoyalCampaign691(state,run,b.royalCampaignTicket691,b,'勝利',{boot}));
   assert.ok(receipt.next);c.battle=null;
   assert.ok(c.startRoyalCampaignStage691(receipt.next));
  }
  return stages;
 }finally{Math.random=prior;}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const runtime=await loadNativeRuntime();
 for(const team of Object.keys(teams))for(const grown of [2000,2800,3800]){
  const results={};
  for(const target of [...GUARDIAN_IDS702,5,4,3,2,1,0]){
   const royal=typeof target==='number';
   const rows=await simulate(runtime,{team,grown,...(royal?{id:'royal',support:target}:{id:target})});
   results[target]=rows.map(x=>x.result==='win'?'W'+x.turn+'('+x.health+')':(x.result==='draw'?'D':'L')+x.turn+'('+x.remaining+')').join('/');
  }
  console.log(team,grown,JSON.stringify(results));
 }
}
