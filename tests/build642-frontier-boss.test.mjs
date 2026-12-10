import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {frontierGateState642,touchFrontierSigil642,prepareFrontierBoss642,frontierBossSubtitle642,settleFrontierBoss642,FRONTIER_ARMOR642,FRONTIER_BOSS_ART642,FRONTIER_BOSS_NAME642} from '../src/chapterThree/FrontierBoss642.js';
import {FRONTIER_STORY641,advanceFrontierStory641} from '../src/chapterThree/FrontierStory641.js';
import {createMonster} from '../src/models/Monster.js';
import {SPECIES} from '../src/data/species.js';
import {duelReady450,makeDuelEnemy450} from '../src/practice/PracticeSnapshot450.js';
import {createBattleRulesState,applyEnemyDamage} from '../src/battle/BattleRules.js';
import {undoFrontier642} from './helpers/build642-expected-delta.mjs';
import {undoFrontier643} from './helpers/build643-expected-delta.mjs';
const fixture=()=>{
 const monster=createMonster('slime',{level:40});monster.currentHp=1000;monster.currentMp=100;
 const original={chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},party:[monster.id],monsters:[monster],player:{gold:123},inventory:{potions:3},equipment:[]};
 return {state:structuredClone(original),original,boot:{preview634:true,state:original},run:{room:5,visited:[0,1,2,3,4,5],defeated:['preview-guard634'],chest:true,completed:true}};
};
const readAll=({state,run,boot})=>{for(const scene of FRONTIER_STORY641)for(let i=0;i<scene.dialogue.length;i++)assert.equal(advanceFrontierStory641(state,run,scene.id,i,{boot}).ok,true);};
const unlock=f=>{readAll(f);for(const sigil of ['stone','venom','light'])assert.equal(touchFrontierSigil642(f.state,f.run,sigil,{boot:f.boot}).correct,true);};
const statsFor=()=>({hp:2000,atk:100,matk:80,def:50,mdef:40,spd:30});
const setup=f=>{unlock(f);const p=prepareFrontierBoss642(f.state,f.run,{boot:f.boot,statsFor,mpFor:()=>100});assert.ok(duelReady450(p.party));const enemy=makeDuelEnemy450(p.party[0],0,{species:SPECIES.slime,circle:null});Object.assign(enemy,{id:'enemy-frontier-boss642',frontierBoss642:true,boss:true,floorBossPassive:{...FRONTIER_ARMOR642},_floorBossArmorLayers:3});return enemy;};
test('GM-only story and location gate; wrong sequence resets, valid sequence opens; no save mutations',()=>{
 const f=fixture(),{state,original,run,boot}=f,before=structuredClone(state),old=structuredClone(original);
 assert.equal(frontierGateState642(state,run,{boot}).status,'locked');assert.equal(prepareFrontierBoss642(state,run,{boot,statsFor,mpFor:()=>100}),null);
 readAll(f);
 assert.equal(frontierGateState642(original,run,{boot}).status,'locked');
 assert.equal(frontierGateState642(state,run,{}).status,'locked');
 run.room=4;assert.equal(frontierGateState642(state,run,{boot}).status,'locked');run.room=5;
 assert.equal(frontierGateState642(state,run,{boot}).status,'puzzle');
 assert.equal(touchFrontierSigil642(state,run,'light',{boot}).correct,false);
 assert.equal(touchFrontierSigil642(state,run,'stone',{boot}).step,1);
 assert.equal(touchFrontierSigil642(state,run,'light',{boot}).step,0);
 for(const sigil of ['stone','venom','light'])assert.equal(touchFrontierSigil642(state,run,sigil,{boot}).correct,true);
 assert.equal(frontierGateState642(state,run,{boot}).status,'ready');
 assert.equal(touchFrontierSigil642(state,run,'stone',{boot}).ok,false);
 assert.deepEqual(state,before);assert.deepEqual(original,old);
 assert.equal(Object.keys(run).some(k=>k.includes('642')),false);
 assert.equal(frontierGateState642(state,{...run},{boot}).status,'locked');
});
test('native duel opponent is valid and isolated, with three authored skills and own art',()=>{
 const f=fixture();unlock(f);
 const p=prepareFrontierBoss642(f.state,f.run,{boot:f.boot,statsFor,mpFor:()=>100});
 assert.equal(p.displayName,FRONTIER_BOSS_NAME642);assert.equal(p.party.length,1);
 assert.ok(duelReady450(p.party));assert.equal(p.party[0].duel.stats.hp,1360);
 assert.deepEqual(p.party[0].duel.skills.map(s=>s.name),['石紋の衝撃','毒晶の波動','灯紋の再生']);
 assert.equal(p.party[0].customVisualAsset,FRONTIER_BOSS_ART642);
 assert.match(fs.readFileSync(new URL('../'+FRONTIER_BOSS_ART642.split('?')[0],import.meta.url),'utf8'),/viewBox="0 0 128 128"/);
 f.state.monsters[0].currentHp=0;assert.equal(prepareFrontierBoss642(f.state,f.run,{boot:f.boot,statsFor,mpFor:()=>100}),null);
 assert.ok(!Object.values(SPECIES).some(s=>s.name===FRONTIER_BOSS_NAME642));
});
test('real BattleRules armor damage decreases 45%,30%,15%,0% and subtitle tracks native layer count',()=>{
 const f=fixture(),enemy=setup(f),party=f.state.monsters,battle={...createBattleRulesState(party),party,enemies:[enemy],enemy,targetEnemyId:enemy.id,specialBattleType:'practice450',turn:1,guards:{}};
 assert.match(frontierBossSubtitle642(f.boot,battle),/3\/3.*45%/);
 const damage=[];
 for(let i=0;i<4;i++){damage.push(applyEnemyDamage(battle,enemy,100,{sourceId:party[0].id,damageClass:'physical',element:'neutral'}).damage);assert.equal(enemy._floorBossArmorLayers,Math.max(0,2-i));}
 assert.deepEqual(damage,[55,70,85,100]);assert.match(frontierBossSubtitle642(f.boot,battle),/0\/3.*装甲破壊/);
 assert.equal(frontierBossSubtitle642(undefined,battle),null);
});
test('retreat and defeat preserve gate, only actual boss victory records clear; guard training and save untouched',()=>{
 const f=fixture(),enemy=setup(f),before=structuredClone(f.state),battle={specialBattleType:'practice450',resultSettled:true,party:f.state.monsters,enemies:[enemy]};
 for(const result of ['撤退','敗北','引き分け','勝利'])assert.equal(settleFrontierBoss642(f.state,f.run,battle,result,{boot:f.boot}).ok,false);
 assert.equal(frontierGateState642(f.state,f.run,{boot:f.boot}).status,'ready');enemy.hp=0;
 assert.equal(settleFrontierBoss642(f.state,f.run,{...battle,enemies:[{...enemy,frontierBoss642:false}]},'勝利',{boot:f.boot}).ok,false);
 assert.deepEqual(settleFrontierBoss642(f.state,f.run,battle,'勝利',{boot:f.boot}),{ok:true,cleared:true,firstClear:true});
 assert.equal(frontierGateState642(f.state,f.run,{boot:f.boot}).status,'cleared');
 assert.equal(settleFrontierBoss642(f.state,f.run,battle,'勝利',{boot:f.boot}).ok,false);
 assert.equal(settleFrontierBoss642(f.state,f.run,{...battle},'勝利',{boot:f.boot}).firstClear,false);
 assert.ok(prepareFrontierBoss642(f.state,f.run,{boot:f.boot,statsFor,mpFor:()=>100}));
 assert.deepEqual(f.state,before);assert.deepEqual(f.run.defeated,['preview-guard634']);assert.equal(f.run.trainingWins639,undefined);
});
test('shared battle formula, prior story, UI and save/server source unchanged outside exact GM integration',()=>{
 const read=p=>undoFrontier643(p,fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
 const old=p=>execFileSync('git',['show','e9c8db368279f3059908061b9012729324feae7f:'+p],{encoding:'utf8',maxBuffer:4*1024*1024});
 for(const p of ['src/main.js','src/core/config.js','src/core/NoticeSystem.js','src/chapterThree/ChapterThreeGate632.js'])assert.equal(undoFrontier642(p,read(p)),old(p),p);
 for(const p of ['src/battle/BattleRules.js','src/battle/SkillSystem.js','src/practice/PracticeCombat450.js','src/practice/PracticeAI450.js','src/ui/screens/BattleScreen.js','src/ui/screens/ExploreScreen.js','src/chapterThree/FrontierStory641.js','src/chapterThree/ChapterThreePreview634.js','src/chapterThree/FrontierTraining639.js','src/chapterThree/FrontierEquipment640.js','src/primordial/Story422.js','src/core/CampaignStorySystem.js','src/data/species.js','src/data/equipment.js','src/services/SaveService.js','online-server/server.js','online-server/src/ChapterThreeGm633.js'])assert.equal(read(p),old(p),p);
 const assets=JSON.parse(read('world-raid-offline642-assets.json'));assert.deepEqual(assets,[...JSON.parse(read('world-raid-offline641-assets.json')),'./src/chapterThree/FrontierBoss642.js']);assert.ok(!assets.some(p=>p.includes('/chapter-three/boss-orven')));
 assert.match(read('src/core/config.js'),/SAVE_SCHEMA_VERSION=84/);
});
