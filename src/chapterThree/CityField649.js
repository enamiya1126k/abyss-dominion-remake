import {cityTile650,cityBuilding650,cityProp650} from './CityArt650.js?v=city650';
import {cityRememberPosition649,cityContact649,cityTarget649,cityInteract649,cityDistrict649} from './CityWorld649.js?v=city649';

// Build652: the stage controls retain their original buttons and drag behavior,
 // but their initial hit targets are outside the walking canvas. This prevents
 // a nearby mobile control from stealing a tap on a street.
const CITY_CONTROL_STRIP652 = `
#app .explore-screen[data-scenery="city-aurecia649"] {grid-template-rows:auto auto auto minmax(0,1fr) auto!important;min-height:0!important;}
#app .explore-screen[data-scenery="city-aurecia649"] > .explore-nav {position:relative!important;inset:auto!important;transform:none!important;width:100%!important;z-index:10!important;}
#app .explore-screen[data-scenery="city-aurecia649"] > .explore-version {pointer-events:none!important;}

#app .explore-screen[data-scenery="city-aurecia649"] .explore-stage #gameCanvas {
 inset:56px 0 auto 0!important; width:100%!important; height:calc(100% - 56px - var(--city-nav-inset653, 0px))!important;
 border:0!important; touch-action:none!important;
}
#app .explore-screen[data-scenery="city-aurecia649"] .explore-stage #miniMapToggle,
#app .explore-screen[data-scenery="city-aurecia649"] .explore-stage #exploreAutoToggle {
 box-sizing:border-box!important; min-height:36px!important; height:36px!important;
 max-height:36px!important; padding:2px 5px!important; display:flex!important;
 align-items:center!important; justify-content:center!important; gap:4px!important;
}
#app .explore-screen[data-scenery="city-aurecia649"] .explore-stage #miniMapToggle .home-pixel-icon,
#app .explore-screen[data-scenery="city-aurecia649"] .explore-stage #exploreAutoToggle .home-pixel-icon {
 width:19px!important; height:19px!important;
}
#app .explore-screen[data-scenery="city-aurecia649"] .explore-run-clock {pointer-events:none!important}
`;
export function cityNavInset653(stageHeight,canvasTop,navTop,viewportBottom){
 const limit=Math.min(Number.isFinite(navTop)?navTop:Infinity,Number.isFinite(viewportBottom)?viewportBottom:Infinity);
 return Math.max(0,Math.ceil(stageHeight-56-Math.max(1,limit-canvasTop-32)));
}
export function cityCanvasSize652(rect,dpr=1){
 const ratio=Math.min(2,Math.max(1,Number(dpr)||1));
 return {width:Math.max(1,Math.round(rect.width*ratio)),height:Math.max(1,Math.round(rect.height*ratio)),ratio};
}
// Keep the game's Entity, Camera, tap/pan/pinch input, pathfinder and party renderer.
// Only the town's terrain, interaction rules and room transitions differ.
export function mountCityField649(g,{canvas,Entity,Camera,findPath,bindInput,updateTrail,drawParty,TILE,run,onResult,onPosition,blocked=()=>false}){
 g.chapterTwo=true;g.world=run.world;g.player=new Entity(run.position.x,run.position.y);g.canvas=canvas;g.ctx=canvas.getContext('2d');g.camera=new Camera(canvas);g.running=true;g.paused=false;g.partyTrail=[];
 const strip=document.createElement('style');strip.dataset.cityControlStrip652='';strip.textContent=CITY_CONTROL_STRIP652;canvas.closest('.explore-stage')?.append(strip);
 let frame=0,disposed=false,last=performance.now(),lastPaint=0,target=null,fitted=false;
 const busy=()=>blocked()||g.paused||disposed;
 function fit(resetZoom=false){
  const screen=canvas.closest('.explore-screen'),stage=canvas.closest('.explore-stage'),nav=screen?.querySelector('.explore-nav');
  const viewportHeight=Math.max(1,Math.floor(window.innerHeight))+'px';if(screen&&screen.style.getPropertyValue('height')!==viewportHeight)screen.style.setProperty('height',viewportHeight,'important');
  if(stage){const inset=cityNavInset653(stage.clientHeight,canvas.getBoundingClientRect().top,nav?.getBoundingClientRect().top,window.innerHeight)+'px';
   if(canvas.style.getPropertyValue('--city-nav-inset653')!==inset)canvas.style.setProperty('--city-nav-inset653',inset);}
  const rect=canvas.getBoundingClientRect(),{width,height,ratio}=cityCanvasSize652(rect,globalThis.devicePixelRatio);
  if(!resetZoom&&fitted&&canvas.width===width&&canvas.height===height)return;
  const oldWidth=canvas.width,oldZoom=g.camera.z;
  canvas.width=width;canvas.height=height;
  g.camera.z=resetZoom||!fitted?Math.max(.25,Math.min(1.25,width/(TILE*13))):Math.max(.25,Math.min(2.25,oldZoom*width/Math.max(1,oldWidth)));
  fitted=true;g.camera.clamp(g.world);
  const mini=document.getElementById('miniMap');if(mini){const r=mini.getBoundingClientRect();mini.width=Math.max(1,Math.round((r.width||170)*ratio));mini.height=Math.max(1,Math.round((r.height||170)*ratio));}
 }
 g.camera.reset(g.player.x*TILE,g.player.y*TILE);fit(true);const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>fit()):null;observer?.observe(canvas);const stage=canvas.closest('.explore-stage'),nav=canvas.closest('.explore-screen')?.querySelector('.explore-nav');if(stage)observer?.observe(stage);if(nav)observer?.observe(nav);const resized=()=>fit();window.addEventListener('resize',resized);
 const persist=()=>{if(run.world===g.world)cityRememberPosition649(run,{x:g.player.x,y:g.player.y});};
 function contact(o){
  if(busy()||!o||run.world!==g.world)return false;
  persist();const result=cityInteract649(run,o);if(!result.ok)return false;
  target=null;g.player.setPath([]);g.cityMiniLayer=null;onResult(result);return true;
 }
 g.chapterTwoTap=goal=>{
  if(busy())return;
  const o=cityTarget649(run,goal),destination=o?{x:o.x,y:o.y}:goal;
  if(!Number.isInteger(destination?.x)||!Number.isInteger(destination?.y)||g.world.tiles[destination.y]?.[destination.x]!==0)return;
  // Doors trigger on touch; avoid routing through unrelated door tiles.
  const doors=g.world.objects.filter(v=>(v.type==='door'||v.type==='exit')&&(v.x!==destination.x||v.y!==destination.y)&&(v.x!==g.player.x||v.y!==g.player.y));
  const routeWorld=doors.length?{...g.world,tiles:g.world.tiles.map(row=>row.slice())}:g.world;
  for(const d of doors)routeWorld.tiles[d.y][d.x]=1;
  const route=findPath(routeWorld,g.player,destination),atDestination=g.player.x===destination.x&&g.player.y===destination.y;
  if(!atDestination&&!route.length)return;
  target=o??null;g.player.setPath(route);g.camera.manual=false;
  if(atDestination&&o)contact(o);
 };
 bindInput(canvas);
 const keyboard=e=>{
  if(busy()||e.target?.matches('input,textarea,button')||document.querySelector('.game-modal'))return;
  const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!d)return;e.preventDefault();
  if(!g.player.path.length)g.chapterTwoTap({x:g.player.x+d[0],y:g.player.y+d[1]});
 };
 document.addEventListener('keydown',keyboard);
 function tick(now){
  if(disposed||!g.running||!canvas.isConnected)return;
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!busy()&&!document.hidden){
   const moved=g.player.move(dt,5);
   if(g.player.path.length||moved){updateTrail();g.camera.follow(g.player.rx*TILE,g.player.ry*TILE,dt);g.camera.clamp(g.world);}
   if(moved){
    persist();onPosition?.();
    const door=cityContact649(run,g.player);
    if(door)contact(door);
    else if(target&&g.player.x===target.x&&g.player.y===target.y)contact(target);
   }
   if(!disposed&&now-lastPaint>=1000/30){drawCityField649(g,{TILE,drawParty});lastPaint=now;}
  }
  if(!disposed)frame=requestAnimationFrame(tick);
 }
 g.centerChapterTwo=()=>{g.camera.reset(g.player.rx*TILE,g.player.ry*TILE);fit(true);};
 g.saveChapterTwo=persist;
 g.disposeChapterTwo=()=>{if(disposed)return;disposed=true;cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener('resize',resized);strip.remove();g.movableControlsResizeObserver?.disconnect();document.removeEventListener('keydown',keyboard);canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=null;persist();};
 frame=requestAnimationFrame(tick);return g;
}

// Temporary original town art; native monster sprites are drawn by the existing game.
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h));}
function polygon(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function label(c,text,x,y,s){c.save();c.font='bold '+Math.max(10,Math.min(18,s*.24))+'px serif';c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#242018';c.lineWidth=3;c.strokeText(text,x,y);c.fillStyle='#fff3d5';c.fillText(text,x,y);c.restore();}
function prop(c,o,p,s){
 const x=p.x,y=p.y;
 if(o.type==='door'||o.type==='exit'){
  rect(c,x+s*.1,y+s*.72,s*.8,s*.16,'#8b7554');
  if(o.type==='exit'){rect(c,x+s*.08,y+s*.02,s*.84,s*.24,'#634733');rect(c,x+s*.22,y+s*.25,s*.56,s*.65,'#b8a17e');}
  return;
 }
 if(o.type==='npc'||o.type==='gate'){
  const colors=['#6a463d','#587060','#6d637d','#a0794e','#536477'];const color=o.type==='gate'?'#796c50':colors[(o.variant??0)%colors.length];
  rect(c,x+s*.16,y+s*.82,s*.72,s*.14,'#2d2a2488');
  if(o.kind==='monster'){rect(c,x+s*.16,y-s*.4,s*.22,s*.33,'#a39a72');rect(c,x+s*.62,y-s*.4,s*.22,s*.33,'#a39a72');}
  rect(c,x+s*.32,y+s*.54,s*.17,s*.28,'#453b32');rect(c,x+s*.53,y+s*.54,s*.17,s*.28,'#453b32');rect(c,x+s*.23,y+s*.02,s*.56,s*.56,color);rect(c,x+s*.13,y+s*.1,s*.12,s*.42,color);rect(c,x+s*.77,y+s*.1,s*.12,s*.42,color);
  rect(c,x+s*.3,y-s*.35,s*.42,s*.39,o.kind==='monster'?'#a8aa78':'#e0b38c');rect(c,x+s*.27,y-s*.4,s*.49,s*.15,'#554236');rect(c,x+s*.4,y-s*.14,s*.07,s*.06,'#3d3934');rect(c,x+s*.59,y-s*.14,s*.07,s*.06,'#3d3934');
  if(o.type==='gate'){rect(c,x+s*.84,y-s*.65,s*.08,s*1.4,'#9d8358');polygon(c,[[x+s*.7,y-s*.58],[x+s*.88,y-s*.95],[x+s*1.04,y-s*.58]],'#d9c39a');}
  return;
 }
 if(o.kind==='fountain'){
  c.fillStyle='#817e72';c.beginPath();c.ellipse(x+s*.5,y+s*.58,s*1.1,s*.72,0,0,Math.PI*2);c.fill();c.fillStyle='#5b99a6';c.beginPath();c.ellipse(x+s*.5,y+s*.53,s*.86,s*.51,0,0,Math.PI*2);c.fill();rect(c,x+s*.41,y-s*.22,s*.18,s*.8,'#c7c2ab');return;
 }
 if(o.kind==='root'){rect(c,x+s*.06,y+s*.62,s*.88,s*.16,'#7b6443');rect(c,x+s*.55,y+s*.55,s*.12,s*.12,'#c8c3a4');return;}
 if(['stone','grave','altar'].includes(o.kind)){rect(c,x+s*.24,y-s*.2,s*.52,s*.98,'#9c9c8a');rect(c,x+s*.19,y+s*.63,s*.62,s*.2,'#66685e');return;}
 if(['painting','portrait','record','chronicle','shelf','notice'].includes(o.kind)){rect(c,x+s*.17,y-s*.08,s*.66,s*.83,'#59442f');rect(c,x+s*.24,y,s*.52,s*.65,'#c5af86');rect(c,x+s*.36,y+s*.1,s*.26,s*.31,'#746b63');return;}
 rect(c,x+s*.12,y+s*.22,s*.76,s*.62,'#97794f');rect(c,x+s*.2,y+s*.3,s*.6,s*.43,'#b29a6d');rect(c,x+s*.45,y+s*.21,s*.07,s*.61,'#6a5339');
}
export function drawCityField649(g,{TILE,drawParty}){
 const c=g.ctx,w=g.world,s=TILE*g.camera.z,p=(x,y)=>g.camera.world(x*TILE,y*TILE);
 c.imageSmoothingEnabled=false;rect(c,0,0,g.canvas.width,g.canvas.height,'#33382d');
 const top=g.camera.screen(0,0),bottom=g.camera.screen(g.canvas.width,g.canvas.height),minX=Math.max(0,Math.floor(top.x/TILE)-2),minY=Math.max(0,Math.floor(top.y/TILE)-2),maxX=Math.min(w.cols-1,Math.ceil(bottom.x/TILE)+2),maxY=Math.min(w.rows-1,Math.ceil(bottom.y/TILE)+2);
 for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
  const t=w.terrain[y][x],a=p(x,y);cityTile650(c,t,a.x,a.y,s,x,y);
 }
 const visible=o=>o.x+(o.w??1)>=minX-2&&o.x<=maxX+2&&o.y+(o.h??1)>=minY-2&&o.y<=maxY+2;
 const scene=[];
 for(const b of w.buildings)if(visible(b))scene.push({y:b.y+b.h,order:10,draw:()=>cityBuilding650(c,b,p(b.x,b.y),s)});
 for(const o of w.objects)if(visible(o))scene.push({y:o.y+.8,order:20,draw:()=>{const a=p(o.x,o.y);if(!cityProp650(c,o,a,s))prop(c,o,a,s)}});
 scene.push(...drawParty());scene.sort((a,b)=>a.y-b.y||a.order-b.order).forEach(o=>o.draw());
 // Only nearby public signs and residents are named. Hidden clues have no marker.
 for(const o of w.objects){if(!['door','exit','npc','gate'].includes(o.type)||!visible(o)||Math.hypot(o.x-g.player.rx,o.y-g.player.ry)>5.5)continue;const a=p(o.x,o.y);label(c,o.label,a.x+s*.5,a.y+(o.type==='door'||o.type==='exit'?.9:-.96)*s,s);}
 const mini=document.getElementById('miniMap');
 if(mini&&!mini.hidden&&g.miniPaint!==false){const mc=mini.getContext('2d'),m=Math.min(mini.width/w.cols,mini.height/w.rows),ox=(mini.width-w.cols*m)/2,oy=(mini.height-w.rows*m)/2;
  if(!g.cityMiniLayer||g.cityMiniLayer.width!==mini.width||g.cityMiniLayer.height!==mini.height){const layer=document.createElement('canvas');layer.width=mini.width;layer.height=mini.height;const lc=layer.getContext('2d');rect(lc,0,0,layer.width,layer.height,'#26382a');for(let y=0;y<w.rows;y++)for(let x=0;x<w.cols;x++)rect(lc,ox+x*m,oy+y*m,m,m,w.tiles[y][x]?'#544d40':w.terrain[y][x]==='grass'?'#63784a':'#b3a17e');g.cityMiniLayer=layer;}
  mc.drawImage(g.cityMiniLayer,0,0);rect(mc,ox+g.player.rx*m,oy+g.player.ry*m,Math.max(3,m),Math.max(3,m),'#7bffad');
 }
}
