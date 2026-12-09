import {onlineAvatarVisual,onlineMagicCircleArt} from '../ui/screens/OnlinePartyScreen.js';
import {monsterVisual} from '../ui/MonsterVisual.js';
import {raidSpriteBase} from '../core/RaidPresentation.js';
let pendingPreparation621=null;
const supported621=()=>typeof navigator!=='undefined'&&Boolean(navigator.serviceWorker)&&typeof MessageChannel!=='undefined';
function timeout621(promise,ms,message,onTimeout){
 return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{onTimeout?.();reject(new Error(message));},ms);Promise.resolve(promise).then(value=>{clearTimeout(timer);resolve(value);},error=>{clearTimeout(timer);reject(error);});});
}
async function registration621(){
 const registration=await timeout621(navigator.serviceWorker.ready,8000,'オフライン保存の準備ができません。画面を再読み込みしてください。');
 if(!registration.active?.scriptURL?.endsWith('/world-raid-offline621-sw.js'))throw new Error('画面を再読み込みしてからオフラインデータを準備してください。');
 return registration;
}
function message621(registration,data,ms){
 return new Promise((resolve,reject)=>{
  const channel=new MessageChannel(),finish=(error,value)=>{clearTimeout(timer);channel.port1.onmessage=null;channel.port1.close();error?reject(error):resolve(value);};
  const timer=setTimeout(()=>finish(new Error('オフライン用データの保存がタイムアウトしました。再試行してください。')),ms);
  channel.port1.onmessage=event=>finish(null,event.data);
  try{registration.active.postMessage(data,[channel.port2]);}catch(error){finish(error);}
 });
}
export async function offlineCacheState621(){
 if(!supported621())return {supported:false,ready:false};
 const registration=await registration621(),result=await message621(registration,{type:'worldRaidCacheStatus621'},8000);
 return {supported:true,ready:result?.ready===true,completedAt:Number(result?.completedAt)||0};
}
async function prepare621(){
 if(!supported621())return {reload:false};
 const registration=await registration621(),abort=typeof AbortController!=='undefined'?new AbortController():null;
 const urls=await timeout621((async()=>{const response=await fetch('./world-raid-offline621-assets.json',{cache:'no-store',...(abort?{signal:abort.signal}:{})});if(!response.ok)throw new Error('オフライン用データを取得できません。');const urls=await response.json();if(!Array.isArray(urls)||!urls.length||urls.some(url=>typeof url!=='string'))throw new Error('オフライン用データの一覧を確認できません。');return urls;})(),15000,'オフライン用データを取得できません。接続を確認して再試行してください。',()=>abort?.abort());
 const result=await message621(registration,{type:'prepareWorldRaid430',urls},120000);
 if(!result?.ok)throw new Error('オフライン用データを保存できません。接続・空き容量を確認してください。');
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
