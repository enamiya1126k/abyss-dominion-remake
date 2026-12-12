// First city guardian. Authenticated GM child only. No persistent save or network.
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
import {CITY_RUMORS678} from './CityHospitality678.js';

const deepFreeze=v=>{if(v&&typeof v==='object'){for(const x of Object.values(v))deepFreeze(x);Object.freeze(v);}return v;};
const ledgerByRun=new WeakMap();
const read=r=>ledgerByRun.get(r);
const ledger=r=>{let l=read(r);if(!l){l={opponent:null,pending:null,attempts:0,cleared:false,last:null};ledgerByRun.set(r,l);}return l;};
const skill=(id,name,fields)=>({id:'elvard681-'+id,name,type:'attack',power:1,mp:8,cooldown:1,damageClass:'physical',target:'敵単体',...fields});
export const ELVARD681=deepFreeze({
 id:'elvard',name:'森護神エルヴァード',route:'forest_road',asset:'assets/chapter-three/guardians681/elvard.webp?v=3.1.352-build681',
 element:'earth',role:'tank',race:'construct',rarity:'神話',
 title:'西門・森護神の試練',
 quote:'我は森の息吹を守る者。力を振るうだけなら、根はお前を拒む。仲間を守り、生命を奪わずに力を示せ。',
 passive:{name:'森羅の根脈',description:'ラウンド終了時、毒に侵された生存中の敵1体につき最大HP2%回復（最大8%）。',healPerPoisonedRate:.02},
 skills:[
  skill('root','古樹の槍',{element:'earth',power:1.18,mp:8,cooldown:1,description:'土属性の単体物理攻撃1.18倍。'}),
  skill('spores','翠毒の花嵐',{element:'poison',damageClass:'magic',power:.55,mp:12,cooldown:2,allEnemies:true,target:'敵全体',status:{id:'poison',name:'毒',chance:.65,turns:3,power:.025},description:'毒属性の全体魔法攻撃0.55倍。毒を65%で3ターン付与。'}),
  skill('renew','生命樹の祝福',{type:'selfHeal',element:'earth',power:0,heal:.10,mp:18,cooldown:4,target:'自分',description:'自身の最大HP10%を回復。'}),
  skill('bark','万年樹の甲冑',{type:'buff',element:'earth',power:0,mp:12,cooldown:4,target:'自分',effects:[{kind:'defUp',value:.18,turns:2}],description:'自身のDEF18%上昇（2ターン）。'})
 ],
 hints:['毒を治療・予防する仲間を用意すると、守護神の再生を抑えられる。','防御を固める前後に攻撃を集中しよう。回復役も忘れずに。']
});
function allowed(s,r,b){
 if(!r||!b?.preview634||!b?.city649||s===b.state||!chapterThreeUnlocked632(b.state)||!chapterThreeUnlocked632(s)||!s?.player||s.player===b.state.player||!s.inventory||s.inventory===b.state.inventory||!Array.isArray(s.party)||s.party===b.state.party||!Array.isArray(s.monsters)||s.monsters===b.state.monsters||!Array.isArray(s.equipment)||s.equipment===b.state.equipment)return false;
 const h=r.hospitality678;
 if(h?.prologue!=='complete'||!Array.isArray(h.rumors)||!CITY_RUMORS678.every(x=>h.rumors.includes(x.id))||!r.routeBriefings680?.includes(ELVARD681.route)||r.interiorId||r.world!==r.exterior)return false;
 const gate=r.world?.objects?.find(o=>o.id==='gate:'+ELVARD681.route);
 return Boolean(gate&&r.position?.x===gate.x&&r.position?.y===gate.y);
}
export function cityGuardianRecord681(r){
 const l=r?read(r):null;
 return {attempts:l?.attempts??0,cleared:l?.cleared===true,pending:Boolean(l?.pending),last:l?.last??null};
}
export function cityGuardianStatus681(s,r,b){
 const record=cityGuardianRecord681(r);
 return {...record,status:!allowed(s,r,b)?'locked':record.pending?'fighting':record.cleared?'cleared':'ready'};
}
const bounded=(n,min=1,max=1e12)=>Math.max(min,Math.min(max,Math.floor(Number.isFinite(Number(n))?Number(n):min)));
function membersFor(s,b){
 if(s.party.length<1||s.party.length>4||new Set(s.party).size!==s.party.length)return null;
 const members=s.party.map(id=>{const a=s.monsters.filter(m=>m?.id===id);return a.length===1?a[0]:null;});
 return members.every(m=>m&&!b.state.monsters?.includes(m))&&members.some(m=>m.currentHp>0)?members:null;
}
function prepare(s,members,{statsFor,mpFor}){
 if(typeof statsFor!=='function'||typeof mpFor!=='function')return null;
 const stats=members.map(m=>statsFor(m));
 if(stats.some(x=>!x||!['hp','atk','matk','def','mdef','spd'].every(k=>Number.isFinite(x[k])&&x[k]>=0)))return null;
 const sum=k=>stats.reduce((n,x)=>n+bounded(x[k],0),0),avg=k=>sum(k)/members.length;
 const level=bounded(members.reduce((n,m)=>n+bounded(m.level,1,99999),0)/members.length,1,99999);
 const mp=bounded(Math.max(80,...members.map(m=>bounded(mpFor(m)))),80);
 return deepFreeze({displayName:ELVARD681.name,party:[{speciesId:'slime',cityGuardian681:ELVARD681.id,name:ELVARD681.name,role:ELVARD681.role,race:ELVARD681.race,rarity:ELVARD681.rarity,level,customVisualAsset:ELVARD681.asset,
  duel:{version:1,stats:{hp:bounded(sum('hp')*.90),atk:bounded(avg('atk')*1.18),matk:bounded(avg('matk')*1.10),def:bounded(avg('def')*.92,0),mdef:bounded(avg('mdef')*.92,0),spd:bounded(Math.max(...stats.map(x=>x.spd))*.82),crit:0,evasion:0,accuracy:105},maxMp:mp,plus:0,rank:1,affection:0,skills:structuredClone(ELVARD681.skills),circleId:'none',circleLevel:0,goldRate:1,affixes:{},signature:null,abyss:{},element:ELVARD681.element}}]});
}
export function cityGuardianPreview681(s,r,{boot,statsFor,mpFor}={}){
 const status=cityGuardianStatus681(s,r,boot);if(!['ready','cleared'].includes(status.status))return null;
 const members=membersFor(s,boot);if(!members)return null;
 return read(r)?.opponent??prepare(s,members,{statsFor,mpFor});
}
export function beginCityGuardian681(s,r,options={}){
 const opponent=cityGuardianPreview681(s,r,options);if(!opponent)return null;
 const l=ledger(r);if(l.pending)return null;
 l.opponent??=opponent;
 const ticket=Object.freeze({guardianId:ELVARD681.id,attempt:l.attempts+1});l.pending=ticket;
 return {ticket,opponent:structuredClone(l.opponent)};
}
export function cancelCityGuardian681(s,r,ticket,{boot}={}){
 const l=r?read(r):null;
 if(!allowed(s,r,boot)||!ticket||l?.pending!==ticket)return false;
 l.pending=null;return true;
}
export function settleCityGuardian681(s,r,ticket,battle,result,{boot}={}){
 const l=r?read(r):null,none={ok:false,won:false,cleared:l?.cleared===true};
 if(!allowed(s,r,boot)||!ticket||l?.pending!==ticket||battle?.cityGuardianTicket681!==ticket||battle?.specialBattleType!=='practice450'||battle.resultSettled!==true||!['勝利','敗北','撤退','引き分け'].includes(result))return none;
 const enemies=battle.enemies;
 if(!Array.isArray(enemies)||enemies.length!==1||enemies[0]?.cityGuardian681!==ELVARD681.id)return none;
 if(result==='勝利'&&(!Number.isFinite(enemies[0].hp)||enemies[0].hp>0||!battle.party?.some(m=>s.monsters.includes(m)&&s.party.includes(m.id)&&!boot.state.monsters.includes(m)&&m.currentHp>0)))return none;
 l.pending=null;l.attempts++;l.last=result;
 const first=result==='勝利'&&!l.cleared;
 if(result==='勝利')l.cleared=true;
 return {ok:true,won:result==='勝利',first,cleared:l.cleared,attempts:l.attempts};
}
