import {onlineAvatarVisual,onlineMagicCircleArt} from '../ui/screens/OnlinePartyScreen.js';
import {monsterVisual} from '../ui/MonsterVisual.js';
import {raidSpriteBase} from '../core/RaidPresentation.js';
let pendingPreparation621=null;
const supported621=()=>typeof navigator!=='undefined'&&Boolean(navigator.serviceWorker)&&typeof MessageChannel!=='undefined';
const OFFLINE_BUILD622=634;
const FAILURE_STAGES622=new Set(['registration','worker-message','worker-timeout','manifest-fetch','manifest-http','manifest-json','manifest-validate','manifest-normalize','cache-open','marker-delete','asset-match','asset-fetch','asset-http','asset-put','marker-put','marker-read','marker-json','preparation']);
function diagnosticPath622(value,baseUrl){
 if(typeof value!=='string'||!value.trim()||typeof URL==='undefined')return '';
 try{const base=new URL('./',baseUrl??globalThis.document?.baseURI??globalThis.location?.href??'https://offline.invalid/'),url=new URL(value,base);return url.origin===base.origin&&url.pathname.startsWith(base.pathname)?'./'+url.pathname.slice(base.pathname.length):'';}catch{return '';}
}
function diagnosticText622(value,baseUrl){
 if(typeof value!=='string')return '';
 return value.replace(/\b(?:set-cookie|cookie)\s*:\s*[^\r\n]*/gi,'[Cookie情報省略]').replace(/[\u0000-\u001f\u007f]/g,' ')
  .replace(/(?:https?:)?\/\/[^\s"'<>]+/gi,url=>diagnosticPath622(url,baseUrl)||'[URL省略]')
  .replace(/\S*[?#]\S*/g,token=>diagnosticPath622(token,baseUrl)||'[パラメーター省略]')
  .replace(/\b(?:bearer|basic)\s+\S+/gi,'[認証情報省略]')
  .replace(/(?:["']\s*)?\b(?:token|access_token|id_token|refresh_token|password|authorization|cookie|set-cookie|secret)\b(?:\s*["'])?\s*[:=]\s*(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\s;,}]+)/gi,'[認証情報省略]')
  .slice(0,320);
}
export function normalizeOfflineFailure622(value,{baseUrl,now=Date.now()}={}){
 if(!value||typeof value!=='object'||Array.isArray(value)||typeof value.stage!=='string')return null;
 const status=value.status===null||value.status===undefined?null:Number(value.status),at=Number(value.at),build=Number(value.build);
 return {build:Number.isInteger(build)&&build>0&&build<100000?build:OFFLINE_BUILD622,at:Number.isFinite(at)&&at>0?Math.floor(at):now,stage:FAILURE_STAGES622.has(value.stage)?value.stage:'preparation',path:diagnosticPath622(value.path,baseUrl),status:Number.isInteger(status)&&status>=0&&status<=599?status:null,name:typeof value.name==='string'&&/^[A-Za-z][A-Za-z0-9_.-]{0,79}$/.test(value.name)?value.name:'Error',message:diagnosticText622(value.message,baseUrl)};
}
export function offlineFailureMessage622(failure){
 if(!failure)return 'オフライン用データを保存できません。設定の「失敗の詳細」を確認してください。';
 if(['QuotaExceededError','NS_ERROR_DOM_QUOTA_REACHED'].includes(failure.name))return 'オフライン用データの保存容量が不足しています。設定の「失敗の詳細」を確認してください。';
 if(failure.status!==null&&failure.status!==undefined&&failure.status!==200)return failure.status>0?`オフライン用データを取得できません（HTTP ${failure.status}）。設定の「失敗の詳細」を確認してください。`:'オフライン用データの取得応答を確認できません。設定の「失敗の詳細」を確認してください。';
 if(failure.stage==='registration')return '画面を再読み込みしてからオフラインデータを準備してください。';
 if(failure.stage==='worker-timeout')return 'オフライン用データの保存がタイムアウトしました。再試行してください。';
 if(failure.stage.startsWith('manifest-'))return 'オフライン用データの一覧を取得できません。設定の「失敗の詳細」を確認してください。';
 if(failure.stage==='asset-fetch')return 'オフライン用データの取得中に失敗しました。設定の「失敗の詳細」を確認してください。';
 return 'オフライン用データを保存できません。設定の「失敗の詳細」を確認してください。';
}
function failure622(stage,cause,{path='',status=null,message}={}){
 const failure=normalizeOfflineFailure622({build:OFFLINE_BUILD622,at:Date.now(),stage,path,status,name:cause?.name??'Error',message:typeof cause?.message==='string'?cause.message:String(cause??'')});
 const error=new Error(message??offlineFailureMessage622(failure));error.name='OfflinePreparationError';error.offlineFailure622=failure;return error;
}
function timeout621(promise,ms,error,onTimeout){
 return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{onTimeout?.();if(error?.offlineFailure622)error.offlineFailure622.at=Date.now();reject(error);},ms);Promise.resolve(promise).then(value=>{clearTimeout(timer);resolve(value);},cause=>{clearTimeout(timer);reject(cause);});});
}
async function registration621(){
 try{
  const registration=await timeout621(navigator.serviceWorker.ready,8000,failure622('registration',{name:'TimeoutError',message:'Service worker readiness timed out'},{message:'オフライン保存の準備ができません。画面を再読み込みしてください。'}));
  if(!registration.active?.scriptURL?.endsWith('/world-raid-offline634-sw.js'))throw failure622('registration',{name:'WorkerVersionError',message:'Active offline worker does not match Build 634'},{path:registration.active?.scriptURL});
  return registration;
 }catch(error){throw error?.offlineFailure622?error:failure622('registration',error);}
}
function message621(registration,data,ms){
 return new Promise((resolve,reject)=>{
  const channel=new MessageChannel(),finish=(error,value)=>{clearTimeout(timer);channel.port1.onmessage=null;channel.port1.close();error?reject(error):resolve(value);};
  const timer=setTimeout(()=>finish(failure622('worker-timeout',{name:'TimeoutError',message:`No worker reply within ${ms} ms`},{path:registration.active?.scriptURL})),ms);
  channel.port1.onmessage=event=>finish(null,event.data);
  try{registration.active.postMessage(data,[channel.port2]);}catch(error){finish(failure622('worker-message',error,{path:registration.active?.scriptURL}));}
 });
}
function workerFailure622(result){
 const failure=normalizeOfflineFailure622(result?.error)??normalizeOfflineFailure622({stage:'preparation',name:'WorkerPreparationError',message:'Worker did not confirm offline preparation'});
 const error=new Error(offlineFailureMessage622(failure));error.name='OfflinePreparationError';error.offlineFailure622=failure;return error;
}
export async function offlineCacheState621(){
 if(!supported621())return {supported:false,ready:false};
 const registration=await registration621(),result=await message621(registration,{type:'worldRaidCacheStatus621'},8000);
 if(result?.error)throw workerFailure622(result);
 return {supported:true,ready:result?.ready===true,completedAt:Number(result?.completedAt)||0,lastFailure:normalizeOfflineFailure622(result?.lastFailure)};
}
async function prepare621(){
 if(!supported621())return {reload:false};
 const registration=await registration621(),abort=typeof AbortController!=='undefined'?new AbortController():null;
 const manifest='./world-raid-offline634-assets.json';
 const urls=await timeout621((async()=>{
  let stage='manifest-fetch',status=null;
  try{
   const response=await fetch(manifest,{cache:'no-store',...(abort?{signal:abort.signal}:{})});status=response.status??null;
   if(!response.ok)throw failure622('manifest-http',{name:'HTTPError',message:`HTTP ${status??'unknown'}`},{path:manifest,status});
   stage='manifest-json';const urls=await response.json();
   if(!Array.isArray(urls)||!urls.length||urls.some(url=>typeof url!=='string'))throw failure622('manifest-validate',{name:'ManifestFormatError',message:'Expected a non-empty list of asset URLs'},{path:manifest,status});
   return urls;
  }catch(error){throw error?.offlineFailure622?error:failure622(stage,error,{path:manifest,status});}
 })(),15000,failure622('manifest-fetch',{name:'TimeoutError',message:'Asset manifest request timed out after 15000 ms'},{path:manifest,message:'オフライン用データを取得できません。接続を確認して再試行してください。'}),()=>abort?.abort());
 const result=await message621(registration,{type:'prepareWorldRaid430',urls},120000);
 if(!result?.ok)throw workerFailure622(result);
 return {reload:true};
}
export function prepareOfflineCache430(){
 // Automatic refresh and ticket preparation share one request. A failed attempt
 // releases this slot so reconnecting or pressing retry can resume cached work.
 if(!pendingPreparation621)pendingPreparation621=prepare621().finally(()=>{pendingPreparation621=null;});
 return pendingPreparation621;
}
export function warmTicketImages430(ticket){
 if(typeof window==='undefined')return;
 const urls=new Set(),walk=value=>{if(typeof value==='string'&&value.startsWith('./assets/')){if(/\.(png|webp|gif|jpe?g|svg)$/.test(value))urls.add(value);else for(const frame of ['idle1','idle2','idle3','attack','damage','down']){urls.add(value+'/'+frame+'.png');urls.add(value+'-'+frame+'.png');}}else if(value&&typeof value==='object')for(const v of Object.values(value))walk(v);};walk(ticket.initialRoom);
 let html='';const raid=ticket.initialRoom?.raid;
 if(raid){for(const player of Object.values(raid.players)){
  for(const frame of ['idle1','idle2','idle3','attack','damage','down'])html+=onlineAvatarVisual(player,{frame});html+=onlineMagicCircleArt(player,{className:'battle-magic-circle'});
 }for(const enemy of [raid.boss,...raid.minions])for(const frame of ['idle1','idle2','idle3','attack','damage','down'])html+=monsterVisual({...enemy,customVisualBase:raidSpriteBase(enemy.id)??enemy.visualBase,customVisualAsset:enemy.heroAsset},'魔',{frame});}
 for(const match of html.matchAll(/(?:src=["']|url\(['"]?)([^"')]+)["')]/g)){const url=match[1].replaceAll('&amp;','&');if(url.startsWith('./assets/'))urls.add(url);}
 for(const url of urls){const img=new Image();img.src=url;}
}
