import test from 'node:test';
import assert from 'node:assert/strict';
import {openNormalChapterThree707} from '../src/chapterThree/ChapterThreeNormal707.js';
import {createCityRun649,cityRememberPosition649,cityInteract649,exportCapital706,restoreCapital706} from '../src/chapterThree/CityWorld649.js';
import {CITY_RUMORS678,openCityHospitality678,cityHospitalityQuote678,cityHospitalityApply678,cityHospitalityJournal678} from '../src/chapterThree/CityHospitality678.js';
import {createMonster,calculatedStats} from '../src/models/Monster.js';
import {maxMp} from '../src/battle/SkillSystem.js';

function state(){
 const m=createMonster('slime',{level:100});m.currentHp=m.currentMp=1;
 return {chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true},
  player:{inRun:false,gold:50000,crystals:0},monsters:[m],party:[m.id],inventory:{},equipment:[],magicCircles:{instances:[],unlocked:{}}};
}
function ordinary(source=state()){
 const save={state:source,writes:0,coordination621:{ok:true},save(){if(this.fail)return false;this.writes++;this.raw=JSON.stringify(this.state);return true;}};
 const result=openNormalChapterThree707(save,{enabled:true,statsFor:calculatedStats,mpFor:maxMp});assert.ok(result.ok);
 const normal=result.session;
 function touch(id){
  assert.ok(normal.act((s,r)=>({ok:cityRememberPosition649(r,r.world.objects.find(o=>o.id===id))})).ok);
  const v=normal.contact(normal.displayRun().world.objects.find(o=>o.id===id));assert.ok(v.ok,id);
 }
 function visit(id){
  const prior=normal.displayRun().interiorId;if(prior)touch('exit:'+prior);
  if(id){touch('door:'+id);touch('npc:inside:'+id);}
 }
 return {save,normal,visit,touch,menu:id=>panel(id,{state:save.state,run:normal.displayRun(),normal}),
  reload:()=>ordinary(JSON.parse(save.raw))};
}
function panel(facility,options){
 const node=()=>({children:[],dataset:{},style:{},attributes:{},listeners:{},textContent:'',inert:false,
  append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n);}},
  remove(){this.parent.children=this.parent.children.filter(n=>n!==this);},replaceChildren(){this.children=[];},
  setAttribute(k,v){this.attributes[k]=v;},removeAttribute(k){delete this.attributes[k];},addEventListener(t,fn){this.listeners[t]=fn;}});
 const stage=node(),screen=node(),g={running:true,city649:true,canvas:{closest:()=>stage}};screen.append(stage);
 stage.closest=()=>screen;stage.ownerDocument={createElement:node,addEventListener(){},removeEventListener(){}};
 const closed=[];
 assert.ok(openCityHospitality678(g,{...options,facility,onClose:v=>closed.push(v)}));
 const all=n=>[n,...n.children.flatMap(all)],find=(key,v='')=>all(stage).find(n=>n.dataset['cityHospitality'+key+'678']===v);
 return {closed,live:()=>Boolean(g.cityService662&&g.paused),close:()=>g.cityService662.close(),
  text:key=>all(find(key)).map(n=>n.textContent).join(' '),choose:id=>find('Action',id).listeners.click(),
  pay:()=>find('Confirm').listeners.click(),button:id=>find('Action',id)};
}
function gm(){
 const s=state(),boot={preview634:true,city649:true,state:structuredClone(s)},run=createCityRun649();
 function touch(id){const o=run.world.objects.find(o=>o.id===id);assert.ok(cityRememberPosition649(run,o));assert.ok(cityInteract649(run,o).ok);}
 function visit(id){if(run.interiorId)touch('exit:'+run.interiorId);if(id){touch('door:'+id);touch('npc:inside:'+id);}}
 return {s,boot,run,visit,touch,menu:id=>panel(id,{state:s,boot,run})};
}
const empty=()=>({bread:0,bought:10,eaten:10,rests:0,rumors:[],meal:'unseen',prologue:'unseen'});

for(const mode of ['normal','GM'])test('714: '+mode+' tavern keeps its text, refreshes every rumor and can finish the prologue',()=>{
 const f=mode==='normal'?ordinary():gm();
 f.visit('north_avenue');let ui=f.menu('north_avenue');
 ui.choose('story-start');assert.ok(ui.live());assert.match(ui.text('Summary'),/五つの街道/);assert.ok(ui.button('story-finish'));ui.close();
 f.visit('tavern');ui=f.menu('tavern');
 if(f.save){
  const prior=f.save.raw;f.save.fail=true;ui.choose('rumor:harbor');
  assert.equal(f.save.raw,prior);assert.ok(ui.live());assert.match(ui.text('Status'),/保存できません/);
  assert.match(ui.text('Journal'),/街道情報 0\/5/);assert.doesNotMatch(ui.button('rumor:harbor').textContent,/記録済/);f.save.fail=false;
 }
 for(const [index,rumor] of CITY_RUMORS678.entries()){
  const id='rumor:'+rumor.id;ui.choose(id);
  assert.ok(ui.live());assert.ok(ui.text('Summary').includes(rumor.text));assert.match(ui.button(id).textContent,/記録済/);
  assert.ok(ui.text('Journal').includes('街道情報 '+(index+1)+'/5'));
 }
 const writes=f.save?.writes;ui.choose('rumor:mine');assert.match(ui.text('Summary'),/記録済み/);assert.equal(f.save?.writes,writes);
 assert.equal(ui.closed.length,0);ui.close();assert.equal(ui.closed.length,1);
 f.visit('north_avenue');ui=f.menu('north_avenue');ui.choose('story-finish');
 assert.ok(ui.live());assert.match(ui.text('Summary'),/その先の街/);assert.doesNotMatch(ui.text('Summary'),/開発中/);ui.close();
 if(f.save)assert.equal(f.reload().normal.displayRun().hospitality678.prologue,'complete');
 else{assert.equal(f.run.hospitality678.prologue,'complete');assert.equal(f.boot.state.player.gold,50000);}
});
test('714: a sold-out save can order one non-healing delivery loaf, resume and report exactly once',()=>{
 let f=ordinary();
 assert.ok(f.normal.act((s,r)=>{r.hospitality678=empty();return {ok:true};}).ok);
 f=f.reload();f.visit('tavern');let ui=f.menu('tavern');ui.choose('meal-start');assert.ok(ui.live());ui.close();
 f.visit('west_market');ui=f.menu('west_market');assert.match(ui.text('Summary'),/配達用/);
 const prior=f.save.raw;f.save.fail=true;ui.pay();assert.equal(f.save.raw,prior);assert.ok(ui.live());f.save.fail=false;ui.pay();
 assert.equal(ui.live(),false);assert.equal(f.save.state.player.gold,48000);
 f=f.reload();assert.equal(f.normal.displayRun().hospitality678.bought,11);
 assert.doesNotMatch(cityHospitalityJournal678(f.normal.displayRun()),/11\/10/);
 for(const room of ['west_market','inn']){
  if(room==='inn')f.visit(room);
  const check=id=>f.normal.inspect((s,r,b)=>cityHospitalityQuote678(s,r,b,room,id));
  assert.equal(check('eat').reason,'delivery');if(room==='west_market')assert.equal(check('buy').reason,'stock');
 }
 f.visit(null);f.touch('resident659:rosa');f.touch('resident659:rosa');f=f.reload();
 assert.equal(f.normal.displayRun().hospitality678.meal,'delivered');assert.equal(f.normal.displayRun().hospitality678.bread,0);
 f.visit('tavern');ui=f.menu('tavern');ui.choose('meal-report');
 assert.match(ui.text('Journal'),/51,000G/);assert.ok(ui.live());assert.match(ui.text('Status'),/依頼完了/);
 ui.choose('meal-start');ui.close();f=f.reload();assert.equal(f.save.state.player.gold,51000);assert.equal(f.normal.displayRun().hospitality678.meal,'complete');
});
test('714: the special order is quest-bound and guarded by price, balance and signature in GM',()=>{
 const {s,run,boot,visit}=gm();visit('west_market');run.hospitality678=empty();
 const quote=()=>cityHospitalityQuote678(s,run,boot,'west_market','buy');
 const pay=q=>cityHospitalityApply678(s,run,boot,'west_market','buy',q.signature);
 assert.equal(quote().reason,'stock');run.hospitality678.meal='accepted';s.player.gold=1999;
 assert.equal(pay(quote()).reason,'funds');s.player.gold=3000;const stale=quote();s.player.gold=2000;
 assert.equal(pay(stale).reason,'stale');assert.ok(pay(quote()).ok);assert.equal(s.player.gold,0);assert.equal(quote().reason,'stock');
 assert.equal(cityHospitalityQuote678(s,run,boot,'west_market','eat').reason,'delivery');assert.equal(boot.state.player.gold,50000);
});
test('714: capital restore rejects impossible stock and delivery combinations',()=>{
 const data=exportCapital706(createCityRun649());
 const restore=delta=>restoreCapital706(createCityRun649(),{...data,hospitality:{...empty(),bought:11,bread:1,meal:'accepted',...delta}});
 for(const bad of [{meal:'unseen'},{meal:'complete'},{meal:'delivered'},{bread:0,eaten:11},{bread:2,eaten:9},{bought:12,bread:2},{bread:1.5},{eaten:-1},{bought:'11'}])assert.throws(()=>restore(bad));
 assert.ok(restore({}));assert.ok(restore({meal:'delivered',bread:0}));assert.ok(restore({meal:'complete',bread:0}));
});
