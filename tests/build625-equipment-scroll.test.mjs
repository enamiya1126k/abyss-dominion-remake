import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const moduleSource=fs.readFileSync(new URL('../src/ui/EquipmentScroll625.js',import.meta.url),'utf8');
const scroll=await import('data:text/javascript;base64,'+Buffer.from(moduleSource).toString('base64'));
function functionSource(name){
 const start=source.search(new RegExp('^function '+name+'\\(','m'));
 assert.notEqual(start,-1,name+' exists');
 const next=source.slice(start+1).search(/^function /m);
 return source.slice(start,next<0?undefined:start+1+next);
}

// A DOM/layout model, not a saved game: rectangles depend on current scroll,
// card order/height, and open details. The actual render() and bindEquipment()
// run here so a passing helper cannot mask a missing production connection.
function environment(options={}){
 const frames=[],focusCalls=[],windowCalls=[],intoViewCalls=[];
 let renders=0,saves=0;
 const geometry={prefix:300,height:160,viewport:420,tail:120,selectedExtra:0,resetWindow:false,...options};
 let app,context;
 const document={activeElement:null,body:{classList:{toggle(){}}},defaultView:{scrollX:0,scrollY:0,
  scrollTo(first,second){const value=typeof first==='object'?first:{left:first,top:second};this.scrollX=value.left;this.scrollY=value.top;windowCalls.push(value);}},
  querySelector:selector=>document.body.querySelector(selector),querySelectorAll:selector=>document.body.querySelectorAll(selector),
  getElementById:id=>document.body.querySelectorAll('[id]').find(node=>node.id===id)??null,
  createElement:tag=>new Node(tag),
 };
 class Node {
  constructor(tag='div',attrs={}){this.tagName=tag.toUpperCase();this.attrs=new Map(Object.entries(attrs).map(([key,value])=>[key,String(value)]));this.children=[];this.parent=null;this.ownerDocument=document;this.scrollTop=0;this.scrollLeft=0;this.clientHeight=0;this.clientWidth=320;this.scrollWidth=320;this.disabled=false;this.hidden=false;this.listeners=new Map();this.classList={add:(...names)=>this.className=[...new Set([...this.className.split(/\s+/).filter(Boolean),...names])].join(' '),remove:(...names)=>this.className=this.className.split(/\s+/).filter(name=>!names.includes(name)).join(' '),contains:name=>this.className.split(/\s+/).includes(name),toggle:(name,force)=>{const add=force??!this.classList.contains(name);add?this.classList.add(name):this.classList.remove(name);return add;}};this.textContent='';}
  get attributes(){return[...this.attrs].map(([name,value])=>({name,value}));}
  get id(){return this.getAttribute('id')??'';}
  get dataset(){return new Proxy(Object.fromEntries([...this.attrs].filter(([name])=>name.startsWith('data-')).map(([name,value])=>[name.slice(5).replace(/-([a-z])/g,(_,letter)=>letter.toUpperCase()),value])),{set:(target,key,value)=>{target[key]=String(value);this.setAttribute('data-'+key.replace(/[A-Z]/g,letter=>'-'+letter.toLowerCase()),value);return true;}});}
  get className(){return this.getAttribute('class')??'';}
  set className(value){this.setAttribute('class',value);}
  set innerHTML(value){this.html=String(value);this.children=[];if(this.html.includes('class="context-guide-close"')){this.append(new Node('button',{class:'context-guide-close'}));if(this.html.includes('class="context-guide-confirm"'))this.append(new Node('button',{class:'context-guide-confirm'}));const progress=this.append(new Node('span',{class:'context-guide-progress'}));progress.textContent=this.html.match(/class="context-guide-progress">([^<]*)/)?.[1]??'';}}
  get open(){return this.hasAttribute('open');}
  set open(value){value?this.setAttribute('open',''):this.removeAttribute('open');}
  setAttribute(name,value){this.attrs.set(name,String(value));}
  getAttribute(name){return this.attrs.get(name)??null;}
  hasAttribute(name){return this.attrs.has(name);}
  removeAttribute(name){this.attrs.delete(name);}
  append(node){node.parent=this;this.children.push(node);return node;}
  appendChild(node){return this.append(node);}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(node=>node!==this);this.parent=null;}
  contains(node){for(let current=node;current;current=current.parent)if(current===this)return true;return false;}
  matches(selector){return selector.split(',').some(part=>{
   const pieces=part.trim().split(/\s+/),simple=pieces.pop();
   if(!simple)return false;
   const tag=simple.match(/^[a-z]+/i)?.[0];if(tag&&this.tagName!==tag.toUpperCase())return false;
   const id=simple.match(/#([\w-]+)/)?.[1];if(id&&this.id!==id)return false;
   for(const [,name]of simple.matchAll(/\.([\w-]+)/g))if(!(this.getAttribute('class')??'').split(/\s+/).includes(name))return false;
   for(const [,name,value]of simple.matchAll(/\[([^\]=]+)(?:="([^"]*)")?\]/g))if(!this.hasAttribute(name)||(value!==undefined&&this.getAttribute(name)!==value))return false;
   if(pieces.length){let ancestor=this.parent;while(ancestor&&!ancestor.matches(pieces.join(' ')))ancestor=ancestor.parent;if(!ancestor)return false;}
   return true;
  });}
  closest(selector){for(let current=this;current;current=current.parent)if(current.matches(selector))return current;return null;}
  querySelectorAll(selector){const result=[];for(const child of this.children){if(child.matches(selector))result.push(child);result.push(...child.querySelectorAll(selector));}return result;}
  querySelector(selector){return this.querySelectorAll(selector)[0]??null;}
  getBoundingClientRect(){return this.rectangle?.()??{top:0,bottom:20,height:20,left:0,right:320,width:320};}
  addEventListener(type,fn){const listeners=this.listeners.get(type)??[];listeners.push(fn);this.listeners.set(type,listeners);}
  focus(settings){document.activeElement=this;focusCalls.push({node:this,settings});if(!settings?.preventScroll){const page=this.closest('.equipment-page');if(page)page.scrollTop=0;}}
  dispatch(type){const event={target:this,currentTarget:this,preventDefault(){},stopPropagation(){}};this['on'+type]?.(event);for(const fn of this.listeners.get(type)??[])fn(event);}
  scrollIntoView(settings){intoViewCalls.push({node:this,settings});const page=this.closest('.equipment-page');if(page)page.scrollTop=this.hasAttribute('data-open-equipment-slot')?5:777;else document.defaultView.scrollY=777;}
 }
 const button=(parent,attrs)=>parent.append(new Node('button',attrs));
 const state={party:['member-a','member-b'],monsters:[{id:'member-a'},{id:'member-b'}],
  equipment:Array.from({length:12},(_,index)=>({id:'gear-'+index,slot:'weapon',favorite:false,locked:false})),
  settings:{equipmentSlot:'weapon',equipmentStorage:'inventory',equipmentSort:'rarity'},player:{gold:12345,inRun:false},inventory:{unchanged:17},
 };
 const save={state,save(){saves++;return true;}};
 document.body=new Node('body');app=document.body.append(new Node());
 Object.defineProperty(app,'innerHTML',{set(payload){
  renders++;if(app.contains(document.activeElement))document.activeElement=null;app.children=[];
  if(geometry.resetWindow){document.defaultView.scrollX=0;document.defaultView.scrollY=0;}
  if(payload.type!=='equipment'){app.append(new Node('section',{class:'home-screen'}));return;}
  const root=app.append(new Node('section',{class:'equipment-screen-v2'}));button(root,{id:'backEquipmentHome'});
  const page=root.append(new Node('div',{class:'page equipment-page'}));page.clientHeight=geometry.viewport;page.scrollWidth=geometry.scrollWidth??320;
  page.rectangle=()=>({top:80-document.defaultView.scrollY,bottom:80-document.defaultView.scrollY+page.clientHeight,height:page.clientHeight});
  const detail=page.append(new Node('details',{class:'equipped-slot-card', 'data-equipped-item':'gear-0'}));
  detail.open=payload.options.focusItemId==='gear-0';detail.append(new Node('summary'));
  button(detail,{'data-favorite-equipment':'gear-0'});button(detail,{'data-lock-equipment':'gear-0'});
  const series=page.append(new Node('details',{class:'equipment-series-compact'}));series.append(new Node('summary'));
  const seriesDetail=series.append(new Node('details',{class:'series-detail'})),seriesSummary=seriesDetail.append(new Node('summary'));
  seriesSummary.append(new Node('b')).textContent='夜の装備';
  button(page,{id:'toggleEquipmentEdit'});
  button(page,{'data-open-equipment-slot':'weaponRight'});
  for(const id of state.party)button(page,{'data-equipment-target':id});
  for(const slot of ['weapon','armor','accessory'])button(page,{'data-equipment-slot':slot});
  for(const storage of ['inventory','reserve','bossVault'])button(page,{'data-equipment-storage':storage});
  const sort=page.append(new Node('select',{id:'equipmentSort'}));sort.value=state.settings.equipmentSort;
  const list=page.append(new Node('div',{class:'equipment-list'}));
  const visible=state.equipment.filter(item=>item.slot===state.settings.equipmentSlot&&(!item.equippedBy||item.equippedBy===payload.target));
  if(state.settings.equipmentSort==='favorite')visible.sort((a,b)=>Number(b.favorite)-Number(a.favorite));
  const cards=[];
  const prefixBase=geometry.prefix,prefix=()=>prefixBase+(detail.open?80:0)+(series.open?70:0)+(series.open&&seriesDetail.open?50:0);
  for(const item of visible){
   const card=list.append(new Node('article',{'data-equipment-card-id':item.id}));cards.push(card);
   card.layoutHeight=(geometry.heights?.[item.id]??geometry.height)+(payload.options.selected.has(item.id)?geometry.selectedExtra:0);
   card.rectangle=()=>{const before=cards.slice(0,cards.indexOf(card)).reduce((total,entry)=>total+entry.layoutHeight,0);const top=page.getBoundingClientRect().top+prefix()+before-page.scrollTop;return{top,bottom:top+card.layoutHeight,height:card.layoutHeight};};
   if(payload.options.editing){const checkbox=card.append(new Node('input',{'data-select-equipment-id':item.id}));checkbox.checked=payload.options.selected.has(item.id);}
   else{button(card,{'data-favorite-equipment':item.id});button(card,{'data-lock-equipment':item.id});}
  }
  Object.defineProperty(page,'scrollHeight',{get:()=>prefix()+cards.reduce((total,card)=>total+card.layoutHeight,0)+geometry.tail});
 }});
 const noop=()=>{};
 context=vm.createContext({save,saveProtectionPaused621:false,screen:'equipment',equipmentTarget:'member-a',equipmentFocusItemId:null,equipmentManage:{editing:false,selected:new Set()},navigationOrigin:'home',
  app,document,window:document.defaultView,game:null,battle:null,worldRaidClient428:null,raceClient451:null,audio:{setScene:noop},REFRESHABLE_SCREENS:new Set(),
  mountHomeEnvironment400:noop,clearContextGuide:noop,closeInventoryContext:noop,normalizeEquipmentState:noop,
  recordPartyCombatPower:()=>({changed:false}),syncCollectionRewardInbox:()=>({added:0}),syncAchievementRewardInbox:()=>({added:0}),schedulePowerRankingPublish:noop,hasCleared1000:()=>false,
  EquipmentScreen:(state,target,options)=>({type:'equipment',target,options}),HomeScreen:()=>({type:'home'}),homeServerStatus:null,bindHome:noop,bindSharedUi:noop,pixelizeUiEmoji:noop,maybeShowHeroAlliance396:()=>true,
  requestAnimationFrame:fn=>{frames.push(fn);return frames.length;},setTimeout:()=>{throw new Error('Scroll retention must not defer work');},
  ...scroll,
 });
 vm.runInContext(['render','bindEquipment','refreshEquipmentPage404'].map(functionSource).join('\n'),context);
 if(options.guides){
  const guide={disabled:false},completed=new Set(['equipment_open']);
  Object.assign(context,{contextualGuideState:()=>guide,contextGuideDone:id=>completed.has(id),guideStepSnoozed:()=>false,contextualGuideProgress:()=>({completed:1,total:10}),campaignStoryPresenting:false,nextCampaignStoryScene:()=>null,
   maybeShowHeroAlliance396:()=>false,queueCampaignStoryScenes:noop,maybeStartChapterTwoIntro:noop,innerHeight:800});
  vm.runInContext(['clearContextGuide','contextualGuideTarget','showContextGuide','scheduleContextGuide'].map(functionSource).join('\n'),context);
 }
 const env={context,state,save,app,document,geometry,frames,focusCalls,windowCalls,intoViewCalls,
  render(){context.render();},get page(){return app.querySelector('.equipment-page');},get root(){return app.querySelector('.equipment-screen-v2');},
  flushFrames(){while(frames.length)frames.shift()();},
  card(id){return app.querySelectorAll('[data-equipment-card-id]').find(node=>node.dataset.equipmentCardId===id);},
  get renders(){return renders;},get saves(){return saves;},
 };
 env.render();return env;
}

test('real checkbox handlers retain middle/end positions and keyboard focus across repeated renders',()=>{
 const env=environment({selectedExtra:24});env.context.equipmentManage.editing=true;env.render();
 const inventoryBefore=JSON.stringify(env.state);
 for(const id of ['gear-6','gear-7','gear-8']){
  const card=env.card(id);env.page.scrollTop=300+Number(id.slice(5))*160-35;
  const before=card.getBoundingClientRect().top-env.page.getBoundingClientRect().top;
  const check=card.querySelector('input');check.focus({preventScroll:true});check.checked=true;check.dispatch('change');
  assert.equal(env.card(id).getBoundingClientRect().top-env.page.getBoundingClientRect().top,before);
  assert.equal(env.document.activeElement,env.card(id).querySelector('input'));
  assert.equal(env.document.activeElement.checked,true);
 }
 assert.deepEqual([...env.context.equipmentManage.selected],['gear-6','gear-7','gear-8']);
 assert.equal(JSON.stringify(env.state),inventoryBefore);assert.equal(env.saves,0);assert.equal(env.frames.length,0);
 assert.ok(env.focusCalls.every(call=>call.settings?.preventScroll));
});

test('real favorite/lock handlers preserve the viewport and only perform their existing state change/save',()=>{
 const env=environment();env.page.scrollTop=1275;
 const before=structuredClone(env.state);
 for(const [attribute,field]of [['data-favorite-equipment','favorite'],['data-lock-equipment','locked']]){
  const control=env.card('gear-6').querySelector('['+attribute+']');control.focus({preventScroll:true});control.dispatch('click');
  assert.equal(env.page.scrollTop,1275);assert.equal(env.state.equipment[6][field],true);
  assert.equal(env.document.activeElement.getAttribute(attribute),'gear-6');
 }
 before.equipment[6].favorite=true;before.equipment[6].locked=true;
 assert.deepEqual(env.state,before);assert.equal(env.saves,2);assert.equal(env.frames.length,0);
});

test('a favorite-sorted card moving to the start is not followed by the viewport',()=>{
 const env=environment();env.state.settings.equipmentSort='favorite';env.render();env.page.scrollTop=1280;
 const control=env.card('gear-6').querySelector('[data-favorite-equipment]');control.focus({preventScroll:true});control.dispatch('click');
 assert.equal(env.app.querySelector('[data-equipment-card-id]').dataset.equipmentCardId,'gear-6');
 assert.equal(env.page.scrollTop,1280);assert.equal(env.document.activeElement.getAttribute('data-favorite-equipment'),'gear-6');
 assert.equal(env.frames.length,0);assert.equal(env.intoViewCalls.length,0);
});

test('when the visible item leaves the target filter, a surviving nearby row keeps its position',()=>{
 const env=environment();env.page.scrollTop=300+6*160+70;
 const nextTop=env.card('gear-7').getBoundingClientRect().top;
 env.card('gear-6').querySelector('[data-lock-equipment]').focus({preventScroll:true});
 env.state.equipment[6].equippedBy='member-b';env.render();
 assert.equal(env.card('gear-6'),undefined);assert.equal(env.card('gear-7').getBoundingClientRect().top,nextTop);
 assert.equal(env.document.activeElement,null);assert.equal(env.saves,0);
});

test('shortened and empty lists clamp to their real scroll range without extending the layout',()=>{
 const env=environment();env.page.scrollTop=env.page.scrollHeight-env.page.clientHeight;
 env.state.equipment=env.state.equipment.slice(0,3);env.render();
 assert.equal(env.page.scrollTop,env.page.scrollHeight-env.page.clientHeight);
 env.state.equipment=[];env.render();assert.equal(env.page.scrollTop,0);
 assert.equal(env.geometry.tail,120);assert.equal(env.page.clientHeight,420);
});

test('equipped and series details remain open; matching summary and action focus are restored',()=>{
 const env=environment();
 const selectors=['details.equipped-slot-card','details.equipment-series-compact','details.series-detail'];
 selectors.forEach(selector=>env.app.querySelector(selector).open=true);
 const summary=env.app.querySelector('details.series-detail summary');summary.focus({preventScroll:true});env.page.scrollTop=190;
 env.render();
 selectors.forEach(selector=>assert.equal(env.app.querySelector(selector).open,true));
 assert.equal(env.document.activeElement,env.app.querySelector('details.series-detail summary'));assert.equal(env.page.scrollTop,190);
 const control=env.app.querySelector('details.equipped-slot-card [data-lock-equipment]');control.focus({preventScroll:true});control.dispatch('click');
 assert.equal(env.app.querySelector('details.equipped-slot-card').open,true);assert.equal(env.page.scrollTop,190);
 assert.equal(env.document.activeElement.closest('details.equipped-slot-card'),env.app.querySelector('details.equipped-slot-card'));
});

test('real target, slot, storage, and sort changes do not restore a previous list context',()=>{
 const changes=[
  env=>env.app.querySelectorAll('[data-equipment-target]')[1].dispatch('click'),
  env=>env.app.querySelectorAll('[data-equipment-slot]')[1].dispatch('click'),
  env=>env.app.querySelectorAll('[data-equipment-storage]')[1].dispatch('click'),
  env=>{const select=env.document.getElementById('equipmentSort');select.value='favorite';select.dispatch('change');},
 ];
 for(const change of changes){
  const env=environment();env.page.scrollTop=900;env.app.querySelector('details.equipped-slot-card').open=true;
  change(env);assert.equal(env.page.scrollTop,0);assert.equal(env.app.querySelector('details.equipped-slot-card').open,false);
 }
});

test('explicit item navigation keeps its existing smooth centered scroll and wins over retention',()=>{
 const env=environment();env.page.scrollTop=1400;env.context.equipmentFocusItemId='gear-0';env.render();
 assert.equal(env.page.scrollTop,0);assert.equal(env.frames.length,1);assert.equal(env.app.querySelector('details.equipped-slot-card').open,true);
 env.frames.shift()();assert.equal(env.intoViewCalls.length,1);assert.equal(env.intoViewCalls[0].node.dataset.equipmentCardId,'gear-0');
 assert.equal(env.intoViewCalls[0].settings.behavior,'smooth');assert.equal(env.intoViewCalls[0].settings.block,'center');assert.equal(env.context.equipmentFocusItemId,null);
});

test('ordinary rerender restores synchronously and never undoes subsequent manual scrolling',()=>{
 const env=environment();env.page.scrollTop=940;env.render();assert.equal(env.page.scrollTop,940);
 env.page.scrollTop=1110;for(const frame of env.frames.splice(0))frame();
 assert.equal(env.page.scrollTop,1110);assert.equal(env.frames.length,0);assert.equal(env.intoViewCalls.length,0);
});

test('window and internal scroll are both retained, with horizontal clamping after resize',()=>{
 const env=environment({resetWindow:true,scrollWidth:500});env.document.defaultView.scrollX=8;env.document.defaultView.scrollY=25;
 env.page.scrollTop=850;env.page.scrollLeft=170;env.geometry.scrollWidth=380;env.render();
 assert.equal(env.page.scrollTop,850);assert.equal(env.page.scrollLeft,60);
 assert.equal(env.document.defaultView.scrollX,8);assert.equal(env.document.defaultView.scrollY,25);
 assert.equal(env.windowCalls.length,1);assert.equal(env.windowCalls[0].behavior,'instant');
});

test('the existing lock-manager refresh uses the scoped restore without overwriting its corrected anchor',()=>{
 const env=environment();env.page.scrollTop=900;const before=env.card('gear-4').getBoundingClientRect().top;
 env.geometry.prefix+=60;env.context.refreshEquipmentPage404();
 assert.equal(env.page.scrollTop,960);assert.equal(env.card('gear-4').getBoundingClientRect().top,before);
});

test('leaving equipment discards view state; protected render does no work',()=>{
 const env=environment();env.page.scrollTop=1000;env.context.screen='home';env.render();
 env.context.screen='equipment';env.render();assert.equal(env.page.scrollTop,0);
 env.page.scrollTop=950;const oldRoot=env.root,renders=env.renders;env.context.saveProtectionPaused621=true;env.render();
 assert.equal(env.root,oldRoot);assert.equal(env.page.scrollTop,950);assert.equal(env.renders,renders);assert.equal(env.saves,0);
});

test('the real deferred first-action guide cannot override retained scroll after an empty-inventory edit click',()=>{
 const env=environment({guides:true,prefix:900});env.state.equipment=[];env.render();env.flushFrames();
 assert.equal(env.intoViewCalls.length,1);assert.equal(env.page.scrollTop,5);
 env.page.scrollTop=465;env.document.getElementById('toggleEquipmentEdit').dispatch('click');
 assert.equal(env.page.scrollTop,465,'same-turn retention');assert.equal(env.frames.length,1,'production render schedules its guide');
 env.flushFrames();
 assert.equal(env.page.scrollTop,465,'real scheduleContextGuide/showContextGuide must respect the retained position');
 assert.equal(env.intoViewCalls.length,1,'the redisplayed guide does not scroll again');
 const card=env.document.querySelector('.context-guide');assert.ok(card);assert.equal(card.dataset.guideId,'equipment_equip');
 assert.equal(card.querySelector('.context-guide-progress').textContent,'1/10');
 assert.ok(env.app.querySelector('[data-open-equipment-slot]').classList.contains('context-guide-target'));
 assert.equal(env.saves,0);assert.equal(env.context.equipmentManage.editing,true);
});

test('the real guide still scrolls an untouched equipment page but respects a manual scroll before its RAF',()=>{
 const initial=environment({guides:true});initial.flushFrames();
 assert.equal(initial.intoViewCalls.length,1);assert.equal(initial.intoViewCalls[0].settings.behavior,'smooth');assert.equal(initial.intoViewCalls[0].settings.block,'center');
 assert.ok(initial.document.querySelector('.context-guide'));
 const moved=environment({guides:true});moved.page.scrollTop=465;moved.flushFrames();
 assert.equal(moved.page.scrollTop,465);assert.equal(moved.intoViewCalls.length,0);assert.ok(moved.document.querySelector('.context-guide'));
});

test('explicit equipment navigation runs before the real guide and keeps its chosen item visible',()=>{
 const env=environment({guides:true});env.frames.length=0;env.context.equipmentFocusItemId='gear-6';env.render();
 assert.equal(env.frames.length,2);env.flushFrames();
 assert.equal(env.intoViewCalls.length,1);assert.equal(env.intoViewCalls[0].node.dataset.equipmentCardId,'gear-6');
 assert.equal(env.page.scrollTop,777);assert.ok(env.document.querySelector('.context-guide'));
});

test('a scrolled page outside the equipment screen retains the existing guide auto-scroll',()=>{
 const env=environment({guides:true});env.frames.length=0;
 const other=env.document.createElement('section');other.className='other-screen';env.document.body.appendChild(other);
 const page=env.document.createElement('div');page.className='equipment-page';page.scrollTop=465;other.appendChild(page);
 const target=env.document.createElement('button');page.appendChild(target);
 assert.equal(env.context.showContextGuide({id:'other-guide',title:'案内',text:'表示を維持',target}),true);
 assert.equal(env.intoViewCalls.length,1);assert.equal(env.intoViewCalls[0].node,target);assert.equal(page.scrollTop,777);
 assert.ok(target.classList.contains('context-guide-target'));assert.equal(env.document.querySelector('.context-guide').querySelector('.context-guide-progress').textContent,'1/10');
});

test('source integration loads the tested helper and has no asynchronous restoration',()=>{
 assert.match(source,/import\{captureEquipmentScroll625,restoreEquipmentScroll625\}from"\.\/ui\/EquipmentScroll625\.js\?v=/);
 assert.ok(functionSource('render').indexOf('restoreEquipmentScroll625')>functionSource('render').indexOf('pixelizeUiEmoji(app)'));
 assert.doesNotMatch(moduleSource,/requestAnimationFrame\s*\(|setTimeout\s*\(|setInterval\s*\(|localStorage|sessionStorage/);
});
