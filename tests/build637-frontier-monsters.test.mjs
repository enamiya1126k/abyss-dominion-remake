import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {inflateSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {MONSTER_KINDS637,frontierMonsterPng637} from '../tools/build637/frontier-monsters.mjs';
import {FRONTIER_ENEMIES637,FRONTIER_FIELD_ENEMY637,FRONTIER_GUARD_NAME637,prepareFrontierOpponent637} from '../src/chapterThree/FrontierEnemies637.js';
import {createChapterThreePreviewRun634,chapterThreePreviewWorld634} from '../src/chapterThree/ChapterThreePreview634.js';
import {duelReady450,makeDuelEnemy450} from '../src/practice/PracticeSnapshot450.js';
import {registerDuelSkills450,chooseDuelAction450,duelActionInfo450,commitDuelAction450} from '../src/practice/PracticeAI450.js';
import {activeNoticeDefinitions,unreadNoticeIds} from '../src/core/NoticeSystem.js';
import {undoFrontier637} from './helpers/build637-expected-delta.mjs';
import {undoFrontier638} from './helpers/build638-expected-delta.mjs';
import {undoFrontier639} from './helpers/build639-expected-delta.mjs';
import {undoFrontier640} from './helpers/build640-expected-delta.mjs';
import {undoFrontier641} from './helpers/build641-expected-delta.mjs';
import {undoFrontier642} from './helpers/build642-expected-delta.mjs';
import {undoFrontier643} from './helpers/build643-expected-delta.mjs';
const read=p=>undoFrontier638(p,undoFrontier639(p,undoFrontier640(p,undoFrontier641(p,undoFrontier642(p,undoFrontier643(p,fs.readFileSync(new URL('../'+p,import.meta.url),'utf8')))))));
const old=p=>execFileSync('git',['show','abdc57ee3444e0433773bec69f62850116b74e43:'+p],{encoding:'utf8',maxBuffer:4*1024*1024});
const fixture=(complete=true,count=4)=>({chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:complete},party:Array.from({length:count},(_,i)=>'m'+i),monsters:Array.from({length:count},(_,i)=>({id:'m'+i,level:100+i})),player:{gold:10000},inventory:{potions:3}});
const statsFor=()=>({hp:1000,atk:200,matk:180,def:100,mdef:90,spd:100});
const mpFor=()=>50;
test('three original transparent 128px PNGs are reproducible and decode correctly',()=>{
 for(const k of MONSTER_KINDS637){
  const bytes=fs.readFileSync(new URL('../assets/ui/chapter-three/monster-'+k+'-637.png',import.meta.url));assert.deepEqual(bytes,Buffer.from(frontierMonsterPng637(k)));
  assert.deepEqual([...bytes.subarray(0,8)],[137,80,78,71,13,10,26,10]);assert.equal(bytes.readUInt32BE(16),128);assert.equal(bytes.readUInt32BE(20),128);assert.equal(bytes[25],3);
  let offset=8,alpha,idat=[];while(offset<bytes.length){const n=bytes.readUInt32BE(offset),kind=bytes.toString('ascii',offset+4,offset+8),body=bytes.subarray(offset+8,offset+8+n);if(kind==='tRNS')alpha=body;if(kind==='IDAT')idat.push(body);offset+=n+12;}
  assert.equal(offset,bytes.length);assert.equal(alpha[0],0);const raw=inflateSync(Buffer.concat(idat));assert.equal(raw.length,129*128);let transparent=0,opaque=0;const used=new Set();
  for(let y=0;y<128;y++){assert.equal(raw[y*129],0);for(let x=0;x<128;x++){const v=raw[y*129+x+1];assert.ok(v<alpha.length);if(alpha[v]===0)transparent++;if(alpha[v]===255)opaque++;used.add(v);}}
  assert.ok(transparent>128*128*.15&&opaque>128*128*.08&&used.size>=8,k);
 }
});
test('eligible isolated party gets three distinct enemy-only roles without changing any live state',()=>{
 const options={statsFor,mpFor};assert.equal(prepareFrontierOpponent637(fixture(false),options),null);assert.equal(prepareFrontierOpponent637(fixture(true,0),options),null);
 for(const count of [1,4]){
  const s=fixture(true,count),before=structuredClone(s),opponent=prepareFrontierOpponent637(s,options);
  assert.deepEqual(s,before);assert.equal(opponent.party.length,3);assert.equal(duelReady450(opponent.party),true);
  assert.deepEqual(opponent.party.map(x=>x.frontierId637),['gardo','veira','lumea']);assert.deepEqual(opponent.party.map(x=>x.role),['tank','assassin','healer']);assert.deepEqual(opponent.party.map(x=>x.duel.element),['earth','wind','light']);
  assert.equal(opponent.party.reduce((n,m)=>n+m.duel.stats.hp,0),count*1000);
  assert.ok(opponent.party[2].duel.stats.spd>opponent.party[1].duel.stats.spd);
  for(const [i,m] of opponent.party.entries()){const e=makeDuelEnemy450(m,i,{species:{emoji:'●',role:'tank',race:'slime'},circle:null});assert.equal(e.uncapturable,true);assert.equal(e.noItemDrops,true);assert.equal(e.customVisualAsset,m.customVisualAsset);}
  opponent.party[0].duel.skills[0].effects[0].value=99;assert.equal(FRONTIER_ENEMIES637[0].skills[0].effects[0].value,.18);
 }
 const r=createChapterThreePreviewRun634();r.room=5;const w=chapterThreePreviewWorld634(r);assert.deepEqual(w.bosses[0].chapterEnemy,FRONTIER_FIELD_ENEMY637);assert.equal(FRONTIER_GUARD_NAME637,'国境守備隊');
});
test('existing duel AI chooses guard buff, poison, pursuit, healing, finite MP and cooldown rules',()=>{
 const opponent=prepareFrontierOpponent637(fixture(),{statsFor,mpFor}),enemies=opponent.party.map((m,i)=>makeDuelEnemy450(m,i,{species:{emoji:'●',role:m.role,race:m.race},circle:null}));
 for(const e of enemies)registerDuelSkills450(e);
 const [g,v,l]=enemies,opponents=[{currentHp:1000}],battle={turn:1,enemyEffects:{},enemyStatuses:{}};
 const select=e=>chooseDuelAction450(e,{allies:enemies,opponents,battle});
 const ga=select(g),la=select(l),va=select(v);
 assert.equal(duelActionInfo450(ga).label,'鉄砦の陣');assert.deepEqual(duelActionInfo450(ga).effects,[{kind:'defUp',value:.18,turns:2,allies:true}]);
 assert.equal(duelActionInfo450(la).label,'灯晶の胞子');assert.deepEqual(duelActionInfo450(la).status,{id:'poison',name:'毒',chance:.75,turns:3,power:.025});
 assert.equal(duelActionInfo450(va).label,'蝕風の牙');assert.deepEqual(duelActionInfo450(va).bonusVsStatus,{id:'poison',multiplier:1.35});
 commitDuelAction450(v,va,1);battle.turn=2;assert.notEqual(select(v),va);battle.turn=3;assert.equal(select(v),va);v.currentMp=0;assert.notEqual(select(v),va);
 g.hp=g.maxHp*.5;assert.equal(duelActionInfo450(select(l)).label,'灯晶の治癒');
});
test('production catalog, ordinary battles, save, GM server and all previous gameplay modules are unchanged except reviewed guarded deltas',()=>{
 for(const p of ['src/ui/screens/HomeScreen.js','src/ui/screens/ExploreScreen.js','src/ui/screens/BattleScreen.js','src/ui/MonsterVisual.js','src/chapterTwo/ChapterTwoField.js','src/chapterTwo/ChapterTwoMap.js','src/chapterTwo/ChapterTwoScreen.js','src/chapterTwo/ChapterTwoSystem.js','src/data/dungeonThemes.js','src/data/species.js','src/data/monsterCatalog.js','src/services/SaveService.js','src/practice/PracticeFrame450.js','src/practice/PracticeSnapshot450.js','src/practice/PracticeAI450.js','src/chapterThree/ChapterThreeGm633.js','src/chapterThree/FrontierScenery636.js','online-server/server.js','online-server/src/ChapterThreeGm633.js'])assert.equal(read(p),old(p),p);
 for(const p of ['src/main.js','src/chapterThree/ChapterThreePreview634.js'])assert.equal(undoFrontier637(p,read(p)),old(p),p);
 assert.equal(read('src/core/config.js'),old('src/core/config.js').replace('APP_VERSION="3.1.315"','APP_VERSION="3.1.316"'));
 const prior=JSON.parse(read('world-raid-offline636-assets.json')),current=JSON.parse(read('world-raid-offline637-assets.json'));assert.deepEqual(current,[...prior,'./src/chapterThree/FrontierEnemies637.js']);assert.ok(!current.some(x=>x.includes('/chapter-three/monster-')));
 const s=fixture(false),id='build637-chapter-three-frontier-monsters';assert.equal(activeNoticeDefinitions(s).some(n=>n.id===id),false);s.primordial422.endingRead=true;assert.equal(unreadNoticeIds(s).includes(id),true);
});
