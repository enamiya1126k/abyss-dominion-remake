import assert from 'node:assert/strict';
import test from 'node:test';
import {SaveService} from '../src/services/SaveService.js';
import {initializeSaveCoordination621} from '../src/services/SaveCoordination621.js';
import {SAVE_KEY} from '../src/core/config.js';
import {openNormalChapterThree707} from '../src/chapterThree/ChapterThreeNormal707.js';
import {cityRememberPosition649,cityInteract649} from '../src/chapterThree/CityWorld649.js';
import {royalEnemyId691,completeRoyalEnding691,completeRoyalDeparture700} from '../src/chapterThree/RoyalCampaign691.js';
import {claimChapterProgress703} from '../src/chapterThree/ChapterThreeProgress703.js';
import {calculatedStats} from '../src/models/Monster.js';
import {maxMp} from '../src/battle/SkillSystem.js';

const options={enabled:true,statsFor:calculatedStats,mpFor:maxMp};
function open(save){
 const result=openNormalChapterThree707(save,options);
 assert.ok(result.ok,result.reason);
 return result.session;
}
function visitCommander(session){
 const receipt=session.act((state,run)=>{
  const commander=run.world.objects.find(x=>x.id==='defense:royal_marshal');
  assert.ok(cityRememberPosition649(run,commander));
  return cityInteract649(run,commander);
 });
 assert.ok(receipt.ok);
}
// These synthetic terminal receipts test the storage boundary. The separate
// browser-normal707 test plays the native fights without injecting verdicts.
function settleCampaign(session,won,raw){
 const fight=session.beginBattle({royal:true});
 assert.ok(fight.ok);
 let stage=fight.lease.started;
 const state=fight.lease.facade.state,party=state.party.map(id=>state.monsters.find(m=>m.id===id));
 const start=raw();
 if(!won)for(const m of party)m.currentHp=0;
 do{
  const t=stage.ticket;
  const battle={
   specialBattleType:'practice450',normalCityBattle708:true,resultSettled:true,party,royalCampaignTicket691:t,turn:2,
   enemies:stage.opponent.party.map((e,i)=>({id:royalEnemyId691(t.stage,i),hp:won?0:200,cityGuardian681:e.cityGuardian681}))
  };
  const result=fight.lease.settle(battle,won?'勝利':'敗北');
  assert.ok(result.ok);
  stage=result.next;
  assert.equal(raw(),start);
 }while(stage);
 for(const m of party){m.currentHp=calculatedStats(m).hp;m.currentMp=maxMp(m);}
 assert.ok(fight.lease.commit().ok);
 fight.done();
 assert.ok(session.act((s,r,b)=>({ok:completeRoyalEnding691(s,r,b)})).ok);
}

test('711: restoring three native save snapshots preserves first ending, rewards and post-defeat victory',async t=>{
 const map=new Map();
 const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};
 const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage});
 t.after(()=>{if(previous)Object.defineProperty(globalThis,'localStorage',previous);else delete globalThis.localStorage;});
 const lock=await initializeSaveCoordination621({storage,locks:{request:(_n,_o,fn)=>fn({})}});
 t.after(()=>lock.release());
 const raw=()=>storage.getItem(SAVE_KEY);
 let save=new SaveService();
 save.state.chapterTwo376={areaClears378:{4:1}};
 save.state.primordial422={cleared:true,endingRead:true};
 save.state.player.gold=5050000;
 save.state.player.crystals=205;
 assert.ok(save.save());
 const original=raw();
 let session=open(save);
 visitCommander(session);
 settleCampaign(session,false,raw);
 const claim=()=>session.act((s,r,b)=>claimChapterProgress703(s,r,b));
 assert.equal(claim().amount,100);
 assert.ok(session.act((s,r,b)=>({ok:completeRoyalDeparture700(s,r,b)})).ok);
 const defeated=raw();
 save=new SaveService();
 session=open(save);
 assert.equal(claim().ok,false);
 settleCampaign(session,true,raw);
 assert.equal(claim().amount,100);
 const backups=[original,defeated,raw()];
 for(const [i,backup] of backups.entries()){
  storage.setItem(SAVE_KEY,backup);
  save=new SaveService();
  assert.equal(save.loadFailed,false);
  assert.equal(save.state.player.crystals,205+i*100);
  assert.equal(save.state.player.gold,5050000);
  const v=save.state.chapterThree706;
  if(!i){assert.equal(v,undefined);continue;}
  assert.equal(v.royal.firstEnding.outcome,'defeat');
  assert.equal(v.royal.ending.outcome,i===1?'defeat':'victory');
  assert.equal(v.royal.aftermath.departureRead,true);
  assert.deepEqual(v,JSON.parse(backup).chapterThree706);
  assert.equal(v.progressClaims.length,i);
  session=open(save);
  // SaveService migrates unrelated legacy fields when it loads a backup.
  // Once that is done a repeat claim must leave the entire payload alone.
  const normalized=raw();
  assert.equal(claim().ok,false);
  assert.equal(raw(),normalized);
 }
});
