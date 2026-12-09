import {SAVE_KEY} from '../core/config.js';

const MESSAGES={
 SAVE_NOT_READY:'保存の安全確認が完了していません。画面を再読み込みしてください。',
 SAVE_WRITER_BUSY:'別のタブでゲームを開いています。そちらを閉じてから、この画面を再読み込みしてください。',
 SAVE_WRITER_LOST:'保存先を別の画面が使用しています。この画面からの保存を止めました。再読み込みしてください。',
 SAVE_CONFLICT:'別の画面でセーブが更新されました。古い状態で上書きしないよう保存を止めました。再読み込みしてください。',
 SAVE_SESSION_SUSPENDED:'画面を離れたため保存を停止しています。最新のセーブを再読み込みしてください。',
 SAVE_SESSION_CLOSED:'この画面からの保存を停止しています。再読み込みしてください。',
 SAVE_STORAGE_UNAVAILABLE:'セーブ保存先にアクセスできません。ブラウザーの保存設定を確認してください。',
 SAVE_COORDINATION_FAILED:'保存先の使用確認ができませんでした。ほかのゲーム画面を閉じて、再読み込みしてください。',
 SAVE_LOAD_FAILED:'セーブを読み込めませんでした。元のデータを上書きせずに保護しています。',
};

export function saveProtectionError621(code,cause=null,mode='unknown'){
 return {code,name:'SaveProtectionError',message:MESSAGES[code]??MESSAGES.SAVE_NOT_READY,readonly:true,at:Date.now(),mode,...(cause?{causeName:cause.name??'Error',causeMessage:String(cause.message??cause)}:{})};
}

export function reportSaveProtection621(error,eventTarget=globalThis.window){
 if(!eventTarget?.dispatchEvent)return;
 const EventClass=globalThis.CustomEvent;if(typeof EventClass!=='function')return;
 for(const name of ['abyss-save-protected','abyss-save-error'])eventTarget.dispatchEvent(new EventClass(name,{detail:{...error}}));
}

function storageFor621(options={}){
 try{return {ok:true,storage:Object.prototype.hasOwnProperty.call(options,'storage')?options.storage:globalThis.localStorage};}
 catch(error){return {ok:false,error:saveProtectionError621('SAVE_STORAGE_UNAVAILABLE',error)};}
}

export function readStoredSave621(options={}){
 const access=storageFor621(options);if(!access.ok)return {...access,raw:null,exists:null};
 try{if(!access.storage)throw new Error('Storage unavailable');const raw=access.storage.getItem(options.saveKey??SAVE_KEY);return {ok:true,raw,exists:raw!==null};}
 catch(error){return {ok:false,raw:null,exists:null,error:saveProtectionError621('SAVE_STORAGE_UNAVAILABLE',error)};}
}

// Web Locks protect all cooperating Build621+ tabs for the whole writing
// session. The lease fallback cannot provide an atomic cross-process CAS;
// it uses a claim-settle window, live-owner probes and checks before every
// write. A suspended/losing owner must reload, never resume its old state.
export function createSaveCoordination621(options={}){
 const saveKey=options.saveKey??SAVE_KEY,leaseKey=saveKey+':writer621',signalKey=saveKey+':writer-signal621';
 const access=storageFor621(options),storage=access.storage,eventTarget=options.eventTarget??globalThis.window;
 const locks=Object.prototype.hasOwnProperty.call(options,'locks')?options.locks:globalThis.navigator?.locks;
 const now=options.now??Date.now,timers=options.timers??globalThis;
 const pause=options.pause??(ms=>new Promise(resolve=>timers.setTimeout(resolve,ms)));
 const id=options.id??globalThis.crypto?.randomUUID?.()??`${now()}-${Math.random().toString(36).slice(2)}`;
 const leaseMs=options.leaseMs??15000,probeMs=options.probeMs??300,settleMs=options.settleMs??150;
 let mode='pending',owned=false,released=false,error=null,trackedRaw,heartbeat=null,unlock=null,initializing=null;
 const probes=new Map();
 const decode=value=>{try{return value===null?null:JSON.parse(value);}catch{return null;}};
 const lease=()=>decode(storage.getItem(leaseKey));
 const isOwner=entry=>entry?.owner===id;
 const send=value=>storage.setItem(signalKey,JSON.stringify(value));
 const renew=()=>storage.setItem(leaseKey,JSON.stringify({owner:id,expires:now()+leaseMs}));
 const releaseResources=()=>{
  owned=false;
  if(heartbeat!==null){timers.clearInterval(heartbeat);heartbeat=null;}
  if(unlock){const done=unlock;unlock=null;done();}
  if(mode==='lease')try{if(isOwner(lease()))storage.removeItem(leaseKey);}catch{}
 };
 const block=(code,cause=null,{announce=true}={})=>{
  const changed=error?.code!==code;error=saveProtectionError621(code,cause,mode);released=true;releaseResources();
  if(announce&&changed)reportSaveProtection621(error,eventTarget);
  return {ok:false,error:{...error}};
 };
 const currentError=()=>error??saveProtectionError621('SAVE_NOT_READY',null,mode);
 const checkOwner=()=>{
  if(!owned||released||error)return {ok:false,error:{...currentError()}};
  if(mode==='lease'&&!isOwner(lease()))return block('SAVE_WRITER_LOST');
  return {ok:true};
 };
 const onStorage=event=>{
  if(event.storageArea&&event.storageArea!==storage)return;
  try{
   if(event.key===signalKey){
    const signal=decode(event.newValue);if(!signal)return;
    if(signal.kind==='ping'&&signal.to===id&&owned&&!released&&mode==='lease'&&isOwner(lease())){renew();send({kind:'pong',from:id,to:signal.from,nonce:signal.nonce});}
    else if(signal.kind==='pong'&&signal.to===id){const probe=probes.get(signal.nonce);if(probe?.owner===signal.from)probe.responded=true;}
    return;
   }
   if(!owned||released)return;
   if((event.key===leaseKey||event.key===null)&&mode==='lease'&&!isOwner(lease())){block('SAVE_WRITER_LOST');return;}
   // Read the current value: a queued older storage event is not a conflict.
   if((event.key===saveKey||event.key===null)&&trackedRaw!==undefined&&storage.getItem(saveKey)!==trackedRaw)block('SAVE_CONFLICT');
  }catch(cause){block('SAVE_STORAGE_UNAVAILABLE',cause);}
 };
 const onPageshow=event=>{if(event.persisted){if(!released)block('SAVE_SESSION_SUSPENDED',null,{announce:false});reportSaveProtection621(currentError(),eventTarget);}};
 eventTarget?.addEventListener?.('storage',onStorage);
 eventTarget?.addEventListener?.('pageshow',onPageshow);

 const initializeLease=async()=>{
  mode='lease';
  try{
   let previous=lease();
   if(previous?.owner&&previous.owner!==id){
    if(Number(previous.expires)>now())return block('SAVE_WRITER_BUSY');
    const nonce=id+':'+now(),probe={owner:previous.owner,responded:false};probes.set(nonce,probe);
    try{send({kind:'ping',from:id,to:previous.owner,nonce});await pause(probeMs);}finally{probes.delete(nonce);}
    const latest=lease();
    if(probe.responded||(latest?.owner&&(latest.owner!==previous.owner||Number(latest.expires)>now())))return block('SAVE_WRITER_BUSY');
    previous=latest;
   }
   // Re-read immediately before claiming; another claimant may have arrived.
   const before=lease();if(before?.owner&&before.owner!==id&&(Number(before.expires)>now()||before.owner!==previous?.owner))return block('SAVE_WRITER_BUSY');
   renew();await pause(settleMs);
   if(!isOwner(lease()))return block('SAVE_WRITER_BUSY');
   owned=true;released=false;error=null;
   heartbeat=timers.setInterval(()=>{try{if(checkOwner().ok)renew();}catch(cause){block('SAVE_STORAGE_UNAVAILABLE',cause);}},Math.max(1000,Math.floor(leaseMs/3)));
   return api;
  }catch(cause){block('SAVE_STORAGE_UNAVAILABLE',cause);return api;}
 };
 const initialize=()=>initializing??=(async()=>{
  if(!access.ok){block('SAVE_STORAGE_UNAVAILABLE',access.error);return api;}
  const stored=readStoredSave621({storage,saveKey});if(!stored.ok){block('SAVE_STORAGE_UNAVAILABLE',stored.error);return api;}
  if(!locks?.request){await initializeLease();return api;}
  return new Promise(resolve=>{
   let decided=false;const finish=()=>{if(!decided){decided=true;resolve(api);}};
   // If this API exists but rejects, do not silently switch lock domains:
   // another tab may still hold the Web Lock. Only unsupported browsers use
   // the lease fallback selected above.
   const failed=cause=>{if(decided){if(!released)block('SAVE_WRITER_LOST',cause);return;}mode='web-lock';block('SAVE_COORDINATION_FAILED',cause);finish();};
   try{
    const task=locks.request(saveKey+':writer621',{mode:'exclusive',ifAvailable:true},async lock=>{
     if(!lock){mode='web-lock';block('SAVE_WRITER_BUSY');finish();return;}
     mode='web-lock';owned=true;error=null;released=false;
     const held=new Promise(done=>{unlock=done;});finish();await held;
     if(!released)block('SAVE_WRITER_LOST');
    });Promise.resolve(task).catch(failed);
   }catch(cause){failed(cause);}
  });
 })();
 const api={
  initialize,
  get ok(){return owned&&!released&&!error;},
  get reason(){return this.ok?null:currentError().code;},
  get message(){return this.ok?'':currentError().message;},
  get mode(){return mode;},
  readState(){return this.ok?{ok:true,readonly:false,mode,strict:mode==='web-lock'}:{ok:false,...currentError(),strict:mode==='web-lock'};},
  trackRaw(raw){trackedRaw=raw;},
  writeRaw(expectedRaw,serialized){
   const allowed=checkOwner();if(!allowed.ok)return allowed;
   if(storage.getItem(saveKey)!==expectedRaw)return block('SAVE_CONFLICT');
   if(mode==='lease'){if(!isOwner(lease()))return block('SAVE_WRITER_LOST');renew();}
   storage.setItem(saveKey,serialized);trackedRaw=serialized;
   if(storage.getItem(saveKey)!==serialized)return block('SAVE_CONFLICT');
   return {ok:true};
  },
  release(reason='SAVE_SESSION_CLOSED'){
   if(!error)error=saveProtectionError621(reason,null,mode);
   released=true;releaseResources();
  },
 };
 return api;
}

let sharedCoordination621=null;
export async function initializeSaveCoordination621(options={}){
 sharedCoordination621??=createSaveCoordination621(options);
 await sharedCoordination621.initialize();return sharedCoordination621;
}
export function getSaveCoordination621(){return sharedCoordination621;}
