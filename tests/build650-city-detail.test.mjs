import test from 'node:test';
import assert from 'node:assert/strict';
import {cityArtPalette658,cityTile650,cityBuilding650,cityProp650,npcAppearance659} from '../src/chapterThree/CityArt650.js';
import {createCityRun649,createCityInterior649,cityRememberPosition649,cityInteract649,cityContact649,cityTarget649} from '../src/chapterThree/CityWorld649.js';
const flood=(w,start,excludeDoors=false)=>{
 const seen=new Set([start.x+','+start.y]),queue=[start],doors=new Set(excludeDoors?w.objects.filter(o=>o.type==='door'||o.type==='exit').map(o=>o.x+','+o.y):[]);
 for(let i=0;i<queue.length;i++)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=queue[i].x+dx,y=queue[i].y+dy,k=x+','+y;if(w.tiles[y]?.[x]===0&&!seen.has(k)&&!doors.has(k)){seen.add(k);queue.push({x,y})}}
 return seen;
};
test('curated town scenery never blocks entrances, return positions or outdoor interactions',()=>{
 const r=createCityRun649(),w=r.world,seen=flood(w,w.start),noDoors=flood(w,w.start,true),coords=new Set();
 assert.equal(w.cols,72);assert.equal(w.rows,72);assert.equal(w.buildings.filter(b=>b.door).length,16);
 for(const o of w.objects){const k=o.x+','+o.y;assert.ok(seen.has(k),o.id);assert.ok(!coords.has(k));coords.add(k);if(o.type!=='door')assert.ok(noDoors.has(k),o.id);}
 for(const b of w.buildings.filter(b=>b.door)){assert.ok(noDoors.has(b.door.x+','+(b.door.y+1)));assert.equal(w.tiles[b.door.y+1][b.door.x],0);for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)assert.equal(w.tiles[y][x],1);}
});
test('all 16 interior types have usable paths; archive opens from the portrait and survives re-entry only in this run',()=>{
 const r=createCityRun649(),doors=r.world.objects.filter(o=>o.type==='door');
 for(const door of doors){
  assert.ok(cityRememberPosition649(r,door));assert.ok(cityInteract649(r,door).transition);const w=r.world,seen=flood(w,w.start);for(const o of w.objects)assert.ok(seen.has(o.x+','+o.y),o.id);
  if(door.district==='memorial'){
   assert.equal(w.tiles[6][11],1);assert.ok(!w.objects.some(o=>o.key==='record'));
   const p=w.objects.find(o=>o.key==='portrait');assert.equal(cityInteract649(r,p).ok,false);assert.ok(cityRememberPosition649(r,p));assert.ok(cityInteract649(r,p).ok);assert.equal(w.tiles[6][11],0);
   const record=w.objects.find(o=>o.key==='record');assert.ok(flood(w,w.start).has(record.x+','+record.y));assert.equal(cityInteract649(r,record).ok,false);assert.ok(cityRememberPosition649(r,record));assert.ok(cityInteract649(r,record).ok);assert.equal(w.objects.filter(o=>o.key==='record').length,1);
  }
  const e=w.objects.find(o=>o.type==='exit');assert.ok(cityRememberPosition649(r,e));assert.ok(cityInteract649(r,e).transition);assert.equal(cityContact649(r,r.position),null);
 }
 assert.equal(r.entered.length,16);const door=doors.find(o=>o.district==='memorial');assert.ok(cityRememberPosition649(r,door));assert.ok(cityInteract649(r,door).transition);assert.ok(r.world.archiveOpen);assert.ok(r.world.objects.some(o=>o.key==='record'));assert.equal(createCityRun649().archiveOpen,false);assert.equal(createCityInterior649('memorial').tiles[6][11],1);
});


test('Build658 art profiles distinguish rooms and preserve existing collision geometry',()=>{
 for(const [a,b,terrain] of [['weapon','church','stone'],['tavern','library','wood'],['accessory','memorial','stone']])assert.notDeepEqual(cityArtPalette658(terrain,a),cityArtPalette658(terrain,b));
 const r=createCityRun649();assert.equal(r.world.buildings.some(b=>b.room658),false);
 for(const door of r.world.objects.filter(o=>o.type==='door')){
  const w=createCityInterior649(door.district);assert.ok(w.buildings.length>0);
  for(const b of w.buildings){assert.equal(b.room658,door.district);for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)assert.equal(w.tiles[y][x],1);}
  for(const o of w.objects)assert.ok(flood(w,w.start).has(o.x+','+o.y),o.id);
 }
});
test('Build658 all city sprites and floor atlases render at higher resolution with finite drawing coordinates',()=>{
 const before=globalThis.document;let tileDrawn=false,painted=0,drawn=0;
 const valid=(...v)=>assert.ok(v.every(n=>typeof n==='number'&&Number.isFinite(n)));
 const makeCanvas=()=>{const canvas={width:0,height:0},ctx={fillRect(x,y,w,h){valid(x,y,w,h);assert.ok(w>0&&h>0);painted++;},beginPath(){},moveTo:valid,lineTo:valid,closePath(){},stroke(){},fill(){painted++;},ellipse:valid,save(){},restore(){},translate:valid,scale:valid,drawImage(a,...v){assert.ok(a.width>0&&a.height>0);valid(...v);if(a.width===32&&a.height===32)tileDrawn=true;drawn++;}};canvas.getContext=()=>ctx;return canvas;};
 globalThis.document={createElement:makeCanvas};
 try{
  const c=makeCanvas().getContext('2d'),r=createCityRun649(),worlds=[r.world,...r.world.objects.filter(o=>o.type==='door').map(o=>createCityInterior649(o.district))];
  for(const w of worlds){
   for(let y=0;y<w.rows;y+=3)for(let x=0;x<w.cols;x+=3)cityTile650(c,w.terrain[y][x],x*25,y*25,25,x,y,w.interiorId??null);
   for(const b of w.buildings)cityBuilding650(c,b,{x:b.x*25,y:b.y*25},25);
   for(const o of w.objects)cityProp650(c,o,{x:o.x*25,y:o.y*25},25);
  }
  assert.ok(tileDrawn);assert.ok(painted>1000);assert.ok(drawn>500);
 }finally{if(before===undefined)delete globalThis.document;else globalThis.document=before;}
});


test('Build659 residents: 42 new individuals, safe physical placements, all native conversation paths and isolated repeat history',()=>{
 const r=createCityRun649(),w=r.world,worlds=[w,...w.objects.filter(o=>o.type==='door').map(o=>createCityInterior649(o.district))],ids=new Set(),roles=new Set(),species=new Set();
 let added=0,total=0;
 for(const world of worlds){
  const seen=flood(world,world.start,true),coords=new Set();
  for(const o of world.objects){
   const k=o.x+','+o.y;assert.ok(!coords.has(k),o.id);coords.add(k);if(o.type==='npc')total++;
   if(!o.resident659)continue;
   added++;assert.ok(!ids.has(o.id),o.id);ids.add(o.id);roles.add(o.role659);species.add(o.species659);assert.ok(seen.has(k),o.id);
   const run=createCityRun649();run.world=world;run.interiorId=world.interiorId??null;run.position={...world.start};
   assert.equal(cityInteract649(run,o).ok,false);assert.ok(cityRememberPosition649(run,o));assert.equal(cityTarget649(run,{x:o.x,y:o.y-1})?.id,o.id);
   assert.equal(cityInteract649(run,o).text,o.text);assert.equal(cityInteract649(run,o).text,o.repeat659);assert.equal(run.residentTalks659[o.resident659],2);assert.equal(run.quest,'unseen');assert.equal(run.archiveOpen,false);assert.deepEqual(run.clues,[]);
  }
 }
 assert.equal(added,42);assert.equal(total,83);assert.equal(ids.size,42);assert.equal(species.size,5);assert.ok(roles.size>=13);
 assert.deepEqual(createCityRun649().residentTalks659,{});
});
test('Build659 new residents never claim the necklace quest; contextual lines change only after existing event completion',()=>{
 const r=createCityRun649(),o=id=>r.world.objects.find(o=>o.id===id),talk=id=>{const a=o(id);assert.ok(cityRememberPosition649(r,a));return cityInteract649(r,a);};
 const first=talk('resident659:toma');assert.equal(r.quest,'unseen');assert.equal(first.ok,true);
 talk('npc:residence_w');assert.equal(r.quest,'accepted');talk('prop:park:root');assert.equal(r.quest,'found');
 talk('resident659:toma');assert.equal(r.quest,'found');talk('npc:residence_w');assert.equal(r.quest,'complete');
 assert.equal(talk('resident659:toma').text,o('resident659:toma').afterQuest659);
 const iris=o('resident659:iris');assert.equal(talk(iris.id).text,iris.text);assert.equal(r.archiveOpen,false);
 r.archiveOpen=true;assert.equal(talk(iris.id).text,iris.afterArchive659);
 assert.deepEqual(createCityRun649().residentTalks659,{});
});
test('Build659 visual profiles distinguish five species and occupational silhouettes',()=>{
 const r=createCityRun649(),worlds=[r.world,...r.world.objects.filter(o=>o.type==='door').map(o=>createCityInterior649(o.district))];
 const residents=worlds.flatMap(w=>w.objects.filter(o=>o.resident659)),appearances=residents.map(npcAppearance659);
 assert.equal(new Set(appearances.map(a=>a.species)).size,5);assert.equal(new Set(appearances.map(a=>[a.species,a.role,a.n].join(':'))).size,42);
 assert.ok(new Set(appearances.map(a=>a.coat)).size>=10);
 assert.equal(npcAppearance659({type:'gate',kind:'guardian'}).role,'guard');
});


test('Build660 guidance and guard halls: native door entry, both inspections, return and no economy or quest changes',()=>{
 const run=createCityRun649(),outside=run.world;
 for(const [id,name] of [['north_avenue','旅人案内所'],['south_avenue','衛兵詰所']]){
  const b=outside.buildings.find(b=>b.id===id&&b.door);assert.equal(b.label,name);assert.ok(flood(outside,outside.start,true).has(b.door.x+','+(b.door.y+1)));
  assert.equal(cityTarget649(run,{x:b.x,y:b.y}).id,b.door.id);assert.equal(cityInteract649(run,b.door).ok,false);assert.ok(cityRememberPosition649(run,b.door));assert.ok(cityInteract649(run,b.door).transition);
  const room=run.world,seen=flood(room,room.start);assert.equal(room.interiorId,id);assert.equal(room.objects.filter(o=>o.type==='inspect').length,2);
  for(const o of room.objects.filter(o=>o.type==='npc'||o.type==='inspect')){assert.ok(seen.has(o.x+','+o.y));assert.equal(cityInteract649(run,o).ok,false);assert.ok(cityRememberPosition649(run,o));const result=cityInteract649(run,o);assert.ok(result.ok);assert.ok(result.text.length>10);}
  const exit=room.objects.find(o=>o.type==='exit');assert.ok(cityRememberPosition649(run,exit));assert.ok(cityInteract649(run,exit).transition);assert.equal(run.world,outside);assert.equal(cityContact649(run,run.position),null);
 }
 assert.equal(run.quest,'unseen');assert.equal(run.archiveOpen,false);assert.deepEqual(run.clues,[]);assert.deepEqual(run.entered,['north_avenue','south_avenue']);assert.deepEqual(createCityRun649().entered,[]);
});
