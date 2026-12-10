import {aqueductAllowed643} from './Aqueduct643.js';

// GM-only enemy data. No global species registration, capture or save hooks.
const freeze=value=>{if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
const skill=(id,name,details)=>({id:'aqueduct646-'+id,name,type:'attack',power:1,mp:8,cooldown:1,damageClass:'physical',target:'敵単体',...details});
export const AQUEDUCT_ENEMIES646=freeze([
 {id:'rival',customVisualAsset:'assets/ui/chapter-three/monster-rival-646.svg?v=3.1.325-build646',name:'水鎧蟹リヴァル',rarity:'R',element:'water',race:'beast',role:'tank',hp:.42,atk:.78,matk:.48,def:1.16,mdef:.86,spd:.66,skills:[
  skill('pressure','水圧の鋏',{element:'water',power:.95,effects:[{kind:'atkDown',value:.20,turns:2,enemy:true}],description:'水属性0.95倍。攻撃20%低下（2ターン）'}),
  skill('shell-repair','水鎧の修復',{element:'water',type:'selfHeal',power:0,heal:.12,mp:12,cooldown:4,target:'自分',description:'自身の最大HP12%を回復'})
 ]},
 {id:'sefil',customVisualAsset:'assets/ui/chapter-three/monster-sefil-646.svg?v=3.1.325-build646',name:'記晶魚セフィル',rarity:'SR',element:'light',race:'beast',role:'magic',hp:.29,atk:.54,matk:.93,def:.68,mdef:.91,spd:.82,skills:[
  skill('prism','記晶の屈折',{element:'light',damageClass:'magic',power:1.0,effects:[{kind:'defDown',value:.18,turns:2,enemy:true}],description:'光属性1.00倍。防御18%低下（2ターン）'}),
  skill('sediment','淀みの記憶',{element:'light',damageClass:'magic',power:.70,mp:9,cooldown:2,status:{id:'poison',name:'毒',chance:.60,turns:3,power:.025},description:'光属性0.70倍。60%で毒（3ターン）'})
 ]},
 {id:'chrono',customVisualAsset:'assets/ui/chapter-three/monster-chrono-646.svg?v=3.1.325-build646',name:'刻輪鳥クロノア',rarity:'SR',element:'wind',race:'beast',role:'control',hp:.27,atk:.80,matk:.60,def:.70,mdef:.82,spd:1.02,skills:[
  skill('synchrony','刻輪の同期',{element:'wind',type:'buff',power:0,mp:12,cooldown:3,target:'味方全体',effects:[{kind:'spdUp',value:.20,turns:2,allies:true}],description:'味方全体のSPD20%上昇（2ターン）'}),
  skill('delay','遅刻の羽刃',{element:'wind',power:.85,effects:[{kind:'spdDown',value:.15,turns:2,enemy:true}],description:'風属性0.85倍。SPD15%低下（2ターン）'})
 ]}
]);
export const AQUEDUCT_ENCOUNTERS646=freeze([
 {id:'water-watch646',room:2,name:'水位観測の守備隊',members:['rival','sefil']},
 {id:'archive-watch646',room:3,name:'記録庫の守備隊',members:['sefil','chrono']},
 {id:'clock-watch646',room:4,name:'時計室の守備隊',members:['rival','chrono']}
]);
const bounded=(value,min=1,max=1e12)=>Math.max(min,Math.min(max,Math.floor(Number.isFinite(Number(value))?Number(value):min)));

// A registered aqueduct run, the actual frontier boss-clear ledger and the
// current room are required. Never accept a fabricated run or the main save.
export function aqueductEncounter646(state,frontier,run,{boot}={}){
 if(!aqueductAllowed643(state,frontier,run,{boot})||run.completed)return null;
 return AQUEDUCT_ENCOUNTERS646.find(e=>e.room===run.room)??null;
}
export function prepareAqueductOpponent646(state,frontier,run,{boot,statsFor,mpFor}={}){
 const encounter=aqueductEncounter646(state,frontier,run,{boot});
 if(!encounter||typeof statsFor!=='function'||typeof mpFor!=='function')return null;
 const members=[...new Set(state.party.slice(0,4))].map(id=>state.monsters.find(m=>m?.id===id)).filter(Boolean);
 if(!members.length||!members.some(m=>m.currentHp>0))return null;
 const stats=members.map(m=>statsFor(m)??{}),sum=key=>stats.reduce((n,s)=>n+bounded(s[key]),0),avg=key=>sum(key)/members.length;
 const speed=Math.max(...stats.map(s=>bounded(s.spd))),level=bounded(members.reduce((n,m)=>n+bounded(m.level,1,99999),0)/members.length,1,99999),mp=bounded(Math.max(44,...members.map(m=>bounded(mpFor(m)))),44);
 return {displayName:encounter.name,aqueductEncounter646:encounter.id,party:encounter.members.map(id=>{
  const e=AQUEDUCT_ENEMIES646.find(m=>m.id===id);
  return {speciesId:'slime',aqueductId646:id,customVisualAsset:e.customVisualAsset,name:e.name,role:e.role,race:e.race,rarity:e.rarity,level,
   duel:{version:1,stats:{hp:bounded(sum('hp')*e.hp),atk:bounded(avg('atk')*e.atk),matk:bounded(avg('matk')*e.matk),def:bounded(avg('def')*e.def,0),mdef:bounded(avg('mdef')*e.mdef,0),spd:bounded(speed*e.spd),crit:0,evasion:0,accuracy:105},maxMp:mp,plus:0,rank:1,affection:0,skills:structuredClone(e.skills),circleId:'none',circleLevel:0,goldRate:1,affixes:{},signature:null,abyss:{},element:e.element}};
 })};
}
