// An ordinary Chapter III fight borrows the native combat engine, never the
// ordinary writer. Only a validated terminal result publishes a projection.
import {chapterThreeUnlocked632,CHAPTER_THREE_PUBLIC_ENABLED706,CHAPTER_THREE_SAVE_KEY706} from './ChapterThreeGate632.js';
import {readChapterThreeCheckpoint706,exportChapterThreeCheckpoint706} from './ChapterThreePersistence706.js';
import {withNormalChapterThreeDraft706,require706} from './ChapterThreeSaveCodec706.js';
import {beginCityGuardian681,settleCityGuardian681} from './CityGuardian681.js';
import {beginRegionalTrial686,settleRegionalTrial686} from './RegionalTrials686.js';
import {beginRoyalCampaign691,settleRoyalCampaign691,royalEnemyId691} from './RoyalCampaign691.js';
import {recordWeaponKill,chapterThreeWeaponIdentity710} from '../services/WeaponMastery.js';
const consumables=['potions','highPotions','partyPotions','manaPotions','highManaPotions','partyManaPotions','fullManaPotions','partyFullManaPotions','reviveLeaves','statusCures','partyStatusCures','fullHeals','partyFullHeals'];
const fail=reason=>({ok:false,reason,message:'第3章の戦闘記録を保存できませんでした。前回の記録を保持します。'});
export function openNormalBattle708(real,{id,royal=false,statsFor,mpFor,prepareParty,enabled=CHAPTER_THREE_PUBLIC_ENABLED706}={}){
 const writable=()=>enabled===true&&!globalThis.__practiceBoot450&&real?.coordination621?.ok&&!real.readOnlyReason621;
 if(!writable()||!chapterThreeUnlocked632(real.state)||real.state.activeBattle||real.state.player.inRun)return fail('locked');
 const original=real.state,signature=JSON.stringify(original);let draft,run,basis,started;
 try{
  draft=structuredClone(original);({run,basis}=readChapterThreeCheckpoint706(draft));
  // Native skills, equipment authorities and abyss bonuses are non-enumerable.
  // Rebuild them from the cloned loadout before computing vitals or fighting.
  prepareParty?.(draft);
  for(const m of draft.monsters.filter(m=>draft.party.includes(m.id))){if(m.currentHp==null)m.currentHp=statsFor(m).hp;if(m.currentMp==null)m.currentMp=mpFor(m);}
  started=withNormalChapterThreeDraft706(draft,run,boot=>royal?beginRoyalCampaign691(draft,run,{boot,statsFor,mpFor}):(id==='elvard'?beginCityGuardian681:beginRegionalTrial686)(draft,run,{boot,statsFor,mpFor,id}));
 }catch{return fail('invalid');}
 if(!started)return fail('conditions');
 let ticket=started.ticket,expected=started.opponent,closed=false,terminal=null;
 const kills=[];
 const unchanged=()=>real.state===original&&JSON.stringify(original)===signature;
 const facade=Object.freeze({state:draft,get coordination621(){return real.coordination621;},get readOnlyReason621(){return real.readOnlyReason621;},save:()=>!closed&&writable()});
 const cancel=()=>{closed=true;};
 function settle(battle,result){
  if(closed||terminal||!writable()||!unchanged())return fail('conflict');
  const own=draft.party.map(id=>draft.monsters.find(m=>m.id===id));
  if(!battle?.normalCityBattle708||battle.specialBattleType!=='practice450'||battle.resultSettled!==true||battle[royal?'royalCampaignTicket691':'cityGuardianTicket681']!==ticket||!own.length||!own.every(m=>m&&Number.isFinite(m.currentHp)&&battle.party?.includes(m))||battle.party.length!==own.length)return fail('invalid');
  if(result==='敗北'&&own.some(m=>m.currentHp>0)||result==='勝利'&&(!own.some(m=>m.currentHp>0)||!battle.enemies?.length||battle.enemies.some(e=>!Number.isFinite(e.hp)||e.hp>0))||result==='引き分け'&&!(battle.turn>100))return fail('invalid');
  try{
   const receipt=withNormalChapterThreeDraft706(draft,run,boot=>(royal?settleRoyalCampaign691:id==='elvard'?settleCityGuardian681:settleRegionalTrial686)(draft,run,ticket,battle,result,{boot}));
   if(!receipt.ok)return fail('invalid');
   // Replay only native finishing blows against the validated wave; never
   // copy mutable draft equipment or arbitrary mastery counters.
   const verified=expected.party.flatMap((opponent,index)=>{
    const enemyId=royal?royalEnemyId691(ticket.stage,index):'enemy-city-'+id+(id==='elvard'?'681':'686');
    const enemy=battle.enemies.find(e=>e.id===enemyId);
    return enemy?.cityGuardian681===opponent.cityGuardian681&&enemy.normalCityMastery710===true&&enemy.weaponKillRecorded===true&&enemy.hp<=0&&!enemy.captured&&draft.party.includes(enemy.defeatedByMonsterId)&&chapterThreeWeaponIdentity710(enemy.cityGuardian681)
     ?[{monsterId:enemy.defeatedByMonsterId,id:enemy.cityGuardian681}]:[];
   });
   kills.push(...verified);
   if(receipt.next){ticket=receipt.next.ticket;expected=receipt.next.opponent;}else terminal=receipt;
   return receipt;
  }catch{return fail('invalid');}
 }
 function commit(){
  if(closed||!terminal||!writable()||!unchanged()){cancel();return fail('conflict');}
  try{
   const projected=structuredClone(original);
   for(const kill of kills)recordWeaponKill(projected,kill.monsterId,{speciesId:"slime",cityGuardian681:kill.id,normalCityMastery710:true});
   for(const id of original.party){
    const from=draft.monsters.find(m=>m.id===id),to=projected.monsters.find(m=>m.id===id);
    require706(from&&to&&Number.isFinite(from.currentHp)&&from.currentHp>=0&&Number.isFinite(from.currentMp)&&from.currentMp>=0);
    to.currentHp=Math.min(from.currentHp,statsFor(from).hp);to.currentMp=Math.min(from.currentMp,mpFor(from));
    for(const key of ['ailments','persistentAilments','statuses','status','skillProgress']){
     if(Object.hasOwn(from,key))to[key]=structuredClone(from[key]);else delete to[key];
    }
   }
   for(const key of consumables){
    const prev=original.inventory?.[key]??0,next=draft.inventory?.[key]??0;
    require706(Number.isSafeInteger(next)&&next>=0&&next<=prev);
    if(Object.hasOwn(original.inventory,key)||next)projected.inventory[key]=next;
   }
   require706(Number.isSafeInteger(draft.player.gold)&&draft.player.gold>=0&&draft.player.gold<=original.player.gold);
   projected.player.gold=draft.player.gold;
   projected[CHAPTER_THREE_SAVE_KEY706]=exportChapterThreeCheckpoint706(run,basis);
   require706(writable()&&unchanged());
   real.state=projected;
   if(real.save()!==true)throw Error('write');
   closed=true;return {ok:true,receipt:terminal};
  }catch{if(real.state!==original)real.state=original;cancel();return fail('write');}
 }
 return {ok:true,lease:Object.freeze({facade,started,settle,commit,cancel})};
}
