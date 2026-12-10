import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {CITY_DISTRICTS648,CITY_ROUTES648,CITY_INTERIORS648,createCitySession648} from '../src/chapterThree/CitySession648.js';
import {chapterThreeGateMarkup632} from '../src/chapterThree/ChapterThreeGate632.js';
import {bindChapterThreeGm633} from '../src/chapterThree/ChapterThreeGm633.js';
import {openCityPreview648} from '../src/chapterThree/CityPreview648.js';
const reverse={north:'south',south:'north',east:'west',west:'east'};
const fresh=()=>({chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},player:{gold:100,crystals:30,inRun:false},inventory:{abyssKeys:4},equipment:[{id:'item'}],party:['a'],monsters:[{id:'a'}]});
test('city data matches approved blueprint; all 25 districts, 14 interiors and 5 guardian roads reachable',()=>{
 const world=JSON.parse(fs.readFileSync(new URL('../docs/chapter3-city-redesign/world-draft.json',import.meta.url),'utf8'));
 assert.deepEqual(CITY_DISTRICTS648,world.centralCity.districts);assert.deepEqual(CITY_ROUTES648,world.routes);assert.equal(world.equipmentPolicy.maxAffixes,4);
 const s=createCitySession648(),seen=new Set(),gates=new Set();
 function walk(id){
  seen.add(id);const v=s.snapshot();
  if(v.entrance){assert.ok(s.act('enter',v.entrance).ok);assert.equal(s.act('move','north').ok,false);assert.ok(s.act('talk').ok);for(const ob of s.snapshot().objects)assert.ok(s.act('inspect',ob.id).ok);assert.ok(s.act('exit').ok)}
  assert.ok(s.act('talk').ok);
  if(v.gate){assert.ok(s.act('gate',v.gate.id).ok);gates.add(v.gate.id)}
  for(const [dir,next] of Object.entries(v.neighbors)){if(seen.has(next))continue;assert.ok(s.act('move',dir).ok);walk(next);assert.ok(s.act('move',reverse[dir]).ok)}
 }
 walk('plaza');assert.equal(seen.size,25);assert.equal(s.snapshot().entered.length,14);assert.equal(Object.keys(CITY_INTERIORS648).length,14);assert.equal(gates.size,5);
});
test('invalid and remote actions are rejected; each run is isolated and snapshots cannot mutate private progress',()=>{
 const s=createCitySession648(),other=createCitySession648();
 for(const [type,value] of [['enter','教会'],['gate','forest_road'],['inspect','root'],['move','__proto__'],['exit']])assert.equal(s.act(type,value).ok,false);
 assert.equal(s.act('move','north').ok,true);const snapshot=s.snapshot();snapshot.visited.length=0;assert.equal(s.snapshot().visited.length,2);assert.equal(other.snapshot().visited.length,1);
 assert.ok(s.act('close').ok);assert.equal(s.act('move','south').ok,false);
});
test('lost necklace supports both discovery orders without duplicate rewards; lore clue is persistent within the run',()=>{
 for(const accept of [false,true]){
  const q=createCitySession648(),follow=ds=>ds.forEach(d=>assert.ok(q.act('move',d).ok));
  if(accept){follow(['west','west','south']);assert.equal(q.act('talk').view.quest,'accepted');follow(['north','north','north'])}else follow(['north','north','west','west']);
  assert.equal(q.act('inspect','root').view.quest,'found');assert.ok(q.act('inspect','stone').view.clues.includes('park:stone'));
  follow(['south','south','south']);assert.equal(q.act('talk').view.quest,'complete');assert.equal(q.act('talk').view.quest,'complete');follow(['north','north','north']);assert.equal(q.act('inspect','root').view.quest,'complete');
 }
});
test('Chapter II gate remains read-only and closed until ending; no unauthorized city dialog',()=>{
 const s=fresh();s.primordial422.endingRead=false;const before=structuredClone(s);assert.equal(chapterThreeGateMarkup632(s),'');assert.deepEqual(s,before);s.primordial422.endingRead=true;assert.match(chapterThreeGateMarkup632(s),/data-ch3-city-submit/);assert.match(chapterThreeGateMarkup632(s),/data-ch3-gm-submit/);assert.equal(openCityPreview648({isEligible:()=>false,doc:null}).ok,false);
});
test('both GM choices require authorization, reject stale responses and retain source save',async()=>{
 for(const kind of ['success','denied','closed','locked'])for(const city of [false,true]){
  const s=fresh(),before=JSON.stringify(s);let resolve,submit,old=0,urban=0;
  const input={value:'fixture_code'},legacy={disabled:false},cityButton={disabled:false},status={textContent:''};
  const form={isConnected:true,querySelector:sel=>({'[data-ch3-gm-code]':input,'[data-ch3-gm-submit]':legacy,'[data-ch3-city-submit]':cityButton,'[data-ch3-gm-status]':status})[sel],addEventListener:(type,fn)=>{submit=fn}};
  const modal={isConnected:true,querySelector:()=>form};
  bindChapterThreeGm633(modal,{getState:()=>s,canLaunch:()=>true,serverUrl:'unused',authorize:()=>new Promise(r=>{resolve=r}),launch:async()=>{old++;return {ok:true}},launchCity:async eligible=>{assert.ok(eligible());urban++;return {ok:true}}});
  const p=submit({preventDefault(){},submitter:city?cityButton:legacy});
  assert.equal(input.value,'');assert.ok(legacy.disabled&&cityButton.disabled);await submit({preventDefault(){},submitter:cityButton});
  if(kind==='closed'){form.isConnected=false;modal.isConnected=false}if(kind==='locked')s.primordial422.endingRead=false;
  resolve(kind==='denied'?{ok:false,message:'denied'}:{ok:true,scenario:'mirror-battle'});await p;
  assert.equal(old,kind==='success'&&!city?1:0);assert.equal(urban,kind==='success'&&city?1:0);
  if(kind!=='closed')assert.ok(!legacy.disabled&&!cityButton.disabled);if(kind!=='locked')assert.equal(JSON.stringify(s),before);
 }
});
