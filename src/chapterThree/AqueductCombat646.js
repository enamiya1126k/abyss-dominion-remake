import {AQUEDUCT_PROFILE643,AQUEDUCT_AREA643,AQUEDUCT_RECORDS643,aqueductAllowed643,activateAqueduct643} from './Aqueduct643.js';
import {AQUEDUCT_ENEMIES646,AQUEDUCT_ENCOUNTERS646,aqueductEncounter646,prepareAqueductOpponent646} from './AqueductEnemies646.js';

// One encounter ledger per actual authenticated waterway run. The GM waterway renderer
// uses this module without modifying a normal chapter's world.
const ledgers=new WeakMap();
function ledger(run){let l=ledgers.get(run);if(!l){l={won:new Set(),pending:null};ledgers.set(run,l);}return l;}
const byRoom=room=>AQUEDUCT_ENCOUNTERS646.find(e=>e.room===room);
const byId=id=>AQUEDUCT_ENCOUNTERS646.find(e=>e.id===id);
const enemy=id=>AQUEDUCT_ENEMIES646.find(e=>e.id===id);
const freeze=value=>{if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
const rooms=freeze(AQUEDUCT_AREA643.rooms.map(r=>({...r,links:{...r.links},...(byRoom(r.id)?{encounter:byRoom(r.id).id,hint:'守備隊を倒し、記録端末を調べる。'}:{})})));
const encounters=freeze(Object.fromEntries(AQUEDUCT_ENCOUNTERS646.map(e=>[e.id,{name:e.name,species:['slime'],vault:false}])));
function permitted(state,frontier,run,boot){return aqueductAllowed643(state,frontier,run,{boot});}
function guardObjects(run){
 const layout=run.layout;
 const used=new Set([...layout.sectionPortals.flatMap(p=>[p.x+','+p.y,p.arrivalX+','+p.arrivalY]),...run.objects.records.map(p=>p.x+','+p.y),run.objects.control.x+','+run.objects.control.y,run.objects.spring.x+','+run.objects.spring.y]);
 return AQUEDUCT_ENCOUNTERS646.map(e=>{
  const section=layout.sections[e.room],record=run.objects.records.find(p=>p.sectionId===section.id);
  const cells=section.cells.filter(p=>!used.has(p.x+','+p.y)&&layout.tiles[p.y]?.[p.x]===0).sort((a,b)=>{
   const score=p=>Math.abs(Math.hypot(p.x-record.x,p.y-record.y)-3);
   return score(a)-score(b)||a.y-b.y||a.x-b.x;
  });
  const point=cells[0];if(!point)throw Error('Aqueduct guard has no free cell');used.add(point.x+','+point.y);
  const leader=enemy(e.members[0]);
  return {...point,id:e.id,sectionId:section.id,hidden:false,active:!ledger(run).won.has(e.id),chapterEnemy:{speciesId:'slime',level:1,customVisualAsset:leader.customVisualAsset}};
 });
}
export function aqueductProgress646(state,frontier,run,{boot}={}){
 if(!permitted(state,frontier,run,boot))return null;
 const l=ledger(run);return {won:AQUEDUCT_ENCOUNTERS646.filter(e=>l.won.has(e.id)).map(e=>e.id),count:l.won.size,pending:l.pending?.id??null};
}
export function aqueductCombatProfile646(state,frontier,run,{boot}={}){
 if(!permitted(state,frontier,run,boot))return null;
 const l=ledger(run);
 const objective=r=>{
  const old=AQUEDUCT_PROFILE643.objective(r),next=AQUEDUCT_RECORDS643.find(k=>!r.records643.includes(k.id)),guard=next&&byRoom(next.room);
  if(guard&&!l.won.has(guard.id))return {...old,title:'守備隊を撃破 '+l.won.size+'/3',detail:'観測室・記録庫・時計室の守備隊を倒すと記録端末を調べられます。'};
  return old;
 };
 return {...AQUEDUCT_PROFILE643,run,area:()=>({...AQUEDUCT_AREA643,rooms}),rooms:()=>rooms,encounters,
  world:r=>{
   const world=AQUEDUCT_PROFILE643.world(r);
   return {...world,bosses:guardObjects(r),campaignKeys:world.campaignKeys.filter(k=>{
    const record=AQUEDUCT_RECORDS643.find(x=>x.id===k.id);
    return !record||l.won.has(byRoom(record.room).id);
   })};
  },
  objective,progress:r=>Math.round((r.visited.length+r.records643.length+l.won.size+Number(r.completed))/13*100),
  autoTarget:(r,objects,targetRoom)=>{const target=objective(r).targetRoom;return target==null?null:targetRoom(target);}
 };
}
export function beginAqueductCombat646(state,frontier,run,id,options={}){
 if(!permitted(state,frontier,run,options.boot))return null;
 const encounter=aqueductEncounter646(state,frontier,run,options),l=ledger(run);
 if(!encounter||encounter.id!==id||l.won.has(id)||l.pending)return null;
 const opponent=prepareAqueductOpponent646(state,frontier,run,options);if(!opponent)return null;
 // The engine hands back this exact opaque ticket when the battle is settled.
 const ticket=Object.freeze({id});l.pending=ticket;
 return {ticket,opponent};
}
export function settleAqueductCombat646(state,frontier,run,ticket,battle,result,{boot}={}){
 const none={ok:false,won:false};
 if(!permitted(state,frontier,run,boot))return none;
 const l=ledger(run),encounter=byId(ticket?.id);
 if(!ticket||l.pending!==ticket||!encounter||encounter.room!==run.room||battle?.specialBattleType!=='practice450'||battle.resultSettled!==true)return none;
 if(!Array.isArray(battle.enemies)||battle.enemies.length!==encounter.members.length||!encounter.members.every(id=>battle.enemies.filter(e=>e.aqueductId646===id&&e.aqueductEncounter646===encounter.id).length===1))return none;
 if(!['勝利','敗北','撤退','引き分け'].includes(result))return none;
 if(result==='勝利'&&(!battle.enemies.every(e=>Number.isFinite(e.hp)&&e.hp<=0)||!battle.party?.some(m=>state.monsters.includes(m)&&state.party.includes(m.id)&&m.currentHp>0)))return none;
 l.pending=null;run.auto377=false;
 if(result==='勝利'){l.won.add(encounter.id);if(!run.defeated.includes(encounter.id))run.defeated.push(encounter.id);}
 return {ok:true,won:result==='勝利',count:l.won.size,name:encounter.name};
}
export function activateAqueductCombatRecord646(state,frontier,run,id,{boot}={}){
 if(!permitted(state,frontier,run,boot))return {ok:false};
 const l=ledger(run),record=AQUEDUCT_RECORDS643.find(r=>r.id===id);
 if(record&&!l.won.has(byRoom(record.room).id))return {ok:false};
 if(id==='aqueduct-control643'&&l.won.size!==3)return {ok:false};
 return activateAqueduct643(state,frontier,run,id,{boot});
}

export function cancelAqueductCombat646(state,frontier,run,ticket,{boot}={}){
 if(!permitted(state,frontier,run,boot)||!ticket)return false;
 const l=ledger(run);if(l.pending!==ticket)return false;
 l.pending=null;run.auto377=false;return true;
}
