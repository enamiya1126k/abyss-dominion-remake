import test from 'node:test';
import assert from 'node:assert/strict';
import {createEquipment} from '../src/models/Equipment.js';
import {createMonster,calculatedStats} from '../src/models/Monster.js';
import {AFFIX_DEFINITIONS,formatAffix} from '../src/data/equipmentAffixes.js';
import {equipmentAffixesWithSeries} from '../src/core/EquipmentAffixSystem.js';
import {FILNEA_REWARDS685} from '../src/chapterThree/CityRegion684.js';
import {RIVERIA_REWARDS687} from '../src/chapterThree/HarborRegion687.js';
import {GRANBEL_REWARDS688} from '../src/chapterThree/MineRegion688.js';
import {TRADE_REWARDS689} from '../src/chapterThree/TradeRegion689.js';
import {HISTORY_REWARDS690} from '../src/chapterThree/HistoryRegion690.js';
import {VALGROW_REWARD686,THALASS_REWARD687,FERROGON_REWARD688,MERCADIA_REWARD689,VALDIA_REWARD690,DEFENSE_REWARD690} from '../src/chapterThree/RegionalTrials686.js';
import {cityWorkshopOptions661,cityWorkshopQuote661,cityWorkshopApply661,cityWorkshopUpgradeCost679} from '../src/chapterThree/CityWorkshop661.js';
import {CHAPTER_THREE_REWARD_TOTAL703} from '../src/chapterThree/ChapterThreeProgress703.js';
import {GUARDIAN_SUMMON_COST702} from '../src/chapterThree/GuardianSummon702.js';
import {createCityRun649,exportCapital706,restoreCapital706} from '../src/chapterThree/CityWorld649.js';

const rewards=[FILNEA_REWARDS685,RIVERIA_REWARDS687,GRANBEL_REWARDS688,TRADE_REWARDS689,HISTORY_REWARDS690]
 .flatMap(table=>Object.values(table).filter(x=>x.slot))
 .concat(VALGROW_REWARD686,THALASS_REWARD687,FERROGON_REWARD688,MERCADIA_REWARD689,VALDIA_REWARD690,DEFENSE_REWARD690);
const gear=d=>createEquipment(d.slot??'accessory',{rarity:'深淵',base:d,affixes:structuredClone(d.affixes)});
function prepare(items){
 const s={chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},player:{crystals:10000,gold:20000000},inventory:{abyssKeys:20},equipment:items};
 const b={state:structuredClone(s),preview634:true,city649:true};
 const r=createCityRun649();
 return {s,b,r};
}
test('713: all 64 authored gear slots can be understood, quoted, upgraded and restored',()=>{
 assert.equal(rewards.length,16);
 const {s,r,b}=prepare(rewards.map(gear));
 const wallet=s.player.crystals;
 let spent=0;
 for(const i of s.equipment){
  r.interiorId=i.slot;r.world={interiorId:i.slot};
  const choices=cityWorkshopOptions661(s,r,b,i.slot,i.id);
  assert.equal(choices.length,4,i.name);
  assert.equal(cityWorkshopQuote661(s,r,b,{itemId:i.id,slot:i.slot,action:'unlock'}).reason,'full');
  for(const a of choices){
   assert.notEqual(a.label,a.id);
   const req={itemId:i.id,slot:i.slot,affixId:a.id,action:'upgrade'};
   const q=cityWorkshopQuote661(s,r,b,req);
   assert.ok(q.ok&&q.affordable,i.name+' '+a.id);
   const v=cityWorkshopApply661(s,r,b,req,q.signature);
   assert.ok(v.ok);assert.equal(v.affix.value,a.value+1);spent+=q.cost.crystals;
   assert.equal(cityWorkshopApply661(s,r,b,req,q.signature).reason,'stale');
   assert.equal(cityWorkshopQuote661(s,r,b,req).cost.crystals,q.nextCost);
   assert.equal(equipmentAffixesWithSeries([i],{})[a.id],a.value+1);
  }
 }
 assert.equal(s.player.crystals,wallet-spent);assert.equal(b.state.player.crystals,wallet);
 const snapshot=exportCapital706(r);snapshot.interior=null;
 assert.equal(snapshot.workshop.length,64);
 const restored=createCityRun649();restoreCapital706(restored,JSON.parse(JSON.stringify(snapshot)));
 assert.deepEqual(restored.workshopUpgrade679,snapshot.workshop);
 snapshot.workshop[0].affixId='unknownAffix';
 assert.throws(()=>restoreCapital706(createCityRun649(),snapshot));
});
test('713: magic bonuses stay out of legacy random pools and slot rolls',()=>{
 assert.equal(formatAffix({id:'matkPct',value:16}),'魔法ATK +16%');
 assert.equal(formatAffix({id:'mdefPct',value:15}),'魔法DEF +15%');
 const magic=d=>['matkPct','mdefPct'].includes(d.id);
 assert.ok(!AFFIX_DEFINITIONS.some(magic));
 for(const slot of ['weapon','armor','accessory']){
  const {s,r,b}=prepare([{id:'plain',slot,affixes:[]}]);
  r.interiorId=slot;r.world={interiorId:slot};
  const q=cityWorkshopQuote661(s,r,b,{itemId:'plain',slot,action:'unlock'});
  assert.ok(q.candidates.length&&!q.candidates.some(magic));
 }
});
test('713: a magic slot inherits contributions from other items but never doubles its paired stat',()=>{
 const a=gear(DEFENSE_REWARD690),d=gear(HISTORY_REWARDS690.armor);
 const plain={affixes:[{id:'atkPct',value:21},{id:'defPct',value:18}]};
 const both=equipmentAffixesWithSeries([a,d],{});
 assert.deepEqual([both.atkPct,both.matkPct,both.defPct,both.mdefPct],[15,15,15,15]);
 const combined=equipmentAffixesWithSeries([a,d,plain],{});
 assert.deepEqual([combined.atkPct,combined.matkPct,combined.defPct,combined.mdefPct],[36,36,33,33]);
 const m=createMonster('slime',{level:2000});
 const stats=items=>calculatedStats({...m,_equipmentAffixes:equipmentAffixesWithSeries(items,{})});
 assert.ok(stats([a,plain]).matk>stats([plain]).matk);
 assert.ok(stats([d,plain]).mdef>stats([plain]).mdef);
 const old={affixes:[],fixedEffects:{matkPct:12,mdefPct:10}};
 assert.deepEqual(equipmentAffixesWithSeries([plain,old],{}),{atkPct:21,defPct:18,matkPct:12,mdefPct:10});
 assert.equal(equipmentAffixesWithSeries([a,plain,old],{}).matkPct,27);
});
test('713: first-clear currency buys ten pulls or 13 basic / 9 premium upgrades from zero',()=>{
 const total=CHAPTER_THREE_REWARD_TOTAL703;
 assert.equal(total,1000);assert.equal(total/GUARDIAN_SUMMON_COST702,10);
 for(const [id,n,sum] of [['atkPct',13,981],['critRate',9,963]]){
  const spent=Array.from({length:n},(_,i)=>cityWorkshopUpgradeCost679({id},i)).reduce((a,b)=>a+b,0);
  assert.equal(spent,sum);assert.ok(spent<=total&&spent+cityWorkshopUpgradeCost679({id},n)>total);
 }
});
