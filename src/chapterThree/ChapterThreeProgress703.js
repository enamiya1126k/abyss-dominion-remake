import {ids706,require706} from './ChapterThreeSaveCodec706.js';
// GM-only Chapter III preparation and one-time achievement rewards.
// All progress is derived from the authentic combat/ending receipts, never
// from client-supplied victory flags, and never from ordinary saves.
import {guardianSummonAllowed702,guardianUnlocked702} from './GuardianSummon702.js';
import {ELVARD681,cityGuardianRecord681} from './CityGuardian681.js';
import {REGIONAL_TRIALS686,regionalTrialRecord686,defenseSupport690} from './RegionalTrials686.js';
import {royalCampaignStatus691,royalAftermathJournal700} from './RoyalCampaign691.js';
const claimed=new WeakMap();
const guardians=['elvard','nerevas','gradios','velx','alzeon'];
const regional=['valgrow','thalass','ferrogon','mercadia_mimic','valdia_wraith'];
export const CHAPTER_THREE_REWARD_TOTAL703=1000;
function rewardRows(r){
 const f=royalCampaignStatus691(r),after=royalAftermathJournal700(r),done=claimed.get(r)??new Set();
 const row=(id,title,value,ready)=>({id,title,value,ready:ready===true,claimed:done.has(id)});
 return [
  ...guardians.map(id=>row(id,(id==='elvard'?ELVARD681:REGIONAL_TRIALS686[id]).name+'・初勝利',100,id==='elvard'?cityGuardianRecord681(r).cleared:regionalTrialRecord686(r,id).cleared)),
  ...regional.map(id=>row(id,REGIONAL_TRIALS686[id].name+'・初討伐',50,regionalTrialRecord686(r,id).cleared)),
  row('royal_marshal','征伐元帥ヴァルゼン・初勝利',50,regionalTrialRecord686(r,'royal_marshal').cleared),
  row('ending','第三章・最初の終幕を記録',100,Boolean(f.firstEnding&&f.firstEndingRead)),
  row('royal_win','国王軍六連戦・初勝利',100,f.wins>0)
 ];
}
export function chapterProgress703(s,r,b){
 if(!guardianSummonAllowed702(s,r,b))return null;
 const rows=rewardRows(r),aid=defenseSupport690(r),f=royalCampaignStatus691(r),after=royalAftermathJournal700(r);
 return {rows,available:rows.filter(x=>x.ready&&!x.claimed).reduce((n,x)=>n+x.value,0),received:rows.filter(x=>x.claimed).reduce((n,x)=>n+x.value,0),total:CHAPTER_THREE_REWARD_TOTAL703,guardians:guardianUnlocked702(r).length,regions:regional.filter(id=>regionalTrialRecord686(r,id).cleared).length,support:aid.count,finale:!!f.firstEnding,won:f.wins>0,citizens:after?{seen:after.seen,total:after.total,relief:after.relief}:null};
}
export function claimChapterProgress703(s,r,b){
 const p=chapterProgress703(s,r,b),wallet=s?.player?.crystals;
 if(!p||royalCampaignStatus691(r).active||guardians.some(id=>id==='elvard'?cityGuardianRecord681(r).pending:regionalTrialRecord686(r,id).pending)||[...regional,'royal_marshal'].some(id=>regionalTrialRecord686(r,id).pending))return {ok:false,reason:'locked'};
 if(!p.available)return {ok:false,reason:'claimed'};
 if(!Number.isSafeInteger(wallet)||wallet<0||!Number.isSafeInteger(wallet+p.available))return {ok:false,reason:'balance'};
 const next=new Set(claimed.get(r)??[]);
 for(const x of p.rows)if(x.ready&&!x.claimed)next.add(x.id);
 s.player.crystals=wallet+p.available;claimed.set(r,next);
 return {ok:true,amount:p.available};
}
const ratio=(n,max)=>n==null?1:Number.isFinite(Number(n))?Math.max(0,Math.min(1,Number(n)/max)):0;
const element=e=>({thunder:'lightning','雷':'lightning','炎':'fire','光':'light','闇':'dark'})[e]??e;
export function chapterReadiness703(s,{statsFor,mpFor,skillsFor}={}){
 if(!Array.isArray(s?.party)||!Array.isArray(s?.monsters)||typeof statsFor!=='function'||typeof mpFor!=='function')return null;
 const members=s.party.slice(0,4).map(id=>s.monsters.find(m=>m.id===id)).filter(Boolean),coverage={fire:0,lightning:0,light:0,dark:0};
 const rows=members.map(m=>{
  const copy=structuredClone(m),stats=statsFor(copy),hp=Math.max(1,Number(stats?.hp)||1),mp=Math.max(1,Number(mpFor(copy))||1);
  const hr=ratio(m.currentHp,hp),mr=ratio(m.currentMp,mp),known=new Set();
  if(hr>0&&typeof skillsFor==='function')for(const k of skillsFor(copy)??[]){
   if(Number(k.power)>0&&['attack','multiAttack'].includes(k.type))known.add(element(k.element??m.attribute));
  }
  for(const e of Object.keys(coverage))if(known.has(e))coverage[e]++;
  return {id:m.id,name:m.nickname??m.speciesId,level:m.level,hp:Math.round(hr*100),mp:Math.round(mr*100)};
 });
 const n=rows.length,alive=rows.filter(x=>x.hp>0).length,mean=k=>n?Math.round(rows.reduce((a,x)=>a+x[k],0)/n):0,hints=[];
 if(n<4)hints.push('4体編成を推奨。少人数でも挑戦は可能。');
 if(alive<n)hints.push('戦闘不能の仲間を回復しよう。');
 if(mean('hp')<80||mean('mp')<70)hints.push('宿屋などでHP・MPを補給しよう。');
 if(!coverage.fire)hints.push('エルヴァード・グラディオスには炎属性の攻撃が有効。');
 if(!coverage.lightning)hints.push('ネレヴァス・グラディオスには雷属性の攻撃が有効。');
 if(coverage.light<2||coverage.dark<2)hints.push('国王戦は光・闇をそれぞれ2体以上で扱えると王権崩壊を狙いやすい。');
 if(!hints.length)hints.push('基本の戦備は整っている。敵の固有能力と回復手段も確認しよう。');
 return {rows,count:n,alive,hp:mean('hp'),mp:mean('mp'),coverage,hints};
}

export function exportProgressClaims706(run){return [...(claimed.get(run)??[])];}
export function restoreProgressClaims706(run,data){
 const ready=rewardRows(run).filter(row=>row.ready).map(row=>row.id);
 claimed.set(run,new Set(ids706(data,ready)));
}
