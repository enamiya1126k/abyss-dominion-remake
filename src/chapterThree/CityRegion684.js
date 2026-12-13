// First regional exploration prototype. No persistent save, reward or network writes.
import {cityGuardianStatus681,cityGuardianRecord681} from './CityGuardian681.js';
export const FOREST_REGION684=Object.freeze({id:'filnea',name:'森林都市フィルネア',route:'forest_road'});
const ledgers=new WeakMap();
const same=(a,b)=>a?.x===b?.x&&a?.y===b?.y;
const grid=(cols,rows,fn)=>Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>fn(x,y)));
export function createForestWorld684(){
 const cols=40,rows=34,tiles=grid(cols,rows,(x,y)=>x===0||y===0||x===cols-1||y===rows-1?1:0),terrain=grid(cols,rows,(x,y)=>tiles[y][x]?'wall':'grass');
 const w={cols,rows,tiles,terrain,indoors:false,buildings:[],objects:[],theme:{id:'city-aurecia649',name:FOREST_REGION684.name,accent:'#9cb77b',variant:0,minimapWall:'#35462f',minimapFloor:'#a6a477',dark:'#273c2b',light:'#e3cc96',floor:'#aa9570',wall:'#534739'},chapterTwo:true,sectionPortals:[],sections:[],bosses:[],chests:[],campaignKeys:[],enemies:[],decorations:[],exit:{x:0,y:0,active:false,locked:true},hotSpring:{x:0,y:0,active:false,hidden:true},shop:null,start:{x:37,y:17}};
 const paint=(x,y,width,height,type)=>{for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++)if(tiles[j][i]===0)terrain[j][i]=type;};
 const scenery=(id,kind,x,y,width=1,height=1)=>{for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++){if(tiles[j]?.[i]!==0)throw Error('Forest scenery overlaps: '+id);tiles[j][i]=1;if(kind==='house')terrain[j][i]='foundation';}w.buildings.push({id,kind,x,y,w:width,h:height});};
 const add=(o)=>{if(tiles[o.y]?.[o.x]!==0||w.objects.some(v=>same(v,o))||same(w.start,o))throw Error('Invalid forest object '+o.id);w.objects.push(o);};
 // Wide east-west road with three connected clearings. The houses are scenery
 // until their interiors and facilities are implemented; no false doorway.
 paint(2,15,37,5,'road');paint(13,3,4,28,'road');paint(27,6,3,25,'road');paint(8,11,14,12,'plaza');paint(3,3,9,8,'garden');paint(22,22,14,9,'garden');
 for(const [i,x,y] of [[0,3,3],[1,7,3],[2,11,4],[3,3,9],[4,10,9],[5,4,13],[6,7,24],[7,4,28],[8,10,29],[9,18,27],[10,23,29],[11,32,29],[12,36,27],[13,36,22],[14,35,7],[15,32,3],[16,24,4],[17,19,4],[18,31,12],[19,24,13],[20,3,21],[21,36,12],[22,6,22],[23,21,26]])scenery('forest-tree:'+i,'tree',x,y);
 for(const [i,x,y] of [[0,5,5],[1,18,7],[2,31,5],[3,5,26],[4,30,24]]){if(i===0||i===3)continue;scenery('forest-cottage:'+i,'house',x,y,4,3);}
 scenery('forest-bench','bench',10,13,2,1);scenery('forest-flower','flowers',18,22,2,1);scenery('forest-lamp','lamp',33,17);
 add({id:'exit:filnea',type:'exit',label:'アウレシアへ戻る',x:38,y:17,kind:'exit'});
 add({id:'filnea:guide',type:'npc',label:'森の案内人',text:'ようこそフィルネアへ。森護神の試練を越えた方ですね。西の広場と南の樹林を、どうぞ自由に歩いてください。',x:34,y:16,kind:'human',species659:'human',role659:'traveler',look659:4});
 add({id:'filnea:artisan',type:'npc',label:'樹木細工師',text:'古い樹の力は、武器や護りの道具にも宿る。森の贈り物を受け取るには、まず森のことを知るんだ。',x:15,y:14,kind:'human',species659:'human',role659:'smith',look659:3});
 add({id:'filnea:keeper',type:'npc',label:'森の番人',text:'南の樹林に古い石碑がある。刻まれた紋様をよく見てみるといい。',x:27,y:26,kind:'monster',species659:'beast',role659:'guard',look659:5});
 add({id:'filnea:stone',type:'inspect',label:'古樹の石碑',text:'炎に弱い樹皮と、再生する若葉が刻まれている。森護神の権能を表した古い記録のようだ。',x:25,y:28,kind:'stone'});
 add({id:'filnea:spring',type:'inspect',label:'森の小さな泉',text:'木漏れ日に水面がきらめく。葉の影が、波紋に合わせて揺れている。',x:9,y:8,kind:'fountain'});
 return w;
}
export function forestRegionActive684(run){const l=run&&ledgers.get(run);return Boolean(l&&l.active&&run.world===l.world&&run.interiorId==null);}
export function forestRegionRecord684(run){const l=run&&ledgers.get(run);return {visits:l?.visits??0,discoveries:[...(l?.discoveries??[])],active:forestRegionActive684(run)};}
export function enterForest684(state,run,boot){
 if(cityGuardianStatus681(state,run,boot).status!=='cleared'||forestRegionActive684(run))return false;
 let l=ledgers.get(run);if(!l){l={world:createForestWorld684(),active:false,visits:0,discoveries:[]};ledgers.set(run,l);}
 l.active=true;l.visits++;run.world=l.world;run.room=0;run.position={...l.world.start};return true;
}
export function forestInteract684(run,requested){
 if(!forestRegionActive684(run)||!cityGuardianRecord681(run).cleared)return {ok:false};
 const l=ledgers.get(run),o=l.world.objects.find(v=>v.id===requested?.id);if(!o||!same(run.position,o))return {ok:false};
 if(o.id==='exit:filnea'){
  const gate=run.exterior.objects.find(v=>v.id==='gate:forest_road'),p=gate&&{x:gate.x+1,y:gate.y};if(!p||run.exterior.tiles[p.y]?.[p.x]!==0)return {ok:false};
  l.active=false;run.world=run.exterior;run.position=p;run.room=0;return {ok:true,transition:true};
 }
 if(o.type==='inspect'){const first=!l.discoveries.includes(o.id);if(first)l.discoveries.push(o.id);return {ok:true,title:o.label,text:o.text+(first?'\n【フィルネア・発見記録】':'')};}
 return o.type==='npc'?{ok:true,title:o.label,text:o.text}:{ok:false};
}
