import test from "node:test";
import assert from "node:assert/strict";
import {applyGmChapterTwoSkip643,validateGmChapterTwoSkip643,validateGameMasterCode} from "../src/core/SerialCodeSystem.js";
import {chapterThreeUnlocked632} from "../src/chapterThree/ChapterThreeGate632.js";
import {chapterTwoUnlocked} from "../src/chapterTwo/ChapterTwoSystem.js";
const fresh=()=>({schemaVersion:84,player:{maxFloor:1,inRun:false,gold:500,crystals:20,bossKills:{}},inventory:{potions:3},monsters:[{id:"a",level:50}],party:["a"],equipment:[{id:"e"}],gameMaster:{claimedAt:"old"},campaign100:{finalCompleted:false,finalUnlocked:false},records:{kills:42},settings:{autoBattle:false}});
for(const variant of ["fresh","partial","mother-won","old-victory"])test("GM skip: "+variant,()=>{
 const x=fresh();
 if(variant!=="fresh"){x.player.maxFloor=100;x.campaign100={finalUnlocked:true,finalCompleted:true,floors:{"100":{bossDefeated:true}}};x.chapterTwo376={clears:2,areaClears378:{0:2,1:1},stories378:{"area1-intro":{index:3,complete:true}},vaults380:{0:{chests:["a"]}}};}
 if(variant==="mother-won")x.primordial422={cleared:true,endingRead:false,wins:3,dialogues:{defeat:{complete:true}}};
 if(variant==="old-victory")x.campaign100={finalUnlocked:true,heroEncounters310:{finalArena:{completed:true,lastEnding:"narrow"}}};
 const before=structuredClone(x);assert.equal(validateGmChapterTwoSkip643(x).ok,true);assert.deepEqual(x,before);
 assert.equal(applyGmChapterTwoSkip643(x).ok,true);assert.equal(chapterTwoUnlocked(x),true);assert.equal(chapterThreeUnlocked632(x),true);
 for(let i=0;i<5;i++)assert.ok(x.chapterTwo376.areaClears378[i]>=1);
 assert.equal(Object.keys(x.chapterTwo376.stories378).length,9);
 for(const k of ["player","inventory","monsters","party","equipment","settings","records","schemaVersion"])assert.deepEqual(x[k],before[k]);
 if(variant!=="fresh")assert.deepEqual(x.campaign100,before.campaign100);
 if(variant==="mother-won"){assert.equal(x.primordial422.wins,3);assert.equal(x.primordial422.dialogues.defeat.complete,true);}
 const again=structuredClone(x);assert.equal(applyGmChapterTwoSkip643(x).ok,false);assert.deepEqual(x,again);
});
for(const [label,patch] of Object.entries({exploration:{player:{inRun:true}},battle:{activeBattle:{}},snapshot:{expeditionSnapshot:{}},region:{chapterTwo376:{run:{pending:{}}}},storedRegion:{chapterTwo376:{runs378:{2:{pending:{}}}}},mother:{primordial422:{attempt:{}}},final:{campaign100:{finalSessionPending:"party"}},online:{onlineParty:{activeExpeditionRunId:"foo"}},guest:{onlineParty:{progressIsolation:{activeGuestSession:{}}}}}))test("GM skip blocks "+label,()=>{const x={...fresh(),...patch},before=structuredClone(x);assert.equal(applyGmChapterTwoSkip643(x).ok,false);assert.deepEqual(x,before);});
test("incorrect code never changes save",async()=>{const x=fresh(),before=structuredClone(x);assert.equal((await validateGameMasterCode(x,"not-a-valid-gm-code")).ok,false);assert.deepEqual(x,before);});
test("real GM code validation (requires operator-provided environment)",{skip:!process.env.GM_CHAPTER_TWO_SKIP_CODE},async()=>{const x=fresh(),before=structuredClone(x);assert.equal((await validateGameMasterCode(x,process.env.GM_CHAPTER_TWO_SKIP_CODE)).kind,"chapterTwoSkip643");assert.deepEqual(x,before);});
