import test from 'node:test';
import assert from 'node:assert/strict';
import {cityWorkshopQuote661,cityWorkshopApply661,cityWorkshopOptions661,cityWorkshopAllowed661} from '../src/chapterThree/CityWorkshop661.js';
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

const fixture661=()=>{
 const source={player:{gold:50000000,crystals:500},inventory:{abyssKeys:100},chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},equipment:[
  {id:'sword',name:'試験剣',slot:'weapon',rarity:'R',affixes:[{id:'atkPct',value:5,quality:'good',locked:true}]},
  {id:'shield',name:'試験盾',slot:'armor',rarity:'R',affixes:[]},
  {id:'ring',name:'試験指輪',slot:'accessory',rarity:'R',affixes:[{id:'hpPct',value:4,quality:'normal',locked:false}]}
 ]};
 const state=structuredClone(source),boot={state:source,preview634:true,city649:true},run=createCityRun649();
 const enter=slot=>{if(run.interiorId){const e=run.world.objects.find(o=>o.type==='exit');cityRememberPosition649(run,e);cityInteract649(run,e);}const door=run.world.objects.find(o=>o.id==='door:'+slot);assert.ok(cityRememberPosition649(run,door));assert.ok(cityInteract649(run,door).transition);};
 return {source,state,boot,run,enter};
};
test('Build661 three workshops use native physical contact; other residents retain dialogue',()=>{
 const {run,enter}=fixture661();for(const slot of ['weapon','armor','accessory']){enter(slot);const npc=run.world.objects.find(o=>o.id==='npc:inside:'+slot),prop=run.world.objects.find(o=>o.type==='inspect');
 for(const o of [npc,prop]){assert.equal(cityInteract649(run,o).ok,false);assert.ok(cityRememberPosition649(run,o));assert.equal(cityInteract649(run,o).workshop661,slot);}
 for(const o of run.world.objects.filter(o=>o.resident659)){assert.ok(cityRememberPosition649(run,o));assert.equal(cityInteract649(run,o).workshop661,undefined);}}
 enter('inn');const npc=run.world.objects.find(o=>o.type==='npc');cityRememberPosition649(run,npc);assert.equal(cityInteract649(run,npc).workshop661,undefined);
});
test('Build661 selected affix is appended once, exact three-currency debit, original untouched',()=>{
 const {source,state,boot,run,enter}=fixture661(),before=structuredClone(source);enter('weapon');const req={slot:'weapon',itemId:'sword',affixId:'critRate'},q=cityWorkshopQuote661(state,run,boot,req),first=state.equipment[0].affixes[0];
 assert.ok(q.ok&&q.affordable);assert.deepEqual(q.cost,{gold:2000000,crystals:20,abyssKeys:3});assert.equal(q.after,2);assert.deepEqual(state,source);assert.ok(cityWorkshopApply661(state,run,boot,req,q.signature).ok);
 assert.equal(state.equipment[0].affixes[0],first);assert.deepEqual(state.equipment[0].affixes[1],{id:'critRate',value:1,quality:'normal',locked:false});
 assert.equal(state.player.gold,48000000);assert.equal(state.player.crystals,480);assert.equal(state.inventory.abyssKeys,97);assert.equal(cityWorkshopApply661(state,run,boot,req,q.signature).ok,false);assert.deepEqual(source,before);
});
test('Build661 4 slots, duplicate/legendary/foreign effects, missing funds and accessory policy',()=>{
 const {state,boot,run,enter}=fixture661();enter('weapon');
 for(const id of ['atkPct','execution','captureRate','bad'])assert.equal(cityWorkshopQuote661(state,run,boot,{slot:'weapon',itemId:'sword',affixId:id}).ok,false);
 for(const id of ['critRate','critDamage','bossDamage']){const req={slot:'weapon',itemId:'sword',affixId:id},q=cityWorkshopQuote661(state,run,boot,req);assert.ok(q.ok&&q.affordable);assert.ok(cityWorkshopApply661(state,run,boot,req,q.signature).ok);}
 assert.equal(state.equipment[0].affixes.length,4);assert.equal(cityWorkshopQuote661(state,run,boot,{slot:'weapon',itemId:'sword',affixId:'normalDamage'}).reason,'full');
 enter('armor');const req={slot:'armor',itemId:'shield',affixId:'defPct'};
 for(const k of ['gold','crystals','abyssKeys']){const obj=k==='abyssKeys'?state.inventory:state.player,old=obj[k];obj[k]=0;const snapshot=structuredClone(state),q=cityWorkshopQuote661(state,run,boot,req);assert.ok(q.ok&&!q.affordable);assert.equal(cityWorkshopApply661(state,run,boot,req,q.signature).reason,'funds');assert.deepEqual(state,snapshot);obj[k]=old;}
 enter('accessory');const options=cityWorkshopOptions661(state,run,boot,'accessory','ring');assert.ok(options.some(a=>a.id==='captureRate'));assert.ok(!options.some(a=>a.id==='treasureSense'));assert.ok(!options.some(a=>a.id==='bossDamage'));
 const ar={slot:'accessory',itemId:'ring',affixId:'spdPct'},aq=cityWorkshopQuote661(state,run,boot,ar);assert.ok(cityWorkshopApply661(state,run,boot,ar,aq.signature).ok);
});
test('Build661 rejects live state, non-GM, shared item and stale confirmation',()=>{
 const {source,state,boot,run,enter}=fixture661();enter('armor');const req={slot:'armor',itemId:'shield',affixId:'hpPct'};
 assert.equal(cityWorkshopAllowed661(source,run,boot,'armor'),false);assert.equal(cityWorkshopQuote661(state,run,{...boot,city649:false},req).ok,false);assert.equal(cityWorkshopQuote661(state,run,boot,{...req,slot:'weapon'}).ok,false);
 const q=cityWorkshopQuote661(state,run,boot,req);assert.ok(q.ok);state.player.gold++;const snapshot=structuredClone(state);assert.equal(cityWorkshopApply661(state,run,boot,req,q.signature).reason,'stale');assert.deepEqual(state,snapshot);
 state.equipment[1]=source.equipment[1];assert.equal(cityWorkshopQuote661(state,run,boot,req).ok,false);
});
