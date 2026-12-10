import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {frontierAllySpecies638,frontierPreviewAllowed638,grantFrontierAllies638,FRONTIER_ALLY_IDS638} from '../src/chapterThree/FrontierAllies638.js';
import {undoFrontier638} from './helpers/build638-expected-delta.mjs';
import {undoFrontier639} from './helpers/build639-expected-delta.mjs';
import {undoFrontier640} from './helpers/build640-expected-delta.mjs';
import {undoFrontier641} from './helpers/build641-expected-delta.mjs';
import {undoFrontier642} from './helpers/build642-expected-delta.mjs';
import {undoFrontier643} from './helpers/build643-expected-delta.mjs';
const state=(ending=true)=>({chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:ending},player:{gold:123},party:['old'],monsters:[{id:'old',speciesId:'slime',level:100}],inventory:{potions:2}});
const fixture=state();
const boot={preview634:true,state:fixture};
test('loan registry is absent in normal, ordinary practice and incomplete Chapter II contexts',()=>{
 for(const b of [undefined,{}, {state:fixture},{preview634:true,state:state(false)}]){
  assert.equal(frontierPreviewAllowed638(b),false);
  assert.deepEqual(frontierAllySpecies638(b),[]);
 }
 assert.deepEqual(frontierAllySpecies638(boot).map(s=>s.id),FRONTIER_ALLY_IDS638);
});
test('loan creation is atomic, idempotent and leaves the original party, currencies and source save unchanged',()=>{
 const source=structuredClone(fixture),copy=structuredClone(fixture),species=Object.fromEntries(frontierAllySpecies638(boot).map(s=>[s.id,s]));
 const opts={boot,speciesFor:id=>species[id],createMonster:(speciesId,options)=>({id:'loan-'+speciesId,speciesId,...options})};
 assert.deepEqual(grantFrontierAllies638(fixture,opts),{ok:false,added:0});
 assert.deepEqual(grantFrontierAllies638({...fixture},opts),{ok:false,added:0});
 const failed=structuredClone(fixture);assert.deepEqual(grantFrontierAllies638(failed,{...opts,speciesFor:id=>id===FRONTIER_ALLY_IDS638[1]?null:species[id]}),{ok:false,added:0});assert.deepEqual(failed,source);
 assert.deepEqual(grantFrontierAllies638(copy,opts),{ok:true,added:3});
 assert.deepEqual(copy.party,source.party);assert.deepEqual(copy.player,source.player);assert.deepEqual(copy.inventory,source.inventory);
 assert.ok(copy.monsters.slice(1).every(m=>m.level===100&&m.frontierAlly638&&m.customVisualAsset.includes('/chapter-three/monster-')));
 assert.deepEqual(grantFrontierAllies638(copy,opts),{ok:true,added:0});assert.deepEqual(fixture,source);
});
test('native species and skill modules expose only gated loan IDs, use real growth and mastery and preserve every enumerated old species and skill',()=>{
 const script=`
 import assert from 'node:assert/strict';
 const state=${JSON.stringify(fixture)};
 if(process.env.FRONTIER_CONTEXT==='gm')globalThis.__practiceBoot450={preview634:true,state};
 else if(process.env.FRONTIER_CONTEXT==='locked')globalThis.__practiceBoot450={preview634:true,state:{...state,primordial422:{cleared:true,endingRead:false}}};
 const {SPECIES}=await import('./src/data/species.js');
 const {allSpeciesSkills,allLearnedSkills,learnedSkills,skillById,maxMp,recordSkillUse}=await import('./src/battle/SkillSystem.js');
 const {createMonster,calculatedStats}=await import('./src/models/Monster.js');
 const ids=${JSON.stringify(FRONTIER_ALLY_IDS638)};
 const gm=process.env.FRONTIER_CONTEXT==='gm';
 assert.equal(Object.isFrozen(SPECIES),true);
 for(const id of ids){
  assert.equal(Object.keys(SPECIES).includes(id),false);
  assert.equal(Boolean(SPECIES[id]),gm);
  if(!gm){assert.deepEqual(allSpeciesSkills(id),[]);continue;}
  const m=createMonster(id,{level:100});
  const initial=calculatedStats(m);assert.ok(initial.hp>1&&initial.atk>1&&maxMp(m)>0);
  const trained=createMonster(id,{level:101});assert.ok(calculatedStats(trained).hp>=initial.hp);
  const skills=allLearnedSkills(m);assert.ok(skills.length>=1);assert.ok(learnedSkills(m).length>=1);
  for(const s of skills){assert.equal(skillById(s.id).name,s.name);assert.equal(recordSkillUse(m,s.id).uses,1);}
 }
 if(gm){
  const pursuit=allSpeciesSkills(ids[1])[0];assert.deepEqual(pursuit.bonusVsStatus,{id:'poison',multiplier:1.35});
  assert.equal(allSpeciesSkills(ids[2])[0].status.chance,.75);
  assert.equal(allSpeciesSkills(ids[0])[0].effects[0].value,.18);
 }else assert.equal(skillById('frontier638-pursuit'),null);
 console.log(JSON.stringify(Object.values(SPECIES).map(s=>[s,allSpeciesSkills(s.id)])));
 `;
 const run=context=>execFileSync(process.execPath,['--input-type=module','-e',script],{encoding:'utf8',env:{...process.env,FRONTIER_CONTEXT:context},maxBuffer:16*1024*1024});
 const normal=run('normal');assert.equal(run('gm'),normal);assert.equal(run('locked'),normal);
});
test('ordinary UI, chapter I and II, server, save and catalogs are unchanged apart from exact gated deltas',()=>{
 const read=p=>undoFrontier639(p,undoFrontier640(p,undoFrontier641(p,undoFrontier642(p,undoFrontier643(p,fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'))))));
 const old=p=>execFileSync('git',['show','319448fce31c7d0c4d952c6e0b6209e0b690e599:'+p],{encoding:'utf8',maxBuffer:4*1024*1024});
 for(const p of ['src/main.js','src/data/species.js','src/battle/SkillSystem.js','src/core/config.js','src/core/NoticeSystem.js','src/chapterThree/ChapterThreeGate632.js'])assert.equal(undoFrontier638(p,read(p)),old(p),p);
 for(const p of ['src/ui/screens/HomeScreen.js','src/ui/screens/ExploreScreen.js','src/ui/screens/FormationScreen.js','src/ui/screens/BattleScreen.js','src/models/Monster.js','src/chapterTwo/ChapterTwoField.js','src/chapterTwo/ChapterTwoMap.js','src/chapterTwo/ChapterTwoScreen.js','src/chapterTwo/ChapterTwoSystem.js','src/data/monsterCatalog.js','src/services/SaveService.js','src/practice/PracticeFrame450.js','src/practice/PracticeBoot483.js','src/chapterThree/ChapterThreeGm633.js','online-server/server.js','online-server/src/ChapterThreeGm633.js'])assert.equal(read(p),old(p),p);
 assert.deepEqual(JSON.parse(read('world-raid-offline638-assets.json')),[...JSON.parse(read('world-raid-offline637-assets.json')),'./src/chapterThree/FrontierAllies638.js']);
 assert.ok(!JSON.parse(read('world-raid-offline638-assets.json')).some(p=>p.includes('/chapter-three/monster-')));
 assert.match(read('src/core/config.js'),/SAVE_SCHEMA_VERSION=84/);
});
