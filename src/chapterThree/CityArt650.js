// Original pixel-art atlas generated in memory. No remote images or shared assets.
// Geometry uses the same collision footprints as CityWorld649.
const P=16;
const terrainCache=new Map(),spriteCache=new Map();
const color={grass:['#566943','#65794b','#788957','#829361'],garden:['#4f6743','#617e49','#758c56','#93a66c'],road:['#867a65','#a2967d','#b5aa90','#c5b99c'],plaza:['#9b8b70','#b1a084','#c3b396','#d0c3a6'],market:['#8f8068','#aa997c','#bdac91','#c7b69a'],stone:['#817b6c','#9d9788','#b2ac9a','#c2bba9'],wood:['#71553e','#927050','#a9815c','#bc9970'],foundation:['#524b3e','#655b49','#746653','#938269'],wall:['#514a40','#655c4d','#827566','#a0927e'],carpet:['#68443c','#84574c','#a37055','#c0a36f']};
const roofs={church:['#354c56','#53717a','#789099'],library:['#593f37','#84584a','#a4775f'],forge:['#42454a','#626569','#85837b'],armory:['#475058','#667782','#8c979c'],jeweler:['#55445c','#776382','#9f829f'],exchange:['#57634d','#76816a','#a0a47a'],bakery:['#7c473b','#a7624e','#c58b6b'],shop:['#5b5246','#8b6b50','#b08d66'],inn:['#634a38','#8a6547','#b18760'],tavern:['#59443b','#79584b','#a57960'],farm:['#526044','#738052','#9a9c63'],memorial:['#454f55','#69777d','#929da0'],house:['#6d4f3e','#987154','#be9673']};
const names={forge:'weapon',armory:'armor',jeweler:'jewel',exchange:'coin',bakery:'bread',shop:'crate',inn:'bed',tavern:'mug',farm:'leaf',memorial:'book',library:'book',church:'cross'};
const interior=new Set(['counter','shelf','altar','pew','table','bed','weaponrack','armorrack','jewelcase','crates','barrels','oven','pen']);
function canvas(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a;}
function rnd(a,b){let n=(Math.imul(a+153,0x45d9f3b)^Math.imul(b+117,0x119de1f3))>>>0;n=Math.imul(n^(n>>>16),0x45d9f3b)>>>0;return ((n^(n>>>16))>>>0)/4294967296;}
function fill(c,x,y,w,h,k){if(w<=0||h<=0)return;c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
function line(c,x1,y1,x2,y2,k){c.strokeStyle=k;c.lineWidth=1;c.beginPath();c.moveTo(x1+.5,y1+.5);c.lineTo(x2+.5,y2+.5);c.stroke();}
function poly(c,points,k){c.fillStyle=k;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function stone(c,x,y,w,h,seed=0){
 fill(c,x,y,w,h,'#766d5d');
 for(let yy=0;yy<h;yy+=4)for(let xx=-((yy/4)%2)*4;xx<w;xx+=8){
  const sx=Math.max(0,xx),ex=Math.min(w,xx+7),height=Math.min(3,h-yy),v=Math.floor(rnd(xx+seed,yy+17)*4);
  fill(c,x+sx,y+yy,ex-sx,height,['#9f9280','#b5a58b','#bda98c','#a79b86'][v]);fill(c,x+sx,y+yy,ex-sx,1,'#d0bda04f');
 }
}
function sign(c,x,y,type){
 fill(c,x-6,y,13,10,'#352e27');fill(c,x-5,y+1,11,8,'#b6a17b');
 const ink='#584438',hi='#efe1b9';
 if(type==='weapon'){line(c,x-3,y+7,x+3,y+1,ink);line(c,x-4,y+4,x,y+8,ink);line(c,x-2,y+6,x+3,y+1,hi);}
 else if(type==='armor'){poly(c,[[x-4,y+2],[x+4,y+2],[x+3,y+6],[x,y+8],[x-3,y+6]],ink);fill(c,x-1,y+3,2,3,hi);}
 else if(type==='jewel'){poly(c,[[x-4,y+3],[x-2,y+1],[x+2,y+1],[x+4,y+3],[x,y+8]],'#746c93');line(c,x-2,y+2,x+1,y+2,hi);}
 else if(type==='coin'){fill(c,x-3,y+2,7,6,'#d2a448');fill(c,x,y+3,1,4,ink);}
 else if(type==='bread'){fill(c,x-4,y+3,8,4,'#b47842');fill(c,x-3,y+2,6,1,hi);for(let i=-2;i<4;i+=3)fill(c,x+i,y+3,1,2,ink);}
 else if(type==='book'){fill(c,x-4,y+2,9,6,ink);fill(c,x-3,y+3,3,4,hi);fill(c,x+1,y+3,3,4,hi);}
 else if(type==='cross'){fill(c,x-1,y+1,2,7,ink);fill(c,x-4,y+3,8,2,ink);}
 else if(type==='leaf'){poly(c,[[x-4,y+6],[x-3,y+2],[x+4,y+1],[x+2,y+6],[x-1,y+8]],'#577342');line(c,x-3,y+7,x+3,y+2,hi);}
 else{fill(c,x-4,y+3,8,4,ink);fill(c,x-3,y+3,6,2,hi);}
}
export function cityTile650(c,t,x,y,s,wx,wy){
 const variant=Math.floor(rnd(wx,wy)*12),key=t+':'+variant;
 let a=terrainCache.get(key);
 if(!a){a=canvas(P,P);const q=a.getContext('2d'),p=color[t]??color.grass;
  fill(q,0,0,P,P,p[1]);for(let i=0;i<20;i++){const xx=Math.floor(rnd(i,variant+19)*P),yy=Math.floor(rnd(i+39,variant)*P);fill(q,xx,yy,1+(i%3===0?1:0),1,p[i%4]);}
  if(['road','plaza','market','stone','wall','foundation'].includes(t)){
   const row=t==='plaza'?8:4;
   for(let yy=0;yy<P;yy+=row)for(let xx=-((yy/row)%2)*5;xx<P;xx+=10){const start=Math.max(0,xx),end=Math.min(P,xx+9);
    fill(q,start,yy,end-start,row-1,p[1+Math.floor(rnd(xx+variant,yy)*3)]);fill(q,start,yy,end-start,1,p[3]);fill(q,start,yy+row-1,end-start,1,p[0]);}
  }else if(t==='wood'){for(let yy=0;yy<P;yy+=5){fill(q,0,yy,P,1,p[0]);fill(q,0,yy+1,P,1,p[3]);}fill(q,variant%13,5,1,3,p[0]);}
  else if(t==='carpet'){fill(q,0,0,P,P,p[1]);for(let i=0;i<16;i+=4){fill(q,i,0,1,16,p[2]);fill(q,0,i,16,1,p[2]);}fill(q,6,6,4,4,p[3]);}
  else if(t==='garden'||t==='grass'){for(let i=0;i<6;i++){const xx=Math.floor(rnd(i,variant)*14),yy=Math.floor(rnd(i+20,variant)*13);fill(q,xx,yy+1,1,2,p[0]);fill(q,xx+1,yy,1,2,p[2]);}}
  terrainCache.set(key,a);
 }
 c.imageSmoothingEnabled=false;c.drawImage(a,Math.floor(x),Math.floor(y),Math.ceil(s)+1,Math.ceil(s)+1);
}
function tree(q,w,h,variant){
 const cx=w/2,base=h-3;fill(q,cx-5,base-3,13,4,'#2e3f2e88');fill(q,cx-2,base-15,5,15,'#6d4e34');fill(q,cx-1,base-15,1,14,'#b28b58');
 const colors=['#304a34','#45643c','#587b45','#73914d','#90a65f'];
 for(let i=0;i<38;i++){const a=rnd(i,variant)*Math.PI*2,r=Math.sqrt(rnd(i+99,variant))*13,xx=Math.round(cx+Math.cos(a)*r),yy=Math.round(base-21+Math.sin(a)*r*.78);fill(q,xx-3,yy-3,6,6,colors[Math.min(4,Math.floor((1-r/16)*3+rnd(i,variant+3)*2))]);}
 for(let i=0;i<18;i++){const xx=cx-10+Math.floor(rnd(i,variant+5)*20),yy=base-30+Math.floor(rnd(i+50,variant)*17);fill(q,xx,yy,2,1,'#9baa6b');}
}
function house(q,b,w,h,pad){
 const x=pad,y=pad+10,bw=b.w*P,bh=b.h*P,front=y+bh-25,colors=roofs[b.kind]??roofs.house;
 fill(q,x+5,y+7,bw+4,bh-3,'#24271c66');
 stone(q,x,front,bw,25,b.x);fill(q,x,front+23,bw,2,'#584c3b');
 // Individual pitched slate or clay roofs, cut eaves and weathered masonry.
 poly(q,[[x-3,front],[x-3,y+6],[x+bw/2,y-5],[x+bw+3,y+6],[x+bw+3,front]],colors[1]);
 poly(q,[[x+bw/2,y-5],[x+bw+3,y+6],[x+bw+3,front],[x+bw/2,front-6]],colors[0]);
 for(let yy=y+9;yy<front;yy+=5){fill(q,x-1,yy,bw+2,1,colors[0]);for(let xx=x+((yy%2)*4);xx<x+bw;xx+=9){fill(q,xx,yy+1,1,3,colors[0]);fill(q,xx+1,yy+1,4,1,colors[2]);}}
 fill(q,x-3,front-2,bw+6,3,'#44372e');fill(q,x-2,front-3,bw+4,1,colors[2]);
 const door=pad+(b.door.x-b.x)*P;
 fill(q,door+1,front+6,14,18,'#483c32');fill(q,door+3,front+7,10,16,'#805b3e');fill(q,door+7,front+7,1,16,'#b18a59');fill(q,door+11,front+15,2,2,'#d6b968');fill(q,door,front+23,16,2,'#d0b99a');
 for(let xx=x+9;xx<x+bw-8;xx+=23){if(Math.abs(xx-(door+8))<15)continue;fill(q,xx-1,front+5,13,13,'#57493b');fill(q,xx+1,front+6,9,9,b.kind==='church'?'#738da3':'#9dabb0');fill(q,xx+5,front+6,1,9,'#52493f');fill(q,xx+1,front+10,9,1,'#52493f');fill(q,xx-2,front+18,15,2,'#cfbba1');}
 if(['house','inn','tavern','farm','bakery'].includes(b.kind)){const chimney=x+bw-20;stone(q,chimney,y+10,11,17,5);fill(q,chimney-1,y+8,13,3,'#54463a');}
 if(b.kind==='church'){
  const mid=x+bw/2;stone(q,mid-12,y-12,24,29,11);poly(q,[[mid-15,y-12],[mid,y-28],[mid+15,y-12]],colors[0]);fill(q,mid-1,y-35,3,10,'#ddc791');fill(q,mid-5,y-32,11,2,'#ddc791');fill(q,mid-4,y-8,8,12,'#342e35');fill(q,mid-2,y-6,4,8,'#b68b62');
 }
 if(b.kind==='forge'||b.kind==='bakery'){stone(q,x+8,y+13,13,18,2);fill(q,x+6,y+11,17,3,'#57463b');fill(q,x+12,y+13,6,1,'#322b27');}
 if(b.kind==='memorial'||b.kind==='library'){for(let xx=x+3;xx<x+bw;xx+=24){fill(q,xx,front+1,3,22,'#d4c2a3');fill(q,xx+3,front+1,1,22,'#897c65');}}
 if(['shop','jeweler','exchange','bakery'].includes(b.kind)){for(let xx=x+2;xx<x+bw-2;xx+=7)fill(q,xx,front+1,6,4,xx%14<7?'#b98c68':'#d2bb98');}
 if(names[b.kind])sign(q,Math.min(x+bw-10,door+23),front+3,names[b.kind]);
}
function furniture(q,b,w,h,pad){
 const x=pad,y=pad+12,bw=b.w*P,bh=b.h*P,base=y+bh;
 fill(q,x+2,y+4,bw,bh,'#39291e66');fill(q,x,y,bw,bh,'#664a35');fill(q,x+1,y+1,bw-2,bh-3,'#a27b52');fill(q,x+2,y+2,bw-4,2,'#c5a579');fill(q,x,base-4,bw,4,'#513b2c');
 if(b.kind==='shelf'||b.kind==='weaponrack'||b.kind==='armorrack'){
  fill(q,x+2,y+3,bw-4,bh-8,'#453629');
  for(let i=5;i<bw-3;i+=5){const k=['#aa6550','#76836c','#c2a06e','#7c6572'][Math.floor(i/5)%4];if(b.kind==='shelf'){fill(q,x+i,y+4,3,Math.max(4,bh/2-4),k);fill(q,x+i,y+bh/2+1,3,Math.max(4,bh/2-7),k);}else if(b.kind==='weaponrack'){line(q,x+i,y+bh-8,x+i+2,y+4,'#d1d0bd');fill(q,x+i-2,y+bh-11,6,2,'#88704d');}else{fill(q,x+i-1,y+7,4,Math.max(5,bh-17),'#929d9a');}}
  fill(q,x+2,y+bh/2,bw-4,2,'#b08a5c');
 }else if(b.kind==='altar'){
  stone(q,x,y,bw,bh,11);fill(q,x+3,y+2,bw-6,4,'#e0cfaa');fill(q,x+bw/2-3,y-8,6,9,'#c8c3a8');fill(q,x+bw/2-1,y-12,2,5,'#e8d6a1');
 }else if(b.kind==='pew'){fill(q,x+1,y+2,bw-2,5,'#634630');fill(q,x+1,y+8,bw-2,2,'#d0a36e');}
 else if(b.kind==='bed'){fill(q,x+3,y+2,bw-6,bh-7,'#a6a18a');fill(q,x+4,y+4,bw-8,8,'#e1d9c0');fill(q,x+3,y+13,bw-6,bh-17,'#798674');fill(q,x+6,y+14,bw-12,2,'#b6bb95');}
 else if(b.kind==='oven'){stone(q,x,y,bw,bh,9);fill(q,x+bw/2-8,y+bh-19,16,13,'#3f2f25');fill(q,x+bw/2-5,y+bh-11,10,4,'#ba7649');}
 else if(b.kind==='jewelcase'){fill(q,x+3,y+4,bw-6,bh-10,'#50505c');for(let i=6;i<bw-4;i+=10){fill(q,x+i,y+7,4,4,['#b4b0d5','#97bdb6','#c2aa67'][i%3]);fill(q,x+i+1,y+7,2,1,'#eee6cf');}}
 else if(b.kind==='crates'||b.kind==='barrels'){for(let i=4;i<bw-7;i+=13){fill(q,x+i,y+3,10,bh-9,'#75563b');fill(q,x+i+2,y+4,6,bh-11,'#ac8452');fill(q,x+i,y+7,10,2,'#4f4232');}}
 else if(b.kind==='pen'){fill(q,x+2,y+2,bw-4,bh-5,'#70814b');for(let i=0;i<bw;i+=5){fill(q,x+i,y,2,6,'#b99a69');fill(q,x+i,base-7,2,7,'#b99a69');}}
 else if(b.kind==='table'){for(let i=6;i<bw-4;i+=18){fill(q,x+i,y+4,6,4,'#bcb19a');fill(q,x+i+2,y+5,2,2,'#877355');}}
}
function scenery(q,b,w,h,pad){
 const x=pad,y=pad+12,bw=b.w*P,bh=b.h*P;
 if(b.kind==='tree'){tree(q,w,h,b.variant??0);return;}
 if(b.kind==='flowers'){fill(q,x,y+4,bw,bh-5,'#3e5633');for(let i=0;i<15;i++){const xx=x+Math.floor(rnd(i,b.x??1)*(bw-2)),yy=y+3+Math.floor(rnd(i,b.y??2)*9);fill(q,xx,yy,2,3,'#80954c');fill(q,xx,yy,2,1,['#d5c585','#be8f87','#c0a8bf'][i%3]);}return;}
 if(b.kind==='bench'){fill(q,x+2,y+5,bw-4,3,'#684d37');fill(q,x+2,y+9,bw-4,4,'#af8658');fill(q,x+4,y+12,2,4,'#564637');fill(q,x+bw-6,y+12,2,4,'#564637');return;}
 if(b.kind==='lamp'){fill(q,x+6,y-8,3,22,'#5b5548');fill(q,x+4,y-12,7,7,'#b3a174');fill(q,x+5,y-11,5,5,'#e4cb91');fill(q,x+3,y-13,9,2,'#5c5141');return;}
 if(b.kind==='stall'){fill(q,x+1,y+3,bw-2,bh-1,'#795b3c');for(let i=0;i<bw;i+=5)fill(q,x+i,y-8,5,10,i%10===0?['#a7634e','#6c8478','#80728c'][b.variant??0]:'#dbc5a0');fill(q,x,y+2,bw,2,'#594a38');for(let i=4;i<bw-3;i+=6)fill(q,x+i,y+6,4,4,['#b6a76d','#a76a4d','#809161'][i%3]);return;}
 if(b.kind==='basin'){fill(q,x+2,y+3,bw-4,bh-4,'#77796e');fill(q,x+5,y+6,bw-10,bh-10,'#6d9ca0');fill(q,x+8,y+8,bw-16,2,'#a9c3bd');fill(q,x+bw/2-3,y+4,6,bh-11,'#bcb7a0');return;}
 if(b.kind==='gatepost'||b.kind==='gravestone'){stone(q,x+2,y-5,bw-4,bh+3,3);fill(q,x+1,y-6,bw-2,2,'#c7bba1');return;}
 furniture(q,b,w,h,pad);
}
export function cityBuilding650(c,b,p,s){
 const key=[b.id,b.kind,b.w,b.h,b.variant??0,b.x,b.y,b.door?.x].join(':');let a=spriteCache.get(key);
 const pad=16,top=40,w=b.w*P+pad*2,h=b.h*P+top+pad;
 if(!a){a=canvas(w,h);const q=a.getContext('2d');q.imageSmoothingEnabled=false;q.save();q.translate(0,top-pad-12);
  if(b.door)house(q,b,w,h,pad);
  else if(interior.has(b.kind))furniture(q,b,w,h,pad);
  else scenery(q,b,w,h,pad);
  q.restore();spriteCache.set(key,a);
 }
 c.imageSmoothingEnabled=false;c.drawImage(a,Math.floor(p.x-pad*s/P),Math.floor(p.y-top*s/P),Math.ceil(w*s/P),Math.ceil(h*s/P));
}
export function cityProp650(c,o,p,s){
 if(o.type==='door'||o.type==='exit')return false;
 if(!['npc','gate'].includes(o.type))return false;
 const key='npc:'+o.kind+':'+(o.variant??0)+':'+o.type;let a=spriteCache.get(key);
 if(!a){a=canvas(24,32);const q=a.getContext('2d'),v=o.variant??0,coat=['#85574a','#6b8272','#766780','#a18456','#536b85'][v%5],skin=o.kind==='monster'?'#b1b18a':'#ddb28b';
  fill(q,5,28,14,2,'#312b2355');fill(q,7,24,4,5,'#443c33');fill(q,13,24,4,5,'#443c33');fill(q,6,14,12,11,'#4e423b');fill(q,7,14,10,10,coat);fill(q,5,15,3,8,coat);fill(q,16,15,3,8,coat);fill(q,9,21,6,2,'#c2a67b');fill(q,8,6,9,8,skin);fill(q,7,4,11,4,'#5a493e');fill(q,7,7,2,5,'#5a493e');fill(q,10,10,1,1,'#42362f');fill(q,15,10,1,1,'#42362f');fill(q,10,13,5,1,'#b08166');
  if(o.kind==='monster'){fill(q,5,3,3,6,'#a09a72');fill(q,17,3,3,6,'#a09a72');fill(q,8,14,8,2,'#899267');}
  if(o.type==='gate'){fill(q,4,7,16,3,'#b5a68a');fill(q,19,2,2,25,'#a88c59');fill(q,17,0,6,4,'#ddd1ac');}
  spriteCache.set(key,a);
 }
 c.imageSmoothingEnabled=false;c.drawImage(a,p.x-s*.24,p.y-s*.91,s*1.48,s*1.97);return true;
}
