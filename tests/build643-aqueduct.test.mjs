import {undoAqueduct648} from './helpers/build648-expected-delta.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {AQUEDUCT_AREA643,AQUEDUCT_RECORDS643,AQUEDUCT_PROFILE643,createAqueductRun643,enterAqueduct643,aqueductAllowed643,moveAqueduct643,activateAqueduct643,aqueductTheme643,aqueductWorld643} from '../src/chapterThree/Aqueduct643.js';
import {FRONTIER_STORY641,advanceFrontierStory641} from '../src/chapterThree/FrontierStory641.js';
import {touchFrontierSigil642,settleFrontierBoss642,prepareFrontierBoss642,frontierGateState642} from '../src/chapterThree/FrontierBoss642.js';
import {createChapterThreePreviewRun634} from '../src/chapterThree/ChapterThreePreview634.js';
import {undoAqueduct645} from './helpers/build643-expected-delta.mjs';
const fixture=()=>{
 const m={id:'old',speciesId:'slime',level:40,currentHp:100,currentMp:20};
 const original={chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},party:[m.id],monsters:[m],player:{gold:123},inventory:{potions:3},equipment:[]};
 const state=structuredClone(original),frontier=createChapterThreePreviewRun634({seed:634,now:1});frontier.room=5;frontier.position={...frontier.layout.sections[5].center};frontier.visited=[0,1,2,3,4,5];frontier.defeated=['preview-guard634'];frontier.chest=true;frontier.completed=true;
 return {state,original,boot:{preview634:true,state:original},frontier};
};
function clearBoss(f){const {state,frontier,boot}=f;for(const scene of FRONTIER_STORY641)for(let i=0;i<scene.dialogue.length;i++)assert.equal(advanceFrontierStory641(state,frontier,scene.id,i,{boot}).ok,true);for(const id of ['stone','venom','light'])assert.equal(touchFrontierSigil642(state,frontier,id,{boot}).correct,true);
 const boss=prepareFrontierBoss642(state,frontier,{boot,statsFor:()=>({hp:100,atk:10,matk:10,def:10,mdef:10,spd:10}),mpFor:()=>20});assert.ok(boss);
 const b={specialBattleType:'practice450',resultSettled:true,party:state.monsters,enemies:[{frontierBoss642:true,hp:0}]};assert.equal(settleFrontierBoss642(state,frontier,b,'勝利',{boot}).ok,true);return enterAqueduct643(state,frontier,{boot});
}
const move=(f,run,dir)=>assert.equal(moveAqueduct643(f.state,f.frontier,run,dir,{boot:f.boot}),true);
const activate=(f,run,id)=>activateAqueduct643(f.state,f.frontier,run,id,{boot:f.boot});
test('second region requires actual GM boss-clear record, not the gate puzzle or a copied run',()=>{
 const f=fixture(),{state,frontier,original,boot}=f;assert.equal(enterAqueduct643(state,frontier,{boot}),null);
 const run=clearBoss(f);assert.ok(run);assert.equal(run.room,0);assert.equal(enterAqueduct643(state,frontier,{boot}),run);
 assert.equal(enterAqueduct643(original,frontier,{boot}),null);assert.equal(enterAqueduct643(state,frontier,{}),null);assert.equal(enterAqueduct643(state,{...frontier},{boot}),null);
 assert.equal(aqueductAllowed643(state,frontier,{...run},{boot}),false);
});
test('all six rooms and portal arrivals are valid and each record occupies a distinct reachable floor tile across seeds',()=>{
 for(const seed of [0,1,643,888,999,4294967295]){
  const run=createAqueductRun643({seed,now:1}),w=run.layout;
  assert.equal(w.sections.length,6);
  for(const room of AQUEDUCT_AREA643.rooms)for(const [direction,next] of Object.entries(room.links)){
   const portal=w.sectionPortals.find(p=>p.sectionId==='forest-'+room.id&&p.targetSectionId==='forest-'+next&&p.direction===direction);
   assert.ok(portal,room.name+' '+direction);assert.equal(w.sectionByCell[portal.arrivalX+','+portal.arrivalY],'forest-'+next);
  }
  const points=[...run.objects.records,run.objects.control,run.objects.spring];
  assert.equal(new Set(points.map(p=>p.x+','+p.y)).size,5);
  for(const p of points){assert.equal(w.tiles[p.y][p.x],0);assert.equal(w.sectionByCell[p.x+','+p.y],p.sectionId);assert.ok(!w.sectionPortals.some(q=>q.x===p.x&&q.y===p.y||q.arrivalX===p.x&&q.arrivalY===p.y));}
 }
});
test('record interactions require the correct room and all three before control; return and re-entry preserve position without modifying either save or frontier',()=>{
 const f=fixture(),run=clearBoss(f),before=structuredClone(f.state),original=structuredClone(f.original),frontier=structuredClone(f.frontier);
 assert.equal(AQUEDUCT_PROFILE643.objective(run).targetRoom,2);
 assert.equal(activate(f,run,'aqueduct-water643').ok,false);assert.equal(activate(f,run,'aqueduct-control643').ok,false);
 move(f,run,'north');move(f,run,'west');assert.equal(run.room,2);
 assert.equal(activate(f,run,'aqueduct-water643').count,1);assert.equal(activate(f,run,'aqueduct-water643').ok,false);
 const prior=structuredClone(run.position);assert.equal(enterAqueduct643(f.state,f.frontier,{boot:f.boot}),run);assert.deepEqual(run.position,prior);
 move(f,run,'east');move(f,run,'east');assert.equal(activate(f,run,'aqueduct-crossing643').count,2);
 move(f,run,'north');assert.equal(run.room,5);assert.equal(activate(f,run,'aqueduct-control643').ok,false);
 assert.ok(!aqueductWorld643(run).campaignKeys.some(k=>k.id==='aqueduct-control643'));
 move(f,run,'west');assert.equal(activate(f,run,'aqueduct-time643').count,3);
 assert.equal(AQUEDUCT_PROFILE643.objective(run).targetRoom,5);move(f,run,'east');
 assert.ok(aqueductWorld643(run).campaignKeys.some(k=>k.id==='aqueduct-control643'&&!k.collected));
 assert.equal(activate(f,run,'aqueduct-control643').complete,true);assert.equal(activate(f,run,'aqueduct-control643').ok,false);
 assert.equal(AQUEDUCT_PROFILE643.progress(run),100);assert.equal(AQUEDUCT_PROFILE643.objective(run).targetRoom,null);assert.equal(run.auto377,false);
 assert.equal(aqueductWorld643(run).bosses.length,0);assert.deepEqual(f.state,before);assert.deepEqual(f.original,original);assert.deepEqual(f.frontier,frontier);
});
test('aqueduct has its own four split textures and two terminal assets with no ordinary offline prefetch',()=>{
 const files=new Set();for(let i=0;i<6;i++){
  const t=aqueductTheme643(i);assert.equal(t.atlasSplit,true);assert.equal(t.floorAsset,t.wallAsset);assert.ok(t.id.startsWith('chapter-three-aqueduct-'));
  const p=t.floorAsset.split('?')[0];files.add(p);assert.match(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),/viewBox="0 0 384 192"/);
 }
 assert.equal(files.size,4);
 const run=createAqueductRun643({now:1});for(const p of [run.objects.records[0].asset,run.objects.control.asset])assert.match(fs.readFileSync(new URL('../'+p.split('?')[0],import.meta.url),'utf8'),/viewBox="0 0 64 64"/);
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const assets=JSON.parse(read('world-raid-offline645-assets.json'));assert.deepEqual(assets,[...JSON.parse(read('world-raid-offline644-assets.json')),'./src/chapterThree/Aqueduct643.js']);assert.ok(!assets.some(p=>p.includes('/chapter-three/aqueduct-')));
});
test('ordinary chapter, shared exploration/battle, previous GM map, catalogs and save/server remain byte-identical outside exact new GM integration',()=>{
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),old=p=>execFileSync('git',['show','585948b3d36b09f54d2308b225cae1026778f8cf:'+p],{encoding:'utf8',maxBuffer:4*1024*1024});
 for(const p of ['src/main.js','src/core/config.js','src/core/NoticeSystem.js','src/chapterThree/ChapterThreeGate632.js'])assert.equal(undoAqueduct645(p,read(p)),old(p),p);
 for(const p of ['src/core/DungeonSectionSystem.js','src/chapterTwo/ChapterTwoField.js','src/chapterTwo/ChapterTwoScreen.js','src/chapterThree/ChapterThreePreview634.js','src/chapterThree/FrontierBoss642.js','src/chapterThree/FrontierStory641.js','src/battle/BattleRules.js','src/battle/SkillSystem.js','src/ui/screens/BattleScreen.js','src/ui/screens/ExploreScreen.js','src/data/species.js','src/data/equipment.js','src/services/SaveService.js','online-server/server.js','online-server/src/ChapterThreeGm633.js','src/core/SerialCodeSystem.js','tests/gm-chapter-two-skip.test.mjs'])assert.equal(undoAqueduct648(p,read(p)),old(p),p);
 assert.match(read('src/core/config.js'),/SAVE_SCHEMA_VERSION=84/);
});
