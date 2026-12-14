// The only consumers are the authenticated GM forest guardian trial.
// No ordinary enemy, catalog record, save schema or combat formula is altered.
export const ELVARD_NATIVE_FRAMES683=Object.freeze(['idle1','idle2','idle3','walk1','walk2','attack','damage','down']);
export const ELVARD_FRAMES681=ELVARD_NATIVE_FRAMES683;
export const ELVARD_IDLE683=Object.freeze(['idle1','idle2','idle3','idle2']);
export const elvardFrameUrl681=frame=>'assets/chapter-three/guardians681/elvard-'+(ELVARD_FRAMES681.includes(frame)?frame:'idle1')+'.webp?v=3.1.362-build691-pixel512';
export const ELVARD_RULES681=Object.freeze({fireHits:3,fireBonus:.35,armor:.60,finalArmor:.35,breakBonus:.60,breakRounds:2,armorHitCap:.12,finalHitCap:.18,breakHitCap:.30,invinciblePierce:.35});
export function isElvardTrial681(b,e){return Boolean(b?.specialBattleType==='practice450'&&b.cityGuardianTicket681?.guardianId==='elvard'&&e?.cityGuardian681==='elvard'&&b.enemies?.includes(e));}
const turnOf=b=>Math.max(1,Math.floor(Number(b.turn)||1));
const hpRate=e=>Math.max(0,Math.min(1,e.hp/Math.max(1,e.maxHp)));
const memory=e=>e.elvardCombat681??(e.elvardCombat681={phase:1,char:0,breakUntil:0,renewUntil:0,fireRound:0,fireSources:[]});
export function elvardPhase681(b,e,log=()=>{}){
 if(!isElvardTrial681(b,e))return 0;
 const m=memory(e),phase=hpRate(e)<=.25?3:hpRate(e)<=.60?2:1;
 if(phase>m.phase){m.phase=phase;log(phase===3?'枯森への輪廻：攻撃激化、樹皮防御と再生が弱まった。':'深緑の審判：根印を持つ仲間への追撃に注意。');}
 return m.phase;
}
export function elvardBroken681(b,e){return isElvardTrial681(b,e)&&memory(e).breakUntil>=turnOf(b);}
export function elvardIncoming681(b,e,amount,{sourceId,element,log=()=>{}}={}){
 if(!isElvardTrial681(b,e)||!(amount>0))return amount;
 const m=memory(e),turn=turnOf(b),phase=elvardPhase681(b,e,log);
 const fire=element==='fire'&&b.party?.some(p=>p.id===sourceId&&p.currentHp>0);
 if(fire&&!elvardBroken681(b,e)){
  if(m.fireRound!==turn){m.fireRound=turn;m.fireSources=[];}
  if(!m.fireSources.includes(sourceId)){
   m.fireSources.push(sourceId);m.char++;
   log('樹皮炭化 '+m.char+'/'+ELVARD_RULES681.fireHits);
   if(m.char>=ELVARD_RULES681.fireHits){m.char=0;m.breakUntil=turn+ELVARD_RULES681.breakRounds-1;log('樹皮装甲ブレイク！ 再生停止・被ダメージ60%増加。');}
  }
 }
 const broken=elvardBroken681(b,e),renew=m.renewUntil>=turn,armor=phase===3?ELVARD_RULES681.finalArmor:ELVARD_RULES681.armor;
 const factor=(fire?1+ELVARD_RULES681.fireBonus:1)*(broken?1+ELVARD_RULES681.breakBonus:1-Math.max(0,armor-(renew?.15:0)))*(renew?1.15:1);
 const cap=broken?ELVARD_RULES681.breakHitCap:phase===3?ELVARD_RULES681.finalHitCap:ELVARD_RULES681.armorHitCap;
 return Math.max(1,Math.min(Math.floor(e.maxHp*cap),Math.floor(amount*factor)));
}
export function elvardRegen681(b,e,poisoned){
 if(!isElvardTrial681(b,e)||e.hp<=0||elvardBroken681(b,e))return 0;
 const phase=elvardPhase681(b,e),n=Math.max(0,Math.min(4,Math.floor(Number(poisoned)||0)));
 return phase===3?.01+.01*n:.04+.02*n;
}
export function elvardChooseAction681(b,e){
 if(!isElvardTrial681(b,e))return null;
 const phase=elvardPhase681(b,e),turn=turnOf(b),broken=elvardBroken681(b,e);
 e.guard=false;e.duelReadyTurns450??={};
 const can=id=>e.duel450?.skills?.find(s=>s.id==='elvard681-'+id&&(e.duelReadyTurns450[s.id]??0)<=turn&&Number(s.mp??0)<=e.currentMp);
 let s;
 if(phase===3&&(turn%3===1||!memory(e).finalUsed))s=can('rebirth');
 if(!s&&phase>=2&&turn%3===0)s=can('judgment');
 if(!s&&!broken&&hpRate(e)<.66&&phase<3)s=can('renew');
 if(!s&&turn%2===0)s=can('garden');
 s??=can('root')??can('garden')??(phase>=2?can('judgment'):null);
 e.intent=s?.name??'古樹の一撃';
 return s?'practice450:'+e.id+':'+s.id:'attack';
}
export function elvardCommitAction681(b,e,info){
 if(!isElvardTrial681(b,e))return null;
 const m=memory(e),id=String(info?.id??'').replace('elvard681-','');
 if(id==='renew')m.renewUntil=turnOf(b)+1;
 if(id==='rebirth')m.finalUsed=true;
 // Eight native poses only; the skill-specific art is a separate overlay.
 e.elvardEffectKind691=({root:'strike',garden:'roots',renew:'renew',judgment:'judgment',rebirth:'judgment'})[id]??'strike';
 return id==='renew'?'idle3':'attack';
}
// Only this new guardian's attacks can partly penetrate the chapter-I/II immunity.
export function elvardOffense683(b,e,invincible=false){
 if(!isElvardTrial681(b,e))return invincible?0:1;
 const phase=elvardPhase681(b,e),factor=phase===3?1.4:phase===2?1.2:1;
 return factor*(invincible?ELVARD_RULES681.invinciblePierce:1);
}
export function elvardSubtitle681(b,e){
 if(!isElvardTrial681(b,e))return null;
 const m=memory(e),phase=elvardPhase681(b,e),broken=elvardBroken681(b,e);
 e.elvardBroken681=broken;
 const marks=Object.keys(b.floorBossTargetMarks?.[e.id]??{}).filter(id=>b.party?.some(p=>p.id===id&&p.currentHp>0)).length;
 return '第'+phase+'形態 ／ '+(broken?'樹皮崩壊・再生停止':'樹皮炭化 '+m.char+'/3・再生')+' ／ 根印 '+marks+'体'+(phase>=2?' ／ 審判に注意':'');
}
