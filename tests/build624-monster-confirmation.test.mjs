import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';

const source=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const baseline=JSON.parse(fs.readFileSync(new URL('./fixtures/build624-consumption623.json',import.meta.url),'utf8'));
const clone=value=>JSON.parse(JSON.stringify(value));
const escaped=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function functionSource(name){
 const start=source.search(new RegExp('^function '+name+'\\(','m'));
 assert.notEqual(start,-1,name+' exists');
 const prefix='function '+name+'(',rest=source.slice(start+prefix.length),next=rest.search(/^(?:function |const |let )/m);
 return source.slice(start,next<0?undefined:start+prefix.length+next).trimEnd();
}

const monster=(id,extra={})=>({id,speciesId:'wolf',nickname:id,level:13,plus:0,affection:23,bond:23,exp:17,totalExp:1200,currentHp:80,currentMp:13,equipment:{right:null,left:null},...extra});
function initialState(){
 return {
  player:{gold:72840,crystals:71},party:['target','other'],
  monsters:[
   monster('target',{nickname:'育てる狼',level:327,plus:7,affection:88,bond:88,currentHp:9999,currentMp:9999}),
   monster('first',{nickname:'先に所持した狼',level:71,plus:4,affection:890,bond:890,equipment:{right:'weapon-first',left:null}}),
   monster('favorite',{favorite:true,nickname:'お気に入りの狼'}),
   monster('second',{nickname:'次に所持した狼',level:13,plus:2,affection:1200,bond:1200,equipment:{right:null,left:'shield-second'}}),
   monster('locked',{locked:true,nickname:'ロック中の狼'}),
   monster('spare',{nickname:'残す低レベルの狼',level:1}),
   monster('fourth',{nickname:'追加素材の狼',level:17,plus:1}),
   monster('avatar',{avatar:true,nickname:'アバター'}),
   monster('other',{speciesId:'cat',nickname:'別種族の仲間',level:199}),
  ],
  equipment:[{id:'weapon-first',equippedBy:'first',level:41},{id:'shield-second',equippedBy:'second',level:32},{id:'kept-weapon',equippedBy:'other',level:50}],
  inventory:{captureCrystals:27},codex:{captures:{wolf:8,cat:1}},activeBattle:null,
  settings:{sound:true},flags:{existing:true},onlineParty:{pendingResults:['preserve-result']},
 };
}

// A small event/DOM surface executes the production handlers. The save, modal
// contents, selections, and commit order are observable; no live save is used.
function environment({old=false,kind='combine',...options}={}){
 const state=initialState();options.setup?.(state);
 const messages=[],modals=[],events=[],frames=[],focusCalls=[];
 let disk=JSON.stringify(state),saveAttempts=0,writes=0,renders=0,refreshes=0;
 class Node {
  constructor(parent=null){this.parent=parent;this.connected=true;this.disabled=false;this.hidden=false;this.dataset={};this.style={};this.attributes={};this.listeners=new Map();this.nodes=new Map();this.html='';this.textContent='';this.scrollTop=187;this.scrollLeft=0;this.classes=new Set();this.classList={add:(...v)=>v.forEach(x=>this.classes.add(x)),remove:(...v)=>v.forEach(x=>this.classes.delete(x)),contains:v=>this.classes.has(v)};}
  get isConnected(){return this.connected&&(!this.parent||this.parent.isConnected);}
  get innerHTML(){return this.html;}
  set innerHTML(value){this.html=String(value);if(this.isWorkshopBody){this.parent.nodes.delete('[data-workshop-combine]');this.parent.nodes.delete('[data-workshop-release]');}}
  querySelector(selector){
   if(selector==='button'||selector==='[data-modal-primary]')selector='[data-modal-primary]';
   if(!this.nodes.has(selector))this.nodes.set(selector,new Node(this));
   return this.nodes.get(selector);
  }
  querySelectorAll(){return [];}
  setAttribute(name,value){this.attributes[name]=String(value);}
  getAttribute(name){return this.attributes[name]??null;}
  removeAttribute(name){delete this.attributes[name];}
  addEventListener(type,fn){if(!this.listeners.has(type))this.listeners.set(type,[]);this.listeners.get(type).push(fn);}
  removeEventListener(type,fn){this.listeners.set(type,(this.listeners.get(type)??[]).filter(x=>x!==fn));}
  click(){if(this.disabled||!this.isConnected)return;const event={target:this,currentTarget:this,preventDefault(){},stopPropagation(){}};this.onclick?.(event);for(const fn of this.listeners.get('click')??[])fn(event);}
  insertAdjacentHTML(position,value){this.html+=String(value);if(this.parent)this.parent.html+=String(value);}
  remove(){this.connected=false;}
  focus(settings){focusCalls.push({node:this,settings});document.activeElement=this;}
  scrollIntoView(){throw new Error('Confirmation must not scroll the parent screen');}
 }
 const detailNodes=new Map(),collections=new Map();
 const document={activeElement:null,createElement:()=>new Node(),
  getElementById(id){if(!detailNodes.has(id))detailNodes.set(id,new Node());return detailNodes.get(id);},
  querySelector(selector){return selector==='.monster-consumption-modal624'?modals.find(m=>m.isConnected&&m.classList.contains('monster-consumption-modal624'))??null:null;},
  querySelectorAll(selector){return selector==='.game-modal'?modals.filter(m=>m.isConnected):collections.get(selector)??[];},
 };
 const parent=new Node();parent.classList.add('monster-workshop-modal');parent.querySelector('.game-modal-body').isWorkshopBody=true;modals.push(parent);
 const save={state,readOnlyReason621:options.readonly?{code:'SAVE_WRITER_LOST',readonly:true}:null,
  save(){
   saveAttempts++;events.push('save-attempt');
   // Exercise rollback after SaveService-style normalization as well as after
   // the consumption itself, including unrelated state preservation.
   this.state.flags.normalizedDuringSave=true;
   if(options.saveFailure==='conflict'){this.readOnlyReason621={code:'SAVE_CONFLICT',readonly:true};context.saveProtectionPaused621=true;disk=JSON.stringify({...initialState(),player:{gold:999999,crystals:500}});return false;}
   if(options.saveFailure==='throw')throw new Error('injected storage failure');
   if(options.saveFailure==='false')return false;
   disk=JSON.stringify(this.state);writes++;events.push('saved');return true;
  }
 };
 const context=vm.createContext({save,saveProtectionPaused621:Boolean(options.paused),game:null,battle:null,screen:'monsters',JSON,Math,Set,Map,Object,Number,String,
  monsterWorkshop:{speciesId:'wolf',targetId:'target',tab:kind==='release'?'release':'combine',selected:new Set(options.selected??['second','first'])},
  document,window:{scrollY:221,scrollTo(){throw new Error('Parent screen must not be scrolled');}},
  showToast(message){messages.push(message);events.push('toast:'+message);},alert:message=>messages.push(message),confirm:()=>true,
  requestAnimationFrame:fn=>{frames.push(fn);return frames.length;},cancelAnimationFrame(){},
  displayName:m=>m.nickname??m.id,isLionelAvatar:m=>Boolean(m.avatar),escapeGuide436:escaped,
  SPECIES:{wolf:{name:'月狼',rarity:'LR',emoji:'狼'},cat:{name:'猫',rarity:'R',emoji:'猫'}},
  ENDGAME_BOSSES:{},monsterVisual:()=>'<span>visual</span>',limitBreakGrowth:()=>({hp:13,atk:5,def:3,spd:1}),
  calculatedStats:m=>({hp:2000+m.level*10+(m.plus??0)*20}),maxMp:m=>200+m.level,
  MONSTER_RELEASE_REWARDS:{N:{gold:60,crystals:1},R:{gold:140,crystals:1},SR:{gold:360,crystals:1},SSR:{gold:900,crystals:1},UR:{gold:2400,crystals:1},LR:{gold:6500,crystals:1},'神話':{gold:18000,crystals:1},'深淵':{gold:50000,crystals:1},'十神':{gold:150000,crystals:1}},
  monsterWorkshopBody:()=>'',render(){renders++;},openPartyMonsterDetail(){},
  Modal(title,body,button){return {title,body,button};},
  app:{insertAdjacentHTML(position,payload){const modal=new Node();modal.payload=payload;modal.html=payload.body;modal.querySelector('.game-modal-body').innerHTML=payload.body;modal.querySelector('h2').textContent=payload.title;modal.querySelector('[data-modal-primary]').textContent=payload.button;modals.push(modal);events.push('modal:'+payload.title);}},
  topModal:()=>modals.filter(m=>m.isConnected).at(-1),topModalButton:()=>modals.filter(m=>m.isConnected).at(-1)?.querySelector('[data-modal-primary]'),closeTopModal:()=>modals.filter(m=>m.isConnected).at(-1)?.remove(),
 });
 const common=['workshopRarity','monsterIdentityKey','workshopProtected','workshopReleaseReward','limitBreakCandidates'];
 const helpers=old?[]:[...source.matchAll(/^function (\w*624)\(/gm)].map(match=>match[1]);
 const names=[...common,'performLimitBreak','refreshMonsterWorkshop'];
 vm.runInContext((old?'':functionSource('chapterTwoCommit')+'\n'+helpers.map(functionSource).join('\n'))+'\n'+names.map(name=>old?baseline.functions[name]:functionSource(name)).join('\n'),context);
 const originalRefresh=context.refreshMonsterWorkshop;
 context.refreshMonsterWorkshop=modal=>{refreshes++;return originalRefresh(modal);};
 const env={context,save,options,messages,modals,parent,events,frames,focusCalls,document,collections,
  get disk(){return disk;},get saveAttempts(){return saveAttempts;},get writes(){return writes;},get renders(){return renders;},get refreshes(){return refreshes;},
  open(which=kind){
   if(which==='limit')context.performLimitBreak('target',{returnToDetail:true});
   else{context.refreshMonsterWorkshop(parent);parent.querySelector(which==='combine'?'[data-workshop-combine]':'[data-workshop-release]').click();}
   return modals.filter(m=>m.isConnected&&m!==parent).at(-1)??null;
  },
  confirm(modal){modal.querySelector('[data-modal-primary]').click();},
  selected(){return [...context.monsterWorkshop.selected];},
 };
 return env;
}

const kinds=['limit','combine','release'];
const successCases=[...kinds.map(kind=>({kind})),{kind:'combine',selected:['fourth','second','spare','first']},
 {kind:'combine',selected:['favorite','locked','avatar','other','first','second']},
 {kind:'release',selected:['favorite','locked','avatar','other','first','second']},
 {kind:'limit',setup:s=>{for(const m of s.monsters)if(['target','first','second'].includes(m.id))m.endgameBossId='abyss-gluttony';}},
 {kind:'release',setup:s=>{s.monsters.find(m=>m.id==='first').summonTier='十神';s.monsters.find(m=>m.id==='second').summonTier='神話';}}];

test('candidate selection, release rewards, bulk synthesis and other release paths remain unchanged',()=>{
 for(const [name,hash]of Object.entries(baseline.unchangedFunctions))assert.equal(createHash('sha256').update(functionSource(name)).digest('hex'),hash,name);
});

test('limit break reviews the actual first two eligible inventory entries and the retained target',()=>{
 const env=environment({kind:'limit'}),before=clone(env.save.state),modal=env.open();
 assert.ok(modal);assert.equal(env.saveAttempts,0);assert.deepEqual(clone(env.save.state),before);
 assert.ok(modal.payload.body.includes('育てる狼'));assert.ok(modal.payload.body.includes('先に所持した狼'));assert.ok(modal.payload.body.includes('次に所持した狼'));
 assert.ok(!modal.payload.body.includes('残す低レベルの狼'));
 assert.ok(modal.payload.body.indexOf('先に所持した狼')<modal.payload.body.indexOf('次に所持した狼'),'inventory order, not selected-set or level order');
 for(const value of ['Lv.327','Lv.71','Lv.13'])assert.ok(modal.payload.body.includes(value),value);
 for(const value of ['7','4','2'])assert.match(modal.payload.body,new RegExp('[＋+]\\s*'+value));
});

for(const kind of kinds)test(kind+' opening and cancellation preserve every save field, selection and scroll position',()=>{
 for(const cancel of ['button','dismiss','detached']){
  const env=environment({kind}),before=clone(env.save.state),disk=env.disk,selection=env.selected(),modal=env.open(),primary=modal.querySelector('[data-modal-primary]');
  assert.equal(env.saveAttempts,0);assert.deepEqual(clone(env.save.state),before);
  if(cancel==='button')modal.querySelector('[data-consumption-cancel624]').click();else if(cancel==='dismiss')modal._onDismiss();else modal.remove();
  primary.onclick();
  assert.deepEqual(clone(env.save.state),before);assert.equal(env.disk,disk);assert.equal(env.saveAttempts,0);assert.deepEqual(env.selected(),selection);
  assert.equal(env.parent.isConnected,true);assert.equal(env.parent.querySelector('.game-modal-body').scrollTop,187);assert.equal(env.context.window.scrollY,221);
 }
});

test('confirmed results exactly match Build623 consumption, growth, affection, equipment and rewards',()=>{
 for(const scenario of successCases){
  const old=environment({old:true,...scenario}),now=environment(scenario);old.open();const modal=now.open();now.confirm(modal);
  assert.deepEqual(clone(now.save.state),clone(old.save.state),JSON.stringify(scenario));assert.equal(now.disk,old.disk);
  assert.equal(now.saveAttempts,1);assert.equal(now.writes,1);assert.equal(modal.isConnected,false);
  if(scenario.kind!=='limit')assert.deepEqual(now.selected(),[]);
  const saveIndex=now.events.indexOf('saved'),successIndex=now.events.findIndex(event=>/toast:合成成功|toast:\d+体を逃し|modal:✨ 限界突破/.test(event));
  assert.ok(saveIndex>=0&&successIndex>saveIndex,'durable save precedes success UI');
 }
});

for(const kind of kinds)test(kind+' repeated confirm and duplicate opening cannot consume twice',()=>{
 const env=environment({kind}),modal=env.open(),primary=modal.querySelector('[data-modal-primary]');
 env.open();assert.equal(env.modals.filter(m=>m.isConnected&&m.classList.contains('monster-consumption-modal624')).length,1);
 const click=primary.onclick;click();const after=clone(env.save.state);click();click();
 assert.deepEqual(clone(env.save.state),after);assert.equal(env.saveAttempts,1);assert.equal(env.writes,1);
});

for(const failure of ['false','throw'])test('all three operations roll back a '+failure+' save while preserving active monster references for retry',()=>{
 for(const kind of kinds){
  const env=environment({kind,saveFailure:failure}),before=clone(env.save.state),disk=env.disk,selection=env.selected(),oldTarget=env.save.state.monsters[0];
  const derived={value:{hpMultiplier:1.05},writable:true,enumerable:false,configurable:true};
  Object.defineProperty(oldTarget,'_abyssSkillEffects',derived);
  let modal=env.open();env.confirm(modal);
  assert.deepEqual(clone(env.save.state),before);assert.equal(env.disk,disk);assert.equal(env.saveAttempts,1);assert.equal(env.writes,0);
  assert.equal(env.save.state.monsters[0],oldTarget,'rollback restores the original object retained by the open detail screen');
  assert.deepEqual(Object.getOwnPropertyDescriptor(env.save.state.monsters[0],'_abyssSkillEffects'),derived,'non-enumerable derived state is preserved');
  assert.deepEqual(env.selected(),selection);assert.ok(!env.messages.some(m=>/合成成功|体を逃し/.test(m)));
  env.options.saveFailure=null;if(!modal.isConnected)modal=env.open();env.confirm(modal);
  assert.equal(env.writes,1);assert.equal(env.saveAttempts,2);assert.deepEqual(JSON.parse(env.disk),clone(env.save.state));
  assert.equal(env.save.state.monsters.some(m=>m.id==='first'||m.id==='second'),false);
 }
});

test('after a failed consumption and cancellation, already-bound detail controls still update and save the active monster',()=>{
 for(const kind of kinds)for(const failure of ['false','throw']){
  const env=environment({kind,saveFailure:failure}),target=env.save.state.monsters.find(m=>m.id==='target');
  const color=env.document.createElement('button');color.dataset.colorId='moon-blue';env.collections.set('[data-color-id]',[color]);
  vm.runInContext(functionSource('bindDetail'),env.context);
  env.context.bindDetail(target);
  const favorite=env.document.getElementById('toggleFavorite'),nickname=env.document.getElementById('saveNickname');
  env.document.getElementById('nicknameInput').value='再開した狼';
  const before=clone(env.save.state),modal=env.open();env.confirm(modal);modal._onDismiss();
  assert.deepEqual(clone(env.save.state),before,kind+' '+failure+' leaves no consumed state');
  assert.equal(env.save.state.monsters.find(m=>m.id==='target'),target,'existing closures retain the live object');
  assert.equal(env.renders,0,'failure/cancellation does not rebuild or scroll the original detail screen');
  env.options.saveFailure=null;
  const assertSaved=(field,value)=>{
   assert.equal(env.save.state.monsters.find(m=>m.id==='target')[field],value);
   assert.equal(JSON.parse(env.disk).monsters.find(m=>m.id==='target')[field],value);
  };
  favorite.click();assertSaved('favorite',true);
  nickname.click();assertSaved('nickname','再開した狼');
  color.click();assertSaved('colorId','moon-blue');
  assert.equal(env.writes,3);assert.equal(env.saveAttempts,4);
  assert.ok(env.save.state.monsters.some(m=>m.id==='first'));assert.ok(env.save.state.monsters.some(m=>m.id==='second'));
 }
});

test('writer conflicts preserve the newer stored save and reject consumption success',()=>{
 for(const kind of kinds){
  const env=environment({kind,saveFailure:'conflict'}),before=clone(env.save.state),modal=env.open();env.confirm(modal);
  assert.deepEqual(clone(env.save.state),before);assert.equal(JSON.parse(env.disk).player.gold,999999);assert.equal(env.writes,0);
  assert.equal(env.save.readOnlyReason621.code,'SAVE_CONFLICT');assert.ok(!env.messages.some(m=>/合成成功|体を逃し/.test(m)));
  env.confirm(modal);assert.equal(env.saveAttempts,1);
 }
});

test('read-only and paused sessions are rejected both before opening and at confirmation',()=>{
 for(const kind of kinds)for(const field of ['readonly','paused']){
  const blocked=environment({kind,[field]:true}),before=clone(blocked.save.state);blocked.open();
  assert.equal(blocked.saveAttempts,0);assert.deepEqual(clone(blocked.save.state),before);
  const env=environment({kind}),modal=env.open(),original=clone(env.save.state);
  if(field==='readonly')env.save.readOnlyReason621={code:'SAVE_WRITER_LOST'};else env.context.saveProtectionPaused621=true;
  env.confirm(modal);assert.equal(env.saveAttempts,0);assert.deepEqual(clone(env.save.state),original);
 }
});

const materialChanges={
 missing:(env,m)=>{env.save.state.monsters=env.save.state.monsters.filter(x=>x.id!==m.id);},
 favorite:(_env,m)=>{m.favorite=true;},locked:(_env,m)=>{m.locked=true;},party:(env,m)=>{env.save.state.party.push(m.id);},
 avatar:(_env,m)=>{m.avatar=true;},identity:(_env,m)=>{m.endgameBossId='different-boss';},level:(_env,m)=>{m.level++;},
 plus:(_env,m)=>{m.plus++;},name:(_env,m)=>{m.nickname='変更された名前';},
 gear:(env,m)=>{env.save.state.equipment.find(x=>x.id===m.equipment.right).level++;},
};
for(const [change,mutate]of Object.entries(materialChanges))test('a reviewed material becoming '+change+' invalidates every consumption path',()=>{
 for(const kind of kinds){
  const env=environment({kind}),modal=env.open();mutate(env,env.save.state.monsters.find(m=>m.id==='first'));
  const afterExternalChange=clone(env.save.state),disk=env.disk;env.confirm(modal);
  assert.equal(env.saveAttempts,0);assert.deepEqual(clone(env.save.state),afterExternalChange);assert.equal(env.disk,disk);
 }
});

test('edited or removed retained targets cannot be consumed through a stale review',()=>{
 for(const kind of ['limit','combine'])for(const field of ['level','plus','nickname','missing']){
  const env=environment({kind}),modal=env.open(),target=env.save.state.monsters[0];
  if(field==='missing')env.save.state.monsters.shift();else target[field]=field==='nickname'?'新しい名前':target[field]+1;
  const before=clone(env.save.state);env.confirm(modal);assert.equal(env.saveAttempts,0);assert.deepEqual(clone(env.save.state),before);
 }
});

test('workshop tab, identity, selected set and disconnected parent are validated again',()=>{
 const mutations=[env=>{env.context.monsterWorkshop.tab='changed';},env=>{env.context.monsterWorkshop.speciesId='cat';},env=>{env.context.monsterWorkshop.selected.delete('first');env.context.monsterWorkshop.selected.add('spare');},env=>env.parent.remove()];
 for(const kind of ['combine','release'])for(const mutate of mutations){
  const env=environment({kind}),modal=env.open();mutate(env);const before=clone(env.save.state);env.confirm(modal);
  assert.deepEqual(clone(env.save.state),before);assert.equal(env.saveAttempts,0);
 }
});

test('changing the workshop main target invalidates a combine review',()=>{
 const env=environment({kind:'combine'}),modal=env.open(),before=clone(env.save.state);
 env.context.monsterWorkshop.targetId='spare';env.confirm(modal);assert.equal(env.saveAttempts,0);assert.deepEqual(clone(env.save.state),before);
});

test('changing selection iteration order alone does not invalidate the same reviewed individuals',()=>{
 for(const kind of ['combine','release']){
  const env=environment({kind}),modal=env.open();env.context.monsterWorkshop.selected=new Set(['first','second']);env.confirm(modal);assert.equal(env.writes,1);
 }
});

test('unrelated inventory additions never replace a reviewed material',()=>{
 for(const kind of kinds){
  const env=environment({kind}),modal=env.open();env.save.state.monsters.unshift(monster('new-first',{nickname:'確認後の新しい狼'}));env.confirm(modal);
  assert.equal(env.writes,1);assert.ok(env.save.state.monsters.some(m=>m.id==='new-first'));assert.ok(env.save.state.monsters.some(m=>m.id==='spare'));
  assert.ok(!env.save.state.monsters.some(m=>m.id==='first'||m.id==='second'));
 }
});

test('invalid counts and the last remaining monster are rejected without a save',()=>{
 for(const options of [{kind:'combine',selected:['first']},{kind:'combine',selected:['first','second','spare']},{kind:'limit',setup:s=>{s.monsters=s.monsters.filter(m=>m.id==='target'||m.id==='first');}},{kind:'release',selected:['first'],setup:s=>{s.monsters=s.monsters.filter(m=>m.id==='first');s.party=[];}}]){
  const env=environment(options),before=clone(env.save.state);env.open();assert.equal(env.saveAttempts,0);assert.deepEqual(clone(env.save.state),before);assert.equal(env.modals.filter(m=>m.classList.contains('monster-consumption-modal624')).length,0);
 }
});

test('release removes the empty-species workshop only after a successful save',()=>{
 const env=environment({kind:'release',selected:['first','second'],setup:s=>{s.monsters=s.monsters.filter(m=>['first','second','other'].includes(m.id));s.party=['other'];}});
 const modal=env.open();assert.equal(env.parent.isConnected,true);env.confirm(modal);assert.equal(env.writes,1);assert.equal(env.parent.isConnected,false);assert.equal(env.renders,1);
});

test('every selected name is included in a long review and nickname markup is escaped',()=>{
 const selected=Array.from({length:100},(_,i)=>'extra-'+i);
 const env=environment({kind:'release',selected,setup:s=>{s.monsters.push(...selected.map((id,i)=>monster(id,{nickname:i===0?'<img src=x onerror="steal()">&名前':`確認対象${i}番`,level:i+1,plus:i})));}});
 const modal=env.open(),html=modal.payload.body;
 assert.ok(html.includes('&lt;img'));assert.ok(html.includes('&amp;名前'));assert.ok(!html.includes('<img src=x'));assert.ok(!html.includes(' onerror="steal()"'));
 for(let i=1;i<100;i++)assert.ok(html.includes(`確認対象${i}番`),`item ${i} remains reviewable`);
 assert.equal(env.saveAttempts,0);
});
