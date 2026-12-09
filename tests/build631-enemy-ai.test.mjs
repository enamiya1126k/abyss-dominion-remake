import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseEnemyAction,enemyActionMpCost,enemyDamageMultiplier,SPECIAL_ACTION_INFO} from '../src/battle/EnemyAI.js';
import {usesOrdinaryEnemyTactics631,ordinaryEnemyActions631,ordinaryEnemyActionRule631,ordinaryEnemyActionCost631,ordinaryEnemyActionRemaining631,ordinaryEnemyCandidates631,chooseOrdinaryEnemyDecision631,commitOrdinaryEnemyAction631} from '../src/battle/OrdinaryEnemyTactics631.js';

function enemy(overrides={}){
 const {build631,...rest}=overrides;
 return{id:'enemy',speciesId:'forest_ape',hp:1000,maxHp:1000,maxMp:100,currentMp:100,atk:180,matk:65,def:100,mdef:100,spd:100,accuracy:100,evasion:0,crit:0,guard:false,
  build631:{version:631,role:'striker',damageClass:'physical',element:'neutral',...build631},...rest};
}
function target(id='target',overrides={}){
 const {stats,...rest}=overrides;
 return{id,speciesId:'forest_ape',currentHp:1000,currentMp:100,maxHp:1000,element:'neutral',stats:{hp:1000,atk:100,matk:100,def:100,mdef:100,spd:100,evasion:0,...stats},...rest};
}
function context(actor,opponents=[target()],extra={}){
 return{allies:[actor],opponents,battle:{turn:1,party:opponents,enemies:[actor]},stats631:unit=>unit.stats??unit,actionInfo631:action=>SPECIAL_ACTION_INFO[action],...extra};
}
const choices=(actor,opponents,extra)=>ordinaryEnemyCandidates631(actor,context(actor,opponents,extra));
const choose=(actor,opponents,extra)=>chooseOrdinaryEnemyDecision631(actor,context(actor,opponents,extra));
function freeze(value){if(value&&typeof value==='object'){Object.freeze(value);for(const child of Object.values(value))freeze(child);}return value;}
function withoutRandom(fn){const random=Math.random;Math.random=()=>{throw Error('Selection must not roll randomness');};try{return fn();}finally{Math.random=random;}}

test('Opt-in AI leaves older, authored, online and PvP encounters outside its rules',()=>{
 assert.equal(usesOrdinaryEnemyTactics631(enemy()),true);
 assert.equal(usesOrdinaryEnemyTactics631({...enemy(),build631:undefined}),false);
 for(const field of ['boss','floorBossCatalogId','endgameBossId','campaignHeroId','campaignHeroFinal','chapterTwoTactics382','duel450','fixedTrialScaling','memoryBattle','specialBattle','elite','rareExp','firstCaptureProfileVersion','teamBattle']){
  const actor=enemy({[field]:true});assert.equal(usesOrdinaryEnemyTactics631(actor),false,field);assert.deepEqual(ordinaryEnemyActions631(actor),[]);
 }
 for(const field of ['specialBattle','specialBattleType','onlineMode','pvp','raid','memoryBattle'])assert.equal(usesOrdinaryEnemyTactics631(enemy(),{[field]:true}),false,field);
 const tutorial=enemy({firstCaptureProfileVersion:369});assert.equal(withoutRandom(()=>chooseEnemyAction(tutorial,context(tutorial))),'attack');assert.equal(tutorial.tacticalState631,undefined);
 const legacy=enemy({build631:{version:630},guard:true,_equipmentAffixes:{guardPower:100}});assert.equal(enemyDamageMultiplier(legacy),.48);assert.equal(legacy.guard,false);
});

test('Roles own bounded skill sets; a player matchup never adds a new skill',()=>{
 for(const role of ['striker','caster','skirmisher']){
  const actor=enemy({build631:{role,element:'fire'}});
  assert.deepEqual(ordinaryEnemyActions631(actor),['attack','flameSweep']);
 }
 assert.deepEqual(ordinaryEnemyActions631(enemy({build631:{role:'guardian'}})),['attack','packRally','guard']);
 assert.deepEqual(ordinaryEnemyActions631(enemy({build631:{role:'support'}})),['attack','packMend','packRevive','packRally']);
 assert.deepEqual(ordinaryEnemyActions631(enemy({build631:{role:'disruptor'}})),['attack','dispelWave','manaSiphon']);
 assert.ok(ordinaryEnemyActions631(enemy({speciesId:'acid_slime',build631:{role:'disruptor'}})).includes('slimeSplitRevive'));
 assert.equal(ordinaryEnemyActionRule631(enemy(),'packRevive'),null);
});

test('Normal target choice responds to elemental affinity rather than always lowest HP',()=>{
 const actor=enemy({currentMp:0,build631:{element:'fire'}}),weak=target('weak',{currentHp:30,element:'water'}),favorable=target('favorable',{element:'ice'});
 assert.equal(choose(actor,[weak,favorable]).targetId,'favorable');
 const ice=target('ice',{element:'ice'}),water=target('water',{element:'water'});
 assert.equal(choose(actor,[ice,water]).targetId,'ice');
 ice.element='water';water.element='ice';assert.equal(choose(actor,[ice,water]).targetId,'water');
});

test('Physical and magical defenses alter the preferred target and skill',()=>{
 const actor=enemy({currentMp:0,atk:40,matk:240,build631:{role:'caster',damageClass:'magic'}});
 const armor=target('armor',{stats:{def:2000,mdef:10}}),ward=target('ward',{stats:{def:10,mdef:2000}});
 assert.equal(choose(actor,[armor,ward]).targetId,'armor');
 actor.build631.damageClass='physical';actor.atk=240;actor.matk=40;assert.equal(choose(actor,[armor,ward]).targetId,'ward');
 const mixed=enemy({atk:180,matk:180,build631:{element:'ice'}});
 assert.equal(choose(mixed,[armor]).action,'frostNova');
 assert.equal(choose(mixed,[ward]).action,'attack');
});

test('Actual resistance and accuracy/evasion affect expected usefulness without changing loadout',()=>{
 const actor=enemy({currentMp:0,build631:{element:'fire'}}),safe=target('safe',{_equipmentAffixes:{fireRes:75}}),open=target('open');
 assert.equal(choose(actor,[safe,open]).targetId,'open');
 safe._equipmentAffixes={};safe.stats.evasion=75;assert.equal(choose(actor,[safe,open]).targetId,'open');
 const before=ordinaryEnemyActions631(actor);safe.stats.evasion=0;safe._equipmentStats={fireRes:75};assert.equal(choose(actor,[safe,open]).targetId,'open');assert.deepEqual(ordinaryEnemyActions631(actor),before);
});

test('Taunt protects a vulnerable teammate even when attacking the guard is less efficient',()=>{
 const actor=enemy({currentMp:0,build631:{element:'fire'}}),tank=target('tank',{element:'water',stats:{def:2000}}),soft=target('soft',{element:'ice',currentHp:100});
 const battle={turn:1,allyEffects:{tank:[{kind:'taunt',value:1,turns:2}]}};
 assert.equal(choose(actor,[tank,soft],{battle}).targetId,'tank');
 battle.allyEffects.tank[0].turns=0;assert.equal(choose(actor,[tank,soft],{battle}).targetId,'soft');
});

test('Equal targets rotate by actor/round and do not remain permanently focused',()=>{
 const actor=enemy({currentMp:0}),team=[target('a'),target('b'),target('c')],picked=new Set();
 for(let round=1;round<=9;round++){
  const decision=choose(actor,team,{battle:{turn:round}});picked.add(decision.targetId);actor.tacticalTarget631=decision.targetId;commitOrdinaryEnemyAction631(actor,decision.action,round);
 }
 assert.ok(picked.size>=2);
});

test('Healing values actual missing HP, healing prevention and existing regeneration',()=>{
 const actor=enemy({build631:{role:'support'},atk:25,matk:30}),friend=enemy({id:'friend',hp:100}),opponents=[target()];
 const ctx=context(actor,opponents,{allies:[actor,friend]});assert.equal(chooseOrdinaryEnemyDecision631(actor,ctx).action,'packMend');
 friend.hp=friend.maxHp;assert.ok(!ordinaryEnemyCandidates631(actor,ctx).some(row=>row.action==='packMend'));
 friend.hp=100;ctx.battle.enemyEffects={friend:[{kind:'healDown',value:1,turns:3}]};assert.ok(!ordinaryEnemyCandidates631(actor,ctx).some(row=>row.action==='packMend'));
 ctx.battle.enemyEffects={friend:[{kind:'regen',value:.04,turns:3}]};const existing=ordinaryEnemyCandidates631(actor,ctx).find(row=>row.action==='packMend').score;
 ctx.battle.enemyEffects={};const fresh=ordinaryEnemyCandidates631(actor,ctx).find(row=>row.action==='packMend').score;assert.ok(fresh>existing);
});

test('Rally is not refreshed while equal or stronger active effects remain',()=>{
 const actor=enemy({build631:{role:'guardian'},atk:25,matk:25}),friend=enemy({id:'friend'}),ctx=context(actor,[target()],{allies:[actor,friend]});
 assert.equal(chooseOrdinaryEnemyDecision631(actor,ctx).action,'packRally');
 ctx.battle.enemyEffects=Object.fromEntries([actor,friend].map(unit=>[unit.id,[{kind:'atkUp',value:.18,turns:2},{kind:'defUp',value:.14,turns:2}]]));
 assert.ok(!ordinaryEnemyCandidates631(actor,ctx).some(row=>row.action==='packRally'));
 for(const effects of Object.values(ctx.battle.enemyEffects))for(const effect of effects)effect.turns=0;
 assert.ok(ordinaryEnemyCandidates631(actor,ctx).some(row=>row.action==='packRally'));
});

test('Dispel is considered only for live removable buffs, with meaningful benefit',()=>{
 const actor=enemy({build631:{role:'disruptor'},atk:30,matk:30}),opponents=[target('buffed'),target('other')],ctx=context(actor,opponents);
 assert.ok(!ordinaryEnemyCandidates631(actor,ctx).some(row=>row.action==='dispelWave'));
 ctx.battle.allyEffects={buffed:[{kind:'atkUp',value:.5,turns:2},{kind:'guard',value:.5,turns:2}]};assert.equal(chooseOrdinaryEnemyDecision631(actor,ctx).action,'dispelWave');
 for(const effect of ctx.battle.allyEffects.buffed)effect.turns=0;assert.ok(!ordinaryEnemyCandidates631(actor,ctx).some(row=>row.action==='dispelWave'));
 ctx.battle.allyEffects={buffed:[{kind:'atkDown',value:.5,turns:2}]};assert.ok(!ordinaryEnemyCandidates631(actor,ctx).some(row=>row.action==='dispelWave'));
});

test('Status immunity, resistance and existing control remove redundant control value',()=>{
 const actor=enemy({matk:180,build631:{element:'ice'}}),victim=target(),ctx=context(actor,[victim]);
 const score=()=>ordinaryEnemyCandidates631(actor,ctx).find(row=>row.action==='frostNova').score;
 const normal=score();victim._equipmentAffixes={statusResistance:75};const resistant=score();assert.ok(resistant<normal);
 victim.statusProfile={immune:['freeze']};const immune=score();assert.ok(immune<resistant);
 delete victim.statusProfile;victim._equipmentAffixes={};ctx.battle.allyEffects={target:[{kind:'stun',turns:1}]};assert.equal(score(),immune);
 ctx.battle.allyEffects={};ctx.battle.allyAilments={target:[{id:'freeze'}]};assert.equal(score(),immune);
});

test('Group control history leaves a recovery window and ignores expired history',()=>{
 const actor=enemy({id:'first',build631:{element:'ice'}}),next=enemy({id:'next',build631:{element:'earth'}}),ctx=context(next,[target('a'),target('b')],{allies:[actor,next]});
 assert.ok(commitOrdinaryEnemyAction631(actor,'frostNova',1));
 for(const round of [1,2]){ctx.battle.turn=round;assert.ok(!ordinaryEnemyCandidates631(next,ctx).some(row=>row.action==='earthRupture'));}
 ctx.battle.turn=3;assert.ok(ordinaryEnemyCandidates631(next,ctx).some(row=>row.action==='earthRupture'));
 const thunder=enemy({build631:{element:'lightning'}});commitOrdinaryEnemyAction631(thunder,'thunderChain',1);ctx.allies=[thunder,next];
 ctx.battle.turn=3;assert.ok(!ordinaryEnemyCandidates631(next,ctx).some(row=>row.action==='earthRupture'));
 ctx.battle.turn=4;assert.ok(ordinaryEnemyCandidates631(next,ctx).some(row=>row.action==='earthRupture'));
});

test('Fully absorbed hits cannot entice a paid status skill when its status will not apply',()=>{
 const actor=enemy({matk:180,build631:{element:'ice'}}),team=[target('a'),target('b'),target('c')];
 const decision=choose(actor,team,{estimateDamage631:()=>0});
 assert.equal(decision.action,'attack');assert.equal(decision.mpCost,0);assert.ok(team.some(unit=>unit.id===decision.targetId));
 assert.equal(actor.tacticalState631,undefined);assert.equal(actor.currentMp,100);
});

test('Revive respects captured/fled/sealed units, battle limit, species limits and once-only use',()=>{
 const actor=enemy({build631:{role:'support'}}),fallen=enemy({id:'fallen',hp:0}),ctx=context(actor,[target()],{allies:[actor,fallen]});
 const canRevive=()=>ordinaryEnemyCandidates631(actor,ctx).some(row=>row.action==='packRevive');
 assert.equal(canRevive(),true);
 for(const flag of ['captured','fled']){fallen[flag]=true;assert.equal(canRevive(),false);delete fallen[flag];}
 ctx.battle.enemyEffects={fallen:[{kind:'reviveSeal',turns:2}]};assert.equal(canRevive(),false);ctx.battle.enemyEffects={};
 ctx.battle.reviveCount=99;assert.equal(canRevive(),false);ctx.battle.reviveCount=0;
 assert.equal(commitOrdinaryEnemyAction631(actor,'packRevive',1),true);ctx.battle.turn=20;assert.equal(canRevive(),false);
 const slime=enemy({speciesId:'acid_slime',build631:{role:'disruptor'}}),slimeCtx=context(slime,[target()],{allies:[slime,fallen]});
 assert.ok(!ordinaryEnemyCandidates631(slime,slimeCtx).some(row=>row.action==='slimeSplitRevive'));
 fallen.race='slime';assert.ok(ordinaryEnemyCandidates631(slime,slimeCtx).some(row=>row.action==='slimeSplitRevive'));
});

test('MP costs use the actual maximum and equipment reduction; unaffordable skills cannot be selected',()=>{
 const actor=enemy({currentMp:18,build631:{element:'ice'}});
 assert.equal(enemyActionMpCost(actor,'frostNova'),19);assert.ok(!choices(actor,[target()]).some(row=>row.action==='frostNova'));
 actor._equipmentAffixes={mpCostReduction:50};assert.equal(enemyActionMpCost(actor,'frostNova'),10);assert.ok(choices(actor,[target()]).some(row=>row.action==='frostNova'));
 actor._equipmentAffixes.mpCostReduction=500;assert.equal(enemyActionMpCost(actor,'frostNova'),10);
 actor.currentMp=0;assert.equal(choose(actor,[target()]).action,'attack');assert.equal(ordinaryEnemyActionCost631(actor,'attack'),0);
});

test('A repeated pure selection neither rolls nor mutates actor, targets, effect maps, MP or CT',()=>{
 const actor=freeze(enemy({build631:{role:'support',element:'ice'}})),opponents=freeze([target('a'),target('b')]);
 const ctx=freeze(context(actor,opponents)),before=JSON.stringify({actor,ctx});
 const first=withoutRandom(()=>chooseOrdinaryEnemyDecision631(actor,ctx));
 for(let index=0;index<5;index++)assert.deepEqual(withoutRandom(()=>chooseOrdinaryEnemyDecision631(actor,ctx)),first);
 assert.equal(JSON.stringify({actor,ctx}),before);assert.equal(actor.tacticalState631,undefined);
});

test('Only commit advances cooldown/use counts; CT2 means reuse at round r+3',()=>{
 const actor=enemy({build631:{element:'ice'}}),opponents=[target('a'),target('b')],ctx=context(actor,opponents);
 chooseOrdinaryEnemyDecision631(actor,ctx);assert.equal(actor.tacticalState631,undefined);
 const mp=actor.currentMp;assert.equal(commitOrdinaryEnemyAction631(actor,'frostNova',1),true);assert.equal(actor.currentMp,mp);assert.equal(actor.tacticalState631.uses.frostNova,1);
 assert.equal(commitOrdinaryEnemyAction631(actor,'frostNova',1),false);assert.equal(actor.tacticalState631.uses.frostNova,1);
 for(const round of [2,3]){ctx.battle.turn=round;assert.ok(ordinaryEnemyActionRemaining631(actor,'frostNova',round)>0);assert.ok(!ordinaryEnemyCandidates631(actor,ctx).some(row=>row.action==='frostNova'));}
 ctx.battle.turn=4;assert.equal(ordinaryEnemyActionRemaining631(actor,'frostNova',4),0);assert.ok(ordinaryEnemyCandidates631(actor,ctx).some(row=>row.action==='frostNova'));
 assert.equal(commitOrdinaryEnemyAction631(actor,'packRevive',4),false);
});

test('Mana siphon is paid, needs low MP and a net gain, and cannot be repeated during CT',()=>{
 const actor=enemy({currentMp:20,build631:{role:'disruptor'}}),victim=target('mana',{currentMp:500}),ctx=context(actor,[victim]);
 assert.equal(enemyActionMpCost(actor,'manaSiphon'),8);assert.equal(chooseOrdinaryEnemyDecision631(actor,ctx).action,'manaSiphon');
 actor.currentMp=31;assert.ok(!ordinaryEnemyCandidates631(actor,ctx).some(row=>row.action==='manaSiphon'));
 actor.currentMp=20;victim.currentMp=10;assert.ok(!ordinaryEnemyCandidates631(actor,ctx).some(row=>row.action==='manaSiphon'));
 victim.currentMp=500;actor.currentMp=7;assert.ok(!ordinaryEnemyCandidates631(actor,ctx).some(row=>row.action==='manaSiphon'));
 actor.currentMp=20;commitOrdinaryEnemyAction631(actor,'manaSiphon',1);
 for(let round=2;round<=5;round++){ctx.battle.turn=round;assert.ok(!ordinaryEnemyCandidates631(actor,ctx).some(row=>row.action==='manaSiphon'));}
 ctx.battle.turn=6;assert.ok(ordinaryEnemyCandidates631(actor,ctx).some(row=>row.action==='manaSiphon'));
 ctx.estimateDamage631=()=>0;assert.ok(!ordinaryEnemyCandidates631(actor,ctx).some(row=>row.action==='manaSiphon'));
});

test('Only active action-blocking effects skip a turn; persistent residue alone does not',()=>{
 const actor=enemy(),ctx=context(actor);
 ctx.battle.enemyEffects={enemy:[{kind:'stun',sourceStatusId:'freeze',turns:1}]};assert.equal(chooseOrdinaryEnemyDecision631(actor,ctx),null);
 assert.equal(withoutRandom(()=>chooseEnemyAction(actor,ctx)),'guard');assert.equal(actor.tacticalSkip631,true);assert.equal(actor.guard,false);assert.equal(actor.tacticalState631,undefined);
 ctx.battle.enemyEffects.enemy[0].turns=0;ctx.battle.enemyStatuses={enemy:[{id:'freeze',turns:0}]};assert.equal(chooseEnemyAction(actor,ctx),'attack');assert.equal(actor.tacticalSkip631,false);
 actor.hp=0;assert.equal(chooseOrdinaryEnemyDecision631(actor,ctx),null);
});

test('EnemyAI wrapper publishes a valid target and only commit applies guard',()=>{
 const actor=enemy({currentMp:0}),first=target('first',{stats:{def:2000}}),second=target('second');
 assert.equal(withoutRandom(()=>chooseEnemyAction(actor,context(actor,[first,second]))),'attack');assert.equal(actor.tacticalTarget631,'second');assert.equal(actor.tacticalState631,undefined);
 const guard=enemy({hp:50,currentMp:0,atk:1,build631:{role:'guardian'}}),friend=enemy({id:'friend'}),ctx=context(guard,[target()],{allies:[guard,friend]});
 assert.equal(chooseEnemyAction(guard,ctx),'guard');assert.equal(guard.guard,false);commitOrdinaryEnemyAction631(guard,'guard',1);assert.equal(guard.guard,true);
 guard._equipmentAffixes={guardPower:40};assert.equal(enemyDamageMultiplier(guard),.25);assert.equal(guard.guard,false);
 guard.guard=true;guard._equipmentAffixes.guardPower=200;guard.divineBarrier=1;assert.equal(enemyDamageMultiplier(guard),.15*.35);
});

test('The resolver callback receives the real damage class and basic flag; hidden plans are ignored',()=>{
 const actor=enemy({build631:{role:'caster',damageClass:'magic',element:'ice'}}),victim=target(),seen=[];
 const ctx=context(actor,[victim],{estimateDamage631:(unit,targetUnit,info)=>{assert.equal(unit,actor);assert.equal(targetUnit,victim);seen.push(info);return 100;}});
 const before=chooseOrdinaryEnemyDecision631(actor,ctx);assert.equal(seen.find(info=>info.isBasic631).damageClass,'magic');assert.ok(seen.some(info=>info.element==='ice'&&!info.isBasic631));
 victim.plannedAction='strongestMove';victim.nextSkill='secret';actor.unknownPlayerIntent='heal';assert.deepEqual(chooseOrdinaryEnemyDecision631(actor,ctx),before);
});

test('No-target and isolated/dead-target cases do not spend resources or invent an attack target',()=>{
 const actor=enemy(),dead=target('dead',{currentHp:0}),fled=target('fled',{fled:true});
 assert.equal(choose(actor,[dead,fled]),null);
 const captive=target('captured',{captured:true});assert.equal(choose(actor,[captive]),null);
 const ctx=context(actor,[]);assert.equal(chooseEnemyAction(actor,ctx),'guard');assert.equal(actor.tacticalTarget631,null);assert.equal(actor.tacticalSkip631,true);assert.equal(actor.currentMp,100);assert.equal(actor.tacticalState631,undefined);
});
