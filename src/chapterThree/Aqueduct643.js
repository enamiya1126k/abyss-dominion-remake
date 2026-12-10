import {generateSectionDungeon} from '../core/DungeonSectionSystem.js?v=3.1.60-build380';
import {frontierGateState642} from './FrontierBoss642.js';

// One independent second-region run for each GM frontier run. No save fields,
// no campaign drops, and no changes to the shared six-section field engine.
const runs=new WeakMap();
const sectionId=n=>'forest-'+n;
const freeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
export const AQUEDUCT_AREA643=freeze({name:'黎明の水路（仮）',rooms:[
 {id:0,name:'門の向こう岸',links:{north:1},hint:'北の水路へ。'},
 {id:1,name:'青灯の分岐路',links:{south:0,west:2,east:3,north:4},hint:'回復の泉と三方向の水路。'},
 {id:2,name:'西の観測室',links:{east:1},hint:'水位を記録する端末。'},
 {id:3,name:'東の記録庫',links:{west:1,north:5},hint:'通行者を記録する端末。'},
 {id:4,name:'沈黙の時計室',links:{south:1,east:5},hint:'時刻を記録する端末。'},
 {id:5,name:'黎明の制御室',links:{south:3,west:4},hint:'三つの記録で制御盤を起動する。'}
]});
export const AQUEDUCT_RECORDS643=freeze([
 {id:'aqueduct-water643',room:2,title:'水位の記録',text:'水は毎朝、同じ高さから流れ始める。日付は一日目のまま、観測回数だけが増え続けている。'},
 {id:'aqueduct-crossing643',room:3,title:'通行の記録',text:'門を越えた者の名前が刻まれる。戻る者の欄には、こちらの世界に存在しない文字が混じっている。'},
 {id:'aqueduct-time643',room:4,title:'時刻の記録',text:'時計の針は夜明けの直前で止まっていた。外から光が届いた瞬間、初めて次の目盛りへ進んだ。'}
]);
const art=id=>'assets/ui/chapter-three/aqueduct-'+id+'-643.svg?v=3.1.322-build643';
const valid=(state,frontier,boot)=>frontierGateState642(state,frontier,{boot}).status==='cleared';
export function createAqueductRun643({seed=643,now=Date.now()}={}){
 let n=Number(seed)>>>0;
 const random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
 const positions=[[1,2],[1,1],[0,1],[2,1],[1,0],[2,0]],rooms=AQUEDUCT_AREA643.rooms;
 const layout=generateSectionDungeon({count:6,random,attributes:['water','light','water','light','wind','water'],sizeTiers:['small','standard','small','standard','small','large'],patterns:['rootRing','terraces','sanctumCross','terraces','coreRings','sanctumCross'],customTopology:{nodes:positions.map(([gx,gy],i)=>({id:sectionId(i),gx,gy})),edges:rooms.flatMap(r=>Object.entries(r.links).filter(([,next])=>next>r.id).map(([direction,next])=>({a:sectionId(r.id),b:sectionId(next),direction})))}}); 
 layout.sections.forEach((s,i)=>{s.chapterRoom=i;});
 const used=new Set(layout.sectionPortals.flatMap(p=>[p.x+','+p.y,p.arrivalX+','+p.arrivalY]));
 const pick=(room,offset)=>{
  const s=layout.sections[room],cells=s.cells.filter(c=>!used.has(c.x+','+c.y)).sort((a,b)=>Math.hypot(a.x-s.center.x,a.y-s.center.y)-Math.hypot(b.x-s.center.x,b.y-s.center.y));
  if(!cells.length)throw Error('Aqueduct has no free cell');
  const p=cells[Math.min(cells.length-1,offset)];used.add(p.x+','+p.y);return {...p,sectionId:sectionId(room)};
 };
 const records=AQUEDUCT_RECORDS643.map(r=>({id:r.id,...pick(r.room,12),aqueduct643:true,label:r.title,asset:art('terminal')}));
 const control={id:'aqueduct-control643',...pick(5,14),aqueduct643:true,label:'黎明の制御盤',asset:art('control')};
 const spring={...pick(1,32),active:true,used:false,scale:4.5};
 return {layout,objects:{records,control,spring},room:0,position:{...layout.sections[0].center},visited:[0],defeated:[],records643:[],chest:false,completed:false,auto377:false,startedAt:now};
}
export function enterAqueduct643(state,frontier,{boot}={}){
 if(!valid(state,frontier,boot))return null;
 let run=runs.get(frontier);
 if(!run){run=createAqueductRun643();runs.set(frontier,run);}
 return run;
}
export function aqueductAllowed643(state,frontier,run,{boot}={}){
 return Boolean(valid(state,frontier,boot)&&run&&runs.get(frontier)===run);
}
export function moveAqueduct643(state,frontier,run,direction,{boot}={}){
 if(!aqueductAllowed643(state,frontier,run,{boot}))return false;
 const next=AQUEDUCT_AREA643.rooms[run.room]?.links[direction];if(next==null)return false;
 const portal=run.layout.sectionPortals.find(p=>p.sectionId===sectionId(run.room)&&p.targetSectionId===sectionId(next)&&p.direction===direction);
 if(!portal||run.layout.sectionByCell[portal.arrivalX+','+portal.arrivalY]!==sectionId(next))return false;
 run.room=next;run.position={x:portal.arrivalX,y:portal.arrivalY};
 if(!run.visited.includes(next))run.visited.push(next);return true;
}
const allRecords=run=>AQUEDUCT_RECORDS643.every(r=>run.records643.includes(r.id));
export function activateAqueduct643(state,frontier,run,id,{boot}={}){
 if(!aqueductAllowed643(state,frontier,run,{boot}))return {ok:false};
 const record=AQUEDUCT_RECORDS643.find(r=>r.id===id);
 if(record){
  if(run.room!==record.room||run.records643.includes(id))return {ok:false};
  run.records643.push(id);
  return {ok:true,title:record.title,text:record.text,count:run.records643.length,complete:false};
 }
 if(id!=='aqueduct-control643'||run.room!==5||!allRecords(run)||![0,1,2,3,4,5].every(n=>run.visited.includes(n))||run.completed)return {ok:false};
 run.completed=true;run.chest=true;run.auto377=false;
 return {ok:true,title:'制御盤・起動完了',text:'三つの記録がつながった。「明日を刻むために、失われた時を探せ」。水路の先はまだ閉ざされている。',count:3,complete:true};
}
const styles=freeze({
 canal:{accent:'#7eb8c6',light:'#95d8dd',floor:'#17394618',wall:'#102b3c22',line:'#6a9ea33a',wallFace:'rgba(12,38,52,.68)',wallRim:'#477583',wallJoint:'#254550',minimapFloor:'#477c8a',particle:'bubble'},
 archive:{accent:'#c0b98b',light:'#d3dfac',floor:'#525e491c',wall:'#252f3828',line:'#b1ae7b30',wallFace:'rgba(27,40,42,.72)',wallRim:'#7f9480',wallJoint:'#425c58',minimapFloor:'#809479',particle:'firefly'},
 clock:{accent:'#a5a4c9',light:'#c3c4ed',floor:'#46435c24',wall:'#22233724',line:'#8e8ba444',wallFace:'rgba(29,28,49,.75)',wallRim:'#6f7397',wallJoint:'#41435d',minimapFloor:'#74769d',particle:'dust'},
 chamber:{accent:'#c5af6d',light:'#eedba2',floor:'#4d655422',wall:'#1d3c3728',line:'#b7bf8f44',wallFace:'rgba(18,44,46,.74)',wallRim:'#829b78',wallJoint:'#365f56',minimapFloor:'#688d79',particle:'firefly'}
});
export const AQUEDUCT_ROOM_ART643=Object.freeze(['canal','canal','archive','archive','clock','chamber']);
export function aqueductTheme643(room=0){
 const index=Number.isInteger(room)&&room>=0&&room<6?room:0,kind=AQUEDUCT_ROOM_ART643[index],asset=art(kind);
 return {...styles[kind],id:'chapter-three-aqueduct-'+kind,name:AQUEDUCT_AREA643.name,variant:index,floorAsset:asset,wallAsset:asset,atlasSplit:true,architecture:false,wallDepth:.31,dark:'rgba(7,14,20,.20)',minimapWall:'#192d37',cropOffsetX:0,cropOffsetY:0};
}
export function aqueductWorld643(run){
 const layout=run.layout,id=sectionId(run.room);
 const keys=run.objects.records.map(r=>({...r,collected:run.records643.includes(r.id)}));
 if(allRecords(run))keys.push({...run.objects.control,collected:run.completed});
 return {...layout,chapterTwo:true,currentSectionId:id,currentRoomId:id,currentAttribute:layout.sections[run.room].attribute,discoveredSections:run.visited.map(sectionId),decorations:[],bosses:[],chests:[],hotSpring:{...run.objects.spring},campaignKeys:keys,enemies:[],bossDefeated:run.completed,exit:{...layout.start,active:false,locked:true},shop:null,theme:aqueductTheme643(run.room)};
}
function objective(run){
 const next=AQUEDUCT_RECORDS643.find(r=>!run.records643.includes(r.id));
 const targetRoom=run.completed?null:next?next.room:5;
 return {title:run.completed?'黎明の水路・調査完了':next?'記録端末を調べる '+run.records643.length+'/3':'黎明の制御盤を起動',detail:'3つの記録を調べ、制御盤を起動する。GM内限定。',seals:2,targetRoom};
}
export const AQUEDUCT_PROFILE643=Object.freeze({chapterLabel:'第3章・GM',area:()=>AQUEDUCT_AREA643,rooms:()=>AQUEDUCT_AREA643.rooms,encounters:Object.freeze({}),world:aqueductWorld643,theme:aqueductTheme643,objective,progress:run=>Math.round((run.visited.length+run.records643.length+Number(run.completed))/10*100),autoTarget:(run,objects,targetRoom)=>{const target=objective(run).targetRoom;return target==null?null:targetRoom(target);}});
