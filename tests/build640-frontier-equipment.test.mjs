import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {FRONTIER_EQUIPMENT640,frontierEquipmentStatus640,grantFrontierEquipment640} from '../src/chapterThree/FrontierEquipment640.js';
import {createEquipment,equipmentRequiredMonsterLevel} from '../src/models/Equipment.js';
import {createMonster} from '../src/models/Monster.js';
import {EQUIPMENT_BASES} from '../src/data/equipment.js';
import {aggregateAffixes,affixDefinition} from '../src/data/equipmentAffixes.js';
import {EQUIPMENT_LIMIT} from '../src/services/EquipmentStorage.js';
import {assignEquipmentToSubslot,normalizeEquipmentLoadouts} from '../src/services/EquipmentLoadoutSystem.js';
import {undoFrontier640} from './helpers/build640-expected-delta.mjs';
import {undoFrontier641} from './helpers/build641-expected-delta.mjs';
import {undoFrontier642} from './helpers/build642-expected-delta.mjs';
import {undoFrontier643} from './helpers/build643-expected-delta.mjs';
const fixture=()=>{
 const m=createMonster('acid_slime',{level:40}),n=createMonster('slime',{level:10});
 const old=createEquipment('weapon',{rarity:'R'});
 const original={chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},player:{gold:100},monsters:[m,n],party:[m.id,n.id],equipment:[old],inventory:{potions:2}};
 return {original,state:structuredClone(original),boot:{preview634:true,state:original},run:{room:2,chest:true}};
};
test('GM-only chest grant is atomic and idempotent, leaves original catalog, old gear and currency unchanged',()=>{
 const {original,state,boot,run}=fixture(),before=structuredClone(state),oldOriginal=structuredClone(original),catalog=JSON.stringify(EQUIPMENT_BASES);
 assert.equal(frontierEquipmentStatus640(state,run,{}),'locked');
 assert.equal(frontierEquipmentStatus640(original,run,{boot}),'locked');
 assert.equal(frontierEquipmentStatus640({...state,equipment:original.equipment},run,{boot}),'locked');
 assert.equal(frontierEquipmentStatus640(state,{chest:false},{boot}),'locked');
 const blocked=grantFrontierEquipment640(state,{chest:false},{boot,createEquipment});assert.equal(blocked.ok,false);assert.deepEqual(state,before);
 const partial=grantFrontierEquipment640(state,run,{boot,createEquipment:(slot,opts)=>slot==='accessory'?null:createEquipment(slot,opts)});
 assert.equal(partial.ok,false);assert.deepEqual(state,before);assert.equal(run.equipmentLoan640,undefined);
 const granted=grantFrontierEquipment640(state,run,{boot,createEquipment});assert.equal(granted.ok,true);assert.equal(granted.items.length,3);
 assert.equal(state.equipment.length,before.equipment.length+3);assert.deepEqual(state.equipment.slice(0,1),before.equipment);assert.deepEqual(state.monsters,before.monsters);
 assert.deepEqual(state.player,before.player);assert.deepEqual(state.inventory,before.inventory);assert.deepEqual(original,oldOriginal);
 assert.equal(JSON.stringify(EQUIPMENT_BASES),catalog);
 assert.deepEqual(grantFrontierEquipment640(state,run,{boot,createEquipment}),{ok:true,reason:'claimed',items:[]});
 assert.equal(new Set(granted.items.map(i=>i.id)).size,3);
 for(const item of granted.items){assert.equal(item.level,10);assert.ok(item.favorite&&item.locked&&item.ruleOverrides.unsellable);assert.ok(equipmentRequiredMonsterLevel(item)<=10);}
});
test('capacity limit blocks without consuming claim; retry after freeing three spaces succeeds',()=>{
 const {state,boot,run}=fixture();
 state.equipment=Array.from({length:EQUIPMENT_LIMIT-2},(_,i)=>({id:'old-'+i}));
 const before=structuredClone(state);
 assert.deepEqual(grantFrontierEquipment640(state,run,{boot,createEquipment}),{ok:false,reason:'full',items:[]});
 assert.deepEqual(state,before);assert.equal(run.equipmentLoan640,undefined);
 state.equipment.pop();assert.equal(grantFrontierEquipment640(state,run,{boot,createEquipment}).ok,true);assert.equal(state.equipment.length,EQUIPMENT_LIMIT);
});
test('new original icons and native equipment slots, affixes and old monster compatibility',()=>{
 const {state,boot,run}=fixture(),{items}=grantFrontierEquipment640(state,run,{boot,createEquipment});
 const member=state.monsters[0];
 for(const [i,item] of items.entries()){
  const d=FRONTIER_EQUIPMENT640[i];assert.equal(item.visualAsset,d.visualAsset);
  const file=item.visualAsset.split('?')[0],art=fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');assert.match(art,/viewBox="0 0 32 32"/);assert.match(art,/shape-rendering="crispEdges"/);
  assert.equal(assignEquipmentToSubslot(state,item.id,member.id,d.subslot).ok,true);
  assert.equal(member.equipment[d.subslot],item.id);
  for(const affix of item.affixes){const def=affixDefinition(affix.id);assert.ok(def.slots.includes(item.slot));assert.ok(affix.value>=def.min&&affix.value<=def.max);}
 }
 normalizeEquipmentLoadouts(state);
 assert.deepEqual(aggregateAffixes(items),{damageReduction:5,defPct:5,statusChance:12,dotDamage:8,healPower:10,mpCostReduction:6});
 assert.ok(items.every(item=>item.equippedBy===member.id));
});
test('ordinary chapter UI, equipment, skill and save modules are unchanged; only exact GM-gated integration and cache version change',()=>{
 const read=p=>undoFrontier641(p,undoFrontier642(p,undoFrontier643(p,fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'))));
 const old=p=>execFileSync('git',['show','2d34cc0a16b83eb092204e89f3208c792ca5e481:'+p],{encoding:'utf8',maxBuffer:4*1024*1024});
 for(const p of ['src/main.js','src/core/config.js','src/core/NoticeSystem.js','src/chapterThree/ChapterThreeGate632.js'])assert.equal(undoFrontier640(p,read(p)),old(p),p);
 for(const p of ['src/models/Equipment.js','src/models/Monster.js','src/data/species.js','src/data/equipment.js','src/data/equipmentAffixes.js','src/core/EquipmentAffixSystem.js','src/services/EquipmentLoadoutSystem.js','src/services/EquipmentStorage.js','src/battle/SkillSystem.js','src/ui/screens/EquipmentScreen.js','src/ui/screens/FormationScreen.js','src/ui/screens/BattleScreen.js','src/ui/screens/ExploreScreen.js','src/chapterTwo/ChapterTwoField.js','src/chapterTwo/ChapterTwoScreen.js','src/chapterThree/ChapterThreePreview634.js','src/chapterThree/FrontierAllies638.js','src/chapterThree/FrontierTraining639.js','src/services/SaveService.js','online-server/server.js','online-server/src/ChapterThreeGm633.js'])assert.equal(read(p),old(p),p);
 const assets=JSON.parse(read('world-raid-offline640-assets.json'));assert.deepEqual(assets,[...JSON.parse(read('world-raid-offline639-assets.json')),'./src/chapterThree/FrontierEquipment640.js']);assert.ok(!assets.some(p=>p.includes('/chapter-three/gear-')));
 assert.match(read('src/core/config.js'),/SAVE_SCHEMA_VERSION=84/);
});
