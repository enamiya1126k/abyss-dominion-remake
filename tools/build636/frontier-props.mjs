// Original transparent pixel scenery. Authored shapes on 64x64 logical pixels,
// exported at 2x. No external artwork or random state.
export const PROP_KINDS636=Object.freeze(['watchtower','fortress-gate','broken-wall','banner','supply-crates','waystone']);
const N=64,stone=['#292820','#403b30','#594d3d','#72614b','#8e795b','#a58f6c','#c0a684'],moss=['#35402a','#485338','#60613b'],wood=['#291e18','#443022','#654731','#89613c','#ad8050'],metal=['#292a29','#514c40','#97896a','#c6ad70'],red=['#351e20','#54282b','#773338','#a54a46','#bc6251'];
const u32=v=>[(v>>>24)&255,(v>>>16)&255,(v>>>8)&255,v&255],ascii=s=>Array.from(s,c=>c.charCodeAt(0));
const concat=(...a)=>{const out=new Uint8Array(a.reduce((n,p)=>n+p.length,0));let i=0;for(const p of a){out.set(p,i);i+=p.length;}return out;};
function crc32(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;}
function chunk(n,d){const body=concat(ascii(n),d);return concat(u32(d.length),body,u32(crc32(body)));}
function zlib(data){let a=1,b=0;for(const v of data){a=(a+v)%65521;b=(b+a)%65521;}const parts=[new Uint8Array([0x78,1])];for(let i=0;i<data.length;){const n=Math.min(65535,data.length-i),v=(~n)&65535;parts.push(new Uint8Array([i+n===data.length?1:0,n&255,n>>>8,v&255,v>>>8]),data.subarray(i,i+n));i+=n;}return concat(...parts,u32((b<<16)|a));}
const hash=(x,y,s=0)=>{let v=Math.imul(x+91,374761393)^Math.imul(y+71,668265263)^Math.imul(s+11,1274126177);v=Math.imul(v^(v>>>13),1274126177);return((v^(v>>>16))>>>0)/4294967296;};
function artist(){
 const pix=Array.from({length:N},()=>Array(N).fill(null));
 const dot=(x,y,c)=>{if(x>=0&&x<N&&y>=0&&y<N)pix[y][x]=c;};
 const rect=(x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)dot(i,j,c);};
 function poly(points,c){let xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);for(let y=Math.floor(Math.min(...ys));y<=Math.ceil(Math.max(...ys));y++)for(let x=Math.floor(Math.min(...xs));x<=Math.ceil(Math.max(...xs));x++){let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const [a,b]=points[i],[d,e]=points[j];if((b>y+.5)!==(e>y+.5)&&x+.5<(d-a)*(y+.5-b)/(e-b)+a)inside=!inside;}if(inside)dot(x,y,c);}}
 function line(x,y,x2,y2,c){let dx=Math.abs(x2-x),dy=-Math.abs(y2-y),sx=x<x2?1:-1,sy=y<y2?1:-1,err=dx+dy;for(;;){dot(x,y,c);if(x===x2&&y===y2)break;const e=2*err;if(e>=dy){err+=dy;x+=sx;}if(e<=dx){err+=dx;y+=sy;}}}
 function masonry(x,y,w,h,{dark=false,block=9,row=6,seed=1}={}){
  rect(x,y,w,h,stone[dark?1:2]);
  for(let j=0;j<h;j+=row){const shift=(Math.floor(j/row)%2)*Math.floor(block/2);for(let i=-shift;i<w;i+=block){
   const l=Math.max(0,i),r=Math.min(w,i+block-1),bottom=Math.min(h,j+row-1),tone=dark?2+Math.floor(hash(i,j,seed)*2):3+Math.floor(hash(i,j,seed)*2);
   if(r<=l)continue;
   rect(x+l,y+j,r-l,bottom-j,stone[tone]);rect(x+l,y+j,r-l,1,stone[Math.min(6,tone+1)]);
   rect(x+l,y+j,1,bottom-j,stone[Math.min(6,tone+1)]);
   for(let p=0;p<Math.ceil((r-l)*(bottom-j)/6);p++){const xx=x+l+Math.floor(hash(p,j,seed+13)*(r-l)),yy=y+j+Math.floor(hash(i,p,seed+25)*(bottom-j));dot(xx,yy,stone[Math.max(1,tone-1)]);}
   if(hash(i,j,seed+33)>.86){const mx=x+l+1;dot(mx,y+bottom-1,moss[0]);dot(mx+1,y+bottom-1,moss[1]);}
  }}
 }
 const shadow=(x,y,w)=>poly([[x,y],[x+w-4,y],[x+w,y+2],[x+w-4,y+4],[x+3,y+4],[x-3,y+2]],'#24231f88');
 function post(x,y,h){rect(x,y,4,h,wood[0]);rect(x,y,2,h,wood[3]);rect(x,y,1,h,wood[4]);}
 function crest(x,y){poly([[x,y-3],[x+3,y],[x,y+3],[x-3,y]],metal[3]);dot(x,y,red[0]);}
 function flag(x,y,dir=1){
  post(x,y,39);rect(x-1,y-2,6,3,metal[1]);rect(x,y-3,4,1,metal[3]);rect(x+2,y+3,dir===1?17:0,2,wood[1]);
  const a=dir===1?x+3:x-16;
  poly([[a,y+4],[a+16,y+4],[a+16,y+25],[a+10,y+22],[a+6,y+26],[a,y+24]],red[0]);
  poly([[a+1,y+5],[a+15,y+5],[a+15,y+22],[a+10,y+19],[a+6,y+23],[a+1,y+21]],red[2]);
  rect(a+2,y+6,1,15,red[3]);rect(a+13,y+5,1,17,red[1]);rect(a+2,y+5,11,1,red[4]);crest(a+8,y+13);
 }
 function crate(x,y,w,h){
  poly([[x,y],[x+5,y-5],[x+w+5,y-5],[x+w,y]],wood[4]);poly([[x+w,y],[x+w+5,y-5],[x+w+5,y+h-4],[x+w,y+h]],wood[1]);
  rect(x,y,w,h,wood[1]);rect(x+1,y+1,w-2,h-2,wood[3]);
  for(let i=x+3;i<x+w-1;i+=4)rect(i,y+2,1,h-3,wood[2]);
  rect(x+1,y+1,w-2,2,wood[4]);rect(x+1,y+h-3,w-2,2,wood[0]);
  line(x+2,y+2,x+w-3,y+h-4,wood[4]);line(x+3,y+2,x+w-2,y+h-4,wood[2]);
  dot(x+2,y+2,metal[2]);dot(x+w-3,y+h-4,metal[1]);
 }
 return{pix,dot,rect,poly,line,masonry,shadow,post,flag,crate,crest};
}
function draw(kind){
 const a=artist(),{pix,dot,rect,poly,line,masonry,shadow,post,flag,crate,crest}=a;
 if(kind==='watchtower'){
  shadow(13,57,40);
  poly([[12,20],[21,14],[49,14],[54,21],[52,59],[12,59]],stone[0]);
  masonry(15,22,28,36,{block:9,row:6,seed:3});masonry(43,22,8,36,{dark:true,block:8,row:6,seed:5});
  rect(14,52,39,6,stone[2]);rect(14,52,29,2,stone[5]);
  rect(26,34,6,13,stone[1]);rect(27,35,4,9,'#1d211e');rect(25,47,8,2,stone[5]);
  poly([[10,21],[15,15],[53,15],[56,20],[52,24],[12,24]],stone[1]);
  rect(12,16,40,6,stone[4]);rect(13,16,37,2,stone[6]);
  for(let i=13;i<51;i+=10){rect(i,9,7,10,stone[3]);rect(i,9,7,2,stone[6]);rect(i+5,11,2,8,stone[1]);}
  rect(13,19,39,2,stone[2]);rect(15,23,36,1,stone[5]);flag(31,3,1);
  rect(26,35,1,10,stone[3]);
 }else if(kind==='fortress-gate'){
  shadow(4,58,56);
  poly([[4,19],[11,11],[56,11],[61,19],[61,59],[4,59]],stone[0]);
  masonry(6,20,51,38,{block:12,row:7,seed:8});masonry(55,20,5,37,{dark:true,block:5,row:7,seed:9});
  rect(5,16,54,6,stone[2]);rect(5,16,53,2,stone[6]);
  for(let i=6;i<58;i+=11){rect(i,7,8,11,stone[3]);rect(i,7,8,2,stone[6]);rect(i+6,9,2,9,stone[1]);}
  poly([[19,59],[19,37],[21,30],[27,25],[36,25],[43,30],[46,37],[46,59]],stone[1]);
  poly([[22,59],[22,37],[24,31],[28,28],[35,28],[41,32],[43,37],[43,59]],'#171b1a');
  for(let x=24;x<=40;x+=4){rect(x,37,3,22,wood[1]);rect(x,38,1,21,wood[3]);}
  rect(23,45,20,3,metal[0]);rect(23,45,20,1,metal[2]);rect(23,54,20,2,metal[0]);
  for(let i=0;i<2;i++){const x=i?48:9;rect(x,29,5,20,stone[1]);rect(x,29,4,17,red[2]);rect(x,29,4,1,red[4]);dot(x+2,36,metal[3]);}
  rect(4,56,14,3,stone[4]);rect(47,56,13,3,stone[3]);
 }else if(kind==='broken-wall'){
  shadow(6,58,52);
  masonry(7,34,48,24,{block:10,row:6,seed:21});
  poly([[6,35],[6,21],[15,21],[15,16],[24,16],[24,28],[35,28],[35,33],[44,33],[44,26],[53,26],[53,35]],stone[1]);
  masonry(8,22,14,12,{block:7,row:6,seed:22});masonry(22,29,12,6,{block:6,row:6,seed:23});masonry(45,27,7,8,{block:7,row:4,seed:24});
  line(17,34,23,40,stone[0]);line(23,40,22,49,stone[0]);line(36,42,39,50,stone[1]);
  poly([[6,55],[13,50],[20,53],[19,59],[8,60]],stone[4]);poly([[37,58],[45,53],[52,55],[55,59]],stone[3]);
  rect(8,54,5,1,stone[6]);rect(44,54,5,1,stone[5]);
  for(let i=0;i<15;i++){let x=8+Math.floor(hash(i,1,43)*47),y=54+Math.floor(hash(i,2,43)*7);dot(x,y,moss[i%3]);if(i%2===0)dot(x,y-1,moss[1]);}
 }else if(kind==='banner'){
  shadow(22,58,20);poly([[23,54],[28,50],[36,50],[41,55],[41,59],[23,59]],stone[1]);rect(25,53,14,4,stone[4]);rect(25,53,12,1,stone[6]);flag(30,17,1);
 }else if(kind==='supply-crates'){
  shadow(10,57,46);crate(12,44,21,14);crate(35,47,14,11);crate(24,33,18,13);
  rect(13,57,20,1,wood[0]);
 }else if(kind==='waystone'){
  shadow(14,57,35);
  poly([[17,56],[23,49],[23,22],[28,13],[35,10],[43,16],[44,49],[50,56],[50,59],[17,59]],stone[0]);
  poly([[25,48],[25,22],[30,15],[35,13],[40,17],[40,48]],stone[4]);
  poly([[40,17],[43,17],[43,48],[40,48]],stone[2]);
  line(26,23,30,16,stone[6]);line(26,24,26,47,stone[5]);
  rect(21,49,25,7,stone[3]);rect(21,49,24,2,stone[6]);
  poly([[17,56],[50,56],[46,59],[21,59]],stone[4]);
  crest(33,28);line(29,36,37,36,stone[2]);line(29,39,35,39,stone[2]);
  dot(22,53,moss[1]);dot(24,53,moss[2]);dot(43,55,moss[0]);
 }else throw Error('Unknown prop '+kind);
 return pix;
}
export function frontierPropPng636(kind){
 if(!PROP_KINDS636.includes(kind))throw Error('Unknown prop '+kind);
 const pix=draw(kind),width=128,height=128,colors=[null,...new Set(pix.flat().filter(Boolean))],indexes=new Map(colors.map((c,i)=>[c,i])),raw=new Uint8Array((width+1)*height);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)raw[y*(width+1)+1+x]=indexes.get(pix[y>>1][x>>1]);
 const plte=colors.flatMap(c=>c?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):[0,0,0]),alpha=colors.map(c=>c?(c.length===9?parseInt(c.slice(7,9),16):255):0);
 return concat([137,80,78,71,13,10,26,10],chunk('IHDR',concat(u32(width),u32(height),[8,3,0,0,0])),chunk('PLTE',plte),chunk('tRNS',alpha),chunk('IDAT',zlib(raw)),chunk('IEND',[]));
}
