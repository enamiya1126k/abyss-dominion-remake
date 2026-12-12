import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {undoAqueduct648} from './helpers/build648-expected-delta.mjs';
import {AQUEDUCT_ALLY_IDS648,aqueductAllySpecies648,aqueductAllyStatus648,grantAqueductAllies648} from '../src/chapterThree/AqueductAllies648.js';
import {beginAqueductCombat646,settleAqueductCombat646,activateAqueductCombatRecord646} from '../src/chapterThree/AqueductCombat646.js';
import {AQUEDUCT_ENCOUNTERS646} from '../src/chapterThree/AqueductEnemies646.js';
import {enterAqueduct643,moveAqueduct643,createAqueductRun643} from '../src/chapterThree/Aqueduct643.js';
import {FRONTIER_STORY641,advanceFrontierStory641} from '../src/chapterThree/FrontierStory641.js';
import {touchFrontierSigil642,settleFrontierBoss642,prepareFrontierBoss642} from '../src/chapterThree/FrontierBoss642.js';
import {createChapterThreePreviewRun634} from '../src/chapterThree/ChapterThreePreview634.js';
import {beginAqueductBoss647,aqueductBossState647,settleAqueductBoss647} from '../src/chapterThree/AqueductBoss647.js';
import {MONSTER_STORAGE_CAP} from '../src/core/config.js';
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

function winBoss(f,run){
 survey(f,run);const start=begin(f,run);assert.ok(start);assert.equal(settle(f,run,start.ticket,result(f,start),'勝利').won,true);
}
const mocked=f=>{const species=Object.fromEntries(aqueductAllySpecies648(f.boot).map(s=>[s.id,s]));return {boot:f.boot,speciesFor:id=>species[id],createMonster:(speciesId,opts)=>({id:'loan-'+speciesId,speciesId,...opts})};};
const grant=(f,run,opts=mocked(f))=>grantAqueductAllies648(f.state,f.frontier,run,opts);
test('definitions resolve only in eligible GM realms and preserve six authored skill identities',()=>{
 const f=fixture();
 for(const boot of [undefined,{}, {state:f.original},{preview634:true,state:{...f.original,primordial422:{cleared:true,endingRead:false}}}])assert.deepEqual(aqueductAllySpecies648(boot),[]);
 const definitions=aqueductAllySpecies648(f.boot);assert.deepEqual(definitions.map(s=>s.id),AQUEDUCT_ALLY_IDS648);
 assert.equal(new Set(definitions.flatMap(s=>s.authoredSkills.map(k=>k.id))).size,6);
 assert.ok(definitions.every(s=>s.gmAqueduct648&&!s.fieldEncounter&&s.gachaExcluded&&s.captureRate===0));
 assert.equal(definitions[1].authoredSkills[1].status.id,'poison');assert.equal(definitions[2].authoredSkills[0].effects[0].kind,'spdUp');
 definitions[0].authoredSkills[0].power=999;assert.notEqual(aqueductAllySpecies648(f.boot)[0].authoredSkills[0].power,999);
});
test('actual boss victory is required, not survey completion, a copied run or source save',()=>{
 const f=fixture(),run=clear(f),opts=mocked(f);assert.equal(aqueductAllyStatus648(f.state,f.frontier,run,opts),'locked');
 survey(f,run);assert.equal(grant(f,run,opts).reason,'locked');
 const attempt=begin(f,run);assert.ok(attempt);assert.equal(settle(f,run,attempt.ticket,result(f,attempt,1),'撤退').won,false);
 assert.equal(grant(f,run,opts).reason,'locked');const victory=begin(f,run);assert.equal(settle(f,run,victory.ticket,result(f,victory),'勝利').won,true);
 assert.equal(aqueductAllyStatus648(f.state,f.frontier,{...run},opts),'locked');
 assert.equal(grantAqueductAllies648(f.original,f.frontier,run,opts).reason,'locked');
 assert.equal(grantAqueductAllies648({...f.original},f.frontier,run,opts).reason,'locked');
 assert.equal(aqueductAllyStatus648(f.state,f.frontier,run,opts),'ready');
});
test('capacity, missing definitions, creation failure and duplicate IDs are atomic; claim only once',()=>{
 const f=fixture(),run=clear(f);winBoss(f,run);const opts=mocked(f),before=structuredClone(f.state),parent=structuredClone(f.original);
 const full={...f.state,monsters:[...f.state.monsters,...Array.from({length:MONSTER_STORAGE_CAP-3},(_,i)=>({id:'full'+i}))]};
 assert.equal(grantAqueductAllies648(full,f.frontier,run,opts).reason,'full');
 assert.equal(grant(f,run,{...opts,speciesFor:id=>id===AQUEDUCT_ALLY_IDS648[1]?null:opts.speciesFor(id)}).reason,'invalid');
 assert.equal(grant(f,run,{...opts,createMonster:()=>{throw Error('fixture');}}).reason,'invalid');
 assert.equal(grant(f,run,{...opts,createMonster:(speciesId,o)=>({id:'old',speciesId,...o})}).reason,'invalid');
 assert.deepEqual(f.state,before);assert.deepEqual(f.original,parent);
 const reward=grant(f,run);assert.equal(reward.added,3);assert.equal(reward.reason,'granted');
 assert.deepEqual(f.state.party,before.party);assert.deepEqual(f.state.player,before.player);assert.deepEqual(f.state.inventory,before.inventory);
 assert.ok(reward.monsters.every(m=>m.level===40&&m.aqueductAlly648&&m.locked&&m.equippedSkills.length===2));
 assert.equal(grant(f,run).added,0);assert.equal(grant(f,run).reason,'claimed');
 move(f,run,'west');assert.equal(grant(f,run).reason,'claimed');assert.deepEqual(f.original,parent);
});
test('native species, skill, growth and mastery are available only in GM; ordinary catalog is byte-identical in all contexts',()=>{
 const f=fixture(),script=`
 import assert from 'node:assert/strict';
 const state=${JSON.stringify(f.original)};
 if(process.env.WATER_CONTEXT==='gm')globalThis.__practiceBoot450={preview634:true,state};
 if(process.env.WATER_CONTEXT==='locked')globalThis.__practiceBoot450={preview634:true,state:{...state,primordial422:{cleared:true,endingRead:false}}};
 const {SPECIES}=await import('./src/data/species.js');
 const {allSpeciesSkills,allLearnedSkills,skillById,maxMp,recordSkillUse}=await import('./src/battle/SkillSystem.js');
 const {createMonster,calculatedStats}=await import('./src/models/Monster.js');
 const ids=${JSON.stringify(AQUEDUCT_ALLY_IDS648)},gm=process.env.WATER_CONTEXT==='gm';
 assert.equal(Object.isFrozen(SPECIES),true);
 for(const id of ids){
  assert.equal(Object.keys(SPECIES).includes(id),false);assert.equal(Boolean(SPECIES[id]),gm);
  if(!gm){assert.deepEqual(allSpeciesSkills(id),[]);continue;}
  const m=createMonster(id,{level:40}),stats=calculatedStats(m);
  assert.ok(stats.hp>1&&stats.atk>1&&stats.spd>1&&maxMp(m)>0);
  const skills=allLearnedSkills(m);assert.equal(skills.length,2);
  for(const s of skills){assert.equal(skillById(s.id).name,s.name);assert.equal(recordSkillUse(m,s.id).uses,1);}
 }
 if(!gm)assert.equal(skillById('aqueduct648-sediment'),null);
 console.log(JSON.stringify(Object.values(SPECIES).map(s=>[s,allSpeciesSkills(s.id)])));
 `;
 const execute=context=>execFileSync(process.execPath,['--input-type=module','-e',script],{encoding:'utf8',env:{...process.env,WATER_CONTEXT:context},maxBuffer:16*1024*1024});
 const normal=execute('normal');assert.equal(execute('gm'),normal);assert.equal(execute('locked'),normal);
});
test('real native monster factory creates three GM-owned allies only after boss clear',async()=>{
 const f=fixture(),run=clear(f);winBoss(f,run);
 globalThis.__practiceBoot450=f.boot;
 try{
  const {SPECIES}=await import('../src/data/species.js');
  const {createMonster,calculatedStats}=await import('../src/models/Monster.js');
  const {allLearnedSkills,maxMp}=await import('../src/battle/SkillSystem.js');
  const result=grant(f,run,{boot:f.boot,speciesFor:id=>SPECIES[id],createMonster});
  assert.equal(result.added,3);
  for(const m of result.monsters){assert.ok(calculatedStats(m).hp>1&&maxMp(m)>0);assert.equal(allLearnedSkills(m).length,2);assert.equal(m.aqueductAlly648,true);}
 }finally{delete globalThis.__practiceBoot450;}
});
test('new source changes are exactly reversible and leave the tested Build647 runtime untouched',()=>{
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),old=p=>execFileSync('git',['show','b41d62a3b70513ab0244cbf13258937d07d9d44e:'+p],{encoding:'utf8',maxBuffer:4*1024*1024});
 for(const p of ['src/data/species.js','src/battle/SkillSystem.js'])assert.equal(undoAqueduct648(p,read(p)),old(p),p);
 for(const p of ['src/main.js','src/models/Monster.js','src/services/SaveService.js','src/chapterThree/AqueductBoss647.js','src/core/config.js','src/core/SerialCodeSystem.js'])assert.equal(read(p),old(p),p);
});
