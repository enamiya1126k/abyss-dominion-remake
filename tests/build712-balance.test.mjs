import test from 'node:test';
import assert from 'node:assert/strict';
import {loadNativeRuntime,rng} from '../tools/build631/native-harness.mjs';
import {fixture,simulate,startTrial} from '../tools/build655/balance712.mjs';
import {GUARDIAN_IDS702,guardianSpeciesId702} from '../src/chapterThree/GuardianAllies702.js';
import {defenseSupportFromIds706,regionalIncoming686} from '../src/chapterThree/RegionalTrials686.js';
import {createRoyalStage691} from '../src/chapterThree/RoyalCampaign691.js';
import {attributeDamageMultiplier} from '../src/data/attributes.js';

const rt=await loadNativeRuntime();
const party=v=>v.party.map(u=>[u.currentHp,u.currentMp]);

test('712: royal waves keep injury, knockouts and spent MP without re-granting earth HP',()=>{
 const f=fixture(rt,{gear:false}),{c,state}=f;
 for(const m of state.monsters)m.attribute='earth';
 const original=state.monsters[0].currentHp;
 startTrial(f,'royal');
 const first=c.battle,team=first.party;
 assert.ok(team[0].currentHp>original);
 team[0].currentHp-=5000;team[1].currentMp-=80;team[2].currentHp=0;
 const before=party(first),support=first.royalCampaignTicket691.defenseSupport690;
 const base={hp:23000,partyHp:92000,atk:5000,matk:5000,def:4000,mdef:4000,spd:1400,level:2000,mp:400};
 for(let stage=2;stage<=6;stage++){
  c.battle=null;
  c.startRoyalCampaignStage691({ticket:{stage,guardianId:stage===6?'royal_king':'royal_wave',defenseSupport690:support},opponent:createRoyalStage691(stage,base,support)});
  assert.deepEqual(party(c.battle),before);
  assert.equal(c.battle.log.some(line=>line.startsWith('敵軍の')),false);
 }
});

test('712: city basic attack uses the authored element; skills and ordinary species stay unchanged',async()=>{
 const f=fixture(rt),{c}=f;startTrial(f,'gradios');
 const enemy=c.battle.enemy;
 assert.equal(c.enemyHitElement712(enemy,null),'earth');
 assert.equal(c.enemyHitElement712(enemy,'lightning'),'lightning');
 assert.equal(c.enemyHitElement712({speciesId:'slime',element:'earth'},null),c.SPECIES.slime.element);
 assert.equal(c.enemyHitElement712({speciesId:'slime',frontierId637:'a',element:'light'},null),'light');
 // Observe the real damage path, including basic attacks after MP runs out.
 const seen=[],multiply=c.attributeDamageMultiplier;
 c.attributeDamageMultiplier=(a,d)=>{seen.push(a);return multiply(a,d);};
 const prior=Math.random;
 try{
  Math.random=rng(712);enemy.currentMp=0;
  await c.dealEnemyHit(enemy,c.battle.party[0]);
  assert.ok(seen.includes('earth'));
  assert.ok(!seen.includes('water'));
 }finally{Math.random=prior;}
});

test('712: Gradios lightning and fire both break one layer and net 1.20x after affinity',()=>{
 const strike=element=>{
  const e={cityGuardian681:'gradios',hp:100000,maxHp:100000};
  const b={specialBattleType:'practice450',cityGuardianTicket681:{guardianId:'gradios'},party:[{id:'a',currentHp:1}],enemies:[e],turn:1};
  const amount=1000*attributeDamageMultiplier(element,'earth');
  return regionalIncoming686(b,e,amount,{sourceId:'a',element,damageClass:'magic'});
 };
 assert.equal(strike('fire'),600);
 assert.equal(strike('lightning'),600);
 assert.equal(strike('thunder'),600);
 assert.equal(strike('neutral'),300);
});

test('712: all 32 guardian support sets weaken every wave and the king monotonically by inclusion',()=>{
 const base={hp:30000,partyHp:120000,atk:5000,matk:4700,def:4500,mdef:4200,spd:1400,level:2000,mp:500};
 const sets=Array.from({length:32},(_,mask)=>defenseSupportFromIds706(GUARDIAN_IDS702.filter((_,i)=>mask&(1<<i))));
 for(let stage=1;stage<=6;stage++){
  const waves=sets.map(aid=>createRoyalStage691(stage,base,aid).party.map(m=>m.duel.stats));
  for(let mask=0;mask<32;mask++)for(let bit=1;bit<=16;bit*=2)if(!(mask&bit)){
   for(const [i,one] of waves[mask].entries()){
    const more=waves[mask|bit][i];
    for(const stat of ['hp','atk','matk','def','mdef'])assert.ok(more[stat]<one[stat]);
    assert.equal(more.spd,one.spd);
   }
  }
 }
});

test('712: native automatic combat, same entry basis, no guardian summons, no forced victory',async()=>{
 for(const [id,team] of [['elvard','mixed'],['nerevas','storm'],['gradios','storm'],['velx','mixed'],['alzeon','dusk']]){
  const [result]=await simulate(rt,{id,team,grown:3800});
  assert.equal(result.result,'win',id);
  assert.ok(result.turn>1&&result.turn<=100);
 }
 for(const [team,grown,support,expected] of [['mixed',2000,0,'loss'],['mixed',3800,5,'win'],['heroes',3800,0,'win']]){
  const rounds=await simulate(rt,{id:'royal',team,grown,support});
  assert.equal(rounds.at(-1).result,expected);
  if(expected==='win')assert.equal(rounds.length,6);
 }
});

// Put an owned guardian in the first slot of a previously calibrated party.
// Supply just the command and target. Use actual skill costs and effects.
async function cast(id,key,{debuff,buff,injured=false}={}){
 const prior=Math.random;
 try{
  Math.random=rng(712);
  const f=fixture(rt,{gear:false}),{state,c,timers}=f;
  const u=c.createMonster(guardianSpeciesId702(id),{level:1000});
  u.id=state.party[0];state.monsters[0]=u;c.normalizeEquipmentState();
  const skills=c.learnedSkills(u),skill=skills.find(s=>s.key===key);
  assert.equal(skills.length,4);assert.ok(skill,key);
  startTrial(f,'royal',0);
  while(timers.length)await timers.shift()();
  const b=c.battle,e=b.enemies[0];
  b.queueIndex=b.turnQueue.findIndex(entry=>entry.id===u.id);b.targetEnemyId=e.id;
  assert.equal(c.actor(),u);
  if(injured){u.currentHp=1000;b.allyAilments[u.id]=[{id:'poison',turns:3}];b.allyEffects[u.id]=[{kind:'atkDown',value:.2,turns:2}];}
  if(debuff||buff)b.enemyEffects[e.id]=[{kind:debuff??buff,value:.20,turns:4}];
  const old=e.hp,mp=u.currentMp;
  Math.random=rng(123);
  await c.command('skill',skill.id);
  assert.ok(u.currentMp<mp);assert.ok(b.cooldowns[u.id][skill.id]>0);
  assert.ok(e.hp>0,'measure full damage without overkill');
  return {u,b,e,c,damage:old-e.hp};
 }finally{Math.random=prior;}
}
test('712: guardian tanks cleanse themselves or protect allies through taunt',async()=>{
 const {u,b}=await cast('elvard','renew',{injured:true});
 assert.ok(u.currentHp>1000);assert.equal(b.allyAilments[u.id].length,0);
 assert.ok(!b.allyEffects[u.id].some(e=>e.kind==='atkDown'));
 const g=await cast('gradios','guard');
 assert.equal(g.c.chooseEnemyTarget(g.e,'weak'),g.u);
 assert.ok(g.b.circleShields[g.u.id]>0);
 assert.ok(g.b.allyEffects[g.u.id].some(e=>e.kind==='taunt'));
});
test('712: Velx steals a numeric positive effect at half strength for up to three rounds',async()=>{
 const {u,e,b}=await cast('velx','seize',{buff:'atkUp'});
 assert.equal(b.enemyEffects[e.id].length,0);
 const buff=b.allyEffects[u.id].find(e=>e.kind==='atkUp');
 assert.equal(buff.value,.10);assert.equal(buff.turns,3);
});
test('712: Nerevas and Alzeon follow up on speed and defense debuffs respectively',async()=>{
 for(const [id,key,debuff,factor] of [['nerevas','storm','spdDown',1.3],['alzeon','final','defDown',1.25]]){
  const base=await cast(id,key),combo=await cast(id,key,{debuff});
  assert.ok(base.damage>0);
  assert.ok(combo.damage>=base.damage*factor-3,id+' '+base.damage+' '+combo.damage);
 }
});

test('712: breaking the steel armor suppresses the low-HP double strike for both rounds',()=>{
 const f=fixture(rt);startTrial(f,'gradios');
 const {c}=f,b=c.battle,e=b.enemy;
 e.hp=Math.floor(e.maxHp*.39);
 const choose=()=>c.regionalChooseAction686(b,e);
 assert.match(choose(),/overdrive$/);
 for(const m of b.party.slice(0,2))regionalIncoming686(b,e,100,{sourceId:m.id,element:'fire',damageClass:'magic'});
 assert.doesNotMatch(choose(),/overdrive$/);
 b.turn++;assert.doesNotMatch(choose(),/overdrive$/);
 b.turn++;assert.match(choose(),/overdrive$/);
});
