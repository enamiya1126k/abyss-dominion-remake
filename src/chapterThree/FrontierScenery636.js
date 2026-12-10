// Scenery is cosmetic and exists only in the GM Chapter III world.
export const FRONTIER_PROP_SCALE636=Object.freeze({'watchtower':2.85,'fortress-gate':3.35,'broken-wall':2.35,'banner':2.15,'supply-crates':1.65,'waystone':1.85});
export const FRONTIER_ROOM_PROPS636=Object.freeze([
 ['waystone','banner','broken-wall'],['broken-wall','waystone','supply-crates'],['waystone','broken-wall','supply-crates'],
 ['watchtower','banner','supply-crates'],['watchtower','broken-wall','banner'],['fortress-gate','banner','watchtower']
].map(row=>Object.freeze(row)));
export function frontierScenery636(run){
 const world=run.layout,section=world.sections[run.room],kinds=FRONTIER_ROOM_PROPS636[run.room];
 if(!section||!kinds)return [];
 const portals=world.sectionPortals.flatMap(p=>[{x:p.x,y:p.y},{x:p.arrivalX,y:p.arrivalY}]),objects=Object.values(run.objects);
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),candidates=new Map();
 for(const cell of section.cells){
  const x=cell.x,y=cell.y-1;
  // North-facing blocked border only; sprite feet never occupy a walkable
  // tile. A second blocked cell behind it prevents the art hiding a corridor.
  if(world.tiles[y]?.[x]!==1||world.tiles[y-1]?.[x]!==1)continue;
  const p={x,y};
  if(portals.some(q=>distance(p,q)<3.2)||objects.some(q=>distance(p,q)<3.2))continue;
  candidates.set(x+','+y,p);
 }
 const result=[];
 for(let i=0;i<kinds.length;i++){
  const kind=kinds[i],scale=FRONTIER_PROP_SCALE636[kind];
  // Bias the three decorations towards different horizontal positions.
  const target={x:section.center.x+[0,-4,4][i],y:section.center.y-4};
  const chosen=[...candidates.values()].filter(p=>result.every(q=>distance(p,q)>=Math.max(2.5,(q.scale+scale)*.56))).sort((a,b)=>distance(a,target)-distance(b,target)||a.y-b.y||a.x-b.x)[0];
  if(!chosen)continue;
  result.push({...chosen,id:'frontier-prop-'+run.room+'-'+i,sectionId:section.id,type:'frontierScenery636',kind,scale,asset:'assets/ui/chapter-three/prop-'+kind+'-636.png?v=3.1.315-build636'});
 }
 return result;
}
