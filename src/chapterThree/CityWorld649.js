import {CITY_DISTRICTS648,CITY_DETAIL648,CITY_INTERIORS648,CITY_ROUTES648} from './CitySession648.js?v=city648';

export const CITY_SIZE649=72;
const unit=14;
const districts=new Map(CITY_DISTRICTS648.map(d=>[d.id,d]));
const interiorIds=Object.keys(CITY_INTERIORS648);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const key=(x,y)=>x+','+y;
const point=(x,y)=>({x,y});
const same=(a,b)=>a?.x===b?.x&&a?.y===b?.y;
const grid=(w,h,fn)=>Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>fn(x,y)));
const base=d=>({x:1+d.x*unit,y:1+d.y*unit});
const worldTheme={id:'city-aurecia649',name:'アウレシア',accent:'#c2af7d',variant:0,minimapWall:'#514636',minimapFloor:'#b3a17e',dark:'#273c2b',light:'#e3cc96',floor:'#aa9570',wall:'#534739'};
const getDistrict=p=>CITY_DISTRICTS648.find(d=>d.x===clamp(Math.floor((p.x-1)/unit),0,4)&&d.y===clamp(Math.floor((p.y-1)/unit),0,4));
const gateLocations={north_gate:[36,1],west_gate:[1,36],east_gate:[70,36],south_gate:[36,70],old_road:[70,65]};
const buildingStyle={church:'church',library:'library',weapon:'forge',armor:'forge',accessory:'shop',exchange:'shop',west_market:'bakery',east_market:'shop',inn:'inn',tavern:'inn',nursery:'farm',memorial:'memorial',residence_w:'house',residence_e:'house'};
function makeWorld(cols,rows,indoors){
 const tiles=grid(cols,rows,(x,y)=>x===0||y===0||x===cols-1||y===rows-1?1:0);
 const terrain=grid(cols,rows,(x,y)=>tiles[y][x]?'wall':indoors?'wood':((x-1)%unit>=6&&(x-1)%unit<=9||(y-1)%unit>=7&&(y-1)%unit<=10)?'road':'grass');
 return {cols,rows,tiles,terrain,indoors,buildings:[],objects:[],theme:worldTheme,chapterTwo:true,sectionPortals:[],sections:[],bosses:[],chests:[],campaignKeys:[],enemies:[],decorations:[],exit:{x:0,y:0,active:false,locked:true},hotSpring:{x:0,y:0,active:false,hidden:true},shop:null};
}
function block(w,x,y,width,height,terrain){
 for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++){w.tiles[j][i]=1;if(terrain)w.terrain[j][i]=terrain;}
}
function object(w,entry){if(w.tiles[entry.y]?.[entry.x]!==0)throw Error('Invalid city object '+entry.id);w.objects.push(entry);}
export function createCityExterior649(){
 const w=makeWorld(CITY_SIZE649,CITY_SIZE649,false);
 for(const d of CITY_DISTRICTS648){
  const b=base(d),data=CITY_DETAIL648[d.id],inside=CITY_INTERIORS648[d.id];
  if(d.id==='plaza'){
   for(let y=b.y+2;y<b.y+12;y++)for(let x=b.x+1;x<b.x+13;x++)w.terrain[y][x]='plaza';
  }
  if(inside){
   const building={id:d.id,label:inside.name,kind:buildingStyle[d.id]??'house',x:b.x+1,y:b.y+1,w:6,h:5};
   block(w,building.x,building.y,building.w,building.h,'foundation');
   const door={id:'door:'+d.id,type:'door',district:d.id,label:inside.name,x:b.x+4,y:b.y+6};
   building.door=door;w.buildings.push(building);w.terrain[door.y][door.x]='road';object(w,door);
  }
  const npc={id:'npc:'+d.id,type:'npc',district:d.id,label:data.npc[0],text:data.npc[1],x:b.x+10,y:b.y+8,kind:/魔物/.test(data.npc[0])?'monster':'human',variant:d.x+d.y*5};
  object(w,npc);
  for(const [i,[id,label,description]] of (data.objects??[]).entries()){
   const p={x:b.x+2+i*3,y:b.y+11};
   object(w,{...p,id:'prop:'+d.id+':'+id,type:'inspect',key:id,district:d.id,label,text:description,kind:id});
  }
  if(['park','garden','cemetery'].includes(d.id)){
   for(const [i,xy] of [[2,2],[5,3],[11,4]].entries()){
    const [dx,dy]=xy,x=b.x+dx,y=b.y+dy;
    block(w,x,y,1,1,'grass');w.buildings.push({id:'tree:'+d.id+':'+i,kind:'tree',x,y,w:1,h:1});
   }
  }
  const route=CITY_ROUTES648.find(r=>r.gate===d.id);
  if(route){
   const [x,y]=gateLocations[d.id];object(w,{id:'gate:'+route.id,type:'gate',district:d.id,label:route.guardian.name,text:route.guardian.trial,x,y,kind:'guardian'});
  }
 }
 const plaza=base(districts.get('plaza'));w.start={x:plaza.x+7,y:plaza.y+8};return w;
}
export function createCityInterior649(id){
 const data=CITY_INTERIORS648[id];if(!data)throw Error('Unknown city building');
 const w=makeWorld(19,16,true);w.interiorId=id;w.start={x:9,y:12};
 const exit={id:'exit:'+id,type:'exit',district:id,label:'街へ戻る',x:9,y:14};object(w,exit);
 const counters=[{x:2,y:2,w:5,h:2},{x:12,y:2,w:5,h:2}];
 for(const [i,b] of counters.entries()){block(w,b.x,b.y,b.w,b.h,'wood');w.buildings.push({...b,id:'furniture:'+i,kind:id==='church'?'altar':id==='library'?'shelf':'counter'});}
 object(w,{id:'npc:inside:'+id,type:'npc',district:id,label:data.npc[0],text:data.npc[1],x:9,y:5,kind:/魔物/.test(data.npc[0])?'monster':'human',variant:3});
 for(const [i,[pid,label,description]] of (data.objects??[]).entries())object(w,{id:'prop:inside:'+id+':'+pid,type:'inspect',district:id,key:pid,label,text:description,x:4+i*10,y:5,kind:pid});
 return w;
}
export function createCityRun649(){
 const world=createCityExterior649();
 return {room:0,startedAt:Date.now(),position:{...world.start},world,exterior:world,interiorId:null,visited:[getDistrict(world.start).id],entered:[],clues:[],defeated:[],quest:'unseen',auto377:false,returnPoint:null};
}
export function cityDistrict649(run){return run.interiorId?CITY_INTERIORS648[run.interiorId].name:getDistrict(run.position)?.name??'アウレシア';}
export function cityRememberPosition649(run,p){
 if(!Number.isInteger(p.x)||!Number.isInteger(p.y)||run.world.tiles[p.y]?.[p.x]!==0)return false;
 run.position={x:p.x,y:p.y};if(!run.interiorId){const d=getDistrict(p);if(d&&!run.visited.includes(d.id))run.visited.push(d.id)}return true;
}
export function cityContact649(run,p){
 return run.world.objects.find(o=>(o.type==='door'||o.type==='exit')&&same(o,p))??null;
}
export function cityTarget649(run,goal){
 const w=run.world;
 if(!Number.isInteger(goal?.x)||!Number.isInteger(goal?.y))return null;
 const exact=w.objects.find(o=>same(o,goal));
 if(exact)return exact;
 // Sprites rise above their foot. Tap their visible body; never create a hidden shortcut.
 const body=w.objects.filter(o=>['npc','gate','inspect'].includes(o.type)&&Math.abs(o.x-goal.x)<=0&&goal.y===o.y-1);
 if(body.length===1)return body[0];
 const b=w.buildings.find(b=>b.door&&goal.x>=b.x&&goal.x<b.x+b.w&&goal.y>=b.y&&goal.y<b.y+b.h);
 return b?.door??null;
}
export function cityInteract649(run,requested){
 const o=run.world.objects.find(o=>o.id===requested?.id);
 if(!o||!same(run.position,o))return {ok:false};
 if(o.type==='door'){
  if(run.interiorId)return {ok:false};
  run.returnPoint={x:o.x,y:o.y+1};run.interiorId=o.district;run.world=createCityInterior649(o.district);run.room=1;run.position={...run.world.start};
  if(!run.entered.includes(o.district))run.entered.push(o.district);
  return {ok:true,transition:true};
 }
 if(o.type==='exit'){
  if(!run.interiorId||!run.returnPoint||run.exterior.tiles[run.returnPoint.y]?.[run.returnPoint.x]!==0)return {ok:false};
  run.world=run.exterior;run.interiorId=null;run.room=0;run.position={...run.returnPoint};run.returnPoint=null;return {ok:true,transition:true};
 }
 if(o.type==='npc'){
  let text=o.text;
  if(!run.interiorId&&o.district==='residence_w'){
   if(run.quest==='found'){run.quest='complete';text='まあ、私の首飾り！ ありがとう。本当に大切なものだったの。'}
   else if(run.quest==='complete')text='この間は本当にありがとうね。';
   else run.quest='accepted';
  }
  return {ok:true,title:o.label,text};
 }
 if(o.type==='inspect'){
  let text=o.text;
  if(o.key==='root'){
   if(run.quest==='complete')text='木の根元には、もう何も落ちていない。';
   else if(run.quest==='found')text='首飾りはすでに拾っている。';
   else{run.quest='found';text+=' 首飾りを拾った。持ち主を探そう。'}
  }
  if(['stone','grave','altar','painting','chronicle','shelf','portrait','record'].includes(o.key)&&!run.clues.includes(o.id))run.clues.push(o.id);
  return {ok:true,title:o.label,text};
 }
 if(o.type==='gate')return {ok:true,title:o.label,text:o.text+'。街道の先は現在開発中。'};
 return {ok:false};
}
export function cityProfile649(run){
 return {run,chapterLabel:'第3章・GM',districtCount:25,area:()=>({name:'中央都市アウレシア'}),rooms:()=>[{name:cityDistrict649(run)},{name:cityDistrict649(run)}],theme:()=>worldTheme,objective:()=>({title:'街を自由に歩く',detail:'建物の入口に触れて入る。住民や気になる物をタップして調べる。',seals:2}),progress:()=>run.visited.length/25*100};
}
export function cityMapMarkup649(run){
 const w=run.world,scale=4;const tiles=[];
 for(let y=0;y<w.rows;y++)for(let x=0;x<w.cols;x++){const t=w.terrain[y][x];tiles.push('<rect x="'+(x*scale)+'" y="'+(y*scale)+'" width="4" height="4" fill="'+(w.tiles[y][x]?'#544d40':t==='grass'?'#516346':t==='wood'?'#ac8255':'#b1a180')+'"/>')}
 const marks=w.objects.filter(o=>['door','exit','gate'].includes(o.type)).map(o=>'<circle cx="'+(o.x*scale+2)+'" cy="'+(o.y*scale+2)+'" r="2.7" fill="#f2d583"/>');
 return '<div class="chapter-two-map-dialog"><svg viewBox="0 0 '+w.cols*scale+' '+w.rows*scale+'" role="img" aria-label="都市の地図">'+tiles.join('')+marks.join('')+'<circle cx="'+(run.position.x*scale+2)+'" cy="'+(run.position.y*scale+2)+'" r="4" fill="#78f8a6" stroke="#fff"/></svg><p>緑の丸：現在地 ／ 金の丸：入口・街道</p></div>';
}
