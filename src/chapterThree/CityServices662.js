import {normalChapterThreeDraft706} from './ChapterThreeSaveCodec706.js';
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
import {allLearnedSkills,skillProgressFor,skillMasteryNeedForLevel,SKILL_MASTERY_MAX_LEVEL} from '../battle/SkillSystem.js?v=3.1.89-build409';

import {cityFixtureRewardAmount677} from './CityFixtures677.js?v=3.1.348-build677';

// GM-only receipts. Never persist or grant the original player's balance.
export function cityApplyFixtureReward677(s,r,b,id){
 if(!normalChapterThreeDraft706(s,r,b)&&(!b?.preview634||!b?.city649||!chapterThreeUnlocked632(b.state)||!chapterThreeUnlocked632(s)||s===b.state||!s?.player||s.player===b.state.player||!r?.world))return {ok:false};
 const gold=cityFixtureRewardAmount677(r,id),before=s.player.gold;
 if(!Number.isSafeInteger(gold)||gold<=0||!Number.isSafeInteger(before)||before<0||before>Number.MAX_SAFE_INTEGER-gold)return {ok:false};
 s.player.gold=before+gold;r.fixture677.rewards[id].claimed=true;
 return {ok:true,gold,after:s.player.gold};
}

// Provisional, isolated GM city services. No persistence or network access.
export const CITY_EXCHANGE_RATES662=Object.freeze({buy:1000000,sell:500000,sellCapture:125000,sellKey:1000000,limit:100});
const exchangeInventory679=Object.freeze({sellCapture:{id:'captureCrystals',name:'捕獲結晶'},sellKey:{id:'abyssKeys',name:'深淵の鍵'}});
const valid=n=>Number.isSafeInteger(n)&&n>=0;
const no=(reason,message)=>({ok:false,reason,message});
const fmt=n=>n.toLocaleString('ja-JP');
const balances=s=>({gold:s.player.gold,crystals:s.player.crystals});
export function cityServiceAllowed662(s,r,b,service){
 if(normalChapterThreeDraft706(s,r,b))return ['exchange','nursery','east_market'].includes(service)&&r?.interiorId===service&&r.world?.interiorId===service;
 return !!((['exchange','nursery','east_market'].includes(service))&&b?.preview634===true&&b?.city649===true&&chapterThreeUnlocked632(b.state)&&chapterThreeUnlocked632(s)&&s!==b.state&&s?.player&&s.player!==b.state.player&&s?.inventory&&s.inventory!==b.state.inventory&&Array.isArray(s.monsters)&&s.monsters!==b.state.monsters&&r?.interiorId===service&&r.world?.interiorId===service);
}
export function cityExchangeQuote662(s,r,b,{direction,quantity}={}){
 if(!cityServiceAllowed662(s,r,b,'exchange'))return no('locked','この両替所はGM都市試遊専用です。');
 if(!['buy','sell','sellCapture','sellKey'].includes(direction)||!valid(quantity)||quantity<1||quantity>CITY_EXCHANGE_RATES662.limit)return no('quantity','1～100個の整数を指定してください。');
 const used=r.exchangeUsed662??0,remaining=CITY_EXCHANGE_RATES662.limit-used;
 if(!valid(used)||used>CITY_EXCHANGE_RATES662.limit||quantity>remaining)return no('limit','今回の試遊の両替上限は合計100個です。');
 const item=exchangeInventory679[direction],key=item?.id??'crystals';
 const funds=item?{gold:s.player.gold,[key]:s.inventory[key]??0}:balances(s);if(!Object.values(funds).every(valid))return no('balance','所持資産を確認できません。');
 const gold=quantity*CITY_EXCHANGE_RATES662[direction],delta=direction==='buy'?{gold:-gold,[key]:quantity}:{gold,[key]:-quantity};
 const after={gold:funds.gold+delta.gold,[key]:funds[key]+delta[key]};
 if(Object.values(after).some(n=>n>Number.MAX_SAFE_INTEGER))return no('overflow','所持上限を超えるため両替できません。');
 const affordable=Object.values(after).every(valid),signature=JSON.stringify([direction,quantity,funds,used]);
 return {ok:true,direction,quantity,gold,delta,balance:funds,after,remaining,affordable,signature,item:item?.id,itemName:item?.name??'魔晶石'};
}
export function cityExchangeApply662(s,r,b,request,signature){
 const q=cityExchangeQuote662(s,r,b,request);if(!q.ok)return q;
 if(typeof signature!=='string'||signature!==q.signature)return no('stale','内容が変わりました。再確認してください。');
 if(!q.affordable)return no('funds','資産が不足しています。');
 s.player.gold=q.after.gold;if(q.item)s.inventory[q.item]=q.after[q.item];else s.player.crystals=q.after.crystals;r.exchangeUsed662=(r.exchangeUsed662??0)+q.quantity;
 return {ok:true,message:'両替が完了しました。',after:{...q.after}};
}
// Temporary GM stock and prices. Only copied inventory can receive supplies.
export const CITY_SUPPLIES664=Object.freeze({
 potions:Object.freeze({name:'薬草',price:50000,limit:30}),
 captureCrystals:Object.freeze({name:'捕獲結晶',price:250000,limit:20}),
 abyssKeys:Object.freeze({name:'深淵の鍵',price:2000000,limit:10})
});
export function citySupplyQuote664(s,r,b,{item,quantity}={}){
 if(!cityServiceAllowed662(s,r,b,'east_market'))return no('locked','この雑貨屋はGM都市試遊専用です。');
 if(typeof item!=='string'||!Object.hasOwn(CITY_SUPPLIES664,item))return no('item','商品を選択してください。');
 const p=CITY_SUPPLIES664[item];
 if(!valid(quantity)||quantity<1||quantity>p.limit)return no('quantity','1～'+p.limit+'個の整数を指定してください。');
 const used=r.supplyUsed664?.[item]??0;
 if(!valid(used)||used>p.limit||quantity>p.limit-used)return no('limit','今回の試遊の在庫が不足しています。');
 const gold=s.player.gold,count=s.inventory[item]??0,cost=p.price*quantity;
 if(!valid(gold)||!valid(count))return no('balance','所持資産を確認できません。');
 if(count>Number.MAX_SAFE_INTEGER-quantity)return no('overflow','所持上限を超えるため購入できません。');
 return {ok:true,item,name:p.name,quantity,cost,gold,count,remaining:p.limit-used,affordable:gold>=cost,after:{gold:gold-cost,count:count+quantity},signature:JSON.stringify([item,quantity,gold,count,used])};
}
export function citySupplyApply664(s,r,b,request,signature){
 const q=citySupplyQuote664(s,r,b,request);if(!q.ok)return q;
 if(typeof signature!=='string'||signature!==q.signature)return no('stale','購入内容が変わりました。再確認してください。');
 if(!q.affordable)return no('funds','GOLDが不足しています。');
 s.player.gold=q.after.gold;s.inventory[q.item]=q.after.count;
 r.supplyUsed664={...r.supplyUsed664,[q.item]:(r.supplyUsed664?.[q.item]??0)+q.quantity};
 return {ok:true,message:q.name+' を '+q.quantity+' 個購入しました。',after:{...q.after}};
}
function owned(s,b,id){
 const a=s.monsters.filter(m=>m?.id===id),m=a.length===1?a[0]:null;
 return m&&typeof id==='string'&&!b.state.monsters?.some(x=>x===m||(m.skillProgress&&x?.skillProgress===m.skillProgress))?m:null;
}
function nativeSkills(m){
 return allLearnedSkills({...m,_equipmentSkills:[]}).filter(skill=>skill?.id&&skill.equipmentGranted!==true&&skill.unlock?.type!=='equipment');
}
export function cityTrainingOptions662(s,r,b,id){
 if(!cityServiceAllowed662(s,r,b,'nursery'))return [];
 const m=owned(s,b,id);return m?nativeSkills(m).map(k=>({id:k.id,name:k.name??k.id})): [];
}
export function cityTrainingQuote662(s,r,b,{monsterId,skillId}={}){
 if(!cityServiceAllowed662(s,r,b,'nursery'))return no('locked','この育て屋はGM都市試遊専用です。');
 const m=owned(s,b,monsterId);if(!m)return no('monster','仲間を選んでください。');
 const skill=cityTrainingOptions662(s,r,b,monsterId).find(k=>k.id===skillId);if(!skill)return no('skill','習得済みの固有スキルを選んでください。');
 const original=m.skillProgress?.[skillId],before={...skillProgressFor({skillProgress:{[skillId]:{...original}}},skillId)};
 if(!Number.isSafeInteger(before.level)||before.level<1||before.level>SKILL_MASTERY_MAX_LEVEL||!Number.isFinite(before.exp)||before.exp<0||!valid(before.uses))return no('progress','熟練データを確認できません。');
 if(before.level>=SKILL_MASTERY_MAX_LEVEL)return no('max','熟練Lv.10に達しています。');
 let remaining=-before.exp;for(let i=before.level;i<SKILL_MASTERY_MAX_LEVEL;i++)remaining+=skillMasteryNeedForLevel(i);
 const amount=Math.min(100,Math.round(remaining*100)/100);
 if(!Number.isFinite(amount)||amount<=0)return no('max','これ以上訓練できません。');
 const after={...before,exp:Math.round((before.exp+amount)*100)/100};
 while(after.level<SKILL_MASTERY_MAX_LEVEL&&after.exp>=skillMasteryNeedForLevel(after.level)){after.exp=Math.round((after.exp-skillMasteryNeedForLevel(after.level))*100)/100;after.level++;}
 if(after.level===SKILL_MASTERY_MAX_LEVEL)after.exp=0;
 after.need=skillMasteryNeedForLevel(after.level);
 const cost={gold:Math.ceil(amount*10000),crystals:Math.ceil(amount/20)},funds=balances(s);
 if(!Object.values(funds).every(valid))return no('balance','所持資産を確認できません。');
 const affordable=funds.gold>=cost.gold&&funds.crystals>=cost.crystals,signature=JSON.stringify([monsterId,skillId,m.speciesId,m.level,before,amount,cost,funds]);
 return {ok:true,monsterId,skillId,name:skill.name,before,after,amount,cost,balance:funds,affordable,signature};
}
export function cityTrainingApply662(s,r,b,request,signature){
 const q=cityTrainingQuote662(s,r,b,request);if(!q.ok)return q;
 if(typeof signature!=='string'||signature!==q.signature)return no('stale','内容が変わりました。再確認してください。');
 if(!q.affordable)return no('funds','訓練に必要な資産が不足しています。');
 const m=owned(s,b,q.monsterId);
 m.skillProgress={...m.skillProgress,[q.skillId]:{...q.after}};
 s.player.gold-=q.cost.gold;s.player.crystals-=q.cost.crystals;
 return {ok:true,message:q.name+' の熟練EXP ＋'+fmt(q.amount),after:{...q.after}};
}
const progressText=p=>'熟練Lv.'+p.level+(p.need?'　EXP '+fmt(p.exp)+' / '+fmt(p.need):'　MASTER');
export function openCityService662(g,{state,run,boot,service,monsterName=m=>m.nickname||m.speciesId,onClose=()=>{},normal=null}={}){
 const readNormal=work=>normal?normal.inspect(work):work(state,run,boot);
 const writeNormal=work=>normal?normal.act(work):work(state,run,boot);
 const stage=g?.canvas?.closest('.explore-stage'),screen=stage?.closest('.city-layout657');
 if(!g?.city649||!g.running||!stage||!screen||g.cityDialogue657||g.cityWorkshop661||g.cityService662||readNormal((s,r,b)=>cityServiceAllowed662(s,r,b,service))!==true)return false;
 const doc=stage.ownerDocument,focus=doc.activeElement,paused=g.paused,exchange=service==='exchange',purchase=service==='east_market',numeric=exchange||purchase;
 const el=(tag,txt,css)=>{const n=doc.createElement(tag);if(txt!==undefined)n.textContent=txt;if(css)n.style.cssText=css;return n;};
 const panel=el('section',undefined,'padding:14px!important;max-height:calc(100% - 12px);overflow:auto;overscroll-behavior:contain;touch-action:pan-y;line-height:1.45;');
 panel.className='city-dialogue657 city-service662';panel.dataset.cityService662=service;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
 const title=purchase?'雑貨屋・旅の道具':exchange?'両替所・通貨交換':'育て屋・技能訓練';panel.setAttribute('aria-label',title);
 const h=el('h2',title,'margin:0 45px 6px 0;font:700 18px serif;color:#f6d8a0;'),exit=el('button','×');exit.type='button';exit.className='city-dialogue657-close';exit.setAttribute('aria-label','施設を閉じる');
 const info=el('p',purchase?'旅に必要な道具を購入できます。商品ごとに今回の試遊の在庫数が決まっています。':exchange?'魔晶石：購入 1,000,000 G／売却 500,000 G。捕獲結晶：売却 125,000 G。深淵の鍵：売却 1,000,000 G。全通貨合計100個まで。':'習得済みの固有スキルを訓練します。最大100熟練EXPずつ、熟練Lv.10まで。','font-size:12px;color:#dfd0b5;margin:4px 0;');
 const notice=el('p',normal?'通常セーブに保存します（開発版・仮料金）。':'GM試遊専用・仮料金。本編には保存されません。','font-size:11px;color:#c9ae80;margin:4px 0 10px;');
 const primary=el('select'),secondary=el(numeric?'input':'select');primary.dataset.cityServicePrimary662='';secondary.dataset.cityServiceSecondary662='';
 if(numeric){secondary.type='number';secondary.min='1';secondary.max=purchase?'30':'100';secondary.step='1';secondary.inputMode='numeric';secondary.value='1';}
 const l1=el('label',purchase?'購入する商品':exchange?'両替の方向':'訓練する仲間'),l2=el('label',purchase?'購入個数':exchange?'交換する個数':'訓練するスキル');
 for(const [label,input] of [[l1,primary],[l2,secondary]]){label.style.cssText='display:block;font-size:12px;color:#e8cf9e;margin-top:8px;';input.style.cssText='display:block;width:100%;min-height:42px;padding:6px;background:#29241e;color:#fff0d6;border:1px solid #9e8457;border-radius:3px;font-size:16px;';label.append(input);}
 const summary=el('div',undefined,'white-space:pre-line;font-size:13px;margin:10px 0;padding:8px;border:1px solid #80694466;'),status=el('p',undefined,'font-size:12px;min-height:1.4em;color:#e3c58e;');summary.dataset.cityServiceSummary662='';status.dataset.cityServiceStatus662='';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const button=(text,show=true)=>{const n=el('button',text,'display:'+(show?'block':'none')+';width:100%;min-height:44px;margin:5px 0;font-size:15px;');n.type='button';n.hidden=!show;return n;};
 const confirm=button('内容を確認'),pay=button('確定して支払う',false),cancel=button('確認を取り消す',false);confirm.dataset.cityServiceConfirm662='';pay.dataset.cityServicePay662='';
 panel.append(h,exit,info,notice,l1,l2,summary,status,confirm,pay,cancel);
 const inert=[...Array.from(screen.children).filter(n=>n!==stage),...Array.from(stage.children)].map(n=>[n,n.inert]);
 const option=(select,value,label)=>{const n=el('option',label);n.value=value;select.append(n);};
 if(purchase){for(const [id,p] of Object.entries(CITY_SUPPLIES664))option(primary,id,p.name+' ／ '+fmt(p.price)+' G');}
 else if(exchange){option(primary,'buy','GOLD → 魔晶石');option(primary,'sell','魔晶石 → GOLD');option(primary,'sellCapture','捕獲結晶 → GOLD');option(primary,'sellKey','深淵の鍵 → GOLD');}
 else {option(primary,'','仲間を選択');for(const m of state.monsters)if(typeof m?.id==='string')option(primary,m.id,String(monsterName(m))+' Lv.'+String(m.level??1));if(primary.options.length>1)primary.value=primary.options[1].value;}
 let pending=null,changed=false,closed=false;
 const read=()=>purchase?{item:primary.value,quantity:secondary.value===''?NaN:Number(secondary.value)}:exchange?{direction:primary.value,quantity:secondary.value===''?NaN:Number(secondary.value)}:{monsterId:primary.value,skillId:secondary.value};
 const quote=()=>readNormal((s,r,b)=>purchase?citySupplyQuote664(s,r,b,read()):exchange?cityExchangeQuote662(s,r,b,read()):cityTrainingQuote662(s,r,b,read()));
 const apply=signature=>writeNormal((s,r,b)=>purchase?citySupplyApply664(s,r,b,read(),signature):exchange?cityExchangeApply662(s,r,b,read(),signature):cityTrainingApply662(s,r,b,read(),signature));
 const show=(n,v)=>{n.hidden=!v;n.style.display=v?'block':'none';};
 function reset(){pending=null;primary.disabled=primary.options.length<=1;secondary.disabled=!numeric&&secondary.options.length<=1;confirm.textContent='内容を確認';show(pay,false);show(cancel,false);}
 function render(){
  const q=quote(),funds=balances(state);confirm.disabled=!q.ok||!q.affordable;
  summary.textContent='所持 GOLD '+fmt(funds.gold)+' G ／ 魔晶石 '+fmt(funds.crystals)+' 個';
  if(exchange)summary.textContent+='\n捕獲結晶 '+fmt(state.inventory.captureCrystals??0)+' 個 ／ 深淵の鍵 '+fmt(state.inventory.abyssKeys??0)+' 個';
  if(!q.ok){status.textContent=q.message;return;}
  if(purchase){summary.textContent+='\n'+q.name+'：所持 '+fmt(q.count)+' 個 → '+fmt(q.count+q.quantity)+' 個\n支払 '+fmt(q.cost)+' G ／ 在庫 '+q.remaining+' 個';}
  else if(exchange){summary.textContent+='\n'+(q.direction==='buy'?'支払 '+fmt(q.gold)+' G ／ 受取 魔晶石 '+q.quantity+' 個':'支払 '+q.itemName+' '+q.quantity+' 個 ／ 受取 '+fmt(q.gold)+' G')+'\n残り両替可能数 '+q.remaining+' 個';}
  else summary.textContent+='\n'+progressText(q.before)+'\n→ '+progressText(q.after)+'（EXP ＋'+fmt(q.amount)+'）\n料金 '+fmt(q.cost.gold)+' G ＋ 魔晶石 '+q.cost.crystals+' 個';
  status.textContent=q.affordable?'確認後に確定してください。':'資産が不足しています。';
 }
 function refreshSkills(){
  if(purchase){secondary.max=String(CITY_SUPPLIES664[primary.value]?.limit??1);secondary.value='1';}
  else if(!exchange){secondary.replaceChildren();option(secondary,'','スキルを選択');const choices=readNormal((s,r,b)=>cityTrainingOptions662(s,r,b,primary.value));for(const k of (Array.isArray(choices)?choices:[]))option(secondary,k.id,k.name);if(secondary.options.length>1)secondary.value=secondary.options[1].value;}
  reset();render();
 }
 function close(restore=true){if(closed)return;closed=true;doc.removeEventListener('keydown',key);panel.remove();for(const [n,v] of inert)n.inert=v;g.paused=paused;if(g.cityService662?.close===close)delete g.cityService662;if(restore){if(changed)onClose();else if(focus?.isConnected)focus.focus?.({preventScroll:true});}}
 const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}};
 g.paused=true;g.player?.setPath?.([]);g.input?.pts?.clear();if(g.input){g.input.pinch=null;g.input.drag=false;}
 for(const [n] of inert)n.inert=true;g.cityService662={close};
 primary.addEventListener('change',refreshSkills);secondary.addEventListener(numeric?'input':'change',()=>{reset();render();});
 confirm.addEventListener('click',()=>{if(closed||pending)return;const q=quote();if(!q.ok||!q.affordable){reset();render();return;}pending=q.signature;primary.disabled=true;secondary.disabled=true;confirm.disabled=true;confirm.textContent='内容を確認しました';show(pay,true);show(cancel,true);status.textContent='確定すると資産を消費します。';});
 pay.addEventListener('click',()=>{if(closed||!pending)return;const signature=pending;pending=null;const result=apply(signature);if(result.ok){changed=true;if(normal){close(false);onClose(result);return;}}reset();render();status.textContent=result.message;});
 cancel.addEventListener('click',()=>{reset();render();});exit.addEventListener('click',()=>close());doc.addEventListener('keydown',key);
 stage.append(panel);refreshSkills();exit.focus?.({preventScroll:true});return true;
}
