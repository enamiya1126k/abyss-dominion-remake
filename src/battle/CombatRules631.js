import {chapterPreparationReady415,tacticalRates415} from './TrialAdaptation415.js';

const finite=(value,fallback=0)=>Number.isFinite(Number(value))?Number(value):fallback;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,finite(value)));

// A versioned encounter contract: an in-progress older fight keeps its rules.
export function ordinaryBattle631(battle){
 return battle?.combatRules631===631&&!battle.specialBattle&&!battle.memoryBattle&&!battle.onlineMode&&!battle.pvp&&!battle.raid;
}

// crit is expressed in percentage points, just as in the monster details.
// SPD orders turns; it is not a second, unbounded source of critical chance.
export function criticalChance631(stats={}, {base=.08,skillBonus=0,buff=0,circleBonus=0,signatureBonus=0,guaranteed=false}={}){
 if(guaranteed)return 1;
 return clamp(finite(base)+finite(stats.crit)/100+finite(skillBonus)+finite(buff)+finite(circleBonus)+finite(signatureBonus),0,.95);
}

export function criticalMultiplier631(unit={},isSkill=false){
 const affixes=unit._equipmentAffixes??unit._affixes??{};
 return(isSkill?1.65:1.7)+clamp(affixes.critDamage,0,150)/100;
}

// The AI can inspect effects without creating arrays or consuming any rolls.
export function readEffect631(battle,id,kind,side='ally'){
 const values=((side==='enemy'?battle?.enemyEffects:battle?.allyEffects)?.[id]??[])
  .filter(effect=>effect.kind===kind&&finite(effect.turns,1)>0);
 const normal=values.filter(effect=>!effect.pairMaximum409).map(effect=>finite(effect.value,1)).sort((a,b)=>b-a);
 const total=normal.reduce((sum,value,index)=>sum+value*(index===0?1:index===1?.5:index===2?.25:.125),0);
 return Math.max(total,...values.filter(effect=>effect.pairMaximum409).map(effect=>finite(effect.value)),0);
}

export function equipmentResistance631(unit,element){
 if(!element)return 0;
 const keys=element==='water'||element==='ice'?['waterRes','iceRes']:element==='lightning'||element==='thunder'?['thunderRes','lightningRes']:[`${element}Res`];
 const stats=unit?._equipmentStats??{},affixes=unit?._equipmentAffixes??unit?._affixes??{};
 return clamp(keys.reduce((sum,key)=>sum+finite(stats[key])+finite(affixes[key]),0)/100,0,.75);
}

// Attribute resonance applies the same individual bonuses on both sides.
// Enemy crit is a probability; the common resonance definition uses points.
export function applyOrdinaryResonance631(enemy,synergy){
 if(enemy?.build631?.version!==631||!synergy||enemy._resonanceApplied631)return enemy;
 for(const [key,bonus]of [['maxHp',synergy.hp],['atk',synergy.atk],['matk',synergy.atk],['def',synergy.def],['mdef',synergy.def],['spd',synergy.spd]]){
  if(bonus)enemy[key]=Math.max(key==='def'||key==='mdef'?0:1,Math.floor(finite(enemy[key])*(1+finite(bonus))));
 }
 enemy.hp=enemy.maxHp;enemy.crit=clamp(finite(enemy.crit)+finite(synergy.crit)/100,0,.95);
 enemy.evasion=clamp(finite(enemy.evasion)+finite(synergy.evasion),0,75);
 enemy._resonanceApplied631=true;return enemy;
}

// An assembled enemy team earns the existing role synergy, not an arbitrary
// HP multiplier. The floor, species and roles determine it, never player gear.
export function applyOrdinaryFormation631(enemies,floor){
 const units=(enemies??[]).filter(enemy=>enemy?.build631?.version===631);
 if(units.length!==(enemies??[]).length||!chapterPreparationReady415({party:units}))return null;
 const rates=tacticalRates415(floor);
 for(const enemy of units){
  if(enemy._formationApplied631)continue;
  for(const[key,rate]of Object.entries(rates)){
   const field=key==='hp'?'maxHp':key;enemy[field]=Math.max(key==='def'||key==='mdef'?0:1,Math.floor(finite(enemy[field])*rate));
  }
  enemy.hp=enemy.maxHp;enemy._formationApplied631={...rates};
 }
 return rates;
}
