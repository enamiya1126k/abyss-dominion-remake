// Native ordinary exploration controller. No iframe, GM boot or secondary
// save. Pending walk steps are applied to a fresh checkpoint in the same
// transaction as contact effects, so failed writes cannot consume discoveries.
import {openNormalBattle708} from './ChapterThreeBattle708.js';
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
import {CHAPTER_THREE_PUBLIC_ENABLED706,CHAPTER_THREE_SAVE_KEY706,readChapterThreeCheckpoint706,commitChapterThreeTransaction706} from './ChapterThreePersistence706.js';
import {withNormalChapterThreeDraft706,withChapterThreeAssetGrant709} from './ChapterThreeSaveCodec706.js';
import {cityRememberPosition649,cityInteract649,enterForest684,enterHarbor687,enterMine688,enterTrade689,enterHistory690,cityClaimRegionalMemory698} from './CityWorld649.js';
import {claimForestReward685} from './CityRegion684.js';
import {claimHarborReward687} from './HarborRegion687.js';
import {claimMineReward688} from './MineRegion688.js';
import {claimTradeReward689} from './TradeRegion689.js';
import {claimHistoryReward690} from './HistoryRegion690.js';
import {claimRegionalReward687} from './RegionalTrials686.js';
import {drawGuardianSummon702,exchangeGuardian702} from './GuardianSummon702.js';
import {cityApplyFixtureReward677} from './CityServices662.js';

const fail=(reason='locked',message='第3章の記録を保存できませんでした。前回の記録を保持します。')=>({ok:false,reason,message});
const equal=(a,b)=>a?.x===b?.x&&a?.y===b?.y;
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const travel={elvard:enterForest684,nerevas:enterHarbor687,gradios:enterMine688,velx:enterTrade689,alzeon:enterHistory690};
export function normalChapterThreeReady707(save,{enabled=CHAPTER_THREE_PUBLIC_ENABLED706}={}){
 return Boolean(enabled===true&&!globalThis.__practiceBoot450&&save?.coordination621?.ok&&!save.readOnlyReason621&&chapterThreeUnlocked632(save.state)&&!save.state.player?.inRun&&!save.state.activeBattle&&typeof save.save==='function');
}
// 'enabled' is supplied by build configuration, never URL/session storage.
// Unit and browser fixtures may inject it against isolated test saves.
export function openNormalChapterThree707(save,{enabled=CHAPTER_THREE_PUBLIC_ENABLED706,statsFor,mpFor,createEquipment,createMonster,createMagicCircleInstance,speciesFor,random,prepareParty}={}){
 const factories={statsFor,mpFor,createEquipment,createMonster,createMagicCircleInstance,speciesFor,random};
 const ready=()=>normalChapterThreeReady707(save,{enabled});
 if(!ready())return fail();
 let decoded;
 try{decoded=readChapterThreeCheckpoint706(save.state);}catch{return fail('invalid','第3章の保存形式を読み込めません。上書きせず拠点へ戻ります。');}
 if(!decoded){
  const created=commitChapterThreeTransaction706(save,{initialize:{statsFor,mpFor},mutate:()=>({ok:true})});
  if(!created.ok)return fail(created.reason);
  decoded=created;
 }
 let runtime=decoded.run,pending=[],closed=false,busy=false,checkpoint=save.state[CHAPTER_THREE_SAVE_KEY706];
 const active=()=>!closed&&!busy&&ready()&&save.state[CHAPTER_THREE_SAVE_KEY706]===checkpoint;
 const recover=()=>{pending=[];try{runtime=readChapterThreeCheckpoint706(save.state).run;checkpoint=save.state[CHAPTER_THREE_SAVE_KEY706];}catch{closed=true;}};
 function notePosition(point){
  if(!active()||!Number.isInteger(point?.x)||!Number.isInteger(point?.y))return false;
  const last=pending.at(-1)??runtime.position;
  if(equal(last,point))return true;
  if(distance(last,point)!==1||runtime.world.tiles[point.y]?.[point.x]!==0||pending.length>=2048)return false;
  pending.push({x:point.x,y:point.y});return true;
 }
 // The canvas mutates its own display run; keep a separate authoritative run
 // so notePosition can verify adjacency independently of the visual animation.
 function displayRun(){
  if(closed)return null;
  try{const {run}=readChapterThreeCheckpoint706(save.state);for(const p of pending)cityRememberPosition649(run,p);return run;}catch{return null;}
 }
 function act(work){
  if(!active()||typeof work!=='function')return fail();
  busy=true;let rejection;
  try{
   const result=commitChapterThreeTransaction706(save,{mutate:(s,r,_,boot)=>{
    for(const p of pending){if(distance(r.position,p)!==1||!cityRememberPosition649(r,p))return {ok:false};}
    const receipt=work(s,r,boot);
    if(!receipt?.ok)rejection=receipt;
    return receipt;
   }});
   if(!result.ok){recover();return rejection?.ok===false?{...rejection,message:rejection.message??'条件を確認してください。'}:fail(result.reason);}
   pending=[];runtime=result.run;checkpoint=save.state[CHAPTER_THREE_SAVE_KEY706];return result.receipt;
  }finally{busy=false;}
 }
 function flush(){if(!active())return fail();return pending.length?act(()=>({ok:true})):({ok:true});}
 function inspect(work){
  if(!active()||typeof work!=='function')return fail();
  try{
   const draft=structuredClone(save.state),{run}=readChapterThreeCheckpoint706(draft);
   prepareParty?.(draft);
   for(const m of draft.monsters.filter(m=>draft.party.includes(m.id))){if(m.currentHp==null)m.currentHp=statsFor(m).hp;if(m.currentMp==null)m.currentMp=mpFor(m);}
   for(const p of pending)if(distance(run.position,p)!==1||!cityRememberPosition649(run,p))return fail('invalid');
   // Read scopes are detached; even an accidental mutation cannot touch
   // live resources or establish a valid persistent battle ticket.
   return withNormalChapterThreeDraft706(draft,run,context=>work(draft,run,context));
  }catch{return fail('invalid');}
 }
 function contact(target){
  return act((state,run,boot)=>{
   if(!target||!equal(run.position,target))return fail('position');
   const actual=target.type==='fixture'?{id:target.id,type:'fixture',fixtureId:target.fixtureId,x:target.x,y:target.y}:run.world.objects.find(o=>o.id===target.id&&equal(o,target));
   const result=actual&&cityInteract649(run,actual);
   if(!result?.ok)return fail('contact');
   // Capital gifts and regional memories are ordinary currency, with
   // their receipt flags saved atomically with the encounter itself.
   if(result.reward677){const v=cityApplyFixtureReward677(state,run,boot,result.reward677);if(!v.ok)return fail('reward');result.text+='\n【獲得】'+v.gold.toLocaleString('ja-JP')+' GOLD';}
   if(result.memoryReward698){const v=cityClaimRegionalMemory698(state,run,boot,result.memoryReward698);if(!v.ok)return fail('reward');result.text+='\n【獲得】'+v.gold.toLocaleString('ja-JP')+' GOLD／魔晶石 '+v.crystals+'個／深淵の鍵 '+v.abyssKeys+'個';}
   const regional=[['forestReward685',claimForestReward685],['harborReward687',claimHarborReward687],['mineReward688',claimMineReward688],['tradeReward689',claimTradeReward689],['historyReward690',claimHistoryReward690]].find(([key])=>result[key]);
   if(regional){
    const receipt=withChapterThreeAssetGrant709(state,run,boot,state,()=>regional[1](state,run,boot,result[regional[0]],factories));
    if(!receipt.ok)return fail(receipt.reason,receipt.reason==='full'?'所持枠が満杯です。空きを作って再び訪ねてください。':'報酬を確定できませんでした。未受領の記録を保持します。');
    result.text+='\n【獲得】'+receipt.name+(receipt.level?' Lv.'+receipt.level:'')+'。装備・魔法陣画面から確認できます。';
   }
   return result;
  });
 }
 function claimBoss(id){return act((s,r,b)=>claimRegionalReward687(s,r,b,id,factories));}
 function summon(count){return act((s,r,b)=>drawGuardianSummon702(s,r,b,count,factories));}
 function exchangeGuardian(id,kind){return act((s,r,b)=>exchangeGuardian702(s,r,b,id,kind,factories));}
 function enterRegion(id){return Object.hasOwn(travel,id)?act((s,r,b)=>({ok:travel[id](s,r,b)===true})):fail('region');}
 function beginBattle(options){
  if(!active()||!flush().ok)return fail();
  const opened=openNormalBattle708(save,{...options,enabled,statsFor,mpFor,prepareParty});
  if(!opened.ok)return opened;busy=true;let done=false;
  return {...opened,done:()=>{if(done)return;done=true;opened.lease.cancel();busy=false;recover();}};
 }
 function close(){const result=flush();if(result.ok)closed=true;return result;}
 return {ok:true,session:Object.freeze({displayRun,notePosition,contact,flush,inspect,act,enterRegion,claimBoss,summon,exchangeGuardian,beginBattle,close,active,discardWalk:recover})};
}
