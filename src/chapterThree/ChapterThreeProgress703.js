import {ids706,require706,copyPartyEffects711} from './ChapterThreeSaveCodec706.js';
import {MYTHIC_SERIAL_SPECIES} from '../data/mythicSerialSpecies.js?v=3.1.39-build359';
// Chapter III preparation and one-time achievements use the authenticated
// battle and ending receipts in the selected normal or GM session.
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
// Count loadout options, not hits. A weapon and a skill on one ally cannot
// supply two participants for a break. MP is shown separately.
function attackOptions712(s,m,stats,skillsFor){
 const hero=MYTHIC_SERIAL_SPECIES[m.speciesId],base=hero?.element??m.attribute;
 const weapons=[m.equipment?.weaponRight,m.equipment?.weaponLeft].filter(Boolean).map(id=>s.equipment?.find(w=>w.id===id));
 const magic=!hero&&(stats?.matk>stats?.atk||weapons.some(w=>['staff','book'].includes(w?.weaponType)||(w?.stats?.matk??0)>(w?.stats?.atk??0)));
 const elements=new Set([element(base)]),classes=new Set([magic?'magic':'physical']);
 for(const k of skillsFor?.(m)??[]){
  if(!(Number(k?.power)>0)||!['attack','multiAttack','drain'].includes(k.type)||k.fillHpDrain||k.selfSacrificeHpDamage)continue;
  if(!k.randomElement)elements.add(element(k.element??base));
  classes.add(k.damageClass??'physical');
 }
 return {elements,classes};
}
export function chapterReadiness703(s,{statsFor,mpFor,skillsFor}={}){
 if(!Array.isArray(s?.party)||!Array.isArray(s?.monsters)||typeof statsFor!=='function'||typeof mpFor!=='function')return null;
 const members=[...new Set(s.party.slice(0,4))].map(id=>s.monsters.find(m=>m.id===id)).filter(Boolean),coverage={fire:0,lightning:0,light:0,dark:0};
 const physical=[],magic=[];
 let steel=0;
 const rows=members.map(m=>{
  const copy=copyPartyEffects711(m),stats=statsFor(copy),hp=Math.max(1,Number(stats?.hp)||1),mp=Math.max(1,Number(mpFor(copy))||1);
  const hr=ratio(m.currentHp,hp),mr=ratio(m.currentMp,mp);
  if(hr>0){
   const {elements,classes}=attackOptions712(s,copy,stats,skillsFor);
   for(const e of Object.keys(coverage))if(elements.has(e))coverage[e]++;
   if(elements.has('fire')||elements.has('lightning'))steel++;
   if(classes.has('physical'))physical.push(m.id);
   if(classes.has('magic'))magic.push(m.id);
  }
  return {id:m.id,name:m.nickname||m.speciesId,level:m.level,alive:hr>0,hp:Math.round(hr*100),mp:Math.round(mr*100)};
 });
 const n=rows.length,alive=rows.filter(x=>x.alive).length,mean=k=>n?Math.round(rows.reduce((a,x)=>a+x[k],0)/n):0,hints=[];
 const counters={steel,physical:physical.length,magic:magic.length,mixed:physical.some(p=>magic.some(m=>m!==p))};
 if(n<4)hints.push('4体編成を推奨。少人数でも挑戦は可能。');
 if(alive<n)hints.push('戦闘不能の仲間を回復しよう。');
 if(mean('hp')<80||mean('mp')<70)hints.push('宿屋などでHP・MPを補給しよう。');
 if(!coverage.fire)hints.push('エルヴァード・グラディオスには炎属性の攻撃が有効。');
 if(!coverage.lightning)hints.push('ネレヴァス・グラディオスには雷属性の攻撃が有効。');
 if(!counters.mixed)hints.push('ヴェルクスには物理と魔法を別々の仲間で当てよう。');
 if(coverage.dark<2)hints.push('アルゼオンには同じターンに2体で闇の直撃を狙おう。');
 if(coverage.light<2||coverage.dark<2)hints.push('国王には奇数ターンに闇、偶数ターンに光を2体で当てよう。');
 if(!hints.length)hints.push('基本の戦備は整っている。敵の固有能力と回復手段も確認しよう。');
 return {rows,count:n,alive,hp:mean('hp'),mp:mean('mp'),coverage,counters,hints};
}

export function guardianAdvice712(id,prep){
 if(!prep||!guardians.includes(id))return '';
 if(!prep.alive)return '宿屋で仲間を回復してから挑もう。';
 const {coverage:c,counters:k}=prep;
 switch(id){
  case 'elvard':return c.fire?'炎 '+c.fire+'体。炎を計3回当てて再生を止めよう。1体につき毎ターン1回まで。':'炎の攻撃を用意しよう。毒を治すと敵の再生を抑えられる。';
  case 'nerevas':return c.lightning?'雷 '+c.lightning+'体。雷を計3回当てて水膜を崩そう。1体につき毎ターン1回まで。':'雷の攻撃がない時は、干潮の3・6・9…ターンに集中攻撃。';
  case 'gradios':return k.steel?'炎・雷を使える仲間 '+k.steel+'体。1体につき毎ターン1層ずつ鋼殻を壊そう。':'炎か雷で鋼殻を壊そう。物理の連打は反撃を招く。';
  case 'velx':return k.mixed?'物理 '+k.physical+'体・魔法 '+k.magic+'体。同じターンに別々の仲間で両方を当てよう。':prep.alive<2?'契約を崩すには2体で物理と魔法を分担しよう。':(k.magic?'物理':'魔法')+'攻撃を加え、同じターンに物理と魔法を別々の仲間で当てよう。';
  case 'alzeon':return c.dark>=2?'闇 '+c.dark+'体。同じターンに異なる2体で闇を当てて聖鎧を崩そう。':'聖鎧を崩すには闇の攻撃ができる仲間をあと'+(2-c.dark)+'体。1体の連撃は1回分。';
 }
}

export function exportProgressClaims706(run){return [...(claimed.get(run)??[])];}
export function restoreProgressClaims706(run,data){
 const ready=rewardRows(run).filter(row=>row.ready).map(row=>row.id);
 claimed.set(run,new Set(ids706(data,ready)));
}
