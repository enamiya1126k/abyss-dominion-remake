import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
const codePattern=/^[A-Za-z0-9_-]{32,128}$/,tokenPattern=/^[A-Za-z0-9_-]{43}$/;
const messages={invalid:'GM用コードを確認してください。',denied:'GM用コードが一致しません。',limited:'認証回数の上限です。少し時間をおいて再試行してください。',unavailable:'GM認証サーバーに接続できません。対応サーバーを確認してください。',locked:'第2章を最後まで攻略してください。',busy:'探索・戦闘を終え、部隊を編成してからお試しください。'};
const failure=reason=>({ok:false,reason,message:messages[reason]??messages.unavailable});
function endpoint633(serverUrl){
 try{const u=new URL(serverUrl);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)return null;return u.origin;}catch{return null;}
}
// Only call with the game's built-in trusted server URL. Never use a URL
// supplied via a player setting, query string or response redirect.
export async function authorizeChapterThreeGm633({code,serverUrl,fetchImpl=globalThis.fetch,signal,timeoutMs=10000}={}){
 if(typeof code!=='string'||!codePattern.test(code))return failure('invalid');
 const origin=endpoint633(serverUrl);if(!origin||typeof fetchImpl!=='function')return failure('unavailable');
 const controller=new AbortController(),abort=()=>controller.abort();
 if(signal?.aborted)return failure('unavailable');
 signal?.addEventListener('abort',abort,{once:true});
 const timer=setTimeout(abort,timeoutMs);
 try{
  const send=async(path,body)=>{
   const response=await fetchImpl(origin+path,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal,headers:{'content-type':'application/json','ngrok-skip-browser-warning':'true'},body:JSON.stringify(body)});
   if(response.status===401)return failure('denied');
   if(response.status===429)return failure('limited');
   if(response.status===503)return {...failure('unavailable'),message:'GM認証が有効になっていません。運営PCで06_START_GM_ONLINEを起動してください。'};
   if(response.status===403)return {...failure('unavailable'),message:'このゲームURLはGM認証サーバーで許可されていません。運営用のURLを確認してください。'};
   if(response.status!==200)return failure('unavailable');
   const value=await response.json();
   return value?.ok===true?value:failure('unavailable');
  };
  const grant=await send('/chapter-three/gm-auth',{code});
  if(!grant.ok)return grant;
  if(typeof grant.token!=='string'||!tokenPattern.test(grant.token))return failure('unavailable');
  if(controller.signal.aborted)return failure('unavailable');
  const preview=await send('/chapter-three/gm-preview',{token:grant.token});
  if(!preview.ok)return preview;
  if(preview.scope!=='chapter-three-isolation-smoke'||preview.scenario!=='mirror-battle')return failure('unavailable');
  return {ok:true,scenario:preview.scenario};
 }catch{return failure('unavailable');}
 finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
// Local lock for the isolated developer trial; does not grant any server privilege.
const GM_PREVIEW_DIGEST655='5f867ceafc8e5e30d89bd66eba0a6efa8dac54673b8c2dfe48a06accc9dbce90';
export function createLocalChapterThreeVerifier655(expectedDigest=GM_PREVIEW_DIGEST655){
 return async ({code,signal}={})=>{
  if(signal?.aborted)return failure('unavailable');
  if(typeof code!=='string'||!codePattern.test(code))return failure('invalid');
  try{
   if(!globalThis.crypto?.subtle)return {...failure('unavailable'),message:'HTTPSのゲーム画面でお試しください。'};
   const bytes=await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(code));
   if(signal?.aborted)return failure('unavailable');
   const digest=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
   return digest===expectedDigest?{ok:true,scenario:'mirror-battle'}:failure('denied');
  }catch{return {...failure('unavailable'),message:'GMコードの照合に失敗しました。ゲームを再読み込みしてください。'};}
 };
}
export const authorizeLocalChapterThreeGm655=createLocalChapterThreeVerifier655();
const bounded=(n,min,max)=>Math.max(min,Math.min(max,Number.isFinite(Number(n))?Math.floor(Number(n)):min));
// Isolated verification fight only: use existing slime art and battle engine.
// The player's live state is read, never modified, and never sent to the server.
export function prepareChapterThreePreview633(source,{statsFor,mpFor}={}){
 if(!chapterThreeUnlocked632(source))return failure('locked');
 if(source.player?.inRun||source.activeBattle||typeof statsFor!=='function'||typeof mpFor!=='function')return failure('busy');
 const members=(source.party??[]).slice(0,4).map(id=>(source.monsters??[]).find(m=>m.id===id)).filter(Boolean);
 if(!members.length)return failure('busy');
 const state=structuredClone(source);
 state.activeBattle=null;state.expeditionSnapshot=null;state.player.inRun=false;state.settings??={};state.settings.autoBattle=false;state.settings.exploreAutoMode='off';
 const opponent={displayName:'第3章・隔離検証部隊',party:members.map((member,i)=>{
  const stats=statsFor(member),num=(key,min=0,max=1e12)=>bounded(stats?.[key],min,max);
  const duel={version:1,stats:{hp:num('hp',1),atk:bounded(num('atk',1)*.55,1,1e12),matk:bounded(num('matk',1)*.55,1,1e12),def:num('def'),mdef:num('mdef'),spd:num('spd',1),crit:0,evasion:0,accuracy:100},maxMp:bounded(mpFor(member),1,1e12),plus:0,rank:1,affection:0,skills:[],circleId:'none',circleLevel:0,goldRate:1,affixes:{},signature:null,abyss:{},element:'neutral'};
  return {speciesId:'slime',name:'検証用スライム '+(i+1),level:bounded(member.level,1,99999),rarity:'N',duel};
 })};
 return {ok:true,state,opponent};
}
// Bind only while the eligible Chapter III tab is displayed. A late network
// response must not launch a battle after navigation, reset or modal closure.
export function bindChapterThreeGm633(modal,{getState,canLaunch,serverUrl,launch,authorize=authorizeChapterThreeGm633,launchCity=async()=>({ok:false,message:'都市探索を準備できませんでした。'})}){
 const form=modal.querySelector('[data-ch3-gm-form]');if(!form)return;
 const input=form.querySelector('[data-ch3-gm-code]'),button=form.querySelector('[data-ch3-gm-submit]'),status=form.querySelector('[data-ch3-gm-status]');
 if(!input||!button||!status)return;
 const cityButton=form.querySelector('[data-ch3-city-submit]');
 let busy=false;
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(busy)return;
  // The city is the primary action (including keyboard implicit submit).
  const cityRequested=Boolean(cityButton&&event.submitter!==button);
  const initialState=getState();
  const eligible=()=>modal.isConnected&&form.isConnected&&getState()===initialState&&chapterThreeUnlocked632(initialState)&&canLaunch();
  if(!eligible()){input.value='';status.textContent=messages.busy;return;}
  const code=input.value.trim();input.value='';busy=true;button.disabled=true;if(cityButton)cityButton.disabled=true;status.textContent='GM認証中…';
  const controller=new AbortController();
  let observer=null;
  if(typeof MutationObserver==='function'){
   observer=new MutationObserver(()=>{if(!modal.isConnected||!form.isConnected)controller.abort();});
   observer.observe(document.documentElement,{childList:true,subtree:true});
  }
  try{
   const result=await authorize({code,serverUrl,signal:controller.signal});
   if(!modal.isConnected||!form.isConnected)return;
   if(!result.ok){status.textContent=result.message??messages.unavailable;return;}
   if(!eligible()){status.textContent=messages.busy;return;}
   const opened=cityRequested?await launchCity(eligible):await launch(result.scenario);
   if(form.isConnected)status.textContent=opened?.ok?(cityRequested?'GM都市探索を開始しました。':'GM模擬探索を開始しました。'):opened?.message??messages.busy;
  }catch{if(form.isConnected)status.textContent='GM試遊を開始できませんでした。再読み込みしてお試しください。';}
  finally{observer?.disconnect();busy=false;if(form.isConnected){button.disabled=false;if(cityButton)cityButton.disabled=false;}}
 });
}
