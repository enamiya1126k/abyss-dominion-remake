import {generateSectionDungeon} from '../core/DungeonSectionSystem.js?v=3.1.60-build380';

import {frontierScenery636} from './FrontierScenery636.js';
import {FRONTIER_GUARD_NAME637,FRONTIER_FIELD_ENEMY637} from './FrontierEnemies637.js';

// Temporary prototype content; no entry in the normal monster, drop or summon catalogs.
// Keep the existing six-section field engine and its internal section IDs.
const id=n=>'forest-'+n;
export const PREVIEW_AREA634=Object.freeze({name:'境界の荒野（仮）',rooms:Object.freeze([
 {id:0,name:'国境の入口',links:{east:1},hint:'東の道を進む。'},
 {id:1,name:'石畳の分岐路',links:{west:0,east:2,north:3},hint:'分かれ道を探索する。'},
 {id:2,name:'休息の泉',links:{west:1,north:4},hint:'泉と検証用宝箱。'},
 {id:3,name:'西の見張り台',links:{south:1,east:4},hint:'東側への通路がある。'},
 {id:4,name:'東の見張り台',links:{south:2,west:3,north:5},hint:'北の要塞前広場へ。'},
 {id:5,name:'要塞前広場',links:{south:4},hint:'国境を守る3体の連携部隊。',encounter:'preview-guard634'}
].map(r=>Object.freeze({...r,links:Object.freeze(r.links)})))});
const ENCOUNTERS=Object.freeze({'preview-guard634':Object.freeze({name:FRONTIER_GUARD_NAME637,species:['slime'],vault:false})});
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
 const objects={chest:{id:'preview-chest634',...pick(2,18),kind:'box'},spring:{...pick(2,45),active:true,used:false,scale:4.5},guard:{id:'preview-guard634',...pick(5,8),hidden:false,chapterEnemy:{...FRONTIER_FIELD_ENEMY637}}};
 return {layout,objects,room:0,position:{...layout.sections[0].center},visited:[0],defeated:[],chest:false,completed:false,auto377:false,startedAt:now};
}
// Chapter III art is not registered in the ordinary dungeon-theme catalog.
export const FRONTIER_ART635=Object.freeze({
 wilderness:Object.freeze({accent:'#a6b77a',light:'#d4cf95',floor:'#6e60371a',wall:'#1b1d1238',line:'#b5aa6f56',wallFace:'rgba(24,22,13,.72)',wallRim:'#a5a07588',wallJoint:'#524731',minimapFloor:'#80734e',particle:'dust'}),
 road:Object.freeze({accent:'#bcb69a',light:'#e3d7b0',floor:'#685a3b16',wall:'#17191932',line:'#b6b09b65',wallFace:'rgba(28,28,23,.72)',wallRim:'#b3a78c88',wallJoint:'#514a3e',minimapFloor:'#88806d',particle:'dust'}),
 spring:Object.freeze({accent:'#86d0b9',light:'#b9e4cf',floor:'#3b735c1a',wall:'#122a263b',line:'#8ac1ac68',wallFace:'rgba(18,38,33,.72)',wallRim:'#92c0a888',wallJoint:'#3b5548',minimapFloor:'#6e8976',particle:'firefly'}),
 fortress:Object.freeze({accent:'#d0af79',light:'#f1d4a2',floor:'#956d3f12',wall:'#28180f35',line:'#c0a07970',wallFace:'rgba(41,29,19,.72)',wallRim:'#c8ac8488',wallJoint:'#634b36',minimapFloor:'#9c845e',particle:'dust'})
});
export const FRONTIER_ROOM_ART635=Object.freeze(['wilderness','road','spring','road','road','fortress']);
export function chapterThreeFrontierTheme635(room=0){
 const index=Number.isInteger(room)&&room>=0&&room<6?room:0,kind=FRONTIER_ROOM_ART635[index],style=FRONTIER_ART635[kind];
 const asset='assets/ui/chapter-three/frontier-'+kind+'-635.png?v=3.1.314-build635';
 return {...style,id:'chapter-three-frontier-'+kind,name:PREVIEW_AREA634.name,variant:index,floorAsset:asset,wallAsset:asset,atlasSplit:true,architecture:false,wallDepth:.31,dark:'rgba(8,8,6,.20)',minimapWall:'#27241e',cropOffsetX:0,cropOffsetY:0};
}

const previewTheme=chapterThreeFrontierTheme635;
export function chapterThreePreviewWorld634(run){
 const l=run.layout,sectionId=id(run.room);
 return {...l,chapterTwo:true,currentSectionId:sectionId,currentRoomId:sectionId,currentAttribute:l.sections[run.room].attribute,discoveredSections:run.visited.map(id),decorations:frontierScenery636(run),bosses:[{...run.objects.guard,active:!run.defeated.includes('preview-guard634')}],chests:[{...run.objects.chest,open:run.chest}],hotSpring:{...run.objects.spring},campaignKeys:[],enemies:[],bossDefeated:run.completed,exit:{...l.start,active:false,locked:true},shop:null,theme:previewTheme(run.room)};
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
