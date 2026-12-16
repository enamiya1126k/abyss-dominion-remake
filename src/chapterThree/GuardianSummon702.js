import {normalChapterThreeDraft706,withChapterThreeAssetGrant709,object706,int706,require706} from './ChapterThreeSaveCodec706.js';
// Normal and GM cities both use an isolated draft. Only normal transactions
// publish the completed draw or exchange together with its receipt.
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
import {ELVARD681,cityGuardianRecord681} from './CityGuardian681.js';
import {REGIONAL_TRIALS686,regionalTrialRecord686,chapterThreeGearLevel713,chapterThreePartyLevel713} from './RegionalTrials686.js';
import {GUARDIAN_IDS702,guardianSpeciesId702} from './GuardianAllies702.js';
import {FILNEA_REWARDS685} from './CityRegion684.js';
import {RIVERIA_REWARDS687} from './HarborRegion687.js';
import {GRANBEL_REWARDS688} from './MineRegion688.js';
import {TRADE_REWARDS689} from './TradeRegion689.js';
import {HISTORY_REWARDS690} from './HistoryRegion690.js';
export const GUARDIAN_SUMMON_RATES702=Object.freeze({guardian:2,equipment:6,circle:2,fragment:10,training:80});
export const GUARDIAN_SUMMON_COST702=100;
export const GUARDIAN_EXCHANGE_COST713=100;
export const GUARDIAN_FRAGMENTS713=Object.freeze({draw:10,duplicate:20});
// Add integer percentages before conversion so each original boundary stays exact.
const summonBands713=(()=>{
 let percent=0;
 return Object.entries(GUARDIAN_SUMMON_RATES702).map(([kind,rate])=>({kind,limit:(percent+=rate)/100}));
})();
const rewards={elvard:FILNEA_REWARDS685,nerevas:RIVERIA_REWARDS687,gradios:GRANBEL_REWARDS688,velx:TRADE_REWARDS689,alzeon:HISTORY_REWARDS690};
const record=new WeakMap();
const current=r=>record.get(r)??{draws:0,tickets:0,fragments:{}};
const def=id=>id==='elvard'?ELVARD681:REGIONAL_TRIALS686[id];
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const reject=reason=>({ok:false,reason});
export function guardianSummonAllowed702(s,r,b){
 if(normalChapterThreeDraft706(s,r,b))return Boolean(r?.exterior&&r.world&&s?.player&&s.inventory&&Array.isArray(s.party)&&Array.isArray(s.monsters)&&Array.isArray(s.equipment));
 const o=b?.state;
 return Boolean(r?.exterior&&r.world&&b?.preview634===true&&b.city649===true&&s&&o&&s!==o&&chapterThreeUnlocked632(s)&&chapterThreeUnlocked632(o)&&s.player&&s.player!==o.player&&s.inventory&&s.inventory!==o.inventory&&s.magicCircles!==o.magicCircles&&Array.isArray(s.party)&&s.party!==o.party&&Array.isArray(s.monsters)&&s.monsters!==o.monsters&&Array.isArray(s.equipment)&&s.equipment!==o.equipment&&!s.monsters.some(x=>o.monsters?.includes(x))&&!s.equipment.some(x=>o.equipment?.includes(x))&&!(s.magicCircles?.instances??[]).some(x=>o.magicCircles?.instances?.includes(x)));
}
export function guardianUnlocked702(r){return GUARDIAN_IDS702.filter(id=>id==='elvard'?cityGuardianRecord681(r).cleared:regionalTrialRecord686(r,id).cleared);}
export function guardianSummonStatus702(s,r,b){
 const l=current(r),unlocked=guardianSummonAllowed702(s,r,b)?guardianUnlocked702(r):[];
 return {available:unlocked.length>0,unlockedCount:unlocked.length,perGuardianRate:unlocked.length?GUARDIAN_SUMMON_RATES702.guardian/unlocked.length:0,
  draws:l.draws,tickets:l.tickets,crystals:s?.player?.crystals??0,entries:GUARDIAN_IDS702.map(id=>({id,name:def(id).name,asset:def(id).asset,unlocked:unlocked.includes(id),owned:s?.monsters?.some(m=>m.speciesId===guardianSpeciesId702(id))??false,fragments:l.fragments[id]??0}))};
}
function draftFor(s){return {...s,player:{...s.player},inventory:{...s.inventory},party:[...s.party],monsters:structuredClone(s.monsters),equipment:structuredClone(s.equipment),magicCircles:structuredClone(s.magicCircles)};}
const activeMembers=s=>s.party.map(id=>s.monsters.find(m=>m.id===id)).filter(Boolean);
function addGuardian(s,id,deps){
 const sid=guardianSpeciesId702(id),sp=deps.speciesFor?.(sid);
 if(!(sp?.gmGuardian702||sp?.chapterThreeGuardian709)||s.monsters.length>=(deps.monsterLimit??3000))throw Error('monster');
 const m=deps.createMonster(sid,{level:chapterThreePartyLevel713(activeMembers(s)),nickname:sp.name,rank:1,locked:true,favorite:true,obtainedMethod:'guardianSummon702',equippedSkills:sp.authoredSkills.map(x=>x.id),skillLoadoutInitialized:true});
 if(m?.speciesId!==sid||!m.id||s.monsters.some(x=>x.id===m.id))throw Error('monster');
 m.summonRarity='神話';m.summonTier='神話';m.customVisualAsset=sp.customVisualAsset;m.guardianAlly702=id;
 if(typeof deps.statsFor==='function'&&typeof deps.mpFor==='function'){const hp=deps.statsFor(m)?.hp,mp=deps.mpFor(m);if(!Number.isFinite(hp)||hp<=0||!Number.isFinite(mp)||mp<=0)throw Error('vitals');m.currentHp=Math.floor(hp);m.currentMp=Math.floor(mp);}
 s.monsters.push(m);return {kind:'guardian',name:sp.name,asset:sp.customVisualAsset,id};
}
function addGear(s,id,d,deps){
 if(s.equipment.length>=(deps.equipmentLimit??500))throw Error('equipment');
 const item=deps.createEquipment(d.slot,{rarity:'深淵',base:{name:d.name,stats:{...d.stats},...(d.weaponType?{weaponType:d.weaponType}:{})},weaponType:d.weaponType,ruleOverrides:{unsellable:true,...(d.slot==='armor'?{subslot:'armorBody'}:{})},affixes:structuredClone(d.affixes)});
 if(!item?.id||item.name!==d.name||item.slot!==d.slot||s.equipment.some(x=>x.id===item.id))throw Error('equipment');
 Object.assign(item,{level:chapterThreeGearLevel713(activeMembers(s)),guardianSummon702:id,visualAsset:d.visualAsset,locked:true,favorite:true,equippedBy:null});s.equipment.push(item);
 return {kind:'equipment',id,name:d.name,asset:d.visualAsset,level:item.level};
}
function addCircle(s,id,d,deps){
 if((s.magicCircles?.instances??[]).length>=1000)throw Error('circle');
 const item=deps.createMagicCircleInstance(s,d.circleId,{level:1,source:'guardianSummon702',locked:true,favorite:true});
 if(!item?.instanceId||item.circleId!==d.circleId||!s.magicCircles?.instances?.some(x=>x.instanceId===item.instanceId))throw Error('circle');
 s.magicCircles.unlocked[d.circleId]=true;return {kind:'circle',id,name:d.name,asset:d.visualAsset};
}
function addFragments(l,id,n){const value=(l.fragments[id]??0)+n;if(!natural(value))throw Error('fragments');l.fragments[id]=value;return {kind:'fragment',id,name:def(id).name+'の契約欠片 ×'+n,asset:def(id).asset};}
function rand(deps){const x=(deps.random??Math.random)();if(typeof x!=='number'||!Number.isFinite(x)||x<0||x>=1)throw Error('random');return x;}
function pick(a,deps){if(!a.length)throw Error('pool');return a[Math.floor(rand(deps)*a.length)];}
function commit(s,r,d,l){
 // Original monsters and equipment remain reference-identical for the native
 // city UI. New items and validated circle inventory are committed together.
 s.monsters.push(...d.monsters.slice(s.monsters.length));s.equipment.push(...d.equipment.slice(s.equipment.length));
 s.player.crystals=d.player.crystals;s.inventory.experienceItemsLarge=d.inventory.experienceItemsLarge??s.inventory.experienceItemsLarge;s.magicCircles=d.magicCircles;record.set(r,l);
}
export function drawGuardianSummon702(s,r,b,count,deps={}){
 if(!guardianSummonAllowed702(s,r,b)||![1,10].includes(count))return reject('locked');
 const ids=guardianUnlocked702(r);if(!ids.length)return reject('locked');
 const cost=count*GUARDIAN_SUMMON_COST702;if(!natural(s.player.crystals)||s.player.crystals<cost)return reject('crystals');
 // Conservative preflight: reserve room for any possible ten-pull. No paid
 // reroll after discovering a full inventory.
 if(s.monsters.length+count>(deps.monsterLimit??3000)||s.equipment.length+count>(deps.equipmentLimit??500)||(s.magicCircles?.instances??[]).length+count>1000)return reject('full');
 try{
  const d=draftFor(s),l=structuredClone(current(r)),results=[];
  const circleDeps=normalChapterThreeDraft706(s,r,b)?{...deps,createMagicCircleInstance:(destination,id,opts)=>withChapterThreeAssetGrant709(s,r,b,destination,()=>deps.createMagicCircleInstance(destination,id,opts))}:deps;
  if(!natural(l.draws+count)||!natural(l.tickets+count))return reject('limit');
  for(let i=0;i<count;i++){
   const x=rand(deps),id=pick(ids,deps),{kind}=summonBands713.find(band=>x<band.limit);
   if(kind==='guardian'){results.push(d.monsters.some(m=>m.speciesId===guardianSpeciesId702(id))?addFragments(l,id,GUARDIAN_FRAGMENTS713.duplicate):addGuardian(d,id,deps));}
   else if(kind==='equipment'){results.push(addGear(d,id,pick(Object.values(rewards[id]).filter(v=>v.slot),deps),deps));}
   else if(kind==='circle'){results.push(addCircle(d,id,Object.values(rewards[id]).find(v=>v.circleId),circleDeps));}
   else if(kind==='fragment'){results.push(addFragments(l,id,GUARDIAN_FRAGMENTS713.draw));}
   else{const n=d.inventory.experienceItemsLarge??0;if(!natural(n)||!natural(n+3))throw Error('inventory');d.inventory.experienceItemsLarge=n+3;results.push({kind:'training',name:'大経験値結晶 ×3'});}
  }
  d.player.crystals-=cost;l.draws+=count;l.tickets+=count;commit(s,r,d,l);return {ok:true,results};
 }catch{return reject('invalid');}
}
export function exchangeGuardian702(s,r,b,id,kind,deps={}){
 if(!guardianSummonAllowed702(s,r,b)||!guardianUnlocked702(r).includes(id)||!['ticket','fragment'].includes(kind)||s.monsters.some(m=>m.speciesId===guardianSpeciesId702(id)))return reject('locked');
 if(s.monsters.length>=(deps.monsterLimit??3000))return reject('full');
 try{const d=draftFor(s),l=structuredClone(current(r)),cost=GUARDIAN_EXCHANGE_COST713;
  if(kind==='ticket'){if(l.tickets<cost)return reject('short');l.tickets-=cost;}
  else{if((l.fragments[id]??0)<cost)return reject('short');l.fragments[id]-=cost;}
  const result=addGuardian(d,id,deps);commit(s,r,d,l);return {ok:true,results:[result]};
 }catch{return reject('invalid');}
}

export function exportGuardianSummon706(run){return structuredClone(current(run));}
export function restoreGuardianSummon706(run,data){
 object706(data,['draws','tickets','fragments']);const draws=int706(data.draws),tickets=int706(data.tickets,0,draws),fragments={};
 const unlocked=guardianUnlocked702(run);require706(draws===0||unlocked.length>0);
 require706((draws-tickets)%100===0);
 for(const [id,n] of Object.entries(object706(data.fragments,unlocked))){fragments[id]=int706(n,0,draws*20>Number.MAX_SAFE_INTEGER?Number.MAX_SAFE_INTEGER:draws*20);require706(n%10===0);}
 record.set(run,{draws,tickets,fragments});
}
