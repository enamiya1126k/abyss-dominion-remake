import {undoAqueduct648} from './helpers/build648-expected-delta.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {undoAqueduct647} from './helpers/build647-expected-delta.mjs';
import {AQUEDUCT_BOSS_NAME647,AQUEDUCT_BOSS_PARTS647,aqueductBossState647,aqueductBossProfile647,aqueductBossCleared647,beginAqueductBoss647,cancelAqueductBoss647,settleAqueductBoss647,aqueductBossSubtitle647} from '../src/chapterThree/AqueductBoss647.js';
import {beginAqueductCombat646,settleAqueductCombat646,activateAqueductCombatRecord646} from '../src/chapterThree/AqueductCombat646.js';
import {AQUEDUCT_ENCOUNTERS646} from '../src/chapterThree/AqueductEnemies646.js';
import {enterAqueduct643,moveAqueduct643,createAqueductRun643} from '../src/chapterThree/Aqueduct643.js';
import {FRONTIER_STORY641,advanceFrontierStory641} from '../src/chapterThree/FrontierStory641.js';
import {touchFrontierSigil642,settleFrontierBoss642,prepareFrontierBoss642} from '../src/chapterThree/FrontierBoss642.js';
import {createChapterThreePreviewRun634} from '../src/chapterThree/ChapterThreePreview634.js';
import {duelReady450,makeDuelEnemy450} from '../src/practice/PracticeSnapshot450.js';
import {registerDuelSkills450,duelActionInfo450,chooseDuelAction450,commitDuelAction450} from '../src/practice/PracticeAI450.js';
import {monsterSpriteUrl} from '../src/ui/MonsterVisual.js';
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

const options=f=>({boot:f.boot,statsFor,mpFor});
function survey(f,run,{activate=true}={}){
 const opts=options(f);move(f,run,'north');move(f,run,'west');
 for(const [room,steps,record] of [[2,[],'aqueduct-water643'],[3,['east','east'],'aqueduct-crossing643'],[4,['north','west'],'aqueduct-time643']]){
  for(const d of steps)move(f,run,d);
  const encounter=AQUEDUCT_ENCOUNTERS646.find(e=>e.room===room),start=beginAqueductCombat646(f.state,f.frontier,run,encounter.id,opts);assert.ok(start);
  const battle={specialBattleType:'practice450',resultSettled:true,party:f.state.monsters,enemies:start.opponent.party.map(m=>({...m,aqueductEncounter646:encounter.id,hp:0}))};
  assert.equal(settleAqueductCombat646(f.state,f.frontier,run,start.ticket,battle,'勝利',opts).won,true);
  assert.equal(activateAqueductCombatRecord646(f.state,f.frontier,run,record,opts).ok,true);
 }
 move(f,run,'east');if(activate)assert.equal(activateAqueductCombatRecord646(f.state,f.frontier,run,'aqueduct-control643',opts).complete,true);
}
const begin=(f,run,extra={})=>beginAqueductBoss647(f.state,f.frontier,run,{...options(f),...extra});
const status=(f,run)=>aqueductBossState647(f.state,f.frontier,run,options(f));
const settle=(f,run,ticket,b,result)=>settleAqueductBoss647(f.state,f.frontier,run,ticket,b,result,options(f));
const result=(f,start,hp=0)=>({specialBattleType:'practice450',resultSettled:true,party:f.state.monsters,enemies:start.opponent.party.map(m=>({aqueductBossPart647:m.aqueductBossPart647,hp})),aqueductBossTicket647:start.ticket});
test('control panel, actual guard victories, all records and registered isolated run are mandatory',()=>{
 const f=fixture();const fake=createAqueductRun643();fake.room=5;fake.completed=true;assert.equal(begin(f,fake),null);
 const run=clear(f);assert.equal(begin(f,run),null);
 survey(f,run,{activate:false});assert.equal(status(f,run).status,'locked');assert.equal(begin(f,run),null);
 assert.equal(activateAqueductCombatRecord646(f.state,f.frontier,run,'aqueduct-control643',options(f)).complete,true);
 assert.equal(status(f,run).status,'ready');assert.equal(begin(f,{...run}),null);
 assert.equal(beginAqueductBoss647(f.original,f.frontier,run,options(f)),null);
 assert.equal(begin(f,run,{boot:undefined}),null);
 move(f,run,'west');assert.equal(begin(f,run),null);move(f,run,'east');assert.equal(status(f,run).status,'ready');
});
test('unique assets and bounded snapshot use native three-unit battle and support actions',()=>{
 const f=fixture(),run=clear(f);survey(f,run);
 const start=begin(f,run);assert.ok(start);assert.equal(start.opponent.displayName,AQUEDUCT_BOSS_NAME647);
 assert.equal(duelReady450(start.opponent.party),true);assert.equal(start.opponent.party.length,3);
 const enemies=start.opponent.party.map((m,i)=>{const e=makeDuelEnemy450(m,i,{species:{emoji:'',role:m.role,race:m.race},circle:null});assert.ok(e.uncapturable&&e.noItemDrops);registerDuelSkills450(e);
  assert.equal(monsterSpriteUrl(e),m.customVisualAsset);const svg=fs.readFileSync(new URL('../'+m.customVisualAsset.split('?')[0],import.meta.url),'utf8');
  assert.match(svg,/viewBox="0 0 128 128" width="128" height="128"/);assert.ok(svg.includes(m.name));return e;});
 assert.equal(new Set(AQUEDUCT_BOSS_PARTS647.map(p=>p.customVisualAsset)).size,3);
 const [boss,heal,fast]=enemies;const context={allies:enemies,opponents:[{currentHp:100}],battle:{turn:1}};
 assert.equal(duelActionInfo450(chooseDuelAction450(fast,context)).name,'刻時の加速');
 const atk=chooseDuelAction450(heal,context);assert.equal(duelActionInfo450(atk).name,'水晶の閃光');
 boss.hp=Math.floor(boss.maxHp*.60);const healAction=chooseDuelAction450(heal,context);
 assert.equal(duelActionInfo450(healAction).name,'水位の復元');assert.equal(duelActionInfo450(healAction).heal,.14);
 commitDuelAction450(heal,healAction,1);assert.notEqual(chooseDuelAction450(heal,context),healAction);
});
test('retry, cancellation, draw and invalid results never grant boss clear; a valid victory is one-shot',()=>{
 const f=fixture(),run=clear(f);survey(f,run);const before=structuredClone(f.state),parent=structuredClone(f.original);
 const a=begin(f,run);assert.equal(status(f,run).status,'fighting');assert.equal(begin(f,run),null);
 const b=result(f,a,1);assert.equal(settle(f,run,{...a.ticket},b,'撤退').ok,false);
 assert.equal(settle(f,run,a.ticket,b,'勝利').ok,false);
 assert.equal(settle(f,run,a.ticket,{...b,enemies:[b.enemies[0],b.enemies[0],b.enemies[2]]},'撤退').ok,false);
 assert.equal(settle(f,run,a.ticket,b,'撤退').won,false);
 for(const outcome of ['敗北','引き分け']){const attempt=begin(f,run);assert.ok(attempt);assert.equal(settle(f,run,attempt.ticket,result(f,attempt,1),outcome).won,false);}
 const canceled=begin(f,run);assert.equal(cancelAqueductBoss647(f.state,f.frontier,run,{...canceled.ticket},options(f)),false);assert.equal(cancelAqueductBoss647(f.state,f.frontier,run,canceled.ticket,options(f)),true);
 const win=begin(f,run),winBattle=result(f,win);assert.equal(settle(f,run,win.ticket,winBattle,'勝利').won,true);
 assert.equal(status(f,run).status,'cleared');assert.equal(settle(f,run,win.ticket,winBattle,'勝利').ok,false);assert.equal(begin(f,run),null);
 assert.equal(enterAqueduct643(f.state,f.frontier,options(f)),run);assert.equal(status(f,run).status,'cleared');
 assert.deepEqual(f.state,before);assert.deepEqual(f.original,parent);
});
test('boss strip reports living cores independently and is absent from ordinary fights',()=>{
 const f=fixture(),run=clear(f);survey(f,run);const a=begin(f,run),b=result(f,a,100);
 assert.match(aqueductBossSubtitle647(f.boot,b),/復元核 稼働.*加速核 稼働/);
 b.enemies[1].hp=0;assert.match(aqueductBossSubtitle647(f.boot,b),/復元核 停止.*加速核 稼働/);
 b.enemies[2].hp=0;assert.match(aqueductBossSubtitle647(f.boot,b),/復元核 停止.*加速核 停止/);
 assert.equal(aqueductBossSubtitle647(undefined,b),null);assert.equal(aqueductBossSubtitle647(f.boot,{...b,aqueductBossTicket647:null}),null);
});
test('invalid party and extreme inputs do not produce unsafe snapshots',()=>{
 const f=fixture(),run=clear(f);survey(f,run);f.state.monsters[0].currentHp=0;assert.equal(begin(f,run),null);f.state.monsters[0].currentHp=1;
 for(const value of [NaN,Infinity,-10,1e30]){
  const a=begin(f,run,{statsFor:()=>Object.fromEntries(['hp','atk','matk','def','mdef','spd'].map(k=>[k,value])),mpFor:()=>value});assert.ok(duelReady450(a.opponent.party));
  assert.ok(a.opponent.party.every(m=>Object.values(m.duel.stats).every(n=>Number.isFinite(n)&&n>=0&&n<=1e12)));
  assert.equal(cancelAqueductBoss647(f.state,f.frontier,run,a.ticket,options(f)),true);
 }
});

test('boss field profile unlocks the walkable boss only after control activation and reaches 100 percent only on victory',()=>{
 const f=fixture(),run=clear(f),opts=options(f),profile=()=>aqueductBossProfile647(f.state,f.frontier,run,opts);
 assert.equal(aqueductBossProfile647(f.original,f.frontier,run,opts),null);
 assert.ok(!profile().world(run).bosses.some(b=>b.id==='aqueduct-boss647'));
 survey(f,run,{activate:false});assert.ok(!profile().world(run).bosses.some(b=>b.id==='aqueduct-boss647'));
 assert.equal(activateAqueductCombatRecord646(f.state,f.frontier,run,'aqueduct-control643',opts).complete,true);
 const world=profile().world(run),boss=world.bosses.find(b=>b.id==='aqueduct-boss647');
 assert.ok(boss.active);assert.equal(world.tiles[boss.y][boss.x],0);assert.equal(world.sectionByCell[boss.x+','+boss.y],'forest-5');
 assert.ok(!world.sectionPortals.some(p=>p.x===boss.x&&p.y===boss.y||p.arrivalX===boss.x&&p.arrivalY===boss.y));
 assert.notDeepEqual({x:boss.x,y:boss.y},{x:run.objects.control.x,y:run.objects.control.y});
 assert.equal(profile().objective(run).targetRoom,5);assert.equal(profile().progress(run),Math.round(13/14*100));
 const first=begin(f,run);assert.equal(settle(f,run,first.ticket,{...result(f,first),aqueductBossTicket647:null},'勝利').ok,false);
 assert.equal(settle(f,run,first.ticket,result(f,first),'勝利').won,true);
 assert.equal(aqueductBossCleared647(f.state,f.frontier,run,opts),true);assert.equal(profile().progress(run),100);
 assert.equal(profile().world(run).bosses.find(b=>b.id==='aqueduct-boss647').active,false);
 assert.match(profile().objective(run).title,/制覇/);
 move(f,run,'west');assert.equal(aqueductBossCleared647(f.state,f.frontier,run,opts),true);
});
test('only exact GM integration changes production Build646; version and cache consistent',()=>{
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),old=p=>execFileSync('git',['show','354d3001b28db93806b5b56390ebcc3deea057e8:'+p],{encoding:'utf8',maxBuffer:4*1024*1024});
 for(const p of ['src/main.js','src/core/config.js','src/core/NoticeSystem.js','src/chapterThree/ChapterThreeGate632.js'])assert.equal(undoAqueduct647(p,read(p)),old(p),p);
 for(const p of ['src/chapterTwo/ChapterTwoField.js','src/chapterTwo/ChapterTwoScreen.js','src/battle/BattleRules.js','src/battle/SkillSystem.js','src/ui/screens/BattleScreen.js','src/ui/screens/ExploreScreen.js','src/data/species.js','src/data/equipment.js','src/services/SaveService.js','online-server/server.js','online-server/src/ChapterThreeGm633.js','src/core/SerialCodeSystem.js','src/chapterThree/Aqueduct643.js','src/chapterThree/AqueductCombat646.js','src/chapterThree/AqueductEnemies646.js','src/chapterThree/FrontierBoss642.js'])assert.equal(undoAqueduct648(p,read(p)),old(p),p);
 assert.match(read('src/core/config.js'),/APP_VERSION="3\.1\.326"/);
 assert.match(read('index.html'),/const ASSET_BUILD = "build647"/);
 assert.deepEqual(JSON.parse(read('world-raid-offline647-assets.json')),[...JSON.parse(read('world-raid-offline646-assets.json')),'./src/chapterThree/AqueductBoss647.js']);
 assert.match(read('world-raid-offline647-sw.js'),/offline-build647/);
 assert.match(read('src/worldRaid/WorldRaidOfflineCache430.js'),/OFFLINE_BUILD622=647/);
});
