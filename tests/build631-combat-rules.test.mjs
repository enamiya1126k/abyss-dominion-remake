import test from 'node:test';
import assert from 'node:assert/strict';
import {criticalChance631,equipmentResistance631,readEffect631,applyOrdinaryFormation631,applyOrdinaryResonance631,ordinaryBattle631} from '../src/battle/CombatRules631.js';
import {createBattleRulesState,applyBattleEffect,tickBattleEffects,applyEnemyDamage} from '../src/battle/BattleRules.js';
import {tacticalRates415} from '../src/battle/TrialAdaptation415.js';

const enemy=(speciesId='goblin',overrides={})=>({id:'e-'+speciesId,speciesId,ordinaryEncounter631:true,build631:{version:631},level:600,hp:10000,maxHp:10000,atk:1000,matk:1000,def:500,mdef:500,spd:300,crit:.1,evasion:10,...overrides});
const battleFor=unit=>({party:[],enemies:[unit],enemy:unit,turn:1,...createBattleRulesState([])});

test('SPD cannot saturate crit; earned crit, skills and temporary buffs remain effective',()=>{
 assert.equal(criticalChance631({crit:10,spd:1}),criticalChance631({crit:10,spd:10000}));
 assert.ok(Math.abs(criticalChance631({crit:10})-.18)<1e-12);
 assert.ok(Math.abs(criticalChance631({crit:30})-criticalChance631({crit:10})-.2)<1e-12);
 assert.equal(criticalChance631({crit:1000}),.95);
 assert.equal(criticalChance631({crit:0},{guaranteed:true}),1);
 assert.ok(criticalChance631({crit:10},{skillBonus:.15,buff:.2})>criticalChance631({crit:30}));
});

test('normal encounter contracts never silently migrate old or special saved battles',()=>{
 assert.equal(ordinaryBattle631({}),false);
 assert.equal(ordinaryBattle631({combatRules631:631}),true);
 for(const flag of ['specialBattle','memoryBattle','onlineMode','pvp','raid'])assert.equal(ordinaryBattle631({combatRules631:631,[flag]:true}),false);
});

test('equipment elemental families share the same cap on both sides',()=>{
 const gear={_equipmentStats:{waterRes:10,lightningRes:20},_equipmentAffixes:{iceRes:15,thunderRes:5}};
 assert.equal(equipmentResistance631(gear,'ice'),.25);
 assert.equal(equipmentResistance631(gear,'water'),.25);
 assert.equal(equipmentResistance631(gear,'lightning'),.25);
 assert.equal(equipmentResistance631({_equipmentStats:{fireRes:200}},'fire'),.75);
});

test('attribute resonance keeps its identity and converts critical points to a probability once',()=>{
 const e=enemy();applyOrdinaryResonance631(e,{def:.28,spd:.098,crit:18});
 assert.equal(e.maxHp,10000);assert.equal(e.atk,1000);assert.equal(e.def,640);assert.equal(e.mdef,640);
 assert.ok(Math.abs(e.crit-.28)<1e-12);
 const once=structuredClone(e);applyOrdinaryResonance631(e,{def:.28,spd:.098,crit:18});assert.deepEqual(e,once);
});

test('a balanced enemy team earns the existing ally role bonus exactly once',()=>{
 const units=['goblin','slime','goblin_guard','fairy'].map(id=>enemy(id));
 const rates=applyOrdinaryFormation631(units,60);assert.deepEqual(rates,tacticalRates415(60));
 assert.equal(units[0].maxHp,Math.floor(10000*rates.hp));
 const once=structuredClone(units);applyOrdinaryFormation631(units,60);assert.deepEqual(units,once);
 assert.equal(applyOrdinaryFormation631([enemy('goblin')],60),null);
 const legacy=units.map(unit=>({...unit,build631:undefined}));assert.equal(applyOrdinaryFormation631(legacy,60),null);
});

test('enemy buffs refresh without permanent stat mutation and expire after their displayed duration',()=>{
 const e=enemy(),b=battleFor(e),effect={kind:'atkUp',value:.18,turns:3,sourceKey:'pack-rally'};
 applyBattleEffect(b,e.id,effect,'enemy');applyBattleEffect(b,e.id,effect,'enemy');
 assert.equal(e.atk,1000);assert.equal(readEffect631(b,e.id,'atkUp','enemy'),.18);
 const snapshot=JSON.stringify(b);readEffect631(b,'missing','atkUp','enemy');assert.equal(JSON.stringify(b),snapshot);
 tickBattleEffects(b);tickBattleEffects(b);assert.equal(readEffect631(b,e.id,'atkUp','enemy'),.18);
 tickBattleEffects(b);assert.equal(readEffect631(b,e.id,'atkUp','enemy'),0);assert.equal(e.atk,1000);
});

test('real incoming damage applies equipment resistance and timed guard, and removing guard restores damage',()=>{
 const e=enemy('goblin',{_equipmentStats:{fireRes:25},_equipmentAffixes:{damageReduction:10}}),b=battleFor(e);
 const initial=applyEnemyDamage(b,e,1000,{damageClass:'magic',element:'fire'});assert.equal(initial.damage,675);
 applyBattleEffect(b,e.id,{kind:'guard',value:.2,turns:3,sourceKey:'guard'},'enemy');
 const guarded=applyEnemyDamage(b,e,1000,{damageClass:'magic',element:'fire'});assert.equal(guarded.damage,540);
 b.enemyEffects[e.id]=[];
 const dispelled=applyEnemyDamage(b,e,1000,{damageClass:'magic',element:'fire'});assert.equal(dispelled.damage,initial.damage);
 const old=enemy('goblin',{build631:undefined,_equipmentStats:{fireRes:25},_equipmentAffixes:{damageReduction:10}});
 assert.equal(applyEnemyDamage(battleFor(old),old,1000,{damageClass:'magic',element:'fire'}).damage,1000);
});

test('hero damage does not apply its settled timed guard or vulnerability twice',()=>{
 const e=enemy(),b=battleFor(e);
 applyBattleEffect(b,e.id,{kind:'guard',value:.2,turns:3,sourceKey:'guard'},'enemy');
 assert.equal(applyEnemyDamage(b,e,800,{damageClass:'magic',element:'fire',heroRulesApplied:true}).damage,800);
 b.enemyEffects[e.id]=[{kind:'vulnerable',value:.25,turns:3}];
 assert.equal(applyEnemyDamage(b,e,1250,{damageClass:'magic',element:'fire',heroRulesApplied:true}).damage,1250);
 e._equipmentStats={fireRes:50};
 assert.equal(applyEnemyDamage(b,e,1250,{damageClass:'magic',element:'fire',heroRulesApplied:true}).damage,625);
});

test('percentage follow-ups preserve settled ordinary equipment defenses and timed effects',()=>{
 const e=enemy('goblin',{_equipmentStats:{fireRes:50}}),b=battleFor(e);
 const first=applyEnemyDamage(b,e,1000,{damageClass:'magic',element:'fire'});
 assert.equal(first.damage,500);
 assert.equal(applyEnemyDamage(b,e,first.damage*.5,{damageClass:'magic',element:'fire',ordinaryDefenseApplied631:true}).damage,250);
 e._equipmentAffixes={damageReduction:20};
 b.enemyEffects[e.id]=[{kind:'guard',value:.2,turns:3}];
 const defended=applyEnemyDamage(b,e,1000,{damageClass:'magic',element:'fire'});
 assert.equal(defended.damage,320);
 assert.equal(applyEnemyDamage(b,e,defended.damage*.5,{damageClass:'magic',element:'fire',ordinaryDefenseApplied631:true}).damage,160);
 const old=enemy('goblin',{build631:undefined,_affixes:{damageReduction:20}});
 assert.equal(applyEnemyDamage(battleFor(old),old,1000,{damageClass:'magic',ordinaryDefenseApplied631:true}).damage,800);
});
