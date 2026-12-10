import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {cityCanvasSize652,cityNavInset653} from '../src/chapterThree/CityField649.js';
import {createCityExterior649,createCityRun649,cityRememberPosition649,cityContact649,cityTarget649,cityInteract649,cityDistrict649,cityMapMarkup649} from '../src/chapterThree/CityWorld649.js';
const reach=(w,start)=>{
 const seen=new Set([start.x+','+start.y]),q=[start];
 for(let k=0;k<q.length;k++)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=q[k].x+dx,y=q[k].y+dy,id=x+','+y;if(w.tiles[y]?.[x]===0&&!seen.has(id)){seen.add(id);q.push({x,y})}}
 return seen;
};
test('continuous city: every object reachable; all building footprints solid; physical doorway and return',()=>{
 const run=createCityRun649(),w=run.exterior,reachable=reach(w,w.start);
 assert.equal(w.cols,72);assert.equal(w.rows,72);assert.equal(w.buildings.filter(b=>b.door).length,14);assert.equal(w.objects.filter(o=>o.type==='gate').length,5);
 for(const o of w.objects)assert.ok(reachable.has(o.x+','+o.y),o.id);
 for(const b of w.buildings.filter(b=>b.door)){
  for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)assert.equal(w.tiles[y][x],1);
  assert.equal(cityTarget649(run,{x:b.x,y:b.y})?.id,b.door.id);
  assert.equal(cityInteract649(run,b.door).ok,false);assert.ok(cityRememberPosition649(run,b.door));assert.equal(cityContact649(run,run.position)?.id,b.door.id);assert.ok(cityInteract649(run,b.door).transition);
  assert.equal(run.interiorId,b.id);
  const interior=run.world,seen=reach(interior,interior.start);for(const o of interior.objects)assert.ok(seen.has(o.x+','+o.y),o.id);
  const exit=interior.objects.find(o=>o.type==='exit');assert.equal(cityInteract649(run,exit).ok,false);assert.ok(cityRememberPosition649(run,exit));assert.ok(cityInteract649(run,exit).transition);assert.equal(run.world,w);assert.equal(cityContact649(run,run.position),null);
 }
 assert.equal(run.entered.length,14);
});
test('tap targets are local, quest completes once, clues stay in GM run',()=>{
 const r=createCityRun649(),fresh=createCityRun649(),root=r.world.objects.find(o=>o.id==='prop:park:root'),npc=r.world.objects.find(o=>o.id==='npc:residence_w');
 assert.equal(cityInteract649(r,root).ok,false);assert.equal(cityRememberPosition649(r,{x:0,y:0}),false);assert.ok(cityRememberPosition649(r,root));assert.ok(cityInteract649(r,root).ok);assert.equal(r.quest,'found');
 assert.ok(cityRememberPosition649(r,npc));assert.ok(cityInteract649(r,npc).ok);assert.equal(r.quest,'complete');assert.ok(cityInteract649(r,npc).ok);assert.equal(r.quest,'complete');assert.equal(fresh.quest,'unseen');
 assert.equal(cityContact649(r,npc),null);assert.match(cityMapMarkup649(r),/viewBox/);
});
test('GM town reuses native UI, native input and isolated practice entry; no grid-dialog fallback',()=>{
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),main=read('src/main.js'),frame=read('src/practice/PracticeFrame450.js'),gm=read('src/chapterThree/ChapterThreeGm633.js'),screen=read('src/chapterTwo/ChapterTwoScreen.js');
 assert.ok(main.includes('app.innerHTML=ChapterTwoScreen(save.state,profile)'));
 assert.ok(main.includes('fieldModule.mountCityField649(game,{canvas:document.getElementById'));
 assert.ok(main.includes('Entity,Camera,findPath:path,bindInput,updateTrail:updateExplorationPartyTrail,drawParty:explorationPartySceneObjects'));
 assert.ok(main.includes('preview634:true,city649:true'));
 assert.ok(frame.includes('city649?{city649:true}:{}'));
 assert.ok(main.includes('globalThis.__practiceBoot450?.preview634&&globalThis.__practiceBoot450?.city649&&field&&chapterThreeCityRun649'));
 assert.ok(!gm.includes('openCityPreview648'));assert.ok(screen.includes('profile?.districtCount??6'));
});

test('city control strip and canvas backing store are scoped; CSS pixels map to DPR without overflowing',()=>{
 assert.deepEqual(cityCanvasSize652({width:320,height:240},3),{width:640,height:480,ratio:2});
 assert.deepEqual(cityCanvasSize652({width:390,height:510},1),{width:390,height:510,ratio:1});
 assert.deepEqual(cityCanvasSize652({width:0,height:0},0),{width:1,height:1,ratio:1});
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const city=read('src/chapterThree/CityField649.js'),gate=read('src/chapterThree/ChapterThreeGate632.js'),gm=read('src/chapterThree/ChapterThreeGm633.js');
 assert.match(city,/data-scenery="city-aurecia649"/);assert.match(city,/--city-nav-inset653/);assert.match(city,/strip\.remove\(\)/);
 assert.ok(gate.indexOf('data-ch3-city-submit')<gate.indexOf('data-ch3-gm-submit'));
 assert.match(gm,/event\.submitter!==button/);
});

test('bottom movement area is clipped to navigation and viewport',()=>{
 assert.equal(cityNavInset653(570,273,748,808),41);
 assert.equal(cityNavInset653(400,170,620,700),0);
 assert.equal(cityNavInset653(400,170,620,480),36);
});
