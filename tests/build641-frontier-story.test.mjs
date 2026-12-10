import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {FRONTIER_STORY641,frontierStoryEntries641,frontierStoryComplete641,frontierStoryScene641,advanceFrontierStory641} from '../src/chapterThree/FrontierStory641.js';
import {CAMPAIGN_STORY_CHARACTERS} from '../src/core/CampaignStorySystem.js';
import {MOTHER_STORIES422} from '../src/primordial/Story422.js';
import {undoFrontier641} from './helpers/build641-expected-delta.mjs';
import {undoFrontier642} from './helpers/build642-expected-delta.mjs';
import {undoFrontier643} from './helpers/build643-expected-delta.mjs';
const fixture=()=>{
 const original={chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},party:['old'],monsters:[{id:'old'}],player:{gold:123}};
 return {state:structuredClone(original),original,boot:{preview634:true,state:original},run:{room:0,visited:[0],defeated:[],chest:false,completed:false}};
};
const flags=(state,run,boot)=>frontierStoryEntries641(state,run,{boot}).map(e=>[e.available,e.complete,e.index]);
const readAll=(state,run,boot,id)=>{const scene=FRONTIER_STORY641.find(s=>s.id===id);for(let i=0;i<scene.dialogue.length;i++){const res=advanceFrontierStory641(state,run,id,i,{boot});assert.equal(res.ok,true);assert.equal(res.complete,i===scene.dialogue.length-1);}};
test('only the isolated GM realm after the true ending can see or advance story records',()=>{
 const {state,original,boot,run}=fixture();
 for(const invalid of [undefined,{state:original},{preview634:true,state:{...original,primordial422:{cleared:true,endingRead:false}}}]){
  assert.deepEqual(frontierStoryEntries641(state,run,{boot:invalid}),[]);
  assert.equal(advanceFrontierStory641(state,run,'dawn',0,{boot:invalid}).ok,false);
 }
 assert.deepEqual(frontierStoryEntries641(original,run,{boot}),[]);
 assert.deepEqual(flags(state,run,boot),[[true,false,0],[false,false,0],[false,false,0]]);
 assert.equal(frontierStoryComplete641(state,run,{boot}),false);
});
test('read order and exploration conditions are enforced, interruption resumes, replay and new run do not change progression',()=>{
 const {state,original,boot,run}=fixture(),before=structuredClone(state),originalBefore=structuredClone(original);
 assert.equal(advanceFrontierStory641(state,run,'watch',0,{boot}).ok,false);
 assert.equal(advanceFrontierStory641(state,run,'dawn',1,{boot}).ok,false);
 assert.deepEqual(advanceFrontierStory641(state,run,'dawn',0,{boot}),{ok:true,complete:false,index:1});
 assert.equal(advanceFrontierStory641(state,run,'dawn',0,{boot}).ok,false);
 assert.equal(frontierStoryEntries641(state,run,{boot})[0].index,1);
 for(let i=1;i<6;i++)assert.equal(advanceFrontierStory641(state,run,'dawn',i,{boot}).ok,true);
 assert.equal(advanceFrontierStory641(state,run,'dawn',0,{boot}).ok,false);
 run.visited=[0,1,2,3];assert.equal(frontierStoryEntries641(state,run,{boot})[1].available,false);
 run.visited.push(4);assert.equal(frontierStoryEntries641(state,run,{boot})[1].available,true);
 readAll(state,run,boot,'watch');
 run.visited.push(5);run.defeated.push('preview-guard634');run.room=5;run.completed=true;
 assert.equal(frontierStoryEntries641(state,run,{boot})[2].available,false);
 run.chest=true;assert.equal(frontierStoryEntries641(state,run,{boot})[2].available,true);readAll(state,run,boot,'gate');
 assert.equal(frontierStoryComplete641(state,run,{boot}),true);
 assert.deepEqual(state,before);assert.deepEqual(original,originalBefore);assert.equal(Object.keys(run).some(k=>k.includes('641')),false);
 assert.equal(frontierStoryComplete641(state,{...run},{boot}),false);
});
test('three original story backgrounds and dialogue inherit actual prior ending, using existing named cast',()=>{
 assert.ok(MOTHER_STORIES422.ending.some(line=>line.text.includes('こちらにも、朝が届いた')));
 assert.equal(FRONTIER_STORY641.length,3);assert.equal(FRONTIER_STORY641.reduce((n,s)=>n+s.dialogue.length,0),18);
 for(const definition of FRONTIER_STORY641){
  const scene=frontierStoryScene641(definition.id,CAMPAIGN_STORY_CHARACTERS);
  assert.equal(scene.routeHidden,true);assert.equal(scene.dialogue.length,6);
  assert.ok(scene.dialogue.every(l=>scene.characters.some(c=>c.id===l.speakerId)));
  const art=fs.readFileSync(new URL('../'+scene.backgroundAsset.split('?')[0],import.meta.url),'utf8');
  assert.match(art,/viewBox="0 0 320 180"/);assert.match(art,/shape-rendering="crispEdges"/);
 }
 assert.equal(frontierStoryScene641('unknown',CAMPAIGN_STORY_CHARACTERS),null);
 assert.match(FRONTIER_STORY641[0].dialogue[0].text,/こちらにも、朝が届いた/);
});
test('previous chapter dialogue, game layout, ordinary catalog, save and server source unchanged outside exact GM integration',()=>{
 const read=p=>undoFrontier642(p,undoFrontier643(p,fs.readFileSync(new URL('../'+p,import.meta.url),'utf8')));
 const old=p=>execFileSync('git',['show','71ceb2bcb4957239b67b43b58c2009b39ecf4d53:'+p],{encoding:'utf8',maxBuffer:4*1024*1024});
 for(const p of ['src/main.js','src/core/config.js','src/core/NoticeSystem.js','src/chapterThree/ChapterThreeGate632.js'])assert.equal(undoFrontier641(p,read(p)),old(p),p);
 for(const p of ['src/primordial/Story422.js','src/core/CampaignStorySystem.js','src/core/ChapterTwoArchive401.js','src/chapterTwo/ChapterTwoField.js','src/chapterTwo/ChapterTwoScreen.js','src/chapterThree/ChapterThreePreview634.js','src/chapterThree/FrontierTraining639.js','src/chapterThree/FrontierEquipment640.js','src/data/species.js','src/data/equipment.js','src/battle/SkillSystem.js','src/ui/screens/BattleScreen.js','src/ui/screens/ExploreScreen.js','src/services/SaveService.js','online-server/server.js','online-server/src/ChapterThreeGm633.js'])assert.equal(read(p),old(p),p);
 const assets=JSON.parse(read('world-raid-offline641-assets.json'));assert.deepEqual(assets,[...JSON.parse(read('world-raid-offline640-assets.json')),'./src/chapterThree/FrontierStory641.js']);assert.ok(!assets.some(p=>p.includes('/chapter-three/story-')));
 assert.match(read('src/core/config.js'),/SAVE_SCHEMA_VERSION=84/);
});
