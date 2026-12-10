import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
import {FRONTIER_ENEMIES637} from './FrontierEnemies637.js';

// The temporary registry is only available in the authenticated preview child.
// It is not enumerated by the normal species catalog, capture or summon tables.
// No player account or live-save objects are accepted by the loan operation.
export const FRONTIER_ALLY_IDS638=Object.freeze(['frontier_gardo638','frontier_veira638','frontier_lumea638']);
const bases=[
 {hp:90,atk:11,def:17,spd:7,crit:4,evasion:3,accuracy:105},
 {hp:62,atk:17,def:8,spd:20,crit:9,evasion:12,accuracy:108},
 {hp:56,atk:12,def:10,spd:17,crit:4,evasion:8,accuracy:106}
];
const tags=['防御支援','防御低下','毒追撃','全体毒','全体回復'];
const rates=[.08,.05,.06,.08,.10];
export function frontierPreviewAllowed638(boot,state=boot?.state){
 return boot?.preview634===true&&chapterThreeUnlocked632(boot.state)&&chapterThreeUnlocked632(state);
}
export function frontierAllySpecies638(boot){
 if(!frontierPreviewAllowed638(boot))return [];
 let index=0;
 return FRONTIER_ENEMIES637.map((e,i)=>{
  const skills=e.skills.map(s=>{
   const k=index++,copy=structuredClone(s);
   return {...copy,id:s.id.replace('frontier637-','frontier638-'),tag:tags[k],mpRate:rates[k],unlock:{type:'level',value:1}};
  });
  return {id:FRONTIER_ALLY_IDS638[i],name:e.name,emoji:['獣','狼','蛾'][i],rarity:e.rarity,element:e.element,race:e.race,role:e.role,
   gmFrontier638:true,fieldEncounter:false,gachaExcluded:true,captureRate:0,minFloor:10001,acquisition:['GM模擬探索・貸出専用'],
   maxMp:[24,20,30][i],growth:{hp:1,atk:1,def:1,spd:1},baseStats:{...bases[i]},
   rankNames:[e.name,e.name,e.name,e.name],skills:structuredClone(skills),authoredSkills:skills,customVisualAsset:e.customVisualAsset};
 });
}
export function grantFrontierAllies638(state,{boot,createMonster,speciesFor}={}){
 if(!frontierPreviewAllowed638(boot,state)||state===boot.state||!Array.isArray(state?.monsters)||!Array.isArray(state?.party)||state.monsters===boot.state.monsters||state.party===boot.state.party||typeof createMonster!=='function'||typeof speciesFor!=='function')return {ok:false,added:0};
 const members=state.party.slice(0,4).map(id=>state.monsters.find(m=>m.id===id)).filter(Boolean);
 if(!members.length)return {ok:false,added:0};
 const level=Math.max(1,Math.min(10000,Math.floor(members.reduce((sum,m)=>sum+Math.max(1,Math.min(10000,Number(m.level)||1)),0)/members.length)));
 const pending=[];
 for(const id of FRONTIER_ALLY_IDS638){
  if(state.monsters.some(m=>m.speciesId===id))continue;
  const species=speciesFor(id);
  if(!species?.gmFrontier638||species.id!==id)return {ok:false,added:0};
  const monster=createMonster(id,{level,nickname:species.name,obtainedMethod:'gmFrontier638',favorite:true,locked:true,equippedSkills:species.authoredSkills.map(s=>s.id),skillLoadoutInitialized:true});
  if(!monster?.id||monster.speciesId!==id||state.monsters.some(m=>m.id===monster.id)||pending.some(m=>m.id===monster.id))return {ok:false,added:0};
  monster.customVisualAsset=species.customVisualAsset;
  monster.frontierAlly638=true;
  pending.push(monster);
 }
 state.monsters.push(...pending);
 return {ok:true,added:pending.length};
}
