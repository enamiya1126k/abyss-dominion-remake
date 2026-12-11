import test from 'node:test';
import assert from 'node:assert/strict';
import {createCityRun649,createCityInterior649,cityRememberPosition649,cityInteract649,cityContact649} from '../src/chapterThree/CityWorld649.js';
const flood=(w,start,excludeDoors=false)=>{
 const seen=new Set([start.x+','+start.y]),queue=[start],doors=new Set(excludeDoors?w.objects.filter(o=>o.type==='door'||o.type==='exit').map(o=>o.x+','+o.y):[]);
 for(let i=0;i<queue.length;i++)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=queue[i].x+dx,y=queue[i].y+dy,k=x+','+y;if(w.tiles[y]?.[x]===0&&!seen.has(k)&&!doors.has(k)){seen.add(k);queue.push({x,y})}}
 return seen;
};
test('curated town scenery never blocks entrances, return positions or outdoor interactions',()=>{
 const r=createCityRun649(),w=r.world,seen=flood(w,w.start),noDoors=flood(w,w.start,true),coords=new Set();
 assert.equal(w.cols,72);assert.equal(w.rows,72);assert.equal(w.buildings.filter(b=>b.door).length,14);
 for(const o of w.objects){const k=o.x+','+o.y;assert.ok(seen.has(k),o.id);assert.ok(!coords.has(k));coords.add(k);if(o.type!=='door')assert.ok(noDoors.has(k),o.id);}
 for(const b of w.buildings.filter(b=>b.door)){assert.ok(noDoors.has(b.door.x+','+(b.door.y+1)));assert.equal(w.tiles[b.door.y+1][b.door.x],0);for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)assert.equal(w.tiles[y][x],1);}
});
test('all 14 interior types have usable paths; archive opens from the portrait and survives re-entry only in this run',()=>{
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
 assert.equal(r.entered.length,14);const door=doors.find(o=>o.district==='memorial');assert.ok(cityRememberPosition649(r,door));assert.ok(cityInteract649(r,door).transition);assert.ok(r.world.archiveOpen);assert.ok(r.world.objects.some(o=>o.key==='record'));assert.equal(createCityRun649().archiveOpen,false);assert.equal(createCityInterior649('memorial').tiles[6][11],1);
});
