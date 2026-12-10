import {frontierPreviewAllowed638} from './FrontierAllies638.js';
import {TRUE_MAX_LEVEL} from '../core/config.js';

// Training is a GM session-only reward, never part of production settlement.
// Keep the reward ledger in this realm and do not add save-schema fields.
const settled=new WeakSet();
const expectedEnemies=['gardo','veira','lumea'];
export const FRONTIER_TRAINING_RATE639=.25;
function isolated(boot,state){
 return frontierPreviewAllowed638(boot,state)&&state!==boot.state&&Array.isArray(state?.monsters)&&Array.isArray(state?.party)&&state.monsters!==boot.state.monsters&&state.party!==boot.state.party;
}
export function canFrontierRematch639(state,run,{boot}={}){
 return Boolean(isolated(boot,state)&&run?.room===5&&run.defeated?.includes('preview-guard634'));
}
export function frontierPursuitCue639(boot,actor,skill,statusBonus,damage){
 return Boolean(frontierPreviewAllowed638(boot)&&actor?.frontierAlly638===true&&actor.speciesId==='frontier_veira638'&&skill?.id==='frontier638-pursuit'&&statusBonus>1&&damage>0);
}
export function settleFrontierTraining639(state,run,battle,result,{boot,totalExperience,expNeedFor,applyTotalExperience}={}){
 const none={ok:false,rows:[],wins:Math.max(0,Number(run?.trainingWins639)||0)};
 if(!isolated(boot,state)||run?.room!==5||result!=='勝利'||battle?.specialBattleType!=='practice450'||battle.resultSettled!==true||settled.has(battle))return none;
 if(!Array.isArray(battle.enemies)||battle.enemies.length!==3||!expectedEnemies.every(id=>battle.enemies.some(e=>e?.frontierId637===id&&e.hp<=0))||!Array.isArray(battle.party)||typeof totalExperience!=='function'||typeof expNeedFor!=='function'||typeof applyTotalExperience!=='function')return none;
 const members=[...new Set(battle.party)].filter(m=>state.monsters.includes(m)&&state.party.includes(m.id)&&!boot.state.monsters?.includes(m)&&m.currentHp>0);
 if(!members.length)return none;
 const pending=[];
 for(const m of members){
  // Existing canonical progression is limited to the ordinary growth cap.
  // Leave exceptional endgame growth untouched in this prototype.
  if(m.endgameFaction||m.isContractedEndgame||!Number.isFinite(m.level)||m.level>=TRUE_MAX_LEVEL)continue;
  const before=totalExperience(m),need=expNeedFor(m);
  if(!Number.isSafeInteger(before)||before<0||!Number.isFinite(need)||need<=0)continue;
  const copy={...m},grant=Math.max(1,Math.floor(need*FRONTIER_TRAINING_RATE639));
  applyTotalExperience(copy,before+grant);
  const gained=copy.totalExp-before;
  if(!Number.isSafeInteger(gained)||gained<=0||gained>grant||!Number.isFinite(copy.level)||copy.level<m.level||copy.level>TRUE_MAX_LEVEL||!Number.isFinite(copy.exp))continue;
  pending.push({m,copy,row:{id:m.id,exp:gained,beforeLevel:m.level,afterLevel:copy.level}});
 }
 settled.add(battle);
 for(const {m,copy} of pending){m.level=copy.level;m.exp=copy.exp;m.totalExp=copy.totalExp;}
 run.trainingWins639=none.wins+1;
 return {ok:true,rows:pending.map(p=>p.row),wins:run.trainingWins639};
}
