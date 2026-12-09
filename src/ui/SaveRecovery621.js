import {initializeSaveCoordination621,readStoredSave621} from '../services/SaveCoordination621.js';

let startupSave621=null;
let startupPromise621=null;
let startupCoordination621=null;
let protection621=null;
let protectionHandler621=null;
let protectionListener621=false;
let runtimeFailure625=null;
const notifiedHandlers621=new WeakSet();

export function saveProtectionCopy621(reason={}) {
  switch(reason.code){
    case 'SAVE_RUNTIME_ERROR625':
      return {title:reason.phase==='startup'?'ゲームを起動できませんでした':'処理を続けられませんでした',body:'エラーが発生したため、ゲームの進行と、この画面からの保存を停止しました。',help:'読み直すと、最後に保存された状態から再開します。保存前の変更は戻る場合があります。繰り返す場合は、エラー情報をお知らせください。',rescue:true};
    case 'SAVE_WRITER_BUSY':
      return {title:'別の画面で起動しています',body:'同じゲームを同時に保存しないよう、この画面での起動を待機しています。',help:'開いているゲーム画面に戻るか、その画面を閉じてから読み直してください。',rescue:false};
    case 'SAVE_CONFLICT':
      return {title:'別の画面でセーブが更新されました',body:'古いデータで上書きしないよう、この画面からの保存を停止しました。',help:'最新の保存データを読み直して再開してください。',rescue:true};
    case 'SAVE_LOAD_FAILED':
      return {title:'セーブを読み込めませんでした',body:'保存済みの元データを保護しています。初期状態でのプレイは開始していません。',help:'まず再読み込みをお試しください。改善しない場合は、元データを保存して復旧の確認に使用できます。',rescue:true};
    case 'SAVE_SESSION_SUSPENDED':
    case 'SAVE_WRITER_LOST':
      return {title:'保存データの確認が必要です',body:'この画面の保存権限が切り替わりました。古い状態で進めないよう、プレイを停止しています。',help:'ゲームを開いているほかの画面を閉じ、最新データを読み直してください。',rescue:true};
    case 'SAVE_STARTUP_FAILED':
      return {title:'ゲームを起動できませんでした',body:'起動に必要なデータを読み込めなかったため、プレイを開始していません。',help:'通信状態を確認して、再読み込みしてください。',rescue:true};
    case 'SAVE_INITIAL_WRITE_FAILED':
      return {title:'起動時の保存が完了しませんでした',body:'保存できないまま進行しないよう、プレイを開始していません。すでに保存されているデータは維持されています。',help:'ブラウザーの保存設定と空き容量を確認してから、再読み込みしてください。',rescue:true};
    default:
      return {title:'保存先を確認できません',body:'このブラウザーの保存領域を安全に利用できないため、プレイを開始できません。',help:'ブラウザーの保存設定と空き容量を確認してから、再読み込みしてください。',rescue:true};
  }
}

export function getStartupSave621(){return startupSave621;}

function pendingRuntimeFailure625(){
  return runtimeFailure625??(typeof window!=='undefined'?window.__abyssRuntimeFailure625:null);
}

function stopRuntimeWrites625(){
  // Releasing the writer is synchronous and must precede DOM work or cleanup:
  // pagehide, a disposer or an already pending action may still call save().
  startupCoordination621?.release?.('SAVE_RUNTIME_ERROR625');
}

function handleRuntimeFailure625(reason){
  if(runtimeFailure625)return;
  runtimeFailure625={...reason,code:'SAVE_RUNTIME_ERROR625',lastSavedAt:startupSave621?.lastSavedAt??null};
  if(typeof window!=='undefined')window.__abyssRuntimeFailure625=runtimeFailure625;
  stopRuntimeWrites625();
  // A pre-existing save/load protection already explains the recovery needed.
  // A secondary error must not replace that first useful diagnosis.
  if(protection621&&protection621.code!=='SAVE_RUNTIME_ERROR625'){notifyProtection621();return;}
  try{
    if(typeof document!=='undefined')document.getElementById('runtime-recovery625')?.remove();
    showSaveProtection621(runtimeFailure625);
  }finally{
    // Even a failing DOM lookup must not leave the game running after the
    // writer has been blocked. Preserve any earlier save-protection reason.
    protection621??=runtimeFailure625;
    notifyProtection621();
  }
}

function installRuntimeRecovery625(){
  if(typeof window==='undefined')return;
  window.__abyssHandleRuntimeFailure625=handleRuntimeFailure625;
  if(window.__abyssRuntimeFailure625)handleRuntimeFailure625(window.__abyssRuntimeFailure625);
}

export function setSaveProtectionHandler621(handler){
  protectionHandler621=typeof handler==='function'?handler:null;
  notifyProtection621();
}

function notifyProtection621(){
  if(!protection621||!protectionHandler621||notifiedHandlers621.has(protectionHandler621))return;
  notifiedHandlers621.add(protectionHandler621);
  try{protectionHandler621(protection621);}catch(error){console.warn('Could not stop a protected game view',error);}
}

function rescueSource621(reason){
  if(reason.code==='SAVE_LOAD_FAILED'&&startupSave621?.getOriginalSaveRaw621){
    const original=startupSave621.getOriginalSaveRaw621();
    if(original.ok&&typeof original.raw==='string')return original;
  }
  return readStoredSave621();
}

export function showSaveProtection621(reason={}){
  if(typeof document==='undefined')return;
  const normalized=reason.code==='SAVE_RUNTIME_ERROR625'&&runtimeFailure625
    ?runtimeFailure625:{...reason,code:reason.code??'SAVE_STORAGE_UNAVAILABLE'};
  const existing=document.getElementById('save-protection621');
  // Later blocked saves and pagehide must retain the original runtime error.
  if(protection621?.code==='SAVE_RUNTIME_ERROR625'&&(existing||document.getElementById('runtime-recovery625')))return;
  if(existing&&protection621?.code===normalized.code)return;
  protection621=normalized;
  existing?.remove();
  const copy=saveProtectionCopy621(normalized),overlay=document.createElement('section');
  overlay.id='save-protection621';overlay.className='save-protection621';
  overlay.setAttribute('role','alertdialog');overlay.setAttribute('aria-modal','true');
  overlay.setAttribute('aria-labelledby','save-protection-title621');overlay.setAttribute('aria-describedby','save-protection-body621');
  const card=document.createElement('div');card.className='save-protection-card621';
  const brand=document.createElement('small');brand.className='save-protection-brand621';brand.textContent='ABYSS DOMINION';
  const title=document.createElement('h1');title.id='save-protection-title621';title.textContent=copy.title;
  const body=document.createElement('p');body.id='save-protection-body621';body.textContent=copy.body;
  const help=document.createElement('p');help.textContent=copy.help;
  const savedAt=document.createElement('p');
  if(normalized.code==='SAVE_RUNTIME_ERROR625'){
    const at=Number(normalized.lastSavedAt),date=new Date(at);
    savedAt.textContent=at>0&&Number.isFinite(date.getTime())
      ?'この画面で最後に保存できた時刻：'+date.toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'})
      :'最終保存時刻は確認できません。';
  }
  const actions=document.createElement('div');actions.className='save-protection-actions621';
  const reload=document.createElement('button');reload.type='button';reload.textContent='読み直す';reload.addEventListener('click',()=>location.reload());actions.appendChild(reload);
  const status=document.createElement('p');status.className='save-protection-status621';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  if(copy.rescue){
    const rescue=document.createElement('button');rescue.type='button';rescue.textContent=normalized.code==='SAVE_LOAD_FAILED'?'元データを保存':'保存済みデータを保存';
    rescue.addEventListener('click',()=>{
      const source=rescueSource621(normalized);
      if(!source.ok||typeof source.raw!=='string'){status.textContent=source.ok?'取り出せる保存データがありません。':'保存領域からデータを読み出せませんでした。';return;}
      let url;
      try{
        url=URL.createObjectURL(new Blob([source.raw],{type:'application/json;charset=utf-8'}));
        const link=document.createElement('a');link.href=url;link.download='ABYSS_saved_data_recovery.json';link.hidden=true;document.body.appendChild(link);link.click();link.remove();
        status.textContent='保存データのダウンロードを開始しました。';
      }catch(error){status.textContent='ファイルを保存できませんでした。ブラウザーのダウンロード設定を確認してください。';}
      finally{if(url)setTimeout(()=>URL.revokeObjectURL(url),30000);}
    });actions.appendChild(rescue);
  }
  const details=document.createElement('details'),summary=document.createElement('summary'),diagnostic=document.createElement('p');
  summary.textContent='エラー情報';diagnostic.textContent=[normalized.code,normalized.name,normalized.message].filter(Boolean).join(' / ').slice(0,800);details.append(summary,diagnostic);
  card.append(brand,title,body,help);if(normalized.code==='SAVE_RUNTIME_ERROR625')card.appendChild(savedAt);
  card.append(actions,status,details);overlay.appendChild(card);
  const app=document.getElementById('app');if(app){app.setAttribute('inert','');app.setAttribute('aria-hidden','true');}
  document.body.appendChild(overlay);
  overlay.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();return;}
    if(event.key!=='Tab')return;
    const items=[...overlay.querySelectorAll('button,summary')].filter(item=>!item.disabled),firstItem=items[0],lastItem=items.at(-1);
    if(event.shiftKey&&document.activeElement===firstItem){event.preventDefault();lastItem?.focus();}
    else if(!event.shiftKey&&document.activeElement===lastItem){event.preventDefault();firstItem?.focus();}
  });
  reload.focus();
  // Stopping gameplay can synchronously report another protection reason.
  // Mount first so a re-entrant notification replaces or reuses this dialog.
  notifyProtection621();
}

function listenForProtection621(){
  if(protectionListener621||typeof window==='undefined')return;
  protectionListener621=true;
  window.addEventListener('abyss-save-protected',event=>showSaveProtection621(event.detail));
}

export function prepareSaveStartup621(){
  if(startupPromise621)return startupPromise621;
  listenForProtection621();
  startupPromise621=(async()=>{
    if(pendingRuntimeFailure625()){handleRuntimeFailure625(pendingRuntimeFailure625());return false;}
    const coordination=await initializeSaveCoordination621();
    startupCoordination621=coordination;
    // A fatal event can arrive while the asynchronous writer claim is pending.
    // Release the newly acquired writer before importing/constructing a save.
    if(pendingRuntimeFailure625()){stopRuntimeWrites625();return false;}
    if(!coordination.ok){showSaveProtection621(coordination.readState?.()??{code:coordination.reason,message:coordination.message});return false;}
    const {SaveService}=await import('../services/SaveService.js');
    if(pendingRuntimeFailure625()){stopRuntimeWrites625();return false;}
    startupSave621=new SaveService();
    if(pendingRuntimeFailure625()){stopRuntimeWrites625();return false;}
    const blocked=startupSave621.readOnlyReason621??(startupSave621.loadFailed?(startupSave621.lastLoadError??{code:'SAVE_LOAD_FAILED'}):null)
      ??(startupSave621.lastSaveError?{...startupSave621.lastSaveError,code:'SAVE_INITIAL_WRITE_FAILED'}:null);
    if(blocked){showSaveProtection621(blocked);return false;}
    return true;
  })().catch(error=>{
    if(pendingRuntimeFailure625()){stopRuntimeWrites625();return false;}
    startupCoordination621?.release?.('SAVE_STARTUP_FAILED');
    showSaveProtection621({code:'SAVE_STARTUP_FAILED',name:error?.name,message:String(error?.message??error)});return false;
  });
  return startupPromise621;
}

installRuntimeRecovery625();
