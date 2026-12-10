import {aqueductAllowed643,AQUEDUCT_RECORDS643} from './Aqueduct643.js';
import {aqueductCombatProfile646,aqueductProgress646} from './AqueductCombat646.js';

// One ledger per authenticated waterway run. The gate and encounter are
// isolated from the ordinary game, including the already-shipped guard battles.
const ledgers=new WeakMap();
const ledger=run=>{let l=ledgers.get(run);if(!l){l={cleared:false,pending:null};ledgers.set(run,l);}return l;};
const freeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
const skill=(id,name,fields)=>({id:'aqueduct647-'+id,name,type:'attack',power:1,mp:8,cooldown:1,damageClass:'physical',target:'敵単体',...fields});
const asset=id=>'assets/ui/chapter-three/boss-aqueduct-'+id+'-647.svg?v=3.1.326-build647';
export const AQUEDUCT_BOSS_NAME647='黎明時守アクレイア';
export const AQUEDUCT_BOSS_PARTS647=freeze([
 {id:'acreia',name:AQUEDUCT_BOSS_NAME647,rarity:'SSR',role:'magic',race:'construct',element:'water',hp:.64,atk:.94,matk:1.10,def:.94,mdef:.94,spd:.78,customVisualAsset:asset('acreia'),skills:[
  skill('tide','逆潮の裁き',{element:'water',damageClass:'magic',power:1.15,description:'水属性の単体魔法攻撃1.15倍'}),
  skill('flood','黎明の濁流',{element:'water',damageClass:'magic',power:.62,mp:12,cooldown:2,allEnemies:true,target:'敵全体',description:'水属性の全体魔法攻撃0.62倍'}),
  skill('anchor','時の錨',{element:'water',power:.86,mp:9,cooldown:2,effects:[{kind:'spdDown',value:.20,turns:2,enemy:true}],description:'水属性の単体攻撃0.86倍。SPD20%低下（2ターン）'})
 ]},
 {id:'tide-core',name:'水位の復元核',rarity:'SR',role:'healer',race:'construct',element:'light',hp:.18,atk:.40,matk:.63,def:.75,mdef:.87,spd:.92,customVisualAsset:asset('tide-core'),skills:[
  skill('restore','水位の復元',{element:'light',type:'allHeal',power:0,heal:.14,mp:14,cooldown:3,target:'味方全体',description:'生存している味方全体の最大HP14%を回復'}),
  skill('glint','水晶の閃光',{element:'light',damageClass:'magic',power:.65,description:'光属性の単体魔法攻撃0.65倍'})
 ]},
 {id:'time-core',name:'刻時の加速核',rarity:'SR',role:'control',race:'construct',element:'wind',hp:.16,atk:.55,matk:.56,def:.68,mdef:.72,spd:1.06,customVisualAsset:asset('time-core'),skills:[
  skill('accelerate','刻時の加速',{element:'wind',type:'buff',power:0,mp:12,cooldown:3,target:'味方全体',effects:[{kind:'spdUp',value:.25,turns:2,allies:true}],description:'味方全体のSPD25%上昇（2ターン）'}),
  skill('lag','遅滞の刃',{element:'wind',power:.80,mp:8,cooldown:1,effects:[{kind:'atkDown',value:.15,turns:2,enemy:true}],description:'風属性の単体攻撃0.80倍。攻撃15%低下（2ターン）'})
 ]}
]);
const permitted=(state,frontier,run,boot)=>aqueductAllowed643(state,frontier,run,{boot});
function ready(state,frontier,run,boot){
 if(!permitted(state,frontier,run,boot)||run.room!==5||!run.completed||!AQUEDUCT_RECORDS643.every(r=>run.records643.includes(r.id))||![0,1,2,3,4,5].every(n=>run.visited.includes(n)))return false;
 const p=aqueductProgress646(state,frontier,run,{boot});return p?.count===3&&!p.pending;
}
export function aqueductBossState647(state,frontier,run,{boot}={}){
 if(!ready(state,frontier,run,boot))return {status:'locked',cleared:false};
 const l=ledger(run);return {status:l.pending?'fighting':l.cleared?'cleared':'ready',cleared:l.cleared};
}
const bounded=(v,min=1,max=1e12)=>Math.max(min,Math.min(max,Math.floor(Number.isFinite(Number(v))?Number(v):min)));
function prepare(state,{statsFor,mpFor}){
 if(typeof statsFor!=='function'||typeof mpFor!=='function')return null;
 const members=[...new Set(state.party.slice(0,4))].map(id=>state.monsters.find(m=>m?.id===id)).filter(Boolean);
 if(!members.length||!members.some(m=>m.currentHp>0))return null;
 const stats=members.map(m=>statsFor(m)??{}),sum=k=>stats.reduce((v,s)=>v+bounded(s[k]),0),avg=k=>sum(k)/members.length;
 const level=bounded(members.reduce((v,m)=>v+bounded(m.level,1,99999),0)/members.length,1,99999),mp=bounded(Math.max(60,...members.map(m=>bounded(mpFor(m)))),60),speed=Math.max(...stats.map(s=>bounded(s.spd)));
 return {displayName:AQUEDUCT_BOSS_NAME647,party:AQUEDUCT_BOSS_PARTS647.map(e=>({speciesId:'slime',aqueductBossPart647:e.id,aqueductId646:e.id,name:e.name,role:e.role,race:e.race,rarity:e.rarity,level,customVisualAsset:e.customVisualAsset,
  duel:{version:1,stats:{hp:bounded(sum('hp')*e.hp),atk:bounded(avg('atk')*e.atk),matk:bounded(avg('matk')*e.matk),def:bounded(avg('def')*e.def,0),mdef:bounded(avg('mdef')*e.mdef,0),spd:bounded(speed*e.spd),crit:0,evasion:0,accuracy:105},maxMp:mp,plus:0,rank:1,affection:0,skills:structuredClone(e.skills),circleId:'none',circleLevel:0,goldRate:1,affixes:{},signature:null,abyss:{},element:e.element}
 }))};
}
export function beginAqueductBoss647(state,frontier,run,options={}){
 if(aqueductBossState647(state,frontier,run,options).status!=='ready')return null;
 const opponent=prepare(state,options);if(!opponent)return null;
 const ticket=Object.freeze({id:'aqueduct-boss647'});ledger(run).pending=ticket;return {ticket,opponent};
}
export function cancelAqueductBoss647(state,frontier,run,ticket,{boot}={}){
 if(!permitted(state,frontier,run,boot)||!ticket)return false;
 const l=ledger(run);if(l.pending!==ticket)return false;l.pending=null;run.auto377=false;return true;
}
export function settleAqueductBoss647(state,frontier,run,ticket,battle,result,{boot}={}){
 const none={ok:false,won:false};
 if(!ready(state,frontier,run,boot)||!ticket)return none;
 const l=ledger(run);
 if(l.pending!==ticket||battle?.aqueductBossTicket647!==ticket||battle?.specialBattleType!=='practice450'||battle.resultSettled!==true||!['勝利','敗北','撤退','引き分け'].includes(result))return none;
 const enemies=battle.enemies;
 if(!Array.isArray(enemies)||enemies.length!==3||!AQUEDUCT_BOSS_PARTS647.every(p=>enemies.filter(e=>e.aqueductBossPart647===p.id).length===1))return none;
 if(result==='勝利'&&(!enemies.every(e=>Number.isFinite(e.hp)&&e.hp<=0)||!battle.party?.some(m=>state.monsters.includes(m)&&state.party.includes(m.id)&&m.currentHp>0)))return none;
 l.pending=null;run.auto377=false;
 if(result==='勝利'){l.cleared=true;if(!run.defeated.includes('aqueduct-boss647'))run.defeated.push('aqueduct-boss647');}
 return {ok:true,won:result==='勝利',cleared:l.cleared};
}
export function aqueductBossSubtitle647(boot,battle){
 if(boot?.preview634!==true||battle?.specialBattleType!=='practice450'||battle.enemies?.length!==3||!battle.aqueductBossTicket647||!AQUEDUCT_BOSS_PARTS647.every(p=>battle.enemies.filter(e=>e.aqueductBossPart647===p.id).length===1))return null;
 const alive=id=>battle.enemies.some(e=>e.aqueductBossPart647===id&&e.hp>0);
 return '復元核 '+(alive('tide-core')?'稼働':'停止')+' ／ 加速核 '+(alive('time-core')?'稼働':'停止');
}

export function aqueductBossCleared647(state,frontier,run,{boot}={}){
 return Boolean(permitted(state,frontier,run,boot)&&ledger(run).cleared);
}
export function aqueductBossProfile647(state,frontier,run,options={}){
 const profile=aqueductCombatProfile646(state,frontier,run,options);if(!profile)return null;
 const cleared=()=>aqueductBossCleared647(state,frontier,run,options);
 const surveyed=()=>run.completed&&aqueductProgress646(state,frontier,run,options)?.count===3&&AQUEDUCT_RECORDS643.every(r=>run.records643.includes(r.id));
 const rooms=()=>profile.rooms(run).map(r=>r.id===5&&surveyed()?{...r,encounter:'aqueduct-boss647',hint:cleared()?'水路の守護者を撃破済み。':'黎明時守アクレイアに挑戦。'}:r);
 const objective=r=>surveyed()?{...profile.objective(r),title:cleared()?'黎明の水路・制覇':r.room===5?'黎明時守に挑戦':'黎明の制御室へ',detail:cleared()?'次の地域は開発中。':'制御室の守護者と二つの補助核を撃破しよう。',targetRoom:cleared()?null:5}:profile.objective(r);
 return {...profile,rooms,area:()=>({...profile.area(run),rooms:rooms()}),encounters:{...profile.encounters,'aqueduct-boss647':{name:AQUEDUCT_BOSS_NAME647,species:['slime'],vault:false}},objective,
  progress:r=>Math.round((r.visited.length+r.records643.length+aqueductProgress646(state,frontier,run,options).count+Number(r.completed)+Number(cleared()))/14*100),
  world:r=>{
   const w=profile.world(r);if(!surveyed())return w;
   const section=w.sections[5],control=r.objects.control;
   const used=new Set([...w.sectionPortals.flatMap(p=>[p.x+','+p.y,p.arrivalX+','+p.arrivalY]),...w.bosses.map(p=>p.x+','+p.y),...r.objects.records.map(p=>p.x+','+p.y),control.x+','+control.y,r.objects.spring.x+','+r.objects.spring.y]);
   const point=section.cells.filter(p=>w.tiles[p.y]?.[p.x]===0&&!used.has(p.x+','+p.y)).sort((a,b)=>Math.abs(Math.hypot(a.x-control.x,a.y-control.y)-4)-Math.abs(Math.hypot(b.x-control.x,b.y-control.y)-4)||a.y-b.y||a.x-b.x)[0];
   if(!point)throw Error('Aqueduct boss has no free cell');
   return {...w,bossDefeated:cleared(),bosses:[...w.bosses,{...point,id:'aqueduct-boss647',sectionId:section.id,active:!cleared(),hidden:false,chapterEnemy:{speciesId:'slime',level:1,customVisualAsset:AQUEDUCT_BOSS_PARTS647[0].customVisualAsset}}]};
  },
  autoTarget:(r,objects,targetRoom)=>{const target=objective(r).targetRoom;return target==null?null:targetRoom(target);}
 };
}
