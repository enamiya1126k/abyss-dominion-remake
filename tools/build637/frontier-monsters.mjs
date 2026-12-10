export const MONSTER_KINDS637=Object.freeze(['gardo','veira','lumea']);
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
 const {pix,dot,rect,poly,line,shadow}=artist();
 const outline='#1d2021',edge='#2e3030';
 const fill=(points,c)=>poly(points,c);
 const texture=(x,y,w,h,palette,seed)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(pix[j]?.[i]&&palette.includes(pix[j][i])&&hash(i,j,seed)>.79){const a=palette.indexOf(pix[j][i]);dot(i,j,palette[Math.max(0,a-1)]);}};
 if(kind==='gardo'){
  const a=['#333a38','#49504a','#62695d','#808270','#a4a38b','#c2b68c'],b=['#4a3d30','#655343','#88765b','#a58b65'];
  shadow(6,57,50);
  // low, armored horned quadruped; broad stone carapace, brass collar.
  fill([[4,39],[6,28],[14,22],[24,18],[39,20],[48,27],[56,29],[61,37],[57,47],[48,50],[43,57],[34,57],[33,46],[22,46],[19,57],[10,57],[8,47]],outline);
  fill([[7,31],[17,25],[39,24],[47,30],[49,43],[38,47],[16,44],[8,40]],b[1]);
  fill([[11,43],[19,43],[19,55],[10,55]],a[0]);fill([[34,43],[43,43],[42,55],[34,55]],a[0]);
  rect(11,53,8,3,a[2]);rect(35,53,8,3,a[2]);rect(9,56,11,2,outline);rect(33,56,11,2,outline);
  fill([[8,33],[10,23],[19,16],[29,16],[41,20],[46,30],[41,39],[12,39]],edge);
  fill([[10,30],[13,23],[21,19],[29,19],[38,23],[43,30],[39,35],[13,35]],a[2]);
  // Three interlocking armor plates with hard upper-left bevels.
  fill([[10,26],[18,19],[24,19],[25,28],[19,35],[12,34]],a[3]);
  fill([[24,18],[30,17],[37,22],[35,31],[27,34],[22,28]],a[2]);
  fill([[36,22],[41,24],[45,31],[39,38],[34,32]],a[3]);
  line(12,25,19,19,a[5]);line(24,19,30,18,a[4]);line(37,23,41,25,a[5]);line(12,36,39,36,a[0]);
  line(19,23,16,31,a[1]);line(31,22,28,29,a[0]);dot(35,25,a[5]);dot(16,27,a[4]);
  fill([[43,26],[51,25],[57,31],[61,38],[58,44],[48,45],[43,37]],outline);
  fill([[45,29],[51,28],[56,33],[58,40],[53,43],[46,40]],a[2]);fill([[48,34],[55,34],[58,38],[54,41],[49,40]],b[1]);
  fill([[49,29],[51,18],[55,16],[56,25],[54,31]],a[5]);line(52,20,53,28,a[3]);
  fill([[57,35],[62,31],[63,33],[61,39],[57,41]],a[4]);
  rect(51,33,4,2,'#d7bb64');dot(54,33,'#38291b');
  line(43,30,43,40,'#c3a368');line(44,30,44,40,'#8e6e44');
  rect(23,40,7,5,a[1]);rect(24,40,5,2,a[3]);texture(8,18,37,22,a,637);
 }else if(kind==='veira'){
  const a=['#253a3b','#365353','#4d706a','#73918a','#a3b8a6','#d0dbc2'],f=['#333a43','#4a535a','#6b7879','#8f9b94','#bac5b2'];
  shadow(6,57,51);
  // Long-limbed wolf with swept tail and blade-shaped mane.
  fill([[6,40],[3,28],[9,32],[15,36],[23,27],[33,25],[40,19],[47,16],[54,22],[62,32],[60,38],[51,42],[42,41],[34,46],[26,48],[24,57],[16,57],[17,44],[11,46]],outline);
  fill([[8,39],[10,35],[17,39],[24,30],[32,28],[40,28],[46,35],[37,43],[25,45],[18,43]],f[2]);
  fill([[9,39],[5,30],[12,36],[19,39],[17,42],[11,42]],a[2]);line(6,32,13,38,a[4]);
  fill([[17,43],[23,44],[22,54],[19,57],[13,57],[16,54]],f[1]);fill([[32,43],[39,42],[41,52],[46,55],[45,57],[37,56]],f[1]);
  fill([[42,32],[48,39],[47,51],[50,55],[49,57],[42,56],[40,45]],f[3]);
  rect(14,56,8,2,f[3]);rect(42,56,8,2,f[4]);
  fill([[31,27],[40,15],[44,7],[46,17],[53,10],[55,23],[59,27],[63,32],[59,36],[51,37],[45,43],[36,40],[40,32]],outline);
  fill([[35,28],[41,19],[45,11],[46,22],[52,15],[54,25],[58,28],[60,32],[56,34],[50,34],[44,38],[39,36],[43,29]],f[3]);
  fill([[46,25],[51,23],[55,26],[59,31],[55,33],[49,32]],a[1]);
  fill([[34,31],[43,25],[40,34],[43,34],[36,40],[30,36]],a[3]);
  fill([[21,31],[29,28],[35,29],[30,34],[35,34],[26,39],[20,38]],a[2]);
  line(22,31,30,29,a[4]);line(34,31,42,26,a[5]);line(43,19,45,13,f[4]);line(51,19,53,16,f[4]);
  rect(51,27,4,2,'#e4efaa');dot(54,27,outline);rect(59,31,3,2,outline);line(52,35,58,35,edge);
  texture(16,27,22,18,f,638);
 }else if(kind==='lumea'){
  const a=['#273b31','#3a5540','#51744e','#739154','#9aab62','#c1cc80'],g=['#6f5634','#a58549','#cbae62','#e5d58a','#f4e8b5'];
  shadow(17,57,30);
  // Four moss-green crystalline wings, delicate gold veins, luminous body.
  fill([[30,28],[23,13],[9,7],[5,11],[7,26],[15,34],[8,38],[11,48],[23,51],[29,43],[34,43],[42,51],[54,46],[56,37],[49,32],[58,22],[59,10],[54,7],[40,13],[34,27]],outline);
  fill([[28,29],[22,15],[10,10],[8,13],[10,25],[18,33],[27,33]],a[2]);fill([[36,29],[42,15],[54,10],[56,13],[54,24],[46,32],[37,33]],a[2]);
  fill([[27,35],[17,35],[11,39],[13,46],[22,48],[29,41]],a[3]);fill([[37,35],[47,35],[53,39],[51,45],[43,48],[35,41]],a[3]);
  fill([[12,15],[21,19],[25,28],[18,25]],a[4]);fill([[52,15],[43,19],[39,28],[46,25]],a[4]);
  line(11,11,24,20,g[2]);line(24,20,28,32,g[1]);line(10,23,24,25,a[5]);line(18,16,17,26,a[1]);
  line(54,11,40,20,g[2]);line(40,20,36,32,g[1]);line(54,23,40,25,a[5]);line(46,16,47,26,a[1]);
  line(13,39,26,39,g[2]);line(51,39,38,39,g[2]);line(17,46,26,40,a[5]);line(47,46,38,40,a[5]);
  for(const [x,y] of [[15,17],[20,26],[49,17],[44,26],[17,42],[47,42]]){dot(x,y,g[3]);dot(x+1,y,g[2]);dot(x,y+1,g[1]);}
  fill([[30,21],[34,21],[37,28],[37,40],[34,49],[31,51],[27,42],[27,30]],outline);
  fill([[30,24],[34,24],[35,30],[35,39],[33,46],[30,42],[29,31]],g[1]);rect(30,30,4,9,g[3]);dot(31,32,g[4]);rect(30,25,4,2,a[1]);
  line(30,23,25,15,g[1]);line(34,23,39,15,g[1]);dot(25,15,g[3]);dot(39,15,g[3]);dot(30,25,'#f5ebba');dot(34,25,'#f5ebba');
  texture(8,10,48,37,a,639);
 }else throw Error('Unknown monster '+kind);
 return pix;
}
export function frontierMonsterPng637(kind){
 if(!MONSTER_KINDS637.includes(kind))throw Error('Unknown prop '+kind);
 const pix=draw(kind),width=128,height=128,colors=[null,...new Set(pix.flat().filter(Boolean))],indexes=new Map(colors.map((c,i)=>[c,i])),raw=new Uint8Array((width+1)*height);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)raw[y*(width+1)+1+x]=indexes.get(pix[y>>1][x>>1]);
 const plte=colors.flatMap(c=>c?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):[0,0,0]),alpha=colors.map(c=>c?(c.length===9?parseInt(c.slice(7,9),16):255):0);
 return concat([137,80,78,71,13,10,26,10],chunk('IHDR',concat(u32(width),u32(height),[8,3,0,0,0])),chunk('PLTE',plte),chunk('tRNS',alpha),chunk('IDAT',zlib(raw)),chunk('IEND',[]));
}
