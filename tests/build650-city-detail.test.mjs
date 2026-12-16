import {ELVARD_FRAMES681,ELVARD_NATIVE_FRAMES683,ELVARD_IDLE683,elvardOffense683,elvardFrameUrl681,elvardIncoming681,elvardBroken681,elvardPhase681,elvardRegen681,elvardChooseAction681,elvardCommitAction681,elvardSubtitle681} from '../src/chapterThree/ElvardCombat681.js';
import {monsterSpriteUrl} from '../src/ui/MonsterVisual.js';
import {ELVARD681,cityGuardianRecord681,cityGuardianStatus681,cityGuardianPreview681,beginCityGuardian681,cancelCityGuardian681,settleCityGuardian681} from '../src/chapterThree/CityGuardian681.js';
import {duelReady450,makeDuelEnemy450} from '../src/practice/PracticeSnapshot450.js';
import {registerDuelSkills450,duelActionInfo450,chooseDuelAction450} from '../src/practice/PracticeAI450.js';
import test from 'node:test';
import {cityHospitalityQuote678,cityHospitalityApply678,cityHospitalityActions678,cityHospitalityJournal678,CITY_BREAD678,CITY_RUMORS678} from '../src/chapterThree/CityHospitality678.js';
import {calculatedStats} from '../src/models/Monster.js';
import {maxMp} from '../src/battle/SkillSystem.js';
import assert from 'node:assert/strict';
import {cityExchangeQuote662,cityExchangeApply662,cityTrainingOptions662,cityTrainingQuote662,cityTrainingApply662,citySupplyQuote664,citySupplyApply664,cityApplyFixtureReward677} from '../src/chapterThree/CityServices662.js';
import {cityWorkshopQuote661,cityWorkshopApply661,cityWorkshopOptions661,cityWorkshopAllowed661} from '../src/chapterThree/CityWorkshop661.js';
import {cityArtPalette658,cityTile650,cityBuilding650,cityProp650,npcAppearance659,createCityGround667,drawCityGround667,cityGeneratedSprite667,cityGeneratedRect667,cityGeneratedAssetPath668,cityGroundTerrain668,cityTextureRect669,cityGroundRevision669,cityFurnitureSpec669,cityFurnitureLayout669,CITY_ATLAS_ASSETS669,CITY_OUTDOOR_ATLASES670,cityOutdoorAtlasSpec670,cityOutdoorRect670,CITY_NPC_ATLASES671,cityNPCSpec671,cityNPCRect671,CITY_DETAIL_ATLASES672,cityDetailSpec672,cityDetailLayout672,cityDetailGroundRect672,CITY_INSPECT_ATLASES675,cityInspectSpec675,cityInspectRect675,cityPlazaAccent675,CITY_QUEST_ATLASES677,cityQuestArtSpec677,cityExitArtSpec677,cityExitRect677} from '../src/chapterThree/CityArt650.js';
import {createCityRun649,createCityInterior649,cityRememberPosition649,cityInteract649,cityContact649,cityTarget649,cityFixtureCells677,cityFixtureTarget677,cityFixtureJournal677,CITY_FIXTURE_QUESTS677,cityJournal680,cityRoadPreparation680,cityQuestDestinations682,cityQuestMarkers682,cityMapMarkup649,cityDistrict649,enterForest684,forestRegionActive684,forestRegionRecord684} from '../src/chapterThree/CityWorld649.js';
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
 assert.equal(added,42);assert.equal(total,84);assert.equal(ids.size,42);assert.equal(species.size,5);assert.ok(roles.size>=13);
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
test('Build679 slot unlock adds a random eligible normal affix once, preserves originals and debits exactly',()=>{
 const {source,state,boot,run,enter}=fixture661(),before=structuredClone(source);enter('weapon');const req={slot:'weapon',itemId:'sword',action:'unlock'},q=cityWorkshopQuote661(state,run,boot,req),first=state.equipment[0].affixes[0];
 assert.ok(q.ok&&q.affordable);assert.deepEqual(q.cost,{gold:2000000,crystals:20,abyssKeys:3});assert.equal(q.after,2);assert.deepEqual(state,source);
 assert.equal(cityWorkshopQuote661(state,run,boot,{...req,affixId:'critRate'}).ok,false);
 const result=cityWorkshopApply661(state,run,boot,req,q.signature);assert.ok(result.ok);assert.equal(state.equipment[0].affixes[0],first);assert.ok(q.candidates.some(a=>JSON.stringify(a)===JSON.stringify(result.affix)));assert.equal(result.affix.quality,'normal');assert.notEqual(result.affix.id,'atkPct');assert.notEqual(result.affix.id,'execution');
 assert.equal(state.player.gold,48000000);assert.equal(state.player.crystals,480);assert.equal(state.inventory.abyssKeys,97);assert.equal(cityWorkshopApply661(state,run,boot,req,q.signature).ok,false);assert.deepEqual(source,before);
});
test('Build679 four slots, upgrade existing effects beyond natural rolls, and all three currencies',()=>{
 const {state,boot,run,enter,source}=fixture661(),original=structuredClone(source);enter('weapon');
 const req={slot:'weapon',itemId:'sword',action:'upgrade',affixId:'atkPct'};
 for(const id of ['execution','captureRate','bad'])assert.equal(cityWorkshopQuote661(state,run,boot,{...req,affixId:id}).ok,false);
 const q=cityWorkshopQuote661(state,run,boot,req);assert.ok(q.ok);assert.deepEqual(q.cost,{crystals:10});assert.equal(q.affix.value,6);assert.ok(cityWorkshopApply661(state,run,boot,req,q.signature).ok);assert.equal(state.equipment[0].affixes[0].locked,true);assert.equal(state.equipment[0].affixes[0].quality,'good');assert.equal(state.player.crystals,490);assert.equal(state.player.gold,50000000);
 const unlock={slot:'weapon',itemId:'sword',action:'unlock'};for(let i=0;i<3;i++){const v=cityWorkshopQuote661(state,run,boot,unlock);assert.ok(v.ok&&v.affordable);assert.ok(cityWorkshopApply661(state,run,boot,unlock,v.signature).ok);}
 assert.equal(state.equipment[0].affixes.length,4);assert.equal(new Set(state.equipment[0].affixes.map(a=>a.id)).size,4);assert.equal(cityWorkshopQuote661(state,run,boot,unlock).reason,'full');
 state.equipment[0].affixes[0].value=15;const beyond=cityWorkshopQuote661(state,run,boot,req);assert.ok(beyond.ok);assert.equal(beyond.affix.value,16);assert.equal(beyond.maximum,null);assert.equal(beyond.cost.crystals,13);assert.ok(cityWorkshopApply661(state,run,boot,req,beyond.signature).ok);
 enter('armor');const ar={slot:'armor',itemId:'shield',action:'unlock'};
 for(const k of ['gold','crystals','abyssKeys']){const obj=k==='abyssKeys'?state.inventory:state.player,old=obj[k];obj[k]=0;const snapshot=structuredClone(state),v=cityWorkshopQuote661(state,run,boot,ar);assert.ok(v.ok&&!v.affordable);assert.equal(cityWorkshopApply661(state,run,boot,ar,v.signature).reason,'funds');assert.deepEqual(state,snapshot);obj[k]=old;}
 const aq=cityWorkshopQuote661(state,run,boot,ar);assert.ok(cityWorkshopApply661(state,run,boot,ar,aq.signature).ok);
 enter('accessory');state.equipment[2].affixes.push({id:'captureRate',value:11,quality:'rare',locked:false});const options=cityWorkshopOptions661(state,run,boot,'accessory','ring');assert.ok(options.some(a=>a.id==='captureRate'));
 const rr={slot:'accessory',itemId:'ring',action:'upgrade',affixId:'captureRate'},rq=cityWorkshopQuote661(state,run,boot,rr);assert.deepEqual(rq.cost,{crystals:30});assert.ok(cityWorkshopApply661(state,run,boot,rr,rq.signature).ok);const more=cityWorkshopQuote661(state,run,boot,rr);assert.equal(more.cost.crystals,39);assert.equal(more.affix.value,13);state.equipment[2].affixes[1].value=50;assert.equal(cityWorkshopQuote661(state,run,boot,rr).reason,'max');assert.deepEqual(source,original);
});
test('Build679 progressive fees are exact, slot and effect high-water history survives rerolls and room changes',()=>{
 const {state,source,boot,run,enter}=fixture661(),original=structuredClone(source);enter('weapon');state.player.crystals=1000000000;
 const req={slot:'weapon',itemId:'sword',action:'upgrade',affixId:'atkPct'};
 const fees=[10,13,17,22,29,38,49,63,82,107,138];let paid=0;
 for(const [count,fee] of fees.entries()){
  const q=cityWorkshopQuote661(state,run,boot,req);assert.equal(q.cost.crystals,fee);assert.equal(q.progress.count,count);assert.ok(cityWorkshopApply661(state,run,boot,req,q.signature).ok);paid+=fee;assert.equal(cityWorkshopApply661(state,run,boot,req,q.signature).reason,'stale');
 }
 assert.equal(state.equipment[0].affixes[0].value,16);assert.equal(state.player.crystals,1000000000-paid);
 enter('armor');enter('weapon');const i=state.equipment[0];i.affixes[0]={id:'critRate',value:5,quality:'normal',locked:false};
 const rerolled=cityWorkshopQuote661(state,run,boot,{...req,affixId:'critRate'});assert.equal(rerolled.progress.count,11);assert.equal(rerolled.cost.crystals,538);assert.equal(rerolled.maximum,95);
 i.affixes=[{id:'thunderDamage',value:20,quality:'normal',locked:false},{id:'atkPct',value:5,quality:'good',locked:false}];
 const moved=cityWorkshopQuote661(state,run,boot,req);assert.equal(moved.progress.count,11);assert.equal(moved.cost.crystals,180);
 assert.equal(cityWorkshopQuote661(state,run,boot,{...req,affixId:'thunderDamage'}).affix.value,21);
 const old=structuredClone(state);state.player.crystals=0;const unfunded=cityWorkshopQuote661(state,run,boot,req),hist=structuredClone(run.workshopUpgrade679);assert.ok(!unfunded.affordable);assert.equal(cityWorkshopApply661(state,run,boot,req,unfunded.signature).reason,'funds');assert.deepEqual(run.workshopUpgrade679,hist);assert.deepEqual(state.equipment,old.equipment);
 run.workshopUpgrade679=[{itemId:i.id,index:1,affixId:'atkPct',count:150}];assert.equal(cityWorkshopQuote661(state,run,boot,req).reason,'overflow');assert.deepEqual(source,original);
});
test('Build661 rejects live state, non-GM, shared item and stale confirmation',()=>{
 const {source,state,boot,run,enter}=fixture661();enter('armor');const req={slot:'armor',itemId:'shield',action:'unlock'};
 assert.equal(cityWorkshopAllowed661(source,run,boot,'armor'),false);assert.equal(cityWorkshopQuote661(state,run,{...boot,city649:false},req).ok,false);assert.equal(cityWorkshopQuote661(state,run,boot,{...req,slot:'weapon'}).ok,false);
 const q=cityWorkshopQuote661(state,run,boot,req);assert.ok(q.ok);state.player.gold++;const snapshot=structuredClone(state);assert.equal(cityWorkshopApply661(state,run,boot,req,q.signature).reason,'stale');assert.deepEqual(state,snapshot);
 state.equipment[1]=source.equipment[1];assert.equal(cityWorkshopQuote661(state,run,boot,req).ok,false);
});

const fixture662=()=>{
 const source={player:{gold:500000000,crystals:100},inventory:{abyssKeys:20},chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},monsters:[{id:'slime-test',speciesId:'slime',level:50,rank:1,skillProgress:{},equippedSkills:[]}],equipment:[]};
 const state=structuredClone(source),boot={state:source,preview634:true,city649:true},run=createCityRun649();
 const enter=slot=>{if(run.interiorId){const e=run.world.objects.find(o=>o.type==='exit');cityRememberPosition649(run,e);assert.ok(cityInteract649(run,e).transition);}const d=run.world.objects.find(o=>o.id==='door:'+slot);assert.ok(cityRememberPosition649(run,d));assert.ok(cityInteract649(run,d).transition);};
 return {source,state,boot,run,enter};
};
test('Build662 two services use contact at the owner and inspection, other NPCs remain normal',()=>{
 const {run,enter}=fixture662();
 for(const slot of ['exchange','nursery']){enter(slot);const npc=run.world.objects.find(o=>o.id==='npc:inside:'+slot),prop=run.world.objects.find(o=>o.type==='inspect');
 for(const o of [npc,prop]){assert.equal(cityInteract649(run,o).ok,false);assert.ok(cityRememberPosition649(run,o));assert.equal(cityInteract649(run,o).service662,slot);}
 for(const o of run.world.objects.filter(o=>o.resident659)){assert.ok(cityRememberPosition649(run,o));assert.equal(cityInteract649(run,o).service662,undefined);}}
});
test('Build662 exchange spread, exact debits, no duplicate settlement, shared 100 limit and fresh-run reset',()=>{
 const {source,state,boot,run,enter}=fixture662(),snapshot=structuredClone(source);enter('exchange');
 const buy={direction:'buy',quantity:10},q=cityExchangeQuote662(state,run,boot,buy);assert.ok(q.ok&&q.affordable);assert.deepEqual(q.after,{gold:490000000,crystals:110});assert.deepEqual(state,source);
 assert.ok(cityExchangeApply662(state,run,boot,buy,q.signature).ok);assert.equal(cityExchangeApply662(state,run,boot,buy,q.signature).reason,'stale');
 const sell={direction:'sell',quantity:10},v=cityExchangeQuote662(state,run,boot,sell);assert.ok(cityExchangeApply662(state,run,boot,sell,v.signature).ok);assert.equal(state.player.gold,495000000);assert.equal(state.player.crystals,100);assert.equal(run.exchangeUsed662,20);
 enter('nursery');enter('exchange');assert.equal(cityExchangeQuote662(state,run,boot,{direction:'buy',quantity:81}).reason,'limit');
 const last={direction:'buy',quantity:80},l=cityExchangeQuote662(state,run,boot,last);assert.ok(cityExchangeApply662(state,run,boot,last,l.signature).ok);assert.equal(cityExchangeQuote662(state,run,boot,buy).reason,'limit');assert.equal(createCityRun649().exchangeUsed662,undefined);assert.deepEqual(source,snapshot);
});
test('Build662 exchange rejects malformed amounts, insufficient funds, overflow and unisolated calls',()=>{
 const {state,boot,run,enter,source}=fixture662();enter('exchange');const req={direction:'buy',quantity:1};
 for(const quantity of [0,-1,1.1,NaN,Infinity,101,'1'])assert.equal(cityExchangeQuote662(state,run,boot,{...req,quantity}).ok,false);
 state.player.gold=0;const q=cityExchangeQuote662(state,run,boot,req),before=structuredClone(state);assert.ok(q.ok&&!q.affordable);assert.equal(cityExchangeApply662(state,run,boot,req,q.signature).reason,'funds');assert.deepEqual(state,before);
 state.player.gold=Number.MAX_SAFE_INTEGER;assert.equal(cityExchangeQuote662(state,run,boot,{direction:'sell',quantity:1}).reason,'overflow');assert.equal(cityExchangeQuote662(source,run,boot,req).ok,false);assert.equal(cityExchangeQuote662(state,run,{...boot,city649:false},req).ok,false);
});
test('Build679 exchange sells inventory at half the shop buy price; shared limit and no live mutation',()=>{
 const {state,source,boot,run,enter}=fixture662(),before=structuredClone(source);enter('exchange');state.inventory.captureCrystals=5;
 const req={direction:'sellCapture',quantity:2},q=cityExchangeQuote662(state,run,boot,req);assert.ok(q.ok&&q.affordable);assert.equal(q.gold,250000);assert.equal(q.after.captureCrystals,3);assert.ok(cityExchangeApply662(state,run,boot,req,q.signature).ok);assert.equal(cityExchangeApply662(state,run,boot,req,q.signature).reason,'stale');
 const key={direction:'sellKey',quantity:3},v=cityExchangeQuote662(state,run,boot,key);assert.equal(v.gold,3000000);assert.ok(cityExchangeApply662(state,run,boot,key,v.signature).ok);assert.equal(state.inventory.abyssKeys,17);assert.equal(state.player.gold,503250000);assert.equal(run.exchangeUsed662,5);assert.equal(state.player.crystals,100);
 const bad={direction:'sellCapture',quantity:4},w=cityExchangeQuote662(state,run,boot,bad);assert.ok(w.ok&&!w.affordable);assert.equal(cityExchangeApply662(state,run,boot,bad,w.signature).reason,'funds');assert.equal(cityExchangeQuote662(state,run,boot,{direction:'sellKey',quantity:96}).reason,'limit');assert.deepEqual(source,before);
});
test('Build662 training preserves loadout and use count, obeys existing skill curve and never changes source',()=>{
 const {source,state,boot,run,enter}=fixture662(),snapshot=structuredClone(source);enter('nursery');
 const m=state.monsters[0],skills=cityTrainingOptions662(state,run,boot,m.id);assert.ok(skills.length>0);
 const req={monsterId:m.id,skillId:skills[0].id};m.skillProgress[req.skillId]={level:1,exp:50,uses:7};const q=cityTrainingQuote662(state,run,boot,req);
 assert.ok(q.ok&&q.affordable);assert.equal(q.amount,100);assert.equal(q.after.level,2);assert.equal(q.after.exp,50);assert.equal(q.after.uses,7);assert.deepEqual(q.cost,{gold:1000000,crystals:5});
 assert.ok(cityTrainingApply662(state,run,boot,req,q.signature).ok);assert.deepEqual(m.equippedSkills,[]);assert.equal(m.skillProgress[req.skillId].uses,7);assert.equal(state.player.gold,499000000);assert.equal(state.player.crystals,95);assert.equal(cityTrainingApply662(state,run,boot,req,q.signature).reason,'stale');assert.deepEqual(source,snapshot);
});
test('Build662 training caps at Lv10, prorates final step, rejects unknown skills and missing funds',()=>{
 const {source,state,boot,run,enter}=fixture662();enter('nursery');const m=state.monsters[0],id=cityTrainingOptions662(state,run,boot,m.id)[0].id,req={monsterId:m.id,skillId:id};
 assert.equal(cityTrainingQuote662(state,run,boot,{...req,skillId:'not-a-skill'}).reason,'skill');
 m.skillProgress[id]={level:9,exp:2225,uses:99};const q=cityTrainingQuote662(state,run,boot,req);assert.equal(q.amount,15);assert.deepEqual(q.cost,{gold:150000,crystals:1});assert.equal(q.after.level,10);assert.equal(q.after.exp,0);
 state.player.crystals=0;const noFunds=cityTrainingQuote662(state,run,boot,req),before=structuredClone(state);assert.equal(cityTrainingApply662(state,run,boot,req,noFunds.signature).reason,'funds');assert.deepEqual(state,before);
 state.player.crystals=1;const v=cityTrainingQuote662(state,run,boot,req);assert.ok(cityTrainingApply662(state,run,boot,req,v.signature).ok);assert.equal(cityTrainingQuote662(state,run,boot,req).reason,'max');
 state.monsters[0]=source.monsters[0];assert.equal(cityTrainingQuote662(state,run,boot,req).ok,false);
});

test('Build663 bakery delivery: physical contact, no sequence skipping, reporting exactly once, fresh-run reset and independent quests',()=>{
 const run=createCityRun649();
 const touch=id=>{const o=run.world.objects.find(o=>o.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));const result=cityInteract649(run,o);assert.ok(result.ok);return result;};
 const enter=id=>{if(run.interiorId)touch('exit:'+run.interiorId);assert.ok(touch('door:'+id).transition);};
 const board=()=>{enter('north_avenue');return touch('prop:inside:north_avenue:notice').text;};
 assert.match(board(),/焼きたての届け物：未発見/);assert.equal(run.delivery663,'unseen');
 enter('residence_e');touch('npc:inside:residence_e');assert.equal(run.delivery663,'unseen');
 enter('west_market');const owner=run.world.objects.find(o=>o.id==='npc:inside:west_market');
 assert.equal(cityInteract649(run,owner).ok,false);assert.equal(run.delivery663,'unseen');
 touch('prop:inside:west_market:oven');assert.equal(run.delivery663,'unseen');
 assert.match(touch(owner.id).text,/依頼開始/);assert.equal(run.delivery663,'carrying');
 assert.doesNotMatch(touch(owner.id).text,/依頼完了/);assert.equal(run.delivery663,'carrying');
 assert.match(board(),/配達中・東住宅街の民家/);
 enter('residence_e');assert.match(touch('npc:inside:residence_e').text,/依頼更新/);assert.equal(run.delivery663,'delivered');
 assert.doesNotMatch(touch('npc:inside:residence_e').text,/依頼更新/);assert.match(board(),/報告待ち/);
 enter('west_market');assert.match(touch(owner.id).text,/依頼完了/);assert.equal(run.delivery663,'complete');
 assert.doesNotMatch(touch(owner.id).text,/依頼完了/);assert.match(board(),/焼きたての届け物：完了/);
 assert.equal(run.quest,'unseen');assert.equal(run.archiveOpen,false);assert.deepEqual(run.clues,[]);
 assert.equal(createCityRun649().delivery663,'unseen');
});

test('Build664 supplies: physical access, exact purchase, original save untouched, stock shared across visits',()=>{
 const {source,state,boot,run,enter}=fixture662(),snapshot=structuredClone(source);enter('east_market');
 for(const id of ['npc:inside:east_market','prop:inside:east_market:cargo']){
  const o=run.world.objects.find(o=>o.id===id);assert.ok(o);run.position={...run.world.start};assert.equal(cityInteract649(run,o).ok,false);
  assert.ok(cityRememberPosition649(run,o));assert.equal(cityInteract649(run,o).service662,'east_market');
 }
 const req={item:'abyssKeys',quantity:3},q=citySupplyQuote664(state,run,boot,req);
 assert.ok(q.ok&&q.affordable);assert.equal(q.cost,6000000);assert.equal(q.remaining,10);assert.deepEqual(state,source);
 assert.ok(citySupplyApply664(state,run,boot,req,q.signature).ok);assert.equal(state.player.gold,494000000);assert.equal(state.inventory.abyssKeys,23);
 assert.equal(citySupplyApply664(state,run,boot,req,q.signature).reason,'stale');
 for(const [item,price] of [['potions',50000],['captureCrystals',250000]]){
  const r={item,quantity:2},v=citySupplyQuote664(state,run,boot,r);assert.equal(v.cost,price*2);assert.ok(citySupplyApply664(state,run,boot,r,v.signature).ok);assert.equal(state.inventory[item],2);
 }
 enter('inn');assert.equal(citySupplyQuote664(state,run,boot,req).reason,'locked');enter('east_market');
 assert.equal(citySupplyQuote664(state,run,boot,{...req,quantity:8}).reason,'limit');
 const last={...req,quantity:7},l=citySupplyQuote664(state,run,boot,last);assert.ok(citySupplyApply664(state,run,boot,last,l.signature).ok);
 assert.equal(citySupplyQuote664(state,run,boot,req).reason,'limit');assert.equal(createCityRun649().supplyUsed664,undefined);assert.deepEqual(source,snapshot);
});
test('Build664 supplies reject malformed item and quantity, insufficient gold, overflow and shared inventory',()=>{
 const {source,state,boot,run,enter}=fixture662();enter('east_market');const req={item:'abyssKeys',quantity:1};
 for(const item of ['gold','constructor','__proto__',null])assert.equal(citySupplyQuote664(state,run,boot,{...req,item}).reason,'item');
 for(const quantity of [0,-1,1.1,NaN,Infinity,11,'1'])assert.equal(citySupplyQuote664(state,run,boot,{...req,quantity}).reason,'quantity');
 assert.equal(citySupplyQuote664(source,run,boot,req).reason,'locked');assert.equal(citySupplyQuote664({...state,inventory:source.inventory},run,boot,req).reason,'locked');
 assert.equal(citySupplyQuote664(state,run,{...boot,preview634:false},req).reason,'locked');
 state.player.gold=0;const q=citySupplyQuote664(state,run,boot,req),before=structuredClone(state);assert.ok(q.ok&&!q.affordable);
 assert.equal(citySupplyApply664(state,run,boot,req,q.signature).reason,'funds');assert.deepEqual(state,before);
 state.inventory.abyssKeys=Number.MAX_SAFE_INTEGER;assert.equal(citySupplyQuote664(state,run,boot,req).reason,'overflow');
});
test('Build664 harbor rumor: inn clue only after tavern lead, no repeated completion, isolated journal',()=>{
 const {run,enter}=fixture662();
 const touch=id=>{const o=run.world.objects.find(o=>o.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));const result=cityInteract649(run,o);assert.ok(result.ok);return result;};
 enter('inn');touch('prop:inside:inn:guestbook');assert.equal(run.rumor664,'unseen');
 enter('tavern');const notice=run.world.objects.find(o=>o.id==='prop:inside:tavern:notice');assert.equal(cityInteract649(run,notice).ok,false);
 assert.match(touch(notice.id).text,/情報収集開始/);assert.equal(run.rumor664,'heard');assert.doesNotMatch(touch('npc:inside:tavern').text,/情報収集完了/);
 enter('north_avenue');assert.match(touch('prop:inside:north_avenue:notice').text,/港からの噂：調査中/);
 enter('inn');assert.match(touch('npc:inside:inn').text,/宿帳/);assert.equal(run.rumor664,'heard');
 assert.match(touch('prop:inside:inn:guestbook').text,/情報更新/);assert.equal(run.rumor664,'verified');assert.doesNotMatch(touch('prop:inside:inn:guestbook').text,/情報更新/);
 enter('tavern');assert.match(touch('npc:inside:tavern').text,/情報収集完了/);assert.equal(run.rumor664,'complete');assert.doesNotMatch(touch(notice.id).text,/情報収集完了/);
 enter('north_avenue');assert.match(touch('prop:inside:north_avenue:notice').text,/港からの噂：完了/);
 assert.equal(run.quest,'unseen');assert.equal(run.delivery663,'unseen');assert.equal(run.archiveOpen,false);assert.deepEqual(run.clues,[]);assert.equal(createCityRun649().rumor664,'unseen');
});

test('Build665 sealed chapel: four distinct evidence items, priest permission, physical reveal and re-entry',()=>{
 const {run,enter}=fixture662();
 const touch=id=>{const o=run.world.objects.find(o=>o.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));const v=cityInteract649(run,o);assert.ok(v.ok);return v;};
 const record='prop:inside:church:prayer_record',altar='prop:inside:church:altar',painting='prop:inside:church:painting',priest='npc:inside:church';
 const board=()=>{enter('north_avenue');return touch('prop:inside:north_avenue:notice').text;};
 assert.doesNotMatch(board(),/封じられた祈り/);
 enter('church');assert.equal(run.world.tiles[4][18],1);assert.ok(!flood(run.world,run.world.start).has('20,2'));assert.ok(!run.world.objects.some(o=>o.id===record));
 assert.equal(cityInteract649(run,{id:record}).ok,false);
 assert.match(touch(priest).text,/調査開始/);assert.equal(run.history665,'researching');
 assert.match(touch(altar).text,/1 \/ 4/);assert.match(touch(altar).text,/1 \/ 4/);assert.match(touch(painting).text,/2 \/ 4/);
 assert.equal(run.world.tiles[4][18],1);assert.doesNotMatch(touch(priest).text,/史料照合完了/);
 enter('library');touch('prop:inside:library:shelf');assert.match(touch('prop:inside:library:chronicle').text,/3 \/ 4/);
 assert.match(board(),/封じられた祈り：史料調査 3\/4/);
 enter('memorial');touch('prop:inside:memorial:portrait');assert.match(touch('prop:inside:memorial:record').text,/4 \/ 4/);
 enter('church');touch(altar);assert.equal(run.world.tiles[4][18],1);
 assert.match(touch(priest).text,/史料照合完了/);assert.equal(run.history665,'authorized');
 assert.match(touch(altar).text,/隠し区画発見/);assert.equal(run.history665,'opened');assert.equal(run.world.tiles[4][18],0);
 const secret=run.world.objects.find(o=>o.id===record);assert.ok(secret);assert.ok(flood(run.world,run.world.start).has(secret.x+','+secret.y));assert.equal(cityInteract649(run,secret).ok,false);
 touch(altar);assert.equal(run.world.objects.filter(o=>o.id===record).length,1);
 enter('library');enter('church');assert.equal(run.world.tiles[4][18],0);assert.match(touch(record).text,/調査完了/);assert.equal(run.history665,'complete');assert.doesNotMatch(touch(record).text,/調査完了/);
 assert.match(board(),/封じられた祈り：完了/);enter('church');assert.equal(run.world.objects.filter(o=>o.id===record).length,1);
 assert.equal(run.quest,'unseen');assert.equal(run.delivery663,'unseen');assert.equal(run.rumor664,'unseen');
 assert.equal(createCityRun649().history665,'unseen');assert.equal(createCityInterior649('church').tiles[4][18],1);
});
test('Build665 evidence collected before meeting priest still works and does not duplicate clues',()=>{
 const {run,enter}=fixture662();
 const touch=id=>{const o=run.world.objects.find(o=>o.id===id);assert.ok(o);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 enter('memorial');touch('prop:inside:memorial:portrait');touch('prop:inside:memorial:record');
 enter('library');touch('prop:inside:library:chronicle');
 enter('church');touch('prop:inside:church:painting');touch('prop:inside:church:altar');assert.equal(run.history665,'unseen');
 assert.match(touch('npc:inside:church').text,/史料照合完了/);assert.equal(run.history665,'authorized');
 assert.match(touch('prop:inside:church:altar').text,/隠し区画発見/);
 assert.equal(run.clues.filter(id=>id==='prop:inside:church:altar').length,1);
});

test('Build666 exterior discoveries: six visible objects, physical contact, independent log, and one-time cache reveal',()=>{
 const {run,enter}=fixture662(),world=run.world;
 const touch=id=>{const o=run.world.objects.find(o=>o.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));const v=cityInteract649(run,o);assert.ok(v.ok);return v;};
 const id=k=>'discovery666:'+k,cache=id('garden_cache'),otto='resident659:otto';
 const book=()=>{enter('north_avenue');const v=touch('prop:inside:north_avenue:guestbook').text;touch('exit:north_avenue');return v;};
 assert.equal(world.objects.filter(o=>o.discovery666).length,6);assert.ok(!world.objects.some(o=>o.id===cache));
 const seen=flood(world,world.start,true);for(const o of world.objects.filter(o=>o.discovery666)){assert.ok(seen.has(o.x+','+o.y));assert.equal(cityTarget649(run,{x:o.x,y:o.y}).id,o.id);}
 assert.match(book(),/街の発見記録.*0 \/ 7/);
 assert.equal(cityInteract649(run,{id:id('park_box')}).ok,false);
 assert.match(touch(id('park_box')).text,/若葉の木札/);assert.doesNotMatch(touch(id('park_box')).text,/発見記録/);assert.equal(run.discoveries666.length,1);
 assert.match(touch('resident659:lino').text,/若葉の木札/);
 touch(id('paving'));assert.match(touch(otto).text,/仕事の証/);assert.equal(run.cacheRevealed666,false);
 touch(id('plaza_bowl'));assert.match(touch('resident659:puru').text,/水の木札/);touch(otto);assert.equal(run.cacheRevealed666,false);
 assert.match(touch(id('garden_tag')).text,/石工オット/);assert.match(book(),/旅人の木札：3 \/ 3/);
 assert.match(touch(otto).text,/新しい発見/);assert.ok(run.cacheRevealed666);assert.equal(world.objects.filter(o=>o.id===cache).length,1);
 assert.doesNotMatch(touch(otto).text,/新しい発見/);assert.equal(world.objects.filter(o=>o.id===cache).length,1);
 assert.ok(flood(world,world.start,true).has('22,64'));assert.equal(cityInteract649(run,{id:cache}).ok,false);
 assert.match(touch(cache).text,/アウレシアの記念章/);assert.doesNotMatch(touch(cache).text,/発見記録/);
 touch(id('offering'));assert.match(touch('resident659:garm').text,/同じように手を合わせる/);
 touch(id('road_sign'));assert.match(touch('resident659:vein').text,/旅人が迷わない/);
 assert.match(book(),/街の発見記録.*7 \/ 7/);assert.match(touch(otto).text,/記念章を見つけた/);
 assert.equal(new Set(run.discoveries666).size,7);assert.equal(run.quest,'unseen');assert.equal(run.delivery663,'unseen');assert.equal(run.rumor664,'unseen');assert.equal(run.history665,'unseen');assert.deepEqual(run.clues,[]);
 const fresh=createCityRun649();assert.deepEqual(fresh.discoveries666,[]);assert.equal(fresh.cacheRevealed666,false);assert.ok(!fresh.world.objects.some(o=>o.id===cache));
});

test('Build667: chunk reuse, overview memory limit and room-change invalidation',()=>{
 const before=globalThis.document;let creations=0,mainDraws=0;
 globalThis.document={createElement(){creations++;const a={width:0,height:0};a.getContext=()=>({fillRect(){},drawImage(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){}});return a;}};
 try{
  const c={drawImage(a,x,y,w,h){assert.ok(a.width>0&&a.height>0&&w>0&&h>0);assert.ok([x,y,w,h].every(Number.isFinite));mainDraws++;}};
  const world=createCityRun649().world,cache=createCityGround667(),box={minX:28,minY:25,maxX:44,maxY:49},p=(x,y)=>({x:x*32+.4,y:y*32+.6});
  drawCityGround667(c,world,p,32,box,cache);
  assert.equal(mainDraws,12);assert.equal(cache.chunks.size,12);const count=creations;
  drawCityGround667(c,world,p,32,box,cache);assert.equal(creations,count);assert.equal(mainDraws,24);
  drawCityGround667(c,world,(x,y)=>({x:x*12,y:y*12}),12,{minX:0,minY:0,maxX:71,maxY:71},cache);
  assert.equal(cache.source,16);assert.equal(cache.chunks.size,81);
  assert.ok([...cache.chunks.values()].every(a=>a.width<=128&&a.height<=128));
  const room=createCityInterior649('memorial'),area={minX:0,minY:0,maxX:room.cols-1,maxY:room.rows-1};
  drawCityGround667(c,room,p,32,area,cache);assert.equal(cache.world,room);const old=[...cache.chunks.values()][0];
  room.archiveOpen=true;room.terrain[6][11]='stone';drawCityGround667(c,room,p,32,area,cache);
  assert.notEqual([...cache.chunks.values()][0],old);assert.ok(cache.chunks.size<=32);
 }finally{if(before===undefined)delete globalThis.document;else globalThis.document=before;}
});

test('Build668: generated sprites use original door and foot anchors, ten exterior asset types',()=>{
 const w=createCityRun649().world,by=id=>w.buildings.find(b=>b.id===id);
 const house=by('residence_w'),inn=by('inn'),tree=by('tree:0'),basin=by('fountain-basin');
 assert.equal(cityGeneratedSprite667(house),'cottage');assert.equal(cityGeneratedSprite667(inn),'inn');
 assert.equal(cityGeneratedSprite667(tree),'tree');assert.equal(cityGeneratedSprite667(basin),'fountain');
 assert.equal(cityGeneratedSprite667({...house,room658:'inn'}),null);assert.equal(cityGeneratedSprite667(by('exchange')),null);
 for(const [b,name,iw,ih] of [[house,'cottage',144,136],[inn,'inn',160,134],[tree,'tree',72,73],[basin,'fountain',96,88]]){
  const s=32,p={x:b.x*s,y:b.y*s},r=cityGeneratedRect667(b,p,s,name,iw,ih);
  assert.ok(Object.values(r).every(Number.isFinite));assert.ok(r.w>0&&r.h>0);
  if(b.door){assert.ok(Math.abs(r.x+r.w/2-(b.door.x+.5)*s)<.001);assert.ok(r.y+r.h>=b.door.y*s&&r.y+r.h<(b.door.y+1)*s);}
  else assert.ok(Math.abs(r.x+r.w/2-(b.x+b.w/2)*s)<.001);
  assert.ok(Math.abs(r.w/r.h-iw/ih)<.001);
 }
});

test('Build668: six new exterior sprites use verified asset dimensions and retain original door/ground collision geometry',()=>{
 const world=createCityRun649().world,by=id=>world.buildings.find(b=>b.id===id);
 const cases=[['weapon','forge',160,148],['armor','armory',160,156],['accessory','jeweler',160,153],['church','church',151,160],['library','library',160,134],['tavern','tavern',160,155]];
 for(const [id,name,iw,ih] of cases){
  const b=by(id);assert.ok(b);assert.equal(cityGeneratedSprite667(b),name);
  assert.equal(cityGeneratedAssetPath668(name),'../../assets/chapter-three/aurecia668/'+name+'.webp');
  assert.equal(cityGeneratedSprite667({...b,room658:id}),null);
  const scale=32,r=cityGeneratedRect667(b,{x:b.x*scale,y:b.y*scale},scale,name,iw,ih);
  assert.ok(Object.values(r).every(Number.isFinite));assert.ok(r.w>0&&r.h>0);
  assert.ok(Math.abs(r.x+r.w/2-(b.door.x+.5)*scale)<.001);
  assert.ok(r.y+r.h>=b.door.y*scale&&r.y+r.h<(b.door.y+1)*scale);
  assert.equal(world.terrain[b.y][b.x],'foundation');
  assert.equal(cityGroundTerrain668(world,b.x,b.y),'grass');
  assert.equal(world.terrain[b.y][b.x],'foundation');
  assert.equal(world.tiles[b.y][b.x],1);
  assert.equal(world.tiles[b.door.y][b.door.x],0);
 }
 const newFacade=by('exchange');assert.equal(cityGroundTerrain668(world,newFacade.x,newFacade.y),'grass');
 assert.equal(cityGeneratedAssetPath668('cottage'),'../../assets/chapter-three/aurecia667/cottage.webp');
 assert.equal(cityGroundTerrain668({terrain:[['foundation']],indoors:true,buildings:[]},0,0),'foundation');
});

test('Build669: terrain atlas coordinates align to world tiles and invalidate fallback chunks on image load',()=>{
 assert.deepEqual(CITY_ATLAS_ASSETS669,['terrain','furniture-a','furniture-b']);
 for(const [t,col] of [['grass',0],['garden',0],['road',1],['plaza',1],['market',1],['stone',1],['wood',2]]){
  assert.deepEqual(cityTextureRect669(t,0,0),[col*80,0,40,40]);
  assert.deepEqual(cityTextureRect669(t,1,1),[col*80+40,40,40,40]);
  assert.deepEqual(cityTextureRect669(t,2,2),cityTextureRect669(t,0,0));
  assert.deepEqual(cityTextureRect669(t,-1,-1),cityTextureRect669(t,1,1));
 }
 for(const t of ['wall','foundation','carpet','unknown'])assert.equal(cityTextureRect669(t,0,0),null);
 assert.notEqual(cityGroundRevision669({},false),cityGroundRevision669({},true));
 assert.notEqual(cityGroundRevision669({archiveOpen:true},true),cityGroundRevision669({},true));
 assert.notEqual(cityGroundRevision669({prayerOpen665:true},true),cityGroundRevision669({},true));
});
test('Build669: generated furniture retains existing room footprints and all six atlas cells stay in bounds',()=>{
 const outside=createCityRun649().world,seen=new Set();
 for(const b of outside.buildings)assert.equal(cityFurnitureSpec669(b),null);
 for(const door of outside.objects.filter(o=>o.type==='door')){
  const room=createCityInterior649(door.district);
  for(const b of room.buildings){
   const spec=cityFurnitureSpec669(b);if(!spec)continue;
   seen.add(b.kind==='barrels'?'crates':b.kind);
   const [x,y,w,h]=spec.rect;assert.ok(x>=0&&y>=0&&x+w<=240&&y+h<=80);
   const p={x:b.x*32,y:b.y*32},rects=cityFurnitureLayout669(b,p,32);assert.ok(rects.length);
   for(const r of rects){assert.ok(Object.values(r).every(Number.isFinite));assert.ok(r.w>0&&r.h>0);assert.ok(r.x>=p.x&&r.x+r.w<=p.x+b.w*32+.001);assert.ok(Math.abs(r.y+r.h-(p.y+(b.h-.06)*32))<.001);}
   for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)assert.equal(room.tiles[y][x],1);
  }
 }
 assert.deepEqual([...seen].sort(),['altar','bed','counter','crates','shelf','table']);
});

test('Build670: all sixteen facility entrances have generated exteriors, with nine new atlas cells',()=>{
 const world=createCityRun649().world,facades=world.buildings.filter(b=>b.door);
 assert.equal(facades.length,16);
 assert.deepEqual(CITY_OUTDOOR_ATLASES670,['outdoor-a','outdoor-b','outdoor-c']);
 assert.ok(facades.every(b=>cityGeneratedSprite667(b)||cityOutdoorAtlasSpec670(b)));
 const added=facades.filter(b=>cityOutdoorAtlasSpec670(b));
 assert.deepEqual(added.map(b=>b.kind).sort(),['bakery','exchange','farm','guardhall','guidehall','memorial','shop']);
 const specs=new Set(),seen=new Set();
 for(const b of world.buildings){
  const spec=cityOutdoorAtlasSpec670(b);if(!spec)continue;seen.add(b.kind);
  const [x,y,w,h]=spec.rect;assert.ok([x,y,w,h].every(Number.isFinite));assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=336&&y+h<=112);
  specs.add(spec.atlas+':'+spec.rect.join(','));
  const s=32,p={x:b.x*s,y:b.y*s},r=cityOutdoorRect670(b,p,s);
  assert.ok(Object.values(r).every(Number.isFinite));assert.ok(r.w>0&&r.h>0);assert.ok(Math.abs(r.w/r.h-w/h)<.001);
  if(b.door){
   assert.ok(Math.abs(r.x+r.w/2-(b.door.x+.5)*s)<.001);
   assert.ok(r.y+r.h>=b.door.y*s&&r.y+r.h<(b.door.y+1)*s);
   assert.equal(cityGroundTerrain668(world,b.x,b.y),'grass');assert.equal(world.terrain[b.y][b.x],'foundation');assert.equal(world.tiles[b.y][b.x],1);assert.equal(world.tiles[b.door.y][b.door.x],0);
  }else{
   assert.ok(Math.abs(r.x+r.w/2-(b.x+b.w/2)*s)<.001);assert.ok(Math.abs(r.y+r.h-(b.y+b.h)*s)<.001);
  }
 }
 assert.equal(specs.size,9);assert.equal(seen.size,9);
 for(const door of world.objects.filter(o=>o.type==='door')){
  const inside=createCityInterior649(door.district);for(const b of inside.buildings)assert.equal(cityOutdoorAtlasSpec670(b),null);
 }
 assert.equal(cityOutdoorAtlasSpec670({kind:'shop'}),null);
 assert.equal(cityOutdoorRect670({kind:'tree'},{x:0,y:0},32),null);
});

test('Build671: all residents and gates receive a bounded generated sprite without changing their world coordinates',()=>{
 const outside=createCityRun649().world,worlds=[outside,...outside.objects.filter(o=>o.type==='door').map(o=>createCityInterior649(o.district))];
 const original=worlds.flatMap(w=>w.objects).filter(o=>o.type==='npc'||o.type==='gate'),seen=new Set();
 assert.equal(original.filter(o=>o.type==='npc').length,84);
 assert.deepEqual(CITY_NPC_ATLASES671,['npc-0','npc-1','npc-2','npc-3']);
 for(const o of original){
  const before=JSON.stringify(o),spec=cityNPCSpec671(o),appearance=npcAppearance659(o);
  assert.ok(spec);assert.equal(spec.species,appearance.species);assert.equal(spec.role,appearance.role);
  assert.ok(spec.index>=0&&spec.index<16);seen.add(spec.index);
  const [x,y,w,h]=spec.rect;assert.ok(x>=0&&y>=0&&x+w<=144&&y+h<=44);assert.equal(w,36);assert.equal(h,44);
  const p={x:o.x*32,y:o.y*32},r=cityNPCRect671(o,p,32);
  assert.ok(Object.values(r).every(Number.isFinite));assert.ok(r.w>0&&r.h>0);
  assert.ok(Math.abs(r.x+r.w/2-(p.x+16))<.001);assert.ok(Math.abs(r.y+r.h-(p.y+32*.97))<.001);
  assert.equal(JSON.stringify(o),before);
 }
 assert.ok(seen.size>=10);
 const roles=['guard','smith','merchant','scholar','priest','farmer','traveler','elder','resident','child','tavern','baker'];
 for(const [i,role] of roles.entries())assert.equal(cityNPCSpec671({type:'npc',species659:'human',role659:role}).index,i);
 for(const [i,species] of ['beast','horned','lizard','slime'].entries())assert.equal(cityNPCSpec671({type:'npc',species659:species,role659:'merchant'}).index,12+i);
 assert.equal(cityNPCSpec671({type:'inspect',kind:'slime'}),null);assert.equal(cityNPCRect671({type:'door'}, {x:0,y:0},32),null);
 assert.equal(cityNPCSpec671({type:'gate',kind:'guardian'}).index,0);
});

test('Build672: all town scenery and room fixtures have generated asset coverage; native collision geometry is unchanged',()=>{
 const outside=createCityRun649().world,worlds=[outside,...outside.objects.filter(o=>o.type==='door').map(o=>createCityInterior649(o.district))];
 assert.deepEqual(CITY_DETAIL_ATLASES672,['detail-0','detail-1','detail-2','detail-3']);
 const covered=new Set();
 for(const w of worlds){
  const original=JSON.stringify({tiles:w.tiles,terrain:w.terrain,objects:w.objects,buildings:w.buildings});
  for(const b of w.buildings){
   const spec=cityDetailSpec672(b);
   assert.ok(spec||cityOutdoorAtlasSpec670(b)||cityGeneratedSprite667(b)||cityFurnitureSpec669(b),'missing generated asset '+b.kind+' '+(b.room658??'out'));
   if(!spec)continue;
   covered.add(b.kind);
   const [x,y,iw,ih]=spec.rect;assert.ok(x>=0&&y>=0&&iw>0&&ih>0&&x+iw<=256&&y+ih<=64);
   const p={x:b.x*32,y:b.y*32},rects=cityDetailLayout672(b,p,32);
   assert.ok(rects.length);
   for(const r of rects){assert.ok(Object.values(r).every(Number.isFinite));assert.ok(r.w>0&&r.h>0);assert.ok(r.x>=p.x&&r.x+r.w<=p.x+b.w*32+.001);assert.ok(Math.abs(r.y+r.h-(p.y+(b.h-.04)*32))<.001);assert.ok(Math.abs(r.w/r.h-iw/ih)<.001);}
  }
  for(let y=0;y<w.rows;y++)for(let x=0;x<w.cols;x++){
   const t=w.terrain[y][x],rect=cityDetailGroundRect672(w,t,x,y);
   if(w.indoors&&['carpet','wall'].includes(t)){assert.ok(rect);const [sx,sy,sw,sh]=rect;assert.ok(sx>=0&&sy>=0&&sw>0&&sh>0&&sx+sw<=256+.001&&sy+sh<=64+.001);}else assert.equal(rect,null);
  }
  assert.equal(JSON.stringify({tiles:w.tiles,terrain:w.terrain,objects:w.objects,buildings:w.buildings}),original);
 }
 for(const k of ['flowers','bench','gravestone','gatepost','pew','forge','weaponrack','armorrack','jewelcase','oven','pen','barrels'])assert.ok(covered.has(k),k);
 const church=createCityInterior649('church'),a=cityDetailGroundRect672(church,'carpet',10,5),b=cityDetailGroundRect672(church,'carpet',11,5);
 assert.ok(Math.abs(a[0]+a[2]-b[0])<.001);assert.equal(a[0],64);assert.equal(a[1],0);
 assert.deepEqual(cityDetailGroundRect672(createCityInterior649('inn'),'wall',0,0),[192,0,64,64]);
 assert.equal(cityDetailSpec672({kind:'forge',door:{x:1,y:1}}),null);
});

test('Build675: generated investigation props cover native kinds without changing discovery or collision data',()=>{
 const w=createCityRun649().world,worlds=[w,...w.objects.filter(o=>o.type==='door').map(o=>createCityInterior649(o.district,{archiveOpen:true,prayerOpen665:true}))];
 const seen=new Set(),slots=new Set();
 assert.deepEqual(CITY_INSPECT_ATLASES675,['props-0','props-1','props-2']);
 for(const world of worlds){
  const before=JSON.stringify({tiles:world.tiles,terrain:world.terrain,objects:world.objects});
  for(const o of world.objects){
   const spec=cityInspectSpec675(o);
   if(o.type!=='inspect'||['fountain','paving'].includes(o.kind)){assert.equal(spec,null);continue;}
   assert.ok(spec,o.kind);seen.add(o.kind);
   const [x,y,iw,ih]=spec.rect;
   assert.ok(iw>0&&ih>0&&x>=0&&y>=0);
   if(spec.source==='new'){assert.ok(x+iw<=160&&y+ih<=40);slots.add(spec.slot);}
   else assert.ok(x+iw<=256&&y+ih<=64);
   const p={x:o.x*32,y:o.y*32},r=cityInspectRect675(o,p,32);
   assert.ok(Object.values(r).every(Number.isFinite));assert.ok(r.w>0&&r.h>0&&Math.max(r.w,r.h)<=1.24*32+.001);
   assert.ok(Math.abs(r.x+r.w/2-(p.x+16))<.001);assert.ok(Math.abs(r.y+r.h-(p.y+32*.93))<.001);
   assert.equal(world.tiles[o.y][o.x],0);
  }
  assert.equal(JSON.stringify({tiles:world.tiles,terrain:world.terrain,objects:world.objects}),before);
 }
 assert.equal(w.objects.some(o=>o.kind==='garden_cache'),false);
 const hiddenSpec=cityInspectSpec675({type:'inspect',kind:'garden_cache'});assert.ok(hiddenSpec);slots.add(hiddenSpec.slot);
 assert.equal(slots.size,12);assert.ok(seen.has('prayer_record'));assert.ok(seen.has('record'));
 assert.equal(cityInspectSpec675({type:'door',kind:'stone'}),null);
});
test('Build675: plaza paving accents are visual only, confined to plaza tiles',()=>{
 const w=createCityRun649().world,before=JSON.stringify({terrain:w.terrain,tiles:w.tiles});
 const styles=new Set();
 for(let y=0;y<w.rows;y++)for(let x=0;x<w.cols;x++){
  const t=w.terrain[y][x],accent=cityPlazaAccent675(w,t,x,y);
  if(accent){assert.equal(t,'plaza');assert.ok(x>=29&&x<=43&&y>=28&&y<=42);styles.add(accent);}
 }
 assert.deepEqual([...styles].sort(),['center','diamond','fountain','outer']);
 assert.equal(cityPlazaAccent675({indoors:true},'plaza',36,38),null);
 assert.equal(JSON.stringify({terrain:w.terrain,tiles:w.tiles}),before);
});

test('Build677: existing scenery can be inspected from reachable neighboring tiles without changing collision, object records or door access',()=>{
 const r=createCityRun649(),worlds=[r.world,...r.world.objects.filter(o=>o.type==='door').map(o=>createCityInterior649(o.district,{archiveOpen:true,prayerOpen665:true}))];
 let total=0,covered=0;const missed=[];
 for(const w of worlds){
  r.world=w;r.interiorId=w.interiorId??null;r.position={...w.start};
  const before=JSON.stringify({tiles:w.tiles,terrain:w.terrain,buildings:w.buildings,objects:w.objects});
  for(const b of w.buildings.filter(b=>!b.door)){
   total++;r.position={...w.start};let target=null;
   for(let y=b.y;y<b.y+b.h&&!target;y++)for(let x=b.x;x<b.x+b.w;x++){
    const t=cityTarget649(r,{x,y});if(t?.type==='fixture'&&t.fixtureId===b.id){target=t;break;}
   }
   if(!target){missed.push((w.interiorId??'outdoor')+':'+b.id);continue;}
   assert.ok(cityFixtureCells677(w,b).some(p=>p.x===target.x&&p.y===target.y));
   assert.equal(w.tiles[target.y][target.x],0);assert.ok(flood(w,w.start,true).has(target.x+','+target.y));
   assert.equal(cityInteract649(r,{...target,x:target.x+100}).ok,false);
   assert.ok(cityRememberPosition649(r,target));const result=cityInteract649(r,target);
   assert.ok(result.ok&&result.text.length>4,b.id);assert.ok(result.title);covered++;
  }
  assert.equal(JSON.stringify({tiles:w.tiles,terrain:w.terrain,buildings:w.buildings,objects:w.objects}),before);
 }
 console.log('Build677 fixture coverage '+covered+'/'+total+'; unavailable: '+missed.join(', '));
 assert.ok(total>=130);assert.ok(covered/total>=.95,missed.join(','));assert.equal(r.fixture677.inspected.length,covered);
 const sealed=createCityInterior649('memorial');r.world=sealed;r.interiorId='memorial';r.position={...sealed.start};
 const hidden=sealed.buildings.find(b=>b.id==='furniture:2');assert.equal(cityFixtureTarget677(r,{x:hidden.x,y:hidden.y}),null);
});
test('Build677: four fixture errands and three gifts grant only one receipt in the isolated GM clone',()=>{
 const {run,enter,source,state,boot}=fixture662(),original=structuredClone(source);
 const exit=()=>{if(run.interiorId){const o=run.world.objects.find(o=>o.type==='exit');assert.ok(cityRememberPosition649(run,o));assert.ok(cityInteract649(run,o).transition);}};
 const talk=id=>{const o=run.world.objects.find(o=>o.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 const inspect=id=>{const b=run.world.buildings.find(b=>b.id===id);assert.ok(b,id);const target=cityFixtureTarget677(run,{x:b.x,y:b.y});assert.ok(target,id);assert.ok(cityRememberPosition649(run,target));return cityInteract649(run,target);};
 for(const q of CITY_FIXTURE_QUESTS677){
  const [room,...parts]=q.fixture.split(':');enter(room);if(room==='memorial')talk('prop:inside:memorial:portrait');
  const found=inspect(parts.join(':'));assert.ok(found.ok);assert.equal(found.art677,q.art);assert.match(found.text,/【発見】/);
  const repeat=inspect(parts.join(':'));assert.doesNotMatch(repeat.text,/【発見】/);assert.equal(repeat.reward677,undefined);
  if(q.target.startsWith('npc:inside:')){const destination=q.target.split(':').at(-1);if(destination!==run.interiorId)enter(destination);}else exit();
  const result=talk(q.target);assert.equal(result.reward677,'quest:'+q.id);assert.match(result.text,/【依頼完了】/);
  assert.equal(cityApplyFixtureReward677(source,run,boot,result.reward677).ok,false);
  assert.equal(cityApplyFixtureReward677(state,run,{...boot,city649:false},result.reward677).ok,false);
  assert.equal(cityApplyFixtureReward677(state,run,{...boot,state:{...source,player:state.player}},result.reward677).ok,false);
  assert.equal(cityApplyFixtureReward677(state,run,boot,'unknown').ok,false);
  const gold=state.player.gold,receipt=cityApplyFixtureReward677(state,run,boot,result.reward677);
  assert.ok(receipt.ok);assert.equal(receipt.gold,q.gold);assert.equal(state.player.gold,gold+q.gold);
  assert.equal(cityApplyFixtureReward677(state,run,boot,result.reward677).ok,false);assert.equal(talk(q.target).reward677,undefined);
 }
 exit();let totalGift=0;
 for(const id of ['bench:0','flowers:2','bench:4']){
  const result=inspect(id);assert.ok(result.reward677);const receipt=cityApplyFixtureReward677(state,run,boot,result.reward677);assert.ok(receipt.ok);totalGift+=receipt.gold;assert.equal(inspect(id).reward677,undefined);
 }
 assert.equal(totalGift,4500);assert.equal(state.player.gold,original.player.gold+27500);
 assert.deepEqual(source,original);assert.equal(createCityRun649().fixture677,undefined);assert.match(cityFixtureJournal677(run),/返し忘れた貸出札：完了/);
});
test('Build677: all sixteen indoor exits use three generated themes, and quest icons follow real discoveries',()=>{
 const r=createCityRun649(),doors=r.world.objects.filter(o=>o.type==='door'),styles=new Set();
 assert.deepEqual(CITY_QUEST_ATLASES677,['quest-0','quest-1','quest-2']);
 for(const door of doors){
  const w=createCityInterior649(door.district),o=w.objects.find(o=>o.type==='exit'),spec=cityExitArtSpec677(o),p={x:o.x*32,y:o.y*32},a=cityExitRect677(o,p,32);
  styles.add(spec.key);assert.equal(spec.atlas,'quest-0');assert.ok(spec.rect[0]<=128);assert.equal(a.w,a.h);assert.ok(Math.abs(a.x+a.w/2-(p.x+16))<.001);
  const run={world:w,position:w.start};assert.equal(cityTarget649(run,{x:o.x,y:o.y+1}).id,o.id);
 }
 assert.equal(styles.size,3);
 for(const name of ['necklace','bread','ledger','banner','leaf','water','flower','medallion','letter']){
  const spec=cityQuestArtSpec677(name);assert.ok(spec);assert.ok(spec.rect[0]>=0&&spec.rect[0]+64<=256);assert.equal(spec.rect[3],64);
 }
 assert.equal(cityQuestArtSpec677('bad'),null);
 const touch=id=>{const o=r.world.objects.find(o=>o.id===id);assert.ok(cityRememberPosition649(r,o));return cityInteract649(r,o);};
 assert.equal(touch('prop:park:root').art677,'necklace');assert.equal(touch('prop:park:root').art677,undefined);
 assert.equal(touch('discovery666:plaza_bowl').art677,'water');assert.equal(touch('discovery666:plaza_bowl').art677,undefined);
});

const fixture678=()=>{
 const f=fixture662(),m=f.source.monsters[0];f.source.party=[m.id];f.state.party=[m.id];
 const hp=calculatedStats(m).hp,mp=maxMp(m);assert.ok(hp>1&&mp>1);
 for(const v of [m,f.state.monsters[0]]){v.currentHp=1;v.currentMp=1;v.ailments=[{id:'poison',power:10}];v.statuses=[];v.status=null;}
 return {...f,hp,mp};
};
test('Build678: hospitality offers preserve earlier quests and only appear on facility owners',()=>{
 const {run,enter}=fixture678();
 for(const room of ['inn','west_market','tavern','north_avenue']){
  enter(room);const o=run.world.objects.find(o=>o.id==='npc:inside:'+room);
  assert.equal(cityInteract649(run,o).ok,false);assert.ok(cityRememberPosition649(run,o));
  const res=cityInteract649(run,o);assert.ok(res.ok);assert.equal(res.facility678,room);
  for(const p of run.world.objects.filter(v=>v.resident659)){cityRememberPosition649(run,p);assert.equal(cityInteract649(run,p).facility678,undefined);}
 }
 assert.equal(run.delivery663,'carrying');assert.equal(run.rumor664,'heard');
 assert.equal(run.hospitality678,undefined,'conversation alone never purchases or starts a new quest');
});
test('Build678: inn restores only the copied active party, charges the native recovery formula and prevents duplicate payment',()=>{
 const {source,state,boot,run,enter,hp,mp}=fixture678();enter('inn');
 const original=structuredClone(source),before=structuredClone(state),g=state.player.gold;
 const q=cityHospitalityQuote678(state,run,boot,'inn','rest');assert.ok(q.ok&&q.affordable);assert.equal(q.rows[0].afterHp,hp);assert.equal(q.rows[0].afterMp,mp);
 assert.equal(q.cost,Math.max(20,Math.ceil((hp-1)/250+(mp-1)/8+q.rows[0].ailments.length*50)));
 assert.deepEqual(state,before);assert.equal(run.hospitality678,undefined);
 for(const [s,b] of [[source,boot],[state,{...boot,city649:false}],[{...state,player:source.player},boot],[{...state,monsters:[source.monsters[0]]},boot]])assert.equal(cityHospitalityQuote678(s,run,b,'inn','rest').ok,false);
 assert.equal(cityHospitalityApply678(state,run,boot,'inn','rest','bad').reason,'stale');assert.deepEqual(state,before);
 state.player.gold=0;const poor=cityHospitalityQuote678(state,run,boot,'inn','rest');assert.equal(poor.affordable,false);assert.equal(cityHospitalityApply678(state,run,boot,'inn','rest',poor.signature).reason,'funds');state.player.gold=g;
 assert.ok(cityHospitalityApply678(state,run,boot,'inn','rest',q.signature).ok);
 assert.equal(state.monsters[0].currentHp,hp);assert.equal(state.monsters[0].currentMp,mp);assert.deepEqual(state.monsters[0].ailments,[]);assert.equal(state.player.gold,g-q.cost);assert.equal(run.hospitality678.rests,1);
 assert.equal(cityHospitalityQuote678(state,run,boot,'inn','rest').reason,'full');assert.equal(cityHospitalityApply678(state,run,boot,'inn','rest',q.signature).ok,false);
 assert.deepEqual(source,original);
 state.monsters[0].currentHp=0;const revive=cityHospitalityQuote678(state,run,boot,'inn','rest');assert.ok(cityHospitalityApply678(state,run,boot,'inn','rest',revive.signature).ok);assert.equal(state.monsters[0].currentHp,hp);
});
test('Build678: bread stock, consumption and delivery are isolated, bounded and never heal defeated allies',()=>{
 const {source,state,boot,run,enter,hp,mp}=fixture678(),original=structuredClone(source),gold=state.player.gold;
 const quote=(facility,action)=>cityHospitalityQuote678(state,run,boot,facility,action),apply=(facility,action)=>{const q=quote(facility,action);assert.ok(q.ok,q.message);assert.ok(cityHospitalityApply678(state,run,boot,facility,action,q.signature).ok);return q;};
 enter('west_market');assert.equal(quote('west_market','eat').reason,'bread');assert.equal(quote('inn','rest').reason,'locked');
 const purchase=apply('west_market','buy');assert.equal(purchase.cost,CITY_BREAD678.price);assert.equal(run.hospitality678.bread,1);
 assert.equal(cityHospitalityApply678(state,run,boot,'west_market','buy',purchase.signature).reason,'stale');
 apply('west_market','eat');assert.equal(run.hospitality678.bread,0);assert.equal(state.monsters[0].currentHp,Math.min(hp,1+Math.max(1,Math.floor(hp*.25))));assert.equal(state.monsters[0].currentMp,Math.min(mp,1+Math.max(1,Math.floor(mp*.1))));assert.deepEqual(state.monsters[0].ailments,source.monsters[0].ailments);
 apply('west_market','buy');state.monsters[0].currentHp=0;assert.equal(quote('west_market','eat').reason,'full');assert.equal(run.hospitality678.bread,1);
 enter('tavern');apply('tavern','meal-start');assert.equal(quote('tavern','meal-start').ok,false);assert.equal(quote('tavern','meal-report').ok,false);
 const exit=run.world.objects.find(o=>o.type==='exit');cityRememberPosition649(run,exit);assert.ok(cityInteract649(run,exit).transition);
 const rosa=run.world.objects.find(o=>o.id==='resident659:rosa');assert.ok(rosa);cityRememberPosition649(run,rosa);assert.match(cityInteract649(run,rosa).text,/【依頼更新】旅人の昼食/);assert.equal(run.hospitality678.bread,0);
 assert.doesNotMatch(cityInteract649(run,rosa).text,/【依頼更新】/);
 enter('tavern');const receipt=apply('tavern','meal-report');assert.equal(receipt.reward,3000);assert.equal(state.player.gold,gold-4000+3000);assert.equal(quote('tavern','meal-report').ok,false);assert.equal(run.hospitality678.meal,'complete');
 enter('west_market');for(let i=2;i<CITY_BREAD678.stock;i++)apply('west_market','buy');assert.equal(quote('west_market','buy').reason,'stock');assert.equal(run.hospitality678.bread,8);
 assert.deepEqual(source,original);assert.equal(createCityRun649().hospitality678,undefined);assert.match(cityHospitalityJournal678(run),/旅人の昼食：完了/);
});
test('Build678: the five-road prologue uses explicit free rumor records and never unlocks the gates',()=>{
 const {source,state,boot,run,enter}=fixture678(),original=structuredClone(source);
 const apply=(facility,action)=>{const q=cityHospitalityQuote678(state,run,boot,facility,action);assert.ok(q.ok,q.message);assert.equal(q.cost,0);assert.equal(q.reward,0);assert.ok(cityHospitalityApply678(state,run,boot,facility,action,q.signature).ok);return q;};
 enter('north_avenue');apply('north_avenue','story-start');assert.equal(cityHospitalityQuote678(state,run,boot,'north_avenue','story-finish').reason,'rumors');
 enter('tavern');assert.equal(cityHospitalityActions678(run,'tavern').length,6);
 for(const rumor of CITY_RUMORS678){const q=apply('tavern','rumor:'+rumor.id);assert.equal(q.detail,rumor.text);assert.equal(cityHospitalityQuote678(state,run,boot,'tavern','rumor:'+rumor.id).reason,'recorded');}
 enter('north_avenue');apply('north_avenue','story-finish');assert.equal(run.hospitality678.prologue,'complete');assert.equal(cityHospitalityQuote678(state,run,boot,'north_avenue','story-finish').ok,false);
 assert.match(cityHospitalityJournal678(run),/街道の情報：5\/5/);
 const e=run.world.objects.find(o=>o.type==='exit');cityRememberPosition649(run,e);assert.ok(cityInteract649(run,e).transition);
 for(const gate of run.world.objects.filter(o=>o.type==='gate')){cityRememberPosition649(run,gate);const result=cityInteract649(run,gate);if(['gate:forest_road','gate:harbor_road','gate:mine_road','gate:trade_road','gate:historic_road'].includes(gate.id))assert.ok(result.guardian681);else assert.match(result.text,/開発中/);assert.equal(result.transition,undefined);}
 assert.deepEqual(state,original);assert.deepEqual(source,original);
});

test('Build680: journal shows actual quest state, next steps and discovered items without mutating the run',()=>{
 const run=createCityRun649(),snapshot=JSON.stringify(run),j=cityJournal680(run);
 assert.equal(j.active.length,0);assert.equal(j.complete.length,0);assert.equal(j.found,0);assert.equal(j.road.rumors,0);assert.match(j.road.storyNext,/案内所/);assert.match(j.road.next,/西門/);assert.equal(JSON.stringify(run),snapshot);
 const touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 touch('prop:park:root');assert.match(cityJournal680(run).active.find(q=>q.id==='necklace').next,/西住宅街/);
 touch('npc:residence_w');assert.equal(cityJournal680(run).complete.find(q=>q.id==='necklace').title,'落とし物の首飾り');
 touch('discovery666:plaza_bowl');assert.equal(cityJournal680(run).discoveries[0].title,'水滴の木札');
 touch('door:library');const t=run.world.buildings.find(b=>b.id==='furniture:2');assert.ok(t);
 const cells=cityFixtureCells677(run.world,t);assert.ok(cells.length);const p=cells[0];assert.ok(cityRememberPosition649(run,p));const fixture=cityFixtureTarget677(run,{x:t.x,y:t.y});assert.ok(fixture);assert.ok(cityRememberPosition649(run,{x:fixture.x,y:fixture.y}));assert.ok(cityInteract649(run,fixture).ok);
 assert.equal(cityJournal680(run).active.find(q=>q.id==='return-slip').next,'図書館の司書へ');
 touch('npc:inside:library');assert.ok(cityJournal680(run).complete.some(q=>q.id==='return-slip'));
 assert.ok(!cityJournal680(run).active.some(q=>q.id==='archive-copy'));
 assert.equal(cityJournal680(createCityRun649()).complete.length,0);
});
test('Build683: freely record gate information before or after optional story; no fabricated victory or reward',()=>{
 const {source,state,boot,run,enter}=fixture678(),original=structuredClone(source);
 const touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 const first=touch('gate:forest_road');assert.ok(first.guardian681);assert.equal(run.routeBriefings680[0],'forest_road');assert.equal(run.hospitality678,undefined);
 enter('north_avenue');let q=cityHospitalityQuote678(state,run,boot,'north_avenue','story-start');assert.ok(cityHospitalityApply678(state,run,boot,'north_avenue','story-start',q.signature).ok);
 assert.match(cityRoadPreparation680(run).storyNext,/酒場/);enter('tavern');
 for(const v of CITY_RUMORS678){q=cityHospitalityQuote678(state,run,boot,'tavern','rumor:'+v.id);assert.ok(cityHospitalityApply678(state,run,boot,'tavern','rumor:'+v.id,q.signature).ok);}
 assert.match(cityRoadPreparation680(run).storyNext,/案内所/);enter('north_avenue');q=cityHospitalityQuote678(state,run,boot,'north_avenue','story-finish');assert.ok(cityHospitalityApply678(state,run,boot,'north_avenue','story-finish',q.signature).ok);assert.ok(cityRoadPreparation680(run).ready);
 touch('exit:north_avenue');const gates=run.world.objects.filter(v=>v.type==='gate');
 for(const g of gates){const x=touch(g.id);if(['gate:forest_road','gate:harbor_road','gate:mine_road','gate:trade_road','gate:historic_road'].includes(g.id)){assert.ok(x.guardian681);assert.equal(x.required679,false);}else{assert.ok(x.required679);assert.match(x.text,/守護者情報登録/);}assert.equal(x.transition,undefined);assert.equal(x.reward677,undefined);assert.equal(touch(g.id).required679,false);}
 const j=cityJournal680(run);assert.equal(j.road.count,5);assert.ok(j.road.routes.every(v=>v.briefed&&v.role&&v.trial));assert.equal(run.defeated.length,0);assert.equal(run.interiorId,null);assert.deepEqual(state,original);assert.deepEqual(source,original);assert.equal(cityRoadPreparation680(createCityRun649()).count,0);
});

test('Build683: forest guardian requires authenticated cloned state and real gate contact, not story completion',()=>{
 const {source,state,boot,run,enter}=fixture678(),original=structuredClone(source);
 const options={boot,statsFor:calculatedStats,mpFor:maxMp};
 const touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 assert.equal(cityGuardianStatus681(state,run,boot).status,'locked');assert.equal(beginCityGuardian681(state,run,options),null);
 const intro=touch('gate:forest_road');assert.equal(intro.required679,false);assert.equal(intro.guardian681,true);assert.equal(run.hospitality678,undefined);
 assert.equal(cityGuardianStatus681(state,run,boot).status,'ready');
 for(const [s,b] of [[source,boot],[state,{...boot,preview634:false}],[state,{...boot,city649:false}],[{...state,monsters:source.monsters},boot],[{...state,party:source.party},boot],[{...state,player:source.player},boot],[{...state,inventory:source.inventory},boot]])assert.equal(beginCityGuardian681(s,run,{...options,boot:b}),null);
 const preview=cityGuardianPreview681(state,run,options);assert.ok(duelReady450(preview.party));assert.equal(preview.party[0].customVisualAsset,ELVARD681.asset);assert.equal(preview.party[0].duel.stats.hp,Math.floor(state.party.map(id=>calculatedStats(state.monsters.find(m=>m.id===id)).hp).reduce((x,y)=>x+y,0)*5.6));assert.equal(cityGuardianRecord681(run).attempts,0);
 const first=beginCityGuardian681(state,run,options);assert.ok(first);assert.equal(beginCityGuardian681(state,run,options),null);
 const enemy=makeDuelEnemy450(first.opponent.party[0],0,{species:{role:'tank',race:'construct',emoji:'?'},circle:null});enemy.cityGuardian681=ELVARD681.id;enemy.floorBossPassive={...ELVARD681.passive};
 assert.ok(enemy.uncapturable&&enemy.noItemDrops);enemy.duel450.skills=structuredClone(ELVARD681.skills);registerDuelSkills450(enemy);
 const garden=duelActionInfo450('practice450:'+enemy.id+':elvard681-garden');assert.equal(garden.pattern,'all');assert.equal(garden.status.id,'poison');assert.equal(garden.status.chance,.80);assert.equal(ELVARD681.passive.name,'樹冠の守り');assert.equal(ELVARD681.skills.length,5);
 const battle={specialBattleType:'practice450',cityGuardianTicket681:first.ticket,resultSettled:true,enemies:[enemy],party:state.monsters};
 assert.equal(settleCityGuardian681(state,run,first.ticket,battle,'勝利',{boot}).ok,false);
 assert.equal(settleCityGuardian681(state,run,{},battle,'撤退',{boot}).ok,false);
 assert.ok(settleCityGuardian681(state,run,first.ticket,battle,'撤退',{boot}).ok);assert.equal(cityGuardianRecord681(run).attempts,1);
 state.monsters[0].level=100;const second=beginCityGuardian681(state,run,options);assert.deepEqual(second.opponent,first.opponent,'difficulty remains fixed across GM retries');
 enemy.hp=0;const won=settleCityGuardian681(state,run,second.ticket,{...battle,cityGuardianTicket681:second.ticket},'勝利',{boot});assert.ok(won.ok&&won.first&&won.cleared);
 assert.equal(settleCityGuardian681(state,run,second.ticket,{...battle,cityGuardianTicket681:second.ticket},'勝利',{boot}).ok,false);
 assert.equal(cityJournal680(run).road.routes.find(v=>v.id==='forest_road').trialStatus,'cleared');assert.equal(run.defeated.length,0);assert.equal(run.interiorId,null);
 const third=beginCityGuardian681(state,run,options);assert.ok(third);assert.ok(cancelCityGuardian681(state,run,third.ticket,{boot}));assert.equal(cityGuardianStatus681(state,run,boot).status,'cleared');assert.equal(cityGuardianRecord681(createCityRun649()).cleared,false);
 assert.equal(state.player.gold,original.player.gold);assert.deepEqual(state.inventory,original.inventory);assert.deepEqual(source,original);
});

test('Build681: eight generated frames resolve through native visuals; ordinary sprites unchanged',()=>{
 assert.equal(ELVARD_NATIVE_FRAMES683.length,8);assert.equal(ELVARD_FRAMES681.length,8);assert.deepEqual(ELVARD_FRAMES681,['idle1','idle2','idle3','walk1','walk2','attack','damage','down']);assert.deepEqual(ELVARD_IDLE683,['idle1','idle2','idle3','idle2']);
 for(const frame of ELVARD_FRAMES681){assert.equal(monsterSpriteUrl({speciesId:'slime',cityGuardian681:'elvard'},frame),elvardFrameUrl681(frame));}
 assert.equal(monsterSpriteUrl({speciesId:'slime',cityGuardian681:'elvard',elvardBroken681:true},'idle'),elvardFrameUrl681('idle1'));
 assert.match(monsterSpriteUrl('slime','attack'),/001_slime\/attack\.png/);
});
test('Build681: fire marks are once per source per round; third mark breaks defense and regeneration; ordinary battles unchanged',()=>{
 const e={id:'elvard',cityGuardian681:'elvard',hp:10000,maxHp:10000,currentMp:100,duel450:{skills:structuredClone(ELVARD681.skills)}};
 const party=['a','b','c'].map(id=>({id,currentHp:100})),b={specialBattleType:'practice450',cityGuardianTicket681:{guardianId:'elvard'},enemies:[e],party,turn:1},log=[];
 const hit=(sourceId,element='fire')=>elvardIncoming681(b,e,100,{sourceId,element,log:t=>log.push(t)});
 assert.equal(hit('a','earth'),40);assert.equal(hit('a'),54);assert.equal(hit('a'),54);assert.equal(e.elvardCombat681.char,1);
 assert.equal(hit('b'),54);assert.equal(e.elvardCombat681.char,2);
 assert.equal(hit('c'),216);assert.ok(elvardBroken681(b,e));assert.equal(hit('a','earth'),160);assert.equal(elvardIncoming681(b,e,1000000,{sourceId:'a',element:'earth'}),3000);assert.equal(elvardRegen681(b,e,4),0);assert.match(elvardSubtitle681(b,e),/再生停止/);assert.ok(log.some(t=>t.includes('ブレイク')));
 b.turn=2;assert.ok(elvardBroken681(b,e));b.turn=3;assert.equal(elvardBroken681(b,e),false);assert.equal(elvardRegen681(b,e,4),.06);assert.equal(hit('a','earth'),40);assert.equal(elvardIncoming681(b,e,1000000,{sourceId:'a',element:'earth'}),1200);assert.equal(elvardOffense683(b,e,true),.35);
 e.hp=5900;assert.equal(elvardPhase681(b,e),2);assert.match(elvardChooseAction681(b,e),/judgment$/);assert.equal(elvardCommitAction681(b,e,ELVARD681.skills.find(s=>s.id.endsWith('judgment'))),'attack');assert.equal(e.elvardEffectKind691,'judgment');
 b.turn=4;assert.match(elvardChooseAction681(b,e),/renew$/);assert.equal(elvardCommitAction681(b,e,ELVARD681.skills.find(s=>s.id.endsWith('renew'))),'idle3');assert.equal(e.elvardEffectKind691,'renew');assert.ok(hit('a','earth')>40);
 b.turn=6;e.hp=2400;assert.equal(elvardPhase681(b,e),3);assert.match(elvardChooseAction681(b,e),/rebirth$/);assert.equal(elvardRegen681(b,e,3),.025);assert.equal(hit('a','earth'),65);assert.equal(elvardOffense683(b,e,false),1.4);assert.ok(Math.abs(elvardOffense683(b,e,true)-.49)<1e-9);
 e.hp=9000;assert.equal(elvardPhase681(b,e),3,'phase never rolls back after healing');
 const live={...b,cityGuardianTicket681:null};assert.equal(elvardIncoming681(live,e,100,{sourceId:'a',element:'fire'}),100);assert.equal(elvardChooseAction681(live,e),null);assert.equal(elvardRegen681(live,e,4),0);assert.equal(elvardOffense683(live,e,true),0);assert.equal(elvardOffense683(live,e,false),1);
});

test('Build683: main guardian marker and optional story marker independently follow room boundaries',()=>{
 const {source,state,boot,run,enter}=fixture678(),original=structuredClone(source);
 const main=options=>cityQuestMarkers682(run,options).find(m=>m.kind==='main');
 const story=options=>cityQuestMarkers682(run,options).find(m=>m.quests.includes('story'));
 const touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 const apply=(room,id)=>{const q=cityHospitalityQuote678(state,run,boot,room,id);assert.ok(q.ok,q.message);assert.ok(cityHospitalityApply678(state,run,boot,room,id,q.signature).ok);};
 assert.equal(main().objectId,'gate:forest_road');assert.equal(story().objectId,'door:north_avenue');assert.equal(story().kind,'side');
 const before=JSON.stringify(run);const map=cityMapMarkup649(run);assert.match(map,/data-city-facility682="north_avenue"/);assert.match(map,/data-city-map-marker682="main"/);assert.match(map,/data-city-map-marker682="side"/);assert.equal(JSON.stringify(run),before);
 enter('north_avenue');assert.equal(main().objectId,'exit:north_avenue');assert.equal(story().objectId,'npc:inside:north_avenue');
 apply('north_avenue','story-start');assert.equal(story({overview:true}).objectId,'door:tavern');
 touch('exit:north_avenue');assert.equal(main().objectId,'gate:forest_road');assert.equal(story().objectId,'door:tavern');enter('tavern');assert.equal(story().objectId,'npc:inside:tavern');
 for(const rumor of CITY_RUMORS678)apply('tavern','rumor:'+rumor.id);
 assert.equal(story({overview:true}).objectId,'door:north_avenue');
 enter('north_avenue');apply('north_avenue','story-finish');assert.equal(story(),undefined);touch('exit:north_avenue');assert.equal(main().objectId,'gate:forest_road');
 const intro=touch('gate:forest_road');assert.ok(intro.guardian681);
 const options={boot,statsFor:calculatedStats,mpFor:maxMp},fight=beginCityGuardian681(state,run,options);assert.ok(fight);
 const enemy={cityGuardian681:'elvard',hp:0};assert.ok(settleCityGuardian681(state,run,fight.ticket,{cityGuardianTicket681:fight.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[enemy],party:state.monsters},'勝利',{boot}).ok);
 assert.equal(main().objectId,'gate:harbor_road');assert.deepEqual(source,original);
});
test('Build682: only discovered active side quests are shown; correct next object, shared targets and exits',()=>{
 const run=createCityRun649(),touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 const find=id=>cityQuestDestinations682(run).find(d=>d.id===id);
 assert.equal(find('necklace'),undefined);assert.equal(find('history'),undefined);assert.equal(find('archive-copy'),undefined);
 touch('npc:residence_w');assert.equal(find('necklace').target,'prop:park:root');
 touch('prop:park:root');assert.equal(find('necklace').target,'npc:residence_w');touch('npc:residence_w');assert.equal(find('necklace'),undefined);
 touch('door:west_market');touch('npc:inside:west_market');assert.equal(find('delivery').room,'residence_e');
 const exit=cityQuestMarkers682(run).find(m=>m.objectId==='exit:west_market');assert.equal(exit.kind,'main');assert.ok(exit.quests.includes('delivery'));
 const outside=cityQuestMarkers682(run,{overview:true});assert.equal(outside.find(m=>m.quests.includes('delivery')).objectId,'door:residence_e');
 assert.match(cityMapMarkup649(run,{overview:true,focus:'delivery'}),/data-city-map-marker682="side"/);
 touch('exit:west_market');touch('door:residence_e');touch('npc:inside:residence_e');assert.equal(find('delivery').room,'west_market');
 touch('exit:residence_e');touch('door:west_market');touch('npc:inside:west_market');assert.equal(find('delivery'),undefined);
 touch('exit:west_market');touch('door:church');touch('npc:inside:church');assert.ok(cityQuestDestinations682(run).some(d=>d.id==='history'&&d.target==='prop:inside:memorial:portrait'));assert.equal(cityQuestDestinations682(run).some(d=>d.target==='prop:inside:memorial:record'),false);
 for(const m of cityQuestMarkers682(run))assert.ok(run.world.objects.some(o=>o.id===m.objectId));
});

// A synthetic settled victory exercises the actual GM receipt validator, not a
// production shortcut. The original save and all other route gates are intact.
test('Build684: only a settled Elvard victory unlocks Filnea; round trip and discoveries remain in the same GM run',()=>{
 const {source,state,boot,run}=fixture678(),original=structuredClone(source),before=structuredClone(state);
 const touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 const options={boot,statsFor:calculatedStats,mpFor:maxMp};
 const exterior=run.exterior;const visited=run.visited.slice();
 assert.equal(enterForest684(state,run,boot),false);
 assert.ok(touch('gate:forest_road').guardian681);
 assert.equal(enterForest684(state,run,boot),false);
 const loss=beginCityGuardian681(state,run,options);assert.ok(loss);
 const battle={cityGuardianTicket681:loss.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:'elvard',hp:100}],party:state.monsters};
 assert.ok(settleCityGuardian681(state,run,loss.ticket,battle,'撤退',{boot}).ok);
 assert.equal(enterForest684(state,run,boot),false);
 const won=beginCityGuardian681(state,run,options);assert.ok(won);
 assert.ok(settleCityGuardian681(state,run,won.ticket,{...battle,cityGuardianTicket681:won.ticket,enemies:[{cityGuardian681:'elvard',hp:0}]},'勝利',{boot}).ok);
 assert.equal(enterForest684(source,run,boot),false);
 assert.equal(enterForest684(state,run,{...boot,city649:false}),false);
 const outsideVisited=run.visited.slice();
 assert.ok(enterForest684(state,run,boot));assert.ok(forestRegionActive684(run));assert.notEqual(run.world,exterior);
 assert.equal(enterForest684(state,run,boot),false);assert.equal(cityDistrict649(run),'森林都市フィルネア');
 assert.equal(cityGuardianStatus681(state,run,boot).status,'locked');
 assert.match(cityMapMarkup649(run),/森林都市フィルネア/);
 assert.ok(cityQuestMarkers682(run).some(v=>v.objectId==='exit:filnea'));
 const region=run.world,reachable=flood(region,run.position);
 for(const o of region.objects)assert.ok(reachable.has(o.x+','+o.y),o.id);
 for(const b of region.buildings)for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)assert.equal(region.tiles[y][x],1);
 assert.equal(cityInteract649(run,{id:'exit:filnea'}).ok,false);
 assert.ok(touch('filnea:guide').ok);assert.ok(touch('filnea:stone').ok);assert.ok(touch('filnea:stone').ok);assert.ok(touch('filnea:spring').ok);
 assert.deepEqual(forestRegionRecord684(run).discoveries,['filnea:stone','filnea:spring']);assert.deepEqual(run.visited,outsideVisited);
 assert.equal(cityInteract649(run,{id:'gate:forest_road'}).ok,false);
 assert.ok(touch('exit:filnea').transition);assert.equal(run.world,exterior);assert.equal(forestRegionActive684(run),false);
 assert.deepEqual(run.position,{x:2,y:36});assert.ok(cityMapMarkup649(run).includes('中央都市アウレシア'));
 assert.equal(enterForest684(state,run,boot),false,'travel requires contact with actual west gate');
 assert.ok(touch('gate:forest_road').guardian681);assert.ok(enterForest684(state,run,boot));assert.equal(run.world,region);
 assert.equal(forestRegionRecord684(run).visits,2);assert.equal(forestRegionRecord684(run).discoveries.length,2);
 assert.equal(forestRegionRecord684(createCityRun649()).discoveries.length,0);
 assert.ok(cityJournal680(run).road.routes.every(v=>['ready','cleared'].includes(v.trialStatus)));
 assert.deepEqual(source,original);assert.deepEqual(state,before);
});

import {createEquipment} from '../src/models/Equipment.js';
import {claimForestReward685,forestRestAllowed685,FILNEA_REWARDS685,FILNEA_CIRCLE_ID685,createForestRoom685} from '../src/chapterThree/CityRegion684.js';
import {MAGIC_CIRCLES,magicCircleById,magicCircleCatalogForState685,createMagicCircleInstance,normalizeMagicCircleState,equipMagicCircle,equippedMagicCircle,magicCircleLevelEffect} from '../src/core/MagicCircleSystem.js';
import {circleOffense443,circleExtraHits443} from '../src/battle/MagicCircleBalance443.js';

test('Build685: three physical facilities, optional quests, genuine exclusive items and one-time cache; original save remains unchanged',()=>{
 const {source,state,boot,run}=fixture678();source.magicCircles={version:4,unlocked:{},instances:[],owned:{},goldSpent:0};state.magicCircles=structuredClone(source.magicCircles);
 const before=structuredClone(source),wallet=state.player.gold,opts={boot,statsFor:calculatedStats,mpFor:maxMp},grant={createEquipment,createMagicCircleInstance};
 const touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 const claim=id=>claimForestReward685(state,run,boot,id,grant);
 assert.equal(claim('branch').ok,false);
 assert.ok(touch('gate:forest_road').guardian681);const trial=beginCityGuardian681(state,run,opts);assert.ok(trial);
 assert.ok(settleCityGuardian681(state,run,trial.ticket,{cityGuardianTicket681:trial.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:'elvard',hp:0}],party:state.monsters},'勝利',{boot}).ok);
 assert.ok(enterForest684(state,run,boot));const exterior=run.world;
 assert.equal(exterior.buildings.filter(b=>b.door).length,3);
 for(const id of ['workshop','shrine','lodge']){
  const w=createForestRoom685(id),reachable=flood(w,w.start);
  for(const o of w.objects)assert.ok(reachable.has(o.x+','+o.y),o.id);
  for(const b of w.buildings)for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)assert.equal(w.tiles[y][x],1);
 }
 assert.equal(cityQuestDestinations682(run).length,1);
 assert.ok(!exterior.objects.some(o=>o.id==='filnea:hidden-cache'));
 assert.equal(claim('bark').ok,false);
 assert.ok(touch('door:filnea-workshop').transition);assert.equal(cityDistrict649(run),'古樹工房');assert.equal(run.interiorId,null);assert.equal(forestRegionRecord684(run).room,'workshop');
 assert.ok(touch('filnea:workshop-master').required679);assert.equal(claim('branch').ok,false);
 assert.ok(cityQuestMarkers682(run).some(m=>m.objectId==='exit:filnea-workshop'&&m.quests.includes('filnea-branch')));
 assert.match(cityMapMarkup649(run,{overview:true}),/森林都市フィルネア/);
 assert.match(cityMapMarkup649(run),/古樹工房/);
 assert.ok(touch('exit:filnea-workshop').transition);
 assert.ok(touch('filnea:spring').ok);assert.ok(touch('filnea:stone').ok);
 assert.ok(cityQuestMarkers682(run).some(m=>m.objectId==='door:filnea-workshop'));
 assert.ok(touch('door:filnea-workshop').transition);assert.equal(touch('filnea:workshop-master').forestReward685,'branch');
 assert.equal(claimForestReward685(source,run,boot,'branch',grant).ok,false);
 assert.equal(claimForestReward685(state,run,boot,'branch',{...grant,equipmentLimit:0}).reason,'full');
 assert.ok(claim('branch').ok);assert.equal(claim('branch').reason,'claimed');assert.equal(state.equipment.length,1);assert.equal(state.equipment[0].name,FILNEA_REWARDS685.branch.name);assert.equal(state.equipment[0].affixes.length,4);
 assert.ok(touch('exit:filnea-workshop').transition);assert.ok(touch('door:filnea-shrine').transition);
 assert.ok(touch('filnea:shrine-keeper').required679);assert.equal(claim('canopy').ok,false);
 assert.ok(touch('filnea:relief').ok);assert.ok(exterior.objects.some(o=>o.id==='filnea:hidden-cache'));
 assert.equal(cityQuestDestinations682(run).some(q=>q.target==='filnea:hidden-cache'),false);
 assert.equal(touch('filnea:shrine-keeper').forestReward685,'canopy');
 assert.equal(magicCircleById(FILNEA_CIRCLE_ID685).id,FILNEA_CIRCLE_ID685);
 assert.equal(createMagicCircleInstance(state,FILNEA_CIRCLE_ID685),null);
 const previous=globalThis.__practiceBoot450;globalThis.__practiceBoot450=boot;
 try{
  assert.equal(magicCircleCatalogForState685(source),MAGIC_CIRCLES);
  assert.ok(!MAGIC_CIRCLES.some(c=>c.id===FILNEA_CIRCLE_ID685));
  assert.equal(createMagicCircleInstance(source,FILNEA_CIRCLE_ID685),null);
  assert.ok(claim('canopy').ok);assert.equal(claim('canopy').reason,'claimed');
  normalizeMagicCircleState(state);assert.equal(state.magicCircles.instances.length,1);assert.equal(state.magicCircles.unlocked[FILNEA_CIRCLE_ID685],true);
  assert.ok(equipMagicCircle(state,state.monsters[0],state.magicCircles.instances[0].instanceId).ok);
  const profile=equippedMagicCircle(state.monsters[0],state);assert.equal(profile.id,FILNEA_CIRCLE_ID685);
  assert.equal(magicCircleLevelEffect(profile,1).shieldRate,.8);assert.equal(circleOffense443(profile),1.32);
  const clone=structuredClone(state);assert.equal(equippedMagicCircle(clone.monsters[0],clone).id,FILNEA_CIRCLE_ID685,'GM rollback clone retains circle');
 }finally{if(previous===undefined)delete globalThis.__practiceBoot450;else globalThis.__practiceBoot450=previous;}
 assert.equal(magicCircleById(FILNEA_CIRCLE_ID685).id,FILNEA_CIRCLE_ID685);
 assert.ok(touch('exit:filnea-shrine').transition);assert.equal(touch('filnea:hidden-cache').forestReward685,'bark');assert.ok(claim('bark').ok);
 assert.equal(claim('bark').reason,'claimed');assert.equal(state.equipment.length,2);
 assert.ok(touch('door:filnea-lodge').transition);assert.equal(forestRestAllowed685(state,run,boot),false);assert.equal(touch('filnea:innkeeper').forestRest685,true);assert.ok(forestRestAllowed685(state,run,boot));
 assert.ok(touch('exit:filnea-lodge').transition);assert.equal(forestRestAllowed685(state,run,boot),false);
 assert.equal(cityJournal680(run).forest.complete.length,3);
 assert.deepEqual(forestRegionRecord684(run).claimed,['branch','canopy','bark']);
 assert.ok(touch('exit:filnea').transition);assert.ok(touch('gate:forest_road').guardian681);assert.ok(enterForest684(state,run,boot));assert.equal(forestRegionRecord684(run).claimed.length,3);assert.equal(state.player.gold,wallet);assert.deepEqual(source,before);
});

import {REGIONAL_TRIALS686,REGIONAL_FRAMES686,regionalFrameUrl686,regionalTrialRecord686,regionalTrialStatus686,regionalTrialPreview686,beginRegionalTrial686,cancelRegionalTrial686,settleRegionalTrial686,claimValgrowReward686,regionalIncoming686,regionalBroken686,regionalOffense686,regionalChooseAction686,regionalSubtitle686} from '../src/chapterThree/RegionalTrials686.js';

test('Build686: Nerevas is independently available at east gate; fixed initial stats, authentic result receipts and no reward leakage',()=>{
 const {source,state,boot,run}=fixture678(),original=structuredClone(source),options={boot,statsFor:calculatedStats,mpFor:maxMp,id:'nerevas'};
 const touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 assert.equal(regionalTrialStatus686(state,run,boot,'nerevas').status,'locked');
 assert.equal(touch('gate:harbor_road').guardian681,'nerevas');
 assert.equal(cityGuardianRecord681(run).cleared,false);
 assert.equal(regionalTrialStatus686(state,run,boot,'nerevas').status,'ready');
 assert.equal(beginRegionalTrial686(source,run,options),null);
 assert.equal(beginRegionalTrial686(state,run,{...options,boot:{...boot,city649:false}}),null);
 const preview=regionalTrialPreview686(state,run,options);assert.ok(duelReady450(preview.party));
 const oldLevel=state.monsters[0].level;state.monsters[0].level+=100;
 assert.deepEqual(regionalTrialPreview686(state,run,options),preview,'GM progression does not increase encounter difficulty');state.monsters[0].level=oldLevel;
 const a=beginRegionalTrial686(state,run,options);assert.ok(a);assert.equal(beginRegionalTrial686(state,run,options),null);
 const receipt={cityGuardianTicket681:a.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:'nerevas',hp:1}],party:state.monsters};
 assert.equal(settleRegionalTrial686(state,run,a.ticket,receipt,'勝利',{boot}).ok,false);
 assert.equal(settleRegionalTrial686(state,run,{...a.ticket},receipt,'撤退',{boot}).ok,false);
 assert.ok(settleRegionalTrial686(state,run,a.ticket,receipt,'撤退',{boot}).ok);
 assert.equal(regionalTrialRecord686(run,'nerevas').cleared,false);
 const b=beginRegionalTrial686(state,run,options);assert.ok(b);assert.deepEqual(b.opponent,a.opponent);
 const win={...receipt,cityGuardianTicket681:b.ticket,enemies:[{cityGuardian681:'nerevas',hp:0}]};
 assert.ok(settleRegionalTrial686(state,run,b.ticket,win,'勝利',{boot}).first);
 assert.equal(settleRegionalTrial686(state,run,b.ticket,win,'勝利',{boot}).ok,false);
 assert.equal(cityGuardianRecord681(run).cleared,false);
 assert.equal(cityRoadPreparation680(run).routes.find(v=>v.id==='harbor_road').trialStatus,'cleared');
 assert.equal(cityQuestDestinations682(run).some(d=>d.target==='gate:harbor_road'),false);
 assert.match(touch('gate:harbor_road').text,/リヴェリアへの通行/);
 assert.equal(state.equipment.length,source.equipment.length);assert.deepEqual(source,original);
 const c=beginRegionalTrial686(state,run,options);assert.ok(c);assert.ok(cancelRegionalTrial686(state,run,c.ticket,{boot}));assert.equal(regionalTrialRecord686(run,'nerevas').pending,false);
});

test('Build686: optional forest beast, first victory accessory, full inventory retry, no duplicate awards',()=>{
 const {source,state,boot,run}=fixture678(),original=structuredClone(source),options={boot,statsFor:calculatedStats,mpFor:maxMp,id:'valgrow'};
 const touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 assert.equal(regionalTrialStatus686(state,run,boot,'valgrow').status,'locked');
 assert.ok(touch('gate:forest_road').guardian681);
 const el=beginCityGuardian681(state,run,options);assert.ok(el);assert.ok(settleCityGuardian681(state,run,el.ticket,{cityGuardianTicket681:el.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:'elvard',hp:0}],party:state.monsters},'勝利',{boot}).ok);
 assert.ok(enterForest684(state,run,boot));const before=cityQuestDestinations682(run);assert.equal(before.some(d=>d.id==='filnea-valgrow'),false);
 touch('filnea:keeper');assert.ok(cityQuestDestinations682(run).some(d=>d.target==='filnea:boss-valgrow'));
 assert.equal(touch('filnea:boss-valgrow').guardian681,'valgrow');
 assert.equal(claimValgrowReward686(state,run,boot,{createEquipment}).ok,false);
 const t=beginRegionalTrial686(state,run,options);assert.ok(t);assert.ok(duelReady450(t.opponent.party));
 const battle={cityGuardianTicket681:t.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:'valgrow',hp:0}],party:state.monsters};
 assert.ok(settleRegionalTrial686(state,run,t.ticket,battle,'勝利',{boot}).first);
 assert.equal(claimValgrowReward686(source,run,boot,{createEquipment}).ok,false);
 assert.equal(claimValgrowReward686(state,run,boot,{createEquipment,equipmentLimit:0}).reason,'full');
 assert.ok(claimValgrowReward686(state,run,boot,{createEquipment}).ok);
 assert.equal(claimValgrowReward686(state,run,boot,{createEquipment}).reason,'claimed');
 const item=state.equipment.find(i=>i.regionalReward686==='valgrow');assert.equal(item.slot,'accessory');assert.equal(item.rarity,'深淵');assert.equal(item.affixes.length,4);
 assert.equal(cityQuestDestinations682(run).some(d=>d.id==='filnea-valgrow'),false);
 assert.ok(cityJournal680(run).forest.complete.some(q=>q.id==='filnea-valgrow'));assert.deepEqual(source,original);
});

test('Build686: tide and shell tactics, unique source hits, phase thresholds, ordinary combat unmodified',()=>{
 const party=['a','b','c'].map(id=>({id,currentHp:1000})),mk=id=>{
  const e={cityGuardian681:id,id,hp:10000,maxHp:10000,currentMp:100,duel450:{skills:structuredClone(REGIONAL_TRIALS686[id].skills)}};
  return {e,b:{specialBattleType:'practice450',cityGuardianTicket681:{guardianId:id},enemies:[e],party,turn:1}};
 };
 const n=mk('nerevas'),e=n.e,b=n.b,hit=(sourceId,element='lightning',direct=true)=>regionalIncoming686(b,e,1000,{sourceId,element,direct});
 assert.match(regionalSubtitle686(b,e),/満潮/);assert.ok([449,450].includes(hit('a','neutral')));
 // 45% of 1000 can floor to 449 due to binary floating-point; permit one point.
 const first=hit('a');assert.ok(first>=561&&first<=563);
 const repeated=hit('a');assert.ok(repeated>=561&&repeated<=563);assert.equal(e.regionalCombat686.charge,1);
 hit('b','lightning',false);assert.equal(e.regionalCombat686.charge,1);
 b.turn=2;assert.match(regionalSubtitle686(b,e),/中潮/);hit('a');assert.equal(e.regionalCombat686.charge,2);assert.equal(hit('b'),1750);
 assert.ok(regionalBroken686(b,e));assert.match(regionalSubtitle686(b,e),/水膜崩壊/);
 assert.equal(regionalOffense686(b,e,false),1);b.turn=4;assert.equal(regionalBroken686(b,e),false);assert.equal(regionalOffense686(b,e,false),1.3);assert.match(regionalChooseAction686(b,e),/storm$/);
 e.hp=3500;assert.match(regionalSubtitle686(b,e),/深海の怒り/);assert.equal(regionalOffense686(b,e,false),1.625);
 const v=mk('valgrow'),h=(id,element='neutral')=>regionalIncoming686(v.b,v.e,1000,{sourceId:id,element});
 assert.equal(h('a'),650);assert.ok(h('a')>=421&&h('a')<=423);assert.equal(h('b'),650);assert.equal(h('c'),1350);assert.ok(regionalBroken686(v.b,v.e));
 v.b.turn=3;assert.equal(regionalBroken686(v.b,v.e),false);assert.match(regionalChooseAction686(v.b,v.e),/mist$/);v.e.hp=4000;assert.match(regionalChooseAction686(v.b,v.e),/rampage$/);
 assert.equal(regionalIncoming686({...v.b,cityGuardianTicket681:null},v.e,1000,{sourceId:'a',element:'fire'}),1000);
 assert.equal(regionalOffense686({...v.b,cityGuardianTicket681:null},v.e,true),0);
 assert.equal(REGIONAL_FRAMES686.length,8);for(const id of ['nerevas','valgrow'])for(const frame of REGIONAL_FRAMES686)assert.equal(monsterSpriteUrl({speciesId:'slime',cityGuardian681:id},frame),regionalFrameUrl686(id,frame));
});

import {createRiveriaWorld687,createRiveriaRoom687,enterHarbor687,harborActive687,harborRecord687,harborRestAllowed687,claimHarborReward687,RIVERIA_CIRCLE687,RIVERIA_REWARDS687} from '../src/chapterThree/HarborRegion687.js';
import {claimRegionalReward687} from '../src/chapterThree/RegionalTrials686.js';
import {cityRegionalProgress687,cityRegionalContext687} from '../src/chapterThree/CityWorld649.js';

test('Build687: independent harbor round trip, reachable docks and rooms, all quests, hidden cache, actual circle and native rewards',()=>{
 const {source,state,boot,run}=fixture678();source.magicCircles={version:4,unlocked:{},instances:[],owned:{},goldSpent:0};state.magicCircles=structuredClone(source.magicCircles);
 const original=structuredClone(source),gold=state.player.gold,opts={boot,statsFor:calculatedStats,mpFor:maxMp,id:'nerevas'},grant={createEquipment,createMagicCircleInstance};
 const touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 const claim=id=>claimHarborReward687(state,run,boot,id,grant);
 const w=createRiveriaWorld687();assert.equal(w.cols,46);assert.equal(w.rows,36);assert.equal(w.buildings.filter(b=>b.door).length,3);
 const seen=flood(w,w.start);for(const o of w.objects)assert.ok(seen.has(o.x+','+o.y),o.id);
 let water=0;for(let y=0;y<w.rows;y++)for(let x=0;x<w.cols;x++)if(w.terrain[y][x]==='water'){water++;assert.equal(w.tiles[y][x],1);assert.equal(seen.has(x+','+y),false);}
 assert.equal(water,298);for(const b of w.buildings)for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)assert.equal(w.tiles[y][x],1,b.id);
 for(const id of ['shipyard','lighthouse','inn']){const interior=createRiveriaRoom687(id),reachable=flood(interior,interior.start);for(const o of interior.objects)assert.ok(reachable.has(o.x+','+o.y),o.id);}
 assert.equal(enterHarbor687(state,run,boot),false);assert.equal(touch('gate:harbor_road').guardian681,'nerevas');
 const loss=beginRegionalTrial686(state,run,opts);assert.ok(loss);assert.equal(enterHarbor687(state,run,boot),false);
 const settle=(t,hp,result)=>settleRegionalTrial686(state,run,t.ticket,{cityGuardianTicket681:t.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:'nerevas',hp}],party:state.monsters},result,{boot});
 assert.ok(settle(loss,1,'撤退').ok);assert.equal(enterHarbor687(state,run,boot),false);
 const win=beginRegionalTrial686(state,run,opts);assert.ok(settle(win,0,'勝利').ok);
 assert.equal(enterHarbor687(source,run,boot),false);assert.equal(enterHarbor687(state,run,{...boot,city649:false}),false);
 assert.equal(cityGuardianRecord681(run).cleared,false);
 const exterior=run.exterior,gate=exterior.objects.find(o=>o.id==='gate:harbor_road'),visited=run.visited.slice();
 assert.ok(enterHarbor687(state,run,boot));assert.ok(harborActive687(run));assert.equal(forestRegionActive684(run),false);
 assert.equal(enterHarbor687(state,run,boot),false);assert.equal(cityDistrict649(run),'港湾都市リヴェリア');assert.deepEqual(cityRegionalProgress687(run),{name:'港湾都市リヴェリア',found:0,total:4});
 const harbor=run.world;assert.ok(!harbor.objects.some(o=>o.id==='riveria:sunken-cache'));assert.equal(cityQuestDestinations682(run).length,1);assert.equal(claim('scale').ok,false);
 assert.equal(cityRememberPosition649(run,{x:44,y:4}),false);assert.match(cityMapMarkup649(run),/#387b95/);
 assert.ok(touch('door:riveria-shipyard').transition);assert.equal(cityDistrict649(run),'潮鋼の造船工房');assert.match(cityMapMarkup649(run,{overview:true}),/港湾都市リヴェリア/);assert.equal(cityRegionalContext687(run).room,'riveria-shipyard');
 assert.equal(touch('riveria:shipwright').required679,true);assert.ok(cityQuestMarkers682(run).some(m=>m.objectId==='exit:riveria-shipyard'));assert.equal(claim('trident').ok,false);
 touch('exit:riveria-shipyard');touch('riveria:cargo');touch('riveria:tide-mark');
 assert.ok(cityQuestMarkers682(run).some(m=>m.objectId==='door:riveria-shipyard'));touch('door:riveria-shipyard');assert.equal(touch('riveria:shipwright').harborReward687,'trident');
 assert.equal(claimHarborReward687(source,run,boot,'trident',grant).ok,false);assert.equal(claimHarborReward687(state,run,boot,'trident',{...grant,equipmentLimit:0}).reason,'full');
 assert.ok(claim('trident').ok);assert.equal(claim('trident').reason,'claimed');assert.equal(state.equipment[0].name,RIVERIA_REWARDS687.trident.name);assert.equal(state.equipment[0].affixes.length,4);
 touch('exit:riveria-shipyard');touch('door:riveria-lighthouse');touch('riveria:lighthouse-keeper');
 assert.equal(cityQuestDestinations682(run).some(d=>d.target==='riveria:beacon'),false);
 assert.match(touch('riveria:beacon').text,/航海図/);assert.equal(harborRecord687(run).beaconLit,false);
 touch('riveria:chart');assert.ok(cityQuestDestinations682(run).some(d=>d.target==='riveria:beacon'));assert.equal(harbor.objects.some(o=>o.id==='riveria:sunken-cache'),false);
 touch('riveria:beacon');assert.equal(harborRecord687(run).beaconLit,true);assert.ok(harbor.objects.some(o=>o.id==='riveria:sunken-cache'));assert.equal(cityQuestDestinations682(run).some(d=>d.target==='riveria:sunken-cache'),false);
 assert.equal(touch('riveria:lighthouse-keeper').harborReward687,'tide');assert.equal(createMagicCircleInstance(state,RIVERIA_CIRCLE687),null);
 const previous=globalThis.__practiceBoot450;globalThis.__practiceBoot450=boot;
 try{
  assert.ok(!MAGIC_CIRCLES.some(c=>c.id===RIVERIA_CIRCLE687));assert.equal(magicCircleCatalogForState685(source),MAGIC_CIRCLES);
  assert.equal(createMagicCircleInstance(source,RIVERIA_CIRCLE687),null);assert.ok(claim('tide').ok);assert.equal(claim('tide').reason,'claimed');
  normalizeMagicCircleState(state);assert.ok(equipMagicCircle(state,state.monsters[0],state.magicCircles.instances[0].instanceId).ok);
  const p=equippedMagicCircle(state.monsters[0],state);assert.equal(p.id,RIVERIA_CIRCLE687);
  assert.equal(magicCircleLevelEffect(p,1).baseDamageRate,.28);assert.equal(magicCircleLevelEffect(p,99).maxDamageBonus,.70);
  assert.ok(Math.abs(circleOffense443(p,{hits:6})-1.70)<1e-9);assert.equal(circleExtraHits443(p,3),1);assert.equal(circleExtraHits443(p,7),2);
 }finally{if(previous===undefined)delete globalThis.__practiceBoot450;else globalThis.__practiceBoot450=previous;}
 touch('exit:riveria-lighthouse');assert.equal(touch('riveria:sunken-cache').harborReward687,'scale');assert.ok(claim('scale').ok);assert.equal(claim('scale').reason,'claimed');
 touch('door:riveria-inn');assert.equal(harborRestAllowed687(state,run,boot),false);assert.equal(touch('riveria:innkeeper').harborRest687,true);assert.ok(harborRestAllowed687(state,run,boot));touch('exit:riveria-inn');assert.equal(harborRestAllowed687(state,run,boot),false);
 assert.equal(cityJournal680(run).harbor.complete.length,3);assert.deepEqual(run.visited,visited);assert.equal(state.player.gold,gold);
 assert.ok(touch('exit:riveria').transition);assert.equal(run.world,exterior);assert.equal(harborActive687(run),false);assert.deepEqual(run.position,{x:gate.x-1,y:gate.y});
 assert.equal(enterHarbor687(state,run,boot),false);touch('gate:harbor_road');assert.ok(enterHarbor687(state,run,boot));assert.equal(run.world,harbor);assert.equal(harborRecord687(run).visits,2);assert.deepEqual(harborRecord687(run).claimed,['trident','tide','scale']);assert.deepEqual(harborRecord687(createCityRun649()).claimed,[]);assert.deepEqual(source,original);
});

test('Build687: optional Thalass contact, victory-only ring, separate ledgers and alternating damage class',()=>{
 const {source,state,boot,run}=fixture678(),original=structuredClone(source),opts={boot,statsFor:calculatedStats,mpFor:maxMp};
 const touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 assert.equal(regionalTrialStatus686(state,run,boot,'thalass').status,'locked');touch('gate:harbor_road');
 const first=beginRegionalTrial686(state,run,{...opts,id:'nerevas'});
 assert.ok(settleRegionalTrial686(state,run,first.ticket,{cityGuardianTicket681:first.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:'nerevas',hp:0}],party:state.monsters},'勝利',{boot}).ok);assert.ok(enterHarbor687(state,run,boot));
 assert.equal(cityQuestDestinations682(run).some(q=>q.id==='riveria-thalass'),false);touch('riveria:warden');assert.ok(cityQuestDestinations682(run).some(q=>q.target==='riveria:boss-thalass'));
 assert.equal(touch('riveria:boss-thalass').guardian681,'thalass');assert.equal(claimRegionalReward687(state,run,boot,'thalass',{createEquipment}).ok,false);
 const trial=beginRegionalTrial686(state,run,{...opts,id:'thalass'});assert.ok(duelReady450(trial.opponent.party));assert.equal(beginRegionalTrial686(state,run,{...opts,id:'thalass'}),null);
 const battle={cityGuardianTicket681:trial.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:'thalass',hp:0}],party:state.monsters};
 assert.ok(settleRegionalTrial686(state,run,trial.ticket,battle,'勝利',{boot}).first);assert.equal(claimRegionalReward687(state,run,boot,'thalass',{createEquipment,equipmentLimit:0}).reason,'full');
 assert.ok(claimRegionalReward687(state,run,boot,'thalass',{createEquipment}).ok);assert.equal(claimRegionalReward687(state,run,boot,'thalass',{createEquipment}).reason,'claimed');
 assert.equal(state.equipment[0].name,'深海の真珠環');assert.equal(state.equipment[0].affixes.length,4);assert.equal(regionalTrialRecord686(run,'valgrow').cleared,false);assert.equal(cityGuardianRecord681(run).cleared,false);assert.deepEqual(source,original);
 const e={cityGuardian681:'thalass',id:'thalass',hp:10000,maxHp:10000,currentMp:100,duel450:{skills:structuredClone(REGIONAL_TRIALS686.thalass.skills)}},b={specialBattleType:'practice450',cityGuardianTicket681:{guardianId:'thalass'},enemies:[e],party:[{id:'a',currentHp:1000},{id:'b',currentHp:1000}],turn:1};
 const hit=(id,damageClass,direct=true)=>regionalIncoming686(b,e,1000,{sourceId:id,damageClass,direct,element:'neutral'});
 assert.match(regionalSubtitle686(b,e),/物理耐性/);assert.equal(hit('a','physical'),350);assert.equal(hit('a','magic'),850);assert.equal(hit('a','magic'),850);assert.equal(hit('b','magic',false),850);assert.equal(hit('b','magic'),1400);assert.ok(regionalBroken686(b,e));
 b.turn=3;assert.equal(regionalBroken686(b,e),false);b.turn=4;assert.match(regionalSubtitle686(b,e),/魔法耐性/);assert.equal(hit('a','magic'),350);assert.equal(hit('a','physical'),850);
 e.hp=4000;assert.match(regionalChooseAction686(b,e),/fury$/);assert.equal(regionalOffense686(b,e,false),1.3);assert.equal(regionalIncoming686({...b,cityGuardianTicket681:null},e,1000,{damageClass:'magic',sourceId:'a'}),1000);
 for(const f of REGIONAL_FRAMES686)assert.equal(monsterSpriteUrl({cityGuardian681:'thalass',speciesId:'slime'},f),regionalFrameUrl686('thalass',f));
});

import {createGranbelWorld688,createGranbelRoom688,enterMine688,mineActive688,mineRecord688,mineRestAllowed688,claimMineReward688,GRANBEL_CIRCLE688,GRANBEL_REWARDS688} from '../src/chapterThree/MineRegion688.js';

test('Build688: Gradios independent access, real mine gate, discovery sequence, equipment and circle receipts, round trip',()=>{
 const {source,state,boot,run}=fixture678();source.magicCircles={version:4,unlocked:{},instances:[],owned:{},goldSpent:0};state.magicCircles=structuredClone(source.magicCircles);
 const original=structuredClone(source),opts={boot,statsFor:calculatedStats,mpFor:maxMp,id:'gradios'},grant={createEquipment,createMagicCircleInstance};
 const touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 const claim=id=>claimMineReward688(state,run,boot,id,grant);
 const fresh=createGranbelWorld688();assert.equal(fresh.cols,44);assert.equal(fresh.rows,38);assert.equal(fresh.buildings.filter(b=>b.door).length,3);
 const reachable=flood(fresh,fresh.start);for(const o of fresh.objects){assert.equal(reachable.has(o.x+','+o.y),o.id!=='granbel:boss-ferrogon',o.id);}
 for(let x=1;x<=42;x++)for(const y of [24,25])assert.equal(fresh.tiles[y][x],1);
 for(const id of ['forge','control','inn']){const w=createGranbelRoom688(id),r=flood(w,w.start);for(const o of w.objects)assert.ok(r.has(o.x+','+o.y),o.id);}
 assert.equal(enterMine688(state,run,boot),false);assert.equal(touch('gate:mine_road').guardian681,'gradios');assert.equal(cityGuardianRecord681(run).cleared,false);assert.equal(regionalTrialRecord686(run,'nerevas').cleared,false);
 const retreat=beginRegionalTrial686(state,run,opts);assert.ok(retreat);assert.ok(duelReady450(retreat.opponent.party),'five-skill guardian snapshot must remain valid');assert.equal(retreat.opponent.party[0].duel.skills.length,4);assert.equal(enterMine688(state,run,boot),false);
 const settle=(t,hp,result)=>settleRegionalTrial686(state,run,t.ticket,{cityGuardianTicket681:t.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:'gradios',hp}],party:state.monsters},result,{boot});
 assert.ok(settle(retreat,100,'撤退').ok);assert.equal(enterMine688(state,run,boot),false);
 const win=beginRegionalTrial686(state,run,opts);assert.ok(win);assert.deepEqual(win.opponent,retreat.opponent);assert.ok(settle(win,0,'勝利').ok);
 assert.equal(enterMine688(source,run,boot),false);assert.equal(enterMine688(state,run,{...boot,city649:false}),false);assert.equal(cityRoadPreparation680(run).routes.find(v=>v.id==='mine_road').trialStatus,'cleared');
 const exterior=run.exterior,gate=exterior.objects.find(o=>o.id==='gate:mine_road'),visited=run.visited.slice();
 assert.ok(enterMine688(state,run,boot));assert.ok(mineActive688(run));assert.equal(harborActive687(run),false);assert.equal(forestRegionActive684(run),false);
 const w=run.world;assert.deepEqual(cityRegionalProgress687(run),{name:'鉱山都市グランベル',found:0,total:4});assert.match(cityMapMarkup649(run),/#a57d45/);
 assert.equal(claim('plate').ok,false);assert.equal(regionalTrialStatus686(state,run,boot,'ferrogon').status,'locked');assert.equal(cityRememberPosition649(run,{x:22,y:24}),false);
 touch('granbel:warden');assert.ok(cityQuestDestinations682(run).some(d=>d.target==='granbel:blueprint'));assert.equal(cityQuestDestinations682(run).some(d=>d.target==='granbel:boss-ferrogon'),false);
 touch('door:granbel-forge');assert.equal(cityDistrict649(run),'鋼脈の鍛冶工房');touch('granbel:smith');assert.equal(claim('hammer').ok,false);
 touch('exit:granbel-forge');touch('granbel:ore');touch('granbel:crystal');touch('door:granbel-forge');assert.equal(touch('granbel:smith').mineReward688,'hammer');
 assert.equal(claimMineReward688(state,run,boot,'hammer',{...grant,equipmentLimit:0}).reason,'full');assert.ok(claim('hammer').ok);assert.equal(claim('hammer').reason,'claimed');assert.equal(state.equipment[0].name,GRANBEL_REWARDS688.hammer.name);assert.equal(state.equipment[0].affixes.length,4);
 touch('exit:granbel-forge');touch('door:granbel-control');touch('granbel:control-keeper');assert.match(touch('granbel:power').text,/制御図/);assert.equal(mineRecord688(run).powered,false);assert.equal(w.tiles[24][22],1);
 touch('granbel:blueprint');assert.ok(cityQuestDestinations682(run).some(d=>d.target==='granbel:power'));touch('granbel:power');assert.equal(mineRecord688(run).powered,true);assert.equal(w.mineOpened688,true);assert.equal(w.tiles[24][22],0);assert.equal(w.tiles[25][22],0);
 assert.equal(w.buildings.find(b=>b.mineFacade688==='control').powerOn688,true);assert.ok(flood(w,w.start).has('22,33'));assert.ok(w.objects.some(o=>o.id==='granbel:sealed-cache'));
 assert.equal(touch('granbel:control-keeper').mineReward688,'oath');assert.equal(createMagicCircleInstance(state,GRANBEL_CIRCLE688),null);
 const previous=globalThis.__practiceBoot450;globalThis.__practiceBoot450=boot;
 try{
  assert.equal(magicCircleCatalogForState685(source),MAGIC_CIRCLES);assert.ok(!MAGIC_CIRCLES.some(c=>c.id===GRANBEL_CIRCLE688));assert.equal(createMagicCircleInstance(source,GRANBEL_CIRCLE688),null);
  assert.ok(claim('oath').ok);assert.equal(claim('oath').reason,'claimed');normalizeMagicCircleState(state);assert.ok(equipMagicCircle(state,state.monsters[0],state.magicCircles.instances[0].instanceId).ok);
  const p=equippedMagicCircle(state.monsters[0],state);assert.equal(p.id,GRANBEL_CIRCLE688);assert.equal(magicCircleLevelEffect(p,1).surviveHpRate,.30);assert.equal(magicCircleLevelEffect(p,99).surviveHpRate,.50);assert.ok(Math.abs(circleOffense443(p)-1.36)<1e-9);
 }finally{if(previous===undefined)delete globalThis.__practiceBoot450;else globalThis.__practiceBoot450=previous;}
 touch('exit:granbel-control');assert.ok(cityQuestDestinations682(run).some(d=>d.target==='granbel:boss-ferrogon'));assert.equal(cityQuestDestinations682(run).some(d=>d.target==='granbel:sealed-cache'),false);
 assert.equal(touch('granbel:sealed-cache').mineReward688,'plate');assert.ok(claim('plate').ok);assert.equal(claim('plate').reason,'claimed');
 touch('door:granbel-inn');assert.equal(mineRestAllowed688(state,run,boot),false);assert.equal(touch('granbel:innkeeper').mineRest688,true);assert.ok(mineRestAllowed688(state,run,boot));touch('exit:granbel-inn');
 assert.equal(mineRestAllowed688(state,run,boot),false);assert.equal(cityJournal680(run).mine.complete.length,3);assert.deepEqual(run.visited,visited);
 assert.ok(touch('exit:granbel').transition);assert.equal(run.world,exterior);assert.deepEqual(run.position,{x:gate.x,y:gate.y-1});assert.equal(enterMine688(state,run,boot),false);
 touch('gate:mine_road');assert.ok(enterMine688(state,run,boot));assert.equal(run.world,w);assert.equal(mineRecord688(run).visits,2);assert.equal(mineRecord688(run).powered,true);assert.deepEqual(mineRecord688(run).claimed,['hammer','oath','plate']);assert.deepEqual(source,original);
});

test('Build688: steel shell and heat advance once per round, counter and cooling, isolated regional reward',()=>{
 const party=['a','b','c'].map(id=>({id,currentHp:1000})),mk=id=>{const e={cityGuardian681:id,id,hp:10000,maxHp:10000,currentMp:100,duel450:{skills:structuredClone(REGIONAL_TRIALS686[id].skills)}};return {e,b:{specialBattleType:'practice450',cityGuardianTicket681:{guardianId:id},enemies:[e],party,turn:1}};};
 const g=mk('gradios'),hit=(id,element='neutral',damageClass='physical',direct=true)=>regionalIncoming686(g.b,g.e,1000,{sourceId:id,element,damageClass,direct});
 assert.match(regionalSubtitle686(g.b,g.e),/鋼殻 3層/);assert.equal(hit('a'),300);assert.equal(hit('a'),300);assert.equal(hit('b'),300);assert.match(regionalChooseAction686(g.b,g.e),/riposte$/);
 assert.equal(hit('a','fire','magic'),600);assert.equal(hit('a','fire','magic'),600);assert.equal(hit('b','lightning','magic',false),500);assert.equal(hit('b','thunder','magic'),1050);assert.equal(hit('c','fire','magic'),1740);assert.ok(regionalBroken686(g.b,g.e));
 g.b.turn=2;assert.match(regionalSubtitle686(g.b,g.e),/鋼殻崩壊/);g.b.turn=3;assert.match(regionalSubtitle686(g.b,g.e),/鋼殻 3層/);g.e.hp=4000;assert.match(regionalSubtitle686(g.b,g.e),/鋼殻 2層/);assert.equal(regionalOffense686(g.b,g.e,false),1.3);
 const f=mk('ferrogon'),cool=(id,element='water',direct=true)=>regionalIncoming686(f.b,f.e,1000,{sourceId:id,element,damageClass:'magic',direct});
 assert.match(regionalSubtitle686(f.b,f.e),/熱量 2\/5/);assert.equal(regionalOffense686(f.b,f.e),1.2);assert.ok([937,938].includes(cool('a')));assert.ok([937,938].includes(cool('a')));assert.equal(cool('b','ice',false),750);assert.equal(cool('b','ice'),1750);assert.ok(regionalBroken686(f.b,f.e));
 f.b.turn=2;assert.match(regionalSubtitle686(f.b,f.e),/炉心冷却崩壊/);assert.equal(regionalOffense686(f.b,f.e),1);f.b.turn=3;assert.match(regionalSubtitle686(f.b,f.e),/熱量 2\/5/);f.b.turn=5;assert.match(regionalSubtitle686(f.b,f.e),/熱量 4\/5/);assert.match(regionalChooseAction686(f.b,f.e),/eruption$/);assert.equal(regionalOffense686(f.b,f.e),1.4);
 assert.equal(regionalIncoming686({...f.b,cityGuardianTicket681:null},f.e,1000,{sourceId:'a',element:'ice'}),1000);
 const {source,state,boot,run}=fixture678(),original=structuredClone(source),opts={boot,statsFor:calculatedStats,mpFor:maxMp};
 const touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 const settle=(id,t)=>settleRegionalTrial686(state,run,t.ticket,{cityGuardianTicket681:t.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:id,hp:0}],party:state.monsters},'勝利',{boot});
 touch('gate:mine_road');assert.ok(settle('gradios',beginRegionalTrial686(state,run,{...opts,id:'gradios'})).ok);assert.ok(enterMine688(state,run,boot));
 touch('door:granbel-control');touch('granbel:blueprint');touch('granbel:power');touch('exit:granbel-control');assert.equal(touch('granbel:boss-ferrogon').guardian681,'ferrogon');assert.equal(claimRegionalReward687(state,run,boot,'ferrogon',{createEquipment}).ok,false);
 const t=beginRegionalTrial686(state,run,{...opts,id:'ferrogon'});assert.ok(duelReady450(t.opponent.party));assert.ok(settle('ferrogon',t).ok);assert.equal(claimRegionalReward687(state,run,boot,'ferrogon',{createEquipment,equipmentLimit:0}).reason,'full');assert.ok(claimRegionalReward687(state,run,boot,'ferrogon',{createEquipment}).ok);assert.equal(claimRegionalReward687(state,run,boot,'ferrogon',{createEquipment}).reason,'claimed');assert.equal(state.equipment[0].name,'熔核の歯車環');assert.equal(state.equipment[0].affixes.length,4);assert.deepEqual(source,original);
 for(const id of ['gradios','ferrogon'])for(const frame of REGIONAL_FRAMES686)assert.equal(monsterSpriteUrl({cityGuardian681:id,speciesId:'slime'},frame),regionalFrameUrl686(id,frame));
});

import {createMercadiaWorld689,createMercadiaRoom689,enterTrade689,tradeRecord689,tradeActive689,claimTradeReward689,tradeRestAllowed689,TRADE_CIRCLE689,TRADE_REWARDS689} from '../src/chapterThree/TradeRegion689.js';

test('Build689: Velx independent access, actual warehouse wall, full trade reward and return',()=>{
 const {source,state,boot,run}=fixture678();source.magicCircles={version:4,unlocked:{},instances:[],owned:{},goldSpent:0};state.magicCircles=structuredClone(source.magicCircles);const original=structuredClone(source);
 const opts={boot,statsFor:calculatedStats,mpFor:maxMp,id:'velx'},grant={createEquipment,createMagicCircleInstance};
 const touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 assert.equal(enterTrade689(state,run,boot),false);assert.equal(touch('gate:trade_road').guardian681,'velx');
 assert.equal(cityGuardianRecord681(run).cleared,false);assert.equal(regionalTrialRecord686(run,'gradios').cleared,false);
 const settle=(id,t,hp=0,result='勝利')=>settleRegionalTrial686(state,run,t.ticket,{cityGuardianTicket681:t.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:id,hp}],party:state.monsters},result,{boot});
 const retreat=beginRegionalTrial686(state,run,opts);assert.ok(retreat);assert.ok(settle('velx',retreat,100,'撤退').ok);assert.equal(enterTrade689(state,run,boot),false);
 const win=beginRegionalTrial686(state,run,opts);assert.ok(win);assert.deepEqual(win.opponent,retreat.opponent);assert.ok(settle('velx',win).ok);assert.equal(enterTrade689(source,run,boot),false);
 assert.ok(enterTrade689(state,run,boot));assert.ok(tradeActive689(run));const world=run.world,initial=flood(world,world.start);
 assert.equal(initial.has('41,18'),false);assert.equal(cityRegionalProgress687(run).name,'交易都市メルカディア');assert.equal(regionalTrialStatus686(state,run,boot,'mercadia_mimic').status,'locked');
 touch('mercadia:warden');assert.ok(cityQuestDestinations682(run).some(v=>v.target==='mercadia:register'));assert.ok(!cityQuestDestinations682(run).some(v=>v.target==='mercadia:boss-mimic'));
 touch('door:mercadia-guild');touch('mercadia:guildmaster');assert.equal(claimTradeReward689(state,run,boot,'staff',grant).ok,false);touch('exit:mercadia-guild');
 touch('mercadia:invoice');touch('mercadia:seal');touch('door:mercadia-guild');assert.equal(touch('mercadia:guildmaster').tradeReward689,'staff');assert.equal(claimTradeReward689(state,run,boot,'staff',{...grant,equipmentLimit:0}).reason,'full');assert.ok(claimTradeReward689(state,run,boot,'staff',grant).ok);assert.equal(claimTradeReward689(state,run,boot,'staff',grant).reason,'claimed');touch('exit:mercadia-guild');
 touch('door:mercadia-archive');touch('mercadia:archivist');touch('mercadia:audit');assert.equal(world.tradeOpened689,false);touch('mercadia:register');touch('mercadia:audit');assert.equal(world.tradeOpened689,true);assert.ok(flood(world,world.start).has('41,18'));
 assert.equal(touch('mercadia:archivist').tradeReward689,'covenant');const prev=globalThis.__practiceBoot450;globalThis.__practiceBoot450=boot;
 try{assert.ok(!MAGIC_CIRCLES.some(c=>c.id===TRADE_CIRCLE689));assert.equal(createMagicCircleInstance(source,TRADE_CIRCLE689),null);assert.ok(claimTradeReward689(state,run,boot,'covenant',grant).ok);assert.equal(magicCircleLevelEffect(TRADE_CIRCLE689,1).reviveHpRate,.35);}finally{if(prev===undefined)delete globalThis.__practiceBoot450;else globalThis.__practiceBoot450=prev;}
 touch('exit:mercadia-archive');assert.ok(!cityQuestDestinations682(run).some(v=>v.target==='mercadia:sealed-cache'));assert.equal(touch('mercadia:sealed-cache').tradeReward689,'mantle');assert.ok(claimTradeReward689(state,run,boot,'mantle',grant).ok);
 assert.equal(touch('mercadia:boss-mimic').guardian681,'mercadia_mimic');const boss=beginRegionalTrial686(state,run,{...opts,id:'mercadia_mimic'});assert.ok(boss);assert.ok(settle('mercadia_mimic',boss).ok);assert.ok(claimRegionalReward687(state,run,boot,'mercadia_mimic',{createEquipment}).ok);assert.equal(claimRegionalReward687(state,run,boot,'mercadia_mimic',{createEquipment}).reason,'claimed');
 touch('door:mercadia-inn');touch('mercadia:innkeeper');assert.ok(tradeRestAllowed689(state,run,boot));touch('exit:mercadia-inn');assert.ok(touch('exit:mercadia').transition);assert.equal(tradeActive689(run),false);touch('gate:trade_road');assert.ok(enterTrade689(state,run,boot));assert.equal(run.world,world);assert.deepEqual(tradeRecord689(run).claimed,['staff','covenant','mantle']);assert.deepEqual(source,original);
});
test('Build689: distinct physical/magic sources break Velx and light/lightning break Vaur',()=>{
 const party=['a','b','c'].map(id=>({id,currentHp:1000})),mk=id=>{const e={cityGuardian681:id,id,hp:10000,maxHp:10000,currentMp:100,duel450:{skills:structuredClone(REGIONAL_TRIALS686[id].skills)}};return {e,b:{specialBattleType:'practice450',cityGuardianTicket681:{guardianId:id},enemies:[e],party,turn:1}};};
 const v=mk('velx'),hit=(id,element='neutral',damageClass='physical',direct=true)=>regionalIncoming686(v.b,v.e,1000,{sourceId:id,element,damageClass,direct});
 assert.equal(hit('a'),450);assert.equal(hit('b'),450);assert.equal(hit('a','light','magic'),562);assert.equal(hit('c','light','magic'),1812);assert.ok(regionalBroken686(v.b,v.e));v.b.turn=3;assert.match(regionalChooseAction686(v.b,v.e),/seize$/);
 const x=mk('mercadia_mimic'),strike=(id,element,direct=true)=>regionalIncoming686(x.b,x.e,1000,{sourceId:id,element,damageClass:'magic',direct});
 assert.equal(strike('a','light'),687);assert.equal(strike('a','thunder'),687);assert.equal(strike('b','light',false),550);assert.equal(strike('b','thunder'),1750);assert.ok(regionalBroken686(x.b,x.e));
 for(const id of ['velx','mercadia_mimic'])for(const frame of REGIONAL_FRAMES686)assert.equal(monsterSpriteUrl({cityGuardian681:id,speciesId:'slime'},frame),regionalFrameUrl686(id,frame));
});

import {createValdiaWorld690,createValdiaRoom690,enterHistory690,historyActive690,historyRecord690,claimHistoryReward690,historyRestAllowed690,HISTORY_ROOMS690,HISTORY_CIRCLE690} from '../src/chapterThree/HistoryRegion690.js';
import {defenseSupport690,defenseBrief690} from '../src/chapterThree/RegionalTrials686.js';

test('Build690: Alzeon independent access, authentic palace seal, exclusive gear, circle and repeatable travel',()=>{
 const {source,state,boot,run}=fixture678();source.magicCircles={version:4,unlocked:{},instances:[],owned:{},goldSpent:0};state.magicCircles=structuredClone(source.magicCircles);const original=structuredClone(source);
 const opts={boot,statsFor:calculatedStats,mpFor:maxMp,id:'alzeon'},grant={createEquipment,createMagicCircleInstance};
 const touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 const settle=(id,t,hp=0,result='勝利')=>settleRegionalTrial686(state,run,t.ticket,{cityGuardianTicket681:t.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:id,hp}],party:state.monsters},result,{boot});
 const fresh=createValdiaWorld690(),reach=flood(fresh,fresh.start);assert.equal(fresh.cols,46);assert.equal(fresh.rows,42);for(const o of fresh.objects)assert.equal(reach.has(o.x+','+o.y),o.id!=='valdia:boss-wraith',o.id);for(const key of Object.keys(HISTORY_ROOMS690)){const room=createValdiaRoom690(key),f=flood(room,room.start);for(const o of room.objects)assert.ok(f.has(o.x+','+o.y),o.id);}
 assert.equal(enterHistory690(state,run,boot),false);assert.equal(touch('gate:historic_road').guardian681,'alzeon');assert.equal(regionalTrialRecord686(run,'velx').cleared,false);
 const fail=beginRegionalTrial686(state,run,opts);assert.ok(fail);assert.ok(settle('alzeon',fail,1,'撤退').ok);assert.equal(enterHistory690(state,run,boot),false);
 const win=beginRegionalTrial686(state,run,opts);assert.ok(win);assert.deepEqual(win.opponent,fail.opponent);assert.ok(settle('alzeon',win).ok);assert.equal(enterHistory690(source,run,boot),false);assert.ok(enterHistory690(state,run,boot));assert.ok(historyActive690(run));const world=run.world;
 assert.equal(cityRegionalProgress687(run).name,'古王都ヴァルディア');assert.equal(regionalTrialStatus686(state,run,boot,'valdia_wraith').status,'locked');assert.equal(cityRememberPosition649(run,{x:23,y:15}),false);
 touch('valdia:warden');assert.ok(cityQuestDestinations682(run).some(q=>q.target==='valdia:chronicle'));assert.ok(!cityQuestDestinations682(run).some(q=>q.target==='valdia:boss-wraith'));
 touch('door:valdia-sanctuary');touch('valdia:armorer');assert.equal(claimHistoryReward690(state,run,boot,'sword',grant).ok,false);touch('exit:valdia-sanctuary');
 touch('valdia:crest');touch('valdia:epitaph');touch('door:valdia-sanctuary');assert.equal(touch('valdia:armorer').historyReward690,'sword');assert.equal(claimHistoryReward690(state,run,boot,'sword',{...grant,equipmentLimit:0}).reason,'full');assert.ok(claimHistoryReward690(state,run,boot,'sword',grant).ok);assert.equal(claimHistoryReward690(state,run,boot,'sword',grant).reason,'claimed');touch('exit:valdia-sanctuary');
 touch('door:valdia-memorial');touch('valdia:historian');touch('valdia:reconcile');assert.equal(world.historyOpened690,false);touch('valdia:chronicle');touch('valdia:reconcile');assert.equal(world.historyOpened690,true);assert.ok(flood(world,world.start).has('23,6'));
 assert.equal(touch('valdia:historian').historyReward690,'remembrance');const prev=globalThis.__practiceBoot450;globalThis.__practiceBoot450=boot;
 try{assert.ok(!MAGIC_CIRCLES.some(c=>c.id===HISTORY_CIRCLE690));assert.equal(createMagicCircleInstance(source,HISTORY_CIRCLE690),null);assert.ok(claimHistoryReward690(state,run,boot,'remembrance',grant).ok);assert.equal(magicCircleLevelEffect(HISTORY_CIRCLE690,1).surviveHpRate,.25);}finally{if(prev===undefined)delete globalThis.__practiceBoot450;else globalThis.__practiceBoot450=prev;}
 touch('exit:valdia-memorial');assert.ok(!cityQuestDestinations682(run).some(q=>q.target==='valdia:sealed-cache'));assert.equal(touch('valdia:sealed-cache').historyReward690,'armor');assert.ok(claimHistoryReward690(state,run,boot,'armor',grant).ok);
 assert.equal(touch('valdia:boss-wraith').guardian681,'valdia_wraith');const boss=beginRegionalTrial686(state,run,{...opts,id:'valdia_wraith'});assert.ok(boss);assert.ok(settle('valdia_wraith',boss).ok);assert.ok(claimRegionalReward687(state,run,boot,'valdia_wraith',{createEquipment}).ok);assert.equal(claimRegionalReward687(state,run,boot,'valdia_wraith',{createEquipment}).reason,'claimed');
 touch('door:valdia-inn');touch('valdia:innkeeper');assert.ok(historyRestAllowed690(state,run,boot));touch('exit:valdia-inn');assert.ok(touch('exit:valdia').transition);assert.equal(historyActive690(run),false);assert.deepEqual(run.position,{x:36,y:2});touch('gate:historic_road');assert.ok(enterHistory690(state,run,boot));assert.equal(run.world,world);assert.deepEqual(historyRecord690(run).claimed,['sword','remembrance','armor']);assert.deepEqual(source,original);
});
test('Build690: defense is voluntary, real gate receipts remove support, retry recalculates, reward stays GM-only',()=>{
 const {source,state,boot,run}=fixture678(),original=structuredClone(source),opts={boot,statsFor:calculatedStats,mpFor:maxMp,id:'royal_marshal'};
 const touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
 const settle=(id,t,hp=0,result='勝利')=>settleRegionalTrial686(state,run,t.ticket,{cityGuardianTicket681:t.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:id,hp}],party:state.monsters},result,{boot});
 const fresh=defenseSupport690(run);assert.equal(fresh.count,5);assert.ok(Math.abs(fresh.hpRate-.60)<1e-8);assert.ok(Math.abs(fresh.attackRate-.70)<1e-8);assert.ok(Math.abs(fresh.defenseRate-.86)<1e-8);assert.equal(defenseBrief690(run).briefed,false);assert.equal(beginRegionalTrial686(state,run,opts),null);
 assert.equal(touch('defense:royal_marshal').guardian681,'royal_marshal');assert.equal(defenseBrief690(run).briefed,true);assert.equal(regionalTrialRecord686(run,'royal_marshal').attempts,0);
 assert.equal(beginRegionalTrial686(source,run,opts),null);const first=beginRegionalTrial686(state,run,opts);assert.ok(first);assert.equal(first.ticket.defenseSupport690.count,5);assert.ok(Object.isFrozen(first.ticket.defenseSupport690.allies));assert.ok(settle('royal_marshal',first,100,'撤退').ok);assert.equal(defenseBrief690(run).cleared,false);
 assert.equal(claimRegionalReward687(state,run,boot,'royal_marshal',{createEquipment}).ok,false);
 touch('gate:forest_road');const el=beginCityGuardian681(state,run,{boot,statsFor:calculatedStats,mpFor:maxMp});assert.ok(el);assert.ok(settleCityGuardian681(state,run,el.ticket,{cityGuardianTicket681:el.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:'elvard',hp:0}],party:state.monsters},'勝利',{boot}).ok);
 for(const [route,id] of [['harbor_road','nerevas'],['mine_road','gradios'],['trade_road','velx'],['historic_road','alzeon']]){touch('gate:'+route);const t=beginRegionalTrial686(state,run,{...opts,id});assert.ok(t);assert.ok(settle(id,t).ok);}
 assert.equal(defenseSupport690(run).count,0);assert.equal(defenseBrief690(run).lastSupport.count,5);
 touch('defense:royal_marshal');const last=beginRegionalTrial686(state,run,opts);assert.ok(last);assert.equal(last.ticket.defenseSupport690.count,0);assert.ok(last.opponent.party[0].duel.stats.hp>first.opponent.party[0].duel.stats.hp);assert.ok(last.opponent.party[0].duel.stats.atk>first.opponent.party[0].duel.stats.atk);assert.ok(last.opponent.party[0].duel.stats.def>first.opponent.party[0].duel.stats.def);
 assert.equal(settle('royal_marshal',last,1).ok,false);assert.ok(settle('royal_marshal',last).ok);assert.equal(defenseBrief690(run).cleared,true);
 assert.equal(claimRegionalReward687(state,run,boot,'royal_marshal',{createEquipment,equipmentLimit:0}).reason,'full');assert.ok(claimRegionalReward687(state,run,boot,'royal_marshal',{createEquipment}).ok);assert.equal(claimRegionalReward687(state,run,boot,'royal_marshal',{createEquipment}).reason,'claimed');assert.equal(run.world,run.exterior);assert.ok(cityJournal680(run).complete.some(q=>q.id==='defense690'));assert.deepEqual(source,original);
});
test('Build690: knight dark counters, wraith light counters, royal formation requires three distinct actors',()=>{
 const party=['a','b','c'].map(id=>({id,currentHp:1000})),mk=id=>{const e={cityGuardian681:id,id,hp:10000,maxHp:10000,currentMp:100,duel450:{skills:structuredClone(REGIONAL_TRIALS686[id].skills)}};return {e,b:{specialBattleType:'practice450',cityGuardianTicket681:{guardianId:id},enemies:[e],party,turn:1}};};
 const a=mk('alzeon'),hit=(id,element,direct=true)=>regionalIncoming686(a.b,a.e,1000,{sourceId:id,element,damageClass:'physical',direct});
 assert.equal(hit('a','dark'),500);assert.equal(hit('a','dark'),500);assert.equal(hit('b','dark',false),400);assert.equal(hit('b','dark'),1812);assert.ok(regionalBroken686(a.b,a.e));a.b.turn=3;assert.match(regionalChooseAction686(a.b,a.e),/dispel$/);
 const x=mk('valdia_wraith'),strike=(id,element)=>regionalIncoming686(x.b,x.e,1000,{sourceId:id,element,damageClass:'magic'});
 assert.equal(strike('a','light'),715);assert.equal(strike('b','light'),1820);assert.ok(regionalBroken686(x.b,x.e));
 const y=mk('royal_marshal'),attack=(id,direct=true)=>regionalIncoming686(y.b,y.e,1000,{sourceId:id,element:'neutral',damageClass:'physical',direct});
 assert.equal(attack('a'),500);assert.equal(attack('a'),500);assert.equal(attack('b'),500);assert.equal(attack('c',false),500);assert.equal(attack('c'),1400);assert.ok(regionalBroken686(y.b,y.e));assert.equal(regionalOffense686(y.b,y.e,true),.4);
 for(const id of ['alzeon','valdia_wraith','royal_marshal'])for(const frame of REGIONAL_FRAMES686)assert.equal(monsterSpriteUrl({cityGuardian681:id,speciesId:'slime'},frame),regionalFrameUrl686(id,frame));
});

import {ROYAL_WAVES691,ROYAL_INTRO691,ROYAL_CAMPAIGN_STAGES691,royalEnemyId691,beginRoyalCampaign691,settleRoyalCampaign691,cancelRoyalCampaign691,royalCampaignStatus691,royalEndingPages691,completeRoyalEnding691,canBeginRoyalCampaign691,createRoyalStage691,royalAftermathJournal700,royalDeparturePages700,completeRoyalDeparture700,ROYAL_CITIZENS700,reportRoyalRelief701} from '../src/chapterThree/RoyalCampaign691.js';
import {regionalPhase686} from '../src/chapterThree/RegionalTrials686.js';
function royalFixture691(){
 const f=fixture678(),{run,state,boot}=f,o=run.world.objects.find(o=>o.id==='defense:royal_marshal'),opts={boot,statsFor:calculatedStats,mpFor:maxMp};
 const touch=()=>{assert.ok(cityRememberPosition649(run,o));assert.equal(cityInteract649(run,o).guardian681,'royal_marshal');};
 const members=()=>state.party.map(id=>state.monsters.find(m=>m.id===id));
 const battle=(t,hp=0)=>({royalCampaignTicket691:t.ticket,specialBattleType:'practice450',resultSettled:true,enemies:t.opponent.party.map((p,i)=>({id:royalEnemyId691(t.ticket.stage,i),cityGuardian681:p.cityGuardian681,hp})),party:members()});
 const settle=(t,result='勝利',hp=0)=>settleRoyalCampaign691(state,run,t.ticket,battle(t,hp),result,{boot});
 return {...f,opts,touch,members,battle,settle};
}
test('Build691: five four-unit waves then king, immutable support, no fake victory or normal save effects',()=>{
 const {source,state,run,boot,opts,touch,members,battle,settle}=royalFixture691(),before=structuredClone(source);
 assert.equal(ROYAL_CAMPAIGN_STAGES691,6);assert.equal(ROYAL_WAVES691.length,5);assert.ok(ROYAL_WAVES691.every(w=>w.roles.length===4));assert.equal(ROYAL_INTRO691.length,8);
 assert.equal(beginRoyalCampaign691(state,run,opts),null);touch();assert.equal(beginRoyalCampaign691(source,run,opts),null);assert.equal(beginRoyalCampaign691(state,run,{...opts,boot:{...boot,city649:false}}),null);
 assert.equal(regionalTrialRecord686(run,'royal_marshal').cleared,false);assert.equal(regionalTrialStatus686(state,run,boot,'royal_king').status,'locked');
 let t=beginRoyalCampaign691(state,run,opts);assert.ok(t);assert.equal(t.ticket.defenseSupport690.count,5);assert.ok(Object.isFrozen(t.ticket.defenseSupport690));assert.equal(run.exterior.royalAttack691,true);assert.equal(beginRoyalCampaign691(state,run,opts),null);
 const hp=members()[0].currentHp,mp=members()[0].currentMp;
 assert.equal(settle(t,'勝利',1).ok,false);assert.equal(settleRoyalCampaign691(state,run,{...t.ticket},battle(t),'勝利',{boot}).ok,false);
 const wrong=battle(t);wrong.enemies[0].id='forged';assert.equal(settleRoyalCampaign691(state,run,t.ticket,wrong,'勝利',{boot}).ok,false);
 for(let stage=1;stage<=6;stage++){
  assert.equal(t.ticket.stage,stage);assert.equal(t.opponent.party.length,stage===6?1:4);assert.ok(duelReady450(t.opponent.party));assert.equal(t.ticket.defenseSupport690.count,5);assert.equal(members()[0].currentHp,hp);assert.equal(members()[0].currentMp,mp);
  const prev=t,v=settle(t);assert.ok(v.ok);assert.equal(settle(prev).ok,false);
  if(stage<6){assert.ok(v.next);assert.equal(royalCampaignStatus691(run).ending,null);t=v.next;}
  else{assert.equal(v.ending.outcome,'victory');assert.equal(v.ending.stage,6);assert.equal(royalCampaignStatus691(run).wins,1);}
 }
 assert.equal(royalCampaignStatus691(run).active,false);assert.equal(royalCampaignStatus691(run).endingRead,false);assert.equal(canBeginRoyalCampaign691(state,run,boot),false);assert.equal(royalEndingPages691(source,run,boot),null);assert.ok(royalEndingPages691(state,run,boot).some(p=>/イオネア/.test(p.speaker)));assert.ok(royalEndingPages691(state,run,boot).some(p=>/リオネルとサイラーン/.test(p.text)));
 assert.ok(cityJournal680(run).active.some(q=>q.id==='finale691'));assert.ok(completeRoyalEnding691(state,run,boot));assert.equal(run.exterior.royalAttack691,false);assert.equal(royalCampaignStatus691(run).endingRead,true);assert.ok(cityJournal680(run).complete.some(q=>q.id==='finale691'));assert.deepEqual(source,before);
});
test('Build691: defeat reaches the same chapter IV hook; retreat is not a story ending; replay support is recomputed',()=>{
 const {source,state,run,boot,opts,touch,members,settle}=royalFixture691(),before=structuredClone(source);touch();
 let t=beginRoyalCampaign691(state,run,opts);assert.ok(t);assert.equal(settle(t,'敗北',10).ok,false);assert.ok(settle(t,'撤退',10).retreated);assert.equal(royalCampaignStatus691(run).ending,null);assert.equal(run.exterior.royalAttack691,false);assert.equal(completeRoyalEnding691(state,run,boot),false);
 t=beginRoyalCampaign691(state,run,opts);assert.ok(t);const firstStats=t.opponent.party[0].duel.stats;const vitals=members().map(m=>m.currentHp);
 for(const m of members())m.currentHp=0;
 const end=settle(t,'敗北',10);assert.ok(end.ok);assert.equal(end.ending.outcome,'defeat');assert.equal(end.ending.stage,1);assert.equal(royalCampaignStatus691(run).wins,0);assert.ok(royalEndingPages691(state,run,boot).some(p=>p.title==='名前を、記録する'));assert.ok(completeRoyalEnding691(state,run,boot));assert.ok(royalDeparturePages700(state,run,boot).at(-1).title.includes('CHAPTER IV'));
 members().forEach((m,i)=>m.currentHp=vitals[i]);
 const gate=run.world.objects.find(o=>o.id==='gate:historic_road');assert.ok(cityRememberPosition649(run,gate));cityInteract649(run,gate);
 const trial=beginRegionalTrial686(state,run,{...opts,id:'alzeon'});assert.ok(trial);assert.ok(settleRegionalTrial686(state,run,trial.ticket,{cityGuardianTicket681:trial.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:'alzeon',hp:0}],party:members()},'勝利',{boot}).ok);
 touch();const replay=beginRoyalCampaign691(state,run,opts);assert.ok(replay);assert.equal(replay.ticket.defenseSupport690.count,4);assert.ok(replay.opponent.party[0].duel.stats.hp>firstStats.hp);assert.ok(Object.isFrozen(replay.ticket.defenseSupport690));assert.ok(cancelRoyalCampaign691(state,run,replay.ticket,{boot}));assert.equal(royalCampaignStatus691(run).firstEnding.outcome,'defeat');assert.deepEqual(source,before);
});
test('Build691: royal king has irreversible three phases, turn weakness, no fake campaign, final counter and sprite coverage',()=>{
 const ticket={guardianId:'royal_king',defenseSupport690:{count:4}},e={id:'king',cityGuardian681:'royal_king',hp:10000,maxHp:10000,currentMp:200,duel450:{skills:structuredClone(REGIONAL_TRIALS686.royal_king.skills)}},party=['a','b','c'].map(id=>({id,currentHp:1000})),b={specialBattleType:'practice450',cityGuardianTicket681:ticket,royalCampaignTicket691:ticket,enemies:[e],party,turn:1};
 const hit=(id,element,direct=true)=>regionalIncoming686(b,e,1000,{sourceId:id,element,damageClass:'magic',direct});
 assert.equal(regionalIncoming686({...b,royalCampaignTicket691:null},e,1000,{sourceId:'a',element:'dark'}),1000);
 assert.equal(regionalPhase686(b,e),1);assert.equal(hit('a','dark'),455);assert.equal(hit('a','dark'),455);assert.equal(hit('b','light'),350);assert.equal(hit('b','dark'),1950>3000?3000:1950);assert.ok(regionalBroken686(b,e));
 b.turn=3;e.hp=6500;assert.equal(regionalPhase686(b,e),2);assert.equal(regionalOffense686(b,e),1.3);assert.match(regionalChooseAction686(b,e),/usurp$/);
 b.turn=4;e.hp=2500;assert.equal(regionalPhase686(b,e),3);assert.equal(regionalOffense686(b,e),1.6);assert.equal(hit('a','fire'),600);assert.equal(hit('b','earth'),1500);assert.ok(regionalBroken686(b,e));assert.match(regionalChooseAction686(b,e),/last$/);
 e.hp=9000;assert.equal(regionalPhase686(b,e),3);assert.match(regionalSubtitle686(b,e),/6\/6.*4\/5/);
 for(const id of ['royal_king','royal_blade','royal_shield','royal_mage','royal_medic','royal_hunter'])for(const pose of REGIONAL_FRAMES686)assert.equal(monsterSpriteUrl({cityGuardian681:id,speciesId:'slime'},pose),regionalFrameUrl686(id,pose));
});

import {ROYAL_STORY_CAST692,royalStoryCast692} from '../src/chapterThree/RoyalCampaign691.js';
import {cityRoyalDamage692,royalScar701} from '../src/chapterThree/CityField649.js';
test('Build692: final story uses established portraits and Ionea atlas; ruined city appearance never changes collision',()=>{
 const {run,state,boot,opts,touch,members,settle}=royalFixture691();touch();
 const heroes=royalStoryCast692(ROYAL_INTRO691[2]);assert.deepEqual(heroes.map(c=>c.id),['myth_enami','myth_yori','myth_hide','myth_rion']);assert.ok(heroes.every(c=>c.asset.includes('/assets/monsters/myth_')));
 assert.equal(ROYAL_STORY_CAST692.ionea.asset,'assets/ui/primordial/ionea422.png');assert.deepEqual(ROYAL_STORY_CAST692.ionea.atlas.box,[450,0,824,416]);
 const layout=JSON.stringify({tiles:run.world.tiles,buildings:run.world.buildings,objects:run.world.objects});assert.ok(run.world.buildings.every(b=>cityRoyalDamage692(run.world,b)===null));
 const t=beginRoyalCampaign691(state,run,opts);assert.ok(t);assert.ok(run.world.buildings.filter(b=>cityRoyalDamage692(run.world,b)).length>0);
 assert.ok(run.world.buildings.filter(b=>!b.door).every(b=>cityRoyalDamage692(run.world,b)===null));
 assert.deepEqual(JSON.stringify({tiles:run.world.tiles,buildings:run.world.buildings,objects:run.world.objects}),layout);
 for(const m of members())m.currentHp=0;assert.ok(settle(t,'敗北',100).ok);
 const pages=royalEndingPages691(state,run,boot);assert.deepEqual(royalStoryCast692(pages.find(p=>p.title==='閉じない世界')).map(c=>c.id),['ionea']);assert.deepEqual(royalStoryCast692(pages.find(p=>p.title==='向こう側からの反応')).map(c=>c.id),['lionel','sairan']);
 assert.ok(completeRoyalEnding691(state,run,boot));assert.ok(run.world.buildings.some(b=>cityRoyalDamage692(run.world,b)!==null));const original=JSON.parse(layout);assert.deepEqual(run.world.tiles,original.tiles);assert.deepEqual(run.world.buildings,original.buildings);assert.deepEqual(run.world.objects.map(o=>[o.id,o.x,o.y]),original.objects.map(o=>[o.id,o.x,o.y]));
});
test('Build692: all 32 guardian support combinations reduce every stage monotonically without overflow',()=>{
 const base={hp:10000,partyHp:40000,atk:1000,matk:900,def:700,mdef:650,spd:500,mp:120,level:300},stats=new Map();
 const routes=[['forest_road','elvard'],['harbor_road','nerevas'],['mine_road','gradios'],['trade_road','velx'],['historic_road','alzeon']];
 for(let mask=0;mask<32;mask++){
  const {run,state,boot}=fixture678(),opts={boot,statsFor:calculatedStats,mpFor:maxMp},touch=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(cityRememberPosition649(run,o));return cityInteract649(run,o);};
  for(let i=0;i<5;i++)if(mask&(1<<i)){
   const [route,id]=routes[i];touch('gate:'+route);
   const t=id==='elvard'?beginCityGuardian681(state,run,opts):beginRegionalTrial686(state,run,{...opts,id});assert.ok(t);
   const b={cityGuardianTicket681:t.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:id,hp:0}],party:state.monsters};
   assert.ok((id==='elvard'?settleCityGuardian681:settleRegionalTrial686)(state,run,t.ticket,b,'勝利',{boot}).ok);
  }
  const support=defenseSupport690(run),waves=Array.from({length:6},(_,i)=>createRoyalStage691(i+1,base,support));assert.equal(support.count,5-mask.toString(2).replaceAll('0','').length);
  for(const [i,w] of waves.entries()){assert.equal(w.party.length,i===5?1:4);assert.ok(duelReady450(w.party));assert.ok(w.party.every(p=>Object.values(p.duel.stats).every(v=>Number.isFinite(v)&&v>=0&&v<=1e12)));}
  stats.set(mask,waves);
 }
 for(let mask=0;mask<32;mask++)for(let i=0;i<5;i++)if(!(mask&(1<<i))){
  const a=stats.get(mask),b=stats.get(mask|(1<<i));
  for(let w=0;w<6;w++)for(let j=0;j<a[w].party.length;j++)for(const k of ['hp','atk','matk','def','mdef'])assert.ok(a[w].party[j].duel.stats[k]<=b[w].party[j].duel.stats[k],mask+':'+i+':'+w+':'+k);
 }
});


test('Build691: both guardians use exactly the original eight separately named WebP frames',()=>{
 const expected=['idle1','idle2','idle3','walk1','walk2','attack','damage','down'];
 assert.deepEqual(ELVARD_FRAMES681,expected);assert.deepEqual(REGIONAL_FRAMES686,expected);
 const g=REGIONAL_TRIALS686.gradios;assert.equal(g.skills.length,5);assert.equal(g.skills.find(s=>s.id==='gradios686-bind').slow,.25);
 for(const pose of expected){assert.match(elvardFrameUrl681(pose),new RegExp('elvard-'+pose+'\\.webp'));assert.match(regionalFrameUrl686('gradios',pose),new RegExp('gradios-'+pose+'\\.webp'));assert.equal(monsterSpriteUrl({cityGuardian681:'gradios',speciesId:'slime'},pose),regionalFrameUrl686('gradios',pose));}
 for(const pose of ['riposte','thunder','overdrive','break','bind','slash','cast','special']){assert.equal(regionalFrameUrl686('gradios',pose),regionalFrameUrl686('gradios','idle1'));assert.equal(elvardFrameUrl681(pose),elvardFrameUrl681('idle1'));}
 assert.equal(regionalFrameUrl686('nerevas','riposte'),regionalFrameUrl686('nerevas','idle1'));
 for(const id of ['nerevas','velx','alzeon'])for(const pose of expected){assert.match(regionalFrameUrl686(id,pose),new RegExp(id+'-'+pose+'\\.webp'));assert.equal(monsterSpriteUrl({cityGuardian681:id,speciesId:'slime'},pose),regionalFrameUrl686(id,pose));}
 assert.match(regionalFrameUrl686('valgrow','riposte'),/valgrow-idle1\.webp\?/);
});


test('Build691: guardian presentation is isolated and skill names select only native poses',async()=>{const {GUARDIAN_ART692,guardianSkillVisual692}=await import('../src/chapterThree/RegionalTrials686.js');assert.deepEqual(Object.keys(GUARDIAN_ART692),['nerevas','gradios','velx','alzeon']);for(const id of Object.keys(GUARDIAN_ART692)){for(const skill of REGIONAL_TRIALS686[id].skills){const v=guardianSkillVisual692(id,'practice450:enemy-city-'+id+':'+skill.id);assert.equal(v.kind,skill.id.split('-').at(-1));assert.equal(v.magic,skill.damageClass==='magic'||skill.type==='buff');}}assert.equal(guardianSkillVisual692('ferrogon','anything'),null);});


test('Build691: five guardian reward circles use the new approved WebP art without changing effects',()=>{
 const expected=[['ch3_elvard_canopy685','filnea685','shield'],['ch3_nerevas_tide687','riveria687','rage'],['ch3_gradios_oath688','granbel688','lastLife'],['ch3_velx_covenant689','mercadia689','revive'],['ch3_alzeon_remembrance690','valdia690','lastLife']];
 const {boot,source,state}=fixture678(),previous=globalThis.__practiceBoot450;
 try{
  delete globalThis.__practiceBoot450;
  for(const [id] of expected)assert.equal(magicCircleById(id).id,id);
  globalThis.__practiceBoot450=boot;
  assert.equal(magicCircleCatalogForState685(source),MAGIC_CIRCLES);
  for(const [id,folder,effect] of expected){const entry=magicCircleById(id);assert.equal(entry.id,id);assert.equal(entry.asset,'./assets/chapter-three/'+folder+'/circle.webp');assert.deepEqual(entry.frames,[entry.asset]);assert.equal(entry.effect,effect);assert.ok(!MAGIC_CIRCLES.some(c=>c.id===id));}
 }finally{if(previous===undefined)delete globalThis.__practiceBoot450;else globalThis.__practiceBoot450=previous;}
});


test('Build693: region boss effects stay separate from guardian circles, with correct native poses and skill classes',async()=>{const {REGIONAL_BOSS_VISUAL693,regionalBossSkillVisual693,GUARDIAN_ART692}=await import('../src/chapterThree/RegionalTrials686.js');assert.deepEqual(Object.keys(REGIONAL_BOSS_VISUAL693),['valgrow','thalass','ferrogon','mercadia_mimic','valdia_wraith']);for(const [id,art] of Object.entries(REGIONAL_BOSS_VISUAL693)){assert.ok(!Object.hasOwn(GUARDIAN_ART692,id));for(const skill of REGIONAL_TRIALS686[id].skills){const v=regionalBossSkillVisual693(id,'practice450:enemy-city-'+id+':'+skill.id);assert.equal(v.kind,skill.id.split('-').at(-1));assert.equal(v.magic,skill.damageClass==='magic'||skill.type==='buff');}for(const pose of REGIONAL_FRAMES686){const u=regionalFrameUrl686(id,pose);assert.ok(u.includes(id+'-'+pose+(art.pixel?'.webp?':'.svg')));assert.equal(monsterSpriteUrl({cityGuardian681:id,speciesId:'slime'},pose),u);}}assert.equal(regionalBossSkillVisual693('gradios','anything'),null);assert.equal(regionalBossSkillVisual693('royal_marshal','anything'),null);});

test('Build693: Thalass uses all eight high-resolution WebP frames',()=>{for(const pose of REGIONAL_FRAMES686)assert.match(regionalFrameUrl686('thalass',pose),new RegExp('thalass-'+pose+'\\.webp\\?'));});

test('Build693: Ferrogon uses exactly the eight native WebP frames',()=>{assert.equal(REGIONAL_FRAMES686.length,8);for(const pose of REGIONAL_FRAMES686){assert.match(regionalFrameUrl686('ferrogon',pose),new RegExp('ferrogon-'+pose+'\\.webp\\?'));assert.equal(monsterSpriteUrl({cityGuardian681:'ferrogon',speciesId:'slime'},pose),regionalFrameUrl686('ferrogon',pose));}assert.equal(regionalFrameUrl686('ferrogon','special'),regionalFrameUrl686('ferrogon','idle1'));});

test('Build693: Vaul uses exactly the eight native WebP frames',()=>{assert.equal(REGIONAL_FRAMES686.length,8);for(const pose of REGIONAL_FRAMES686){assert.match(regionalFrameUrl686('mercadia_mimic',pose),new RegExp('mercadia_mimic-'+pose+'\\.webp\\?'));assert.equal(monsterSpriteUrl({cityGuardian681:'mercadia_mimic',speciesId:'slime'},pose),regionalFrameUrl686('mercadia_mimic',pose));}assert.equal(regionalFrameUrl686('mercadia_mimic','special'),regionalFrameUrl686('mercadia_mimic','idle1'));});

test('Build693: all five region bosses use exactly eight WebP battle frames',async()=>{const {REGIONAL_BOSS_VISUAL693}=await import('../src/chapterThree/RegionalTrials686.js');assert.equal(REGIONAL_FRAMES686.length,8);assert.equal(Object.keys(REGIONAL_BOSS_VISUAL693).length,5);for(const [id,art] of Object.entries(REGIONAL_BOSS_VISUAL693)){assert.equal(art.pixel,true);const urls=REGIONAL_FRAMES686.map(pose=>regionalFrameUrl686(id,pose));assert.equal(new Set(urls).size,8);for(const pose of REGIONAL_FRAMES686){assert.match(regionalFrameUrl686(id,pose),new RegExp(id+'-'+pose+'\\.webp\\?'));assert.equal(monsterSpriteUrl({cityGuardian681:id,speciesId:'slime'},pose),regionalFrameUrl686(id,pose));}assert.equal(regionalFrameUrl686(id,'special'),regionalFrameUrl686(id,'idle1'));}});

test('Build693 r2: Regnas uses a distinct refreshed art revision for all native poses',()=>{for(const pose of REGIONAL_FRAMES686)assert.ok(regionalFrameUrl686('valdia_wraith',pose).endsWith('.webp?v=3.1.362-region693-r2'));assert.ok(regionalFrameUrl686('ferrogon','idle1').endsWith('.webp?v=3.1.362-region693'));});


test('Build694: human Valzen uses eight distinct WebP frame URLs and four independent royal skill effects',async()=>{const {ROYAL_BOSS_VISUAL694,REGIONAL_PRESENTATION694,royalBossSkillVisual694,REGIONAL_BOSS_VISUAL693,GUARDIAN_ART692}=await import('../src/chapterThree/RegionalTrials686.js');const id='royal_marshal';assert.equal(REGIONAL_TRIALS686[id].race,'human');assert.equal(ROYAL_BOSS_VISUAL694[id].pixel,true);assert.equal(Object.keys(REGIONAL_BOSS_VISUAL693).length,5);assert.ok(!Object.hasOwn(GUARDIAN_ART692,id));assert.equal(REGIONAL_PRESENTATION694[id],ROYAL_BOSS_VISUAL694[id]);const urls=REGIONAL_FRAMES686.map(pose=>regionalFrameUrl686(id,pose));assert.equal(new Set(urls).size,8);for(const pose of REGIONAL_FRAMES686){assert.match(regionalFrameUrl686(id,pose),new RegExp(id+'-'+pose+'\\.webp\\?'));assert.equal(monsterSpriteUrl({cityGuardian681:id,speciesId:'slime'},pose),regionalFrameUrl686(id,pose));}assert.equal(regionalFrameUrl686(id,'special'),regionalFrameUrl686(id,'idle1'));for(const skill of REGIONAL_TRIALS686[id].skills){const v=royalBossSkillVisual694(id,'practice450:enemy-city-'+id+':'+skill.id);assert.equal(v.kind,skill.id.split('-').at(-1));assert.equal(v.magic,skill.damageClass==='magic'||skill.type==='buff');}assert.equal(royalBossSkillVisual694('ferrogon','anything'),null);});

test('Build694: human king uses eight independent WebP frames and four royal skill effects',async()=>{const {ROYAL_BOSS_VISUAL694,REGIONAL_PRESENTATION694,royalBossSkillVisual694,REGIONAL_BOSS_VISUAL693,GUARDIAN_ART692}=await import('../src/chapterThree/RegionalTrials686.js');const id='royal_king';assert.equal(REGIONAL_TRIALS686[id].race,'human');assert.equal(ROYAL_BOSS_VISUAL694[id].pixel,true);assert.equal(Object.keys(REGIONAL_BOSS_VISUAL693).length,5);assert.ok(!Object.hasOwn(GUARDIAN_ART692,id));assert.equal(REGIONAL_PRESENTATION694[id],ROYAL_BOSS_VISUAL694[id]);assert.equal(REGIONAL_FRAMES686.length,8);const urls=REGIONAL_FRAMES686.map(pose=>regionalFrameUrl686(id,pose));assert.equal(new Set(urls).size,8);for(const pose of REGIONAL_FRAMES686){assert.match(regionalFrameUrl686(id,pose),new RegExp(id+'-'+pose+'\\.webp\\?'));assert.equal(monsterSpriteUrl({cityGuardian681:id,speciesId:'slime'},pose),regionalFrameUrl686(id,pose));}assert.equal(regionalFrameUrl686(id,'special'),regionalFrameUrl686(id,'idle1'));for(const skill of REGIONAL_TRIALS686[id].skills){const v=royalBossSkillVisual694(id,'practice450:enemy-city-'+id+':'+skill.id);assert.equal(v.kind,skill.id.split('-').at(-1));assert.equal(v.magic,skill.damageClass==='magic'||skill.type==='buff');}assert.equal(royalBossSkillVisual694('royal_blade','anything'),null);});


// Build695 dark royal presentation: keep the original royal combat definitions intact.
test('Build695: all five royal roles have eight WebP poses and isolated skill presentation',async()=>{
 const {ROYAL_TROOP_VISUAL695,REGIONAL_PRESENTATION694,REGIONAL_BOSS_VISUAL693,GUARDIAN_ART692,isRoyalTroopVisual695,royalTroopSkillVisual695,isRegionalTrial686}=await import('../src/chapterThree/RegionalTrials686.js');
 const {createRoyalStage691}=await import('../src/chapterThree/RoyalCampaign691.js');
 const ids=['royal_blade','royal_shield','royal_mage','royal_medic','royal_hunter'];assert.deepEqual(Object.keys(ROYAL_TROOP_VISUAL695).sort(),ids.slice().sort());assert.equal(Object.keys(REGIONAL_BOSS_VISUAL693).length,5);
 const base={hp:1000,partyHp:4000,atk:100,matk:100,def:50,mdef:50,spd:10,mp:120,level:100},support={hpRate:1,attackRate:1,defenseRate:1};const seen=new Set(),urls=new Set();
 for(const id of ids){assert.equal(REGIONAL_PRESENTATION694[id],ROYAL_TROOP_VISUAL695[id]);assert.ok(!Object.hasOwn(GUARDIAN_ART692,id));for(const pose of REGIONAL_FRAMES686){const url=regionalFrameUrl686(id,pose);assert.ok(url.endsWith(id+'-'+pose+'.webp?v=3.1.364-royal695-dark'));assert.equal(monsterSpriteUrl({cityGuardian681:id,speciesId:'slime'},pose),url);urls.add(url);}assert.equal(regionalFrameUrl686(id,'special'),regionalFrameUrl686(id,'idle1'));}assert.equal(urls.size,40);
 for(let stage=1;stage<=5;stage++){const wave=createRoyalStage691(stage,base,support),battle={specialBattleType:'practice450',royalCampaignTicket691:{stage,guardianId:'royal_wave'},enemies:wave.party};assert.equal(wave.party.length,4);for(const e of wave.party){const id=e.cityGuardian681;seen.add(id);assert.equal(e.race,'human');assert.equal(e.customVisualAsset,regionalFrameUrl686(id,'idle1'));assert.ok(isRoyalTroopVisual695(battle,e));assert.ok(!isRegionalTrial686(battle,e));assert.ok(!isRoyalTroopVisual695({...battle,royalCampaignTicket691:null},e));assert.ok(!isRoyalTroopVisual695({...battle,specialBattleType:'chapterTwo'},e));assert.ok(!isRoyalTroopVisual695({...battle,royalCampaignTicket691:{stage:6,guardianId:'royal_king'}},e));assert.ok(!isRoyalTroopVisual695(battle,{...e}));for(const skill of e.duel.skills){const fx=royalTroopSkillVisual695(id,'practice450:enemy:'+skill.id);assert.equal(fx.kind,skill.id.replace(/^royal691-/,''));assert.equal(fx.magic,skill.damageClass==='magic'||['buff','allHeal'].includes(skill.type));assert.equal(fx.ranged,id==='royal_hunter');}}}assert.deepEqual([...seen].sort(),ids.slice().sort());assert.equal(royalTroopSkillVisual695('royal_king','anything'),null);
 assert.ok(regionalFrameUrl686('royal_king','idle1').endsWith('royal_king-idle1.webp?v=3.1.364-royal695-dark'));assert.ok(regionalFrameUrl686('royal_marshal','idle1').endsWith('royal_marshal-idle1.webp?v=3.1.364-royal695-dark'));
});


test('Build695: all seven royal units use the approved dark revision and exactly 56 manifest frames',async()=>{
 const {ROYAL_TROOP_VISUAL695,ROYAL_BOSS_VISUAL694}=await import('../src/chapterThree/RegionalTrials686.js');
 const {readFile}=await import('node:fs/promises');const manifest=JSON.parse(await readFile(new URL('../world-raid-offline694-assets.json',import.meta.url),'utf8'));
 const ids=[...Object.keys(ROYAL_BOSS_VISUAL694),...Object.keys(ROYAL_TROOP_VISUAL695)];assert.equal(ids.length,7);assert.equal(REGIONAL_FRAMES686.length,8);const paths=new Set();
 for(const id of ids){for(const pose of REGIONAL_FRAMES686){const url=regionalFrameUrl686(id,pose);assert.ok(url.endsWith(id+'-'+pose+'.webp?v=3.1.364-royal695-dark'));assert.equal(monsterSpriteUrl({cityGuardian681:id,speciesId:'slime'},pose),url);const path='./'+url.split('?')[0];assert.equal(manifest.filter(x=>x===path).length,1);assert.ok(path.endsWith('.webp'));assert.ok(!manifest.includes(path.slice(0,-5)+'.svg'));paths.add(path);}assert.equal(regionalFrameUrl686(id,'special'),regionalFrameUrl686(id,'idle1'));}assert.equal(paths.size,56);
});


// Build696: presentation-only regional equipment refresh. Legacy saves are read-only.
test('Build696: fifteen region rewards use new WebP art and old paths render without mutating saves',async()=>{
 const {HISTORY_REWARDS690}=await import('../src/chapterThree/HistoryRegion690.js');
 const {VALGROW_REWARD686,THALASS_REWARD687,FERROGON_REWARD688,MERCADIA_REWARD689,VALDIA_REWARD690,DEFENSE_REWARD690}=await import('../src/chapterThree/RegionalTrials686.js');
 const {equipmentVisual,equipmentVisualAsset696}=await import('../src/ui/components/EquipmentVisual.js');
 const {readFile}=await import('node:fs/promises');const manifest=JSON.parse(await readFile(new URL('../world-raid-offline694-assets.json',import.meta.url),'utf8'));
 const rewards=[FILNEA_REWARDS685.branch,FILNEA_REWARDS685.bark,VALGROW_REWARD686,RIVERIA_REWARDS687.trident,RIVERIA_REWARDS687.scale,THALASS_REWARD687,GRANBEL_REWARDS688.hammer,GRANBEL_REWARDS688.plate,FERROGON_REWARD688,TRADE_REWARDS689.staff,TRADE_REWARDS689.mantle,MERCADIA_REWARD689,HISTORY_REWARDS690.sword,HISTORY_REWARDS690.armor,VALDIA_REWARD690];
 const expected=["assets/chapter-three/filnea685/spear.webp","assets/chapter-three/filnea685/armor.webp","assets/chapter-three/guardians686/valgrow-amulet.webp","assets/chapter-three/riveria687/trident.webp","assets/chapter-three/riveria687/armor.webp","assets/chapter-three/riveria687/pearl.webp","assets/chapter-three/granbel688/hammer.webp","assets/chapter-three/granbel688/armor.webp","assets/chapter-three/granbel688/gear.webp","assets/chapter-three/mercadia689/staff.webp","assets/chapter-three/mercadia689/mantle.webp","assets/chapter-three/mercadia689/seal.webp","assets/chapter-three/valdia690/sword.webp","assets/chapter-three/valdia690/armor.webp","assets/chapter-three/valdia690/crown.webp"];assert.deepEqual(rewards.map(x=>x.visualAsset),expected);assert.equal(new Set(expected).size,15);
 for(const [i,path] of expected.entries()){
  const old=path.replace(/\.webp$/,'.svg'),saved=Object.freeze({name:rewards[i].name,slot:rewards[i].slot??'accessory',visualAsset:old,level:100}),before=structuredClone(saved);
  assert.equal(equipmentVisualAsset696(old),path);assert.equal(equipmentVisualAsset696('./'+old),path);assert.equal(equipmentVisualAsset696(path),path);
  assert.ok(equipmentVisual(saved).includes('src="'+path+'"'));assert.ok(equipmentVisual({...saved,visualAsset:path}).includes('src="'+path+'"'));assert.deepEqual(saved,before);
  assert.equal(manifest.filter(x=>x==='./'+path).length,1);assert.equal(manifest.filter(x=>x==='./'+old).length,1);
 }
 const unrelated='assets/ui/equipment/old-icon.png';assert.equal(equipmentVisualAsset696(unrelated),unrelated);assert.equal(DEFENSE_REWARD690.visualAsset,'assets/chapter-three/valdia690/medal.svg');
 for(const circle of [FILNEA_REWARDS685.canopy,RIVERIA_REWARDS687.tide,GRANBEL_REWARDS688.oath,TRADE_REWARDS689.covenant,HISTORY_REWARDS690.remembrance]){assert.ok(circle.visualAsset.endsWith('/circle.webp'));assert.equal(equipmentVisualAsset696(circle.visualAsset),circle.visualAsset);}
});


import {createForestWorld684} from '../src/chapterThree/CityRegion684.js';
import {REGIONAL_CITY_POLISH697,regionalFacadeSpec697,polishRegionalWorld697,regionalMemoryInteract697,regionalMemoryDestinations697,regionalMemoryJournal697,claimRegionalMemoryReward698,REGIONAL_MEMORY_REWARD698,REGIONAL_LORE701,regionalFurnitureSpec699,regionalFurnitureRect699,regionalNPCSpec699} from '../src/chapterThree/RegionalCityPolish697.js';
test('Build697: five cities and fifteen interiors have reachable distinct regional inhabitants and independent hidden memories',()=>{
 const factories={filnea:[createForestWorld684,createForestRoom685],riveria:[createRiveriaWorld687,createRiveriaRoom687],granbel:[createGranbelWorld688,createGranbelRoom688],mercadia:[createMercadiaWorld689,createMercadiaRoom689],valdia:[createValdiaWorld690,createValdiaRoom690]};
 const run={world:null,position:null},facades=new Set(),hiddenIds=[];
 const {state,source,boot}=fixture678(),before=structuredClone(source),funds={gold:state.player.gold,crystals:state.player.crystals,abyssKeys:state.inventory.abyssKeys??0};
 for(const [region,d] of Object.entries(REGIONAL_CITY_POLISH697)){
  const [outside,inside]=factories[region],w=outside(),rooms=d.facades.map(inside);
  assert.equal(w.regionPolish697,region);assert.equal(w.buildings.filter(b=>b.door).length,3);
  assert.equal(w.objects.filter(o=>o.type==='npc'&&o.memory697).length,3);
  const noDoors=flood(w,w.start,true);
  for(const o of w.objects.filter(o=>o.memory697)){assert.ok(noDoors.has(o.x+','+o.y),o.id);assert.notDeepEqual([o.x,o.y],d.reserve);}
  for(const r of rooms){assert.equal(r.regionPolish697,region);assert.equal(r.objects.filter(o=>o.type==='npc'&&o.memory697).length,1);const f=flood(r,r.start,true);for(const o of r.objects.filter(o=>o.memory697))assert.ok(f.has(o.x+','+o.y),o.id);}
  for(const r of [w,...rooms]){const ids=new Set(),coords=new Set();for(const o of r.objects){assert.ok(!ids.has(o.id),o.id);assert.ok(!coords.has(o.x+','+o.y),o.id);ids.add(o.id);coords.add(o.x+','+o.y);}const n=r.objects.length;assert.equal(polishRegionalWorld697(r,region),r);assert.equal(r.objects.length,n);}
  for(const b of w.buildings.filter(b=>b.door)){const spec=regionalFacadeSpec697(b);assert.ok(spec?.path.startsWith('assets/chapter-three/polish697/'));facades.add(spec.path);}
  const touch=(world,key)=>{run.world=world;const o=world.objects.find(o=>o.id==='memory697:'+region+':'+key);assert.ok(o,key);run.position={x:o.x,y:o.y};return regionalMemoryInteract697(run,o);};
  run.world=w;run.position={...w.start};const keeper=w.objects.find(o=>o.memory697==='keeper');assert.equal(regionalMemoryInteract697(run,keeper).ok,false);assert.equal(regionalMemoryInteract697(run,{id:'forged'}),null);
  assert.deepEqual(regionalMemoryDestinations697(run),[]);assert.ok(!w.objects.some(o=>o.memory697==='secret'));assert.ok(touch(w,'clue-a').ok);
  assert.ok(touch(w,'keeper').required679);assert.equal(regionalMemoryDestinations697(run).length,2);assert.ok(touch(w,'clue-a').required679);
  const room=rooms[d.facades.indexOf(d.room)];assert.ok(touch(room,'clue-b').required679);assert.equal(regionalMemoryDestinations697(run)[0].target,'memory697:'+region+':keeper');
  assert.ok(touch(w,'keeper').required679);assert.deepEqual(regionalMemoryDestinations697(run),[]);assert.equal(w.objects.filter(o=>o.memory697==='secret').length,1);
  assert.ok(touch(w,'keeper').ok);assert.equal(w.objects.filter(o=>o.memory697==='secret').length,1);const secret=w.objects.find(o=>o.memory697==='secret');assert.ok(noDoors.has(secret.x+','+secret.y));assert.notDeepEqual([secret.x,secret.y],d.reserve);
  const discovered=touch(w,'secret');assert.ok(discovered.required679);assert.equal(discovered.memoryReward698,region);
  assert.equal(claimRegionalMemoryReward698(source,run,boot,region).ok,false);assert.equal(claimRegionalMemoryReward698(state,run,{...boot,city649:false},region).ok,false);run.position={...w.start};assert.equal(claimRegionalMemoryReward698(state,run,boot,region).ok,false);run.position={x:secret.x,y:secret.y};
  const savedGold=state.player.gold;state.player.gold=Number.MAX_SAFE_INTEGER;assert.equal(claimRegionalMemoryReward698(state,run,boot,region).ok,false);state.player.gold=savedGold;
  assert.deepEqual(claimRegionalMemoryReward698(state,run,boot,region),{ok:true,...REGIONAL_MEMORY_REWARD698});assert.equal(claimRegionalMemoryReward698(state,run,boot,region).ok,false);assert.equal(touch(w,'secret').required679,false);assert.equal(touch(w,'secret').memoryReward698,undefined);hiddenIds.push(secret.id);
 }
 assert.equal(facades.size,15);assert.ok([...facades].every(p=>p.endsWith('.webp')));assert.deepEqual(source,before);assert.equal(state.player.gold,funds.gold+5*REGIONAL_MEMORY_REWARD698.gold);assert.equal(state.player.crystals,funds.crystals+5*REGIONAL_MEMORY_REWARD698.crystals);assert.equal(state.inventory.abyssKeys,funds.abyssKeys+5*REGIONAL_MEMORY_REWARD698.abyssKeys);const journal=regionalMemoryJournal697(run);assert.equal(journal.active.length,0);assert.equal(journal.complete.length,5);assert.deepEqual(journal.discoveries.map(d=>d.id),hiddenIds);
 assert.deepEqual(regionalMemoryJournal697({}),{active:[],complete:[],discoveries:[]});
});



test('Build699: each regional facility has a dedicated furniture sprite and all thirty new residents have distinct native atlas cells',async()=>{
 const factories={filnea:[createForestWorld684,createForestRoom685],riveria:[createRiveriaWorld687,createRiveriaRoom687],granbel:[createGranbelWorld688,createGranbelRoom688],mercadia:[createMercadiaWorld689,createMercadiaRoom689],valdia:[createValdiaWorld690,createValdiaRoom690]};
 const furnishings=new Set(),cells=new Set();
 const {readFile}=await import('node:fs/promises'),manifest=JSON.parse(await readFile(new URL('../world-raid-offline694-assets.json',import.meta.url),'utf8'));
 for(const [region,d] of Object.entries(REGIONAL_CITY_POLISH697)){
  const [outside,inside]=factories[region],w=outside(),rooms=d.facades.map(inside);
  for(const room of rooms){
   const before=JSON.stringify(room.tiles),found=room.buildings.filter(b=>regionalFurnitureSpec699(b));assert.ok(found.length>0,room.interiorId);
   for(const b of found){const spec=regionalFurnitureSpec699(b);assert.equal(spec.width,128);assert.equal(spec.height,112);assert.ok(manifest.includes('./'+spec.path));furnishings.add(spec.path);const p={x:64,y:128},s=32,r=regionalFurnitureRect699(b,p,s);assert.ok(Object.values(r).every(Number.isFinite));assert.ok(r.w<=b.w*s);assert.ok(Math.abs(r.w/r.h-128/112)<1e-8);assert.ok(r.y+r.h<=p.y+(b.h+.2)*s);}
   assert.equal(JSON.stringify(room.tiles),before);
  }
  for(const room of [w,...rooms])for(const o of room.objects){
   const spec=regionalNPCSpec699(o);
   if(o.type==='npc'&&o.memory697){assert.ok(spec,o.id);assert.ok(manifest.includes('./'+spec.path));assert.equal(spec.width,288);assert.equal(spec.height,320);const [x,y,sw,sh]=spec.rect;assert.equal(sw,48);assert.equal(sh,64);assert.ok(x>=0&&y>=0&&x+sw<=spec.width&&y+sh<=spec.height);cells.add(spec.rect.join(','));}
   else assert.equal(spec,null,o.id);
  }
 }
 assert.equal(furnishings.size,15);assert.equal(cells.size,30);assert.equal(regionalFurnitureSpec699({kind:'bed',room658:'ordinary-inn',w:4,h:3}),null);assert.equal(regionalNPCSpec699({type:'npc',id:'foreign',region697:'filnea',memory697:'keeper'}),null);
});


test('Build700: first finale transforms ordinary residents without combat, records real contact and preserves the original history',()=>{
 const {source,state,run,boot,opts,touch,members,settle}=royalFixture691(),before=structuredClone(source);
 assert.equal(royalAftermathJournal700(run),null);touch();const t=beginRoyalCampaign691(state,run,opts);
 for(const m of members())m.currentHp=0;assert.ok(settle(t,'敗北',100).ok);
 assert.equal(run.exterior.royalAftermath700,true);assert.equal(royalAftermathJournal700(run).total,12);assert.equal(royalDeparturePages700(state,run,boot),null);
 assert.equal(completeRoyalEnding691(state,run,boot),true);
 for(const d of ROYAL_CITIZENS700){
  const o=run.world.objects.find(o=>o.id==='resident659:'+d.id);assert.ok(o);assert.equal(o.royalCitizen700,d.id);assert.equal(cityInteract649(run,o).ok,false);assert.ok(cityRememberPosition649(run,o));
  const a=cityInteract649(run,o);assert.ok(a.ok);assert.match(a.text,/市民の記録/);assert.equal(a.guardian681,undefined);
  const b=cityInteract649(run,o);assert.ok(b.ok);
 }
 const record=royalAftermathJournal700(run);assert.equal(record.seen,12);assert.equal(record.rows.find(d=>d.id==='noa').status,'changed');assert.equal(record.rows.find(d=>d.id==='toma').status,'evacuated');assert.equal(record.rows.find(d=>d.id==='lino').status,'missing');
 assert.equal(run.world.enemies.length,0);assert.equal(completeRoyalDeparture700(state,run,boot),false);touch();assert.equal(royalDeparturePages700(source,run,boot),null);assert.ok(royalDeparturePages700(state,run,boot).some(p=>/保護した/.test(p.text)));assert.ok(completeRoyalDeparture700(state,run,boot));assert.equal(royalAftermathJournal700(run).departureRead,true);
 for(const m of members())m.currentHp=100;const retry=beginRoyalCampaign691(state,run,opts);assert.ok(retry);assert.ok(cancelRoyalCampaign691(state,run,retry.ticket,{boot}));assert.equal(royalAftermathJournal700(run).seen,12);assert.deepEqual(source,before);
});

test('Build700: winning with all guardians saves additional citizens without erasing missing-person clues',()=>{
 const {source,state,run,boot,opts,touch,settle}=royalFixture691(),before=structuredClone(source);touch();
 let t=beginRoyalCampaign691(state,run,opts);for(let stage=1;stage<=6;stage++){const v=settle(t);assert.ok(v.ok);if(stage<6)t=v.next;}
 assert.ok(completeRoyalEnding691(state,run,boot));
 assert.equal(run.exterior.objects.find(o=>o.id==='resident659:toma').royalCitizenStatus700,'evacuated');
 assert.equal(run.exterior.objects.find(o=>o.id==='resident659:seren').royalCitizenStatus700,'evacuated');
 assert.equal(run.exterior.objects.find(o=>o.id==='resident659:noa').royalCitizenAsset700,'assets/monsters/001_slime/idle1.png');
 assert.equal(run.exterior.objects.find(o=>o.id==='resident659:lino').type,'inspect');
 assert.equal(royalAftermathJournal700(run).seen,0);assert.deepEqual(source,before);
});

test('Build701: relief only registers observed changed citizens, is idempotent, preserves funds and names, and leaves passages intact',()=>{
 const {source,state,run,boot,opts,touch,members,settle}=royalFixture691(),before=structuredClone(source),funds=structuredClone(state.player);
 assert.equal(reportRoyalRelief701(state,run,boot).ok,false);touch();
 const t=beginRoyalCampaign691(state,run,opts);for(const m of members())m.currentHp=0;assert.ok(settle(t,'敗北',100).ok);
 assert.equal(reportRoyalRelief701(state,run,boot).ok,false);assert.ok(completeRoyalEnding691(state,run,boot));
 const o=run.world.objects.find(x=>x.id==='resident659:noa');cityRememberPosition649(run,o);assert.ok(cityInteract649(run,o).ok);
 assert.equal(reportRoyalRelief701(state,run,boot).ok,false);touch();assert.equal(reportRoyalRelief701(source,run,boot).ok,false);assert.equal(reportRoyalRelief701(state,run,boot).added,1);assert.equal(reportRoyalRelief701(state,run,boot).added,0);
 assert.equal(royalAftermathJournal700(run).relief,1);assert.equal(royalAftermathJournal700(run).pending,0);
 cityRememberPosition649(run,o);assert.match(cityInteract649(run,o).text,/手配が伝わっている/);
 const door=run.exterior.objects.find(x=>x.id==='door:church');assert.equal(royalScar701(run.exterior,door.x,door.y),null);cityRememberPosition649(run,door);assert.ok(cityInteract649(run,door).transition);assert.equal(run.world.royalAftermath700,true);
 const exit=run.world.objects.find(x=>x.type==='exit');assert.equal(royalScar701(run.world,exit.x,exit.y),null);cityRememberPosition649(run,exit);assert.ok(cityInteract649(run,exit).transition);assert.equal(run.world,run.exterior);
 assert.deepEqual(state.player,funds);assert.deepEqual(source,before);
});
test('Build701: regional hidden lore is distinct in all five cities; no spoiler resolves the sender',()=>{
 assert.deepEqual(Object.keys(REGIONAL_LORE701).sort(),Object.keys(REGIONAL_CITY_POLISH697).sort());assert.equal(new Set(Object.values(REGIONAL_LORE701)).size,5);assert.ok(Object.values(REGIONAL_LORE701).every(s=>s.length>45));
});

import {SPECIES as SPECIES702} from '../src/data/species.js';
import {GUARDIAN_IDS702,GUARDIAN_ALLY_IDS702,guardianAllySpecies702,guardianSpeciesId702} from '../src/chapterThree/GuardianAllies702.js';
import {guardianSummonStatus702,guardianUnlocked702,drawGuardianSummon702,exchangeGuardian702,GUARDIAN_SUMMON_RATES702} from '../src/chapterThree/GuardianSummon702.js';
function summonFixture702(){
 const f=fixture678();f.source.magicCircles={instances:[],unlocked:{}};f.state.magicCircles=structuredClone(f.source.magicCircles);f.state.player.crystals=20000;
 const defs=new Map(guardianAllySpecies702(f.boot).map(s=>[s.id,s]));let seq=0;
 const deps={speciesFor:id=>defs.get(id),createMonster:(id,opts)=>({id:'guardian-test-'+(++seq),speciesId:id,...opts}),createEquipment,createMagicCircleInstance};
 const touch=id=>{const o=f.run.world.objects.find(v=>v.id===id);assert.ok(o);assert.ok(cityRememberPosition649(f.run,o));assert.ok(cityInteract649(f.run,o).ok);};
 const win=(id,gate)=>{touch(gate);const opts={boot:f.boot,statsFor:calculatedStats,mpFor:maxMp};const t=id==='elvard'?beginCityGuardian681(f.state,f.run,opts):beginRegionalTrial686(f.state,f.run,{...opts,id});assert.ok(t);const b={cityGuardianTicket681:t.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:id,hp:0}],party:f.state.monsters};const result=id==='elvard'?settleCityGuardian681(f.state,f.run,t.ticket,b,'勝利',{boot:f.boot}):settleRegionalTrial686(f.state,f.run,t.ticket,b,'勝利',{boot:f.boot});assert.ok(result.ok);};
 return {...f,deps,win};
}
test('Build702: only genuine GM guardian victories unlock summons, ordinary catalog unchanged',()=>{
 const {source,state,boot,run,deps,win}=summonFixture702(),before=structuredClone(source);
 assert.equal(guardianAllySpecies702(null).length,0);assert.equal(guardianAllySpecies702({...boot,city649:false}).length,0);
 const species=guardianAllySpecies702(boot);assert.equal(species.length,5);assert.ok(species.every(s=>s.skills.length===4&&s.gachaExcluded&&s.fieldEncounter===false&&s.captureRate===0));assert.ok(GUARDIAN_ALLY_IDS702.every(id=>!Object.keys(SPECIES702).includes(id)&&SPECIES702[id]?.chapterThreeGuardian709));
 assert.equal(Object.values(GUARDIAN_SUMMON_RATES702).reduce((a,b)=>a+b,0),100);
 assert.equal(guardianSummonStatus702(state,run,boot).available,false);assert.equal(drawGuardianSummon702(state,run,boot,1,deps).reason,'locked');
 win('elvard','gate:forest_road');assert.deepEqual(guardianUnlocked702(run),['elvard']);
 assert.equal(drawGuardianSummon702(source,run,boot,1,deps).ok,false);assert.equal(drawGuardianSummon702(state,run,{...boot,city649:false},1,deps).ok,false);assert.equal(drawGuardianSummon702(state,createCityRun649(),boot,1,deps).ok,false);
 assert.equal(exchangeGuardian702(state,run,boot,'nerevas','ticket',deps).ok,false);
 const result=drawGuardianSummon702(state,run,boot,1,{...deps,random:()=>0});assert.ok(result.ok);assert.equal(result.results[0].id,'elvard');assert.equal(state.monsters.at(-1).speciesId,guardianSpeciesId702('elvard'));assert.equal(state.monsters.at(-1).equippedSkills.length,4);assert.equal(state.player.crystals,19900);
 assert.match(monsterSpriteUrl(state.monsters.at(-1),'attack'),/elvard.*attack/);
 const duplicate=drawGuardianSummon702(state,run,boot,1,{...deps,random:()=>0});assert.equal(duplicate.results[0].kind,'fragment');assert.equal(guardianSummonStatus702(state,run,boot).entries[0].fragments,20);assert.equal(state.monsters.length,2);assert.deepEqual(source,before);
});
test('Build702: draw branches, atomic rejection, circle factory and exchange',()=>{
 const {source,state,boot,run,deps,win}=summonFixture702(),before=structuredClone(source);win('elvard','gate:forest_road');const snapshot=structuredClone(state);
 assert.equal(drawGuardianSummon702(state,run,boot,10,{...deps,equipmentLimit:1}).reason,'full');assert.deepEqual(state,snapshot);
 assert.equal(drawGuardianSummon702(state,run,boot,1,{...deps,random:()=>NaN}).reason,'invalid');assert.deepEqual(state,snapshot);
 assert.equal(drawGuardianSummon702(state,run,boot,1,{...deps,random:()=>0,createMonster:()=>null}).reason,'invalid');assert.deepEqual(state,snapshot);
 const stream=xs=>{let i=0;return()=>xs[i++]??.9};
 assert.equal(drawGuardianSummon702(state,run,boot,1,{...deps,random:stream([.03,0,0])}).results[0].kind,'equipment');assert.equal(state.equipment[0].guardianSummon702,'elvard');
 const previous=globalThis.__practiceBoot450;globalThis.__practiceBoot450=boot;
 try{const result=drawGuardianSummon702(state,run,boot,1,{...deps,random:stream([.09,0])});assert.equal(result.ok,true);assert.equal(result.results[0].kind,'circle');assert.equal(state.magicCircles.instances.at(-1).source,'guardianSummon702');}finally{globalThis.__practiceBoot450=previous;}
 assert.equal(drawGuardianSummon702(state,run,boot,1,{...deps,random:stream([.15,0])}).results[0].kind,'fragment');
 assert.equal(drawGuardianSummon702(state,run,boot,1,{...deps,random:()=>.9}).results[0].kind,'training');assert.equal(state.inventory.experienceItemsLarge,3);
 const ten=drawGuardianSummon702(state,run,boot,10,{...deps,random:stream(Array.from({length:10},()=>[.15,0]).flat())});assert.ok(ten.ok);assert.equal(guardianSummonStatus702(state,run,boot).entries[0].fragments,110);
 assert.ok(exchangeGuardian702(state,run,boot,'elvard','fragment',deps).ok);assert.equal(guardianSummonStatus702(state,run,boot).entries[0].fragments,10);
 assert.equal(exchangeGuardian702(state,run,boot,'elvard','fragment',deps).ok,false);
 win('nerevas','gate:harbor_road');assert.deepEqual(guardianUnlocked702(run),['elvard','nerevas']);
 assert.equal(exchangeGuardian702(state,run,boot,'nerevas','ticket',deps).reason,'short');
 for(let i=0;i<9;i++)assert.ok(drawGuardianSummon702(state,run,boot,10,{...deps,random:()=>.9}).ok);
 assert.ok(exchangeGuardian702(state,run,boot,'nerevas','ticket',deps).ok);assert.equal(guardianSummonStatus702(state,run,boot).tickets,4);assert.equal(state.monsters.at(-1).speciesId,guardianSpeciesId702('nerevas'));
 assert.deepEqual(source,before);
});

import {chapterProgress703,claimChapterProgress703,chapterReadiness703,CHAPTER_THREE_REWARD_TOTAL703} from '../src/chapterThree/ChapterThreeProgress703.js';
test('Build703: all guardian difficulty uses initial party even before first encounter, and upgrades remain effective',()=>{
 const {source,state,boot,run}=fixture678(),initial=structuredClone(source),gate=run.world.objects.find(o=>o.id==='gate:forest_road');
 cityRememberPosition649(run,gate);cityInteract649(run,gate);const opts={boot,statsFor:calculatedStats,mpFor:maxMp};
 const before=cityGuardianPreview681(state,run,opts);state.monsters[0].level=300;state.monsters[0].currentHp=calculatedStats(state.monsters[0]).hp;assert.ok(calculatedStats(state.monsters[0]).hp>calculatedStats(source.monsters[0]).hp);
 assert.deepEqual(cityGuardianPreview681(state,run,opts),before);assert.deepEqual(beginCityGuardian681(state,run,opts).opponent,before);assert.deepEqual(source,initial);
});
test('Build703: verified milestones provide exactly one chapter reward each, no duplicate payout or parent mutation',()=>{
 const {source,state,boot,run,win}=summonFixture702(),before=structuredClone(source),wallet=state.player.crystals;
 const p=chapterProgress703(state,run,boot);assert.equal(p.rows.reduce((n,x)=>n+x.value,0),CHAPTER_THREE_REWARD_TOTAL703);assert.equal(p.available,0);
 assert.equal(claimChapterProgress703(state,run,boot).ok,false);assert.equal(claimChapterProgress703(source,run,boot).ok,false);
 win('elvard','gate:forest_road');assert.equal(chapterProgress703(state,run,boot).available,100);assert.equal(claimChapterProgress703(state,run,boot).amount,100);assert.equal(state.player.crystals,wallet+100);assert.equal(claimChapterProgress703(state,run,boot).ok,false);
 win('nerevas','gate:harbor_road');assert.equal(chapterProgress703(state,run,boot).available,100);
 assert.equal(claimChapterProgress703(state,run,{...boot,city649:false}).ok,false);assert.equal(claimChapterProgress703(state,run,boot).amount,100);assert.equal(chapterProgress703(state,run,boot).received,200);
 const commander=run.world.objects.find(o=>o.id==='defense:royal_marshal');cityRememberPosition649(run,commander);cityInteract649(run,commander);
 let t=beginRoyalCampaign691(state,run,{boot,statsFor:calculatedStats,mpFor:maxMp});assert.ok(t);assert.equal(claimChapterProgress703(state,run,boot).ok,false);
 for(let stage=1;stage<=6;stage++){
  const res=settleRoyalCampaign691(state,run,t.ticket,{royalCampaignTicket691:t.ticket,specialBattleType:'practice450',resultSettled:true,enemies:t.opponent.party.map((p,i)=>({id:royalEnemyId691(stage,i),cityGuardian681:p.cityGuardian681,hp:0})),party:state.monsters},'勝利',{boot});
  assert.ok(res.ok);if(stage<6)t=res.next;
 }
 assert.equal(chapterProgress703(state,run,boot).available,100);assert.ok(completeRoyalEnding691(state,run,boot));assert.equal(chapterProgress703(state,run,boot).available,200);assert.equal(claimChapterProgress703(state,run,boot).amount,200);assert.equal(chapterProgress703(state,run,boot).received,400);
 assert.equal(state.player.crystals,wallet+400);assert.deepEqual(source,before);
});
test('Build703: preparation examines equipped attack types and recovery without mutating party',()=>{
 const s={party:['a','b'],monsters:[{id:'a',level:90,nickname:'A',currentHp:80,currentMp:20,attribute:'fire'},{id:'b',level:91,nickname:'B',currentHp:0,currentMp:100,attribute:'dark'}]},before=structuredClone(s);
 const p=chapterReadiness703(s,{statsFor:()=>({hp:100}),mpFor:()=>100,skillsFor:m=>{m.extra='only clone';return [{type:'attack',power:1,element:m.attribute},{type:'multiAttack',power:1,element:'thunder'},{type:'buff',power:1,element:'light'}];}});
 assert.equal(p.alive,1);assert.equal(p.hp,40);assert.equal(p.mp,60);assert.deepEqual(p.coverage,{fire:1,lightning:1,light:0,dark:0});assert.ok(p.hints.some(x=>/4体/.test(x)));assert.deepEqual(s,before);
});

import {createPastWorld704,createPastRoom704,enterPastThreshold704,pastActive704,pastRecord704,PAST_THRESHOLD704} from '../src/chapterThree/PastThreshold704.js';
import {cityProfile649} from '../src/chapterThree/CityWorld649.js';
test('Build704: fortress and two rooms have unique reachable interactions, safe entrances and no enemy or loot',()=>{
 const worlds=[createPastWorld704(),...Object.keys(PAST_THRESHOLD704.rooms).map(createPastRoom704)];
 assert.equal(worlds[0].cols,38);assert.equal(worlds[0].rows,30);
 for(const w of worlds){
  const seen=flood(w,w.start),coords=new Set();assert.equal(w.enemies.length,0);assert.equal(w.chests.length,0);
  for(const o of w.objects){const k=o.x+','+o.y;assert.ok(seen.has(k),o.id);assert.ok(!coords.has(k));coords.add(k);assert.equal(w.tiles[o.y][o.x],0);}
  for(const b of w.buildings.filter(b=>b.door)){assert.equal(w.tiles[b.door.y+1][b.door.x],0);}
 }
});
test('Build704: genuine ending unlocks independent old world, real contact confirms three missing citizens, round trip preserves both histories',()=>{
 const {source,state,run,boot,opts,touch,members,settle}=royalFixture691();source.magicCircles={instances:[],unlocked:{}};state.magicCircles=structuredClone(source.magicCircles);const original=structuredClone(source),exterior=run.exterior;
 assert.equal(enterPastThreshold704(state,run,boot),false);touch();let t=beginRoyalCampaign691(state,run,opts);assert.ok(t);
 for(const m of members())m.currentHp=0;assert.ok(settle(t,'敗北',100).ok);assert.equal(enterPastThreshold704(state,run,boot),false);
 assert.ok(completeRoyalEnding691(state,run,boot));assert.equal(enterPastThreshold704(state,run,boot),false);assert.ok(completeRoyalDeparture700(state,run,boot));
 const after=structuredClone(state),present=JSON.stringify(exterior.tiles),missing=exterior.objects.find(o=>o.id==='resident659:lino');
 assert.equal(enterPastThreshold704(source,run,boot),false);assert.equal(enterPastThreshold704(state,run,{...boot,city649:false}),false);
 assert.ok(enterPastThreshold704(state,run,boot));assert.ok(pastActive704(run));assert.equal(cityProfile649(run).chapterLabel,'第4章・GM序幕');assert.equal(enterPastThreshold704(state,run,boot),false);assert.match(cityMapMarkup649(run),/境界監視砦/);
 const contact=id=>{const o=run.world.objects.find(v=>v.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(run,o));const result=cityInteract649(run,o);assert.ok(result.ok,id);return result;};
 assert.match(contact('past:warden').text,/種族が何だ/);contact('past:banner');assert.ok(contact('door:past-infirmary').transition);assert.equal(cityRegionalContext687(run).room,'past-infirmary');assert.match(cityMapMarkup649(run),/治療所/);
 const lino=run.world.objects.find(o=>o.id==='past:lino');assert.equal(cityInteract649(run,lino).ok,false);contact('past:medic');assert.match(contact('past:lino').text,/生存確認/);contact('past:lino');contact('past:fina');assert.ok(contact('exit:past-infirmary').transition);
 assert.ok(contact('door:past-barracks').transition);contact('past:marin');assert.ok(contact('exit:past-barracks').transition);assert.equal(pastRecord704(run).found,6);assert.equal(pastRecord704(run).protected,3);assert.ok(contact('exit:past').transition);
 assert.equal(run.world,exterior);assert.equal(pastActive704(run),false);assert.equal(cityProfile649(run).chapterLabel,'第3章・GM');assert.equal(JSON.stringify(exterior.tiles),present);
 const rows=royalAftermathJournal700(run).rows;for(const id of ['lino','fina','marin'])assert.equal(rows.find(d=>d.id===id).status,'protected');assert.equal(exterior.objects.find(o=>o.id===missing.id),missing);assert.match(contact(missing.id).text,/生存を確認/);
 touch();assert.ok(enterPastThreshold704(state,run,boot));assert.equal(pastRecord704(run).visits,2);assert.equal(pastRecord704(run).protected,3);assert.ok(contact('exit:past').transition);assert.deepEqual(state,after);assert.deepEqual(source,original);
});

import {CHAPTER_FOUR_PROLOGUE705} from '../src/chapterThree/RoyalCampaign691.js';
test('Build705: Chapter IV prologue is the release cliffhanger; no new exploration is opened by reading individual pages',()=>{
 const {source,state,run,boot,opts,touch,members,settle}=royalFixture691(),before=structuredClone(source);touch();
 assert.equal(royalDeparturePages700(state,run,boot),null);
 const t=beginRoyalCampaign691(state,run,opts);assert.ok(t);for(const m of members())m.currentHp=0;assert.ok(settle(t,'敗北',100).ok);
 assert.ok(completeRoyalEnding691(state,run,boot));
 const p=royalDeparturePages700(state,run,boot);assert.equal(p.length,10);assert.equal(p.at(-1).chapterCard705,true);assert.match(p.at(-1).title,/CHAPTER IV/);assert.equal(p.filter(x=>x.chapterCard705).length,1);
 assert.equal(royalAftermathJournal700(run).departureRead,false);assert.equal(enterPastThreshold704(state,run,boot),false);
 p[0].title='changed';p[0].cast.length=0;assert.equal(CHAPTER_FOUR_PROLOGUE705[0].title,'鏡の向こうの救難信号');assert.ok(CHAPTER_FOUR_PROLOGUE705[0].cast.length>0);
 assert.ok(completeRoyalDeparture700(state,run,boot));assert.equal(royalAftermathJournal700(run).departureRead,true);assert.deepEqual(source,before);
 assert.equal(royalDeparturePages700(source,run,boot),null);
});
