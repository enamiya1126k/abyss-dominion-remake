import {frontierPreviewAllowed638} from './FrontierAllies638.js';
import {AQUEDUCT_ENEMIES646} from './AqueductEnemies646.js';
import {aqueductBossCleared647} from './AqueductBoss647.js';
import {MONSTER_STORAGE_CAP,TRUE_MAX_LEVEL} from '../core/config.js';

// Definitions may resolve only in the isolated GM child. A registered
// definition is not ownership: granting requires the actual boss-clear ledger.
export const AQUEDUCT_ALLY_IDS648=Object.freeze(['aqueduct_rival648','aqueduct_sefil648','aqueduct_chrono648']);
const bases=[
 {hp:84,atk:12,def:16,spd:9,crit:4,evasion:4,accuracy:105},
 {hp:59,atk:17,def:9,spd:14,crit:5,evasion:8,accuracy:106},
 {hp:55,atk:13,def:9,spd:21,crit:5,evasion:11,accuracy:108}
];
const tags=[['攻撃低下','自己回復'],['防御低下','毒付与'],['全体加速','速度低下']];
const rates=[[.06,.10],[.06,.08],[.10,.06]];
const claimed=new WeakSet();
export function aqueductAllySpecies648(boot){
 if(!frontierPreviewAllowed638(boot))return [];
 return AQUEDUCT_ENEMIES646.map((e,i)=>{
  const skills=e.skills.map((s,j)=>({...structuredClone(s),id:s.id.replace('aqueduct646-','aqueduct648-'),tag:tags[i][j],mpRate:rates[i][j],unlock:{type:'level',value:1}}));
  return {id:AQUEDUCT_ALLY_IDS648[i],name:e.name,emoji:['蟹','魚','鳥'][i],rarity:e.rarity,element:e.element,race:e.race,role:i===2?'controller':e.role,
   gmAqueduct648:true,fieldEncounter:false,gachaExcluded:true,captureRate:0,minFloor:10001,acquisition:['GM模擬探索・水路制覇後の共鳴契約'],
   maxMp:[26,30,28][i],growth:{hp:1,atk:1,def:1,spd:1},baseStats:{...bases[i]},rankNames:[e.name,e.name,e.name,e.name],
   skills:structuredClone(skills),authoredSkills:skills,customVisualAsset:e.customVisualAsset};
 });
}
export function aqueductAllyStatus648(state,frontier,run,{boot}={}){
 if(!frontierPreviewAllowed638(boot,state)||state===boot.state||!Array.isArray(state?.monsters)||!Array.isArray(state?.party)||state.monsters===boot.state.monsters||state.party===boot.state.party||!aqueductBossCleared647(state,frontier,run,{boot}))return 'locked';
 if(claimed.has(run))return 'claimed';
 if(state.monsters.some(m=>AQUEDUCT_ALLY_IDS648.includes(m?.speciesId)||m?.aqueductAlly648))return 'conflict';
 if(state.monsters.length+AQUEDUCT_ALLY_IDS648.length>MONSTER_STORAGE_CAP)return 'full';
 return 'ready';
}
export function grantAqueductAllies648(state,frontier,run,{boot,createMonster,speciesFor}={}){
 const status=aqueductAllyStatus648(state,frontier,run,{boot});
 const none={ok:status==='claimed',reason:status,added:0,monsters:[]};
 if(status!=='ready')return none;
 if(typeof createMonster!=='function'||typeof speciesFor!=='function')return {...none,ok:false,reason:'invalid'};
 const active=[...new Set(state.party.slice(0,4))].map(id=>state.monsters.find(m=>m?.id===id)).filter(Boolean);
 if(!active.length)return {...none,ok:false,reason:'invalid'};
 const level=Math.max(1,Math.min(TRUE_MAX_LEVEL,Math.floor(active.reduce((n,m)=>n+Math.max(1,Math.min(TRUE_MAX_LEVEL,Number(m.level)||1)),0)/active.length)));
 const pending=[];
 try{
  for(const id of AQUEDUCT_ALLY_IDS648){
   const species=speciesFor(id);
   if(!species?.gmAqueduct648||species.id!==id||!Array.isArray(species.authoredSkills)||!species.authoredSkills.length)return {...none,ok:false,reason:'invalid'};
   const monster=createMonster(id,{level,nickname:species.name,obtainedMethod:'gmAqueduct648',favorite:true,locked:true,equippedSkills:species.authoredSkills.map(s=>s.id),skillLoadoutInitialized:true});
   if(!monster?.id||monster.speciesId!==id||state.monsters.includes(monster)||boot.state.monsters?.includes(monster)||state.monsters.some(m=>m?.id===monster.id)||boot.state.monsters?.some(m=>m?.id===monster.id)||pending.some(m=>m.id===monster.id))return {...none,ok:false,reason:'invalid'};
   monster.customVisualAsset=species.customVisualAsset;monster.aqueductAlly648=true;pending.push(monster);
  }
 }catch{return {...none,ok:false,reason:'invalid'};}
 state.monsters.push(...pending);claimed.add(run);
 return {ok:true,reason:'granted',added:pending.length,monsters:pending};
}
