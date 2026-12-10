import {undoAqueduct648} from './helpers/build648-expected-delta.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {undoAqueduct646} from './helpers/build646-expected-delta.mjs';
import {aqueductCombatProfile646,aqueductProgress646,beginAqueductCombat646,cancelAqueductCombat646,settleAqueductCombat646,activateAqueductCombatRecord646} from '../src/chapterThree/AqueductCombat646.js';
import {monsterSpriteUrl,monsterVisual} from '../src/ui/MonsterVisual.js';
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

test('three original transparent SVG sprites are distinct and use native field and battle visual URLs',()=>{
 const files=new Set();
 for(const m of AQUEDUCT_ENEMIES646){
  const file=m.customVisualAsset.split('?')[0];files.add(file);
  const svg=fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
  assert.match(svg,/viewBox="0 0 128 128" width="128" height="128"/);
  assert.match(svg,/shape-rendering="crispEdges"/);
  assert.ok(svg.includes(m.name));assert.ok((svg.match(/<path /g)??[]).length>=9);
  assert.doesNotMatch(svg,/<(?:image|script|foreignObject|rect)\b|https?:\/\/(?!www\.w3\.org\/2000\/svg)/i);
 }
 assert.equal(files.size,3);
 const f=fixture(),run=clear(f);move(f,run,'north');move(f,run,'west');
 for(const m of prepare(f,run).party){
  const e=makeDuelEnemy450(m,0,{species:{emoji:'',role:m.role,race:m.race},circle:null});
  assert.equal(monsterSpriteUrl(e),m.customVisualAsset);
  assert.ok(monsterVisual(e).includes(m.customVisualAsset));
 }
});
test('combat profile positions three walkable guards apart from all other objects; hides records until victory',()=>{
 const f=fixture(),run=clear(f),options={boot:f.boot},profile=aqueductCombatProfile646(f.state,f.frontier,run,options);
 assert.equal(aqueductCombatProfile646(f.original,f.frontier,run,options),null);
 assert.equal(aqueductCombatProfile646(f.state,f.frontier,{...run},options),null);
 const w=profile.world(run);
 assert.equal(w.bosses.length,3);assert.equal(w.campaignKeys.length,0);
 assert.equal(new Set(w.bosses.map(p=>p.x+','+p.y)).size,3);
 for(const guard of w.bosses){
  assert.ok(guard.active);assert.equal(w.tiles[guard.y][guard.x],0);
  assert.equal(w.sectionByCell[guard.x+','+guard.y],guard.sectionId);
  assert.ok(!run.objects.records.some(p=>p.x===guard.x&&p.y===guard.y));
  assert.ok(!w.sectionPortals.some(p=>p.x===guard.x&&p.y===guard.y||p.arrivalX===guard.x&&p.arrivalY===guard.y));
  assert.match(monsterSpriteUrl(guard.chapterEnemy),/monster-.*-646\.svg/);
 }
 assert.equal(profile.objective(run).targetRoom,2);assert.match(profile.objective(run).title,/守備隊/);
 assert.equal(profile.progress(run),Math.round(100/13));
});
test('retreat, defeat, invalid win, replay and cross-room tickets cannot unlock records or grant main-save rewards',()=>{
 const f=fixture(),run=clear(f),opts={boot:f.boot,statsFor,mpFor},stateBefore=structuredClone(f.state),parentBefore=structuredClone(f.original);
 move(f,run,'north');move(f,run,'west');
 const encounter='water-watch646',record='aqueduct-water643';
 const begin=()=>beginAqueductCombat646(f.state,f.frontier,run,encounter,opts);
 const finish=(ticket,battle,result)=>settleAqueductCombat646(f.state,f.frontier,run,ticket,battle,result,opts);
 assert.equal(activateAqueductCombatRecord646(f.state,f.frontier,run,record,opts).ok,false);
 assert.equal(beginAqueductCombat646(f.state,f.frontier,run,'clock-watch646',opts),null);
 const first=begin();assert.ok(first);assert.equal(begin(),null);
 const battle=op=>({specialBattleType:'practice450',resultSettled:true,party:f.state.monsters,enemies:op.party.map(m=>({...m,aqueductEncounter646:op.aqueductEncounter646,hp:1}))});
 const b=battle(first.opponent);assert.equal(finish(first.ticket,b,'勝利').ok,false);
 assert.equal(finish({...first.ticket},b,'撤退').ok,false);
 assert.equal(finish(first.ticket,{...b,enemies:[b.enemies[0],b.enemies[0]]},'撤退').ok,false);
 assert.equal(finish(first.ticket,b,'撤退').won,false);
 assert.equal(aqueductProgress646(f.state,f.frontier,run,opts).count,0);
 const second=begin();assert.equal(finish(second.ticket,battle(second.opponent),'敗北').won,false);
 assert.equal(activateAqueductCombatRecord646(f.state,f.frontier,run,record,opts).ok,false);
 const third=begin();const win=battle(third.opponent);win.enemies.forEach(e=>e.hp=0);
 assert.equal(finish(third.ticket,win,'勝利').won,true);assert.equal(finish(third.ticket,win,'勝利').ok,false);assert.equal(begin(),null);
 assert.equal(aqueductCombatProfile646(f.state,f.frontier,run,opts).world(run).bosses.find(x=>x.id===encounter).active,false);
 assert.equal(activateAqueductCombatRecord646(f.state,f.frontier,run,record,opts).ok,true);
 assert.equal(activateAqueductCombatRecord646(f.state,f.frontier,run,record,opts).ok,false);
 assert.deepEqual(f.state,stateBefore);assert.deepEqual(f.original,parentBefore);
});
test('all three wins are needed for a complete survey, and field re-entry preserves ledger and progress',()=>{
 const f=fixture(),run=clear(f),opts={boot:f.boot,statsFor,mpFor};
 move(f,run,'north');move(f,run,'west');
 for(const [room,steps,record] of [[2,[],'aqueduct-water643'],[3,['east','east'],'aqueduct-crossing643'],[4,['north','west'],'aqueduct-time643']]){
  for(const d of steps)move(f,run,d);
  const encounter=AQUEDUCT_ENCOUNTERS646.find(e=>e.room===room),start=beginAqueductCombat646(f.state,f.frontier,run,encounter.id,opts);
  assert.ok(start);const battle={specialBattleType:'practice450',resultSettled:true,party:f.state.monsters,enemies:start.opponent.party.map(m=>({...m,aqueductEncounter646:encounter.id,hp:0}))};
  assert.equal(settleAqueductCombat646(f.state,f.frontier,run,start.ticket,battle,'勝利',opts).won,true);
  assert.equal(activateAqueductCombatRecord646(f.state,f.frontier,run,record,opts).ok,true);
 }
 move(f,run,'east');assert.equal(run.room,5);
 assert.equal(activateAqueductCombatRecord646(f.state,f.frontier,run,'aqueduct-control643',opts).complete,true);
 assert.equal(aqueductCombatProfile646(f.state,f.frontier,run,opts).progress(run),100);
 assert.equal(enterAqueduct643(f.state,f.frontier,opts),run);assert.equal(aqueductProgress646(f.state,f.frontier,run,opts).count,3);
 assert.equal(beginAqueductCombat646(f.state,f.frontier,run,'clock-watch646',opts),null);
});

test('draw and failed launch release only the exact ticket and never unlock a record',()=>{
 const f=fixture(),run=clear(f),opts={boot:f.boot,statsFor,mpFor};move(f,run,'north');move(f,run,'west');
 const start=()=>beginAqueductCombat646(f.state,f.frontier,run,'water-watch646',opts);
 const first=start();assert.ok(first);assert.equal(cancelAqueductCombat646(f.state,f.frontier,run,{...first.ticket},opts),false);
 assert.equal(cancelAqueductCombat646(f.state,f.frontier,run,first.ticket,opts),true);
 const second=start(),battle={specialBattleType:'practice450',resultSettled:true,party:f.state.monsters,enemies:second.opponent.party.map(m=>({...m,aqueductEncounter646:'water-watch646',hp:1}))};
 assert.equal(settleAqueductCombat646(f.state,f.frontier,run,second.ticket,battle,'引き分け',opts).won,false);
 assert.equal(aqueductProgress646(f.state,f.frontier,run,opts).count,0);assert.ok(start());
});
test('only exact GM integrations are changed compared with production Build645; version and cache stay consistent',()=>{
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),old=p=>execFileSync('git',['show','954d292243a6fbb2d3f828c2eec764555c41bbd2:'+p],{encoding:'utf8',maxBuffer:4*1024*1024});
 for(const p of ['src/main.js','src/core/config.js','src/core/NoticeSystem.js','src/chapterThree/ChapterThreeGate632.js'])assert.equal(undoAqueduct646(p,read(p)),old(p),p);
 for(const p of ['src/chapterTwo/ChapterTwoField.js','src/chapterTwo/ChapterTwoScreen.js','src/battle/BattleRules.js','src/battle/SkillSystem.js','src/ui/screens/BattleScreen.js','src/ui/screens/ExploreScreen.js','src/data/species.js','src/data/equipment.js','src/services/SaveService.js','online-server/server.js','online-server/src/ChapterThreeGm633.js','src/core/SerialCodeSystem.js','src/chapterThree/Aqueduct643.js','src/chapterThree/FrontierBoss642.js'])assert.equal(undoAqueduct648(p,read(p)),old(p),p);
 assert.match(read('src/core/config.js'),/APP_VERSION="3\.1\.326"/);
 assert.match(read('index.html'),/const ASSET_BUILD = "build647"/);
 const current=JSON.parse(read('world-raid-offline646-assets.json')),previous=JSON.parse(read('world-raid-offline645-assets.json'));
 assert.deepEqual(current,[...previous,'./src/chapterThree/AqueductEnemies646.js','./src/chapterThree/AqueductCombat646.js']);
 assert.match(read('world-raid-offline646-sw.js'),/offline-build646/);
 assert.match(read('src/worldRaid/WorldRaidOfflineCache430.js'),/OFFLINE_BUILD622=647/);
});
