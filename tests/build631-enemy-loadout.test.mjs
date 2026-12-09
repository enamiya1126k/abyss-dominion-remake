import test from 'node:test';
import assert from 'node:assert/strict';
import {SPECIES} from '../src/data/species.js';
import {AFFIX_DEFINITIONS} from '../src/data/equipmentAffixes.js';
import {aggregateSeriesEffects} from '../src/data/equipmentSeries.js';
import {equipmentStatMultiplier} from '../src/models/Equipment.js';
import {ordinaryCalculatedStats415} from '../src/models/Monster.js';
import {createEnemyBattleState} from '../src/battle/EnemyAI.js';
import {equipmentAffixesWithSeries} from '../src/core/EquipmentAffixSystem.js';
import {equipmentSlotsForFloor,enemyEquipmentLevelForFloor,enemyHiddenProfileForFloor} from '../src/core/EnemyScalingSystem.js';
import {isOrdinaryEncounter631,prepareOrdinaryEnemyLoadout631,applyOrdinaryEnemyLoadout631,ordinaryEnemyMasteryMultiplier631,ordinaryEnemyResistance631} from '../src/core/OrdinaryEnemyLoadout631.js';

const rng=seed=>()=>{let value=seed+=0x6D2B79F5;value=Math.imul(value^(value>>>15),value|1);value^=value+Math.imul(value^(value>>>7),value|61);return((value^(value>>>14))>>>0)/4294967296;};
const source=(speciesId='forest_ape',floor=60)=>({speciesId,level:floor*10,boss:false,ordinaryEncounter631:true,enemyFloor:floor,enemyLoadoutVersion:5,equipped:false,gear:null,enemyGear:[],enemyEquipmentSlots:0,enemyEquipmentLevel:0,enemyEquipmentRarity:null,enemyMagicCircle:null});
const prepare=(speciesId='forest_ape',floor=60,seed=42)=>prepareOrdinaryEnemyLoadout631(source(speciesId,floor),floor,{random:rng(seed)});
const battle=prepared=>createEnemyBattleState(SPECIES[prepared.speciesId],prepared,prepared.enemyFloor);
const fingerprint=entry=>JSON.stringify({...entry,enemyCombatGear631:entry.enemyCombatGear631?.map(({createdAt,...item})=>item)});

test('Only explicit ordinary encounters enter; special enemies and tutorial/rare encounters remain byte-identical',()=>{
 const plain={...source(),ordinaryEncounter631:false};assert.equal(prepareOrdinaryEnemyLoadout631(plain,60),plain);
 for(const [key,value]of Object.entries({boss:true,floorBossCatalogId:'floor-boss-10',campaignBossId:'boss',endgameBossId:'ten_time',campaignHeroId:'myth_rion',campaignHeroFinal:true,chapterTwoTactics382:{},duel450:true,fixedTrialScaling:true,memoryBattle:true,memorySourceFloor:60,specialBattle:true,specialBattleType:'team',onlineMode:'explore',floorMilestoneId:'abyss_lust',campaignBossSupport:true,endgameSupport:true,floorBossChallengeSupport:true,elite:true,rareExp:true,treasureMimic:true,enemyOnlyMimicProfile:true,firstCaptureProfileVersion:369,faction:'abyss'})){
  const entry={...source(),[key]:value},before=JSON.stringify(entry);assert.equal(isOrdinaryEncounter631(entry),false,key);
  assert.equal(prepareOrdinaryEnemyLoadout631(entry,60),entry,key);assert.equal(JSON.stringify(entry),before,key);
 }
 for(const speciesId of ['mimic','myth_enami','myth_yori','myth_rion','myth_hide'])assert.equal(isOrdinaryEncounter631(source(speciesId)),false,speciesId);
 assert.equal(isOrdinaryEncounter631(source('unknown-species')),false);
 const excluded={...prepare(),boss:true},enemy=battle(excluded),before=JSON.stringify(enemy);applyOrdinaryEnemyLoadout631(enemy,excluded,60);assert.equal(JSON.stringify(enemy),before);
});

test('Every role gets a compatible primary weapon; ordinary unarmed reward metadata remains intact',()=>{
 const roles={forest_ape:'striker',glacier_queen:'caster',stone_golem:'guardian',fairy:'support',frost_fenrir:'skirmisher',acid_slime:'disruptor'};
 for(const[speciesId,role]of Object.entries(roles)){
  const original=source(speciesId),snapshot=JSON.stringify(original),entry=prepareOrdinaryEnemyLoadout631(original,60,{random:rng(84)}),weapon=entry.enemyCombatGear631[0];
  assert.equal(entry.build631.role,role);assert.equal(weapon.slot,'weapon');assert.equal(weapon.enemySubslot,'weaponRight');
  if(entry.build631.damageClass==='magic')assert.ok((weapon.stats.matk??0)>(weapon.stats.atk??0),speciesId);else assert.ok((weapon.stats.atk??0)>(weapon.stats.matk??0),speciesId);
  assert.equal(JSON.stringify(original),snapshot);assert.equal(entry.equipped,false);assert.equal(entry.gear,null);assert.deepEqual(entry.enemyGear,[]);assert.equal(entry.enemyEquipmentSlots,0);
 }
});

test('Equipment slots, level and plus follow the existing floor curve, with a guaranteed primary weapon',()=>{
 for(const floor of [1,2,5,10,20,40,60,100]){
  const entry=prepare('forest_ape',floor),depth=floor*10;
  assert.equal(entry.enemyCombatGear631.length,Math.max(1,equipmentSlotsForFloor(depth)));
  assert.ok(entry.enemyCombatGear631.every(item=>item.level===enemyEquipmentLevelForFloor(depth,{rank:SPECIES.forest_ape.rarity})));
  assert.ok(entry.enemyCombatGear631.every(item=>item.plus===(depth<100?0:Math.floor(depth/250))));
  assert.ok(entry.build631.seriesPieces<=4&&entry.build631.seriesPieces<=entry.enemyCombatGear631.length);
 }
 const sixty=prepare();assert.equal(sixty.build631.gearLevel,510);assert.equal(sixty.build631.plus,2);assert.equal(sixty.build631.slots,6);
});

test('Encounter generation is independent of player strength and preserves an existing prepared loadout',()=>{
 const original=source('glacier_queen'),weak=prepareOrdinaryEnemyLoadout631({...original,partyPower:1},60,{random:rng(37)}),strong=prepareOrdinaryEnemyLoadout631({...original,partyPower:1e12},60,{random:rng(37)});
 delete weak.partyPower;delete strong.partyPower;assert.equal(fingerprint(weak),fingerprint(strong));
 assert.equal(prepareOrdinaryEnemyLoadout631(weak,60,{random:()=>{throw Error('Prepared encounter must not reroll');}}),weak);
});

test('Affixes are valid, bounded, role-specific and absent at beginner floors; series cannot create regeneration loops',()=>{
 for(const speciesId of ['forest_ape','glacier_queen','stone_golem','fairy','frost_fenrir','acid_slime'])for(const floor of [1,9,10,40,60,100]){
  const entry=prepareOrdinaryEnemyLoadout631(source(speciesId,floor),floor,{random:()=>.999});
  for(const item of entry.enemyCombatGear631){
   assert.ok(item.affixes.length<=2);
   for(const affix of item.affixes){const definition=AFFIX_DEFINITIONS.find(row=>row.id===affix.id);assert.ok(definition?.slots.includes(item.slot));assert.ok(affix.value>=definition.min&&affix.value<=definition.max);assert.ok(!['regen','lifeSteal','unyielding','freeSkillChance'].includes(affix.id));}
  }
  const counts={};for(const item of entry.enemyCombatGear631)if(item.series)counts[item.series]=(counts[item.series]??0)+1;
  const effects=aggregateSeriesEffects(counts);assert.equal(effects.hpRegen,undefined);assert.equal(effects.mpRegen,undefined);assert.equal(effects.freeSkillChance,undefined);
  if(floor<10){assert.ok(entry.enemyCombatGear631.every(item=>!item.affixes.length&&!item.series));assert.equal(entry.build631.mastery,null);}
 }
});

test('Actual equipment, percentages and set bonuses use the same ordinary stat calculator as allies',()=>{
 const prepared=prepare('glacier_queen',60,59),enemy=battle(prepared),gear={},counts={};
 for(const item of prepared.enemyCombatGear631){for(const[key,value]of Object.entries(item.stats))gear[key]=(gear[key]??0)+Math.round(value*equipmentStatMultiplier(item));if(item.series)counts[item.series]=(counts[item.series]??0)+1;}
 const series=aggregateSeriesEffects(counts),affixes=equipmentAffixesWithSeries(prepared.enemyCombatGear631,series);
 const expected=ordinaryCalculatedStats415({speciesId:prepared.speciesId,level:600,rank:1,plus:0,affection:0,_equipmentStats:gear,_equipmentAffixes:affixes,_seriesCounts:counts});
 applyOrdinaryEnemyLoadout631(enemy,prepared,60);
 for(const key of ['hp','atk','matk','def','mdef','spd','accuracy','evasion'])assert.equal(enemy[key==='hp'?'maxHp':key],expected[key],key);
 assert.equal(enemy.crit,Math.min(1,expected.crit/100));assert.deepEqual(enemy._equipmentAffixes,affixes);assert.deepEqual(enemy._seriesEffects,series);
});

test('Floor-only baseline survives, set HP is counted once, and hidden crit is replaced by actual species/equipment crit',()=>{
 const prepared=prepare('stone_golem',60),enemy=battle(prepared),floorProfile=enemyHiddenProfileForFloor(60,{equipped:false,slots:0});
 enemy.maxHp=Math.floor(enemy.maxHp*floorProfile.hp);enemy.hp=enemy.maxHp;const beforeHp=enemy.maxHp;enemy.crit=.99;
 prepared.enemyCombatGear631=prepared.enemyCombatGear631.map((item,index)=>({...item,level:1,plus:0,series:index<4?'guardian':null,stats:index<4?{hp:100}:{},affixes:index<4?[{id:'hpPct',value:5,quality:'normal'}]:[]}));
 applyOrdinaryEnemyLoadout631(enemy,prepared,60);
 assert.equal(enemy.maxHp,Math.floor(Math.floor((beforeHp+400)*1.2)*1.1));
 assert.equal(enemy.crit,SPECIES.stone_golem.baseStats.crit/100);
 assert.equal(enemy._equipmentStats.hp,400,'Floor multiplier is not reported as equipment');
});

test('Application is idempotent, preserves HP/MP ratios and never replaces legacy drop gear',()=>{
 const drop={id:'legacy-drop',slot:'weapon',stats:{atk:1}},raw={...source('fairy'),equipped:true,gear:drop,enemyGear:[drop]},rawSnapshot=JSON.stringify(raw);
 const prepared=prepareOrdinaryEnemyLoadout631(raw,60,{random:rng(21)}),preparedSnapshot=JSON.stringify(prepared),enemy=battle(prepared),oldMp=enemy.maxMp;
 enemy.hp=enemy.maxHp/2;enemy.currentMp=oldMp/2;
 applyOrdinaryEnemyLoadout631(enemy,prepared,60);const once=JSON.stringify(enemy);applyOrdinaryEnemyLoadout631(enemy,prepared,60);
 assert.equal(JSON.stringify(enemy),once);assert.equal(JSON.stringify(raw),rawSnapshot);assert.equal(JSON.stringify(prepared),preparedSnapshot);
 assert.equal(enemy.gear,drop);assert.equal(enemy.enemyGear[0],drop);assert.equal(enemy.hp,Math.round(enemy.maxHp/2));assert.equal(enemy.currentMp,Math.round(enemy.maxMp/2));
 assert.ok(enemy.maxMp>=oldMp);assert.ok(enemy.enemyCombatGear631.every(item=>item.enemyCombatOnly631));
});

test('Species-specific mastery uses existing 5/10/15% tiers only against its target race',()=>{
 for(const[floor,bonus]of [[20,0],[30,.05],[60,.10],[100,.15]]){
  const prepared=prepare('forest_ape',floor),enemy=battle(prepared);applyOrdinaryEnemyLoadout631(enemy,prepared,floor);
  const targetRace=enemy.build631.mastery?.race??'beast';assert.equal(ordinaryEnemyMasteryMultiplier631(enemy,{race:targetRace}),1+bonus);
  assert.equal(ordinaryEnemyMasteryMultiplier631(enemy,{race:'not-the-target'}),1);
 }
 assert.equal(ordinaryEnemyMasteryMultiplier631({...source(),boss:true,build631:{version:631}},'beast'),1);
});

test('Real resistance aliases are added exactly once with the shared 75% limit',()=>{
 const prepared=prepare('glacier_queen'),enemy=battle(prepared);
 prepared.enemyCombatGear631=prepared.enemyCombatGear631.map((item,index)=>({...item,level:1,plus:0,series:null,stats:index?{}:{waterRes:10,iceRes:20,thunderRes:10,lightningRes:40},affixes:[]}));
 applyOrdinaryEnemyLoadout631(enemy,prepared,60);
 assert.equal(ordinaryEnemyResistance631(enemy,'ice'),.3);assert.equal(ordinaryEnemyResistance631(enemy,'water'),.3);
 assert.equal(enemy._equipmentStats.thunderRes,10);assert.equal(enemy._equipmentStats.lightningRes,40);
 assert.equal(ordinaryEnemyResistance631(enemy,'lightning'),.5);assert.equal(ordinaryEnemyResistance631(enemy,'thunder'),.5);
 enemy._equipmentAffixes.thunderRes=5;enemy._equipmentAffixes.lightningRes=10;assert.equal(ordinaryEnemyResistance631(enemy,'lightning'),.65);
 enemy._equipmentAffixes.iceRes=90;assert.equal(ordinaryEnemyResistance631(enemy,'ice'),.75);assert.equal(ordinaryEnemyResistance631(enemy,'neutral'),0);
 assert.equal(ordinaryEnemyResistance631({...enemy,boss:true},'ice'),0);
});
