import test from 'node:test';
import assert from 'node:assert/strict';
import {newChapterThreeCheckpoint706,restoreChapterThreeCheckpoint706,exportChapterThreeCheckpoint706,readChapterThreeCheckpoint706,commitChapterThreeTransaction706,CHAPTER_THREE_PUBLIC_ENABLED706} from '../src/chapterThree/ChapterThreePersistence706.js';
import {createCityRun649,cityRememberPosition649,cityInteract649,enterForest684,enterHarbor687,enterMine688,enterTrade689,enterHistory690} from '../src/chapterThree/CityWorld649.js';
import {beginCityGuardian681,settleCityGuardian681,cityGuardianRecord681,cityGuardianPreview681} from '../src/chapterThree/CityGuardian681.js';
import {beginRegionalTrial686,settleRegionalTrial686,regionalTrialRecord686} from '../src/chapterThree/RegionalTrials686.js';
import {beginRoyalCampaign691,settleRoyalCampaign691,completeRoyalEnding691,completeRoyalDeparture700,royalCampaignStatus691,royalAftermathJournal700,royalEnemyId691,reportRoyalRelief701} from '../src/chapterThree/RoyalCampaign691.js';
import {enterPastThreshold704} from '../src/chapterThree/PastThreshold704.js';
import {claimChapterProgress703,chapterProgress703} from '../src/chapterThree/ChapterThreeProgress703.js';
import {claimRegionalMemoryReward698,REGIONAL_CITY_POLISH697} from '../src/chapterThree/RegionalCityPolish697.js';
import {drawGuardianSummon702,guardianSummonStatus702} from '../src/chapterThree/GuardianSummon702.js';
import {cityExchangeQuote662,cityExchangeApply662} from '../src/chapterThree/CityServices662.js';
const deps={statsFor:m=>({hp:m.level*100,atk:m.level*10,matk:m.level*8,def:m.level*5,mdef:m.level*5,spd:m.level*3}),mpFor:m=>m.level*10};
const source=()=>({chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},player:{inRun:false,gold:50000000,crystals:20000},inventory:{abyssKeys:0},equipment:[],magicCircles:{instances:[],unlocked:{}},monsters:[{id:'a',level:100,currentHp:10000,currentMp:1000}],party:['a'],otherChapter:{kept:true}});
function fakeSave(s=source()){
 return {state:s,coordination621:{ok:true},readOnlyReason621:null,raw:JSON.stringify(s),calls:0,fail:false,save(){this.calls++;if(this.fail)return false;this.raw=JSON.stringify(this.state);return true;},reload(){this.state=JSON.parse(this.raw);}};
}
function touch(r,id){
 const o=r.world.objects.find(x=>x.id===id);assert.ok(o,id);assert.ok(cityRememberPosition649(r,o));const res=cityInteract649(r,o);assert.ok(res.ok,id);return res;
}
function win(s,r,b,id,gate){
 if(gate)touch(r,gate);
 const options={boot:b,...deps,id},elvard=id==='elvard';
 const t=(elvard?beginCityGuardian681:beginRegionalTrial686)(s,r,options);assert.ok(t,id);
 const battle={cityGuardianTicket681:t.ticket,specialBattleType:'practice450',resultSettled:true,enemies:[{cityGuardian681:id,hp:0}],party:s.monsters};
 assert.ok((elvard?settleCityGuardian681:settleRegionalTrial686)(s,r,t.ticket,battle,'勝利',{boot:b}).ok);
}
function transact(save,mutate,initialize){const result=commitChapterThreeTransaction706(save,{mutate,initialize});assert.ok(result.ok,JSON.stringify(result));save.reload();return result;}
test('706: old/locked saves remain unchanged; compact checkpoint and unknown revision fail closed',()=>{
 const s=source(),before=structuredClone(s);assert.equal(readChapterThreeCheckpoint706(s),null);assert.deepEqual(s,before);
 const cp=newChapterThreeCheckpoint706(s,deps);assert.deepEqual(s,before);assert.ok(JSON.stringify(cp).length<2000);assert.equal(CHAPTER_THREE_PUBLIC_ENABLED706,false);
 const {run,basis}=restoreChapterThreeCheckpoint706(JSON.parse(JSON.stringify(cp)));assert.deepEqual(exportChapterThreeCheckpoint706(run,basis),cp);
 for(const bad of [{...cp,version:999},{...cp,position:{x:0,y:0}},{...cp,basis:[]},{...cp,regions:{...cp.regions,unknown:{}}}]){
  assert.throws(()=>restoreChapterThreeCheckpoint706(bad));
 }
 s.primordial422.endingRead=false;assert.throws(()=>newChapterThreeCheckpoint706(s,deps));assert.deepEqual(Object.keys(s),Object.keys(before));
});
test('706: real normal draft exchange persists stock and balances together; failed save leaves both unchanged',()=>{
 const save=fakeSave();let oldContext;
 transact(save,(s,r,basis,b)=>{oldContext=b;touch(r,'door:exchange');return {ok:true};},deps);
 const original=save.state,raw=save.raw;
 const purchase=(s,r,basis,b)=>{assert.equal(r.interiorId,'exchange');const q=cityExchangeQuote662(s,r,b,{direction:'buy',quantity:5});assert.ok(q.ok&&q.affordable);return cityExchangeApply662(s,r,b,q,q.signature);};
 save.fail=true;assert.equal(commitChapterThreeTransaction706(save,{mutate:purchase}).reason,'save');assert.equal(save.state,original);assert.equal(save.raw,raw);assert.deepEqual(save.state,JSON.parse(raw));
 save.fail=false;transact(save,purchase);assert.equal(save.state.player.crystals,20005);assert.equal(save.state.player.gold,45000000);
 const {run}=readChapterThreeCheckpoint706(save.state);assert.equal(run.exchangeUsed662,5);assert.equal(run.interiorId,'exchange');assert.equal(cityExchangeQuote662(save.state,run,oldContext,{direction:'buy',quantity:1}).ok,false);
 save.coordination621.ok=false;const calls=save.calls;assert.equal(commitChapterThreeTransaction706(save,{mutate:purchase}).reason,'locked');assert.equal(save.calls,calls);
});
const scenarios=[
 ['elvard','forest_road','filnea',enterForest684,'shrine',['filnea:stone','filnea:spring'],['filnea:relief'],'filnea:hidden-cache'],
 ['nerevas','harbor_road','riveria',enterHarbor687,'lighthouse',['riveria:cargo','riveria:tide-mark'],['riveria:chart','riveria:beacon'],'riveria:sunken-cache'],
 ['gradios','mine_road','granbel',enterMine688,'control',['granbel:ore','granbel:crystal'],['granbel:blueprint','granbel:power'],'granbel:sealed-cache'],
 ['velx','trade_road','mercadia',enterTrade689,'archive',['mercadia:invoice','mercadia:seal'],['mercadia:register','mercadia:audit'],'mercadia:sealed-cache'],
 ['alzeon','historic_road','valdia',enterHistory690,'memorial',['valdia:crest','valdia:epitaph'],['valdia:chronicle','valdia:reconcile'],'valdia:sealed-cache']
];
for(const [guardian,road,region,enter,room,outer,inner,hidden] of scenarios)test('706: '+region+' restores active room, unlocked geometry, discoveries, one-time memory reward',()=>{
 const save=fakeSave();
 transact(save,(s,r,_,b)=>{
  win(s,r,b,guardian,'gate:'+road);assert.ok(enter(s,r,b));touch(r,'memory697:'+region+':keeper');touch(r,'memory697:'+region+':clue-a');
  for(const id of outer)touch(r,id);touch(r,'door:'+region+'-'+room);for(const id of inner)touch(r,id);touch(r,'memory697:'+region+':clue-b');return {ok:true};
 },deps);
 let cp=save.state.chapterThree706;assert.equal(cp.regions[region].active,true);assert.equal(cp.regions[region].room,room);assert.equal(cp.regions[region].hiddenRevealed,true);
 let {run}=readChapterThreeCheckpoint706(save.state);assert.equal(run.world.interiorId,region+'-'+room);assert.equal(run.world.tiles[run.position.y][run.position.x],0);
 transact(save,(s,r,_,b)=>{
  touch(r,'exit:'+region+'-'+room);assert.ok(r.world.objects.some(o=>o.id===hidden));touch(r,'memory697:'+region+':keeper');
  assert.equal(touch(r,'memory697:'+region+':secret').memoryReward698,region);return claimRegionalMemoryReward698(s,r,b,region);
 });
 assert.equal(save.state.player.crystals,20010);assert.equal(save.state.player.gold,50500000);assert.equal(save.state.inventory.abyssKeys,1);
 transact(save,(s,r,_,b)=>{const o=touch(r,'memory697:'+region+':secret');assert.equal(o.memoryReward698,undefined);assert.equal(claimRegionalMemoryReward698(s,r,b,region).ok,false);touch(r,'exit:'+region);return {ok:true};});
 assert.equal(save.state.player.crystals,20010);assert.equal(save.state.chapterThree706.regions[region].active,false);
});
test('706: combat basis stays fixed and guardian milestone/gacha receipts cannot double grant after reload',()=>{
 const save=fakeSave();let hp;
 transact(save,(s,r,_,b)=>{touch(r,'gate:forest_road');hp=cityGuardianPreview681(s,r,{boot:b,...deps}).party[0].duel.stats.hp;return {ok:true};},deps);
 save.state.monsters[0].level=300;save.state.monsters[0].currentHp=30000;save.raw=JSON.stringify(save.state);
 transact(save,(s,r,_,b)=>{assert.equal(cityGuardianPreview681(s,r,{boot:b,...deps}).party[0].duel.stats.hp,hp);win(s,r,b,'elvard');return claimChapterProgress703(s,r,b);});
 assert.equal(save.state.player.crystals,20100);
 transact(save,(s,r,_,b)=>{assert.equal(cityGuardianRecord681(r).cleared,true);assert.equal(chapterProgress703(s,r,b).received,100);assert.equal(claimChapterProgress703(s,r,b).ok,false);return drawGuardianSummon702(s,r,b,10,{random:()=>.5});});
 assert.equal(save.state.player.crystals,19100);assert.equal(save.state.inventory.experienceItemsLarge,30);
 transact(save,(s,r,_,b)=>{const status=guardianSummonStatus702(s,r,b);assert.equal(status.draws,10);assert.equal(status.tickets,10);return {ok:true};});
});
test('706: interruption does not persist battle tickets or grant victory; original finale and civic observations survive',()=>{
 const save=fakeSave();
 transact(save,(s,r,_,b)=>{touch(r,'gate:forest_road');assert.ok(beginCityGuardian681(s,r,{boot:b,...deps}));return {ok:true};},deps);
 let {run}=readChapterThreeCheckpoint706(save.state);assert.equal(cityGuardianRecord681(run).pending,false);assert.equal(cityGuardianRecord681(run).cleared,false);
 transact(save,(s,r,_,b)=>{
  touch(r,'defense:royal_marshal');let t=beginRoyalCampaign691(s,r,{boot:b,...deps});assert.ok(t);
  for(let stage=1;stage<=6;stage++){
   const v=settleRoyalCampaign691(s,r,t.ticket,{royalCampaignTicket691:t.ticket,specialBattleType:'practice450',resultSettled:true,enemies:t.opponent.party.map((p,i)=>({id:royalEnemyId691(stage,i),cityGuardian681:p.cityGuardian681,hp:0})),party:s.monsters},'勝利',{boot:b});assert.ok(v.ok);t=v.next;
  }
  assert.ok(completeRoyalEnding691(s,r,b));touch(r,'resident659:noa');touch(r,'defense:royal_marshal');assert.ok(reportRoyalRelief701(s,r,b).ok);assert.ok(completeRoyalDeparture700(s,r,b));assert.equal(enterPastThreshold704(s,r,b),false);return {ok:true};
 });
 ({run}=readChapterThreeCheckpoint706(save.state));assert.equal(royalCampaignStatus691(run).wins,1);assert.equal(royalAftermathJournal700(run).seen,1);assert.equal(royalAftermathJournal700(run).relief,1);assert.ok(royalAftermathJournal700(run).departureRead);assert.equal(run.exterior.royalAftermath700,true);
});
test('706: GM isolation remains intact; neither GM context nor child can save ordinary state',()=>{
 const s=source(),save=fakeSave(s),boot={preview634:true,city649:true,state:s};
 const run=createCityRun649();touch(run,'gate:forest_road');assert.equal(beginCityGuardian681(s,run,{boot,...deps}),null);
 const copy=structuredClone(s);assert.ok(beginCityGuardian681(copy,run,{boot,...deps}));
 assert.equal(commitChapterThreeTransaction706(save,{boot,initialize:deps,mutate:()=>({ok:true})}).reason,'locked');
 const old=globalThis.__practiceBoot450;try{globalThis.__practiceBoot450=boot;assert.equal(commitChapterThreeTransaction706(save,{initialize:deps,mutate:()=>({ok:true})}).reason,'locked');}finally{if(old===undefined)delete globalThis.__practiceBoot450;else globalThis.__practiceBoot450=old;}
 assert.equal(save.calls,0);assert.deepEqual(save.state,s);
});

test('706: actual SaveService and writer lock commit checkpoint with assets, restore on reload, reject competing write',async()=>{
 const {SaveService}=await import('../src/services/SaveService.js');
 const {initializeSaveCoordination621}=await import('../src/services/SaveCoordination621.js');
 const {SAVE_KEY}=await import('../src/core/config.js');
 const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),map=new Map();
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}});
 const c=await initializeSaveCoordination621({storage:globalThis.localStorage,locks:{request:(_n,_options,fn)=>fn({})}});
 try{
  let save=new SaveService();assert.equal(save.loadFailed,false);assert.equal(readChapterThreeCheckpoint706(save.state),null);
  save.state.chapterTwo376={areaClears378:{4:1}};save.state.primordial422={cleared:true,endingRead:true};save.state.player.gold=5000000;save.state.player.crystals=200;
  assert.ok(save.save());const original=structuredClone(save.state);
  const first=commitChapterThreeTransaction706(save,{initialize:deps,mutate:(s,r,_,b)=>{
   touch(r,'door:exchange');const q=cityExchangeQuote662(s,r,b,{direction:'buy',quantity:1});assert.ok(q.ok);
   return cityExchangeApply662(s,r,b,q,q.signature);
  }});
  assert.ok(first.ok,JSON.stringify(first));let raw=JSON.parse(map.get(SAVE_KEY));assert.equal(raw.player.gold,4000000);assert.equal(raw.player.crystals,201);assert.equal(raw.chapterThree706.capital.exchange,1);
  assert.deepEqual(raw.party,original.party);assert.deepEqual(raw.chapterTwo376,original.chapterTwo376);
  save=new SaveService();assert.equal(save.loadFailed,false);assert.equal(readChapterThreeCheckpoint706(save.state).run.interiorId,'exchange');assert.equal(save.state.player.crystals,201);
  raw=JSON.parse(map.get(SAVE_KEY));raw.player.gold+=123;map.set(SAVE_KEY,JSON.stringify(raw));const stale=save.state;
  const second=commitChapterThreeTransaction706(save,{mutate:(s,r,_,b)=>{const q=cityExchangeQuote662(s,r,b,{direction:'buy',quantity:1});return cityExchangeApply662(s,r,b,q,q.signature);}});
  assert.equal(second.ok,false);assert.equal(save.state,stale);assert.equal(c.ok,false);assert.equal(JSON.parse(map.get(SAVE_KEY)).player.gold,4000123);
 }finally{c.release();if(previous)Object.defineProperty(globalThis,'localStorage',previous);else delete globalThis.localStorage;}
});
