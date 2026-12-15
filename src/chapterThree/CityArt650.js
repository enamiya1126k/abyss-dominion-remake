import {drawRegionalGround697,regionalFacadeSpec697,regionalFurnitureSpec699,regionalFurnitureRect699,regionalNPCSpec699} from './RegionalCityPolish697.js';
// Chapter III city-only textures and bounded raster ground cache.
// Geometry uses the same collision footprints as CityWorld649.
const P=16;
const terrainCache=new Map(),spriteCache=new Map();
// Keep the enlarged atlases bounded on mobile; evict oldest art, never world data.
const TERRAIN_CACHE_LIMIT658=512,SPRITE_CACHE_LIMIT658=96;
function cacheRead658(cache,key){if(!cache.has(key))return undefined;const value=cache.get(key);cache.delete(key);cache.set(key,value);return value;}
function cacheWrite658(cache,key,value,limit){cache.delete(key);cache.set(key,value);while(cache.size>limit)cache.delete(cache.keys().next().value);}
const color={grass:['#566943','#65794b','#788957','#829361'],garden:['#4f6743','#617e49','#758c56','#93a66c'],road:['#867a65','#a2967d','#b5aa90','#c5b99c'],plaza:['#9b8b70','#b1a084','#c3b396','#d0c3a6'],market:['#8f8068','#aa997c','#bdac91','#c7b69a'],stone:['#817b6c','#9d9788','#b2ac9a','#c2bba9'],wood:['#71553e','#927050','#a9815c','#bc9970'],foundation:['#524b3e','#655b49','#746653','#938269'],wall:['#514a40','#655c4d','#827566','#a0927e'],carpet:['#68443c','#84574c','#a37055','#c0a36f']};
const roofs={church:['#354c56','#53717a','#789099'],library:['#593f37','#84584a','#a4775f'],forge:['#42454a','#626569','#85837b'],armory:['#475058','#667782','#8c979c'],jeweler:['#55445c','#776382','#9f829f'],exchange:['#57634d','#76816a','#a0a47a'],bakery:['#803e2b','#b85c3d','#df9460'],shop:['#6d4230','#a6663b','#d39c64'],inn:['#35516d','#4c7396','#86a6bf'],tavern:['#703b32','#a44d3b','#cc8260'],farm:['#526044','#738052','#9a9c63'],memorial:['#454f55','#69777d','#929da0'],house:['#703f2b','#ab5b36','#d68c52'],guidehall:['#3e5963','#577f89','#8da5a4'],guardhall:['#59413a','#826051','#b48f73']};
const names={forge:'weapon',armory:'armor',jeweler:'jewel',exchange:'coin',bakery:'bread',shop:'crate',inn:'bed',tavern:'mug',farm:'leaf',memorial:'book',library:'book',church:'cross',guidehall:'book',guardhall:'armor'};
const interior=new Set(['counter','shelf','altar','pew','table','bed','weaponrack','armorrack','jewelcase','crates','barrels','oven','pen','forge']);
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
 else if(type==='mug'){mug658(c,x-3,y+2,true);}
 else if(type==='bed'){fill(c,x-4,y+2,8,5,'#655341');fill(c,x-3,y+3,3,2,hi);fill(c,x,y+3,3,3,'#826971');}
 else if(type==='coin'){fill(c,x-3,y+2,7,6,'#d2a448');fill(c,x,y+3,1,4,ink);}
 else if(type==='bread'){fill(c,x-4,y+3,8,4,'#b47842');fill(c,x-3,y+2,6,1,hi);for(let i=-2;i<4;i+=3)fill(c,x+i,y+3,1,2,ink);}
 else if(type==='book'){fill(c,x-4,y+2,9,6,ink);fill(c,x-3,y+3,3,4,hi);fill(c,x+1,y+3,3,4,hi);}
 else if(type==='cross'){fill(c,x-1,y+1,2,7,ink);fill(c,x-4,y+3,8,2,ink);}
 else if(type==='leaf'){poly(c,[[x-4,y+6],[x-3,y+2],[x+4,y+1],[x+2,y+6],[x-1,y+8]],'#577342');line(c,x-3,y+7,x+3,y+2,hi);}
 else{fill(c,x-4,y+3,8,4,ink);fill(c,x-3,y+3,6,2,hi);}
}
// 32px source tiles retain the same world scale. Room palettes are visual only.
const TILE_PIXELS658=32;
const roomPalettes658=Object.freeze({
 north_avenue:{wood:['#344b4b','#687e76','#91a18a','#c4c4a0'],carpet:['#32474d','#4f727c','#88a1a2','#d2c29b']},
 south_avenue:{stone:['#4b413b','#83776b','#a79b88','#c5b49b'],carpet:['#443333','#764b44','#a77c64','#d5b88c']},
 church:{stone:['#514d56','#8b8990','#a7a2a5','#c9c0ad'],carpet:['#382a49','#653957','#a07866','#cfb77e']},
 library:{wood:['#41372b','#785b40','#a48156','#c5a376']},
 weapon:{stone:['#363c3c','#666c68','#8a8c80','#aaab97']},
 armor:{wood:['#3e3832','#6f5c49','#9a7d60','#b6a087']},
 accessory:{stone:['#514754','#847988','#a69ca5','#d0c4bb'],carpet:['#3a2948','#5a3c70','#9775a4','#d2ad72']},
 exchange:{wood:['#413827','#796045','#a48a5b','#c5ab7b']},
 west_market:{wood:['#53402d','#916943','#b18a59','#d0af80']},
 east_market:{wood:['#3d4035','#706a4f','#9e9169','#c1b485']},
 residence_w:{wood:['#4f3b2e','#856547','#a98a65','#c6a983'],carpet:['#4b3334','#80514c','#ac7a64','#d6b988']},
 residence_e:{wood:['#3e4538','#746f50','#9c9369','#c5b786']},
 inn:{wood:['#514031','#8c6845','#af895d','#cfaf80']},
 tavern:{wood:['#372c25','#6b503a','#96714b','#bf995f']},
 nursery:{garden:['#354d37','#56774c','#75935d','#9bb078']},
 memorial:{stone:['#343d45','#626b71','#90999d','#b9b9a7'],carpet:['#34313d','#534450','#88716c','#bca677']}
});
const outdoorPalette667=Object.freeze({grass:['#386030','#598a3d','#6d9c45','#91b35b'],garden:['#345a34','#578343','#719e4b','#9eb763'],road:['#a39276','#c7b69a','#d2c4a9','#e1d2b6'],plaza:['#a8997c','#cfc0a1','#d9cbb0','#e9dbbd'],market:['#9e8b70','#c5b394','#d1c0a0','#e0cbaa'],stone:['#8d8171','#b7ae9b','#c6bdaa','#dfd4bc']});
export function cityArtPalette658(terrain,room=null){return roomPalettes658[room]?.[terrain]??(!room?outdoorPalette667[terrain]:null)??color[terrain]??color.grass;}
export function cityTile650(c,t,x,y,s,wx,wy,room=null){
 const variant=Math.floor(rnd(wx,wy)*24),phase=((wx%4)+4)%4,key=[t,room??'outside',variant,phase,wy%2].join(':');
 let a=cacheRead658(terrainCache,key);
 if(!a){
  const n=TILE_PIXELS658;a=canvas(n,n);const q=a.getContext('2d'),p=cityArtPalette658(t,room);
  fill(q,0,0,n,n,p[1]);
  if(['road','plaza','market','stone','wall','foundation'].includes(t)){
   const row=8,brick=!room&&['road','plaza','market'].includes(t)?16:t==='stone'&&room?16:t==='plaza'?16:12;
   for(let yy=0;yy<n;yy+=row){
    const offset=((Math.floor((wy*n+yy)/row)%2)*Math.floor(brick/2)+phase*n)%brick;
    for(let xx=-offset;xx<n;xx+=brick){
     const start=Math.max(0,xx),end=Math.min(n,xx+brick-1),w=end-start;if(w<=0)continue;
     const tone=p[1+Math.floor(rnd(wx*37+xx+variant,wy*31+yy)*3)];
     fill(q,start,yy+1,w,row-2,tone);fill(q,start,yy+1,w,1,p[3]);fill(q,start,yy+row-2,w,1,p[0]);
     if(xx>=0)fill(q,start,yy+2,1,row-3,p[2]);
     for(let k=0;k<3;k++){const gx=start+Math.floor(rnd(k+xx,yy+variant)*w),gy=yy+2+Math.floor(rnd(k+variant,xx+yy)*Math.max(1,row-4));fill(q,gx,gy,1+(k%2),1,k===0?p[0]:p[2]);}
    }
   }
   if(t==='wall'){fill(q,0,n-3,n,3,p[0]);fill(q,0,n-4,n,1,p[2]);}
   if(t==='plaza'&&(wx+wy)%7===0){fill(q,15,15,2,2,'#a28c69');}
  }else if(t==='rail'||t==='mine_floor'||t==='rock'||t==='mine_gate'){
   fill(q,0,0,n,n,t==='rock'?'#4a413a':t==='mine_gate'?'#393e3e':'#82735c');
   for(let i=0;i<36;i++){const x=Math.floor(rnd(i+variant,wy+3)*n),y=Math.floor(rnd(wx+23,i+variant)*n);fill(q,x,y,1+(i%4===0?3:1),1,['#594d40','#9d8a6e','#aa9875','#655c50'][i%4]);}
   if(t==='rail'){for(let y=1;y<n;y+=8){fill(q,0,y,n,3,'#4c3d30');fill(q,0,y,n,1,'#a48458');}for(const x of [Math.floor(n*.30),Math.floor(n*.68)]){fill(q,x,0,3,n,'#343f43');fill(q,x+1,0,1,n,'#d5c8ab');}}
   else if(t==='rock'){for(let i=0;i<4;i++){const x=(i*9+variant)%n,y=(i*7+phase)%n;fill(q,x,y,5,3,'#6c5d4c');fill(q,x+1,y,3,1,'#ae9975');}}
   else if(t==='mine_gate'){for(let x=2;x<n;x+=8){fill(q,x,0,4,n,'#1d252c');fill(q,x+1,0,2,n,'#8e9690');}fill(q,0,Math.floor(n*.42),n,6,'#ad8242');for(let x=0;x<n;x+=8)fill(q,x,Math.floor(n*.42),4,6,'#343239');}
  }else if(t==='water'){
   fill(q,0,0,n,n,'#285d77');for(let j=0;j<n;j+=8){const off=(wx*11+wy*7+j*3)%16;fill(q,0,j,n,2,'#306e87');for(let i=-off;i<n;i+=17){const start=Math.max(0,i),end=Math.min(n,i+10);if(end>start){fill(q,start,j+2,end-start,1,'#4a93a7');fill(q,start,j+3,Math.max(1,end-start-3),1,'#3b8198');}}}if((wx+wy)%5===0)fill(q,4+(wx%4),19,9,1,'#91cbd1');
  }else if(t==='wood'){
   for(let yy=0;yy<n;yy+=8){
    const tone=p[1+Math.floor(rnd(variant+yy,wx)*2)];fill(q,0,yy+1,n,6,tone);fill(q,0,yy, n,1,p[0]);fill(q,0,yy+1,n,1,p[3]);
    const seam=((wx*7+wy*3+yy*5)%29+29)%29;fill(q,seam,yy+1,1,7,p[0]);
    for(let k=0;k<4;k++){const gx=Math.floor(rnd(variant+k,yy+11)*25),gy=yy+2+k%4;fill(q,gx,gy,Math.min(n-gx,3+Math.floor(rnd(k,variant+yy)*7)),1,k%3===0?p[3]:p[0]+'55');}
   }
  }else if(t==='carpet'){
   fill(q,0,0,n,n,p[1]);for(let j=0;j<n;j+=2)for(let i=0;i<n;i+=2)if((i+j)%4===0)fill(q,i,j,1,1,p[2]+'55');
   for(const [cx,cy] of [[8,8],[24,24]]){poly(q,[[cx,cy-6],[cx+6,cy],[cx,cy+6],[cx-6,cy]],p[2]);poly(q,[[cx,cy-4],[cx+4,cy],[cx,cy+4],[cx-4,cy]],p[0]);fill(q,cx-1,cy-1,2,2,p[3]);}
   fill(q,0,0,n,1,p[0]);fill(q,0,n-1,n,1,p[0]);
  }else{
   for(let i=0;i<45;i++){const xx=Math.floor(rnd(i+variant,wy+19)*n),yy=Math.floor(rnd(i+39,variant)*n);fill(q,xx,yy,1+(i%4===0?1:0),1,p[i%4]);}
   for(let i=0;i<10;i++){const xx=Math.floor(rnd(i,variant)*30),yy=Math.floor(rnd(i+20,variant)*28);fill(q,xx,yy+1,1,3,p[0]);fill(q,xx+1,yy,1,2,p[2]);if(i%5===0)fill(q,xx+2,yy,1,1,p[3]);}
  }
  cacheWrite658(terrainCache,key,a,TERRAIN_CACHE_LIMIT658);
 }
 c.imageSmoothingEnabled=false;c.drawImage(a,Math.floor(x),Math.floor(y),Math.ceil(s)+1,Math.ceil(s)+1);
}

// Build667: composite reusable static ground images in 8x8 chunks.
// Keep native world geometry authoritative. High resolution is bounded to
// 32 chunks; zoomed-out views use at most 81 smaller chunks.
const GROUND_CHUNK667=8;
export function createCityGround667(){return {world:null,source:0,revision:'',chunks:new Map()};}
// Generated facade images do not fill their rectangular collision footprints.
 // Paint grass under those footprints instead of showing a floating dark slab.
 // Keep all w.tiles/w.terrain data, pathfinding, and door positions unchanged.
 // Build673: precompute the visual footprint of generated buildings once per
 // immutable outdoor map. A WeakMap releases masks when a GM run is discarded.
 const cityFoundationMasks673=new WeakMap();
 function cityFoundationMask673(w){
  const buildings=w.buildings??[];
  let cached=cityFoundationMasks673.get(w);
  if(cached?.buildings===buildings&&cached.length===buildings.length&&cached.cols===w.cols&&cached.rows===w.rows)return cached.mask;
  const mask=new Uint8Array(w.cols*w.rows);
  for(const b of buildings){
   if(!b.door||!(cityGeneratedSprite667(b)||cityOutdoorAtlasSpec670(b)))continue;
   for(let y=Math.max(0,b.y);y<Math.min(w.rows,b.y+b.h);y++)for(let x=Math.max(0,b.x);x<Math.min(w.cols,b.x+b.w);x++)mask[y*w.cols+x]=1;
  }
  cityFoundationMasks673.set(w,{buildings,length:buildings.length,cols:w.cols,rows:w.rows,mask});
  return mask;
 }
 export function cityGroundTerrain668(w,x,y){
  const t=w.terrain[y]?.[x];
  if(t!=='foundation'||w.indoors||w.interiorId)return t;
  if(!Number.isInteger(w.cols)||!Number.isInteger(w.rows))return w.buildings?.some(b=>b.door&&(cityGeneratedSprite667(b)||cityOutdoorAtlasSpec670(b))&&x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)?'grass':t;
  return cityFoundationMask673(w)[y*w.cols+x]?'grass':t;
 }

// Build669: three 240x80 WebP atlas strips containing nine generated assets.
// Each source strip is loaded lazily only in the GM city. No network dependency
// outside the game's own files; original pixel art remains a safe fallback.
const cityAtlasImages669=new Map();
export const CITY_ATLAS_ASSETS669=Object.freeze(['terrain','furniture-a','furniture-b']);
function cityAtlasImage669(name){
 if(typeof Image!=='function'||!CITY_ATLAS_ASSETS669.includes(name))return null;
 if(!cityAtlasImages669.has(name)){
  const img=new Image();img.decoding='async';
  cityAtlasImages669.set(name,img);
  img.src=new URL('../../assets/chapter-three/aurecia669/'+name+'.webp',import.meta.url).href;
 }
 const img=cityAtlasImages669.get(name);
 return img.complete&&img.naturalWidth===240&&img.naturalHeight===80?img:null;
}
const CITY_TEXTURE_COLUMNS669=Object.freeze({grass:0,garden:0,road:1,plaza:1,market:1,stone:1,wood:2});
export function cityTextureRect669(terrain,wx,wy){
 if(!Object.hasOwn(CITY_TEXTURE_COLUMNS669,terrain))return null;
 const mx=((wx%2)+2)%2,my=((wy%2)+2)%2;
 return [CITY_TEXTURE_COLUMNS669[terrain]*80+mx*40,my*40,40,40];
}
export function cityGroundRevision669(w,atlasReady){return String(Boolean(w.archiveOpen))+':'+String(Boolean(w.prayerOpen665))+':'+String(Boolean(atlasReady))+(w.region688==='granbel'?':mine:'+String(Boolean(w.mineOpened688)):'')+(w.region689==='mercadia'?':trade:'+String(Boolean(w.tradeOpened689)):'')+(w.region690==='valdia'?':history:'+String(Boolean(w.historyOpened690)):'');}
function drawCityTexture669(q,img,t,wx,wy,x,y,s,room){
 const r=cityTextureRect669(t,wx,wy);if(!r||!img)return false;
 fill(q,x,y,s,s,cityArtPalette658(t,room)[1]);
 q.imageSmoothingEnabled=false;q.drawImage(img,...r,x,y,s,s);
 // Preserve subtle room-specific tones without washing out the source detail.
 if(room)fill(q,x,y,s,s,cityArtPalette658(t,room)[1]+'22');
 else if(t==='market'||t==='plaza')fill(q,x,y,s,s,cityArtPalette658(t,room)[1]+'18');
 return true;
}
const CITY_FURNITURE669=Object.freeze({
 bed:Object.freeze({atlas:'furniture-a',rect:[9,1,61,78],maxWidth:4,heightExtra:.35}),
 shelf:Object.freeze({atlas:'furniture-a',rect:[81,1,77,78],maxWidth:3.2,heightExtra:1.15}),
 table:Object.freeze({atlas:'furniture-a',rect:[161,14,78,65],maxWidth:4,heightExtra:.35}),
 counter:Object.freeze({atlas:'furniture-b',rect:[1,16,78,63],maxWidth:4.8,heightExtra:.5}),
 altar:Object.freeze({atlas:'furniture-b',rect:[83,1,74,78],maxWidth:6,heightExtra:1.15}),
 crates:Object.freeze({atlas:'furniture-b',rect:[161,9,78,70],maxWidth:3.2,heightExtra:.4})
});
export function cityFurnitureSpec669(b){
 if(!b.room658||b.door)return null;
 const key=b.kind==='barrels'?'crates':b.kind;
 return Object.hasOwn(CITY_FURNITURE669,key)?CITY_FURNITURE669[key]:null;
}
export function cityFurnitureLayout669(b,p,s){
 const spec=cityFurnitureSpec669(b);if(!spec||!(s>0)||!(b.w>0)||!(b.h>0))return [];
 const count=b.kind==='altar'||b.kind==='bed'?1:Math.max(1,Math.ceil(b.w/spec.maxWidth));
 const segment=b.w/count,dw=segment*s*.96,dh=Math.min((b.h+spec.heightExtra)*s,Math.max(b.h*s*.74,dw*spec.rect[3]/spec.rect[2]));
 const bottom=p.y+(b.h-.06)*s;
 return Array.from({length:count},(_,i)=>({x:p.x+(i+.5)*segment*s-dw/2,y:bottom-dh,w:dw,h:dh}));
}
function drawCityFurniture669(c,b,p,s){
 const spec=cityFurnitureSpec669(b);if(!spec)return false;
 const img=cityAtlasImage669(spec.atlas);if(!img)return false;
 const rects=cityFurnitureLayout669(b,p,s);if(!rects.length)return false;
 c.imageSmoothingEnabled=false;
 for(const r of rects){
  c.save();c.fillStyle='rgba(30,23,18,.20)';c.beginPath();c.ellipse(r.x+r.w/2,r.y+r.h-s*.12,r.w*.47,s*.20,0,0,Math.PI*2);c.fill();c.restore();
  c.drawImage(img,...spec.rect,r.x,r.y,r.w,r.h);
 }
 return true;
}

// Build672: generated decorations, specialist fixtures, wall panels and full rugs.
export const CITY_DETAIL_ATLASES672=Object.freeze(['detail-0','detail-1','detail-2','detail-3']);
const CITY_DETAIL_SPECS672=Object.freeze(Object.fromEntries(Object.entries({
 flowers:[0,2,17,60,45],bench:[0,66,17,60,45],gravestone:[0,130,2,59,60],gatepost:[0,210,2,27,60],
 pew:[1,2,16,60,46],forge:[1,68,2,55,60],weaponrack:[1,133,2,53,60],armorrack:[1,199,2,50,60],
 jewelcase:[2,5,2,54,60],oven:[2,66,2,60,60],pen:[2,130,4,60,58],crates:[2,194,9,60,53],
 'stone-wall':[3,0,0,64,64],'red-carpet':[3,64,0,64,64],'blue-carpet':[3,128,0,64,64],'wood-wall':[3,192,0,64,64]
}).map(([kind,[i,...rect]])=>[kind,Object.freeze({atlas:CITY_DETAIL_ATLASES672[i],rect:Object.freeze(rect)})])));
const cityDetailImages672=new Map(),cityCarpetBounds672=new WeakMap();
const CITY_OUTSIDE_DETAILS672=new Set(['flowers','bench','gravestone','gatepost']);
const CITY_INSIDE_DETAILS672=new Set(['flowers','pew','forge','weaponrack','armorrack','jewelcase','oven','pen','crates','barrels']);
const CITY_WOOD_WALLS672=new Set(['library','armor','exchange','west_market','east_market','residence_w','residence_e','inn','tavern','nursery','north_avenue']);
function cityDetailImage672(name){
 if(typeof Image!=='function'||!CITY_DETAIL_ATLASES672.includes(name))return null;
 if(!cityDetailImages672.has(name)){
  const img=new Image();img.decoding='async';cityDetailImages672.set(name,img);
  img.src=new URL('../../assets/chapter-three/aurecia672/'+name+'.webp',import.meta.url).href;
 }
 const img=cityDetailImages672.get(name);
 return img.complete&&img.naturalWidth===256&&img.naturalHeight===64?img:null;
}
export function cityDetailSpec672(b){
 if(!b||b.door)return null;
 if(!(b.room658?CITY_INSIDE_DETAILS672:CITY_OUTSIDE_DETAILS672).has(b.kind))return null;
 // Keep the previous crate artwork for some storage groups, and use the new
 // artwork for barrels and alternate crate groups rather than removing old art.
 if(b.room658&&b.kind==='crates'&&b.variant!==1)return null;
 const kind=b.kind==='barrels'?'crates':b.kind;
 return CITY_DETAIL_SPECS672[kind]??null;
}
export function cityDetailLayout672(b,p,s){
 const spec=cityDetailSpec672(b);if(!spec||!(s>0)||!(b.w>0)||!(b.h>0))return [];
 const [, ,iw,ih]=spec.rect;
 const maxSegment={pew:3.2,weaponrack:2.8,armorrack:2.8,jewelcase:2.8,crates:3.2,barrels:3.2}[b.kind]??b.w;
 const count=Math.max(1,Math.ceil(b.w/maxSegment)),segment=b.w/count;
 const maxH=b.kind==='gatepost'?2.1:b.kind==='gravestone'?1.48:b.room658?b.h+1.1:b.h+.28;
 const maxW=segment*s*.96,dw=Math.min(maxW,maxH*s*iw/ih),dh=dw*ih/iw,bottom=p.y+(b.h-.04)*s;
 return Array.from({length:count},(_,i)=>({x:p.x+(i+.5)*segment*s-dw/2,y:bottom-dh,w:dw,h:dh}));
}
function drawCityDetail672(c,b,p,s){
 const spec=cityDetailSpec672(b);if(!spec)return false;
 const img=cityDetailImage672(spec.atlas);if(!img)return false;
 const rects=cityDetailLayout672(b,p,s);if(!rects.length)return false;
 c.imageSmoothingEnabled=false;
 for(const r of rects){
  c.save();c.fillStyle='rgba(28,23,18,.20)';c.beginPath();c.ellipse(r.x+r.w/2,r.y+r.h-s*.08,r.w*.47,s*.12,0,0,Math.PI*2);c.fill();c.restore();
  c.drawImage(img,...spec.rect,r.x,r.y,r.w,r.h);
 }
 return true;
}
// Every current interior uses at most one rectangular carpet zone. Derive
// its bounds from the native terrain so chunk borders do not repeat the motif.
function cityCarpetBoundsFor672(w){
 if(cityCarpetBounds672.has(w))return cityCarpetBounds672.get(w);
 let left=w.cols,top=w.rows,right=-1,bottom=-1;
 for(let y=0;y<w.rows;y++)for(let x=0;x<w.cols;x++)if(w.terrain[y]?.[x]==='carpet'){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);}
 const box=right<left?null:{left,top,width:right-left+1,height:bottom-top+1};
 cityCarpetBounds672.set(w,box);return box;
}
export function cityDetailGroundRect672(w,t,wx,wy){
 if(!w?.indoors)return null;
 if(t==='wall'){
  if(CITY_WOOD_WALLS672.has(w.interiorId))return [...CITY_DETAIL_SPECS672['wood-wall'].rect];
  return [((wx%2)+2)%2*32,((wy%2)+2)%2*32,32,32];
 }
 if(t!=='carpet')return null;
 const b=cityCarpetBoundsFor672(w);if(!b)return null;
 const offset=['church','memorial'].includes(w.interiorId)?64:128;
 const sx=64/b.width,sy=64/b.height;
 return [offset+(wx-b.left)*sx,(wy-b.top)*sy,sx,sy];
}
function drawCityDetailGround672(c,img,w,t,wx,wy,x,y,s){
 if(!img)return false;
 const r=cityDetailGroundRect672(w,t,wx,wy);if(!r)return false;
 c.imageSmoothingEnabled=false;c.drawImage(img,...r,x,y,s,s);
 if(t==='wall')fill(c,x,y+s*.91,s,Math.max(1,s*.09),'rgba(30,24,18,.38)');
 return true;
}

// Build675: subtle, walkable inlaid paving within the existing plaza.
// Rendering only; fixed world-coordinate pattern is baked into terrain chunks.
export function cityPlazaAccent675(w,t,x,y){
 if(w.indoors||w.regionPolish697||t!=='plaza')return null;
 if(x<29||x>43||y<28||y>42)return null;
 if(x===29||x===43||y===28||y===42)return 'outer';
 if(x>=31&&x<=39&&y>=29&&y<=34&&(x===31||x===39||y===29||y===34))return 'fountain';
 const radius=Math.abs(x-36)+Math.abs(y-38);
 if(radius===3)return 'diamond';
 if(radius===0)return 'center';
 return null;
}
function drawCityPlazaAccent675(c,w,t,wx,wy,x,y,s){
 const kind=cityPlazaAccent675(w,t,wx,wy);if(!kind)return;
 if(kind==='outer'){fill(c,x,y,s,s,'rgba(108,89,59,.19)');return;}
 if(kind==='fountain'){fill(c,x,y,s,s,'rgba(81,101,105,.20)');return;}
 if(kind==='diamond'){fill(c,x,y,s,s,'rgba(128,104,67,.17)');return;}
 const a=Math.max(1,Math.floor(s*.17)),b=Math.max(1,Math.floor(s*.65));
 fill(c,x+a,y+a,b,b,'rgba(125,101,64,.24)');
 fill(c,x+Math.floor(s*.37),y+Math.floor(s*.37),Math.max(1,Math.floor(s*.26)),Math.max(1,Math.floor(s*.26)),'rgba(223,193,128,.48)');
}

export function drawCityGround667(c,w,p,s,{minX,minY,maxX,maxY},cache){
 const size=GROUND_CHUNK667,x0=Math.floor(minX/size),y0=Math.floor(minY/size),x1=Math.floor(maxX/size),y1=Math.floor(maxY/size);
 const visible=(x1-x0+1)*(y1-y0+1),source=s>=24&&visible<=32?32:16,limit=source===32?32:81;
 const terrainAtlas=cityAtlasImage669('terrain');
 const detailAtlas=w.indoors?cityDetailImage672('detail-3'):null;
 const revision=cityGroundRevision669(w,terrainAtlas)+':'+Boolean(detailAtlas);
 if(cache.world!==w||cache.source!==source||cache.revision!==revision){
  cache.chunks.clear();cache.world=w;cache.source=source;cache.revision=revision;
 }
 const grass=t=>t==='grass'||t==='garden',paving=t=>t==='road'||t==='plaza'||t==='market'||t==='stone';
 for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){
  const wx=cx*size,wy=cy*size,cols=Math.min(size,w.cols-wx),rows=Math.min(size,w.rows-wy),key=cx+':'+cy;
  if(cols<=0||rows<=0)continue;
  let a=cacheRead658(cache.chunks,key);
  if(!a){
   a=canvas(cols*source,rows*source);const q=a.getContext('2d');q.imageSmoothingEnabled=false;
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const tx=wx+x,ty=wy+y,t=cityGroundTerrain668(w,tx,ty),room=w.interiorId??null;
    if(!drawCityDetailGround672(q,detailAtlas,w,t,tx,ty,x*source,y*source,source)&&!drawCityTexture669(q,terrainAtlas,t,tx,ty,x*source,y*source,source,room))cityTile650(q,t,x*source,y*source,source,tx,ty,room);
    drawCityPlazaAccent675(q,w,t,tx,ty,x*source,y*source,source);
    drawRegionalGround697(q,w,t,tx,ty,x*source,y*source,source);
   }
   if(!w.indoors)for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const tx=wx+x,ty=wy+y;if(!grass(cityGroundTerrain668(w,tx,ty)))continue;
    const px=x*source,py=y*source,th=Math.max(1,Math.floor(source/16)),edge='#b2a082',shade='#786c55';
    if(paving(w.terrain[ty-1]?.[tx])){fill(q,px,py,source,th,edge);fill(q,px,py+th,source,1,shade);}
    if(paving(w.terrain[ty+1]?.[tx]))fill(q,px,py+source-th,source,th,edge);
    if(paving(w.terrain[ty]?.[tx-1]))fill(q,px,py,th,source,edge);
    if(paving(w.terrain[ty]?.[tx+1]))fill(q,px+source-th,py,th,source,edge);
   }
   cacheWrite658(cache.chunks,key,a,limit);
  }
  const start=p(wx,wy),end=p(wx+cols,wy+rows),dx=Math.floor(start.x),dy=Math.floor(start.y),dw=Math.floor(end.x)-dx,dh=Math.floor(end.y)-dy;
  if(dw>0&&dh>0){c.imageSmoothingEnabled=false;c.drawImage(a,dx,dy,dw,dh);}
 }
}

function tree(q,w,h,variant){
 const cx=w/2,base=42;fill(q,cx-5,base-3,13,4,'#2e3f2e88');fill(q,cx-2,base-15,5,15,'#6d4e34');fill(q,cx-1,base-15,1,14,'#b28b58');
 const colors=['#244c2d','#366633','#568b3a','#79a847','#a8c965'];
 for(let i=0;i<38;i++){const a=rnd(i,variant)*Math.PI*2,r=Math.sqrt(rnd(i+99,variant))*13,xx=Math.round(cx+Math.cos(a)*r),yy=Math.round(base-21+Math.sin(a)*r*.78);fill(q,xx-3,yy-3,6,6,colors[Math.min(4,Math.floor((1-r/16)*3+rnd(i,variant+3)*2))]);}
 for(let i=0;i<18;i++){const xx=cx-10+Math.floor(rnd(i,variant+5)*20),yy=base-30+Math.floor(rnd(i+50,variant)*17);fill(q,xx,yy,2,1,'#b4d47a');}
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
 for(let xx=x+9;xx<x+bw-8;xx+=23){if(Math.abs(xx-(door+8))<15)continue;fill(q,xx-1,front+5,13,13,'#57493b');fill(q,xx+1,front+6,9,9,b.kind==='church'?'#738da3':'#e4b972');fill(q,xx+5,front+6,1,9,'#52493f');fill(q,xx+1,front+10,9,1,'#52493f');fill(q,xx-2,front+18,15,2,'#cfbba1');}
 if(['house','inn','tavern','farm','bakery'].includes(b.kind)){const chimney=x+bw-20;stone(q,chimney,y+10,11,17,5);fill(q,chimney-1,y+8,13,3,'#54463a');}
 if(b.kind==='church'){
  const mid=x+bw/2;stone(q,mid-12,y-12,24,29,11);poly(q,[[mid-15,y-12],[mid,y-28],[mid+15,y-12]],colors[0]);fill(q,mid-1,y-35,3,10,'#ddc791');fill(q,mid-5,y-32,11,2,'#ddc791');fill(q,mid-4,y-8,8,12,'#342e35');fill(q,mid-2,y-6,4,8,'#b68b62');
 }
 if(b.kind==='forge'||b.kind==='bakery'){stone(q,x+8,y+13,13,18,2);fill(q,x+6,y+11,17,3,'#57463b');fill(q,x+12,y+13,6,1,'#322b27');}
 if(b.kind==='memorial'||b.kind==='library'){for(let xx=x+3;xx<x+bw;xx+=24){fill(q,xx,front+1,3,22,'#d4c2a3');fill(q,xx+3,front+1,1,22,'#897c65');}}
 if(['shop','jeweler','exchange','bakery'].includes(b.kind)){for(let xx=x+2;xx<x+bw-2;xx+=7)fill(q,xx,front+1,6,4,xx%14<7?'#b98c68':'#d2bb98');}
 if(names[b.kind])sign(q,Math.min(x+bw-10,door+23),front+3,names[b.kind]);
}
// All pieces are drawn inside the existing footprint. No walkability changes.
const timber658={edge:'#3e2b22',dark:'#5b3c2a',mid:'#88603e',light:'#be9460',shine:'#d4b080'};
function fine658(q,x,y,w,h,k){if(w<=0||h<=0)return;q.fillStyle=k;q.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,Math.max(.5,Math.round(w*2)/2),Math.max(.5,Math.round(h*2)/2));}
function woodTop658(q,x,y,w,h,variant=0){
 const a=timber658;fill(q,x,y,w,h,a.edge);fill(q,x+1,y+1,w-2,h-2,a.mid);fill(q,x+2,y+2,w-4,1,a.shine);
 for(let yy=4;yy<h-2;yy+=4){fine658(q,x+2,y+yy,w-4,.5,a.dark);fine658(q,x+2,y+yy+.5,w-4,.5,a.light+'a0');}
 for(let i=0;i<Math.max(2,Math.floor(w/7));i++){const gx=x+3+Math.floor(rnd(i,variant)*Math.max(1,w-9)),gy=y+3+Math.floor(rnd(i+23,variant)*Math.max(1,h-6));fine658(q,gx,gy,Math.min(5,x+w-2-gx),.5,a.light);}
}
function mug658(q,x,y,metal=false){
 fill(q,x,y+1,6,5,'#392a23');fill(q,x+5,y+2,3,3,metal?'#bba789':'#93744e');fill(q,x+6,y+2,1,2,'#533b2c');fill(q,x+1,y+1,4,4,metal?'#a6a69e':'#a77c4d');fill(q,x+1,y,4,1,'#e5d2a3');fill(q,x+2,y+2,1,3,'#e4be7b');
}
function plate658(q,x,y,food=false){
 poly(q,[[x,y+2],[x+2,y],[x+8,y],[x+10,y+2],[x+8,y+5],[x+2,y+5]],'#4a372b');fill(q,x+2,y+1,6,3,'#d8ccb1');if(food){fill(q,x+3,y+2,3,2,'#b9783b');fill(q,x+6,y+2,2,1,'#77955b');}
}
function candle658(q,x,y){fill(q,x-2,y+5,5,2,'#8a6e43');fill(q,x,y,2,5,'#e4d7b2');fine658(q,x+.5,y-2,1.5,2,'#e5a84b');fine658(q,x+1,y-1,.5,1,'#fff2bc');}
function book658(q,x,y,tone='#7b4e49'){fill(q,x,y,9,6,'#372c28');fill(q,x+1,y+1,7,4,tone);fill(q,x+2,y+1,5,3,'#d5c8a7');fine658(q,x+4.5,y+1,.5,3,'#745c48');fine658(q,x+2.5,y+2,1.5,.5,'#827259');fine658(q,x+5.5,y+2,1.5,.5,'#827259');}
function sword658(q,x,y,metal='#b7c6cb'){
 poly(q,[[x,y],[x+3,y+4],[x+2,y+15],[x,y+16],[x-1,y+14],[x-1,y+4]],'#37434b');
 fill(q,x,y+3,2,12,metal);fine658(q,x+.5,y+4,.5,10,'#eef0df');fill(q,x-3,y+15,7,2,'#ba9459');fill(q,x,y+17,2,5,'#624234');fill(q,x-1,y+21,4,1,'#9d8052');
}
function armor658(q,x,y,cloth='#6e5154'){
 fill(q,x-1,y,2,22,'#4c3629');fill(q,x-5,y+21,10,2,'#6d533b');
 poly(q,[[x-6,y+4],[x-3,y+2],[x+3,y+2],[x+6,y+4],[x+5,y+12],[x+3,y+16],[x-3,y+16],[x-5,y+12]],'#343b40');
 poly(q,[[x-5,y+5],[x-2,y+3],[x+2,y+3],[x+5,y+5],[x+3,y+12],[x,y+15],[x-3,y+12]],'#a3adb0');fill(q,x-3,y+6,6,1,'#d8dcd4');fill(q,x-2,y+9,4,2,cloth);fill(q,x-4,y+13,8,2,'#657279');
 fill(q,x-3,y-2,6,5,'#727d82');fill(q,x-2,y-3,4,1,'#bfc8c7');fill(q,x-2,y,4,1,'#343b40');
}
function barrel658(q,x,y,w=12,h=12){
 poly(q,[[x+2,y],[x+w-2,y],[x+w,y+3],[x+w,y+h-3],[x+w-2,y+h],[x+2,y+h],[x,y+h-3],[x,y+3]],'#463125');fill(q,x+2,y+2,w-4,h-4,'#9a7045');
 for(let i=3;i<w-2;i+=3)fine658(q,x+i,y+2,.5,h-4,'#60452d');fill(q,x+1,y+3,w-2,2,'#62594d');fill(q,x+1,y+h-5,w-2,2,'#62594d');fine658(q,x+2,y+3,w-4,.5,'#b1a18b');fill(q,x+3,y,w-6,2,'#b69660');
}
function furniture(q,b,w,h,pad){
 const x=pad,y=pad+12,bw=b.w*P,bh=b.h*P,base=y+bh,room=b.room658??'',v=b.variant??0;
 fill(q,x+2,y+3,bw,bh,'#1e1a1766');
 if(b.kind==='table'){
  const tx=x+2,ty=y+3,tw=bw-4,th=Math.max(10,bh-8);fill(q,tx+2,ty+th-1,3,6,'#493123');fill(q,tx+tw-5,ty+th-1,3,6,'#493123');
  woodTop658(q,tx,ty,tw,th,v);fill(q,tx,ty+th-2,tw,3,'#503527');
  if(room==='library'){for(let i=6;i<tw-11;i+=18)book658(q,tx+i,ty+5,i%3?'#78584d':'#566c60');candle658(q,tx+tw/2,ty+th-9);}
  else if(room==='tavern'){for(let i=7;i<tw-13;i+=21){plate658(q,tx+i,ty+5,true);mug658(q,tx+i+11,ty+5);if(th>18)plate658(q,tx+i,ty+th-8,false);}candle658(q,tx+tw/2,ty+Math.max(5,th/2));}
  else{plate658(q,tx+6,ty+4,true);if(tw>28)book658(q,tx+tw-16,ty+6);candle658(q,tx+tw/2,ty+th-8);}
  return;
 }
 if(b.kind==='counter'){
  woodTop658(q,x,y,bw,Math.max(8,bh*.48),v);
  fill(q,x,y+bh*.48,bw,bh*.52,'#543b2b');fill(q,x+2,y+bh*.48,bw-4,bh*.4,'#86603f');
  for(let i=3;i<bw-4;i+=12){fill(q,x+i,y+bh*.52,1,bh*.4,'#503728');fine658(q,x+i+1,y+bh*.53,.5,bh*.35,'#bd925d');}
  if(room==='tavern'){for(let i=7;i<bw-8;i+=16)mug658(q,x+i,y+3,i%2===1);}
  else if(room==='weapon'){sword658(q,x+12,y-9);if(bw>32)book658(q,x+bw-16,y+2,'#6b5142');}
  else if(room==='armor'){for(let i=9;i<bw-8;i+=19)armor658(q,x+i,y-8,'#704f48');}
  else if(room==='accessory'||room==='exchange'){for(let i=7;i<bw-8;i+=13){fill(q,x+i,y+4,5,4,'#c8a45f');fine658(q,x+i+1,y+4,2,.5,'#ffe5a5');}}
  else if(room==='west_market'){for(let i=7;i<bw-8;i+=12){fill(q,x+i,y+4,9,4,'#b98045');fill(q,x+i+1,y+3,7,2,'#e0bc75');fine658(q,x+i+3,y+4,.5,2,'#755130');}}
  else{book658(q,x+6,y+3);if(bw>30)candle658(q,x+bw-9,y+2);}
  return;
 }
 if(b.kind==='shelf'||b.kind==='weaponrack'||b.kind==='armorrack'){
  const shelfY=y-4,shelfH=bh+3;fill(q,x,shelfY,bw,shelfH,'#3d2d23');fill(q,x+2,shelfY+2,bw-4,shelfH-4,'#62462f');fill(q,x+3,shelfY+3,bw-6,shelfH-6,'#322b27');
  if(b.kind==='shelf'){
   for(let row=0;row<2;row++){const yy=shelfY+4+row*Math.floor((shelfH-6)/2),height=Math.max(4,Math.floor((shelfH-10)/2));for(let i=5;i<bw-5;){const k=['#9a5953','#6b7c75','#b69261','#756282','#b5a489'][Math.floor(rnd(i,row+v)*5)],bookW=2+Math.floor(rnd(i+7,v)*3);fill(q,x+i,yy,bookW,height,k);fine658(q,x+i+.5,yy+.5,Math.max(.5,bookW-1),.5,'#d3b98a');fine658(q,x+i,yy+height-2,bookW,.5,'#d3b98a');i+=bookW+1;}}
   fill(q,x+2,shelfY+Math.floor(shelfH/2),bw-4,2,'#b38a58');
  }else if(b.kind==='weaponrack'){for(let i=10;i<bw-6;i+=13)sword658(q,x+i,shelfY+5+(i%3),['#b9ced1','#a7a8a5','#d9cda3'][i%3]);}
  else{for(let i=11;i<bw-7;i+=18)armor658(q,x+i,shelfY+5,['#7a5653','#516a74','#716344'][i%3]);}
  fill(q,x,shelfY,bw,2,'#bc9562');fill(q,x,base-5,bw,3,'#765336');fill(q,x,base-2,bw,2,'#4d3527');return;
 }
 if(b.kind==='forge'||b.kind==='oven'){
  const fw=Math.min(bw-5,Math.floor(bw*.58)),fx=x+2,fy=y+2,fh=bh-4;stone(q,fx,fy,fw,fh,v+12);fill(q,fx,fy,fw,3,'#c1b19b');
  const cx=fx+fw/2,cy=fy+Math.floor(fh*.55);poly(q,[[cx-9,cy-8],[cx-5,cy-12],[cx+5,cy-12],[cx+9,cy-8],[cx+9,cy+8],[cx-9,cy+8]],'#302724');
  fill(q,cx-7,cy+3,14,4,'#a34427');poly(q,[[cx-6,cy+5],[cx-5,cy-1],[cx-2,cy-5],[cx,cy+1],[cx+3,cy-8],[cx+6,cy+2],[cx+7,cy+5]],'#dd783b');poly(q,[[cx-3,cy+5],[cx-1,cy],[cx+1,cy+2],[cx+3,cy-2],[cx+4,cy+5]],'#f2d177');
  if(b.kind==='forge'){const ax=x+fw+4,ay=y+bh*.56,aw=Math.max(10,bw-fw-8);fill(q,ax+3,ay+9,aw-6,6,'#67472d');poly(q,[[ax,ay],[ax+aw,ay],[ax+aw-4,ay+5],[ax+aw-7,ay+5],[ax+aw-6,ay+9],[ax+5,ay+9],[ax+6,ay+5],[ax+3,ay+5]],'#555d62');fill(q,ax,ay,aw,2,'#c4cbca');fill(q,ax+7,ay+6,Math.max(1,aw-13),1,'#909c9f');}
  return;
 }
 if(b.kind==='jewelcase'){
  fill(q,x,y,bw,bh,'#46302c');fill(q,x+2,y+2,bw-4,bh-4,'#be9a64');fill(q,x+4,y+4,bw-8,bh-10,'#403a52');
  for(let i=8;i<bw-7;i+=12){const cy=y+Math.max(7,(bh-8)/2),gem=['#a88bbf','#80b6b2','#d1b372','#ae6c73'][Math.floor(i/12)%4];poly(q,[[x+i-3,cy],[x+i-1,cy-2],[x+i+3,cy-2],[x+i+5,cy],[x+i+1,cy+4]],gem);fine658(q,x+i,cy-1,2,.5,'#fff4d7');}
  fine658(q,x+4,y+4,bw-8,1,'#cbd9d38c');line(q,x+6,y+6,x+Math.min(bw-6,18),y+15,'#cbd9d36a');fill(q,x,base-5,bw,5,'#674936');return;
 }
 if(b.kind==='altar'){
  stone(q,x,y,bw,bh,v);fill(q,x+1,y+1,bw-2,3,'#e2d8bc');fill(q,x+3,base-7,bw-6,3,'#b9a78c');
  const mid=x+bw/2;fill(q,mid-9,y+5,18,bh-11,'#694b59');fill(q,mid-8,y+6,16,1,'#b68e6f');
  poly(q,[[mid,y-16],[mid+6,y-9],[mid+3,y-4],[mid+9,y+9],[mid-9,y+9],[mid-3,y-4],[mid-6,y-9]],'#c1b9ad');fill(q,mid-2,y-10,4,5,'#e1d8c1');fine658(q,mid-.5,y-15,1,3,'#f2e3bc');candle658(q,x+7,y+6);candle658(q,x+bw-8,y+6);return;
 }
 if(b.kind==='pew'){woodTop658(q,x,y+3,bw,bh-4,v);fill(q,x+1,y,bw-2,4,'#694b36');fill(q,x+2,y+1,bw-4,1,'#b18a5a');fill(q,x+1,base-4,bw-2,3,'#493427');for(let i=2;i<bw-1;i+=Math.max(10,bw-5))fill(q,x+i,y+2,2,bh-2,'#4b3528');return;}
 if(b.kind==='bed'){woodTop658(q,x,y,bw,bh,v);fill(q,x+2,y+3,bw-4,bh-7,'#b7a38b');fill(q,x+4,y+5,bw-8,8,'#e3d6ba');fill(q,x+4,y+14,bw-8,bh-18,room==='inn'?'#6e7e71':'#795a53');fill(q,x+4,y+14,bw-8,2,'#b6a27b');for(let i=17;i<bh-5;i+=5)fine658(q,x+5,y+i,bw-10,.5,'#d3be9455');fill(q,x+1,base-5,bw-2,3,'#62432e');return;}
 if(b.kind==='barrels'||b.kind==='crates'){for(let yy=2;yy<bh-8;yy+=13)for(let xx=3;xx<bw-9;xx+=14){if(b.kind==='barrels')barrel658(q,x+xx,y+yy,11,12);else{woodTop658(q,x+xx,y+yy,11,11,v+xx);line(q,x+xx+2,y+yy+2,x+xx+8,y+yy+8,'#493527');line(q,x+xx+8,y+yy+2,x+xx+2,y+yy+8,'#c1a16d');}}return;}
 if(b.kind==='pen'){fill(q,x+2,y+2,bw-4,bh-4,'#7a8a58');for(let i=0;i<bw;i+=5){fill(q,x+i,y,2,6,'#b99a69');fill(q,x+i,base-7,2,7,'#b99a69');}fill(q,x,y+2,bw,1,'#7b5b3c');fill(q,x,base-4,bw,1,'#7b5b3c');return;}
 woodTop658(q,x,y,bw,bh,v);
}
function scenery(q,b,w,h,pad){
 const x=pad,y=pad+12,bw=b.w*P,bh=b.h*P;
 if(b.kind==='tree'){tree(q,w,h,b.variant??0);for(let i=0;i<22;i++){const xx=w/2-12+rnd(i,b.x??1)*24,yy=13+rnd(i+23,b.y??2)*18;fine658(q,xx,yy,1.5,.5,['#bdc67d','#718e57','#4b7247'][i%3]);}return;}
 if(b.kind==='flowers'){
  fill(q,x,y+4,bw,bh-5,'#344b31');
  for(let i=0;i<18;i++){const xx=x+Math.floor(rnd(i,b.x??1)*(bw-3)),yy=y+3+Math.floor(rnd(i,b.y??2)*9),k=['#d5c585','#be8f87','#c0a8bf','#d9ac77'][i%4];fine658(q,xx,yy+1,1,3,'#80954c');fine658(q,xx-1,yy+1,1,1,'#9ba85f');fill(q,xx-1,yy,3,1,k);fill(q,xx,yy-1,1,3,k);fine658(q,xx,yy,.5,.5,'#f3d69c');}
  return;
 }
 if(b.kind==='bench'){
  fill(q,x+3,y+5,bw-6,3,'#4c3527');fine658(q,x+4,y+5,bw-8,.5,'#c7a16b');
  woodTop658(q,x+2,y+8,bw-4,6,b.variant??0);fill(q,x+3,y+13,2,3,'#514b41');fill(q,x+bw-5,y+13,2,3,'#514b41');
  fine658(q,x+2,y+7,2,5,'#777068');fine658(q,x+bw-4,y+7,2,5,'#777068');return;
 }
 if(b.kind==='lamp'){
  fill(q,x+4,y+13,8,3,'#433c34');fill(q,x+6,y-7,3,22,'#52483c');fine658(q,x+6.5,y-6,.5,20,'#b3a083');
  poly(q,[[x+3,y-12],[x+5,y-15],[x+10,y-15],[x+13,y-12]],'#4c4136');fill(q,x+4,y-12,8,9,'#493d30');
  fill(q,x+5,y-11,6,7,'#d2a66b');fill(q,x+6,y-10,4,5,'#f4d99f');fine658(q,x+8,y-11,.5,7,'#776044');fill(q,x+3,y-4,10,2,'#65503b');return;
 }
 if(b.kind==='stall'){
  fill(q,x+1,y+2,bw-2,bh-1,'#725235');woodTop658(q,x+1,y+4,bw-2,Math.max(7,bh-6),b.variant??0);
  const cloth=['#af453b','#3a8391','#76579d'][b.variant??0],light=['#e69072','#81b6bf','#bca0d1'][b.variant??0];
  for(let i=0;i<bw;i+=5){fill(q,x+i,y-9,Math.min(5,bw-i),10,i%10===0?cloth:'#cabb99');fine658(q,x+i,y-8,Math.min(4,bw-i),.5,i%10===0?light:'#e0d1aa');}
  fill(q,x,y+1,bw,2,'#594637');fill(q,x+2,y-7,2,bh+5,'#705538');fill(q,x+bw-4,y-7,2,bh+5,'#705538');
  for(let i=5;i<bw-4;i+=8){fill(q,x+i,y+5,6,5,'#765538');fill(q,x+i+1,y+6,4,3,['#bc9f62','#b67657','#8a9d64'][Math.floor(i/8)%3]);fine658(q,x+i+2,y+6,2,.5,'#ded0a5');}
  return;
 }
 if(b.kind==='basin'){
  const cy=y+bh*.49,cx=x+bw/2;const ellipse=(rx,ry,dy,k)=>{q.fillStyle=k;q.beginPath();q.ellipse(cx,cy+dy,Math.max(1,rx),Math.max(1,ry),0,0,Math.PI*2);q.fill();};
  ellipse(bw/2-1,bh/2-1,2,'#4b4c43');ellipse(bw/2-2,bh/2-2,0,'#bcb2a0');ellipse(bw/2-5,bh/2-5,0,'#686f68');ellipse(bw/2-7,bh/2-7,0,'#377da5');
  for(let i=0;i<9;i++){const xx=cx-bw*.27+rnd(i,6)*bw*.54,yy=cy-bh*.2+rnd(i+20,5)*bh*.4;fine658(q,xx,yy,2+rnd(i,10)*3,.5,'#a9dded');}
  ellipse(5,3,-1,'#a19b8e');fill(q,cx-2,cy-11,4,10,'#c1b9a4');fill(q,cx-4,cy-12,8,2,'#d4c8ae');fine658(q,cx-1,cy-10,.5,8,'#eee3c5');fine658(q,cx+3,cy-8,.5,9,'#b2d1cb');return;
 }
 if(b.kind==='gatepost'||b.kind==='gravestone'){
  stone(q,x+2,y-5,bw-4,bh+3,3);fill(q,x+1,y-6,bw-2,2,'#c7bba1');fine658(q,x+3,y-4,.5,bh,'#d2c5a7');
  if(b.kind==='gravestone'){fill(q,x+bw/2-1,y-3,2,7,'#6f6b60');fill(q,x+bw/2-3,y-1,6,2,'#6f6b60');fill(q,x+1,y+bh-2,bw-2,2,'#696658');}
  else{fill(q,x+1,y+4,bw-2,2,'#8c7858');fine658(q,x+2,y+4,bw-4,.5,'#c5b080');}
  return;
 }
 furniture(q,b,w,h,pad);
}
// Fine 2x detail pass for facade silhouettes; sign colors distinguish the shops.
function facade658(q,b,pad){
 const x=pad,y=pad+10,bw=b.w*P,bh=b.h*P,front=y+bh-25,door=pad+(b.door.x-b.x)*P,kind=b.kind,roof=roofs[kind]??roofs.house;
 // Architectural trim and layered stone footing.
 fill(q,x,front+21,bw,2,'#77644d');fine658(q,x,front+20,bw,.5,'#dac9a1');fill(q,x,front+23,bw,2,'#45392f');
 for(let xx=x+2;xx<x+bw-2;xx+=8){fine658(q,xx,front+22,.5,2,'#b6a58b');}
 for(let yy=y+10;yy<front-3;yy+=5){for(let xx=x+2;xx<x+bw-2;xx+=9){const off=(Math.floor(yy/5)%2)*3;const gx=Math.min(x+bw-3,xx+off);fine658(q,gx,yy+2,3,.5,roof[2]+'a0');}}
 // Doorframe and a warm threshold, all above the actual contact tile.
 fill(q,door,front+5,2,17,'#c0a780');fill(q,door+14,front+5,2,17,'#685442');fill(q,door,front+3,16,3,'#b8a080');
 fine658(q,door+4,front+9,.5,12,'#d5b180');fine658(q,door+12,front+16,1,.5,'#f3d698');
 for(let xx=x+9;xx<x+bw-8;xx+=23){
  if(Math.abs(xx-(door+8))<15)continue;
  if(kind==='church'){fill(q,xx+1,front+6,4,9,'#7384a1');fill(q,xx+6,front+6,4,9,'#a0796f');fine658(q,xx+2,front+7,6,.5,'#c9bd8a');fine658(q,xx+3,front+9,.5,4,'#d6ccab');}
  else if(['forge','armory','house','inn','tavern','farm'].includes(kind)){fill(q,xx-3,front+6,3,10,'#73563e');fill(q,xx+11,front+6,3,10,'#73563e');fine658(q,xx-2,front+7,.5,8,'#bd9867');fine658(q,xx+12,front+7,.5,8,'#bd9867');}
  else {fine658(q,xx+2,front+7,6,.5,'#dce0cf');fine658(q,xx+3,front+8,.5,5,'#e7dbc18a');}
 }
 if(['forge','armory','jeweler','exchange','bakery','shop','inn','tavern'].includes(kind)){
  const sx=Math.min(x+bw-10,door+23),sy=front+2;fine658(q,sx-7,sy-2,14,1,'#5a4835');fine658(q,sx-5,sy-4,1,3,'#a38a60');fine658(q,sx+5,sy-4,1,3,'#a38a60');
 }
 if(kind==='tavern'||kind==='inn'||kind==='house'){for(let xx=x+1;xx<x+bw;xx+=32){fill(q,xx,front,2,21,'#6c4c35');fine658(q,xx+.5,front+2,.5,17,'#b58a56');}}
 if(kind==='jeweler'){const sx=x+bw*.5;poly(q,[[sx-5,front-9],[sx-3,front-12],[sx+3,front-12],[sx+5,front-9],[sx,front-4]],'#ad8cba');fine658(q,sx-2,front-11,3,.5,'#f3d7e4');}
}

 // Build668: ten compressed, transparent, city-only WebP sprites (six new facilities).
 // They are loaded on first town draw, never at the title or earlier chapters.
 const generatedCityImages667=new Map();
 const generatedFacades668=new Set(['forge','armory','jeweler','church','library','tavern']);
 export function cityGeneratedAssetPath668(name){return '../../assets/chapter-three/'+(generatedFacades668.has(name)?'aurecia668':'aurecia667')+'/'+name+'.webp';}
 export function cityGeneratedSprite667(b){
  if(b.room658)return null;
  if((b.door||b.decorativeHouse684===true)&&b.kind==='house')return 'cottage';
  if(b.door&&b.kind==='inn')return 'inn';
  if(b.door&&generatedFacades668.has(b.kind))return b.kind;
  if(b.kind==='tree')return 'tree';
  if(b.kind==='basin')return 'fountain';
  return null;
 }
 function cityGeneratedImage667(name){
  if(typeof Image!=='function')return null;
  if(!generatedCityImages667.has(name)){
   const img=new Image();img.decoding='async';generatedCityImages667.set(name,img);
   img.src=new URL(cityGeneratedAssetPath668(name),import.meta.url).href;
  }
  const img=generatedCityImages667.get(name);
  return img.complete&&img.naturalWidth>0&&img.naturalHeight>0?img:null;
 }
 export function cityGeneratedRect667(b,p,s,name,width,height){
  const scale=name==='tree'?[1.72,1.88,1.96,1.79][Math.abs(b.variant??0)%4]:name==='fountain'?b.w*1.03:b.w;
  const dw=scale*s,dh=dw*height/width;
  // Foot anchors follow the original collision footprint and actual door tile.
  const center=p.x+(b.door?b.door.x-b.x+.5:b.w/2)*s;
  const bottom=p.y+(name==='tree'?.94:name==='fountain'?b.h:b.h+.12)*s;
  return {x:center-dw/2,y:bottom-dh,w:dw,h:dh};
 }
 function drawCityGenerated667(c,b,p,s){
  const name=cityGeneratedSprite667(b);if(!name)return false;
  const img=cityGeneratedImage667(name);if(!img)return false;
  const r=cityGeneratedRect667(b,p,s,name,img.naturalWidth,img.naturalHeight);
  // A low, restrained contact shadow integrates the cutout with the terrain.
  // It is decorative and never changes the collision map.
  if(b.door){c.save();c.fillStyle='rgba(36,33,22,.22)';c.beginPath();c.ellipse(r.x+r.w/2,r.y+r.h-s*.16,r.w*.48,s*.30,0,0,Math.PI*2);c.fill();c.restore();}
  c.imageSmoothingEnabled=false;c.drawImage(img,r.x,r.y,r.w,r.h);return true;
 }

// Build670: remaining seven facades and public decorations, three 336x112
// transparent WebP strips. All source rectangles are measured after cropping.
// Existing world geometry remains the sole authority for movement and entry.
export const CITY_OUTDOOR_ATLASES670=Object.freeze(['outdoor-a','outdoor-b','outdoor-c']);
const CITY_OUTDOOR_SPECS670=Object.freeze(Object.fromEntries(Object.entries({
 exchange:['outdoor-a',2,5,108,105],
 bakery:['outdoor-a',114,6,108,104],
 shop:['outdoor-a',226,5,108,105],
 farm:['outdoor-b',2,9,108,101],
 memorial:['outdoor-b',115,2,105,108],
 guidehall:['outdoor-b',226,13,108,97],
 guardhall:['outdoor-c',2,3,108,107],
 lamp:['outdoor-c',137,2,61,108],
 stall:['outdoor-c',226,15,108,95]
}).map(([kind,[atlas,...rect]])=>[kind,Object.freeze({atlas,rect:Object.freeze(rect)})])));
const cityOutdoorImages670=new Map();
export function cityOutdoorAtlasSpec670(b){
 if(!b||b.room658||!Object.hasOwn(CITY_OUTDOOR_SPECS670,b.kind))return null;
 if(b.kind==='lamp'||b.kind==='stall')return b.door?null:CITY_OUTDOOR_SPECS670[b.kind];
 return b.door?CITY_OUTDOOR_SPECS670[b.kind]:null;
}
function cityOutdoorImage670(atlas){
 if(typeof Image!=='function'||!CITY_OUTDOOR_ATLASES670.includes(atlas))return null;
 if(!cityOutdoorImages670.has(atlas)){
  const image=new Image();image.decoding='async';cityOutdoorImages670.set(atlas,image);
  image.src=new URL('../../assets/chapter-three/aurecia670/'+atlas+'.webp',import.meta.url).href;
 }
 const image=cityOutdoorImages670.get(atlas);
 return image.complete&&image.naturalWidth===336&&image.naturalHeight===112?image:null;
}
export function cityOutdoorRect670(b,p,s){
 const spec=cityOutdoorAtlasSpec670(b);if(!spec)return null;
 const [, ,iw,ih]=spec.rect;
 if(b.door)return cityGeneratedRect667(b,p,s,b.kind,iw,ih);
 const w=(b.kind==='lamp'?.92:b.w)*s,h=w*ih/iw;
 return {x:p.x+b.w*s/2-w/2,y:p.y+b.h*s-h,w,h};
}
function drawCityOutdoorAtlas670(c,b,p,s){
 const spec=cityOutdoorAtlasSpec670(b);if(!spec)return false;
 const image=cityOutdoorImage670(spec.atlas);if(!image)return false;
 const r=cityOutdoorRect670(b,p,s);
 c.save();c.fillStyle='rgba(31,29,19,.22)';c.beginPath();
 c.ellipse(r.x+r.w/2,r.y+r.h-s*.09,r.w*.45,s*(b.door?.28:.15),0,0,Math.PI*2);c.fill();c.restore();
 c.imageSmoothingEnabled=false;c.drawImage(image,...spec.rect,r.x,r.y,r.w,r.h);
 return true;
}

const filneaArt685=new Map();
function drawFilneaFacade685(c,b,p,s){
 const id=b.forestFacade685;if(!['workshop','shrine','lodge'].includes(id)||typeof Image!=='function')return false;
 if(!filneaArt685.has(id)){const img=new Image();img.decoding='async';filneaArt685.set(id,img);img.src=new URL('../../assets/chapter-three/filnea685/'+id+'.svg',import.meta.url).href;}
 const img=filneaArt685.get(id);if(!img.complete||img.naturalWidth!==96||img.naturalHeight!==96)return false;
 const size=b.w*s,x=p.x+(b.door.x-b.x+.5)*s-size/2,y=p.y+(b.h+.12)*s-size*.93;
 c.imageSmoothingEnabled=false;c.drawImage(img,x,y,size,size);return true;
}
const riveriaArt687=new Map();
function drawRiveriaArt687(c,b,p,s){
 const id=b.harborFacade687??(b.kind==='harborShip687'?'ship':null);
 if(!['shipyard','lighthouse','inn','ship'].includes(id)||typeof Image!=='function')return false;
 if(!riveriaArt687.has(id)){const img=new Image();img.decoding='async';riveriaArt687.set(id,img);img.src=new URL('../../assets/chapter-three/riveria687/'+id+'.svg',import.meta.url).href;}
 const img=riveriaArt687.get(id);
 if(!img.complete||img.naturalWidth!==128||img.naturalHeight!==128){
  if(id==='ship'){c.save();c.fillStyle='#5e4632';c.fillRect(p.x+s*.5,p.y+s*.5,s*(b.w-1),s*(b.h-1));c.restore();return true;}
  return false;
 }
 const size=(id==='ship'?b.h:b.w)*s,anchor=id==='ship'?p.x+b.w*s/2:p.x+(b.door.x-b.x+.5)*s,bottom=p.y+(b.h+.10)*s;
 c.imageSmoothingEnabled=false;c.drawImage(img,anchor-size/2,bottom-size*.95,size,size);
 if(id==='lighthouse'&&b.beaconLit687){const x=anchor-size/2,y=bottom-size*.95;c.save();c.fillStyle='#e9d18b';for(const [px,py,pw,ph] of [[49,19,11,10],[68,19,11,10],[61,19,5,10]])c.fillRect(x+px*size/128,y+py*size/128,pw*size/128,ph*size/128);const glow=c.createRadialGradient(anchor,y+24*size/128,0,anchor,y+24*size/128,size*.29);glow.addColorStop(0,'#ffe4a388');glow.addColorStop(1,'#ffe4a300');c.fillStyle=glow;c.fillRect(anchor-size*.29,y-size*.11,size*.58,size*.58);c.restore();}
 return true;
}
const granbelArt688=new Map();
function drawGranbelArt688(c,b,p,s){
 const id=b.mineFacade688??(b.kind==='mineOre688'?'ore':b.kind==='mineCart688'?'cart':null);
 if(!['forge','control','inn','ore','cart'].includes(id))return false;
 if(typeof Image==='function'&&!granbelArt688.has(id)){const img=new Image();img.decoding='async';granbelArt688.set(id,img);img.src=new URL('../../assets/chapter-three/granbel688/'+id+'.svg',import.meta.url).href;}
 const img=granbelArt688.get(id),object=id==='ore'||id==='cart';
 if(!img?.complete||img.naturalWidth!==128||img.naturalHeight!==128){if(object){c.save();c.fillStyle=id==='ore'?'#635a48':'#6a4f35';c.fillRect(p.x,p.y,s*b.w,s*b.h);c.restore();return true;}return false;}
 const size=Math.max(b.w,b.h)*s,anchor=object?p.x+b.w*s/2:p.x+(b.door.x-b.x+.5)*s,bottom=p.y+(b.h+.10)*s,x=anchor-size/2,y=bottom-size*.95;
 c.imageSmoothingEnabled=false;c.drawImage(img,x,y,size,size);
 if(id==='control'&&b.powerOn688){c.save();c.fillStyle='#8de6a4';c.fillRect(x+57*size/128,y+45*size/128,14*size/128,9*size/128);c.fillStyle='#bfecc088';c.fillRect(x+55*size/128,y+43*size/128,18*size/128,13*size/128);c.restore();}
 return true;
}
const mercadiaArt689=new Map();
function drawMercadiaArt689(c,b,p,s){
 const id=b.tradeFacade689;if(!['guild','archive','inn'].includes(id))return false;
 if(typeof Image==='function'&&!mercadiaArt689.has(id)){const img=new Image();img.decoding='async';mercadiaArt689.set(id,img);img.src=new URL('../../assets/chapter-three/mercadia689/'+id+'.svg',import.meta.url).href;}
 const img=mercadiaArt689.get(id);if(!img?.complete||img.naturalWidth!==128||img.naturalHeight!==128)return false;
 const size=Math.max(b.w,b.h)*s,anchor=p.x+(b.door.x-b.x+.5)*s,bottom=p.y+(b.h+.10)*s;
 c.imageSmoothingEnabled=false;c.drawImage(img,anchor-size/2,bottom-size*.95,size,size);return true;
}
const valdiaArt690=new Map();
function drawValdiaArt690(c,b,p,s){
 const id=b.historyFacade690;if(!['sanctuary','memorial','inn'].includes(id))return false;
 if(typeof Image==='function'&&!valdiaArt690.has(id)){const img=new Image();img.decoding='async';valdiaArt690.set(id,img);img.src=new URL('../../assets/chapter-three/valdia690/'+id+'.svg',import.meta.url).href;}
 const img=valdiaArt690.get(id);if(!img?.complete||img.naturalWidth!==128||img.naturalHeight!==128)return false;
 const size=Math.max(b.w,b.h)*s,anchor=p.x+(b.door.x-b.x+.5)*s,bottom=p.y+(b.h+.10)*s;
 c.imageSmoothingEnabled=false;c.drawImage(img,anchor-size/2,bottom-size*.95,size,size);return true;
}
// Fifteen region-specific facade sprites. Old artwork remains the fallback.
const regionalFacadeImages697=new Map();
function regionalFacadeImage698(path){
 if(!regionalFacadeImages697.has(path)){const img=new Image();img.decoding='async';regionalFacadeImages697.set(path,img);img.src=new URL('../../'+path,import.meta.url).href;}
 const img=regionalFacadeImages697.get(path);return img.complete&&img.naturalWidth===256&&img.naturalHeight===256?img:null;
}
function drawRegionalFacade697(c,b,p,s){
 const spec=regionalFacadeSpec697(b);if(!spec||typeof Image!=='function')return false;
 const img=regionalFacadeImage698(spec.path),fallback=!img;
 const source=img??regionalFacadeImage698(spec.fallbackPath);if(!source)return false;
 const size=Math.max(b.w,b.h)*s,anchor=p.x+(b.door.x-b.x+.5)*s,bottom=p.y+(b.h+.10)*s,x=anchor-size/2,y=bottom-size*.96;
 c.imageSmoothingEnabled=false;c.drawImage(source,x,y,size,size);
 if(spec.region==='riveria'&&spec.id==='lighthouse'){
  const a=(fallback?63:58)*size/256,gy=y+a;
  c.save();if(b.beaconLit687){const glow=c.createRadialGradient(anchor,gy,0,anchor,gy,size*.29);glow.addColorStop(0,'#fff0b4aa');glow.addColorStop(1,'#ffe9a900');c.fillStyle=glow;c.fillRect(anchor-size*.29,gy-size*.29,size*.58,size*.58);}
  else if(!fallback){c.fillStyle='#142331a8';c.fillRect(x+110*size/256,y+47*size/256,34*size/256,23*size/256);}c.restore();
 }
 if(spec.region==='granbel'&&spec.id==='control'&&b.powerOn688){
  const gy=y+(fallback?121:163)*size/256;
  c.save();const glow=c.createRadialGradient(anchor,gy,0,anchor,gy,size*.14);glow.addColorStop(0,'#a1f1b0bb');glow.addColorStop(1,'#a1f1b000');c.fillStyle=glow;c.fillRect(anchor-size*.14,gy-size*.14,size*.28,size*.28);c.restore();
 }
 return true;
}
const regionalDetailImages699=new Map();
function regionalDetailImage699(spec){
 if(!spec||typeof Image!=='function')return null;
 if(!regionalDetailImages699.has(spec.path)){const img=new Image();img.decoding='async';regionalDetailImages699.set(spec.path,img);img.src=new URL('../../'+spec.path,import.meta.url).href;}
 const img=regionalDetailImages699.get(spec.path);
 return img.complete&&img.naturalWidth===spec.width&&img.naturalHeight===spec.height?img:null;
}
function drawRegionalFurniture699(c,b,p,s){
 const spec=regionalFurnitureSpec699(b),img=regionalDetailImage699(spec),r=img&&regionalFurnitureRect699(b,p,s);
 if(!r)return false;
 c.imageSmoothingEnabled=false;c.drawImage(img,r.x,r.y,r.w,r.h);return true;
}
function drawRegionalNPC699(c,o,p,s){
 const spec=regionalNPCSpec699(o),img=regionalDetailImage699(spec);if(!img)return false;
 c.imageSmoothingEnabled=false;c.drawImage(img,...spec.rect,p.x-s*.24,p.y-s*.91,s*1.48,s*1.97);return true;
}
// New old-world threshold structures: lightweight pixel geometry for the
// first playable draft, not a replacement for the approved city atlases.
function drawPastStructure704(c,b,p,s){
 const k=b.pastStructure704;if(!k)return false;
 const x=p.x,y=p.y,w=b.w*s,h=b.h*s,q=Math.max(1,s/12);
 c.save();c.imageSmoothingEnabled=false;
 if(k==='torch'){
  fill(c,x+s*.37,y-s*.42,s*.26,s*1.22,'#3b303b');fill(c,x+s*.25,y-s*.47,s*.50,s*.23,'#9e7959');fill(c,x+s*.40,y-s*.81,s*.20,s*.35,'#eea963');fill(c,x+s*.46,y-s*.88,s*.10,s*.35,'#fff0bb');
 }else if(k==='column'){
  fill(c,x+s*.18,y-s*.35,s*.65,h+s*.35,'#3f3a46');fill(c,x+s*.29,y-s*.31,s*.12,h,'#807486');fill(c,x+s*.08,y+h-s*.23,s*.84,s*.22,'#5d5265');
 }else if(k==='bed'){
  fill(c,x,y,w,h,'#352c35');fill(c,x+q*2,y+q*2,w-q*4,h-q*4,'#b5aaa0');fill(c,x+q*4,y+q*4,w*.24,h-q*8,'#e0d5bf');fill(c,x+w*.35,y+q*3,w*.59,h-q*6,'#694e60');
 }else if(k==='table'){
  fill(c,x+q,y+q,w-q*2,h-q*2,'#413541');fill(c,x+q*2,y+q*2,w-q*4,h*.52,'#7a6257');for(let i=0;i<4;i++)fill(c,x+q*4+i*w*.21,y+q*4,w*.13,q*3,'#d2ba94');
 }else{
  fill(c,x,y-s*.75,w,h+s*.75,'#312c38');fill(c,x+q*2,y-s*.45,w-q*4,h*.62,'#514958');
  for(let j=0;j<Math.ceil(h/s);j++){const yy=y+j*s*.68;fill(c,x+q,yy,w-q*2,q,'#302c35');for(let i=0;i<Math.ceil(w/s);i++){const xx=x+i*s+((j%2)*s*.5);if(xx<x+w-q)fill(c,xx,yy,q,s*.6,'#403845');}}
  fill(c,x,y-s*.55,w,s*.24,'#817184');for(let i=0;i<b.w;i+=2){fill(c,x+i*s,y-s*.95,s,s*.44,'#514955');fill(c,x+i*s,y-s*.95,s,q*2,'#938191');}
  const doorWidth=s*(k==='gate'?3:1.65),doorX=x+w*.5-doorWidth/2,doorY=y+h-s*1.85;
  fill(c,doorX-q*3,doorY-q*3,doorWidth+q*6,s*1.85+q*3,'#9a7a60');fill(c,doorX,doorY,doorWidth,s*1.85,'#201d28');
  if(k!=='gate'){
   fill(c,doorX+q,doorY+q,doorWidth-q*2,s*1.7,'#49333b');fill(c,doorX+doorWidth*.49,doorY+q,2*q,s*1.65,'#ad9065');
   for(const frac of [.24,.76]){const bx=x+w*frac-s*.36;fill(c,bx,y+s*.25,s*.72,s*1.5,k==='infirmary'?'#526877':'#704053');fill(c,bx+s*.26,y+s*.51,s*.20,s*.77,'#d5b782');}
  }else{
   for(const frac of [.18,.82]){const bx=x+w*frac;fill(c,bx-s*.5,y-s*.85,s,s*3.8,'#39333f');fill(c,bx-s*.6,y-s*1.05,s*1.2,s*.28,'#8b7666');}
  }
 }
 c.restore();return true;
}
export function cityBuilding650(c,b,p,s){
 if(drawPastStructure704(c,b,p,s))return;
 if(drawRegionalFurniture699(c,b,p,s)||drawRegionalFacade697(c,b,p,s)||drawValdiaArt690(c,b,p,s)||drawMercadiaArt689(c,b,p,s)||drawGranbelArt688(c,b,p,s)||drawRiveriaArt687(c,b,p,s)||drawFilneaFacade685(c,b,p,s)||drawCityDetail672(c,b,p,s)||drawCityOutdoorAtlas670(c,b,p,s)||drawCityGenerated667(c,b,p,s)||drawCityFurniture669(c,b,p,s))return;
 const key=[b.id,b.kind,b.w,b.h,b.variant??0,b.x,b.y,b.door?.x,b.room658??'out'].join(':');let a=cacheRead658(spriteCache,key);
 const pad=16,top=40,w=b.w*P+pad*2,h=b.h*P+top+pad;
 if(!a){a=canvas(w*2,h*2);const q=a.getContext('2d');q.imageSmoothingEnabled=false;q.save();q.scale(2,2);q.translate(0,top-pad-12);
  if(b.door){house(q,b,w,h,pad);facade658(q,b,pad);}
  else if(b.decorativeHouse684===true&&b.kind==='house'){const visual={...b,door:{x:b.x+Math.floor(b.w/2)}};house(q,visual,w,h,pad);facade658(q,visual,pad);}
  else if(interior.has(b.kind))furniture(q,b,w,h,pad);
  else scenery(q,b,w,h,pad);
  q.restore();cacheWrite658(spriteCache,key,a,SPRITE_CACHE_LIMIT658);
 }
 c.imageSmoothingEnabled=false;c.drawImage(a,Math.floor(p.x-pad*s/P),Math.floor(p.y-top*s/P),Math.ceil(w*s/P),Math.ceil(h*s/P));
}

function inspectArt658(q,o){
 const x=5,y=7,k=o.kind;
 if(k==='fountain'){fill(q,1,17,22,5,'#736e65');fill(q,3,17,18,2,'#c3b9a5');fill(q,7,20,10,1,'#b5a78c');return true;}
 if(['forge','oven','armor_rack','display'].includes(k)){
  if(k==='forge'){fill(q,5,16,14,7,'#60432e');poly(q,[[3,8],[21,8],[17,12],[14,12],[16,16],[8,16],[10,12],[6,12]],'#646e75');fill(q,3,8,18,2,'#c1cbd0');}
  else if(k==='oven'){fill(q,4,14,16,8,'#7e5333');fill(q,5,12,14,3,'#d8a966');for(let i=7;i<18;i+=4)fill(q,i,13,1,2,'#925c32');}
  else if(k==='armor_rack')armor658(q,12,4,'#7a5857');
  else{fill(q,3,11,18,10,'#6d5037');fill(q,4,12,16,5,'#413653');for(let i=7;i<19;i+=5){poly(q,[[i-2,14],[i,12],[i+2,14],[i,17]],'#cdb27b');fine658(q,i,13,.5,.5,'#ffecd3');}}
  return true;
 }
 if(['painting','portrait','notice','rates','record'].includes(k)){fill(q,3,2,18,20,'#4c3628');fill(q,4,3,16,18,'#bd9e6c');fill(q,6,5,12,14,k==='record'?'#675450':'#a69980');if(k==='portrait'||k==='painting'){fill(q,10,7,4,5,'#cdb594');poly(q,[[7,17],[9,12],[15,12],[18,17]],'#625165');}else if(k==='record'){poly(q,[[7,7],[17,7],[17,17],[12,14],[7,17]],'#794b54');fill(q,11,8,2,5,'#c5ac70');}else for(let j=8;j<18;j+=3)fill(q,8,j,8-(j%2),1,'#75624d');return true;}
 if(k==='park_box'||k==='garden_cache'){
  const stone=k==='garden_cache';
  fill(q,4,17,16,5,'#403a3044');fill(q,4,12,16,8,stone?'#77786b':'#745036');
  fill(q,3,10,18,4,stone?'#a3a396':'#b98a52');fill(q,5,10,14,1,stone?'#d4d3bd':'#dbb681');
  fill(q,6,15,12,1,stone?'#535a51':'#4e3829');fill(q,11,14,2,3,'#c7aa65');return true;
 }
 if(k==='plaza_bowl'){
  poly(q,[[4,14],[20,14],[17,20],[7,20]],'#797a72');fill(q,4,14,16,2,'#bebdb0');fill(q,8,15,8,1,'#64898d');return true;
 }
 if(k==='garden_tag'||k==='road_sign'){
  const road=k==='road_sign';fill(q,11,road?7:11,2,road?15:11,'#78583b');
  fill(q,road?3:6,road?5:9,road?18:12,road?7:6,road?'#9f825f':'#bb9861');
  fill(q,road?4:7,road?5:9,road?16:10,1,'#d6b98b');fill(q,9,road?8:11,6,1,'#67503b');return true;
 }
 if(k==='paving'){
  poly(q,[[3,15],[12,12],[20,15],[12,20]],'#a7a397');line(q,8,14,14,18,'#77766d');fill(q,8,15,2,1,'#6c665b');fill(q,14,15,2,1,'#6c665b');return true;
 }
 if(k==='offering'){
  fill(q,5,18,14,4,'#89877a');fill(q,4,16,16,2,'#b5b0a0');fill(q,8,13,8,4,'#6b8054');
  for(const [x,y,color] of [[7,12,'#efe5ce'],[12,10,'#ae90ba'],[16,13,'#e0d8c1']]){fill(q,x,y,4,3,color);fill(q,x+1,y-1,2,5,color);}
  return true;
 }
 if(k==='prayer_record'){
  fill(q,2,17,20,5,'#655d55');fill(q,4,15,16,3,'#c9bca4');
  poly(q,[[5,7],[19,7],[21,15],[3,15]],'#d8c9a1');fill(q,5,7,14,1,'#f3e2b8');fill(q,11,8,1,6,'#9a835e');
  for(let j=9;j<=13;j+=2){fill(q,6,j,4,1,'#74614d');fill(q,13,j,5,1,'#74614d');}
  return true;
 }
 if(['chronicle','guestbook','shelf'].includes(k)){woodTop658(q,2,12,20,10);book658(q,7,8,k==='guestbook'?'#7a5050':'#5d6b62');return true;}
 if(k==='cargo'){woodTop658(q,4,9,16,13);line(q,6,11,18,20,'#503729');line(q,18,11,6,20,'#b39465');fill(q,10,13,4,3,'#d2bf92');return true;}
 if(k==='altar'){fill(q,4,16,16,6,'#797267');fill(q,5,14,14,3,'#c6bba3');poly(q,[[12,3],[16,8],[14,12],[18,14],[6,14],[10,12],[8,8]],'#d0c7b4');return true;}
 return false;
}

// Build659: city-only resident portraits. All sprites use the original foot
// position and 1.48 x 1.97 tile bounds. No combat-species registration.
const residentColors659=Object.freeze({
 resident:['#746586','#9c8ca3','#493f62'],farmer:['#576d47','#899363','#394d36'],
 priest:['#8d795e','#c2aa7a','#584b54'],scholar:['#4e657b','#7d9aa9','#344456'],
 guard:['#536570','#8a9ca1','#303d49'],smith:['#745247','#b28864','#49352d'],
 merchant:['#6e536d','#a88aa0','#49384e'],traveler:['#79664a','#b29a68','#4f4939'],
 elder:['#71675e','#a29a80','#4c4a40'],musician:['#875c66','#bc8c86','#563f55'],
 child:['#64808b','#99bac1','#3b5966'],worker:['#7a6044','#ab8d5c','#493e2e'],
 sailor:['#4d697b','#91b3bd','#34495d'],tavern:['#865c4c','#c19472','#563b38'],
 baker:['#9b7752','#e3d2ae','#5f5145']
});
export function npcAppearance659(o){
 const n=Math.abs(Math.floor(Number(o.look659??o.variant??0)||0)),role=o.type==='gate'?'guard':Object.hasOwn(residentColors659,o.role659)?o.role659:'resident';
 const species=['human','beast','horned','lizard','slime'].includes(o.species659)?o.species659:o.kind==='monster'?'horned':'human';
 const clothes=o.regionalCoat697?[o.regionalCoat697,residentColors659[role][1],residentColors659[role][2]]:residentColors659[role],hair=['#352b28','#70503a','#9e7650','#514047','#aaa393','#3c3738'][n%6];
 const skin=species==='lizard'?['#87935d','#75957f','#b09e67'][n%3]:species==='horned'?['#ad9f79','#9e8e87','#8d9c8d'][n%3]:species==='beast'?['#bb986f','#998a7f','#c6b597'][n%3]:['#e2b998','#d0a582','#c59a76','#e8c5a4'][n%4];
 return {n,role,species,coat:clothes[0],light:clothes[1],dark:clothes[2],hair,skin};
}
function residentShape659(q,a){
 const {n,role,species,coat,light,dark,hair,skin}=a;
 if(species==='slime'){
  const tones=n%2===0?['#345d74','#689cbd','#a6d4d6']:['#38685c','#74a590','#bbd6ac'];
  poly(q,[[3,26],[2,22],[4,17],[8,13],[12,11],[16,14],[20,18],[22,23],[20,27],[16,29],[7,29]],tones[0]);
  poly(q,[[4,25],[4,21],[7,17],[12,13],[16,16],[20,21],[20,25],[17,27],[7,27]],tones[1]);
  poly(q,[[6,20],[8,16],[12,15],[14,17],[10,18],[8,22]],tones[2]);fine658(q,9,17,2,1,'#e4f2dc');
  fill(q,7,22,2,2,'#2e3743');fill(q,15,22,2,2,'#2e3743');fine658(q,7.5,22,.5,.5,'#f0eacb');fine658(q,15.5,22,.5,.5,'#f0eacb');fill(q,10,25,4,1,'#365c5d');return;
 }
 const child=role==='child',elder=role==='elder',robe=role==='priest'||role==='scholar';
 if(child){q.translate(2.2,6);q.scale(.82,.82);}
 // Tails sit behind the coat, not in the hitbox.
 if(species==='beast'||species==='lizard'){
  poly(q,[[15,20],[20,18],[22,15],[23,18],[21,23],[17,25]],hair);poly(q,[[17,21],[20,19],[22,17],[20,22],[18,23]],species==='lizard'?skin:'#c2a481');
  if(species==='beast')fill(q,21,17,2,3,'#d0c3a9');
 }
 // Boots, overlapping coat, light-facing cloth folds.
 fill(q,6,25,5,4,'#302e30');fill(q,13,25,5,4,'#302e30');fill(q,6,27,5,2,'#59463b');fill(q,13,27,5,2,'#59463b');fine658(q,7,27,3,.5,'#a28b6c');fine658(q,14,27,3,.5,'#a28b6c');
 if(robe){poly(q,[[7,13],[17,13],[19,24],[17,28],[7,28],[5,24]],dark);poly(q,[[8,14],[16,14],[17,26],[7,26]],coat);fine658(q,8,25,8,1,light);}
 else{poly(q,[[7,13],[17,13],[19,18],[17,23],[17,26],[7,26],[7,23],[5,18]],dark);fill(q,8,14,8,10,coat);fill(q,9,24,6,2,dark);}
 fill(q,5,15,3,8,dark);fill(q,6,15,2,6,coat);fill(q,16,15,3,8,dark);fill(q,16,15,2,6,coat);
 fill(q,5,21,3,3,skin);fill(q,16,21,3,3,skin);fine658(q,6,21,1,.5,'#f0d0a5');fine658(q,16,21,1,.5,'#f0d0a5');
 poly(q,[[8,14],[12,17],[16,14],[15,16],[12,19],[9,16]],light);fine658(q,9,19,1,4,light);fill(q,8,21,8,2,'#504235');fill(q,11,21,2,2,'#d7b679');fine658(q,11.5,21,.5,.5,'#f0d6a5');
 // Face and hairstyle. Each type has a distinct silhouette.
 poly(q,[[7,5],[9,3],[15,3],[17,5],[17,11],[15,14],[9,14],[7,11]],'#4a3830');fill(q,8,6,8,6,skin);fill(q,9,11,6,3,skin);
 fill(q,7,9,1,2,skin);fill(q,16,9,1,2,skin);fine658(q,9,7,3,.5,'#f1cfac');fine658(q,10,12,4,.5,'#9f7868');
 if(species==='beast'){
  poly(q,[[5,2],[9,4],[9,8],[6,7]],hair);poly(q,[[19,2],[15,4],[15,8],[18,7]],hair);fill(q,6,4,1,2,'#c5a58b');fill(q,17,4,1,2,'#c5a58b');
  fill(q,9,10,6,3,'#dfc7a1');fill(q,11,10,2,1,'#523c34');fine658(q,11,12,2,.5,'#6f5146');
 }else if(species==='horned'){
  poly(q,[[7,7],[5,4],[5,1],[7,3],[9,5]],'#c8b58e');poly(q,[[17,7],[19,4],[19,1],[17,3],[15,5]],'#c8b58e');fine658(q,6,3,.5,2,'#e8d6b0');fine658(q,17.5,3,.5,2,'#e8d6b0');
  fill(q,8,5,8,2,hair);
 }else if(species==='lizard'){
  fill(q,8,5,8,2,skin);fill(q,9,10,7,3,skin);fill(q,10,12,5,1,'#a3ac79');fine658(q,11,10,3,.5,'#c6c893');
  for(let i=0;i<3;i++)fine658(q,10+i*1.5,4,.5,1,'#c4c491');fine658(q,10,11,.5,.5,'#3a493b');fine658(q,15,11,.5,.5,'#3a493b');
 }else{
  fill(q,7,4,10,3,elder?'#a5a29a':hair);
  if(n%3===0){fill(q,7,6,2,5,hair);fill(q,15,6,2,5,hair);fine658(q,8,4,6,.5,'#a58d75');}
  else if(n%3===1){fill(q,7,5,3,4,hair);fill(q,10,5,5,2,hair);fill(q,15,6,2,3,hair);}
  else{fill(q,7,6,2,8,hair);fill(q,15,5,2,8,hair);fine658(q,8,7,.5,6,'#c8ac8c');}
 }
 fill(q,9,9,1,1,'#322e32');fill(q,14,9,1,1,'#322e32');fine658(q,9,9,.5,.5,'#faf0d3');fine658(q,14,9,.5,.5,'#faf0d3');
 if(elder){fine658(q,9,8,2,.5,'#ded2b6');fine658(q,13,8,2,.5,'#ded2b6');fill(q,10,12,4,2,'#bdb4a3');}
 // Occupations have readable costume details rather than just recolors.
 if(role==='guard'){
  if(species==='human'){fill(q,7,3,10,5,'#798992');fill(q,6,6,12,2,'#46525c');fill(q,9,3,6,1,'#c3cac5');}
  fill(q,7,15,10,5,'#86969b');fine658(q,8,15,8,.5,'#d0d7d1');fill(q,9,17,6,2,'#56616b');fill(q,11,14,2,4,'#c8ae76');
  fill(q,20,4,1,24,'#a88a60');poly(q,[[18,4],[20.5,0],[23,4],[21,5],[20,7]],'#bac6c8');fine658(q,20.5,1,.5,4,'#e6e9d4');
 }else if(role==='smith'||role==='baker'||role==='tavern'){
  fill(q,9,16,6,9,role==='baker'?'#d4c5a7':role==='tavern'?'#dbc5a2':'#544235');fine658(q,9,16,6,.5,'#e4cea6');fill(q,8,15,1,4,light);fill(q,15,15,1,4,light);fine658(q,10,22,4,.5,'#927459');
  if(role==='baker'&&species==='human'){poly(q,[[6,5],[6,2],[8,1],[10,2],[13,1],[16,2],[18,4],[17,6]],'#ddd3bd');fill(q,7,5,10,2,'#b7a88e');}
  if(role==='smith'){fill(q,18,19,2,6,'#ad8959');fill(q,17,18,5,3,'#81898b');fine658(q,17.5,18,4,.5,'#c6ceca');}
  if(role==='tavern'){mug658(q,18,20);}
 }else if(role==='scholar'){
  fill(q,7,8,5,3,'#7d6248');fill(q,12,8,5,3,'#7d6248');fine658(q,8,9,3,.5,'#d0c2a3');fine658(q,13,9,3,.5,'#d0c2a3');book658(q,14,21,'#775753');
 }else if(role==='priest'){
  if(species==='human'){poly(q,[[6,8],[7,3],[12,1],[17,3],[18,8],[15,6],[9,6]],light);fill(q,8,5,8,1,dark);}
  fill(q,10,15,4,10,light);fill(q,11,17,2,5,'#d8b477');fine658(q,10,18,4,.5,'#f0d7a2');
 }else if(role==='merchant'){poly(q,[[6,20],[8,18],[11,20],[10,26],[6,26]],'#a78353');fill(q,7,20,3,1,'#d4b075');fine658(q,14,15,2,2,'#d2a46a');}
 else if(role==='farmer'||role==='worker'){
  if(species==='human'){fill(q,7,3,10,3,'#a38759');fill(q,5,5,14,2,'#c0a475');fine658(q,7,3,8,.5,'#e0c18c');}
  fill(q,6,19,4,7,'#795b3b');fine658(q,6,19,4,.5,'#b49567');
  if(role==='farmer'){fill(q,7,17,1,3,'#68844e');fill(q,8,16,2,2,'#a2ae6f');fine658(q,9,16,1,.5,'#cfb277');}
 }else if(role==='traveler'){poly(q,[[5,15],[7,14],[8,20],[7,26],[4,25],[3,19]],'#836341');fine658(q,5,16,.5,8,'#c3a16d');poly(q,[[8,14],[12,17],[16,14],[12,20]],light);}
 else if(role==='sailor'){
  fill(q,7,3,10,3,'#c0c8c3');fill(q,6,5,12,2,'#465b6a');fill(q,9,16,6,1,'#d5dcd5');fill(q,9,19,6,1,'#d5dcd5');
 }else if(role==='musician'){
  poly(q,[[15,20],[17,17],[21,18],[23,22],[21,26],[16,26],[14,24]],'#a77649');fill(q,17,20,4,4,'#d1a66b');line(q,18,22,22,14,'#5a4232');fine658(q,20,17,.5,5,'#e7d4a6');
  if(species==='human'){fill(q,7,4,10,3,dark);fill(q,6,6,12,1,light);poly(q,[[15,5],[17,0],[19,1],[17,5]],'#c9a77d');}
 }else if(role==='elder'){fill(q,20,14,1,14,'#92734c');fill(q,18,13,3,2,'#aa8c59');}
 if(child){fill(q,7,14,10,1,light);}
}
// Build671: sixteen generated NPC silhouettes in four 144×44 WebP strips.
// Role/species come from the existing resident profile; interaction geometry,
// identity, dialogue and quest state remain untouched.
export const CITY_NPC_ATLASES671=Object.freeze(['npc-0','npc-1','npc-2','npc-3']);
const CITY_NPC_ROLES671=Object.freeze({
 guard:0,smith:1,merchant:2,scholar:3,priest:4,farmer:5,traveler:6,elder:7,
 resident:8,child:9,tavern:10,baker:11,worker:1,sailor:6,musician:8
});
const CITY_NPC_SPECIES671=Object.freeze({beast:12,horned:13,lizard:14,slime:15});
const cityNPCImages671=new Map();
export function cityNPCSpec671(o){
 if(!o||!['npc','gate'].includes(o.type))return null;
 const appearance=npcAppearance659(o);
 const index=Object.hasOwn(CITY_NPC_SPECIES671,appearance.species)?CITY_NPC_SPECIES671[appearance.species]:CITY_NPC_ROLES671[appearance.role]??8;
 return {index,atlas:CITY_NPC_ATLASES671[Math.floor(index/4)],rect:[(index%4)*36,0,36,44],species:appearance.species,role:appearance.role};
}
function cityNPCImage671(name){
 if(typeof Image!=='function'||!CITY_NPC_ATLASES671.includes(name))return null;
 if(!cityNPCImages671.has(name)){
  const img=new Image();img.decoding='async';cityNPCImages671.set(name,img);
  img.src=new URL('../../assets/chapter-three/aurecia671/'+name+'.webp',import.meta.url).href;
 }
 const img=cityNPCImages671.get(name);
 return img.complete&&img.naturalWidth===144&&img.naturalHeight===44?img:null;
}
export function cityNPCRect671(o,p,s){
 const spec=cityNPCSpec671(o);if(!spec||!(s>0))return null;
 const factor=spec.role==='child'&&spec.species==='human'?.82:1;
 const w=s*1.43*factor,h=w*44/36;
 return {x:p.x+s*.5-w/2,y:p.y+s*.97-h,w,h};
}
function drawCityNPC671(c,o,p,s){
 const spec=cityNPCSpec671(o);if(!spec)return false;
 const img=cityNPCImage671(spec.atlas);if(!img)return false;
 const r=cityNPCRect671(o,p,s);
 c.save();c.fillStyle='rgba(24,21,19,.20)';c.beginPath();c.ellipse(p.x+s*.5,p.y+s*.88,s*.34,s*.105,0,0,Math.PI*2);c.fill();c.restore();
 c.imageSmoothingEnabled=false;c.drawImage(img,...spec.rect,r.x,r.y,r.w,r.h);
 return true;
}

// Build675: small, bottom-aligned investigation artwork. Existing object
// records remain the sole source of visibility and interaction. No new markers.
export const CITY_INSPECT_ATLASES675=Object.freeze(['props-0','props-1','props-2']);
const CITY_INSPECT_SLOTS675=Object.freeze({
 stone:[0,1.15],altar:[0,.98],root:[1,1.24],plaza_bowl:[2,1.12],
 road_sign:[3,1.22],garden_tag:[3,.82],park_box:[4,.9],garden_cache:[5,.98],
 offering:[6,.92],painting:[7,1.18],portrait:[7,1.08],notice:[8,1.2],rates:[8,1.2],
 chronicle:[9,1.02],shelf:[9,.92],guestbook:[9,1.02],prayer_record:[9,.94],
 record:[10,1.18],training:[11,1.23]
});
const CITY_INSPECT_EXISTING675=Object.freeze({
 grave:['gravestone',1.14],forge:['forge',1.12],armor_rack:['armorrack',1.12],
 display:['jewelcase',1.12],oven:['oven',1.12],cargo:['crates',1.06]
});
const cityInspectImages675=new Map();
export function cityInspectSpec675(o){
 if(o?.type!=='inspect')return null;
 if(Object.hasOwn(CITY_INSPECT_SLOTS675,o.kind)){
  const [slot,size]=CITY_INSPECT_SLOTS675[o.kind];
  return {source:'new',atlas:CITY_INSPECT_ATLASES675[Math.floor(slot/4)],rect:[slot%4*40,0,40,40],size,slot};
 }
 if(Object.hasOwn(CITY_INSPECT_EXISTING675,o.kind)){
  const [kind,size]=CITY_INSPECT_EXISTING675[o.kind],spec=CITY_DETAIL_SPECS672[kind];
  return {source:'detail',atlas:spec.atlas,rect:spec.rect,size};
 }
 // These are actual ground details, not another full-size object.
 return null;
}
function cityInspectImage675(atlas){
 if(typeof Image!=='function'||!CITY_INSPECT_ATLASES675.includes(atlas))return null;
 if(!cityInspectImages675.has(atlas)){
  const img=new Image();img.decoding='async';cityInspectImages675.set(atlas,img);
  img.src=new URL('../../assets/chapter-three/aurecia675/'+atlas+'.webp',import.meta.url).href;
 }
 const img=cityInspectImages675.get(atlas);
 return img.complete&&img.naturalWidth===160&&img.naturalHeight===40?img:null;
}
export function cityInspectRect675(o,p,s){
 const spec=cityInspectSpec675(o);if(!spec||!(s>0))return null;
 const [, ,iw,ih]=spec.rect,ratio=iw/ih,max=spec.size*s;
 const w=Math.min(max,max*ratio),h=w/ratio;
 return {x:p.x+s*.5-w/2,y:p.y+s*.93-h,w,h};
}
function drawCityInspect675(c,o,p,s){
 const spec=cityInspectSpec675(o);if(!spec)return false;
 const img=spec.source==='detail'?cityDetailImage672(spec.atlas):cityInspectImage675(spec.atlas);
 if(!img)return false;
 const r=cityInspectRect675(o,p,s);
 c.imageSmoothingEnabled=false;c.drawImage(img,...spec.rect,r.x,r.y,r.w,r.h);return true;
}

// Build677: themed exits and illustrated quest receipts in three 256×64 WebP strips.
const cityQuestSlots677=Object.freeze({woodExit:0,stoneExit:1,shopExit:2,necklace:3,bread:4,ledger:5,banner:6,leaf:7,water:8,flower:9,medallion:10,letter:11});
const cityQuestNames677=Object.freeze({necklace:'銀の首飾り',bread:'焼きたてのパン',ledger:'古い記録',banner:'古い軍旗',leaf:'若葉の木札',water:'水滴の木札',flower:'花の木札',medallion:'アウレシアの記念章',letter:'手紙・記録札'});
export const CITY_QUEST_ATLASES677=Object.freeze(['quest-0','quest-1','quest-2']);
const cityQuestImages677=new Map();
export function cityQuestArtSpec677(key){
 if(!Object.hasOwn(cityQuestSlots677,key))return null;
 const slot=cityQuestSlots677[key],atlas=CITY_QUEST_ATLASES677[Math.floor(slot/4)];
 return {key,atlas,rect:[slot%4*64,0,64,64],url:new URL('../../assets/chapter-three/aurecia677/'+atlas+'.webp',import.meta.url).href,label:cityQuestNames677[key]??'街へ戻る'};
}
export function cityExitArtSpec677(o){
 if(o?.type!=='exit')return null;
 const kind=['church','memorial','south_avenue','weapon','accessory'].includes(o.district)?'stoneExit':['residence_w','residence_e','inn','nursery','library'].includes(o.district)?'woodExit':'shopExit';
 return cityQuestArtSpec677(kind);
}
export function cityExitRect677(o,p,s){
 if(!cityExitArtSpec677(o)||!(s>0))return null;
 const size=s*2.35;return {x:p.x+s*.5-size/2,y:p.y+s*1.8-size,w:size,h:size};
}
function drawCityExit677(c,o,p,s){
 const spec=cityExitArtSpec677(o);if(!spec||typeof Image!=='function')return false;
 if(!cityQuestImages677.has(spec.atlas)){const img=new Image();img.decoding='async';cityQuestImages677.set(spec.atlas,img);img.src=spec.url;}
 const img=cityQuestImages677.get(spec.atlas);if(!img.complete||img.naturalWidth!==256||img.naturalHeight!==64)return false;
 const r=cityExitRect677(o,p,s);c.imageSmoothingEnabled=false;c.drawImage(img,...spec.rect,r.x,r.y,r.w,r.h);return true;
}

// Reuse the ordinary Chapter I monster sprites for civilian transformations.
const royalCitizenImages700=new Map();
function drawRoyalCitizen700(c,o,p,s){
 if(o.royalCitizenStatus700!=='changed'||!o.royalCitizenAsset700||typeof Image!=='function')return false;
 const folder=o.royalCitizenAsset700.replace(/idle1\.png$/,'');
 const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const pose=still?'idle1':['idle1','idle2','idle3','idle2'][Math.floor(Date.now()/320)%4],url=folder+pose+'.png';
 for(const frame of (still?['idle1']:['idle1','idle2','idle3'])){const path=folder+frame+'.png';if(!royalCitizenImages700.has(path)){const im=new Image();im.decoding='async';royalCitizenImages700.set(path,im);im.src=new URL('../../'+path,import.meta.url).href;}}
 let im=royalCitizenImages700.get(url);if(!im.complete||!im.naturalWidth||!im.naturalHeight){im=royalCitizenImages700.get(folder+'idle1.png');if(!im?.complete||!im.naturalWidth||!im.naturalHeight)return false;}
 const ratio=Math.min(s*1.7/im.naturalWidth,s*1.8/im.naturalHeight),w=im.naturalWidth*ratio,h=im.naturalHeight*ratio;
 c.imageSmoothingEnabled=false;c.drawImage(im,p.x+s*.5-w/2,p.y+s*.95-h,w,h);return true;
}
function drawPastPortal704(c,o,p,s){
 if(!o.pastPortal704)return false;
 const x=p.x+s*.5,y=p.y+s*.67;c.save();c.fillStyle='#372b48';c.strokeStyle='#b5a0d4';c.lineWidth=Math.max(1,s*.10);c.beginPath();c.ellipse(x,y-s*.62,s*.68,s*.92,0,0,Math.PI*2);c.fill();c.stroke();c.strokeStyle='#ebd7ff';c.lineWidth=Math.max(1,s*.035);c.beginPath();c.ellipse(x,y-s*.62,s*.47,s*.72,0,0,Math.PI*2);c.stroke();c.restore();return true;
}
export function cityProp650(c,o,p,s){
 if(drawPastPortal704(c,o,p,s))return true;
 if(drawRoyalCitizen700(c,o,p,s))return true;
 if(drawCityExit677(c,o,p,s))return true;
 if(drawCityInspect675(c,o,p,s))return true;
 if(drawRegionalNPC699(c,o,p,s))return true;
 if(!o.regionalCoat697&&drawCityNPC671(c,o,p,s))return true;
 if(o.type==='door'||o.type==='exit')return false;
 if(o.type==='inspect'){
  const key='inspect658:'+o.kind;let a=cacheRead658(spriteCache,key);if(a===false)return false;
  if(!a){a=canvas(48,48);const q=a.getContext('2d');q.scale(2,2);if(!inspectArt658(q,o)){cacheWrite658(spriteCache,key,false,SPRITE_CACHE_LIMIT658);return false;}cacheWrite658(spriteCache,key,a,SPRITE_CACHE_LIMIT658);}
  c.imageSmoothingEnabled=false;c.drawImage(a,p.x-s*.24,p.y-s*.52,s*1.48,s*1.48);return true;
 }
 if(!['npc','gate'].includes(o.type))return false;
 const appearance=npcAppearance659(o),key=['npc659',appearance.species,appearance.role,appearance.n,appearance.coat].join(':');let a=cacheRead658(spriteCache,key);
 if(!a){a=canvas(48,64);const q=a.getContext('2d');q.imageSmoothingEnabled=false;q.scale(2,2);fill(q,4,28,16,2,'#302a2755');q.save();residentShape659(q,appearance);q.restore();cacheWrite658(spriteCache,key,a,SPRITE_CACHE_LIMIT658);}
 c.imageSmoothingEnabled=false;c.drawImage(a,p.x-s*.24,p.y-s*.91,s*1.48,s*1.97);return true;
}
