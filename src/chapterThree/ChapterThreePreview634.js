import {generateSectionDungeon} from '../core/DungeonSectionSystem.js?v=3.1.60-build380';
import {chapterTwoTheme} from '../chapterTwo/ChapterTwoMap.js?v=3.1.60-build380';

// Temporary prototype content; no entry in the normal monster, drop or summon catalogs.
// Keep the existing six-section field engine and its internal section IDs.
const id=n=>'forest-'+n;
export const PREVIEW_AREA634=Object.freeze({name:'境界の荒野（仮）',rooms:Object.freeze([
 {id:0,name:'国境の入口',links:{east:1},hint:'東の道を進む。'},
 {id:1,name:'石畳の分岐路',links:{west:0,east:2,north:3},hint:'分かれ道を探索する。'},
 {id:2,name:'休息の泉',links:{west:1,north:4},hint:'泉と検証用宝箱。'},
 {id:3,name:'西の見張り台',links:{south:1,east:4},hint:'東側への通路がある。'},
 {id:4,name:'東の見張り台',links:{south:2,west:3,north:5},hint:'北の要塞前広場へ。'},
 {id:5,name:'要塞前広場',links:{south:4},hint:'既存戦闘UIの検証部隊。',encounter:'preview-guard634'}
].map(r=>Object.freeze({...r,links:Object.freeze(r.links)})))});
const ENCOUNTERS=Object.freeze({'preview-guard634':Object.freeze({name:'検証用スライム部隊',species:['slime'],vault:false})});
export function createChapterThreePreviewRun634({seed=634,now=Date.now()}={}){
 let n=Number(seed)>>>0;
 const random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
 const rooms=PREVIEW_AREA634.rooms,positions=[[0,2],[1,2],[2,2],[1,1],[2,1],[2,0]];
 const layout=generateSectionDungeon({count:6,random,attributes:['earth','earth','water','wind','earth','earth'],sizeTiers:['small','standard','standard','small','standard','large'],patterns:['sanctumCross','terraces','rootRing','sanctumCross','terraces','coreRings'],customTopology:{nodes:positions.map(([gx,gy],i)=>({id:id(i),gx,gy})),edges:rooms.flatMap(r=>Object.entries(r.links).filter(([,next])=>next>r.id).map(([direction,next])=>({a:id(r.id),b:id(next),direction})))}});
 layout.sections.forEach((s,i)=>{s.chapterRoom=i;});
 const reserved=new Set(layout.sectionPortals.flatMap(p=>[p.x+','+p.y,p.arrivalX+','+p.arrivalY]));
 const pick=(index,offset)=>{
  const section=layout.sections[index],cells=section.cells.filter(c=>!reserved.has(c.x+','+c.y)).sort((a,b)=>Math.hypot(a.x-section.center.x,a.y-section.center.y)-Math.hypot(b.x-section.center.x,b.y-section.center.y));
  if(!cells.length)throw Error('Preview section has no free cell');
  const p=cells[Math.min(cells.length-1,offset)];reserved.add(p.x+','+p.y);return {...p,sectionId:id(index)};
 };
 const objects={chest:{id:'preview-chest634',...pick(2,18),kind:'box'},spring:{...pick(2,45),active:true,used:false,scale:4.5},guard:{id:'preview-guard634',...pick(5,8),hidden:false,chapterEnemy:{speciesId:'slime',level:1}}};
 return {layout,objects,room:0,position:{...layout.sections[0].center},visited:[0],defeated:[],chest:false,completed:false,auto377:false,startedAt:now};
}
function previewTheme(room){return {...chapterTwoTheme(room,0),name:PREVIEW_AREA634.name};}
export function chapterThreePreviewWorld634(run){
 const l=run.layout,sectionId=id(run.room);
 return {...l,chapterTwo:true,currentSectionId:sectionId,currentRoomId:sectionId,currentAttribute:l.sections[run.room].attribute,discoveredSections:run.visited.map(id),decorations:[],bosses:[{...run.objects.guard,active:!run.defeated.includes('preview-guard634')}],chests:[{...run.objects.chest,open:run.chest}],hotSpring:{...run.objects.spring},campaignKeys:[],enemies:[],bossDefeated:run.completed,exit:{...l.start,active:false,locked:true},shop:null,theme:previewTheme(run.room)};
}
export function moveChapterThreePreview634(run,direction){
 const next=PREVIEW_AREA634.rooms[run.room]?.links[direction];
 if(next==null)return false;
 const portal=run.layout.sectionPortals.find(p=>p.sectionId===id(run.room)&&p.targetSectionId===id(next)&&p.direction===direction);
 if(!portal||run.layout.sectionByCell[portal.arrivalX+','+portal.arrivalY]!==id(next))return false;
 run.room=next;run.position={x:portal.arrivalX,y:portal.arrivalY};
 if(!run.visited.includes(next))run.visited.push(next);
 return true;
}
function objective(run){
 const next=[1,3,4,2,5].find(n=>!run.visited.includes(n));
 const targetRoom=run.visited.includes(2)&&!run.chest?2:next??(!run.chest?2:!run.defeated.includes('preview-guard634')?5:null);
 return {title:targetRoom==null?'探索検証完了':targetRoom===2&&run.visited.includes(2)&&!run.chest?'検証用宝箱を開く':next!=null?'全6区画を探索する':!run.chest?'検証用宝箱を開く':'検証部隊に挑戦',detail:'GM用の試験マップ。宝箱・戦闘・進行は本編に反映されません。',seals:2,targetRoom};
}
export function settleChapterThreePreview634(run,result){
 if(result==='勝利'&&!run.defeated.includes('preview-guard634'))run.defeated.push('preview-guard634');
 run.completed=run.visited.length===6&&run.chest&&run.defeated.includes('preview-guard634');
 run.auto377=false;
}
export const CHAPTER_THREE_PREVIEW_PROFILE634=Object.freeze({
 chapterLabel:'第3章・GM',area:()=>PREVIEW_AREA634,
 rooms:()=>PREVIEW_AREA634.rooms,encounters:ENCOUNTERS,world:chapterThreePreviewWorld634,theme:previewTheme,
 objective,progress:run=>Math.round((run.visited.length+Number(run.chest)+Number(run.defeated.length>0))/8*100),
 autoTarget:(run,objects,targetRoom)=>{
  const target=objective(run).targetRoom;
  if(target==null)return null;
  return targetRoom(target);
 }
});
