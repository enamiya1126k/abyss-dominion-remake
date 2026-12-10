import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {createChapterThreePreviewRun634,chapterThreePreviewWorld634,moveChapterThreePreview634,settleChapterThreePreview634,CHAPTER_THREE_PREVIEW_PROFILE634 as profile,PREVIEW_AREA634} from '../src/chapterThree/ChapterThreePreview634.js';
import {sectionRoute,portalTowardSection} from '../src/core/DungeonSectionSystem.js';
import {buildSectionMiniMapModel} from '../src/core/DungeonMiniMapSystem.js';
import {activeNoticeDefinitions,unreadNoticeIds} from '../src/core/NoticeSystem.js';
import {undoFrontier638} from './helpers/build638-expected-delta.mjs';
import {undoFrontier639} from './helpers/build639-expected-delta.mjs';
import {undoFrontier640} from './helpers/build640-expected-delta.mjs';
import {undoFrontier641} from './helpers/build641-expected-delta.mjs';
import {undoFrontier642} from './helpers/build642-expected-delta.mjs';
import {undoFrontier643} from './helpers/build643-expected-delta.mjs';
const read=p=>undoFrontier638(p,undoFrontier639(p,undoFrontier640(p,undoFrontier641(p,undoFrontier642(p,undoFrontier643(p,fs.readFileSync(new URL('../'+p,import.meta.url),'utf8')))))));
const old=p=>execFileSync('git',['show','cbd3a207625abbe385412c5477a8e607fdd064b4:'+p],{encoding:'utf8',maxBuffer:4*1024*1024});
test('six connected sections with reciprocal portals, walkable objects and deterministic separate runs',()=>{
 for(const seed of [1,634,9999]){
  const r=createChapterThreePreviewRun634({seed,now:1}),other=createChapterThreePreviewRun634({seed,now:1});
  assert.deepEqual(r,other);assert.notEqual(r.layout,other.layout);assert.equal(r.layout.sections.length,6);
  for(const section of r.layout.sections){assert.equal(r.layout.tiles[section.center.y][section.center.x],0);assert.ok(sectionRoute(r.layout,'forest-0',section.id).length);}
  for(const p of r.layout.sectionPortals){assert.equal(r.layout.sectionByCell[p.x+','+p.y],p.sectionId);assert.equal(r.layout.sectionByCell[p.arrivalX+','+p.arrivalY],p.targetSectionId);assert.ok(r.layout.sectionPortals.some(q=>q.sectionId===p.targetSectionId&&q.targetSectionId===p.sectionId));}
  const objects=Object.values(r.objects);assert.equal(new Set(objects.map(o=>o.x+','+o.y)).size,3);
  for(const o of objects){assert.equal(r.layout.tiles[o.y][o.x],0);assert.equal(r.layout.sectionByCell[o.x+','+o.y],o.sectionId);}
 }
});
test('movement, discovered minimap, objective and completion stay local to the preview run',()=>{
 const r=createChapterThreePreviewRun634(),w=()=>chapterThreePreviewWorld634(r);
 assert.equal(profile.objective(r).targetRoom,1);assert.equal(moveChapterThreePreview634(r,'north'),false);
 assert.equal(moveChapterThreePreview634(r,'east'),true);assert.equal(r.room,1);
 assert.deepEqual(buildSectionMiniMapModel(w()).visitedIds,['forest-0','forest-1']);
 assert.equal(moveChapterThreePreview634(r,'north'),true);assert.equal(moveChapterThreePreview634(r,'east'),true);
 assert.equal(moveChapterThreePreview634(r,'south'),true);assert.equal(r.room,2);assert.equal(profile.objective(r).targetRoom,2);
 assert.equal(w().chests[0].open,false);r.chest=true;assert.equal(w().chests[0].open,true);
 assert.equal(moveChapterThreePreview634(r,'north'),true);assert.equal(moveChapterThreePreview634(r,'north'),true);
 assert.equal(r.visited.length,6);assert.equal(profile.objective(r).targetRoom,5);
 settleChapterThreePreview634(r,'撤退');assert.equal(r.completed,false);assert.equal(w().bosses[0].active,true);
 settleChapterThreePreview634(r,'勝利');assert.equal(r.completed,true);assert.equal(w().bosses[0].active,false);assert.equal(profile.objective(r).targetRoom,null);assert.equal(profile.progress(r),100);
});
test('normal Chapter II screen and map markup remain byte-identical with the default adapter',()=>{
 const compile=source=>{
  const code=source.replace(/^import[^\n]*\n/gm,'').replace(/^export function /gm,'function ');
  const r={room:0,area:0,visited:[0],auto377:true,completed:false,defeated:[]},area={name:'境界の森',rooms:PREVIEW_AREA634.rooms};
  const ctx={chapterTwoState:()=>({run:r}),chapterTwoArea:()=>area,chapterTwoRooms:()=>area.rooms,chapterTwoObjective:()=>({title:'封印',seals:1}),chapterTwoTheme:()=>({id:'old'}),ExploreScreen:(_,opts)=>JSON.stringify(opts),pixelIcon:n=>n,buildSectionMiniMapModel:()=>({edges:[],sections:[],markers:[],currentSectionId:'forest-0'}),fitMiniMapTransform:()=>({scale:1}),projectMiniMapPoint:()=>({x:1,y:1})};
  return vm.runInNewContext(code+'\n({screen:ChapterTwoScreen({}),map:chapterTwoMapMarkup({}, {room:0,position:{x:0,y:0},defeated:[]})})',ctx);
 };
 const file='src/chapterTwo/ChapterTwoScreen.js',before=compile(old(file)),after=compile(read(file));
 assert.equal(after.screen,before.screen);assert.equal(after.map,before.map);
});
test('normal home/battle/data/save and server modules are unchanged; only gated notices appear',()=>{
 for(const p of ['src/ui/screens/HomeScreen.js','src/ui/screens/ExploreScreen.js','src/ui/screens/BattleScreen.js','src/services/SaveService.js','src/chapterTwo/ChapterTwoSystem.js','src/chapterTwo/ChapterTwoContent.js','src/chapterTwo/ChapterTwoMap.js','src/data/species.js','src/battle/SkillSystem.js','online-server/server.js','online-server/src/ChapterThreeGm633.js']){
  assert.equal(read(p),old(p),p);
 }
 const s={chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:false}};
 assert.equal(activeNoticeDefinitions(s).some(n=>n.id==='build634-chapter-three-preview-field'),false);
 s.primordial422.endingRead=true;assert.equal(unreadNoticeIds(s).includes('build634-chapter-three-preview-field'),true);
 const config=read('src/core/config.js');assert.match(config,/SAVE_SCHEMA_VERSION=84/);assert.match(config,/APP_VERSION="3\.1\.316"/);
 const prior=JSON.parse(read('world-raid-offline633-assets.json')),current=JSON.parse(read('world-raid-offline634-assets.json'));assert.deepEqual(current,[...prior,'./src/chapterThree/ChapterThreePreview634.js']);
});
