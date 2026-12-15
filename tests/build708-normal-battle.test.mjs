import test from 'node:test';
import assert from 'node:assert/strict';
import {openNormalChapterThree707} from '../src/chapterThree/ChapterThreeNormal707.js';
import {openNormalBattle708} from '../src/chapterThree/ChapterThreeBattle708.js';
import {cityRememberPosition649,cityInteract649} from '../src/chapterThree/CityWorld649.js';
import {cityGuardianRecord681} from '../src/chapterThree/CityGuardian681.js';
import {royalCampaignStatus691,royalEnemyId691,completeRoyalEnding691,completeRoyalDeparture700} from '../src/chapterThree/RoyalCampaign691.js';
const deps={enabled:true,statsFor:m=>({hp:m.level*100,atk:m.level*10,matk:m.level*8,def:m.level*5,mdef:m.level*5,spd:m.level*3}),mpFor:m=>m.level*10};
const source=()=>({chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},player:{inRun:false,gold:50000000,crystals:20000},inventory:{abyssKeys:5,potions:3},equipment:[{id:'old'}],magicCircles:{instances:[],unlocked:{}},monsters:[{id:'a',level:100,currentHp:10000,currentMp:1000}],party:['a'],codex:{encounters:{}},otherChapter:{kept:true}});
function storage(s=source()){return {state:s,raw:JSON.stringify(s),calls:0,fail:false,coordination621:{ok:true},readOnlyReason621:null,save(){this.calls++;if(this.fail)return false;this.raw=JSON.stringify(this.state);return true;},reload(){return storage(JSON.parse(this.raw));}};}
function session(save){const r=openNormalChapterThree707(save,deps);assert.ok(r.ok,JSON.stringify(r));return r.session;}
function touch(n,id){assert.ok(n.act((s,r)=>{const o=r.world.objects.find(x=>x.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(r,o));return cityInteract649(r,o);}).ok);}
function open(royal=false){const save=storage(),n=session(save);touch(n,royal?'defense:royal_marshal':'gate:forest_road');const b=n.beginBattle(royal?{royal:true}:{id:'elvard'});assert.ok(b.ok,JSON.stringify(b));return {save,n,b,l:b.lease};}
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
});
