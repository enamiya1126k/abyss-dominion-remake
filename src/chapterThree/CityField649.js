import {cityRememberPosition649,cityContact649,cityTarget649,cityInteract649,cityDistrict649} from './CityWorld649.js?v=city649';

// Keep the game's Entity, Camera, tap/pan/pinch input, pathfinder and party renderer.
// Only the town's terrain, interaction rules and room transitions differ.
export function mountCityField649(g,{canvas,Entity,Camera,findPath,bindInput,updateTrail,drawParty,TILE,run,onResult,onPosition,blocked=()=>false}){
 g.chapterTwo=true;g.world=run.world;g.player=new Entity(run.position.x,run.position.y);g.canvas=canvas;g.ctx=canvas.getContext('2d');g.camera=new Camera(canvas);g.running=true;g.paused=false;g.partyTrail=[];
 let frame=0,disposed=false,last=performance.now(),lastPaint=0,target=null;
 const busy=()=>blocked()||g.paused||disposed;
 function fit(){
  const rect=canvas.getBoundingClientRect(),ratio=Math.min(2,globalThis.devicePixelRatio||1);canvas.width=Math.max(1,Math.round(rect.width*ratio));canvas.height=Math.max(1,Math.round(rect.height*ratio));g.camera.z=Math.max(.55,Math.min(1.25,canvas.width/(TILE*13)));g.camera.clamp(g.world);
  const mini=document.getElementById('miniMap');if(mini){const r=mini.getBoundingClientRect();mini.width=Math.max(1,Math.round((r.width||170)*ratio));mini.height=Math.max(1,Math.round((r.height||170)*ratio));}
 }
 g.camera.reset(g.player.x*TILE,g.player.y*TILE);fit();const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(fit):null;observer?.observe(canvas);
 const persist=()=>{if(run.world===g.world)cityRememberPosition649(run,{x:g.player.x,y:g.player.y});};
 function contact(o){
  if(busy()||!o||run.world!==g.world)return false;
  persist();const result=cityInteract649(run,o);if(!result.ok)return false;
  target=null;g.player.setPath([]);onResult(result);return true;
 }
 g.chapterTwoTap=goal=>{
  if(busy())return;
  const o=cityTarget649(run,goal),destination=o?{x:o.x,y:o.y}:goal;
  if(!Number.isInteger(destination?.x)||!Number.isInteger(destination?.y)||g.world.tiles[destination.y]?.[destination.x]!==0)return;
  const route=findPath(g.world,g.player,destination),atDestination=g.player.x===destination.x&&g.player.y===destination.y;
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
 g.centerChapterTwo=()=>{g.camera.reset(g.player.rx*TILE,g.player.ry*TILE);fit();};
 g.saveChapterTwo=persist;
 g.disposeChapterTwo=()=>{if(disposed)return;disposed=true;cancelAnimationFrame(frame);observer?.disconnect();g.movableControlsResizeObserver?.disconnect();document.removeEventListener('keydown',keyboard);canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=null;persist();};
 frame=requestAnimationFrame(tick);return g;
}

// Temporary original town art; native monster sprites are drawn by the existing game.
const palette={grass:['#63784a','#6c8050','#758854'],road:['#b4a487','#b9aa8b','#aa9a7c'],plaza:['#c4b69a','#bcad92','#c9bba2'],wood:['#9a7651','#a47e58','#95704b'],foundation:['#645747','#6d5e4d','#71614e'],wall:['#4e5543','#515a47','#59604b']};
const roofs={church:'#647d83',library:'#79534c',forge:'#60564e',shop:'#8b6551',bakery:'#985c46',inn:'#795747',farm:'#69754c',memorial:'#69747a',house:'#82644f'};
function hash(x,y){return (Math.imul(x+17,1973)^Math.imul(y+31,9277))>>>0;}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h));}
function polygon(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function label(c,text,x,y,s){c.save();c.font='bold '+Math.max(10,Math.min(18,s*.24))+'px serif';c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#242018';c.lineWidth=3;c.strokeText(text,x,y);c.fillStyle='#fff3d5';c.fillText(text,x,y);c.restore();}
function building(c,b,p,s){
 const x=p.x,y=p.y,w=b.w*s,h=b.h*s;
 if(b.kind==='tree'){
  rect(c,x+s*.42,y-s*.1,s*.22,s*.95,'#74543a');polygon(c,[[x-s*.3,y+s*.22],[x-s*.45,y-s*.58],[x+s*.12,y-s*1.06],[x+s*.9,y-s*1.13],[x+s*1.4,y-s*.5],[x+s*1.2,y+s*.22]],'#38553a');
  polygon(c,[[x-s*.24,y-s*.35],[x+s*.15,y-s*.93],[x+s*.85,y-s*.98],[x+s*1.12,y-s*.52],[x+s*.68,y+s*.03]],'#577649');return;
 }
 if(['counter','shelf','altar'].includes(b.kind)){
  rect(c,x,y,w,h,'#694c37');rect(c,x+s*.08,y+s*.08,w-s*.16,h*.7,b.kind==='altar'?'#b3aaa0':'#9c754d');rect(c,x+s*.12,y+h*.67,w-s*.24,s*.12,'#4b392c');
  if(b.kind==='shelf')for(let i=0;i<9;i++)rect(c,x+s*.25+i*w/10,y+s*.2,w/15,h*.45,['#9d5649','#606e55','#c1a46a'][i%3]);return;
 }
 rect(c,x+s*.17,y+s*.18,w+s*.06,h+s*.12,'#3b3a2b55');
 rect(c,x,y+s*.48,w,h-s*.48,'#b5a084');rect(c,x+s*.17,y+s*.7,w-s*.34,h-s*.9,'#c5b294');
 rect(c,x,y+h-s*.35,w,s*.35,'#766b59');
 const roof=roofs[b.kind]??roofs.house;
 polygon(c,[[x-s*.23,y+s*1.2],[x+w*.5,y-s*.45],[x+w+s*.23,y+s*1.2],[x+w+s*.14,y+h-s*1.7],[x-s*.14,y+h-s*1.7]],roof);
 polygon(c,[[x+w*.5,y-s*.45],[x+w+s*.23,y+s*1.2],[x+w+s*.14,y+h-s*1.7],[x+w*.5,y+h-s*2]],'#443c3955');
 for(let j=0;j<5;j++)rect(c,x+s*.13,y+s*1.3+j*s*.36,w-s*.26,s*.055,'#372b2a44');
 rect(c,x-s*.13,y+h-s*1.73,w+s*.26,s*.15,'#4a4038');
 for(const dx of [.9,b.w-1.6]){rect(c,x+dx*s,y+h-s*1.16,s*.7,s*.63,'#645343');rect(c,x+(dx+.08)*s,y+h-s*1.08,s*.54,s*.46,'#aab9ae');rect(c,x+(dx+.32)*s,y+h-s*1.08,s*.07,s*.46,'#685746');}
 const dx=b.door.x-b.x;rect(c,x+dx*s+s*.08,y+h-s*1.12,s*.84,s*1.12,'#443a30');rect(c,x+dx*s+s*.2,y+h-s*.96,s*.6,s*.96,'#765843');rect(c,x+dx*s+s*.65,y+h-s*.4,s*.09,s*.09,'#dbc17c');
 label(c,b.label,x+w/2,y+h-s*.16,s);
 if(b.kind==='church'){rect(c,x+w*.45,y-s*.82,s*.2,s*.52,'#e5d3a9');rect(c,x+w*.36,y-s*.68,s*.56,s*.13,'#e5d3a9');}
}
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
  const t=w.terrain[y][x],a=p(x,y),v=hash(x,y),colors=palette[t]??palette.grass;rect(c,a.x,a.y,s+1,s+1,colors[v%3]);
  if(t==='road'||t==='plaza'){rect(c,a.x,a.y+s*.49,s,s*.035,'#6d624822');rect(c,a.x+s*(y%2?.25:.75),a.y,s*.035,s*.5,'#6d624822');}
  if(t==='wood')rect(c,a.x,a.y+s*.9,s,s*.06,'#5b423333');
  if(t==='grass'&&v%5===0){rect(c,a.x+s*.24,a.y+s*.58,s*.12,s*.06,'#435b3a');rect(c,a.x+s*.6,a.y+s*.22,s*.09,s*.06,'#8c9d63');}
 }
 const visible=o=>o.x+(o.w??1)>=minX-2&&o.x<=maxX+2&&o.y+(o.h??1)>=minY-2&&o.y<=maxY+2;
 const scene=[];
 for(const b of w.buildings)if(visible(b))scene.push({y:b.y+b.h,order:10,draw:()=>building(c,b,p(b.x,b.y),s)});
 for(const o of w.objects)if(visible(o))scene.push({y:o.y+.8,order:20,draw:()=>prop(c,o,p(o.x,o.y),s)});
 scene.push(...drawParty());scene.sort((a,b)=>a.y-b.y||a.order-b.order).forEach(o=>o.draw());
 const mini=document.getElementById('miniMap');
 if(mini&&!mini.hidden&&g.miniPaint!==false){const mc=mini.getContext('2d'),m=Math.min(mini.width/w.cols,mini.height/w.rows),ox=(mini.width-w.cols*m)/2,oy=(mini.height-w.rows*m)/2;
  if(!g.cityMiniLayer||g.cityMiniLayer.width!==mini.width||g.cityMiniLayer.height!==mini.height){const layer=document.createElement('canvas');layer.width=mini.width;layer.height=mini.height;const lc=layer.getContext('2d');rect(lc,0,0,layer.width,layer.height,'#26382a');for(let y=0;y<w.rows;y++)for(let x=0;x<w.cols;x++)rect(lc,ox+x*m,oy+y*m,m,m,w.tiles[y][x]?'#544d40':w.terrain[y][x]==='grass'?'#63784a':'#b3a17e');g.cityMiniLayer=layer;}
  mc.drawImage(g.cityMiniLayer,0,0);rect(mc,ox+g.player.rx*m,oy+g.player.ry*m,Math.max(3,m),Math.max(3,m),'#7bffad');
 }
}
