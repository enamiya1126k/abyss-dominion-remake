import test from 'node:test';
import assert from 'node:assert/strict';
import {createCityRun649} from '../src/chapterThree/CityWorld649.js';
import {openCityJournal680} from '../src/chapterThree/CityField649.js';
import {restoreCityGuardian706} from '../src/chapterThree/CityGuardian681.js';
import {restoreRegionalTrials706} from '../src/chapterThree/RegionalTrials686.js';
import {GUARDIAN_IDS702,guardianAllySpecies702} from '../src/chapterThree/GuardianAllies702.js';
import {GUARDIAN_SUMMON_RATES702,guardianSummonStatus702,drawGuardianSummon702,exchangeGuardian702,
 exportGuardianSummon706,restoreGuardianSummon706} from '../src/chapterThree/GuardianSummon702.js';

function fixture(unlocked=1,crystals=1000){
 const state={chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},
  player:{crystals},inventory:{},monsters:[{id:'a',level:300}],party:['a'],equipment:[],magicCircles:{instances:[],unlocked:{}}};
 const boot={state:structuredClone(state),preview634:true,city649:true},run=createCityRun649();
 const win={attempts:1,cleared:true,last:'勝利'};
 if(unlocked)restoreCityGuardian706(run,win);
 restoreRegionalTrials706(run,Object.fromEntries(GUARDIAN_IDS702.slice(1,unlocked).map(id=>[id,{record:{...win,rewarded:false},support:null}])));
 const species=guardianAllySpecies702(boot);
 const deps={speciesFor:id=>species.find(v=>v.id===id),createMonster:speciesId=>({id:speciesId,speciesId}),
  createEquipment:(slot,opts)=>({id:'gear',slot,name:opts.base.name}),
  createMagicCircleInstance:(draft,circleId)=>{const item={instanceId:'circle',circleId};draft.magicCircles.instances.push(item);return item;}};
 const draw=(count,...rolls)=>drawGuardianSummon702(state,run,boot,count,{...deps,random:()=>rolls.shift()??0});
 return {state,run,boot,draw,info:()=>guardianSummonStatus702(state,run,boot),exchange:(id,kind)=>exchangeGuardian702(state,run,boot,id,kind,deps)};
}

test('713: every original probability boundary falls in the same reward band',()=>{
 assert.deepEqual(GUARDIAN_SUMMON_RATES702,{guardian:2,equipment:6,circle:2,fragment:10,training:80});
 for(const [x,kind] of [[0,'guardian'],[.02-Number.EPSILON,'guardian'],[.02,'equipment'],[.08-Number.EPSILON,'equipment'],[.08,'circle'],
  [.10-Number.EPSILON,'circle'],[.10,'fragment'],[.20-Number.EPSILON,'fragment'],[.20,'training'],[1-Number.EPSILON,'training']]){
  const f=fixture(1,100),result=f.draw(1,x);
  assert.equal(result.results[0].kind,kind,'roll '+x);
  assert.equal(f.info().crystals,0);
  assert.equal(f.info().tickets,1);
 }
});

test('713: unlocked pool divides the 2% uniformly, owned hits still convert to 20 fragments',()=>{
 for(let count=0;count<=5;count++){
  const f=fixture(count),info=f.info();
  assert.equal(info.unlockedCount,count);
  assert.equal(info.perGuardianRate,count?2/count:0);
  if(!count){assert.equal(f.draw(1,0).reason,'locked');continue;}
  for(let i=0;i<count;i++)assert.equal(f.draw(1,0,(i+.5)/count).results[0].id,GUARDIAN_IDS702[i]);
  assert.equal(f.draw(1,0,0).results[0].kind,'fragment');
  assert.equal(f.info().perGuardianRate,info.perGuardianRate);
  assert.equal(f.info().entries[0].fragments,20);
 }
});

test('713: ten normal rolls cost 1000 crystals, no guaranteed unit, exact exchange and save receipt',()=>{
 const f=fixture(2,999),before=structuredClone(f.state);
 assert.equal(f.draw(10).reason,'crystals');assert.deepEqual(f.state,before);
 f.state.player.crystals=1000;
 restoreGuardianSummon706(f.run,{draws:90,tickets:90,fragments:{nerevas:90}});
 assert.equal(f.exchange('elvard','ticket').reason,'short');
 assert.equal(f.exchange('nerevas','fragment').reason,'short');
 const result=f.draw(10,...Array(20).fill(.95));
 assert.deepEqual(result.results.map(x=>x.kind),Array(10).fill('training'));
 assert.equal(f.state.inventory.experienceItemsLarge,30);assert.equal(f.info().crystals,0);
 assert.ok(f.exchange('elvard','ticket').ok);
 assert.equal(f.exchange('elvard','ticket').reason,'locked');
 assert.deepEqual(exportGuardianSummon706(f.run),{draws:100,tickets:0,fragments:{nerevas:90}});
 f.state.player.crystals=100;
 assert.equal(f.draw(1,.1,.9).results[0].id,'nerevas');
 assert.ok(f.exchange('nerevas','fragment').ok);
 assert.deepEqual(exportGuardianSummon706(f.run),{draws:101,tickets:1,fragments:{nerevas:0}});
});

test('713: journal shows 3-of-5 rounded chance, balance and shortage before paying',()=>{
 const f=fixture(3,250),before=structuredClone(f.state);
 const node=()=>({dataset:{},style:{setProperty(){}},children:[],setAttribute(){},addEventListener(){},
  append(...children){this.children.push(...children);},replaceChildren(...children){this.children=children;}});
 const stage=Object.assign(node(),{closest:node,ownerDocument:{createElement:node,addEventListener(){}}});
 assert.ok(openCityJournal680({city649:true,running:true,canvas:{closest:()=>stage}},f.run,'summon',f));
 const flatten=n=>[n,...n.children.flatMap(flatten)],text=n=>flatten(n).map(x=>x.textContent).join(' ');
 assert.match(text(stage),/解禁 3\/5体.*1体あたり約0\.67%.*確定枠なし/s);
 const [one,ten]=flatten(stage).filter(n=>n.dataset.guardianSummon702);
 assert.equal(one.disabled,false);assert.match(text(one),/召喚後 150個/);
 assert.equal(ten.disabled,true);assert.match(text(ten),/不足 750個/);
 assert.deepEqual(f.state,before);
});
