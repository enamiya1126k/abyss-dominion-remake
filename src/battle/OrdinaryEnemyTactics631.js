import {SPECIES} from '../data/species.js';
import {endgameCharacter} from '../data/endgameCharacters.js';
import {attributeDamageMultiplier,canonicalAttribute} from '../data/attributes.js';
import {ultimateIsolated} from '../core/EndgameUltimateSystem.js';
import {attackHitChance} from './HitSystem.js';
import {readEffect631,criticalChance631,criticalMultiplier631,equipmentResistance631} from './CombatRules631.js';

const finite=(value,fallback=0)=>Number.isFinite(Number(value))?Number(value):fallback;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,finite(value)));
const roundOf=context=>Math.max(1,Math.floor(finite(context?.battle?.turn??context?.battle?.round,1)));
const hp=unit=>Math.max(0,finite(unit?.currentHp??unit?.hp));
const affix=(unit,key,max=Infinity)=>clamp((unit?._equipmentAffixes??unit?._affixes)?.[key],0,max);
const roles=new Set(['striker','caster','guardian','support','skirmisher','disruptor']);
const roleOf=enemy=>roles.has(enemy?.build631?.role)?enemy.build631.role:'striker';
const excluded=['boss','floorBossCatalogId','floorBossActionIds','campaignBossId','endgameBossId','campaignHeroId','campaignHeroEncounterId','campaignHeroFinal','chapterTwoTactics382','duel450','fixedTrialScaling','memoryBattle','memorySourceFloor','specialBattle','specialBattleType','onlineMode','floorMilestoneId','campaignBossSupport','endgameSupport','floorBossChallengeSupport','elite','rareExp','treasureMimic','enemyOnlyMimicProfile','firstCaptureProfileVersion','teamBattle','motherRevision426'];
const elementalActions=Object.freeze({fire:'flameSweep',ice:'frostNova',water:'frostNova',lightning:'thunderChain',earth:'earthRupture',wind:'galeRend',dark:'shadowCurse',light:'radiantVolley'});
const controlTurns=Object.freeze({frostNova:1,thunderChain:2,earthRupture:1});
const specialRules=Object.freeze({
 attack:{mpRate:0,cooldown:0},guard:{mpRate:0,cooldown:1},
 packRally:{mpRate:.16,cooldown:4},packMend:{mpRate:.18,cooldown:3},
 packRevive:{mpRate:.28,cooldown:5,maxUses:1},slimeSplitRevive:{mpRate:.35,cooldown:5,maxUses:1},
 dispelWave:{mpRate:.18,cooldown:3},manaSiphon:{mpRate:.08,cooldown:4},
});
const removableKinds=new Set(['atkUp','defUp','spdUp','regen','taunt','guard','counter','lifeSteal']);

/** Only newly prepared, local ordinary encounters use this policy. */
export function usesOrdinaryEnemyTactics631(enemy,battle={}){
 return Boolean(enemy?.build631?.version===631&&!excluded.some(key=>enemy[key])&&!enemy.faction
  &&!['ochuki','mimic','myth_enami','myth_yori','myth_rion','myth_hide'].includes(enemy.speciesId)
  &&!SPECIES[enemy.speciesId]?.chapterTwoOnly&&!SPECIES[enemy.speciesId]?.isAbyss&&!SPECIES[enemy.speciesId]?.isTenGod
  &&!['specialBattle','specialBattleType','memoryBattle','onlineMode','pvp','raid'].some(key=>battle[key]));
}

function elementOf(unit){return canonicalAttribute(unit?.build631?.element??unit?.attribute??unit?.element??SPECIES[unit?.speciesId]?.element,unit?.speciesId);}

/** The inspectable loadout is fixed by role/species, never by the opposing team. */
export function ordinaryEnemyActions631(enemy){
 if(!usesOrdinaryEnemyTactics631(enemy))return[];
 const role=roleOf(enemy),actions=['attack'],elemental=elementalActions[elementOf(enemy)];
 if(elemental)actions.push(elemental);
 if(role==='guardian')actions.push('packRally','guard');
 if(role==='support')actions.push('packMend','packRevive','packRally');
 if(role==='disruptor')actions.push('dispelWave','manaSiphon');
 if(enemy.speciesId==='acid_slime')actions.push('slimeSplitRevive');
 return actions;
}

export function ordinaryEnemyActionRule631(enemy,action){
 if(!ordinaryEnemyActions631(enemy).includes(action))return null;
 return{...(specialRules[action]??{mpRate:.19,cooldown:2})};
}

export function ordinaryEnemyActionCost631(enemy,action){
 const rule=ordinaryEnemyActionRule631(enemy,action);
 return rule?.mpRate?Math.max(1,Math.ceil(Math.max(1,finite(enemy.maxMp,1))*rule.mpRate*(1-affix(enemy,'mpCostReduction',50)/100))):0;
}

export function ordinaryEnemyActionRemaining631(enemy,action,round=1){
 return Math.max(0,finite(enemy?.tacticalState631?.nextReadyRound?.[action])-Math.max(1,Math.floor(finite(round,1))));
}

function activeEffects(battle,id,side='ally'){
 const effects=(side==='enemy'?battle?.enemyEffects:battle?.allyEffects)?.[id];
 return(Array.isArray(effects)?effects:[]).filter(effect=>finite(effect.turns,1)>0);
}
function hasEffect(battle,id,kind,side='ally'){return activeEffects(battle,id,side).some(effect=>effect.kind===kind);}
function usableUnit(unit,battle){return Boolean(unit&&hp(unit)>0&&!unit.captured&&!unit.fled&&!ultimateIsolated(battle,unit));}
function statsOf(unit,context){return context.stats631?.(unit)??unit.stats??unit;}
function maximumHp(unit,context,enemySide=false){return Math.max(1,finite(enemySide?unit.maxHp:statsOf(unit,context).hp,finite(unit.maxHp,hp(unit))));}
function attackInfo(enemy){return{id:'attack',action631:'attack',isBasic631:true,label:'通常攻撃',pattern:'single',multiplier:1,element:elementOf(enemy),damageClass:enemy.build631.damageClass==='magic'?'magic':'physical'};}
function infoFor(enemy,action,context){return action==='attack'?attackInfo(enemy):context.actionInfo631?.(action);}
function hitChance(enemy,target,info,context){
 const battle=context.battle??{},stats=statsOf(target,context),effect=(id,kind,side='ally')=>readEffect631(battle,id,kind,side);
 return attackHitChance({accuracy:finite(enemy.accuracy,100),accuracyUp:effect(enemy.id,'accuracyUp','enemy'),accuracyDown:effect(enemy.id,'accuracyDown','enemy'),evasion:stats.evasion,evasionUp:effect(target.id,'evasionUp'),evasionDown:effect(target.id,'evasionDown'),guaranteedHit:info.guaranteedHit||effect(enemy.id,'guaranteedHit','enemy')>0});
}

// Main supplies the resolver-aligned estimate, including shields/mastery. This
// pure fallback keeps the policy useful to isolated tools without rolling hits.
function expectedDamage(enemy,target,info,context){
 if(context.estimateDamage631){const estimate=context.estimateDamage631(enemy,target,info,context);if(Number.isFinite(estimate))return Math.max(0,estimate);}
 const battle=context.battle??{},stats=statsOf(target,context),effect=(id,kind,side='ally')=>readEffect631(battle,id,kind,side);
 const magic=info.damageClass==='magic',hybrid=info.damageClass==='hybrid',atk=Math.max(1,finite(enemy.atk,1)),matk=Math.max(1,finite(enemy.matk,atk));
 const offense=(hybrid?Math.max(atk,matk):magic?matk:atk)*Math.max(.2,1+effect(enemy.id,'atkUp','enemy')-effect(enemy.id,'atkDown','enemy'));
 const def=Math.max(0,finite(stats.def)),mdef=Math.max(0,finite(stats.mdef,def));
 const armor=(hybrid?Math.min(def,mdef):magic?mdef:def)*.55*Math.max(.2,1+effect(target.id,'defUp')-effect(target.id,'defDown'));
 const element=info.element??elementOf(enemy),isSkill=!info.isBasic631,elementKey=(element==='lightning'?'thunder':element)+'Damage';
 const outgoing=(1+affix(enemy,elementKey,300)/100+(!isSkill?affix(enemy,'normalDamage',300)/100:0))*(isSkill?1+affix(enemy,'skillPower',200)/100:1);
 const probability=criticalChance631({crit:finite(enemy.crit)*100},{buff:effect(enemy.id,'critUp','enemy'),skillBonus:info.critBonus,guaranteed:info.guaranteedCritical||effect(enemy.id,'guaranteedCritical','enemy')>0});
 const guard=battle.guards?.[target.id]?Math.max(.15,.45-affix(target,'guardPower',100)/200):1;
 const reduction=1-Math.min(.85,effect(target.id,'guard')*(1+affix(target,'guardPower',100)/100));
 const amount=offense*(offense+40)/(offense+armor+40)*finite(info.multiplier,1)*outgoing*attributeDamageMultiplier(element,elementOf(target))
  *(1-equipmentResistance631(target,element))*guard*reduction*(1-affix(target,'damageReduction',75)/100)*(1+effect(target.id,'vulnerable'))
  *(1+probability*(criticalMultiplier631(enemy,isSkill)-1));
 const shields=Math.max(0,finite(battle.circleShields?.[target.id]))+Math.max(0,finite(battle.signatureShields?.[target.id]));
 return Math.max(0,amount-shields)*hitChance(enemy,target,info,context);
}

function statusProbability(enemy,target,info,context){
 const status=info.status;if(!status)return 0;
 const battle=context.battle??{},profile=target.statusProfile??endgameCharacter(target.endgameBossId)?.statusProfile;
 if(profile?.immune?.includes(status.id)||target.floorBossPassive?.statusImmunities?.includes(status.id)||target.floorBossPassive?.effectImmunities?.includes(status.id))return 0;
 const ailments=battle.allyAilments?.[target.id]??target.ailments??[];
 if((Array.isArray(ailments)?ailments:[]).some(entry=>(entry.id??entry.kind)===status.id)||hasEffect(battle,target.id,'stun'))return 0;
 let resistance=affix(target,'statusResistance')/100;
 if(profile?.resistant?.includes(status.id))resistance+=.55;
 if(profile?.weak?.includes(status.id))resistance-=.3;
 if(profile?.variable)resistance+=(Math.sin(finite(target.level,1)+status.id.length)+1)*.15;
 return clamp(finite(status.chance,1)*(1+affix(enemy,'statusChance',100)/100),0,1)*(1-clamp(resistance,0,.95))*hitChance(enemy,target,info,context);
}

function stableBias(enemy,target,round){
 let hash=2166136261;for(const char of `${enemy.id}:${target.id}:${round}`)hash=Math.imul(hash^char.charCodeAt(0),16777619)>>>0;
 return hash/4294967296*2;
}
function manaPenalty(enemy,cost){
 const maximum=Math.max(1,finite(enemy.maxMp,1)),remaining=(finite(enemy.currentMp)-cost)/maximum;
 return cost/maximum*30+(cost&&remaining<.15?6:0);
}
function damageScore(enemy,target,info,context,referenceHp){
 const expected=expectedDamage(enemy,target,info,context),useful=Math.min(hp(target),expected),hit=hitChance(enemy,target,info,context);
 // Absolute useful damage avoids the old "always lowest HP ratio" focus.
 let score=100*useful/referenceHp;
 if(expected>=hp(target)&&expected>0)score+=(['striker','skirmisher'].includes(roleOf(enemy))?9:5)*hit;
 // The resolver applies a status only after positive HP damage. A completely
 // absorbed hit must not earn control/ailment value in the decision either.
 const probability=expected>0?statusProbability(enemy,target,info,context):0;
 if(probability){
  const control=['stun','freeze','paralysis','sleep'].includes(info.status.id);
  const statusValue=control?16:Math.min(15,100*maximumHp(target,context)*finite(info.status.power)*Math.min(2,finite(info.status.turns,1))/referenceHp);
  score+=probability*statusValue;
 }
 if(info.dispel){
  const removable=activeEffects(context.battle,target.id).filter(effect=>removableKinds.has(effect.kind));
  score+=hit*removable.reduce((sum,effect)=>sum+Math.min(20,5+finite(effect.value)*35),0);
 }
 return score;
}

function healScore(enemy,info,allies,context){
 const magicBonus=Math.min(.5,Math.max(0,finite(enemy.matk,enemy.atk)-finite(enemy.atk)*.75)/Math.max(1,finite(enemy.atk))* .25);
 const power=(1+Math.min(150,affix(enemy,'healPower',150)+clamp(enemy._equipmentStats?.heal,0,150))/100)*(1+magicBonus);
 let score=0;
 for(const ally of allies){
  const maximum=maximumHp(ally,context,true),missing=Math.max(0,maximum-hp(ally)),recovery=1-clamp(readEffect631(context.battle,ally.id,'healDown','enemy'),0,1);
  const direct=Math.min(missing,Math.floor(maximum*finite(info.heal)*power)*recovery);
  const regen=readEffect631(context.battle,ally.id,'regen','enemy')>0?0:Math.min(Math.max(0,missing-direct),maximum*.04*recovery);
  const urgency=hp(ally)/maximum<.35?2.4:hp(ally)/maximum<.65?1.7:1;
  score+=(direct+regen)/maximum*100*urgency;
 }
 return score;
}

/** Pure enumeration is also used by tests and enemy details. No RNG/CT/MP writes. */
export function ordinaryEnemyCandidates631(enemy,context={}){
 const battle=context.battle??{};
 if(!usesOrdinaryEnemyTactics631(enemy,battle)||!usableUnit(enemy,battle)||hasEffect(battle,enemy.id,'stun','enemy'))return[];
 const opponents=(context.opponents??battle.party??[]).filter(unit=>usableUnit(unit,battle));
 if(!opponents.length)return[];
 const roster=(context.allies??battle.enemies??[enemy]).filter(Boolean),allies=roster.filter(unit=>usableUnit(unit,battle));
 const round=roundOf(context),referenceHp=Math.max(1,opponents.reduce((sum,unit)=>sum+maximumHp(unit,context),0)/opponents.length);
 const taunters=opponents.filter(unit=>hasEffect(battle,unit.id,'taunt')),singleTargets=taunters.length?taunters:opponents;
 const candidates=[];
 for(const action of ordinaryEnemyActions631(enemy)){
  const rule=ordinaryEnemyActionRule631(enemy,action),mpCost=ordinaryEnemyActionCost631(enemy,action),state=enemy.tacticalState631??{};
  if(finite(enemy.currentMp)<mpCost||ordinaryEnemyActionRemaining631(enemy,action,round)>0||(rule.maxUses&&finite(state.uses?.[action])>=rule.maxUses))continue;
  // A group gives the party a recovery window after control. Existing skill
  // probabilities/durations stay intact, and the rule never affects allies.
  if(controlTurns[action]&&roster.some(unit=>finite(unit.tacticalState631?.controlUntilRound631)>=round))continue;
  const info=infoFor(enemy,action,context),penalty=manaPenalty(enemy,mpCost);
  const add=(score,targetId,reason)=>{if(Number.isFinite(score)&&score>0)candidates.push({action,targetId:targetId??null,reason,mpCost,cooldown:rule.cooldown,score});};
  if(action==='guard'){
   const ratio=hp(enemy)/maximumHp(enemy,context,true);
   if(!enemy.guard&&ratio<.35&&allies.length>1)add((.35-ratio)*100+8,null,'負傷をかばい、守りを固める');
   continue;
  }
  if(!info)continue;
  if(info.utility){
   if(info.revive){
    const fallen=roster.find(unit=>hp(unit)<=0&&!unit.captured&&!unit.fled&&!ultimateIsolated(battle,unit)&&!hasEffect(battle,unit.id,'reviveSeal','enemy')&&(!info.slimeOnly||unit.race==='slime'||String(unit.speciesId).includes('slime')));
    if(fallen&&finite(battle.reviveCount)<99)add(100*finite(info.revive)+28-penalty,null,'倒れた仲間を一度だけ戦線へ戻す');
   }else if(info.heal){
    const score=healScore(enemy,info,allies,context);
    if(score>8)add(score-penalty,null,'実際に回復できる傷を見て群れを再生する');
   }else{
    let score=0;
    for(const ally of allies)for(const effect of info.effects??[]){
     const existing=readEffect631(battle,ally.id,effect.kind,'enemy');
     score+=Math.max(0,finite(effect.value)-existing)*45;
    }
    add(score-penalty,null,'攻守の加護が切れた群れを強化する');
   }
   continue;
  }
  if(info.dispel&&!opponents.some(target=>activeEffects(battle,target.id).some(effect=>removableKinds.has(effect.kind))))continue;
  let manaValue=0;
  if(info.mpDrain){
   const maximum=Math.max(1,finite(enemy.maxMp,1));
   if(finite(enemy.currentMp)>maximum*.3)continue;
   const drain=opponents.reduce((sum,target)=>sum+(expectedDamage(enemy,target,info,context)>0?Math.floor(Math.max(0,finite(target.currentMp))*clamp(info.mpDrain,0,.8))*hitChance(enemy,target,info,context):0),0);
   const gained=Math.min(maximum-finite(enemy.currentMp)+mpCost,drain);
   if(gained<=mpCost)continue;
   manaValue=(gained-mpCost)/maximum*55;
  }
  const reason=info.dispel?'残っている強化を崩す':info.mpDrain?'不足した魔力を、吸収できる相手から補う':action==='attack'?'属性・防御・命中を見て通常攻撃':`${info.label}の属性・効果が通る相手を狙う`;
  if(info.pattern==='all'||info.pattern==='random3'){
   const fraction=info.pattern==='random3'?Math.min(3,opponents.length)/opponents.length:1;
   const score=opponents.reduce((sum,target)=>sum+damageScore(enemy,target,info,context,referenceHp),0)*fraction;
   add(score+manaValue-penalty,null,reason);
  }else{
   for(const target of singleTargets){
    const repeated=singleTargets.length>1&&state.lastTargetId===target.id?2:0;
    add(damageScore(enemy,target,info,context,referenceHp)+stableBias(enemy,target,round)-repeated-penalty,target.id,reason);
   }
  }
 }
 // A shield can reduce every estimate to zero, but a living unit can still act.
 if(!candidates.length)candidates.push({action:'attack',targetId:singleTargets[0].id,reason:'通常攻撃で機会をうかがう',mpCost:0,cooldown:0,score:0});
 return candidates;
}

export function chooseOrdinaryEnemyDecision631(enemy,context={}){
 return ordinaryEnemyCandidates631(enemy,context).sort((a,b)=>b.score-a.score)[0]??null;
}

/** Called once after main has charged MP and settled the final action. */
export function commitOrdinaryEnemyAction631(enemy,action,round=1){
 const rule=ordinaryEnemyActionRule631(enemy,action);if(!rule)return false;
 const turn=Math.max(1,Math.floor(finite(round,1))),previous=enemy.tacticalState631;
 if(previous?.lastCommittedRound===turn)return false;
 if(ordinaryEnemyActionRemaining631(enemy,action,turn)>0||(rule.maxUses&&finite(previous?.uses?.[action])>=rule.maxUses))return false;
 const state={...previous,version:631,nextReadyRound:{...(previous?.nextReadyRound??{})},uses:{...(previous?.uses??{})},lastCommittedRound:turn,lastAction:action,lastTargetId:enemy.tacticalTarget631??null};
 if(rule.cooldown)state.nextReadyRound[action]=turn+rule.cooldown+1;
 state.uses[action]=finite(state.uses[action])+1;
 if(controlTurns[action])state.controlUntilRound631=turn+controlTurns[action];
 enemy.tacticalState631=state;
 if(action==='guard')enemy.guard=true;
 return true;
}
