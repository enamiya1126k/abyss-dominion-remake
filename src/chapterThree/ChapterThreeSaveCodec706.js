// Versioned Chapter III persistence primitives. Pure data only; no storage,
// GM credentials, battle tickets or generated geometry. Invalid saves fail closed.
export const CHAPTER_THREE_SAVE_VERSION706=1;
export function require706(condition,message='Invalid Chapter III save'){
 if(!condition)throw new TypeError(message);
}
export function object706(value,keys){
 require706(value!==null&&typeof value==='object'&&!Array.isArray(value)&&[Object.prototype,null].includes(Object.getPrototypeOf(value)));
 require706(Object.keys(value).every(k=>keys.includes(k)),'Unknown Chapter III field');
 return value;
}
export function int706(n,min=0,max=Number.MAX_SAFE_INTEGER){require706(Number.isSafeInteger(n)&&n>=min&&n<=max);return n;}
export function number706(n,min=0,max=1e15){require706(typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max);return n;}
export function bool706(v){require706(typeof v==='boolean');return v;}
export function enum706(v,choices){require706(choices.includes(v));return v;}
export function ids706(v,choices){
 require706(Array.isArray(v)&&v.length<=choices.length&&new Set(v).size===v.length&&v.every(x=>choices.includes(x)));
 return [...v];
}
export function point706(v,world){
 object706(v,['x','y']);const x=int706(v.x,0,world.cols-1),y=int706(v.y,0,world.rows-1);
 require706(world.tiles[y]?.[x]===0,'Blocked Chapter III location');return {x,y};
}
export function trial706(v,{reward=false}={}){
 object706(v,['attempts','cleared','last',...(reward?['rewarded']:[])]);
 const attempts=int706(v.attempts),cleared=bool706(v.cleared),last=enum706(v.last,[null,'勝利','敗北','撤退','引き分け']);
 require706((attempts===0)===(last===null)&&(!cleared||attempts>0)&&(last!=='勝利'||cleared));
 const out={attempts,cleared,last};
 if(reward){out.rewarded=bool706(v.rewarded);require706(!out.rewarded||cleared);}
 return out;
}
// Runtime-only party bonuses are deliberately non-enumerable in the main
// game. Keep them on detached copies for quotes, healing and readiness,
// without persisting or sharing a mutable reference with the live party.
export function copyPartyEffects711(member,copy=structuredClone(member)){
 for(const key of ['_equipmentSkills','_equipmentAuthorities','_abyssSkillEffects']){
  const field=Object.getOwnPropertyDescriptor(member,key);
  if(field&&!field.enumerable&&Object.hasOwn(field,'value'))
   Object.defineProperty(copy,key,{value:structuredClone(field.value),enumerable:false,configurable:true,writable:true});
 }
 return copy;
}
export function copyCityState711(state){
 const draft=structuredClone(state),party=new Set(state.party);
 for(const [i,m] of state.monsters.entries())if(party.has(m.id))copyPartyEffects711(m,draft.monsters[i]);
 return draft;
}
// Capture final calculated stats on first entry (not monster IDs or equipment
// references). Future encounters will use this immutable basis after reload.
export function initialBattleBasis706(state,{statsFor,mpFor}={}){
 require706(Array.isArray(state?.party)&&state.party.length>=1&&state.party.length<=4&&new Set(state.party).size===state.party.length&&Array.isArray(state.monsters));
 require706(typeof statsFor==='function'&&typeof mpFor==='function');
 return validateBattleBasis706(state.party.map(id=>{
  const matches=state.monsters.filter(m=>m.id===id);require706(matches.length===1);
  const m=copyPartyEffects711(matches[0]),stats=statsFor(m);
  return {level:m.level,mp:mpFor(m),hp:stats.hp,atk:stats.atk,matk:stats.matk,def:stats.def,mdef:stats.mdef,spd:stats.spd};
 }));
}
export function validateBattleBasis706(v){
 require706(Array.isArray(v)&&v.length>=1&&v.length<=4);
 return v.map(row=>{object706(row,['level','mp','hp','atk','matk','def','mdef','spd']);return {
  level:int706(row.level,1,99999),mp:number706(row.mp,1),hp:number706(row.hp,1),
  atk:number706(row.atk),matk:number706(row.matk),def:number706(row.def),mdef:number706(row.mdef),spd:number706(row.spd)
 };});
}
// Regional room geometry is reconstructed by its authored factory. Claim
// flags require their exact known quest/discovery prerequisites.
export function regionData706(l,bossHint){
 if(!l)return null;
 return {visits:l.visits,active:l.active,room:l.room,entered:[...l.entered],discoveries:[...l.discoveries],quests:{...l.quests},claimed:[...l.claimed],hiddenRevealed:l.hiddenRevealed,bossHint:l[bossHint]===true};
}
export function decodeRegion706(v,{rooms,discoveries,rewards,quests,prerequisites=[],world,makeRoom,region,restoreGeometry,reveal,bossHint}){
 if(v===null)return null;
 object706(v,['visits','active','room','entered','discoveries','quests','claimed','hiddenRevealed','bossHint']);
 const roomIds=Object.keys(rooms),discoveryIds=Object.keys(discoveries),questIds=Object.keys(quests),rewardIds=Object.keys(rewards);
 const l={visits:int706(v.visits,1),active:bool706(v.active),room:enum706(v.room,[null,...roomIds]),entered:ids706(v.entered,roomIds),
  discoveries:ids706(v.discoveries,discoveryIds),quests:{},claimed:ids706(v.claimed,rewardIds),hiddenRevealed:false,[bossHint]:bool706(v.bossHint),
  world,rooms:{},returnPoint:null};
 require706(l.active||l.room===null);
 require706(l.room===null||l.entered.includes(l.room));
 for(const [target,needs] of prerequisites)require706(!l.discoveries.includes(target)||needs.every(k=>l.discoveries.includes(k)));
 for(const [id,status] of Object.entries(object706(v.quests,questIds))){
  l.quests[id]=enum706(status,['accepted','complete']);
  if(status==='complete')require706(l.claimed.includes(id)&&quests[id].needs.every(k=>l.discoveries.includes(k)));
 }
 for(const id of l.claimed)require706(questIds.includes(id)?l.quests[id]==='complete':v.hiddenRevealed===true);
 restoreGeometry?.(l);
 if(bool706(v.hiddenRevealed))require706(reveal(l)===true,'Invalid hidden cache');
 else require706(!discoveryIds.every(k=>l.discoveries.includes(k)),'Missing hidden cache state');
 for(const id of l.entered)l.rooms[id]=makeRoom(id);
 if(l.room){const door=world.objects.find(o=>o.id==='door:'+region+'-'+l.room);require706(door);l.returnPoint=point706({x:door.x,y:door.y+1},world);}
 return l;
}
// Runtime association for rehydrated checkpoints; only the compact stat rows
// survive reload. Existing transient GM runs continue to use the original
// snapshot calculation when no persistent basis has been bound.
const bases706=new WeakMap();
export function bindBattleBasis706(run,basis){bases706.set(run,validateBattleBasis706(basis).map(Object.freeze));}
export function battleBasis706(run){return bases706.get(run)??null;}

// Capability is valid solely for the exact draft and exact reconstructed run
// during a synchronous transaction. It is not a GM boot object and cannot be
// reused on a real SaveService state, another city run, or after commit.
const normalDrafts706=new WeakMap();
export function withNormalChapterThreeDraft706(state,run,work){
 require706(!globalThis.__practiceBoot450&&battleBasis706(run)&&typeof work==='function');
 const context=Object.freeze({state:structuredClone(state)});
 normalDrafts706.set(context,{state,run});
 try{return work(context);}finally{normalDrafts706.delete(context);}
}
export function normalChapterThreeDraft706(state,run,context){
 const bound=context&&normalDrafts706.get(context);
 return Boolean(bound&&bound.state===state&&bound.run===run&&!globalThis.__practiceBoot450);
}


// A normal reward may call the native circle factory only inside the exact
// authorized transaction, including the nested draft used for a ten-pull.
const assetGrants709=new WeakSet();
export function withChapterThreeAssetGrant709(state,run,context,destination,work){
 require706(normalChapterThreeDraft706(state,run,context)&&destination&&destination!==context.state&&typeof work==='function');
 require706(destination===state||(destination.player!==state.player&&destination.magicCircles!==state.magicCircles&&destination.monsters!==state.monsters));
 assetGrants709.add(destination);
 try{return work();}finally{assetGrants709.delete(destination);}
}
export function chapterThreeAssetGrant709(state){return Boolean(state&&assetGrants709.has(state)&&!globalThis.__practiceBoot450);}
