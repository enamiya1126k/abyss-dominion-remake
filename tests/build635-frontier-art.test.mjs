import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {inflateSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {KINDS635,frontierAtlasPng635} from '../tools/build635/frontier-art.mjs';
import {createChapterThreePreviewRun634,chapterThreePreviewWorld634,chapterThreeFrontierTheme635,FRONTIER_ROOM_ART635} from '../src/chapterThree/ChapterThreePreview634.js';
import {activeNoticeDefinitions,unreadNoticeIds} from '../src/core/NoticeSystem.js';
const base='9ce046089ea6075170d33561d698e33c1cafb401';
import {undoFrontier637} from './helpers/build637-expected-delta.mjs';
import {undoFrontier638} from './helpers/build638-expected-delta.mjs';
import {undoFrontier639} from './helpers/build639-expected-delta.mjs';
import {undoFrontier640} from './helpers/build640-expected-delta.mjs';
import {undoFrontier641} from './helpers/build641-expected-delta.mjs';
import {undoFrontier642} from './helpers/build642-expected-delta.mjs';
import {undoFrontier643} from './helpers/build643-expected-delta.mjs';
const read=p=>undoFrontier637(p,undoFrontier638(p,undoFrontier639(p,undoFrontier640(p,undoFrontier641(p,undoFrontier642(p,undoFrontier643(p,fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'))))))));
const old=p=>execFileSync('git',['show',base+':'+p],{encoding:'utf8',maxBuffer:4*1024*1024});
test('all 4 original PNGs are deterministic 768x384 indexed floor/wall atlases and decode to valid pixels',()=>{
 for(const k of KINDS635){
  const bytes=fs.readFileSync(new URL('../assets/ui/chapter-three/frontier-'+k+'-635.png',import.meta.url));
  assert.deepEqual(bytes,Buffer.from(frontierAtlasPng635(k)));
  assert.deepEqual([...bytes.subarray(0,8)],[137,80,78,71,13,10,26,10]);assert.equal(bytes.readUInt32BE(16),768);assert.equal(bytes.readUInt32BE(20),384);assert.equal(bytes[25],3);
  let offset=8,palette,idat=[];while(offset<bytes.length){const size=bytes.readUInt32BE(offset),kind=bytes.toString('ascii',offset+4,offset+8),body=bytes.subarray(offset+8,offset+8+size);if(kind==='PLTE')palette=body;if(kind==='IDAT')idat.push(body);offset+=size+12;}
  assert.equal(offset,bytes.length);assert.ok(palette.length>=24);const raw=inflateSync(Buffer.concat(idat));assert.equal(raw.length,769*384);
  const left=new Set(),right=new Set();let diff=0;
  for(let y=0;y<384;y++){assert.equal(raw[y*769],0);for(let x=0;x<384;x++){const a=raw[y*769+1+x],b=raw[y*769+385+x];assert.ok(a<palette.length/3&&b<palette.length/3);left.add(a);right.add(b);if(a!==b)diff++;}}
  assert.ok(left.size>=8&&right.size>=5&&diff>384*384*.5);
 }
});
test('six rooms select only the four original images, terrain and game objects do not change',()=>{
 assert.deepEqual(FRONTIER_ROOM_ART635,['wilderness','road','spring','road','road','fortress']);
 const run=createChapterThreePreviewRun634({seed:634,now:1});
 for(let room=0;room<6;room++){
  run.room=room;const theme=chapterThreeFrontierTheme635(room),w=chapterThreePreviewWorld634(run);
  assert.equal(w.theme.id,'chapter-three-frontier-'+FRONTIER_ROOM_ART635[room]);assert.equal(theme.floorAsset,theme.wallAsset);assert.equal(theme.atlasSplit,true);
  assert.ok(theme.floorAsset.endsWith('-635.png?v=3.1.314-build635'));assert.equal(w.tiles,run.layout.tiles);
 }
 const file='src/chapterThree/ChapterThreePreview634.js',current=read(file),previous=old(file);
 const strip=s=>s.slice(s.indexOf('const id=n=>'),s.indexOf('function previewTheme(room)'));
 assert.equal(strip(previous),current.slice(current.indexOf('const id=n=>'),current.indexOf('// Chapter III art')));
 assert.equal(previous.slice(previous.indexOf('export function chapterThreePreviewWorld634')),current.slice(current.indexOf('export function chapterThreePreviewWorld634')).replace('decorations:frontierScenery636(run)','decorations:[]'));
});
test('existing exploration/battle/save/server/asset modules remain unchanged and GM art is not in ordinary prefetch',()=>{
 for(const p of ['src/ui/screens/HomeScreen.js','src/ui/screens/ExploreScreen.js','src/ui/screens/BattleScreen.js','src/chapterTwo/ChapterTwoField.js','src/chapterTwo/ChapterTwoMap.js','src/chapterTwo/ChapterTwoScreen.js','src/chapterTwo/ChapterTwoSystem.js','src/data/dungeonThemes.js','src/data/species.js','src/services/SaveService.js','src/practice/PracticeFrame450.js','src/chapterThree/ChapterThreeGm633.js','online-server/server.js','online-server/src/ChapterThreeGm633.js'])assert.equal(read(p),old(p),p);
 assert.equal(read('src/main.js').replace(" if(game?.preview634&&decoration.type==='frontierScenery636'){drawExplorationGroundAsset(decoration,cachedExplorationImage(decoration.asset),decoration.scale);return;}\n",'').replace('第3章専用の地形と建物・旗などの装飾を試作しています。','第3章専用の地形素材を試作しています。'),old('src/main.js').replace('既存素材を仮使用しています。','第3章専用の地形素材を試作しています。'));
 const oldAssets=read('world-raid-offline634-assets.json'),assets=read('world-raid-offline635-assets.json');assert.equal(assets,oldAssets);assert.ok(!assets.includes('/chapter-three/frontier-'));
 assert.equal(read('src/core/config.js'),old('src/core/config.js').replace('APP_VERSION="3.1.313"','APP_VERSION="3.1.316"'));
 const s={chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:false}};assert.equal(activeNoticeDefinitions(s).some(n=>n.id==='build635-chapter-three-frontier-art'),false);
 s.primordial422.endingRead=true;assert.equal(unreadNoticeIds(s).includes('build635-chapter-three-frontier-art'),true);
});
