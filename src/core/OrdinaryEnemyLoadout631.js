import {SPECIES} from '../data/species.js';
import {canonicalAttribute} from '../data/attributes.js';
import {equipmentResistance631} from '../battle/CombatRules631.js';
import {EQUIPMENT_BASES,RARITY_ORDER,inferredEquipmentSubslot} from '../data/equipment.js';
import {AFFIX_DEFINITIONS} from '../data/equipmentAffixes.js';
import {aggregateSeriesEffects} from '../data/equipmentSeries.js';
import {createEquipment,equipmentStatMultiplier} from '../models/Equipment.js';
import {ordinaryCalculatedStats415,speciesLevelStats} from '../models/Monster.js';
import {equipmentAffixesWithSeries} from './EquipmentAffixSystem.js';
import {campaignFloorToLegacyFloor} from './Campaign100System.js';
import {equipmentSlotsForFloor,enemyEquipmentLevelForFloor,rollEnemyEquipmentRarity} from './EnemyScalingSystem.js';
import {WEAPON_MASTERY_TIERS,WEAPON_RACE_TRAITS} from '../services/WeaponMastery.js';

const SLOTS=Object.freeze([['weaponRight','weapon'],['weaponLeft','weapon'],['armorBody','armor'],['armorSupport','armor'],['accessoryNeck','accessory'],['accessoryFinger','accessory']]);
const STAT_KEYS=Object.freeze(['hp','atk','matk','def','mdef','spd']);
const EXCLUDED_FLAGS=Object.freeze(['boss','floorBossCatalogId','campaignBossId','endgameBossId','campaignHeroId','campaignHeroEncounterId','campaignHeroFinal','chapterTwoTactics382','duel450','fixedTrialScaling','memoryBattle','memorySourceFloor','specialBattle','specialBattleType','onlineMode','floorMilestoneId','campaignBossSupport','endgameSupport','floorBossChallengeSupport','elite','rareExp','treasureMimic','enemyOnlyMimicProfile','firstCaptureProfileVersion']);
const PROFILES=Object.freeze({
 striker:{damageClass:'physical',series:'royal',weights:{atk:3,crit:1,def:.2},affixes:['atkPct','critRate','elementDamage']},
 caster:{damageClass:'magic',series:'void',weights:{matk:3,mp:.3,mdef:.4},affixes:['atkPct','mpPct','elementDamage']},
 guardian:{damageClass:'physical',series:'guardian',weights:{def:2,mdef:1.5,hp:.2,atk:1},affixes:['defPct','hpPct','guardPower']},
 support:{damageClass:'magic',series:'guardian',weights:{heal:2,mp:1,matk:1,mdef:1,hp:.1},affixes:['healPower','mpPct','mpCostReduction']},
 skirmisher:{damageClass:'physical',series:'traveler',weights:{spd:2,atk:2,crit:1,evasion:1},affixes:['spdPct','critRate','critDamage']},
 disruptor:{damageClass:'magic',series:'void',weights:{spd:1.5,matk:2,mp:.5,mdef:.4},affixes:['statusChance','mpPct','spdPct']},
});
const finite=(value,fallback=0)=>Number.isFinite(Number(value))?Number(value):fallback;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,finite(value,min)));
const roll=random=>clamp(random(),0,.999999);
const floorNumber=value=>Math.floor(clamp(value,1,100));
const pick=(rows,random)=>rows[Math.min(rows.length-1,Math.floor(roll(random)*rows.length))];
const hash=value=>{let result=2166136261;for(const char of String(value))result=Math.imul(result^char.charCodeAt(0),16777619)>>>0;return result;};

/** Explicit opt-in. Authored/special encounters never inherit this progression. */
export function isOrdinaryEncounter631(source){
 const species=SPECIES[source?.speciesId];
 return Boolean(source?.ordinaryEncounter631===true&&species&&!EXCLUDED_FLAGS.some(key=>source[key])&&!source.faction&&!species.chapterTwoOnly&&!species.isAbyss&&!species.isTenGod&&!['mimic','myth_enami','myth_yori','myth_rion','myth_hide'].includes(species.id));
}

function roleFor(species){
 const role=String(species.role??'balanced').toLowerCase();
 if(/healer|support|heal/.test(role))return'support';
 if(/tank|guard|defense|counter/.test(role))return'guardian';
 if(/controller|control|debuffer|poison/.test(role))return'disruptor';
 if(/magic|burner/.test(role))return'caster';
 if(/speed|assassin|critical|ambush|ranged/.test(role))return'skirmisher';
 return'striker';
}

function selectBase(slot,subslot,profile,rarity,random){
 let candidates=EQUIPMENT_BASES[slot].filter(base=>{
  if(slot==='weapon')return profile.damageClass==='magic'?finite(base.stats.matk)>finite(base.stats.atk):finite(base.stats.atk)>finite(base.stats.matk);
  return inferredEquipmentSubslot(base,slot)===subslot;
 });
 if(!candidates.length)candidates=EQUIPMENT_BASES[slot];
 // Avoid the old fallback that could turn a low-rarity roll into an unrelated
 // top-tier base. A missing native rarity uses the closest available base.
 const rank=RARITY_ORDER[rarity]??0,available=candidates.filter(base=>(RARITY_ORDER[base.nativeRarity]??0)<=rank);
 if(available.length)candidates=available;
 else{const minimum=Math.min(...candidates.map(base=>RARITY_ORDER[base.nativeRarity]??0));candidates=candidates.filter(base=>(RARITY_ORDER[base.nativeRarity]??0)===minimum);}
 const scores=candidates.map(base=>({base,score:Object.entries(profile.weights).reduce((sum,[key,weight])=>sum+finite(base.stats[key])*weight,0)}));
 const best=Math.max(...scores.map(row=>row.score));
 return pick(scores.filter(row=>row.score>=best*.65).map(row=>row.base),random);
}

function roleAffixes(profile,slot,rarity,floor,element,index,random){
 const rank=RARITY_ORDER[rarity]??0;
 if(floor<10||rank<1)return[];
 const count=rank>=3&&floor>=40?2:1;
 const elementId=(element==='lightning'?'thunder':element)+'Damage';
 const ids=profile.affixes.map(id=>id==='elementDamage'?elementId:id);
 const pool=ids.map(id=>AFFIX_DEFINITIONS.find(definition=>definition.id===id&&definition.slots.includes(slot))).filter(Boolean);
 const chosen=[];
 for(let offset=0;offset<Math.min(count,pool.length);offset++){
  const definition=pool[(index+offset)%pool.length],grade=(.15+.30*floor/100)*(.75+.25*roll(random));
  const value=Math.round(definition.min+(definition.max-definition.min)*grade);
  chosen.push({id:definition.id,value,quality:grade>=.34?'good':'normal',locked:false});
 }
 return chosen;
}

/** Keeps the legacy reward/drop gear intact; this loadout exists only in combat. */
export function prepareOrdinaryEnemyLoadout631(source,floor,{random=Math.random}={}){
 if(!isOrdinaryEncounter631(source))return source;
 if(source.build631?.version===631&&Array.isArray(source.enemyCombatGear631)&&source.enemyCombatGear631.length)return source;
 const f=floorNumber(floor??source.enemyFloor),species=SPECIES[source.speciesId],role=roleFor(species),profile=PROFILES[role];
 const depth=Math.max(campaignFloorToLegacyFloor(f),Math.floor(clamp(source.level??1,1,10000))),rank=species.rarity??'N';
 const slots=Math.max(1,equipmentSlotsForFloor(depth)),gearLevel=enemyEquipmentLevelForFloor(depth,{rank}),plus=depth<100?0:Math.min(30,Math.floor(depth/250));
 const rarity=rollEnemyEquipmentRarity(depth,rank,roll(random)),seriesPieces=Math.min(slots,f<10?0:f<30?2:f<60?3:4);
 const element=canonicalAttribute(source.trialElement??source.attribute??species.element,species.id);
 const masteryTier=f<30?null:WEAPON_MASTERY_TIERS[f<60?0:f<90?1:2];
 const race=Object.keys(WEAPON_RACE_TRAITS)[hash(species.id+':'+role+':mastery')%Object.keys(WEAPON_RACE_TRAITS).length];
 const mastery=masteryTier?{race,tier:masteryTier.level,bonus:masteryTier.bonus}:null;
 const items=SLOTS.slice(0,slots).map(([subslot,slot],index)=>{
  const base=selectBase(slot,subslot,profile,rarity,random),affixes=roleAffixes(profile,slot,rarity,f,element,index,random);
  const item=createEquipment(slot,{base,rarity,affixes,ruleOverrides:{subslot,preferredSubslot:subslot}});
  item.id=`ordinary631:${species.id}:${f}:${subslot}:${Math.floor(roll(random)*4294967296).toString(36)}`;
  item.level=gearLevel;item.plus=plus;item.enemySubslot=subslot;item.enemyCombatOnly631=true;
  item.obtainedFloor=f;item.obtainedMethod='ordinaryCombat631';item.series=index<seriesPieces?profile.series:null;
  if(index===0&&mastery)item.enemyMastery631={...mastery};
  return item;
 });
 return{...source,enemyCombatGear631:items,build631:{version:631,role,damageClass:profile.damageClass,element,floor:f,depth,gearLevel,plus,rarity,slots,seriesId:seriesPieces?profile.series:null,seriesPieces,mastery,weaponName:items[0].name,weaponType:items[0].weaponType??null}};
}

function cloneCombatItem(item){return{...item,stats:{...(item.stats??{})},affixes:(item.affixes??[]).map(affix=>({...affix})),ruleOverrides:{...(item.ruleOverrides??{})},...(item.enemyMastery631?{enemyMastery631:{...item.enemyMastery631}}:{})};}

/** Call after the floor-only hidden profile and instead of the legacy gear loop. */
export function applyOrdinaryEnemyLoadout631(enemy,prepared,floor){
 if(!enemy||!isOrdinaryEncounter631(prepared)||!isOrdinaryEncounter631(enemy)||prepared.build631?.version!==631||enemy.build631?.applied===true)return enemy;
 const items=(prepared.enemyCombatGear631??[]).map(cloneCombatItem);if(!items.length)return enemy;
 const species=SPECIES[prepared.speciesId],gear={},counts={};
 for(const item of items){
  const multiplier=equipmentStatMultiplier(item);
  for(const[key,value]of Object.entries(item.stats??{}))gear[key]=(gear[key]??0)+Math.round(finite(value)*multiplier);
  if(item.series)counts[item.series]=(counts[item.series]??0)+1;
 }
 const series=aggregateSeriesEffects(counts),affixes=equipmentAffixesWithSeries(items,series);
 const level=Math.max(1,finite(enemy.level,prepared.level??1)),rank=Math.max(1,finite(prepared.rank,1)),rarity=prepared.combatRarity??species.rarity;
 const core=speciesLevelStats(species,level,{rarity,rank,plus:0});
 // Reuse the same ordinary stat calculation as allies. The delta preserves the
 // existing floor-only baseline without treating that baseline as real gear.
 const projectionGear={...gear};
 for(const key of STAT_KEYS){const field=key==='hp'?'maxHp':key;projectionGear[key]=(gear[key]??0)+finite(enemy[field],core[key])-core[key];}
 projectionGear.accuracy=(gear.accuracy??0)+finite(enemy.accuracy,core.accuracy)-core.accuracy;
 projectionGear.evasion=(gear.evasion??0)+finite(enemy.evasion,core.evasion)-core.evasion;
 // Enemy crit is a probability. Species/gear percentages replace hidden.crit;
 // adding the hidden equipment proxy again would count the same budget twice.
 const stats=ordinaryCalculatedStats415({speciesId:species.id,level,rank,plus:0,affection:0,summonRarity:rarity,_equipmentStats:projectionGear,_equipmentAffixes:affixes,_seriesCounts:counts});
 const hpRate=clamp(finite(enemy.hp,enemy.maxHp)/Math.max(1,finite(enemy.maxHp,1)),0,1),mpRate=clamp(finite(enemy.currentMp,enemy.maxMp)/Math.max(1,finite(enemy.maxMp,1)),0,1);
 for(const key of STAT_KEYS)enemy[key==='hp'?'maxHp':key]=stats[key];
 enemy.hp=Math.round(enemy.maxHp*hpRate);enemy.accuracy=stats.accuracy;enemy.evasion=stats.evasion;enemy.crit=clamp(stats.crit/100,0,1);
 enemy.maxMp=Math.max(0,Math.floor((finite(enemy.maxMp)+finite(gear.mp))*(1+finite(affixes.mpPct)/100)));enemy.currentMp=Math.round(enemy.maxMp*mpRate);
 enemy.enemyCombatGear631=items;enemy._equipmentStats=gear;enemy._equipmentAffixes=affixes;enemy._affixes=affixes;enemy._seriesCounts=counts;enemy._seriesEffects=series;
 enemy.build631={...prepared.build631,floor:floorNumber(floor??prepared.build631.floor),applied:true};
 return enemy;
}

/** Existing mastery tiers, chosen by species; never chosen from the player's party. */
export function ordinaryEnemyMasteryMultiplier631(enemy,target){
 if(!isOrdinaryEncounter631(enemy)||enemy.build631?.version!==631)return 1;
 const race=typeof target==='string'?(SPECIES[target]?.race??target):(SPECIES[target?.speciesId]?.race??target?.race);
 const bonus=(enemy.enemyCombatGear631??[]).filter(item=>item.slot==='weapon'&&item.enemyMastery631?.race===race).reduce((sum,item)=>sum+clamp(item.enemyMastery631.bonus,0,.15),0);
 return 1+Math.min(.30,bonus);
}

/** Uses the same 75% limit as existing equipment resistance calculations. */
export function ordinaryEnemyResistance631(enemy,element){
 if(!isOrdinaryEncounter631(enemy)||enemy.build631?.version!==631)return 0;
 return equipmentResistance631(enemy,element);
}
