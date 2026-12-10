import test from 'node:test';
import assert from 'node:assert/strict';
import {AQUEDUCT_ENEMIES646,AQUEDUCT_ENCOUNTERS646,aqueductEncounter646,prepareAqueductOpponent646} from '../src/chapterThree/AqueductEnemies646.js';
import {enterAqueduct643,moveAqueduct643,createAqueductRun643} from '../src/chapterThree/Aqueduct643.js';
import {FRONTIER_STORY641,advanceFrontierStory641} from '../src/chapterThree/FrontierStory641.js';
import {touchFrontierSigil642,settleFrontierBoss642,prepareFrontierBoss642} from '../src/chapterThree/FrontierBoss642.js';
import {createChapterThreePreviewRun634} from '../src/chapterThree/ChapterThreePreview634.js';
import {duelReady450,makeDuelEnemy450} from '../src/practice/PracticeSnapshot450.js';
import {registerDuelSkills450,duelActionInfo450,chooseDuelAction450} from '../src/practice/PracticeAI450.js';
const statsFor=()=>({hp:1000,atk:100,matk:100,def:80,mdef:80,spd:100}),mpFor=()=>100;
function fixture(){
 const m={id:'old',speciesId:'slime',level:40,currentHp:100,currentMp:20};
 const original={chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},party:[m.id],monsters:[m],player:{gold:123},inventory:{potions:3},equipment:[]};
 const state=structuredClone(original),frontier=createChapterThreePreviewRun634({seed:634,now:1});
 frontier.room=5;frontier.position={...frontier.layout.sections[5].center};frontier.visited=[0,1,2,3,4,5];frontier.defeated=['preview-guard634'];frontier.chest=true;frontier.completed=true;
 return {state,original,boot:{preview634:true,state:original},frontier};
}
function clear(f){
 const {state,frontier,boot}=f;
 for(const scene of FRONTIER_STORY641)for(let i=0;i<scene.dialogue.length;i++)assert.equal(advanceFrontierStory641(state,frontier,scene.id,i,{boot}).ok,true);
 for(const id of ['stone','venom','light'])assert.equal(touchFrontierSigil642(state,frontier,id,{boot}).correct,true);
 assert.ok(prepareFrontierBoss642(state,frontier,{boot,statsFor,mpFor}));
 const battle={specialBattleType:'practice450',resultSettled:true,party:state.monsters,enemies:[{frontierBoss642:true,hp:0}]};
 assert.equal(settleFrontierBoss642(state,frontier,battle,'勝利',{boot}).ok,true);
 return enterAqueduct643(state,frontier,{boot});
}
const move=(f,run,direction)=>assert.ok(moveAqueduct643(f.state,f.frontier,run,direction,{boot:f.boot}));
const prepare=(f,run,extra={})=>prepareAqueductOpponent646(f.state,f.frontier,run,{boot:f.boot,statsFor,mpFor,...extra});
test('draft species are distinct, deeply frozen and each encounter contains a different pair',()=>{
 assert.equal(AQUEDUCT_ENEMIES646.length,3);assert.equal(new Set(AQUEDUCT_ENEMIES646.map(x=>x.element)).size,3);
 assert.equal(new Set(AQUEDUCT_ENEMIES646.flatMap(x=>x.skills.map(s=>s.id))).size,6);
 for(const e of AQUEDUCT_ENEMIES646){assert.ok(Object.isFrozen(e.skills));assert.ok(e.skills.every(s=>Object.isFrozen(s)));assert.ok(e.hp>0&&e.hp<.5);}
 assert.deepEqual(AQUEDUCT_ENCOUNTERS646.map(e=>e.room),[2,3,4]);assert.equal(new Set(AQUEDUCT_ENCOUNTERS646.map(e=>e.members.join(','))).size,3);
 assert.equal(AQUEDUCT_ENEMIES646.find(e=>e.id==='sefil').skills[1].status.id,'poison');
 assert.equal(AQUEDUCT_ENEMIES646.find(e=>e.id==='chrono').skills[0].effects[0].kind,'spdUp');
});
test('before boss clear, production state, fabricated run and noncombat rooms cannot prepare a battle',()=>{
 const f=fixture(),fake=createAqueductRun643();fake.room=2;assert.equal(prepare(f,fake),null);
 const run=clear(f);assert.ok(run);assert.equal(prepare(f,run),null);move(f,run,'north');assert.equal(prepare(f,run),null);move(f,run,'west');
 assert.equal(aqueductEncounter646(f.state,f.frontier,{...run},{boot:f.boot}),null);
 assert.equal(aqueductEncounter646(f.original,f.frontier,run,{boot:f.boot}),null);
 assert.equal(prepare(f,run,{boot:undefined}),null);assert.equal(prepare(f,run,{statsFor:undefined}),null);
 assert.ok(prepare(f,run));f.state.monsters[0].currentHp=0;assert.equal(prepare(f,run),null);
});
test('all three encounters produce bounded snapshots accepted by the native practice engine',()=>{
 const f=fixture(),run=clear(f);move(f,run,'north');move(f,run,'west');
 for(const [room,steps] of [[2,[]],[3,['east','east']],[4,['north','west']]]){
  for(const direction of steps)move(f,run,direction);assert.equal(run.room,room);
  const before=structuredClone(f.state),runBefore=structuredClone(run),parentBefore=structuredClone(f.original);
  const result=prepare(f,run);assert.ok(result);assert.deepEqual(result.party.map(e=>e.aqueductId646),AQUEDUCT_ENCOUNTERS646.find(e=>e.room===room).members);
  assert.equal(duelReady450(result.party),true);
  for(const [i,m] of result.party.entries()){
   const e=makeDuelEnemy450(m,i,{species:{emoji:'',role:m.role,race:m.race},circle:null});
   assert.ok(e.uncapturable&&e.noItemDrops);assert.ok(e.hp>0&&e.maxMp>=44);registerDuelSkills450(e);
   for(const s of m.duel.skills)assert.equal(duelActionInfo450('practice450:'+e.id+':'+s.id).name,s.name);
   assert.ok(chooseDuelAction450(e,{allies:[e],opponents:[{currentHp:100}],battle:{turn:1}}).startsWith('practice450:'));
  }
  result.party[0].duel.skills[0].power=999;assert.notEqual(prepare(f,run).party[0].duel.skills[0].power,999);
  assert.deepEqual(f.state,before);assert.deepEqual(run,runBefore);assert.deepEqual(f.original,parentBefore);
 }
 move(f,run,'east');assert.equal(run.room,5);assert.equal(prepare(f,run),null);
});
test('extreme or missing stat inputs remain finite and within native snapshot bounds',()=>{
 const f=fixture(),run=clear(f);move(f,run,'north');move(f,run,'west');
 for(const value of [NaN,Infinity,-100,1e30]){
  const result=prepare(f,run,{statsFor:()=>Object.fromEntries(['hp','atk','matk','def','mdef','spd'].map(k=>[k,value])),mpFor:()=>value});
  assert.equal(duelReady450(result.party),true);
  for(const m of result.party)assert.ok(Object.values(m.duel.stats).every(x=>Number.isFinite(x)&&x>=0&&x<=1e12));
 }
});
