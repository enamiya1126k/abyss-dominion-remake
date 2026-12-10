import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {inflateSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {PROP_KINDS636,frontierPropPng636} from '../tools/build636/frontier-props.mjs';
import {frontierScenery636,FRONTIER_ROOM_PROPS636} from '../src/chapterThree/FrontierScenery636.js';
import {createChapterThreePreviewRun634,chapterThreePreviewWorld634} from '../src/chapterThree/ChapterThreePreview634.js';
import {activeNoticeDefinitions,unreadNoticeIds} from '../src/core/NoticeSystem.js';
import {undoFrontier637} from './helpers/build637-expected-delta.mjs';
import {undoFrontier638} from './helpers/build638-expected-delta.mjs';
import {undoFrontier639} from './helpers/build639-expected-delta.mjs';
import {undoFrontier640} from './helpers/build640-expected-delta.mjs';
import {undoFrontier641} from './helpers/build641-expected-delta.mjs';
import {undoFrontier642} from './helpers/build642-expected-delta.mjs';
import {undoFrontier643} from './helpers/build643-expected-delta.mjs';
const read=p=>undoFrontier637(p,undoFrontier638(p,undoFrontier639(p,undoFrontier640(p,undoFrontier641(p,undoFrontier642(p,undoFrontier643(p,fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'))))))));
const old=p=>execFileSync('git',['show','d35417b824911cffc3fe85ed724093e12112a0a9:'+p],{encoding:'utf8',maxBuffer:4*1024*1024});
test('six original indexed transparent scenery PNGs decode correctly and are reproducible',()=>{
 for(const k of PROP_KINDS636){
  const bytes=fs.readFileSync(new URL('../assets/ui/chapter-three/prop-'+k+'-636.png',import.meta.url));
  assert.deepEqual(bytes,Buffer.from(frontierPropPng636(k)));
  assert.deepEqual([...bytes.subarray(0,8)],[137,80,78,71,13,10,26,10]);assert.equal(bytes.readUInt32BE(16),128);assert.equal(bytes.readUInt32BE(20),128);assert.equal(bytes[25],3);
  let offset=8,palette,alpha,idat=[];while(offset<bytes.length){const size=bytes.readUInt32BE(offset),kind=bytes.toString('ascii',offset+4,offset+8),body=bytes.subarray(offset+8,offset+8+size);if(kind==='PLTE')palette=body;if(kind==='tRNS')alpha=body;if(kind==='IDAT')idat.push(body);offset+=size+12;}
  assert.equal(offset,bytes.length);assert.ok(palette.length>=24);assert.equal(alpha[0],0);assert.ok(alpha.includes(255));
  const raw=inflateSync(Buffer.concat(idat));assert.equal(raw.length,129*128);let transparent=0,opaque=0;const used=new Set();
  for(let y=0;y<128;y++){assert.equal(raw[y*129],0);for(let x=0;x<128;x++){const v=raw[y*129+1+x];assert.ok(v<alpha.length);if(alpha[v]===0)transparent++;if(alpha[v]===255)opaque++;used.add(v);}}
  assert.ok(transparent>128*128*.15&&opaque>128*128*.08&&used.size>=8,k);
 }
});
test('scenery is local to its room, never occupies walkable cells or reserved gameplay objects, and does not mutate the run',()=>{
 for(const seed of [1,42,634,636,9999]){
  const r=createChapterThreePreviewRun634({seed,now:1});
  for(let room=0;room<6;room++){
   r.room=room;const before=structuredClone(r),props=frontierScenery636(r),w=chapterThreePreviewWorld634(r);
   assert.deepEqual(r,before);assert.deepEqual(w.decorations,props);assert.equal(w.tiles,r.layout.tiles);assert.ok(props.length>=2&&props.length<=3);
   if(seed===634)assert.deepEqual(props.map(p=>p.kind),FRONTIER_ROOM_PROPS636[room]);
   for(const p of props){assert.equal(p.sectionId,r.layout.sections[room].id);assert.equal(p.type,'frontierScenery636');assert.equal(r.layout.tiles[p.y][p.x],1);assert.equal(r.layout.tiles[p.y-1][p.x],1);
    assert.ok(Object.values(r.objects).every(q=>Math.hypot(q.x-p.x,q.y-p.y)>=3.2));
    for(const q of r.layout.sectionPortals){assert.ok(Math.hypot(q.x-p.x,q.y-p.y)>=3.2);assert.ok(Math.hypot(q.arrivalX-p.x,q.arrivalY-p.y)>=3.2);}
    assert.ok(p.asset.endsWith('-636.png?v=3.1.315-build636'));
   }
  }
 }
});
test('only the preview renderer gains a scenery branch; regular UI, battle, maps, server and save modules are untouched',()=>{
 for(const p of ['src/ui/screens/HomeScreen.js','src/ui/screens/ExploreScreen.js','src/ui/screens/BattleScreen.js','src/chapterTwo/ChapterTwoField.js','src/chapterTwo/ChapterTwoMap.js','src/chapterTwo/ChapterTwoScreen.js','src/chapterTwo/ChapterTwoSystem.js','src/data/dungeonThemes.js','src/data/species.js','src/services/SaveService.js','src/practice/PracticeFrame450.js','src/chapterThree/ChapterThreeGm633.js','online-server/server.js','online-server/src/ChapterThreeGm633.js'])assert.equal(read(p),old(p),p);
 const main=old('src/main.js').replace("function drawExploreDecoration(decoration,theme){\n","function drawExploreDecoration(decoration,theme){\n if(game?.preview634&&decoration.type==='frontierScenery636'){drawExplorationGroundAsset(decoration,cachedExplorationImage(decoration.asset),decoration.scale);return;}\n").replace('第3章専用の地形素材を試作しています。','第3章専用の地形と建物・旗などの装飾を試作しています。');assert.equal(read('src/main.js'),main);
 const preview=old('src/chapterThree/ChapterThreePreview634.js').replace('// Temporary prototype content;',"import {frontierScenery636} from './FrontierScenery636.js';\n\n// Temporary prototype content;").replace('decorations:[],bosses:','decorations:frontierScenery636(run),bosses:');assert.equal(read('src/chapterThree/ChapterThreePreview634.js'),preview);
 const prior=JSON.parse(read('world-raid-offline635-assets.json')),current=JSON.parse(read('world-raid-offline636-assets.json'));assert.deepEqual(current,[...prior,'./src/chapterThree/FrontierScenery636.js']);assert.ok(!current.some(x=>x.includes('/chapter-three/prop-')));
 const config=read('src/core/config.js');assert.equal(config,old('src/core/config.js').replace('APP_VERSION="3.1.314"','APP_VERSION="3.1.316"'));
 const s={chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:false}};assert.equal(activeNoticeDefinitions(s).some(n=>n.id==='build636-chapter-three-frontier-scenery'),false);
 s.primordial422.endingRead=true;assert.equal(unreadNoticeIds(s).includes('build636-chapter-three-frontier-scenery'),true);
});
