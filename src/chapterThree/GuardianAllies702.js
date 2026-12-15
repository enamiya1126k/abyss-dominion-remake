// Explicit metadata for owned guardians; ordinary encounter and gacha pools
// never enumerate these IDs. Acquisition is gated by the Chapter III ledger.
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
import {ELVARD681} from './CityGuardian681.js';
import {REGIONAL_TRIALS686} from './RegionalTrials686.js';
export const GUARDIAN_IDS702=Object.freeze(['elvard','nerevas','gradios','velx','alzeon']);
export const GUARDIAN_ALLY_IDS702=Object.freeze(GUARDIAN_IDS702.map(id=>'guardian_'+id+'702'));
export const guardianSpeciesId702=id=>GUARDIAN_IDS702.includes(id)?'guardian_'+id+'702':null;
export const guardianVisualId702=subject=>{
 const sid=typeof subject==='string'?subject:subject?.speciesId;
 return GUARDIAN_IDS702.find(id=>guardianSpeciesId702(id)===sid)??null;
};
const freeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
const skill=(key,name,element,fields={})=>({key,name,element,type:'attack',damageClass:'physical',target:'敵単体',power:1,mp:8,cooldown:1,unlock:{type:'level',value:1},tag:'五守護者固有',...fields});
// Player variants deliberately omit enemy-only phase gates, hit caps and
// guaranteed boss regeneration. Four authored skills per ally.
const defs=freeze({
 elvard:{role:'tank',stats:[295,45,55,21],mp:84,skills:[
  skill('root','鹿角穿ち','earth',{power:1.75,mp:10,description:'土属性単体物理1.75倍。'}),
  skill('garden','根縛の庭','poison',{power:1.1,mp:19,cooldown:2,damageClass:'magic',allEnemies:true,target:'敵全体',status:{id:'poison',name:'毒',chance:.65,turns:3,power:.025},description:'毒属性全体魔法1.1倍、毒65%。'}),
  skill('renew','若葉の回帰','earth',{type:'selfHeal',power:0,heal:.22,mp:18,cooldown:3,target:'自分',cleanse:true,description:'自身のHPを22%回復し、弱体と状態異常を解除。'}),
  skill('canopy','樹冠の庇護','earth',{type:'buff',power:0,mp:24,cooldown:4,target:'味方全体',partyShieldRate:.16,description:'味方全体に最大HP16%の障壁。'})]},
 nerevas:{role:'magic',stats:[238,55,36,37],mp:104,skills:[
  skill('fang','蒼潮の牙','water',{power:1.65,mp:9,description:'水属性単体物理1.65倍。'}),
  skill('tide','深海の逆巻き','water',{power:1.2,mp:20,cooldown:2,damageClass:'magic',allEnemies:true,target:'敵全体',effects:[{kind:'spdDown',value:.22,turns:2,enemy:true}],description:'水属性全体魔法1.2倍、速度22%低下。'}),
  skill('ice','氷鱗の鎖','ice',{power:1.55,mp:16,damageClass:'magic',status:{id:'freeze',name:'凍結',chance:.4,turns:1,power:0},description:'氷属性単体魔法1.55倍、凍結40%。'}),
  skill('storm','海神の奔流','water',{power:1.65,mp:30,cooldown:4,damageClass:'magic',allEnemies:true,target:'敵全体',ai383:'finisher',bonusVsEffect:{kind:'spdDown',multiplier:1.3},description:'水属性全体魔法1.65倍。速度低下中の敵には威力1.3倍。'})]},
 gradios:{role:'tank',stats:[320,56,60,18],mp:86,skills:[
  skill('crush','震鉄の鉄拳','earth',{power:1.7,mp:9,description:'土属性単体物理1.7倍。'}),
  skill('guard','鋼殻防壁','earth',{type:'buff',power:0,mp:18,cooldown:3,target:'自分',selfShieldRate:.23,effects:[{kind:'defUp',value:.25,turns:2},{kind:'taunt',turns:2}],description:'自身に最大HP23%の障壁。2ターン、防御25%上昇と挑発で仲間を守る。'}),
  skill('thunder','磁雷震','lightning',{power:1.2,mp:20,cooldown:2,damageClass:'magic',allEnemies:true,target:'敵全体',description:'雷属性全体魔法1.2倍。'}),
  skill('overdrive','鋼王の震撃','earth',{power:1.25,hits:2,mp:29,cooldown:4,allEnemies:true,target:'敵全体',description:'土属性全体物理1.25倍×2。'})]},
 velx:{role:'magic',stats:[220,58,35,42],mp:110,skills:[
  skill('claw','黒印の爪','dark',{power:1.7,mp:10,description:'闇属性単体物理1.7倍。'}),
  skill('seize','契約の徴収','dark',{power:1,mp:17,cooldown:2,damageClass:'magic',stealEnemyBuffRate:.5,description:'闇属性単体魔法1倍。敵の強化を1つ解除し、複写できる効果を半分の強さで最大3ターン得る。'}),
  skill('chain','盟約の鎖','dark',{power:1.2,mp:19,cooldown:2,damageClass:'magic',allEnemies:true,target:'敵全体',effects:[{kind:'spdDown',value:.22,turns:2,enemy:true}],description:'闇属性全体魔法1.2倍、速度22%低下。'}),
  skill('judgment','反故の審判','light',{power:1.35,hits:2,mp:28,cooldown:3,damageClass:'magic',description:'光属性単体魔法1.35倍×2。'})]},
 alzeon:{role:'attack',stats:[260,64,43,39],mp:90,skills:[
  skill('slash','誓光の斬撃','light',{power:1.8,mp:10,description:'光属性単体物理1.8倍。'}),
  skill('dispel','忘却の光','light',{power:1.05,mp:17,cooldown:2,damageClass:'magic',dispelEnemyBuff:true,description:'光属性単体魔法1.05倍、敵の強化解除。'}),
  skill('wave','白銀の剣舞','light',{power:1.15,mp:21,cooldown:2,allEnemies:true,target:'敵全体',description:'光属性全体物理1.15倍。'}),
  skill('final','終誓の刃','light',{power:1.45,hits:2,mp:29,cooldown:3,ai383:'finisher',bonusVsEffect:{kind:'defDown',multiplier:1.25},description:'光属性単体物理1.45倍×2。防御低下中の敵には威力1.25倍。'})]}
});
export function guardianAllySpecies702(boot){
 if(boot?.preview634!==true||boot.city649!==true||!chapterThreeUnlocked632(boot.state))return [];
 return guardianCatalog709({gm:true});
}
export function guardianCatalog709({gm=false}={}){
 return GUARDIAN_IDS702.map(id=>{
  const d=defs[id],source=id==='elvard'?ELVARD681:REGIONAL_TRIALS686[id],sid=guardianSpeciesId702(id);
  const [hp,atk,def,spd]=d.stats,skills=d.skills.map(s=>({...structuredClone(s),id:sid+'_'+s.key}));
  return {id:sid,name:source.name,emoji:'✦',race:source.race==='machine'?'construct':source.race,role:d.role,element:source.element,rarity:'神話',gmGuardian702:gm,chapterThreeGuardian709:true,fieldEncounter:false,gachaExcluded:true,captureRate:0,minFloor:Number.MAX_SAFE_INTEGER,acquisition:[gm?'五護神召喚（GM試遊）':'第3章・五護神召喚'],maxMp:d.mp,growth:{hp:1,atk:1,def:1,spd:1},baseStats:{hp,atk,def,spd,crit:8,evasion:8,accuracy:110},rankNames:Array(4).fill(source.name),skills:structuredClone(skills),authoredSkills:skills,customVisualAsset:source.asset};
 });
}
