import {cityWorkshopQuote661,cityWorkshopApply661} from '../src/chapterThree/CityWorkshop661.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {openNormalChapterThree707} from '../src/chapterThree/ChapterThreeNormal707.js';
import {cityRememberPosition649,cityInteract649} from '../src/chapterThree/CityWorld649.js';
import {SPECIES} from '../src/data/species.js';
import {createMonster,calculatedStats} from '../src/models/Monster.js';
import {createEquipment} from '../src/models/Equipment.js';
import {maxMp,allLearnedSkills,learnedSkills,skillById,recordSkillUse} from '../src/battle/SkillSystem.js';
import {MAGIC_CIRCLES,magicCircleById,magicCircleCatalogForState685,createMagicCircleInstance,normalizeMagicCircleState,equipMagicCircle,equippedMagicCircle,unlockMagicCircleFromTree,buyOrUpgradeMagicCircle} from '../src/core/MagicCircleSystem.js';
import {GUARDIAN_ALLY_IDS702,guardianSpeciesId702} from '../src/chapterThree/GuardianAllies702.js';
import {guardianSummonStatus702} from '../src/chapterThree/GuardianSummon702.js';
import {chapterThreeGearLevel713} from '../src/chapterThree/RegionalTrials686.js';
const circles=['ch3_elvard_canopy685','ch3_nerevas_tide687','ch3_gradios_oath688','ch3_velx_covenant689','ch3_alzeon_remembrance690'];
const deps={enabled:true,statsFor:calculatedStats,mpFor:maxMp,createMonster,createEquipment,createMagicCircleInstance,speciesFor:id=>SPECIES[id]};
function source(){const m=createMonster('slime',{level:100});m.currentHp=calculatedStats(m).hp;m.currentMp=maxMp(m);return {chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},player:{inRun:false,gold:5000000000,crystals:20000},inventory:{abyssKeys:5,potions:3,experienceItemsLarge:0},equipment:[],magicCircles:{instances:[],unlocked:{}},monsters:[m],party:[m.id],codex:{encounters:{}},otherChapter:{kept:true}};}
function storage(state=source()){return {state,raw:JSON.stringify(state),calls:0,fail:false,coordination621:{ok:true},readOnlyReason621:null,save(){this.calls++;if(this.fail)return false;normalizeMagicCircleState(this.state);this.raw=JSON.stringify(this.state);return true;},reload(){return storage(JSON.parse(this.raw));}};}
function open(save,random=()=>0){const v=openNormalChapterThree707(save,{...deps,random});assert.ok(v.ok,JSON.stringify(v));return v.session;}
function pos(n,id){assert.ok(n.act((s,r)=>{const o=r.world.objects.find(v=>v.id===id);assert.ok(o,id);return {ok:cityRememberPosition649(r,o)};}).ok,id);}
function touch(n,id){pos(n,id);const o=n.displayRun().world.objects.find(v=>v.id===id);const v=n.contact(o);assert.ok(v.ok,id+':'+JSON.stringify(v));return v;}
function win(n,id){const v=n.beginBattle({id});assert.ok(v.ok,id+':'+JSON.stringify(v));const l=v.lease,t=l.started.ticket;assert.ok(l.settle({normalCityBattle708:true,specialBattleType:'practice450',resultSettled:true,cityGuardianTicket681:t,party:l.facade.state.monsters.filter(m=>l.facade.state.party.includes(m.id)),enemies:[{cityGuardian681:id,hp:0}]},'勝利').ok);assert.ok(l.commit().ok);v.done();}
function unlock(n,id,road){touch(n,'gate:'+road);win(n,id);}
function mixedParty713(levels){
 const s=source();
 s.monsters=[...levels,4000].map(level=>createMonster('slime',{level}));
 for(const m of s.monsters){m.currentHp=calculatedStats(m).hp;m.currentMp=maxMp(m);}
 s.party=s.monsters.slice(0,-1).map(m=>m.id); // Last member stays in reserve.
 return s;
}
test('713: active party gear level rounds down and never exceeds 1000',()=>{
 const level=(...levels)=>chapterThreeGearLevel713(levels.map(level=>({level})));
 assert.equal(level(380),380);
 assert.equal(level(903,100),501);
 assert.equal(level(0,-25,3),1);
 assert.equal(level(99999,1,1,1),1000);
});
test('709: metadata resolves all five allies and circles, but legacy pools and unauthorized acquisition stay closed',()=>{
 const s=source();for(const id of GUARDIAN_ALLY_IDS702){assert.ok(SPECIES[id]?.chapterThreeGuardian709);assert.equal(Object.keys(SPECIES).includes(id),false);assert.equal(SPECIES[id].fieldEncounter,false);assert.equal(SPECIES[id].gachaExcluded,true);assert.equal(SPECIES[id].authoredSkills.length,4);assert.ok(SPECIES[id].authoredSkills.every(k=>skillById(k.id)));}
 for(const id of circles){assert.equal(magicCircleById(id).id,id);assert.equal(MAGIC_CIRCLES.some(c=>c.id===id),false);assert.equal(createMagicCircleInstance(s,id,{source:'guardianSummon702'}),null);assert.equal(unlockMagicCircleFromTree(s,id).ok,false);}
 assert.equal(magicCircleCatalogForState685(s),MAGIC_CIRCLES);
});
const scenarios=[
 ['elvard','forest_road','filnea','workshop','filnea:workshop-master',['filnea:stone','filnea:spring'],'shrine','filnea:shrine-keeper',['filnea:relief'],'filnea:hidden-cache'],
 ['nerevas','harbor_road','riveria','shipyard','riveria:shipwright',['riveria:cargo','riveria:tide-mark'],'lighthouse','riveria:lighthouse-keeper',['riveria:chart','riveria:beacon'],'riveria:sunken-cache'],
 ['gradios','mine_road','granbel','forge','granbel:smith',['granbel:ore','granbel:crystal'],'control','granbel:control-keeper',['granbel:blueprint','granbel:power'],'granbel:sealed-cache'],
 ['velx','trade_road','mercadia','guild','mercadia:guildmaster',['mercadia:invoice','mercadia:seal'],'archive','mercadia:archivist',['mercadia:register','mercadia:audit'],'mercadia:sealed-cache'],
 ['alzeon','historic_road','valdia','sanctuary','valdia:armorer',['valdia:crest','valdia:epitaph'],'memorial','valdia:historian',['valdia:chronicle','valdia:reconcile'],'valdia:sealed-cache']
];
for(let i=0;i<scenarios.length;i++)test('709: '+scenarios[i][2]+' weapon, circle, armor and one-time receipts survive reload',()=>{
 const [id,road,region,room,npc,outer,room2,npc2,inner,cache]=scenarios[i];let save=storage(mixedParty713([903,100])),n=open(save);unlock(n,id,road);assert.ok(n.enterRegion(id).ok);
 for(const o of outer)touch(n,o);touch(n,'door:'+region+'-'+room);touch(n,npc);touch(n,npc);assert.equal(save.state.equipment.length,1);touch(n,npc);assert.equal(save.state.equipment.length,1);
 touch(n,'exit:'+region+'-'+room);touch(n,'door:'+region+'-'+room2);touch(n,npc2);for(const o of inner)touch(n,o);
 pos(n,npc2);const target=n.displayRun().world.objects.find(o=>o.id===npc2);const before=save.raw;save.fail=true;assert.equal(n.contact(target).ok,false);assert.equal(save.raw,before);assert.equal(save.state.magicCircles.instances.length,0);save.fail=false;assert.ok(n.contact(target).ok);
 save=save.reload();n=open(save);assert.equal(save.state.magicCircles.instances[0].circleId,circles[i]);assert.ok(equipMagicCircle(save.state,save.state.monsters[0],save.state.magicCircles.instances[0].instanceId).ok);
 assert.equal(equippedMagicCircle(save.state.monsters[0],save.state).id,circles[i]);assert.ok(buyOrUpgradeMagicCircle(save.state,circles[i]).ok);assert.ok(save.save());save=save.reload();n=open(save);
 // no assets granted from generic creation outside a transaction
 assert.equal(createMagicCircleInstance(save.state,circles[i],{source:'guardianSummon702'}),null);
 touch(n,'exit:'+region+'-'+room2);touch(n,cache);assert.equal(n.inspect(s=>s.equipment.length),2);touch(n,cache);assert.equal(n.inspect(s=>s.equipment.length),2);
 assert.deepEqual(save.reload().state.equipment.map(item=>[item.slot,item.level]),[['weapon',501],['armor',501]]);
});
test('709: actual SaveService reload preserves summon ally, skills, equipment, assigned circle and exchange receipts',async()=>{
 const {SaveService}=await import('../src/services/SaveService.js');
 const {initializeSaveCoordination621}=await import('../src/services/SaveCoordination621.js');
 const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),map=new Map();
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}});
 const c=await initializeSaveCoordination621({storage:globalThis.localStorage,locks:{request:(_n,_options,fn)=>fn({})}});
 try{
  let save=new SaveService();save.state.chapterTwo376={areaClears378:{4:1}};save.state.primordial422={cleared:true,endingRead:true};save.state.player.crystals=20000;save.state.player.gold=5000000000;for(const m of save.state.monsters){m.currentHp=calculatedStats(m).hp;m.currentMp=maxMp(m);}assert.ok(save.save());
  let n=open(save);assert.equal(n.summon(1).ok,false);unlock(n,'elvard','forest_road');
  const wallet=save.state.player.crystals;assert.equal(n.summon(1).results[0].kind,'guardian');assert.equal(n.summon(1).results[0].kind,'fragment');
  n=open(save,()=>.04);assert.equal(n.summon(1).results[0].kind,'equipment');n=open(save,()=>.09);assert.equal(n.summon(1).results[0].kind,'circle');
  let m=save.state.monsters.find(x=>x.speciesId===guardianSpeciesId702('elvard'));assert.ok(m);assert.equal(learnedSkills(m).length,4);recordSkillUse(m,learnedSkills(m)[0].id);save.state.party=[m.id];save.state.player.homePartySlots=undefined;assert.ok(equipMagicCircle(save.state,m,save.state.magicCircles.instances.find(i=>i.circleId===circles[0]).instanceId).ok);
  const gear=save.state.equipment.find(i=>i.guardianSummon702==='elvard');assert.ok(gear);gear.equippedBy=m.id;m.equipment.weaponRight=gear.slot==='weapon'?gear.id:null;m.equipment.armorBody=gear.slot==='armor'?gear.id:null;
  assert.ok(save.save());save=new SaveService();assert.equal(save.loadFailed,false);m=save.state.monsters.find(x=>x.speciesId===guardianSpeciesId702('elvard'));assert.ok(m);assert.equal(learnedSkills(m).length,4);assert.equal(allLearnedSkills(m).filter(k=>k.id.startsWith(m.speciesId)).length,4);assert.ok(m.skillProgress[learnedSkills(m)[0].id].uses>0);
  assert.equal(equippedMagicCircle(m,save.state).id,circles[0]);assert.ok(save.state.equipment.some(i=>i.id===gear.id&&i.ruleOverrides.unsellable));assert.equal(save.state.player.crystals,wallet-400);
  n=open(save,()=>.11);const info=n.inspect((s,r,b)=>guardianSummonStatus702(s,r,b));assert.equal(info.draws,4);assert.equal(info.tickets,4);assert.equal(info.entries[0].owned,true);assert.equal(info.entries[0].fragments,20);
  assert.equal(n.exchangeGuardian('nerevas','fragment').ok,false);assert.equal(n.exchangeGuardian('elvard','fragment').ok,false);
 }finally{c.release();if(previous)Object.defineProperty(globalThis,'localStorage',previous);else delete globalThis.localStorage;}
});
test('709: multi-pull payment and receipt atomic on failed writer; fragments can exchange only once',()=>{
 let save=storage(),n=open(save,()=>.11);unlock(n,'elvard','forest_road');const original=save.raw;save.fail=true;assert.equal(n.summon(10).ok,false);assert.equal(save.raw,original);save.fail=false;
 assert.ok(n.summon(10).ok);assert.equal(n.inspect((s,r,b)=>guardianSummonStatus702(s,r,b)).entries[0].fragments,100);
 save=save.reload();n=open(save);assert.ok(n.exchangeGuardian('elvard','fragment').ok);assert.equal(n.exchangeGuardian('elvard','fragment').ok,false);assert.equal(save.state.monsters.filter(m=>m.speciesId===guardianSpeciesId702('elvard')).length,1);
});
test('709: boss accessory receipt retries on failed save, then cannot be collected twice',()=>{
 let save=storage(),n=open(save);unlock(n,'elvard','forest_road');assert.ok(n.enterRegion('elvard').ok);
 touch(n,'filnea:keeper');touch(n,'filnea:boss-valgrow');win(n,'valgrow');
 const raw=save.raw;save.fail=true;assert.equal(n.claimBoss('valgrow').ok,false);assert.equal(save.raw,raw);save.fail=false;
 const receipt=n.claimBoss('valgrow');assert.ok(receipt.ok,JSON.stringify(receipt));assert.equal(save.state.equipment.filter(i=>i.regionalReward686==='valgrow').length,1);
 save=save.reload();n=open(save);assert.equal(n.claimBoss('valgrow').ok,false);
});
test('713: mixed-level boss reward is capped at receipt, survives party changes and cannot be reissued',()=>{
 let save=storage(mixedParty713([2000,2000,2000,1])),n=open(save);
 touch(n,'defense:royal_marshal');win(n,'royal_marshal');
 const reward=n.claimBoss('royal_marshal');
 assert.ok(reward.ok);assert.equal(reward.level,1000);
 const gear=save.state.equipment[0];
 assert.equal(gear.name,reward.name);assert.equal(gear.level,1000);assert.equal(gear.slot,'accessory');
 save.state.party=save.state.party.slice(-1);assert.ok(save.save());
 save=save.reload();n=open(save);assert.equal(n.claimBoss('royal_marshal').ok,false);
 assert.deepEqual(save.state.equipment.map(item=>[item.id,item.level]),[[gear.id,1000]]);
});
test('709: native uninitialized HP is treated as full only on a detached battle draft',()=>{
 const s=source();s.monsters[0].currentHp=null;s.monsters[0].currentMp=null;const save=storage(s),n=open(save);touch(n,'gate:forest_road');const raw=save.raw;
 const opened=n.beginBattle({id:'elvard'});assert.ok(opened.ok);assert.ok(opened.lease.facade.state.monsters[0].currentHp>0);assert.equal(save.raw,raw);opened.done();assert.equal(save.state.monsters[0].currentHp,null);
});

test('713: normal Velx summon and saved workshop upgrade use the same gear and retain the price on reload',()=>{
 let save=storage(mixedParty713([903,100])),n=open(save,()=>.04);
 unlock(n,'velx','trade_road');
 const before=save.state.player.crystals,draw=n.summon(1);
 assert.equal(draw.results[0].level,501);
 const gear=save.state.equipment[0];
 assert.equal(gear.name,'契約魔の黒印杖');
 assert.equal(gear.level,501);assert.equal(gear.guardianSummon702,'velx');
 touch(n,'door:weapon');touch(n,'npc:inside:weapon');
 const request={slot:'weapon',itemId:gear.id,action:'upgrade',affixId:'matkPct'};
 const quote=()=>n.inspect((s,r,b)=>cityWorkshopQuote661(s,r,b,request));
 const q=quote();assert.equal(q.cost.crystals,10);
 const pay=()=>n.act((s,r,b)=>cityWorkshopApply661(s,r,b,request,q.signature));
 const raw=save.raw;save.fail=true;assert.equal(pay().ok,false);assert.equal(save.raw,raw);
 save.fail=false;assert.ok(pay().ok);save=save.reload();n=open(save);
 assert.equal(save.state.player.crystals,before-110);
 assert.equal(quote().previous.value,16);assert.equal(quote().cost.crystals,13);
 assert.equal(save.state.equipment.length,1);
});
