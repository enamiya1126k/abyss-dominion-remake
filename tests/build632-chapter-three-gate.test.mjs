import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chapterThreeUnlocked632,chapterThreeTab632,chapterThreeColumns632,chapterThreeGateMarkup632} from '../src/chapterThree/ChapterThreeGate632.js';
import {activeNoticeDefinitions,unreadNoticeIds,noticeAttentionCount,markAllNoticesRead,markNoticeRead} from '../src/core/NoticeSystem.js';
const id='build632-chapter-three-gate';
const state=(area=0,cleared=false,endingRead=false)=>({player:{gold:7,crystals:11},inventory:{captureCrystals:3},chapterTwo376:{areaClears378:{4:area}},primordial422:{cleared,endingRead},notices:{readIds:[],rewardInbox:[]}});
test('all three completion conditions are required; no mutation, markup or early notice',()=>{
 for(const area of [0,1])for(const cleared of [false,true])for(const ending of [false,true]){
  const s=state(area,cleared,ending),before=structuredClone(s),expected=area===1&&cleared&&ending;
  assert.equal(chapterThreeUnlocked632(s),expected);
  assert.equal(!!chapterThreeTab632(s),expected);
  assert.equal(!!chapterThreeColumns632(s),expected);
  assert.equal(!!chapterThreeGateMarkup632(s),expected);
  assert.deepEqual(s,before);
  assert.equal(activeNoticeDefinitions(s).some(n=>n.id===id),expected);
  assert.equal(unreadNoticeIds(s).includes(id),expected);
  assert.equal(noticeAttentionCount(s),expected?8:7);
  markNoticeRead(s,id);
  assert.equal(s.notices.readIds.includes(id),expected);
 }
});
test('old saves or malformed partial flags do not unlock',()=>{
 for(const s of [undefined,null,{}, {primordial422:{cleared:true,endingRead:true}},{chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:1,endingRead:"true"}}]){
  assert.equal(chapterThreeUnlocked632(s),false);assert.equal(chapterThreeGateMarkup632(s),'');
 }
});
test('mark all before completion cannot mark the future notice as read',()=>{
 const s=state(1,true,false);markAllNoticesRead(s);
 assert.equal(s.notices.readIds.includes(id),false);
 s.primordial422.endingRead=true;
 assert.deepEqual(unreadNoticeIds(s),[id]);
 markNoticeRead(s,id);assert.equal(unreadNoticeIds(s).includes(id),false);
 assert.deepEqual(s.player,{gold:7,crystals:11});
 assert.deepEqual(s.inventory,{captureCrystals:3});
});
test('entry is appended to the existing chapter picker and rechecks permission before rendering',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 const section=main.slice(main.indexOf('function openChapterTwoDestinations('),main.indexOf('function openRoyalMemory379('));
 assert.match(section,/if\(tab==='chapterThree'\)\{/);
 assert.ok(section.includes("if(!chapterThreeUnlocked632(save.state)){tab='chapterTwo';return paint();}"));
 assert.ok(section.includes('第二章</button>${chapterThreeTab632(save.state)}'));
 assert.ok(section.includes("primary.textContent='閉じる';primary.onclick=()=>modal.remove();"));
 assert.ok(section.includes("else if(mother)enterMotherRoom422();else enterChapterTwoForest({area:selected})"));
});
