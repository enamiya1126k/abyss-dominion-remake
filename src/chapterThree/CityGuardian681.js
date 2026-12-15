import {normalChapterThreeDraft706,trial706,battleBasis706} from './ChapterThreeSaveCodec706.js';
// First city guardian. Authenticated GM child only. No persistent save or network.
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
import {elvardFrameUrl681} from './ElvardCombat681.js';

const deepFreeze=v=>{if(v&&typeof v==='object'){for(const x of Object.values(v))deepFreeze(x);Object.freeze(v);}return v;};
const ledgerByRun=new WeakMap();
const read=r=>ledgerByRun.get(r);
const ledger=r=>{let l=read(r);if(!l){l={opponent:null,pending:null,attempts:0,cleared:false,last:null};ledgerByRun.set(r,l);}return l;};
const skill=(id,name,fields)=>({id:'elvard681-'+id,name,type:'attack',power:1,mp:8,cooldown:1,damageClass:'physical',target:'敵単体',...fields});
export const ELVARD681=deepFreeze({
 id:'elvard',name:'森護神エルヴァード',route:'forest_road',asset:elvardFrameUrl681('idle1'),
 element:'earth',role:'tank',race:'construct',rarity:'神話',
 title:'西門・森護神の試練',
 quote:'我は森の息吹を守る者。力を振るうだけなら、根はお前を拒む。仲間を守り、生命を奪わずに力を示せ。',
 passive:{name:'樹冠の守り',description:'通常は被ダメージ60%軽減・毎ラウンドHP4%＋毒状態の敵1体ごとに2%再生。炎の直撃3回（同じ仲間は各ラウンド1回）で装甲崩壊、発生を含む2ラウンド再生停止・被ダメージ60%増加。炎直撃はさらに35%増幅。通常時の1撃上限は最大HP12%、崩壊中30%、最終形態18%。最終形態は軽減35%・再生1%＋毒1体ごと1%。四神話共鳴の無敵にも直接攻撃の35%が通る（防御・軽減・障壁は有効）。'},
 domain:{name:'根印の審判',effect:'rootWindRelay',markName:'根印',bonusHits:1,powerMultiplier:1.4},
 skills:[
  skill('root','鹿角穿ち',{element:'earth',power:1.85,mp:8,cooldown:0,applyMark:'elvard-root',description:'土属性単体物理1.85倍。命中時に根印を付与。'}),
  skill('garden','根縛の庭',{element:'poison',damageClass:'magic',power:1.05,mp:14,cooldown:1,allEnemies:true,target:'敵全体',status:{id:'poison',name:'毒',chance:.80,turns:3,power:.035},effects:[{kind:'spdDown',value:.25,turns:2,enemy:true}],description:'毒属性全体魔法1.05倍。毒80%・3ターン、SPD25%低下・2ターン。'}),
  skill('renew','若葉の回帰',{type:'selfHeal',element:'earth',power:0,heal:.16,mp:22,cooldown:4,target:'自分',description:'自身のHP16%回復。使用後は装甲が薄くなり被ダメージ増加。装甲崩壊中・最終形態は使用しない。'}),
  skill('judgment','深緑の審判',{element:'earth',damageClass:'magic',power:1.35,mp:24,cooldown:2,allEnemies:true,target:'敵全体',consumeMark:'elvard-root',description:'HP60%以下で解禁。土属性全体魔法1.35倍。根印がある対象に威力1.4倍・追加1撃。'}),
  skill('rebirth','枯森への輪廻',{element:'earth',damageClass:'physical',power:1.15,hits:2,mp:25,cooldown:2,description:'HP25%以下で解禁。土属性単体物理1.15倍×2。攻撃が激化するが装甲と再生は弱まる。'})
 ],
 hints:['炎属性の直撃3回で樹皮を炭化させ、装甲崩壊中に集中攻撃。','毒の治療・予防で再生を抑える。根印のついた仲間は審判の追撃に備えよう。','HP60%・25%の形態変化に注意。最終形態は防御と再生が弱くなる。']
});
function allowed(s,r,b){
 if(!normalChapterThreeDraft706(s,r,b)&&(!r||!b?.preview634||!b?.city649||s===b.state||!chapterThreeUnlocked632(b.state)||!chapterThreeUnlocked632(s)||!s?.player||s.player===b.state.player||!s.inventory||s.inventory===b.state.inventory||!Array.isArray(s.party)||s.party===b.state.party||!Array.isArray(s.monsters)||s.monsters===b.state.monsters||!Array.isArray(s.equipment)||s.equipment===b.state.equipment))return false;
 // The story is optional. A real, authenticated west-gate contact is still required.
 if(!r.routeBriefings680?.includes(ELVARD681.route)||r.interiorId||r.world!==r.exterior)return false;
 const gate=r.world?.objects?.find(o=>o.id==='gate:'+ELVARD681.route);
 return Boolean(gate&&r.position?.x===gate.x&&r.position?.y===gate.y);
}
export function cityGuardianRecord681(r){
 const l=r?read(r):null;
 return {attempts:l?.attempts??0,cleared:l?.cleared===true,pending:Boolean(l?.pending),last:l?.last??null};
}
export function cityGuardianStatus681(s,r,b){
 const record=cityGuardianRecord681(r);
 return {...record,status:!allowed(s,r,b)?'locked':record.pending?'fighting':record.cleared?'cleared':'ready'};
}
const bounded=(n,min=1,max=1e12)=>Math.max(min,Math.min(max,Math.floor(Number.isFinite(Number(n))?Number(n):min)));
function membersFor(s,b){
 if(s.party.length<1||s.party.length>4||new Set(s.party).size!==s.party.length)return null;
 const members=s.party.map(id=>{const a=s.monsters.filter(m=>m?.id===id);return a.length===1?a[0]:null;});
 return members.every(m=>m&&!b.state.monsters?.includes(m))&&members.some(m=>m.currentHp>0)?members:null;
}
function prepare(s,members,{statsFor,mpFor}){
 if(typeof statsFor!=='function'||typeof mpFor!=='function')return null;
 const stats=members.map(m=>statsFor(m));
 if(stats.some(x=>!x||!['hp','atk','matk','def','mdef','spd'].every(k=>Number.isFinite(x[k])&&x[k]>=0)))return null;
 const sum=k=>stats.reduce((n,x)=>n+bounded(x[k],0),0),avg=k=>sum(k)/members.length;
 const level=bounded(members.reduce((n,m)=>n+bounded(m.level,1,99999),0)/members.length,1,99999);
 const mp=bounded(Math.max(80,...members.map(m=>bounded(mpFor(m)))),80);
 return deepFreeze({displayName:ELVARD681.name,party:[{speciesId:'slime',cityGuardian681:ELVARD681.id,name:ELVARD681.name,role:ELVARD681.role,race:ELVARD681.race,rarity:ELVARD681.rarity,level,customVisualAsset:ELVARD681.asset,
  duel:{version:1,stats:{hp:bounded(sum('hp')*7.5),atk:bounded(avg('atk')*2.25),matk:bounded(avg('matk')*2.10),def:bounded(avg('def')*1.35,0),mdef:bounded(avg('mdef')*1.35,0),spd:bounded(Math.max(...stats.map(x=>x.spd))*1.02),crit:0,evasion:0,accuracy:105},maxMp:mp,plus:0,rank:1,affection:0,skills:structuredClone(ELVARD681.skills.slice(0,4)),circleId:'none',circleLevel:0,goldRate:1,affixes:{},signature:null,abyss:{},element:ELVARD681.element}}]});
}
export function cityGuardianPreview681(s,r,{boot,statsFor,mpFor}={}){
 const status=cityGuardianStatus681(s,r,boot);if(!['ready','cleared'].includes(status.status))return null;
 const members=membersFor(s,boot);if(!members)return null;
 const prior=read(r)?.opponent;if(prior)return prior;
 // Match the other four guardians and the royal campaign: initial snapshot,
 // not the upgraded active party, defines the difficulty of this GM run.
 const persisted=battleBasis706(r);if(persisted)return prepare(s,persisted,{statsFor:m=>m,mpFor:m=>m.mp});
 const ids=boot.state.party;if(!Array.isArray(ids)||ids.length<1||ids.length>4||new Set(ids).size!==ids.length)return null;
 const base=ids.map(id=>boot.state.monsters.find(m=>m.id===id));if(base.some(m=>!m))return null;
 return prepare(s,structuredClone(base),{statsFor,mpFor});
}
export function beginCityGuardian681(s,r,options={}){
 const opponent=cityGuardianPreview681(s,r,options);if(!opponent)return null;
 const l=ledger(r);if(l.pending)return null;
 l.opponent??=opponent;
 const ticket=Object.freeze({guardianId:ELVARD681.id,attempt:l.attempts+1});l.pending=ticket;
 return {ticket,opponent:structuredClone(l.opponent)};
}
export function cancelCityGuardian681(s,r,ticket,{boot}={}){
 const l=r?read(r):null;
 if(!allowed(s,r,boot)||!ticket||l?.pending!==ticket)return false;
 l.pending=null;return true;
}
export function settleCityGuardian681(s,r,ticket,battle,result,{boot}={}){
 const l=r?read(r):null,none={ok:false,won:false,cleared:l?.cleared===true};
 if(!allowed(s,r,boot)||!ticket||l?.pending!==ticket||battle?.cityGuardianTicket681!==ticket||battle?.specialBattleType!=='practice450'||battle.resultSettled!==true||!['勝利','敗北','撤退','引き分け'].includes(result))return none;
 const enemies=battle.enemies;
 if(!Array.isArray(enemies)||enemies.length!==1||enemies[0]?.cityGuardian681!==ELVARD681.id)return none;
 if(result==='勝利'&&(!Number.isFinite(enemies[0].hp)||enemies[0].hp>0||!battle.party?.some(m=>s.monsters.includes(m)&&s.party.includes(m.id)&&!boot.state.monsters.includes(m)&&m.currentHp>0)))return none;
 l.pending=null;l.attempts++;l.last=result;
 const first=result==='勝利'&&!l.cleared;
 if(result==='勝利')l.cleared=true;
 return {ok:true,won:result==='勝利',first,cleared:l.cleared,attempts:l.attempts};
}

export function exportCityGuardian706(run){const l=read(run);return l?trial706({attempts:l.attempts,cleared:l.cleared,last:l.last}):null;}
export function restoreCityGuardian706(run,data){
 if(data===null)return;
 const v=trial706(data);ledgerByRun.set(run,{...v,opponent:null,pending:null});
}
