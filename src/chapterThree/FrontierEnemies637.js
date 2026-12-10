import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';

// Authored enemy-only profiles. Never merge into SPECIES, the capture table,
// gacha, bestiary or the normal enemy catalog. The old duel engine uses slime
// as a compatibility backing ID; distinct names, assets, attributes, roles
// and authored skills live in this GM-only profile.
const art=id=>'assets/ui/chapter-three/monster-'+id+'-637.png?v=3.1.316-build637';
const skill=(id,name,fields)=>({id:'frontier637-'+id,name,type:'attack',power:1,mp:6,cooldown:1,damageClass:'physical',target:'敵単体',...fields});
const definitions=[
 {id:'gardo',name:'鉄砦獣ガルド',rarity:'R',element:'earth',race:'beast',role:'tank',hp:.44,atk:.68,matk:.45,def:1.12,mdef:.82,spd:.64,skills:[
  skill('bulwark','鉄砦の陣',{element:'earth',type:'buff',power:0,mp:10,cooldown:3,target:'味方全体',effects:[{kind:'defUp',value:.18,turns:2,allies:true}],description:'味方全体の防御18%上昇（2ターン）'}),
  skill('ram','石角の突進',{element:'earth',power:1.0,effects:[{kind:'defDown',value:.15,turns:2,enemy:true}],description:'地属性1.00倍。防御15%低下（2ターン）'})
 ]},
 {id:'veira',name:'裂風狼ヴェイラ',rarity:'SR',element:'wind',race:'beast',role:'assassin',hp:.31,atk:.94,matk:.45,def:.76,mdef:.66,spd:.86,skills:[
  skill('pursuit','蝕風の牙',{element:'wind',power:1.05,mp:8,cooldown:1,bonusVsStatus:{id:'poison',multiplier:1.35},description:'風属性1.05倍。毒状態の敵への威力1.35倍'})
 ]},
 {id:'lumea',name:'灯晶蛾ルメア',rarity:'R',element:'light',race:'insect',role:'healer',hp:.25,atk:.42,matk:.84,def:.58,mdef:1.03,spd:.92,skills:[
  skill('spores','灯晶の胞子',{element:'light',damageClass:'magic',power:.50,mp:8,cooldown:2,allEnemies:true,target:'敵全体',status:{id:'poison',name:'毒',chance:.75,turns:3,power:.025},description:'光属性0.50倍の全体攻撃。75%で毒（3ターン）'}),
  skill('mend','灯晶の治癒',{element:'light',type:'allHeal',power:0,heal:.15,mp:12,cooldown:3,target:'味方全体',description:'生存している味方全体のHP15%回復'})
 ]}
];
const deepFreeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(deepFreeze);Object.freeze(v);}return v;};
export const FRONTIER_ENEMIES637=deepFreeze(definitions.map(e=>({...e,customVisualAsset:art(e.id)})));
export const FRONTIER_GUARD_NAME637='国境守備隊';
export const FRONTIER_FIELD_ENEMY637=Object.freeze({speciesId:'slime',level:1,customVisualAsset:art('gardo')});
const cap=(n,min=1,max=1e12)=>Math.max(min,Math.min(max,Math.floor(Number.isFinite(Number(n))?Number(n):min)));
// Temporary relative test tuning only; final authored levels will replace this
// when Chapter III itself is balanced. Current members/equipment are read
// inside the isolated child, not in the production save.
export function prepareFrontierOpponent637(state,{statsFor,mpFor}={}){
 if(!chapterThreeUnlocked632(state)||typeof statsFor!=='function'||typeof mpFor!=='function')return null;
 const members=(state.party??[]).slice(0,4).map(id=>(state.monsters??[]).find(m=>m.id===id)).filter(Boolean);
 if(!members.length)return null;
 const stats=members.map(m=>statsFor(m)??{});
 const sum=key=>stats.reduce((n,s)=>n+cap(s[key]),0),avg=key=>sum(key)/members.length;
 const speed=Math.max(...stats.map(s=>cap(s.spd))),level=cap(members.reduce((n,m)=>n+cap(m.level,1,99999),0)/members.length,1,99999),mp=cap(Math.max(44,...members.map(m=>cap(mpFor(m)))),44);
 return {displayName:'第3章・'+FRONTIER_GUARD_NAME637,party:FRONTIER_ENEMIES637.map(e=>({
  speciesId:'slime',frontierId637:e.id,name:e.name,role:e.role,race:e.race,rarity:e.rarity,level,customVisualAsset:e.customVisualAsset,
  duel:{version:1,stats:{hp:cap(sum('hp')*e.hp),atk:cap(avg('atk')*e.atk),matk:cap(avg('matk')*e.matk),def:cap(avg('def')*e.def,0),mdef:cap(avg('mdef')*e.mdef,0),spd:cap(speed*e.spd),crit:0,evasion:0,accuracy:105},maxMp:mp,plus:0,rank:1,affection:0,skills:structuredClone(e.skills),circleId:'none',circleLevel:0,goldRate:1,affixes:{},signature:null,abyss:{},element:e.element}
 }))};
}
