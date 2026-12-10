import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {canFrontierRematch639,settleFrontierTraining639,frontierPursuitCue639,FRONTIER_TRAINING_RATE639} from '../src/chapterThree/FrontierTraining639.js';
import {createMonster,totalExperience,expNeedFor,applyTotalExperience} from '../src/models/Monster.js';
import {undoFrontier639} from './helpers/build639-expected-delta.mjs';
import {undoFrontier640} from './helpers/build640-expected-delta.mjs';
import {undoFrontier641} from './helpers/build641-expected-delta.mjs';
import {undoFrontier642} from './helpers/build642-expected-delta.mjs';
import {undoFrontier643} from './helpers/build643-expected-delta.mjs';
const fixture=()=>{
 const old=createMonster('acid_slime',{level:40}),dead=createMonster('slime',{level:40}),reserve=createMonster('bat',{level:40});
 old.currentHp=10;dead.currentHp=0;reserve.currentHp=20;
 const original={chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},player:{gold:123},party:[old.id,dead.id],monsters:[old,dead,reserve],inventory:{potions:2},equipment:[]};
 const state=structuredClone(original),boot={preview634:true,state:original},run={room:5,defeated:['preview-guard634']};
 const battle={specialBattleType:'practice450',resultSettled:true,party:state.monsters.slice(0,2),enemies:['gardo','veira','lumea'].map(frontierId637=>({frontierId637,hp:0}))};
 return {state,boot,run,battle,opts:{boot,totalExperience,expNeedFor,applyTotalExperience}};
};
test('rematch is available only for the isolated GM child after a win at the fortress',()=>{
 const {state,boot,run}=fixture();assert.equal(canFrontierRematch639(state,run,{boot}),true);
 assert.equal(canFrontierRematch639(state,{...run,room:4},{boot}),false);
 assert.equal(canFrontierRematch639(state,{...run,defeated:[]},{boot}),false);
 assert.equal(canFrontierRematch639(boot.state,run,{boot}),false);
 assert.equal(canFrontierRematch639(state,run,{}),false);
});
test('actual ordinary progression functions award exactly one quarter of next-level EXP once to surviving members only',()=>{
 const {state,boot,run,battle,opts}=fixture(),original=structuredClone(boot.state),before=structuredClone(state);
 const m=state.monsters[0],needed=expNeedFor(m),grant=Math.floor(needed*FRONTIER_TRAINING_RATE639);
 const training=settleFrontierTraining639(state,run,battle,'勝利',opts);
 assert.equal(training.ok,true);assert.equal(training.wins,1);assert.deepEqual(training.rows,[{id:m.id,exp:grant,beforeLevel:40,afterLevel:40}]);
 assert.equal(totalExperience(m),totalExperience(before.monsters[0])+grant);assert.equal(m.currentHp,10);
 assert.deepEqual(state.monsters.slice(1),before.monsters.slice(1));assert.deepEqual(state.player,before.player);assert.deepEqual(state.inventory,before.inventory);assert.deepEqual(boot.state,original);
 assert.equal(settleFrontierTraining639(state,run,battle,'勝利',opts).ok,false);assert.equal(run.trainingWins639,1);
 for(let i=0;i<3;i++){assert.equal(settleFrontierTraining639(state,run,{...battle},'勝利',opts).ok,true);}
 assert.ok(m.level>=40);assert.equal(run.trainingWins639,4);
});
test('retreat, defeat, unrelated fight, unfinished enemy and aliased source never grant experience',()=>{
 for(const kind of ['撤退','敗北','other','alive','alias','locked']){
  const {state,boot,run,battle,opts}=fixture(),before=structuredClone(state);
  let target=state,result=kind;
  if(kind==='other'){battle.specialBattleType='chapterTwo';result='勝利';}
  if(kind==='alive'){battle.enemies[0].hp=1;result='勝利';}
  if(kind==='alias'){target=boot.state;result='勝利';}
  if(kind==='locked'){boot.preview634=false;result='勝利';}
  assert.equal(settleFrontierTraining639(target,run,battle,result,opts).ok,false);assert.deepEqual(state,before);assert.equal(run.trainingWins639,undefined);
 }
});
test('level caps are respected and cue requires actual successful GM pursuit hit',()=>{
 const {state,run,battle,boot,opts}=fixture();applyTotalExperience(state.monsters[0],Number.MAX_SAFE_INTEGER);
 const before=structuredClone(state);assert.equal(settleFrontierTraining639(state,run,battle,'勝利',opts).rows.length,0);assert.deepEqual(state,before);
 const actor={speciesId:'frontier_veira638',frontierAlly638:true},skill={id:'frontier638-pursuit'};
 assert.equal(frontierPursuitCue639(boot,actor,skill,1.35,10),true);
 for(const args of [[undefined,actor,skill,1.35,10],[boot,actor,skill,1,10],[boot,actor,skill,1.35,0],[boot,{speciesId:'slime'},skill,1.35,10]])assert.equal(frontierPursuitCue639(...args),false);
});
test('ordinary runtime and original chapter UI remain byte-identical except exact reviewed GM deltas',()=>{
 const read=p=>undoFrontier640(p,undoFrontier641(p,undoFrontier642(p,undoFrontier643(p,fs.readFileSync(new URL('../'+p,import.meta.url),'utf8')))));
 const old=p=>execFileSync('git',['show','7ebfee501ed918c441c97622bd7ebd7a79973028:'+p],{encoding:'utf8',maxBuffer:4*1024*1024});
 for(const p of ['src/main.js','src/core/config.js','src/core/NoticeSystem.js','src/chapterThree/ChapterThreeGate632.js'])assert.equal(undoFrontier639(p,read(p)),old(p),p);
 for(const p of ['src/models/Monster.js','src/data/species.js','src/battle/SkillSystem.js','src/ui/screens/FormationScreen.js','src/ui/screens/BattleScreen.js','src/ui/screens/ExploreScreen.js','src/chapterTwo/ChapterTwoField.js','src/chapterTwo/ChapterTwoScreen.js','src/chapterThree/ChapterThreePreview634.js','src/chapterThree/FrontierAllies638.js','src/services/SaveService.js','online-server/server.js','online-server/src/ChapterThreeGm633.js'])assert.equal(read(p),old(p),p);
 assert.deepEqual(JSON.parse(read('world-raid-offline639-assets.json')),[...JSON.parse(read('world-raid-offline638-assets.json')),'./src/chapterThree/FrontierTraining639.js']);
 assert.match(read('src/main.js'),/if\(frontier\)\{e\.id='enemy-frontier-'\+i;/);
 assert.match(read('src/core/config.js'),/SAVE_SCHEMA_VERSION=84/);
});
