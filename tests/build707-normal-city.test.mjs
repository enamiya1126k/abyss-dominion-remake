import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openNormalChapterThree707} from '../src/chapterThree/ChapterThreeNormal707.js';
import {chapterThreeGateMarkup632} from '../src/chapterThree/ChapterThreeGate632.js';
import {cityTarget649} from '../src/chapterThree/CityWorld649.js';
import {cityFixtureTarget677} from '../src/chapterThree/CityFixtures677.js';
import {cityExchangeQuote662,cityExchangeApply662,citySupplyQuote664,citySupplyApply664} from '../src/chapterThree/CityServices662.js';
import {cityHospitalityQuote678,cityHospitalityApply678} from '../src/chapterThree/CityHospitality678.js';
import {cityWorkshopQuote661,cityWorkshopApply661} from '../src/chapterThree/CityWorkshop661.js';
const source=()=>({chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},player:{inRun:false,gold:50000000,crystals:20000},inventory:{abyssKeys:5,potions:3},equipment:[],magicCircles:{instances:[],unlocked:{}},monsters:[{id:'a',level:100,currentHp:10000,currentMp:1000}],party:['a'],otherChapter:{kept:true}});
const deps={enabled:true,statsFor:m=>({hp:m.level*100,atk:m.level*10,matk:m.level*8,def:m.level*5,mdef:m.level*5,spd:m.level*3}),mpFor:m=>m.level*10};
function storage(s=source()){return {state:s,raw:JSON.stringify(s),calls:0,fail:false,coordination621:{ok:true},readOnlyReason621:null,save(){this.calls++;if(this.fail)return false;this.raw=JSON.stringify(this.state);return true;},reload(){return storage(JSON.parse(this.raw));}};}
function open(save){const r=openNormalChapterThree707(save,deps);assert.equal(r.ok,true,JSON.stringify(r));return r.session;}
function route(world,start,goal){const q=[start],seen=new Set([start.x+','+start.y]),parents=new Map();const key=p=>p.x+','+p.y;
 const doors=new Set(world.objects.filter(o=>['door','exit'].includes(o.type)&&key(o)!==key(goal)&&key(o)!==key(start)).map(key));
 for(let n=0;n<q.length;n++){const p=q[n];if(key(p)===key(goal)){let at=p,out=[];while(key(at)!==key(start)){out.push(at);at=parents.get(key(at));}return out.reverse();}
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const v={x:p.x+dx,y:p.y+dy},k=key(v);if(world.tiles[v.y]?.[v.x]===0&&!seen.has(k)&&!doors.has(k)){seen.add(k);parents.set(k,p);q.push(v);}}}
 throw Error('unreachable '+key(goal));}
function walk(session,goal){const r=session.displayRun();for(const p of route(r.world,r.position,goal))assert.ok(session.notePosition(p),JSON.stringify(p));}
function touch(session,id){const r=session.displayRun(),o=r.world.objects.find(x=>x.id===id);assert.ok(o,id);walk(session,o);const v=session.contact(o);assert.ok(v.ok,JSON.stringify(v));return v;}
function exit(session){const o=session.displayRun().world.objects.find(o=>o.type==='exit');assert.ok(o);return touch(session,o.id);}
function facility(session,id){touch(session,'door:'+id);return touch(session,'npc:inside:'+id);}
test('707: ordinary UI remains disabled by default; locked, GM and conflicting expedition cannot start',()=>{
 const s=storage();assert.equal(openNormalChapterThree707(s).ok,false);assert.equal(s.calls,0);assert.equal(chapterThreeGateMarkup632(s.state).includes('data-ch3-normal707'),false);
 assert.match(chapterThreeGateMarkup632(s.state,{normal:true}),/data-ch3-normal707/);assert.match(chapterThreeGateMarkup632(s.state,{normal:true}),/data-ch3-gm-form/);
 s.state.primordial422.endingRead=false;assert.equal(openNormalChapterThree707(s,deps).ok,false);assert.equal(chapterThreeGateMarkup632(s.state,{normal:true}),'');
 s.state.primordial422.endingRead=true;s.state.player.inRun=true;assert.equal(openNormalChapterThree707(s,deps).ok,false);s.state.player.inRun=false;
 globalThis.__practiceBoot450={preview634:true,city649:true,state:s.state};try{assert.equal(openNormalChapterThree707(s,deps).ok,false);}finally{delete globalThis.__practiceBoot450;}
});
test('707: actual walk, enter room, talk, exit, close and reload checkpoint; no warping',()=>{
 let save=storage(),session=open(save);assert.equal(session.notePosition({x:1,y:1}),false);
 const start=session.displayRun().position,door=session.displayRun().world.objects.find(o=>o.id==='door:exchange');
 walk(session,door);assert.deepEqual(JSON.parse(save.raw).chapterThree706.position,start);assert.equal(session.contact(door).ok,true);
 assert.equal(session.displayRun().interiorId,'exchange');save=save.reload();session=open(save);assert.equal(session.displayRun().interiorId,'exchange');
 assert.ok(touch(session,'npc:inside:exchange').service662);exit(session);assert.equal(session.displayRun().interiorId,null);
 assert.ok(session.close().ok);assert.equal(session.flush().ok,false);session=open(save.reload());assert.equal(session.displayRun().interiorId,null);assert.deepEqual(save.state.otherChapter,{kept:true});
});
test('707: currency service quote detached, stale signature rejected, successful payment durable',()=>{
 let save=storage(),session=open(save);facility(session,'exchange');const request={direction:'buy',quantity:2};
 const quote=session.inspect((s,r,b)=>cityExchangeQuote662(s,r,b,request));assert.ok(quote.ok);
 session.inspect(s=>{s.player.gold=0;return true;});assert.equal(save.state.player.gold,50000000);
 const pay=()=>session.act((s,r,b)=>cityExchangeApply662(s,r,b,request,quote.signature));
 save.fail=true;assert.equal(pay().ok,false);assert.equal(save.state.player.gold,50000000);assert.equal(session.displayRun().exchangeUsed662,0);
 save.fail=false;assert.ok(pay().ok);assert.equal(save.state.player.gold,48000000);assert.equal(pay().ok,false);
 save=save.reload();session=open(save);assert.equal(save.state.player.crystals,20002);assert.equal(session.displayRun().exchangeUsed662,2);
});
test('707: fixture gift and contact rollback together, cannot claim twice after reload',()=>{
 let save=storage(),session=open(save);
 const r=session.displayRun(),building=r.world.buildings.find(x=>x.id==='bench:0');assert.ok(building);
 const o=cityFixtureTarget677(r,{x:building.x,y:building.y});assert.ok(o);
 walk(session,o);save.fail=true;const before=save.raw;assert.equal(session.contact(o).ok,false);assert.equal(save.raw,before);assert.equal(save.state.player.gold,50000000);
 save.fail=false;walk(session,o);const result=session.contact(o);assert.ok(result.ok,JSON.stringify(result));assert.equal(save.state.player.gold,50001000);
 save=save.reload();session=open(save);assert.ok(session.contact(o).ok);assert.equal(save.state.player.gold,50001000);
});
test('707: shop and bakery actions preserve balance, stock and bread after independent reload',()=>{
 let save=storage(),session=open(save);facility(session,'east_market');
 let q=session.inspect((s,r,b)=>citySupplyQuote664(s,r,b,{item:'potions',quantity:2}));assert.ok(q.ok);
 assert.ok(session.act((s,r,b)=>citySupplyApply664(s,r,b,q,q.signature)).ok);assert.equal(save.state.inventory.potions,5);
 exit(session);facility(session,'west_market');
 q=session.inspect((s,r,b)=>cityHospitalityQuote678(s,r,b,'west_market','buy'));assert.ok(q.ok);assert.ok(session.act((s,r,b)=>cityHospitalityApply678(s,r,b,'west_market','buy',q.signature)).ok);
 session=open(save.reload());assert.equal(session.displayRun().hospitality678.bread,1);assert.equal(session.displayRun().supplyUsed664.potions,2);
});
test('707: stale live session and reader lock cannot overwrite checkpoint',()=>{
 const save=storage(),a=open(save),b=open(save);touch(a,'door:inn');assert.equal(b.flush().ok,false);assert.equal(b.act(()=>({ok:true})).ok,false);
 save.coordination621.ok=false;assert.equal(a.flush().ok,false);assert.equal(a.act(()=>({ok:true})).ok,false);
});
test('707: game route is release-gated and normal canvas has transaction and disposal callbacks',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8'),field=readFileSync(new URL('../src/chapterThree/CityField649.js',import.meta.url),'utf8');
 assert.match(main,/if\(field&&chapterThreeNormalSession707\)return renderNormalChapterThree707\(\)/);
 assert.match(main,/normal:CHAPTER_THREE_PUBLIC_ENABLED706/);assert.match(main,/interact:o=>normal\.contact\(o\)/);
 assert.match(main,/onWalkEnd:\(\)=>flush\(\)/);assert.match(main,/removeEventListener\('pagehide',pagehide\)/);
 assert.match(field,/fight\.disabled=!preview/);
});
test('707: ordinary workshop commits affix and escalating price atomically, no charge on failed write',()=>{
 const state=source();state.equipment=[{id:'sword',slot:'weapon',affixes:[{id:'atkPct',value:5,quality:'normal',locked:false}]}];
 let save=storage(state),session=open(save);facility(session,'weapon');
 const request={slot:'weapon',itemId:'sword',action:'upgrade',affixId:'atkPct'};
 const q=session.inspect((s,r,b)=>cityWorkshopQuote661(s,r,b,request));assert.ok(q.ok,JSON.stringify(q));assert.equal(q.cost.crystals,10);
 const pay=()=>session.act((s,r,b)=>cityWorkshopApply661(s,r,b,request,q.signature));
 save.fail=true;assert.equal(pay().ok,false);assert.equal(save.state.equipment[0].affixes[0].value,5);assert.equal(save.state.player.crystals,20000);
 save.fail=false;assert.ok(pay().ok);save=save.reload();session=open(save);
 assert.equal(save.state.equipment[0].affixes[0].value,6);assert.equal(save.state.player.crystals,19990);
 const next=session.inspect((s,r,b)=>cityWorkshopQuote661(s,r,b,request));assert.equal(next.cost.crystals,13);
});

test('711: first-entry basis, readiness and actual inn payment agree on runtime bonuses',async()=>{
 const {calculatedStats,createMonster}=await import('../src/models/Monster.js');
 const {maxMp}=await import('../src/battle/SkillSystem.js');
 const {chapterReadiness703}=await import('../src/chapterThree/ChapterThreeProgress703.js');
 const s=source(),member=createMonster('slime',{level:100});s.monsters=[member];s.party=[member.id];
 const baseHp=calculatedStats(member).hp;
 const prepareParty=state=>{
  const m=state.monsters[0];
  Object.defineProperty(m,'_abyssSkillEffects',{value:{partyHpRate:.5},configurable:true});
  Object.defineProperty(m,'_equipmentSkills',{value:[{type:'attack',element:'fire',power:1}],configurable:true});
 };
 prepareParty(s);const boostedHp=calculatedStats(member).hp;
 assert.ok(boostedHp>baseHp);member.currentHp=Math.floor(boostedHp/2);member.currentMp=maxMp(member);
 const save=storage(s),args={enabled:true,statsFor:calculatedStats,mpFor:maxMp,prepareParty,skillsFor:m=>m._equipmentSkills};
 const n=openNormalChapterThree707(save,args).session;
 assert.equal(save.state.chapterThree706.basis[0].hp,boostedHp);
 assert.notEqual(save.state.monsters[0]._equipmentSkills,member._equipmentSkills);
 const readiness=n.inspect(state=>chapterReadiness703(state,args));
 assert.equal(readiness.hp,50);assert.equal(readiness.coverage.fire,1);
 facility(n,'inn');
 const q=n.inspect((s,r,b)=>cityHospitalityQuote678(s,r,b,'inn','rest'));
 assert.ok(q.ok);assert.equal(q.rows[0].hpMax,boostedHp);
 const paid=n.act((s,r,b)=>cityHospitalityApply678(s,r,b,'inn','rest',q.signature));
 assert.ok(paid.ok,JSON.stringify(paid));assert.equal(save.state.monsters[0].currentHp,boostedHp);
 assert.equal(save.state.player.gold,50000000-q.cost);assert.doesNotMatch(save.raw,/_equipmentSkills|_abyssSkillEffects/);
 assert.equal(save.reload().state.monsters[0].currentHp,boostedHp);
});
