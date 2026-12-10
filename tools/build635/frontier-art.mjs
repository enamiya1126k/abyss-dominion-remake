// Original pixel-art terrain atlases for the Chapter III frontier preview.
// Logical pixel resolution: 192x192 per panel; exported at 2x.
// Left panel = floor, right panel = wall, matching the existing atlas sampler.
// No external textures, randomness or asset dependencies.
export const KINDS635=['wilderness','road','spring','fortress'];
const palettes={
 wilderness:{soil:['#493f2a','#574b31','#645639','#746344','#82704b','#8c7851'],green:['#2e3825','#39462b','#495334','#59613a','#697046'],stone:['#514a3b','#625a49','#756b55','#8a7e65','#9f9073'],wall:['#34332b','#413e33','#504b3b','#605a46','#72654e']},
 road:{soil:['#403a30','#4d4637','#5b5341','#6c6250','#82725a'],green:['#303a29','#414c33','#4c583a','#616a46'],stone:['#4f4c44','#625d51','#716c5c','#827c69','#9c9279','#b0a388'],wall:['#303232','#3c3d38','#4b4b42','#5e5b4c','#73705c']},
 spring:{soil:['#344039','#414e42','#4d5d4c','#5d6b56','#6e775c'],green:['#314b38','#426344','#54764b','#67875a'],stone:['#424e47','#54635a','#667467','#788477','#8f9884','#a8ad98'],wall:['#293934','#354640','#45564a','#58665a','#6b7969']},
 fortress:{soil:['#433b31','#52493b','#675844','#7b694f','#8c7859'],green:['#3c4431','#4c5239','#646447','#747251'],stone:['#564b3e','#6d5e4b','#806e56','#978264','#aa9675','#c0ab87'],wall:['#332f2a','#423a30','#534735','#66553f','#7c674b']}
};
const N=192,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function hash(x,y,s){let n=Math.imul(x+131,374761393)^Math.imul(y+173,668265263)^Math.imul(s+11,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
const mix=(a,b,t)=>a+(b-a)*t;
function noise(x,y,step,seed){const i=Math.floor(x/step),j=Math.floor(y/step),u=x/step-i,v=y/step-j;const a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j,seed),hash(i+1,j,seed),a),mix(hash(i,j+1,seed),hash(i+1,j+1,seed),a),b);}
const choose=(list,v)=>list[clamp(Math.floor(v*list.length),0,list.length-1)];
function ground(p,x,y,seed){
 const a=noise(x,y,17,seed),b=noise(x,y,6,seed+1),r=hash(x,y,seed+2);
 const moss=noise(x,y,28,seed+4)*.75+noise(x,y,9,seed+5)*.25;
 if(moss>.63)return choose(p.green,(moss-.59)*1.5+b*.38+r*.23);
 return choose(p.soil,a*.53+b*.29+r*.18);
}
// Staggered worn polygonal masonry. Pixel edge highlights and chipped mortar
// give a consistent upper-left lighting direction even when cropped by Canvas.
function masonry(p,x,y,seed,kind,wall){
 const w=wall?23:kind==='fortress'?32:18,h=wall?13:kind==='fortress'?21:15;
 const row=Math.floor(y/h),col=Math.floor((x+(row%2)*w*.5)/w);
 const dy=y-row*h,shift=(row%2)*w*.5,dx=x+shift-col*w;
 const warp=noise(x,y,5,seed+21)*2.5-1.25;
 const edgeL=dx+warp,edgeR=w-dx-warp,edgeT=dy+(noise(x,y,9,seed+13)-.5)*2,edgeB=h-dy-(noise(x,y,9,seed+13)-.5)*2;
 const palette=wall?p.wall:p.stone;
 const tone=hash(col,row,seed+9)*.43+noise(x,y,20,seed+2)*.26+noise(x,y,4,seed+1)*.16+hash(x,y,seed+3)*.15;
 if(Math.min(edgeL,edgeR,edgeT,edgeB)<1.1)return choose(wall?p.wall:p.soil,.08+hash(x,y,seed+11)*.22);
 if(edgeT<2.6||edgeL<2.0)return choose(palette,tone+.22);
 if(edgeB<2.7||edgeR<2.0)return choose(palette,tone-.25);
 if(noise(x,y,8,seed+22)>.73&&hash(col,row,seed+23)>.47)return choose(p.green,.18+hash(x,y,seed+24)*.40);
 const crack=hash(col,row,seed+12)>.81&&Math.abs(dx-(dy*.65+5+noise(x,y,4,seed+30)*4))<.58&&dy>4&&dy<h-3;
 if(crack)return choose(palette,.12);
 return choose(palette,tone);
}
function rocky(p,x,y,seed){
 const v=noise(x,y,22,seed)*.61+noise(x,y,7,seed+1)*.25+hash(x,y,seed+2)*.14;
 const crease=Math.abs(noise(x,y,17,seed+14)-.5)<.033;
 const moss=noise(x,y,25,seed+31);
 return crease?p.wall[0]:moss>.74?choose(p.green,v*.75):choose(p.wall,v);
}
function panel(kind,wall,seed){
 const p=palettes[kind],pixels=Array.from({length:N},()=>Array(N));
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  pixels[y][x]=wall?(kind==='wilderness'?rocky(p,x,y,seed):masonry(p,x,y,seed,kind,true)):kind==='wilderness'?ground(p,x,y,seed):masonry(p,x,y,seed,kind,false);
 }
 // Carefully restricted small details: fallen gravel, low grass blades, tiny
 // moss fragments. These are texture only and never obscure actual objects.
 const plot=(x,y,c)=>{if(x>=0&&x<N&&y>=0&&y<N)pixels[y][x]=c;};
 for(let n=0;n<(wall?45:kind==='wilderness'?155:85);n++){
  const x=Math.floor(hash(n,1,seed+45)*(N-8))+4,y=Math.floor(hash(n,2,seed+45)*(N-8))+4;
  if(hash(n,3,seed+45)<(kind==='wilderness'?.62:kind==='spring'?.68:.24)){
   const size=2+Math.floor(hash(n,4,seed+45)*4);
   for(let k=0;k<size;k++){
    const a=x+k-2,b=y+(k%2);plot(a,b,p.green[0]);plot(a,b-1,p.green[1]);if(k%2===0){plot(a,b-2,p.green[2]);plot(a,b-3,p.green[p.green.length-1]);}
   }
  }else{
   const s=1+Math.floor(hash(n,6,seed+45)*3);
   for(let j=0;j<s;j++)for(let i=0;i<s+1;i++){if(i===0&&j===0)continue;plot(x+i,y+j,p.stone[clamp(Math.floor(hash(n+i,j,seed+60)*3)+1,0,p.stone.length-1)]);}
   plot(x+1,y-1,p.stone[p.stone.length-1]);plot(x+1,y+s,p.soil[0]);plot(x+s,y+s,p.soil[0]);
  }
 }
 return pixels;
}
export function frontierAtlasSvg635(kind){
 if(!KINDS635.includes(kind))throw new Error('Unknown frontier atlas: '+kind);
 const seed=635+KINDS635.indexOf(kind)*79,panels=[panel(kind,false,seed),panel(kind,true,seed+197)],groups=new Map();
 for(let k=0;k<2;k++)for(let y=0;y<N;y++){const row=panels[k][y];for(let x=0;x<N;){const color=row[x],start=x;while(x<N&&row[x]===color)x++;const shape='M'+(start+k*N)+' '+y+'h'+(x-start)+'v1h-'+(x-start)+'z';if(!groups.has(color))groups.set(color,[]);groups.get(color).push(shape);}}
 const paths=[...groups].map(([color,segments])=>'<path fill="'+color+'" d="'+segments.join('')+'"/>').join('\n');
 return '<svg xmlns="http://www.w3.org/2000/svg" width="768" height="384" viewBox="0 0 384 192" shape-rendering="crispEdges">\n<title>Chapter III frontier: '+kind+' — floor / wall</title>\n'+paths+'\n</svg>\n';
}

// Deterministic indexed PNG: duplicate logical pixels 2x, use bounded
// uncompressed DEFLATE blocks, palette and CRCs. Browser decodes a simple
// raster rather than tessellating tens of thousands of SVG subpaths.
const u32=v=>[(v>>>24)&255,(v>>>16)&255,(v>>>8)&255,v&255];
const ascii=s=>Array.from(s,c=>c.charCodeAt(0));
const concat=(...parts)=>{const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let pos=0;for(const p of parts){out.set(p,pos);pos+=p.length;}return out;};
function crc32(bytes){let crc=0xffffffff;for(const byte of bytes){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return(crc^0xffffffff)>>>0;}
function chunk(name,data){const body=concat(ascii(name),data);return concat(u32(data.length),body,u32(crc32(body)));}
function storedZlib(data){
 const out=[new Uint8Array([0x78,0x01])];let a=1,b=0;
 for(const v of data){a=(a+v)%65521;b=(b+a)%65521;}
 for(let i=0;i<data.length;){const size=Math.min(65535,data.length-i),last=i+size===data.length,inv=(~size)&65535;
  out.push(new Uint8Array([last?1:0,size&255,size>>>8,inv&255,inv>>>8]),data.subarray(i,i+size));i+=size;}
 out.push(new Uint8Array(u32((b<<16)|a)));return concat(...out);
}
export function frontierAtlasPng635(kind){
 if(!KINDS635.includes(kind))throw Error('Unknown frontier atlas: '+kind);
 const seed=635+KINDS635.indexOf(kind)*79,panels=[panel(kind,false,seed),panel(kind,true,seed+197)];
 const width=N*4,height=N*2,colors=[...new Set(panels.flat(2))],indexes=new Map(colors.map((c,i)=>[c,i]));
 const raw=new Uint8Array((width+1)*height);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)raw[y*(width+1)+1+x]=indexes.get(panels[Math.floor(x/(N*2))][Math.floor(y/2)][Math.floor(x/2)%N]);
 const plte=colors.flatMap(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
 return concat([137,80,78,71,13,10,26,10],chunk('IHDR',concat(u32(width),u32(height),[8,3,0,0,0])),chunk('PLTE',plte),chunk('IDAT',storedZlib(raw)),chunk('IEND',[]));
}
