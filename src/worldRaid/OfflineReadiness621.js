import {prepareOfflineCache430,offlineCacheState621,normalizeOfflineFailure622,offlineFailureMessage622} from './WorldRaidOfflineCache430.js';

export const OFFLINE_READY_KEY621='abyss-dominion-offline-ready';
export const OFFLINE_FAILURE_KEY622='abyss-dominion-offline-last-failure';
const safeStorage621=()=>{try{return globalThis.localStorage;}catch{return null;}};
const safeRead621=(storage,key=OFFLINE_READY_KEY621)=>{try{return JSON.parse(storage?.getItem(key)??'null');}catch{return null;}};
const errorText621=(error,failure)=>/^(オフライン|画面を再読み込み)/.test(error?.message??'')?error.message:offlineFailureMessage622(failure);

// Completion belongs to this asset version, independently of the boot version.
// The service worker cache marker is authoritative; localStorage alone cannot
// declare assets ready after CacheStorage was cleared or evicted.
export function createOfflineReadiness621({version,prepare=prepareOfflineCache430,inspect=offlineCacheState621,storage=safeStorage621(),online=()=>typeof navigator==='undefined'||navigator.onLine!==false,now=()=>Date.now()}={}){
 if(typeof version!=='string'||!version)throw new TypeError('Offline asset version is required');
 let state={phase:'idle',version,completedAt:0,message:'',lastFailure:normalizeOfflineFailure622(safeRead621(storage,OFFLINE_FAILURE_KEY622))},pending=null,disposed=false,retryOnReconnect=false;
 const listeners=new Set(),previous=safeRead621(storage);
 const snapshot=()=>({...state,lastFailure:state.lastFailure?{...state.lastFailure}:null});
 const publish=(phase,extra={})=>{state={...state,phase,...extra};if(!disposed)for(const listener of listeners)listener(snapshot());return snapshot();};
 const clear=()=>{try{storage?.removeItem(OFFLINE_READY_KEY621);}catch{}};
 const rememberFailure=value=>{const failure=normalizeOfflineFailure622(value,{now:now()});if(failure){state={...state,lastFailure:failure};try{storage?.setItem(OFFLINE_FAILURE_KEY622,JSON.stringify(failure));}catch{}}return failure;};
 const complete=timestamp=>{const completedAt=Number(timestamp)||(previous?.version===version?Number(previous.completedAt):0)||now();try{storage?.setItem(OFFLINE_READY_KEY621,JSON.stringify({version,completedAt}));}catch{}try{storage?.removeItem(OFFLINE_FAILURE_KEY622);}catch{}return publish('ready',{completedAt,lastFailure:null,message:'ゲームデータの準備ができています。'});};
 function check(force=false){
  if(disposed)return Promise.resolve({...state});
  if(pending)return pending;
  pending=Promise.resolve().then(async()=>{
   publish('checking',{message:'準備状況を確認しています。'});
   try{
    const cached=await inspect();
    if(disposed)return {...state};
    if(cached?.supported===false){clear();return publish('unsupported',{message:'このブラウザーはオフライン保存に対応していません。'});}
    if(cached?.ready&&!force)return complete(cached.completedAt);
    if(cached?.lastFailure&&(!state.lastFailure||Number(cached.lastFailure.at)>=state.lastFailure.at))rememberFailure(cached.lastFailure);
    clear();
    if(!online())return publish('waiting',{message:'接続後にオフライン用データの準備を再開します。'});
    publish('preparing',{message:'オフライン用データを準備しています。'});
    const result=await prepare();
    if(disposed)return {...state};
    if(result?.reload===false)return publish('unsupported',{message:'このブラウザーはオフライン保存に対応していません。'});
    if(result?.reload!==true)throw new Error('オフライン用データの準備完了を確認できません。');
    return complete(now());
   }catch(error){
    if(disposed)return {...state};clear();
    const failure=rememberFailure(error?.offlineFailure622??{build:622,at:now(),stage:'preparation',name:error?.name??'Error',message:error?.message??'Preparation failed'});
    return publish(online()?'error':'waiting',{message:online()?errorText621(error,failure):'接続後にオフライン用データの準備を再開します。'});
   }
  }).finally(()=>{
   pending=null;
   const again=retryOnReconnect;retryOnReconnect=false;
   if(again&&!disposed&&online()&&state.phase!=='ready'&&state.phase!=='unsupported')void check();
  });
  return pending;
 }
 return {
  check:()=>check(false),
  retry:()=>check(true),
  getState:snapshot,
  subscribe(listener){listeners.add(listener);listener(snapshot());return()=>listeners.delete(listener);},
  connectionChanged(){
   if(disposed||state.phase==='unsupported')return Promise.resolve({...state});
   if(!online()){if(state.phase!=='ready')publish('waiting',{message:'接続後にオフライン用データの準備を再開します。'});return pending??Promise.resolve({...state});}
   if(state.phase==='ready')return Promise.resolve({...state});
   if(pending){retryOnReconnect=true;return pending;}
   return check(false);
  },
  dispose(){disposed=true;listeners.clear();retryOnReconnect=false;},
 };
}

let controller621=null,version621=null,toast621=null,toastTimer621=null,previousPhase621=null,dismissed621=false,prepared621=false;
const cards621=new Set(),boundButtons621=new WeakSet();
const failureStages622={registration:'準備開始', 'worker-message':'保存処理への連絡','worker-timeout':'保存処理の応答待ち','manifest-fetch':'ファイル一覧の取得','manifest-http':'ファイル一覧のHTTP応答','manifest-json':'ファイル一覧の読み取り','manifest-validate':'ファイル一覧の確認','manifest-normalize':'取得先の確認','cache-open':'保存領域を開く','marker-delete':'完了記録の更新','asset-match':'保存済みファイルの確認','asset-fetch':'ファイルの取得','asset-http':'ファイルのHTTP応答','asset-put':'ファイルの保存','marker-put':'完了記録の保存','marker-read':'完了記録の確認','marker-json':'完了記録の読み取り',preparation:'準備処理'};
function renderFailure622(card,failure){
 const details=card.querySelector('[data-offline-failure622]');if(!details)return;
 details.hidden=!failure;
 if(!failure){details.open=false;return;}
 const fields={build:`Build ${failure.build}`,at:new Date(failure.at).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',hour12:false})+'（日本時間）',stage:`${failureStages622[failure.stage]??'準備処理'}（${failure.stage}）`,path:failure.path||'—',status:failure.status===null?'—':String(failure.status),name:failure.name,message:failure.message||'詳細な説明はありません。'};
 for(const [field,value] of Object.entries(fields)){const target=details.querySelector(`[data-offline-failure-${field}622]`);if(target)target.textContent=value;}
}
function renderCards621(state){
 for(const card of cards621){
  if(!card.isConnected){cards621.delete(card);continue;}
  card.dataset.offlinePhase621=state.phase;
  const label=card.querySelector('[data-offline-readiness-label621]'),button=card.querySelector('[data-offline-readiness-retry621]');
  if(label)label.textContent=state.message||'準備状況を確認しています。';
  if(button){button.disabled=['idle','checking','preparing','unsupported'].includes(state.phase)||typeof navigator!=='undefined'&&navigator.onLine===false;button.textContent=state.phase==='checking'?'確認中…':state.phase==='preparing'?'準備中…':state.phase==='unsupported'?'利用不可':state.phase==='ready'?'再確認':'再試行';}
  renderFailure622(card,state.lastFailure);
 }
}
function ensureToast621(){
 if(typeof document==='undefined'||!document.body)return null;
 if(toast621?.isConnected)return toast621;
 const node=document.createElement('aside');node.id='offline-readiness621';node.hidden=true;
 const text=document.createElement('span');text.dataset.offlineNotice621='';text.setAttribute('role','status');text.setAttribute('aria-live','polite');text.setAttribute('aria-atomic','true');
 const actions=document.createElement('span');actions.className='offline-readiness-actions621';
 const retry=document.createElement('button');retry.type='button';retry.textContent='再試行';retry.dataset.offlineNoticeRetry621='';retry.addEventListener('click',()=>void controller621?.retry());
 const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','オフライン準備の通知を閉じる');close.addEventListener('click',()=>{dismissed621=true;node.hidden=true;});
 actions.append(retry,close);node.append(text,actions);document.body.append(node);toast621=node;return node;
}
function renderReadiness621(state){
 renderCards621(state);
 const changed=previousPhase621!==state.phase;
 if(changed){previousPhase621=state.phase;dismissed621=false;clearTimeout(toastTimer621);}
 if(state.phase==='preparing')prepared621=true;
 const visible=state.phase==='preparing'||state.phase==='error'||state.phase==='waiting'||state.phase==='ready'&&prepared621;
 const node=visible?ensureToast621():toast621;
 if(!node)return;
 node.hidden=!visible||dismissed621;
 if(!visible)return;
 node.dataset.phase=state.phase;
 // Only announce phase changes. Frame updates and navigation do not repeat it.
 if(changed)node.querySelector('[data-offline-notice621]').textContent=state.phase==='ready'?'オフライン用データの準備が完了しました。':state.message;
 const actions=node.querySelector('.offline-readiness-actions621'),retry=node.querySelector('[data-offline-notice-retry621]');
 actions.hidden=!['error','waiting'].includes(state.phase);retry.hidden=state.phase==='waiting';
 if(state.phase==='ready'&&changed){prepared621=false;toastTimer621=setTimeout(()=>{if(previousPhase621==='ready')node.hidden=true;},3500);}
}
export function bindOfflineReadiness621(root){
 if(!root?.querySelectorAll)return;
 for(const card of root.querySelectorAll('[data-offline-readiness621]')){
  cards621.add(card);const button=card.querySelector('[data-offline-readiness-retry621]');
  if(button&&!boundButtons621.has(button)){boundButtons621.add(button);button.addEventListener('click',()=>void controller621?.retry());}
 }
 if(controller621)renderCards621(controller621.getState());
}
export function startOfflineReadiness621({version}={}){
 if(controller621&&version621===version)return controller621;
 if(controller621)controller621.dispose();
 version621=version;controller621=createOfflineReadiness621({version});
 controller621.subscribe(renderReadiness621);
 if(typeof document!=='undefined')bindOfflineReadiness621(document);
 if(typeof window!=='undefined'&&!startOfflineReadiness621.listening){
  const update=()=>void controller621?.connectionChanged();window.addEventListener('online',update);window.addEventListener('offline',update);startOfflineReadiness621.listening=true;
 }
 void controller621.check();return controller621;
}
