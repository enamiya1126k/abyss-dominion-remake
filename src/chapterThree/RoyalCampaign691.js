// Chapter III GM-only invasion. Five four-unit waves, then the king.
// Nothing in this module writes the original save, server or Chapter I/II flags.
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
import {defenseSupport690,REGIONAL_TRIALS686,regionalFrameUrl686} from './RegionalTrials686.js';
import {CAMPAIGN_STORY_CHARACTERS} from '../core/CampaignStorySystem.js';
import {MOTHER_ATLAS422} from '../primordial/Mother422.js';
const freeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const x of Object.values(v))freeze(x);Object.freeze(v);}return v;};
export const ROYAL_CAMPAIGN_STAGES691=6;
export const ROYAL_CAMPAIGN_CONTACT691='defense:royal_marshal';
const asset=id=>'assets/chapter-three/finale691/'+id+'.svg';
const skill=(id,name,fields={})=>({id:'royal691-'+id,name,type:'attack',damageClass:'physical',target:'敵単体',power:1,mp:7,cooldown:0,...fields});
const roles=freeze({
 blade:{name:'王国近衛剣士',visual:'royal_blade',role:'attacker',element:'light',hp:.92,atk:1.20,matk:.60,def:.95,mdef:.80,spd:1.05,skills:[skill('blade','近衛の斬撃',{element:'light',power:1.45}),skill('blade-cross','交差斬り',{element:'light',power:1.05,hits:2,mp:13,cooldown:1})]},
 shield:{name:'王国重装騎士',visual:'royal_shield',role:'tank',element:'earth',hp:1.35,atk:.90,matk:.60,def:1.45,mdef:1.0,spd:.74,skills:[skill('shield','重盾の鉄槌',{element:'earth',power:1.35}),skill('shield-wall','盾の構え',{type:'buff',mp:14,cooldown:2,effects:[{kind:'defUp',value:.30,turns:2}]})]},
 mage:{name:'王国宮廷術士',visual:'royal_mage',role:'mage',element:'fire',hp:.77,atk:.50,matk:1.35,def:.75,mdef:1.30,spd:.98,skills:[skill('mage','王火の術',{element:'fire',damageClass:'magic',power:1.45}),skill('mage-storm','封術火雨',{element:'fire',damageClass:'magic',power:1.10,mp:17,cooldown:2,allEnemies:true})]},
 medic:{name:'王国従軍司祭',visual:'royal_medic',role:'healer',element:'light',hp:.85,atk:.52,matk:1.15,def:.80,mdef:1.20,spd:.94,skills:[skill('medic','白光の裁き',{element:'light',damageClass:'magic',power:1.2}),skill('medic-heal','王軍の祈り',{type:'allHeal',power:.24,heal:.24,mp:22,cooldown:2})]},
 hunter:{name:'王国遊撃隊長',visual:'royal_hunter',role:'attacker',element:'wind',hp:.83,atk:1.20,matk:.70,def:.83,mdef:.85,spd:1.25,skills:[skill('hunter','風刃',{element:'wind',power:1.42}),skill('hunter-bind','追撃の矢',{element:'wind',power:1.05,hits:2,mp:13,cooldown:1,slow:.18})]}
});
export const ROYAL_WAVES691=freeze([
 {title:'第一部隊・先遣近衛',scale:1.00,roles:['blade','shield','mage','hunter']},
 {title:'第二部隊・攻城騎士',scale:1.16,roles:['shield','shield','blade','mage']},
 {title:'第三部隊・宮廷術団',scale:1.32,roles:['mage','mage','medic','shield']},
 {title:'第四部隊・王国精鋭',scale:1.48,roles:['hunter','blade','mage','medic']},
 {title:'第五部隊・王直属護衛',scale:1.68,roles:['shield','blade','mage','medic']}
]);
// Reuse the established Chapter I/II portraits; no duplicated binary assets.
const storyCharacter692=id=>({id,name:CAMPAIGN_STORY_CHARACTERS[id].name,asset:CAMPAIGN_STORY_CHARACTERS[id].portrait.asset});
export const ROYAL_STORY_CAST692=freeze({
 ...Object.fromEntries(['myth_enami','myth_yori','myth_hide','myth_rion','lionel','sairan'].map(id=>[id,storyCharacter692(id)])),
 ionea:{id:'ionea',name:'原母イオネア',asset:MOTHER_ATLAS422.url,atlas:{width:MOTHER_ATLAS422.width,height:MOTHER_ATLAS422.height,box:[...MOTHER_ATLAS422.frames.idle1.box]}}
});
export const royalStoryCast692=page=>(page?.cast??[]).map(id=>ROYAL_STORY_CAST692[id]).filter(Boolean);
export const ROYAL_INTRO691=freeze([
 {title:'国王の恐れ',art:asset('royal-standard'),speaker:'語り',text:'魔物軍の力は増し、人間と魔物が共に暮らす街は栄えていった。だが、その未来を脅威と見なした人間界の国王は、共存を終わらせるため全軍に進撃を命じた。'},
 {title:'アウレシア襲撃',art:asset('ruined-city'),speaker:'防衛隊長',text:'王国軍だ！ 市街地まで攻撃している。人間も魔物も、まだ逃げ切れていない。残っている守護者には各方面の防衛を頼む。'},
 {title:'勇者たちの選択',art:asset('royal-standard'),cast:['myth_enami','myth_yori','myth_hide','myth_rion'],speaker:'勇者一行',text:'えなみ「民を守るはずの剣を、民に向けるんですか。僕らはそんな命令には従えない。」\nより「うん。目の前の人を守る。それだけやな。」\nひで「魔物軍の防衛線に合流しましょう。まだ間に合います。」\nりおん「いこうぜ！ 逃げる道はオレらが確保する。」'},
 {title:'最後の戦線',art:asset('royal-standard'),speaker:'防衛隊長',text:'国王軍五部隊、そして国王本人が待っている。連戦中はHP・MPを引き継ぐ。勝っても敗れても、物語は続く。準備が整ったら迎撃を開始しよう。'}
]);
const sessions=new WeakMap();
const clamp=(n,min=1,max=1e12)=>Math.max(min,Math.min(max,Math.floor(Number.isFinite(Number(n))?Number(n):min)));
function isolated(s,b){
 return Boolean(b?.preview634===true&&b.city649===true&&s&&s!==b.state&&chapterThreeUnlocked632(s)&&chapterThreeUnlocked632(b.state)&&s.player&&s.player!==b.state.player&&s.inventory&&s.inventory!==b.state.inventory&&Array.isArray(s.party)&&s.party!==b.state.party&&Array.isArray(s.monsters)&&s.monsters!==b.state.monsters&&!s.monsters.some(m=>b.state.monsters?.includes(m))&&Array.isArray(s.equipment)&&s.equipment!==b.state.equipment&&!s.equipment.some(i=>b.state.equipment?.includes(i))&&(!s.magicCircles||s.magicCircles!==b.state.magicCircles));
}
function atCommander(r){
 const o=r?.exterior?.objects?.find(x=>x.id===ROYAL_CAMPAIGN_CONTACT691);
 return Boolean(o&&r.world===r.exterior&&!r.interiorId&&r.defenseBriefed690&&r.position?.x===o.x&&r.position?.y===o.y);
}
function eligible(s,r,b){return isolated(s,b)&&atCommander(r);}
function partyMembers(s){if(!Array.isArray(s?.party)||s.party.length<1||s.party.length>4||new Set(s.party).size!==s.party.length)return [];return s.party.map(id=>s.monsters.find(m=>m.id===id)).filter(Boolean);}
export function royalCampaignStatus691(r){
 const l=r&&sessions.get(r);
 return {active:Boolean(l?.active),stage:l?.active?.stage??0,attempts:l?.attempts??0,wins:l?.wins??0,ending:l?.ending?structuredClone(l.ending):null,endingRead:l?.endingRead===true,firstEnding:l?.firstEnding?structuredClone(l.firstEnding):null,support:l?.active?structuredClone(l.active.support):null};
}
export function canBeginRoyalCampaign691(s,r,b){
 const l=r&&sessions.get(r),party=partyMembers(s);
 return Boolean(eligible(s,r,b)&&!l?.active&&(!l?.ending||l.endingRead)&&party.length===s.party.length&&party.some(m=>m.currentHp>0));
}
function statSnapshot(s,b,statsFor,mpFor){
 if(typeof statsFor!=='function'||typeof mpFor!=='function')return null;
 const party=partyMembers(b.state);if(party.length!==b.state.party.length||!party.length)return null;
 const base=structuredClone(party),stats=base.map(statsFor),keys=['hp','atk','matk','def','mdef','spd'];
 if(stats.some(x=>!x||!keys.every(k=>Number.isFinite(x[k])&&x[k]>=0)))return null;
 const sum=k=>stats.reduce((n,x)=>n+clamp(x[k],0),0),avg=k=>sum(k)/base.length;
 return freeze({hp:avg('hp'),partyHp:sum('hp'),atk:avg('atk'),matk:avg('matk'),def:avg('def'),mdef:avg('mdef'),spd:Math.max(...stats.map(x=>x.spd)),mp:Math.max(120,...base.map(mpFor)),level:clamp(base.reduce((n,m)=>n+clamp(m.level,1,99999),0)/base.length,1,99999)});
}
const duel=(stats,skills,element,mp)=>({version:1,stats:{...stats,crit:0,evasion:0,accuracy:105},maxMp:clamp(mp),plus:0,rank:1,affection:0,skills:structuredClone(skills),circleId:'none',circleLevel:0,goldRate:1,affixes:{},signature:null,abyss:{},element});
export function createRoyalStage691(stage,base,support){
 if(!Number.isInteger(stage)||stage<1||stage>6||!base||!support)return null;
 if(stage===6){
  const d=REGIONAL_TRIALS686.royal_king;if(!d)return null;
  const sc=d.scale,stats={hp:clamp(base.partyHp*sc.hp*support.hpRate),atk:clamp(base.atk*sc.atk*support.attackRate),matk:clamp(base.matk*sc.matk*support.attackRate),def:clamp(base.def*sc.def*support.defenseRate,0),mdef:clamp(base.mdef*sc.mdef*support.defenseRate,0),spd:clamp(base.spd*sc.spd)};
  return freeze({title:'最終戦・国王本人',party:[{speciesId:'slime',cityGuardian681:'royal_king',name:d.name,role:d.role,race:d.race,rarity:'神話',level:base.level,customVisualAsset:d.asset,duel:duel(stats,d.skills,d.element,Math.max(220,base.mp*1.5))}]});
 }
 const wave=ROYAL_WAVES691[stage-1],scale=wave.scale;
 const party=wave.roles.map((key,index)=>{const d=roles[key],stats={hp:clamp(base.hp*d.hp*1.7*scale*support.hpRate),atk:clamp(base.atk*d.atk*scale*support.attackRate),matk:clamp(base.matk*d.matk*scale*support.attackRate),def:clamp(base.def*d.def*scale*support.defenseRate,0),mdef:clamp(base.mdef*d.mdef*scale*support.defenseRate,0),spd:clamp(base.spd*d.spd)};
  return {speciesId:'slime',cityGuardian681:d.visual,name:d.name+' '+String.fromCharCode(65+index),role:d.role,race:'human',rarity:'深淵',level:base.level,customVisualAsset:regionalFrameUrl686(d.visual),duel:duel(stats,d.skills,d.element,base.mp)};
 });
 return freeze({title:wave.title,party});
}
export const royalEnemyId691=(stage,index)=>'royal691-'+stage+'-'+index;
function prepare(l,stage){
 const a=l.active,opponent=createRoyalStage691(stage,a.base,a.support);
 if(!opponent)return null;
 const ticket=freeze({guardianId:stage===6?'royal_king':'royal_wave',stage,attempt:a.attempt,defenseSupport690:a.support});
 a.stage=stage;a.pending=ticket;a.opponent=opponent;
 return {ticket,opponent:structuredClone(opponent)};
}
export function beginRoyalCampaign691(s,r,{boot,statsFor,mpFor}={}){
 if(!canBeginRoyalCampaign691(s,r,boot))return null;
 const base=statSnapshot(s,boot,statsFor,mpFor);if(!base)return null;
 let l=sessions.get(r);if(!l){l={attempts:0,wins:0,active:null,ending:null,endingRead:false,firstEnding:null};sessions.set(r,l);}
 l.attempts++;l.active={attempt:l.attempts,base,support:freeze(defenseSupport690(r)),stage:0,pending:null,opponent:null};
 r.exterior.royalAttack691=true;
 return prepare(l,1);
}
function authenticBattle(s,r,b,t,battle){
 const l=r&&sessions.get(r),a=l?.active,expected=a?.opponent?.party;
 if(!eligible(s,r,b)||!t||a?.pending!==t||battle?.royalCampaignTicket691!==t||battle.specialBattleType!=='practice450'||battle.resultSettled!==true||!expected||battle.enemies?.length!==expected.length)return false;
 if(!expected.every((e,i)=>{const actual=battle.enemies.find(x=>x.id===royalEnemyId691(t.stage,i));return actual?.cityGuardian681===e.cityGuardian681&&Number.isFinite(actual.hp);}))return false;
 const party=partyMembers(s);
 return party.length===s.party.length&&battle.party?.length===party.length&&party.every(m=>battle.party.includes(m)&&Number.isFinite(m.currentHp));
}
export function cancelRoyalCampaign691(s,r,t,{boot}={}){
 const l=r&&sessions.get(r);
 if(!eligible(s,r,boot)||!t||l?.active?.pending!==t)return false;
 l.active=null;r.exterior.royalAttack691=false;return true;
}
export function settleRoyalCampaign691(s,r,t,battle,result,{boot}={}){
 if(!authenticBattle(s,r,boot,t,battle)||!['勝利','敗北','撤退','引き分け'].includes(result))return {ok:false};
 const l=sessions.get(r),a=l.active,living=battle.party.some(m=>m.currentHp>0);
 if(result==='勝利'&&(!living||battle.enemies.some(e=>e.hp>0)))return {ok:false};
 if(result==='敗北'&&living)return {ok:false};
 if(result==='撤退'){l.active=null;r.exterior.royalAttack691=false;return {ok:true,retreated:true};}
 a.pending=null;
 if(result==='勝利'&&t.stage<6){const next=prepare(l,t.stage+1);return {ok:true,next};}
 const outcome=result==='勝利'?'victory':'defeat',ending=freeze({outcome,stage:t.stage,attempt:t.attempt,support:a.support});
 l.ending=ending;l.endingRead=false;l.firstEnding??=ending;if(outcome==='victory')l.wins++;l.active=null;
 return {ok:true,ending:structuredClone(ending)};
}
export function royalEndingPages691(s,r,b){
 const l=r&&sessions.get(r),e=l?.ending;if(!eligible(s,r,b)||!e||l.active)return null;
 const won=e.outcome==='victory',support=e.support.count,location=e.stage===6?'国王本人との決戦':'国王軍第'+e.stage+'部隊';
 return [
  {title:won?'王冠の落日':'敗れた戦線',art:asset('ruined-city'),speaker:'語り',text:won?'ついに国王は倒れた。だが、街は焼かれ、罪なき者たちの犠牲は取り戻せない。':'戦線は崩れた。'+location+'で力尽き、勇者一行と魔物軍の抵抗は終わりを迎えようとしていた。'},
  {title:'守り抜けなかったもの',art:asset('ruined-city'),cast:['myth_enami','myth_yori','myth_hide','myth_rion'],speaker:'勇者一行',text:(support?'温存した'+support+'体の守護者は各地で民を守り、最後まで戦った。':'守護者の援軍はなく、自らの力で戦い抜いた。')+' それでも失われた命がある。なぜ国王はあれほどの力を得たのか。その答えも、まだ見つからない。'},
  {title:'原母の声',art:asset('time-rift'),cast:['ionea'],speaker:'原母イオネア',text:'あなたたちの歩みは無駄ではありません。しかし、まだ変えられるものがあります。時をさかのぼりましょう。失われた命と、あの力の根源を知るために。'},
  {title:'時を越えて',art:asset('time-rift'),cast:['lionel','sairan'],speaker:'語り',text:'光が世界を包み、時間が逆流する。目を開くと、そこはリオネルとサイラーンが現役だった旧魔王軍の時代。まだ何も失われていない、かつての世界だった。'},
  {title:'CHAPTER IV — 旧魔王軍の時代',art:asset('time-rift'),cast:['lionel','sairan'],speaker:'第3章・終幕',text:'過去を変える旅が始まる。第4章への導入はここまで。GM試遊ではアウレシアの探索・再挑戦に戻れる。本編セーブと第4章の通常解禁には影響しない。'}
 ];
}
export function completeRoyalEnding691(s,r,b){
 const l=r&&sessions.get(r);
 if(!eligible(s,r,b)||!l?.ending||l.active)return false;
 l.endingRead=true;r.exterior.royalAttack691=false;return true;
}
