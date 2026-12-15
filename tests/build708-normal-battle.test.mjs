import test from 'node:test';
import assert from 'node:assert/strict';
import {openNormalChapterThree707} from '../src/chapterThree/ChapterThreeNormal707.js';
import {openNormalBattle708} from '../src/chapterThree/ChapterThreeBattle708.js';
import {cityRememberPosition649,cityInteract649,cityQuestDestinations682,cityJournal680} from '../src/chapterThree/CityWorld649.js';
import {cityGuardianRecord681} from '../src/chapterThree/CityGuardian681.js';
import {royalCampaignStatus691,royalEnemyId691,completeRoyalEnding691,completeRoyalDeparture700} from '../src/chapterThree/RoyalCampaign691.js';
import {chapterThreeWeaponIdentity710,recordWeaponKill,weaponMasteryDamageMultiplier} from '../src/services/WeaponMastery.js';
import {REGIONAL_TRIALS686} from '../src/chapterThree/RegionalTrials686.js';
const deps={enabled:true,statsFor:m=>({hp:m.level*100,atk:m.level*10,matk:m.level*8,def:m.level*5,mdef:m.level*5,spd:m.level*3}),mpFor:m=>m.level*10};
const source=()=>({chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},player:{inRun:false,gold:50000000,crystals:20000},inventory:{abyssKeys:5,potions:3},equipment:[{id:'old'}],magicCircles:{instances:[],unlocked:{}},monsters:[{id:'a',level:100,currentHp:10000,currentMp:1000}],party:['a'],codex:{encounters:{}},otherChapter:{kept:true}});
function storage(s=source()){return {state:s,raw:JSON.stringify(s),calls:0,fail:false,coordination621:{ok:true},readOnlyReason621:null,save(){this.calls++;if(this.fail)return false;this.raw=JSON.stringify(this.state);return true;},reload(){return storage(JSON.parse(this.raw));}};}
function session(save){const r=openNormalChapterThree707(save,deps);assert.ok(r.ok,JSON.stringify(r));return r.session;}
function touch(n,id){assert.ok(n.act((s,r)=>{const o=r.world.objects.find(x=>x.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(r,o));return cityInteract649(r,o);}).ok);}
function open(royal=false,seed=source()){const save=storage(seed),n=session(save);touch(n,royal?'defense:royal_marshal':'gate:forest_road');const b=n.beginBattle(royal?{royal:true}:{id:'elvard'});assert.ok(b.ok,JSON.stringify(b));return {save,n,b,l:b.lease};}
function battle(l,started=l.started,result='勝利',royal=false){return {normalCityBattle708:true,specialBattleType:'practice450',resultSettled:true,turn:101,[royal?'royalCampaignTicket691':'cityGuardianTicket681']:started.ticket,party:l.facade.state.monsters,enemies:started.opponent.party.map((p,i)=>({id:royal?royalEnemyId691(started.ticket.stage,i):'enemy-city-elvard681',cityGuardian681:p.cityGuardian681,hp:result==='勝利'?0:100}))};}
test('708: native combat draft never saves live assets before terminal receipt',()=>{
 const {save,n,b,l}=open(),raw=save.raw,calls=save.calls,d=l.facade.state;
 assert.equal(n.active(),false);assert.equal(n.flush().ok,false);
 d.monsters[0].currentHp=4000;d.monsters[0].currentMp=500;d.monsters[0].skillProgress={fire:{uses:2}};d.inventory.potions--;d.player.gold-=100;
 d.equipment.push({id:'leak'});d.codex.encounters.slime=1;d.monsters[0].level=101;d.inventory.abyssKeys=999;
 assert.ok(l.facade.save());assert.equal(save.raw,raw);assert.equal(save.calls,calls);
 assert.equal(session(save.reload()).inspect((s,r)=>cityGuardianRecord681(r).cleared),false);
 assert.ok(l.settle(battle(l),'勝利').ok);assert.equal(save.raw,raw);assert.ok(l.commit().ok);b.done();
 const reread=save.reload(),v=session(reread);
 assert.equal(v.inspect((s,r)=>cityGuardianRecord681(r).cleared),true);assert.ok(v.enterRegion('elvard').ok);
 assert.equal(reread.state.monsters[0].currentHp,4000);assert.equal(reread.state.monsters[0].currentMp,500);assert.equal(reread.state.monsters[0].level,100);
 assert.deepEqual(reread.state.monsters[0].skillProgress,{fire:{uses:2}});assert.equal(reread.state.inventory.potions,2);assert.equal(reread.state.player.gold,49999900);
 assert.equal(reread.state.inventory.abyssKeys,5);assert.deepEqual(reread.state.codex.encounters,{});assert.deepEqual(reread.state.equipment,[{id:'old'}]);assert.equal(l.commit().ok,false);
});
test('708: reject forged victory, foreign party, early commit and GM access',()=>{
 const {save,b,l}=open(),raw=save.raw;
 assert.equal(l.settle({...battle(l),enemies:[{cityGuardian681:'elvard',hp:1}]},'勝利').ok,false);
 assert.equal(l.settle({...battle(l),party:structuredClone(l.facade.state.monsters)},'勝利').ok,false);
 assert.equal(l.commit().ok,false);b.done();assert.equal(save.raw,raw);
 assert.equal(openNormalBattle708(save,{id:'elvard',...deps,enabled:false}).ok,false);
 globalThis.__practiceBoot450={};try{assert.equal(openNormalBattle708(save,{id:'elvard',...deps}).ok,false);}finally{delete globalThis.__practiceBoot450;}
});
test('708: withdrawal persists consumption and attempt without unlocking region',()=>{
 const {save,n,b,l}=open();l.facade.state.inventory.potions=1;assert.ok(l.settle(battle(l,l.started,'撤退'),'撤退').ok);assert.ok(l.commit().ok);b.done();
 assert.equal(n.inspect((s,r)=>cityGuardianRecord681(r).attempts),1);assert.equal(n.enterRegion('elvard').ok,false);assert.equal(save.reload().state.inventory.potions,1);
});
test('708: failed writer and changed original rollback without progress',()=>{
 for(const conflict of [false,true]){
  const {save,n,b,l}=open(),raw=save.raw,orig=save.state;l.facade.state.inventory.potions=0;
  assert.ok(l.settle(battle(l),'勝利').ok);if(conflict)orig.player.gold++;else save.fail=true;
  assert.equal(l.commit().ok,false);b.done();assert.equal(save.raw,raw);assert.equal(save.state,orig);assert.equal(n.inspect((s,r)=>cityGuardianRecord681(r).cleared),false);
 }
});
test('708: six royal waves remain one transaction; ending and prologue save independently',()=>{
 const {save,n,b,l}=open(true),raw=save.raw;let stage=l.started;
 for(let i=1;i<=6;i++){
  assert.equal(stage.ticket.stage,i);l.facade.state.monsters[0].currentMp-=10;
  const receipt=l.settle(battle(l,stage,'勝利',true),'勝利');assert.ok(receipt.ok,JSON.stringify(receipt));
  assert.equal(save.raw,raw);stage=receipt.next;
 }
 assert.ok(l.commit().ok);b.done();assert.equal(save.state.monsters[0].currentMp,940);
 assert.equal(n.inspect((s,r)=>royalCampaignStatus691(r).wins),1);
 assert.ok(n.act((s,r,b)=>({ok:completeRoyalEnding691(s,r,b)})).ok);
 assert.ok(n.act((s,r,b)=>({ok:completeRoyalDeparture700(s,r,b)})).ok);
 assert.ok(session(save.reload()).inspect((s,r)=>royalCampaignStatus691(r).endingRead));
 assert.equal(n.enterRegion('past704').ok,false);
 assert.equal(cityQuestDestinations682(n.displayRun()).some(d=>d.id==='past704'),false);
 assert.doesNotMatch(cityJournal680(n.displayRun()).complete.find(x=>x.id==='departure700').next,/GM|試遊/);
 assert.equal(cityQuestDestinations682(session(save.reload()).displayRun()).some(d=>d.id==='past704'),false);
});

function masterySource710(){
 const s=source();s.monsters[0].equipment={weaponRight:'sword',weaponLeft:'sword'};
 s.equipment=[{id:'sword',slot:'weapon',mastery:{totalKills:499,byRace:{construct:499},bySpecies:{stone_golem:499}}}];return s;
}
function markKills710(b){
 for(const e of b.enemies)if(e.hp===0)Object.assign(e,{speciesId:'slime',normalCityMastery710:true,weaponKillRecorded:true,defeatedByMonsterId:'a'});
 return b;
}
test('710: authored normal city identities never count as compatibility slimes',()=>{
 assert.deepEqual(chapterThreeWeaponIdentity710('elvard'),{speciesId:'chapter3_elvard',race:'construct'});
 for(const d of Object.values(REGIONAL_TRIALS686))assert.deepEqual(chapterThreeWeaponIdentity710(d.id),{speciesId:'chapter3_'+d.id,race:d.race==='machine'?'construct':d.race});
 for(const id of ['royal_blade','royal_shield','royal_mage','royal_medic','royal_hunter'])assert.equal(chapterThreeWeaponIdentity710(id).race,'human');
 for(const id of ['slime','__proto__','constructor',null])assert.equal(chapterThreeWeaponIdentity710(id),null);
 const s=masterySource710(),m=s.monsters[0],enemy={speciesId:'slime',cityGuardian681:'elvard',normalCityMastery710:true};
 assert.equal(weaponMasteryDamageMultiplier(s,m,enemy),1);
 assert.equal(recordWeaponKill(s,m.id,enemy).length,1);
 assert.equal(weaponMasteryDamageMultiplier(s,m,enemy),1.05);
 assert.equal(weaponMasteryDamageMultiplier(s,m,{speciesId:'slime'}),1);
 assert.deepEqual(recordWeaponKill(s,m.id,{speciesId:'slime',cityGuardian681:'bogus',normalCityMastery710:true}),[]);
 recordWeaponKill(s,m.id,{speciesId:'slime'});
 assert.deepEqual(s.equipment[0].mastery.bySpecies,{stone_golem:499,chapter3_elvard:1,slime:1});
});
test('710: native guardian mastery replays once on successful save, ignoring draft mutations',()=>{
 const {save,b,l}=open(false,masterySource710()),raw=save.raw,d=l.facade.state;
 const result=markKills710(battle(l));recordWeaponKill(d,'a',result.enemies[0]);
 d.equipment[0].mastery.totalKills=900000;
 d.equipment[0].mastery.byRace.slime=9999;
 assert.ok(l.settle(result,'勝利').ok);assert.equal(l.settle(result,'勝利').ok,false);assert.equal(save.raw,raw);
 assert.ok(l.commit().ok);b.done();assert.equal(l.commit().ok,false);
 assert.deepEqual(save.reload().state.equipment[0].mastery,{totalKills:500,byRace:{construct:500},bySpecies:{stone_golem:499,chapter3_elvard:1}});
});
test('710: abandoned transaction, writer failure and foreign finisher do not leak mastery',()=>{
 for(const type of ['abandoned','failure','foreign']){
  const {save,b,l}=open(false,masterySource710()),raw=save.raw,result=markKills710(battle(l));
  if(type==='foreign')result.enemies[0].defeatedByMonsterId='not-in-party';
  recordWeaponKill(l.facade.state,'a',result.enemies[0]);assert.ok(l.settle(result,'勝利').ok);
  if(type==='abandoned')l.cancel();else{save.fail=type==='failure';assert.equal(l.commit().ok,type==='foreign');}
  b.done();assert.equal(save.reload().state.equipment[0].mastery.totalKills,499);
  if(type!=='foreign')assert.equal(save.raw,raw);
 }
});
test('710: six royal waves record every verified soldier and king only after terminal save',()=>{
 const {save,b,l}=open(true,masterySource710()),raw=save.raw,expected={stone_golem:499};let stage=l.started,count=0;
 for(let i=1;i<=6;i++){
  const result=markKills710(battle(l,stage,'勝利',true));
  for(const e of result.enemies){count++;const key='chapter3_'+e.cityGuardian681;expected[key]=(expected[key]??0)+1;}
  const receipt=l.settle(result,'勝利');assert.ok(receipt.ok);assert.equal(save.raw,raw);stage=receipt.next;
 }
 assert.equal(count,21);assert.ok(l.commit().ok);b.done();
 const m=save.reload().state.equipment[0].mastery;assert.equal(m.totalKills,499+count);assert.deepEqual(m.bySpecies,expected);assert.equal(m.byRace.human,count);
});
test('710: royal withdrawals commit prior defeated waves, but never surviving enemies',()=>{
 const {save,b,l}=open(true,masterySource710()),raw=save.raw,first=markKills710(battle(l,l.started,'勝利',true)),n=first.enemies.length;
 const next=l.settle(first,'勝利').next;assert.ok(next);
 const retreat=battle(l,next,'撤退',true);retreat.enemies[0].hp=0;markKills710(retreat);
 assert.ok(l.settle(retreat,'撤退').ok);assert.equal(save.raw,raw);assert.ok(l.commit().ok);b.done();
 assert.equal(save.reload().state.equipment[0].mastery.totalKills,499+n+1);
});

test('711: detached previews and battles regenerate non-enumerable equipment effects without writing them',()=>{
 const save=storage(masterySource710()),prepareParty=d=>{
  assert.notEqual(d,save.state);
  const m=d.monsters[0];assert.equal(m.equipment.weaponRight,'sword');
  for(const [k,value] of Object.entries({_equipmentSkills:[{id:'blade'}],_equipmentAuthorities:[{id:'skill'}],_abyssSkillEffects:{hp:10}}))
   Object.defineProperty(m,k,{value,enumerable:false,writable:true,configurable:true});
 };
 const n=openNormalChapterThree707(save,{...deps,prepareParty}).session;
 touch(n,'gate:forest_road');const raw=save.raw;
 assert.equal(n.inspect(s=>s.monsters[0]._equipmentSkills[0].id),'blade');
 const fight=n.beginBattle({id:'elvard'});assert.ok(fight.ok);
 const m=fight.lease.facade.state.monsters[0];
 assert.deepEqual(m._equipmentAuthorities,[{id:'skill'}]);assert.equal(m._abyssSkillEffects.hp,10);
 assert.equal(Object.hasOwn(save.state.monsters[0],'_equipmentSkills'),false);assert.equal(save.raw,raw);
 assert.ok(fight.lease.settle(battle(fight.lease),'勝利').ok);assert.ok(fight.lease.commit().ok);fight.done();
 assert.doesNotMatch(save.raw,/_equipmentSkills|_equipmentAuthorities|_abyssSkillEffects/);
 assert.equal(session(save.reload()).inspect((s,r)=>cityGuardianRecord681(r).cleared),true);
});
test('711: failure to prepare detached loadout preserves equipment, checkpoint and writer',()=>{
 const save=storage(masterySource710()),n=openNormalChapterThree707(save,{...deps,prepareParty:d=>{d.equipment.length=0;throw Error('fixture');}}).session;
 touch(n,'gate:forest_road');const raw=save.raw,original=save.state;
 assert.equal(n.beginBattle({id:'elvard'}).ok,false);assert.equal(n.active(),true);
 assert.equal(save.state,original);assert.equal(save.raw,raw);assert.equal(save.state.equipment.length,1);
});
