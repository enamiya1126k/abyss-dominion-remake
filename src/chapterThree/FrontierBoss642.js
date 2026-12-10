import {frontierPreviewAllowed638} from './FrontierAllies638.js';
import {frontierStoryComplete641} from './FrontierStory641.js';

// The gate and boss ledger live only in the authenticated GM run's memory.
const gateByRun=new WeakMap(),settled=new WeakSet();
export const FRONTIER_BOSS_NAME642='封門機兵オルヴェン';
export const FRONTIER_BOSS_ART642='assets/ui/chapter-three/boss-orven-642.svg?v=3.1.321-build642';
export const FRONTIER_SIGILS642=Object.freeze(['stone','venom','light']);
export const FRONTIER_ARMOR642=Object.freeze({name:'三紋装甲',startingArmorLayers:3,armorLayerReduction:.15});
const allowed=(state,run,boot)=>Boolean(frontierPreviewAllowed638(boot,state)&&state!==boot.state&&Array.isArray(state?.party)&&Array.isArray(state?.monsters)&&state.party!==boot.state.party&&state.monsters!==boot.state.monsters&&run?.room===5&&frontierStoryComplete641(state,run,{boot}));
export function frontierGateState642(state,run,{boot}={}){
 if(!allowed(state,run,boot))return {status:'locked',step:0,cleared:false};
 const entry=gateByRun.get(run)??{step:0,cleared:false};
 return {...entry,status:entry.cleared?'cleared':entry.step===3?'ready':'puzzle'};
}
export function touchFrontierSigil642(state,run,sigil,{boot}={}){
 const entry=frontierGateState642(state,run,{boot});
 if(entry.status!=='puzzle'||!FRONTIER_SIGILS642.includes(sigil))return {ok:false,...entry};
 const correct=FRONTIER_SIGILS642[entry.step]===sigil,step=correct?entry.step+1:0;
 gateByRun.set(run,{step,cleared:false});
 return {ok:true,correct,...frontierGateState642(state,run,{boot})};
}
const bounded=(n,min=1,max=1e12)=>Math.max(min,Math.min(max,Math.floor(Number.isFinite(Number(n))?Number(n):min)));
const skill=(id,name,details)=>({id:'frontier642-'+id,name,type:'attack',power:1,mp:8,cooldown:1,damageClass:'physical',target:'敵単体',...details});
export function prepareFrontierBoss642(state,run,{boot,statsFor,mpFor}={}){
 const gate=frontierGateState642(state,run,{boot});
 if(!['ready','cleared'].includes(gate.status)||typeof statsFor!=='function'||typeof mpFor!=='function')return null;
 const members=state.party.slice(0,4).map(id=>state.monsters.find(m=>m?.id===id)).filter(Boolean);
 if(!members.length||!members.some(m=>m.currentHp>0))return null;
 const stats=members.map(m=>statsFor(m)??{}),sum=k=>stats.reduce((v,s)=>v+bounded(s[k]),0),avg=k=>sum(k)/members.length;
 const level=bounded(members.reduce((v,m)=>v+bounded(m.level,1,99999),0)/members.length,1,99999),mp=bounded(Math.max(60,...members.map(m=>bounded(mpFor(m)))),60);
 return {displayName:FRONTIER_BOSS_NAME642,party:[{speciesId:'slime',name:FRONTIER_BOSS_NAME642,frontierBoss642:true,role:'tank',race:'construct',rarity:'SSR',level,customVisualAsset:FRONTIER_BOSS_ART642,
  duel:{version:1,stats:{hp:bounded(sum('hp')*.68),atk:bounded(avg('atk')*1.05),matk:bounded(avg('matk')*.95),def:bounded(avg('def')*.95,0),mdef:bounded(avg('mdef')*.95,0),spd:bounded(Math.max(...stats.map(s=>bounded(s.spd)))*.74),crit:0,evasion:0,accuracy:104},maxMp:mp,plus:0,rank:1,affection:0,
   skills:[skill('stone','石紋の衝撃',{element:'earth',power:1.10,mp:8}),skill('venom','毒晶の波動',{element:'poison',damageClass:'magic',power:.55,mp:10,cooldown:2,allEnemies:true,target:'敵全体',status:{id:'poison',name:'毒',chance:.55,turns:2,power:.025}}),skill('light','灯紋の再生',{type:'selfHeal',element:'light',power:0,heal:.10,mp:14,cooldown:4,target:'自分'})],circleId:'none',circleLevel:0,goldRate:1,affixes:{},signature:null,abyss:{},element:'earth'}}]};
}
export function frontierBossSubtitle642(boot,battle){
 if(!frontierPreviewAllowed638(boot)||battle?.specialBattleType!=='practice450'||battle.enemies?.length!==1)return null;
 const boss=battle.enemies[0];if(boss?.frontierBoss642!==true)return null;
 const layers=bounded(boss._floorBossArmorLayers??3,0,3);
 return '三紋装甲 '+layers+'/3・'+(layers?'被ダメージ '+layers*15+'%軽減':'装甲破壊・軽減なし');
}
export function settleFrontierBoss642(state,run,battle,result,{boot}={}){
 const gate=frontierGateState642(state,run,{boot}),none={ok:false,cleared:gate.cleared};
 if(!['ready','cleared'].includes(gate.status)||battle?.specialBattleType!=='practice450'||battle.resultSettled!==true||settled.has(battle)||battle.enemies?.length!==1||battle.enemies[0]?.frontierBoss642!==true)return none;
 if(result!=='勝利'||battle.enemies[0].hp>0||!battle.party?.some(m=>m.currentHp>0))return none;
 settled.add(battle);gateByRun.set(run,{step:3,cleared:true});
 return {ok:true,cleared:true,firstClear:!gate.cleared};
}
