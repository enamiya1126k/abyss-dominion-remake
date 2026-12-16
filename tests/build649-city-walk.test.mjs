import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {cityCanvasSize652,cityNavInset653,cityCanvasClip657,splitCityDialogue657,openCityDialogue657,installCityLayout657,citySceneCache673,cityVisibleScene673,cityDrawOrdered673,cityPaintClock673,cityQuestScreenMarker682,cityInitialZoom675,bindCityFreshActivation684} from '../src/chapterThree/CityField649.js';
import {createCityExterior649,createCityRun649,cityRememberPosition649,cityContact649,cityTarget649,cityInteract649,cityDistrict649,cityMapMarkup649} from '../src/chapterThree/CityWorld649.js';
const reach=(w,start)=>{
 const seen=new Set([start.x+','+start.y]),q=[start];
 for(let k=0;k<q.length;k++)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=q[k].x+dx,y=q[k].y+dy,id=x+','+y;if(w.tiles[y]?.[x]===0&&!seen.has(id)){seen.add(id);q.push({x,y})}}
 return seen;
};
test('continuous city: every object reachable; all building footprints solid; physical doorway and return',()=>{
 const run=createCityRun649(),w=run.exterior,reachable=reach(w,w.start);
 assert.equal(w.cols,72);assert.equal(w.rows,72);assert.equal(w.buildings.filter(b=>b.door).length,16);assert.equal(w.objects.filter(o=>o.type==='gate').length,5);
 for(const o of w.objects)assert.ok(reachable.has(o.x+','+o.y),o.id);
 for(const b of w.buildings.filter(b=>b.door)){
  for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)assert.equal(w.tiles[y][x],1);
  assert.equal(cityTarget649(run,{x:b.x,y:b.y})?.id,b.door.id);
  assert.equal(cityInteract649(run,b.door).ok,false);assert.ok(cityRememberPosition649(run,b.door));assert.equal(cityContact649(run,run.position)?.id,b.door.id);assert.ok(cityInteract649(run,b.door).transition);
  assert.equal(run.interiorId,b.id);
  const interior=run.world,seen=reach(interior,interior.start);for(const o of interior.objects)assert.ok(seen.has(o.x+','+o.y),o.id);
  const exit=interior.objects.find(o=>o.type==='exit');assert.equal(cityInteract649(run,exit).ok,false);assert.ok(cityRememberPosition649(run,exit));assert.ok(cityInteract649(run,exit).transition);assert.equal(run.world,w);assert.equal(cityContact649(run,run.position),null);
 }
 assert.equal(run.entered.length,16);
});
test('tap targets are local, quest completes once, clues stay in GM run',()=>{
 const r=createCityRun649(),fresh=createCityRun649(),root=r.world.objects.find(o=>o.id==='prop:park:root'),npc=r.world.objects.find(o=>o.id==='npc:residence_w');
 assert.equal(cityInteract649(r,root).ok,false);assert.equal(cityRememberPosition649(r,{x:0,y:0}),false);assert.ok(cityRememberPosition649(r,root));assert.ok(cityInteract649(r,root).ok);assert.equal(r.quest,'found');
 assert.ok(cityRememberPosition649(r,npc));assert.ok(cityInteract649(r,npc).ok);assert.equal(r.quest,'complete');assert.ok(cityInteract649(r,npc).ok);assert.equal(r.quest,'complete');assert.equal(fresh.quest,'unseen');
 assert.equal(cityContact649(r,npc),null);assert.match(cityMapMarkup649(r),/viewBox/);
});
test('GM town reuses native UI, native input and isolated practice entry; no grid-dialog fallback',()=>{
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),main=read('src/main.js'),frame=read('src/practice/PracticeFrame450.js'),gm=read('src/chapterThree/ChapterThreeGm633.js'),screen=read('src/chapterTwo/ChapterTwoScreen.js');
 assert.ok(main.includes('app.innerHTML=ChapterTwoScreen(save.state,profile)'));
 assert.ok(main.includes('fieldModule.mountCityField649(game,{canvas:document.getElementById'));
 assert.ok(main.includes('Entity,Camera,findPath:path,bindInput,updateTrail:updateExplorationPartyTrail,drawParty:explorationPartySceneObjects'));
 assert.ok(main.includes('preview634:true,city649:true'));
 assert.ok(frame.includes('city649?{city649:true}:{}'));
 assert.ok(main.includes('globalThis.__practiceBoot450?.preview634&&globalThis.__practiceBoot450?.city649&&field&&chapterThreeCityRun649'));
 assert.ok(!gm.includes('openCityPreview648'));assert.ok(screen.includes('profile?.districtCount??6'));
});

test('city control strip and canvas backing store are scoped; CSS pixels map to DPR without overflowing',()=>{
 assert.deepEqual(cityCanvasSize652({width:320,height:240},3),{width:640,height:480,ratio:2});
 assert.deepEqual(cityCanvasSize652({width:390,height:510},1),{width:390,height:510,ratio:1});
 assert.deepEqual(cityCanvasSize652({width:0,height:0},0),{width:1,height:1,ratio:1});
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const city=read('src/chapterThree/CityField649.js'),gate=read('src/chapterThree/ChapterThreeGate632.js'),gm=read('src/chapterThree/ChapterThreeGm633.js');
 assert.match(city,/data-scenery="city-aurecia649"/);assert.match(city,/--city-nav-inset653/);assert.match(city,/strip\.remove\(\)/);
 assert.ok(gate.indexOf('data-ch3-city-submit')<gate.indexOf('data-ch3-gm-submit'));
 assert.match(gm,/event\.submitter!==button/);
});

test('bottom movement area is clipped to navigation and viewport',()=>{
 assert.equal(cityNavInset653(570,273,748,808),71);
 assert.equal(cityNavInset653(400,170,620,700),0);
 assert.equal(cityNavInset653(400,170,620,480),66);
});


test('compact city layout keeps all available height instead of reserving the old toolbar',()=>{
 assert.equal(cityCanvasClip657(400,120,520,700),0);
 assert.equal(cityCanvasClip657(400,120,500,700),20);
 assert.equal(cityCanvasClip657(400,120,520,480),40);
 const source=fs.readFileSync(new URL('../src/chapterThree/CityField649.js',import.meta.url),'utf8');
 assert.match(source,/\.city-layout657 #exploreCombatPower\{display:none!important/);
 assert.match(source,/screen\.querySelector\('#exploreAutoToggle'\)\?\.remove\(\)/);
 assert.match(source,/cityCanvasClip657\(stage\.clientHeight/);
});
test('dialogue paging preserves Japanese content, punctuation and code points',()=>{
 const s='勇者様！お帰りなさい。そちらのお仲間も、どうぞごゆっくり！'.repeat(4)+'𠮷野の話。';
 const pages=splitCityDialogue657(s,30);assert.ok(pages.length>1);assert.equal(pages.join(''),s);
 assert.ok(pages.every(p=>Array.from(p).length<=30));assert.deepEqual(splitCityDialogue657('一行目\n二行目'),['一行目','二行目']);
});
function mockCityDialogue657(reduced=false){
 const node=()=>({children:[],dataset:{},attrs:{},handlers:{},inert:false,isConnected:true,textContent:'',append(...nodes){this.children.push(...nodes);for(const n of nodes)n.parent=this;},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,fn){this.handlers[k]=fn;},focus(){this.focused=true;},remove(){this.isConnected=false;if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this);}});
 const header=node(),stage=node(),nav=node(),screen=node(),focus=node();
 screen.append(header,stage,nav);nav.inert=true;
 const doc={activeElement:focus,defaultView:{matchMedia:()=>({matches:reduced})},createElement:node,handlers:{},addEventListener(k,v){this.handlers[k]=v;},removeEventListener(k){delete this.handlers[k];}};
 stage.ownerDocument=doc;stage.closest=()=>screen;
 const g={city649:true,running:true,paused:false,canvas:{closest:()=>stage},input:{pts:new Map([['x',1]]),pinch:{},drag:true}};
 return {g,stage,header,nav,doc,focus};
}
test('bottom dialogue stops motion, reveals full text on tap, advances pages, restores UI and cleans up',()=>{
 const {g,stage,header,nav,doc,focus}=mockCityDialogue657();
 assert.equal(openCityDialogue657(g,{title:'市民',text:'こんにちは。\n二つ目の台詞。'}),true);
 const panel=stage.children[0],advance=panel.children[1],body=advance.children[0],hint=advance.children[1];
 assert.equal(panel.attrs.role,'dialog');assert.equal(g.paused,true);assert.equal(header.inert,true);assert.equal(g.input.pts.size,0);
 assert.equal(openCityDialogue657(g,{title:'二重'}),false);assert.equal(body.textContent,'こ');
 advance.handlers.click({detail:0});assert.equal(body.textContent,'こんにちは。');assert.match(hint.textContent,/次へ/);
 advance.handlers.click({detail:0});assert.equal(body.textContent,'二');
 advance.handlers.click({detail:0});assert.equal(body.textContent,'二つ目の台詞。');
 advance.handlers.click({detail:0});assert.equal(stage.children.length,0);assert.equal(g.paused,false);assert.equal(header.inert,false);assert.equal(nav.inert,true);assert.equal(g.cityDialogue657,undefined);assert.equal(doc.handlers.keydown,undefined);assert.ok(focus.focused);
});
test('reduced-motion dialogue displays immediately; escape and disposal are idempotent',()=>{
 const {g,stage,doc}=mockCityDialogue657(true);assert.equal(openCityDialogue657(g,{title:'記録',text:'全文表示'}),true);
 assert.equal(stage.children[0].children[1].children[0].textContent,'全文表示');
 const close=g.cityDialogue657.close;doc.handlers.keydown({key:'Escape',preventDefault(){},stopPropagation(){}});close(false);assert.equal(g.paused,false);assert.equal(stage.children.length,0);
 assert.equal(openCityDialogue657({...g,city649:false},{text:'invalid'}),false);
});

test('Build673: cached scene retains native culling and stable depth ordering; appended discoveries invalidate cache',()=>{
 const w=createCityRun649().world,cache=citySceneCache673(),bounds={minX:22,minY:22,maxX:47,maxY:48};
 const visible=o=>o.x+(o.w??1)>=bounds.minX-2&&o.x<=bounds.maxX+2&&o.y+(o.h??1)>=bounds.minY-2&&o.y<=bounds.maxY+2;
 const expected=[...w.buildings.filter(visible).map(o=>({y:o.y+o.h,order:10,id:o.id})),...w.objects.filter(visible).map(o=>({y:o.y+.8,order:20,id:o.id}))].sort((a,b)=>a.y-b.y||a.order-b.order);
 const scene=cityVisibleScene673(cache,w,bounds);
 assert.deepEqual(scene.entries.map(e=>({y:e.y,order:e.order,id:e.entity.id})),expected);
 const entries=scene.entries;
 for(let i=0;i<120;i++)assert.equal(cityVisibleScene673(cache,w,bounds).entries,entries);
 assert.equal(cache.rebuilds,1);
 const order=[],moving=[{y:35.8,order:80,draw:()=>order.push('party-a')},{y:30,order:81,draw:()=>order.push('party-b')}];
 cityDrawOrdered673(entries,moving,e=>order.push(e.entity.id));
 const reference=[...expected,{y:35.8,order:80,id:'party-a'},{y:30,order:81,id:'party-b'}].sort((a,b)=>a.y-b.y||a.order-b.order).map(e=>e.id);
 assert.deepEqual(order,reference);
 const newProp={id:'test-discovery673',type:'inspect',x:35,y:35};w.objects.push(newProp);
 assert.ok(cityVisibleScene673(cache,w,bounds).entries.some(e=>e.entity===newProp));assert.equal(cache.rebuilds,2);
 const shifted={...bounds,minX:23};cityVisibleScene673(cache,w,shifted);assert.equal(cache.rebuilds,3);
});
test('Build673: stable 30fps cadence at 60Hz and safe reset after tab suspension',()=>{
 let clock=null,count=0;
 for(let i=0;i<120;i++){const next=cityPaintClock673(clock,i*1000/60);if(next!==null){clock=next;count++;}}
 assert.equal(count,60);assert.equal(cityPaintClock673(clock,100000),100000);
 assert.equal(cityPaintClock673(100000,100001),null);
});

test('Build675: default outdoor framing shows seventeen tiles; interior framing stays thirteen tiles',()=>{
 const tile=88,width=780;
 assert.ok(Math.abs(width/(tile*cityInitialZoom675(width,tile,false))-17)<.001);
 assert.ok(Math.abs(width/(tile*cityInitialZoom675(width,tile,true))-13)<.001);
 assert.equal(cityInitialZoom675(1,tile,false),.25);
 assert.equal(cityInitialZoom675(10000,tile,true),1.25);
});

test('Build677: illustrated subtitles preserve dialogue interaction and map labels are disabled',()=>{
 const {g,stage}=mockCityDialogue657(true);
 assert.ok(openCityDialogue657(g,{title:'発見',text:'水滴の木札を見つけた。',art677:'water'}));
 const advance=stage.children[0].children[1],art=advance.children[0],body=advance.children[1];
 assert.equal(art.dataset.cityQuestArt677,'water');assert.equal(art.attrs.role,'img');assert.match(art.attrs.style,/aurecia677\/quest-2\.webp/);
 assert.equal(body.textContent,'水滴の木札を見つけた。');advance.handlers.click({detail:0});assert.equal(stage.children.length,0);
 const code=fs.readFileSync(new URL('../src/chapterThree/CityField649.js',import.meta.url),'utf8');
 assert.doesNotMatch(code.slice(code.indexOf('export function drawCityField649')),/for\(const o of scene\.labels\)/);
});

test('Build679 backdrop tap skips normal conversation but never required text, without advancing underneath',()=>{
 const {g,stage,header,doc}=mockCityDialogue657(true);
 assert.ok(openCityDialogue657(g,{title:'通常',text:'一行目\n二行目'}));
 const backdrop=stage.children.find(n=>n.dataset.cityDialogueBackdrop679!==undefined);assert.ok(backdrop);let consumed=0;
 backdrop.handlers.click({preventDefault(){},stopPropagation(){}});assert.ok(g.paused,'opening canvas tap must never skip');const pointer={pointerId:1,clientX:10,clientY:10,stopPropagation(){}};backdrop.handlers.pointerdown(pointer);backdrop.handlers.pointerup(pointer);backdrop.handlers.click({preventDefault(){consumed++},stopPropagation(){consumed++}});assert.equal(consumed,2);assert.equal(stage.children.length,0);assert.equal(g.paused,false);assert.equal(header.inert,false);
 assert.ok(openCityDialogue657(g,{title:'重要',text:'一行目\n二行目',required679:true}));
 const panel=stage.children[0],advance=panel.children[1],guard=stage.children.find(n=>n.dataset.cityDialogueBackdrop679!==undefined);
 assert.equal(panel.children.length,2);guard.handlers.pointerdown(pointer);guard.handlers.pointerup(pointer);guard.handlers.click({preventDefault(){},stopPropagation(){}});doc.handlers.keydown({key:'Escape',preventDefault(){},stopPropagation(){}});assert.ok(g.paused);assert.equal(advance.children[0].textContent,'一行目');
 advance.handlers.click({detail:0});assert.equal(advance.children[0].textContent,'二行目');advance.handlers.click({detail:0});assert.equal(g.paused,false);assert.equal(stage.children.length,0);
});

test('Build682: field marker stays on screen for a distant main destination, but not distant side quests',()=>{
 const main={kind:'main'},side={kind:'side'};
 assert.deepEqual(cityQuestScreenMarker682(main,{x:150,y:130},300,400),{x:150,y:130,off:false,angle:0});
 const off=cityQuestScreenMarker682(main,{x:600,y:-250},300,400);assert.ok(off.off&&off.x<=283&&off.y>=17);
 assert.equal(cityQuestScreenMarker682(side,{x:600,y:-250},300,400),null);
});

test('Build683 follow-up: a newly opened guardian action rejects the opening map tap and canceled gestures',()=>{
 const handlers={},button={addEventListener:(k,v)=>{handlers[k]=v;}};let count=0,blocked=0;
 bindCityFreshActivation684(button,()=>count++);
 const click=detail=>handlers.click({detail,preventDefault(){blocked++},stopPropagation(){}});
 const p={pointerId:1,clientX:30,clientY:45,button:0,isPrimary:true};
 click(1);assert.equal(count,0);assert.equal(blocked,1);
 handlers.pointerup(p);click(1);assert.equal(count,0);
 handlers.pointerdown(p);handlers.pointercancel();handlers.pointerup(p);click(1);assert.equal(count,0);
 handlers.pointerdown(p);handlers.pointerup({...p,clientY:100});click(1);assert.equal(count,0);
 handlers.pointerdown(p);handlers.pointerup(p);click(1);assert.equal(count,1);
 click(1);assert.equal(count,1);click(0);assert.equal(count,2);
});


test('Build699: an opening canvas click never advances a fresh dialogue; pointer and keyboard activation still work',()=>{
 const {g,stage}=mockCityDialogue657(true);assert.ok(openCityDialogue657(g,{title:'記録',text:'再調査した。'}));
 const panel=stage.children[0],advance=panel.children[1];let prevented=0;const click={detail:1,target:advance,preventDefault(){prevented++},stopPropagation(){}};
 advance.handlers.click(click);assert.equal(prevented,1);assert.equal(g.paused,true);
 panel.handlers.click({...click,target:panel});assert.equal(g.paused,true);
 const p={pointerId:1,isPrimary:true,button:0,clientX:12,clientY:12};
 advance.handlers.pointerdown(p);advance.handlers.pointerup(p);advance.handlers.click(click);
 assert.equal(g.paused,false);assert.equal(stage.children.length,0);
 assert.ok(openCityDialogue657(g,{title:'記録',text:'再調査した。'}));stage.children[0].children[1].handlers.click({detail:0});assert.equal(stage.children.length,0);
});
