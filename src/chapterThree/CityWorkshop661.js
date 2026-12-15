import {normalChapterThreeDraft706} from './ChapterThreeSaveCodec706.js';
import {AFFIX_DEFINITIONS,formatAffix} from '../data/equipmentAffixes.js?v=3.1.55-build375';
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';

// Build661: only the isolated GM city child can change its copied resources and equipment.
const plans={
 weapon:{name:'武器屋・刻印工房',desc:'攻撃・クリティカル・属性など、武器の追加効果を鍛える。',ids:['atkPct','critRate','critDamage','bossDamage','normalDamage','statusChance','dotDamage','fireDamage','waterDamage','iceDamage','thunderDamage','windDamage','earthDamage','lightDamage','darkDamage','poisonDamage','lifeSteal','skillMasteryGain']},
 armor:{name:'防具屋・守護工房',desc:'防御・耐久・回復など、生存を支える効果を鍛える。',ids:['hpPct','defPct','mpPct','evasion','damageReduction','guardPower','counterDamage','regen','healPower','startMp']},
 accessory:{name:'アクセサリー屋・宝飾工房',desc:'速度・探索・魔力など、冒険を支える効果を鍛える。',ids:['spdPct','mpPct','mpCostReduction','healPower','startMp','expGain','goldGain','dropRate','captureRate','statusChance','skillMasteryGain']}
};
const prices=[{gold:500000,crystals:10,abyssKeys:1},{gold:2000000,crystals:20,abyssKeys:3},{gold:4500000,crystals:30,abyssKeys:6},{gold:8000000,crystals:40,abyssKeys:10}];
const labels={gold:'GOLD',crystals:'魔晶石',abyssKeys:'深淵の鍵'};
const fail=(reason,message)=>({ok:false,reason,message});
const valid=n=>Number.isSafeInteger(n)&&n>=0;
const balance=s=>({gold:s.player.gold,crystals:s.player.crystals,abyssKeys:s.inventory.abyssKeys??0});
const money=(k,n)=>n.toLocaleString('ja-JP')+(k==='gold'?' G':' 個');
export function cityWorkshopAllowed661(s,r,b,slot){
 if(normalChapterThreeDraft706(s,r,b))return Object.hasOwn(plans,slot??'')&&r?.interiorId===slot&&r.world?.interiorId===slot;
 return !!(Object.hasOwn(plans,slot??'')&&b?.preview634===true&&b?.city649===true&&chapterThreeUnlocked632(b.state)&&chapterThreeUnlocked632(s)&&s!==b.state&&s?.player&&s.player!==b.state.player&&s?.inventory&&s.inventory!==b.state.inventory&&Array.isArray(s.equipment)&&s.equipment!==b.state.equipment&&r?.interiorId===slot&&r.world?.interiorId===slot);
}
function owned(s,b,slot,id){
 const matches=s.equipment.filter(i=>i?.id===id),i=matches.length===1?matches[0]:null;
 return i&&typeof i.id==='string'&&i.slot===slot&&Array.isArray(i.affixes)&&!b.state.equipment?.some(x=>x===i||x?.affixes===i.affixes)?i:null;
}
// GM-only progressive upgrade: +1 point per purchase; random generation retains its native ranges.
const expensive679=new Set(['critRate','evasion','damageReduction','mpCostReduction','lifeSteal','regen','captureRate','dropRate','startMp','statusChance','guardPower','unyielding','arcaneEcho','treasureSense']);
// Existing battle/party caps remain unchanged. Values with no existing
// relevant combat ceiling have no workshop ceiling (apart from integer safety).
export const CITY_WORKSHOP_EFFECT_CAPS679=Object.freeze({
 critRate:95,evasion:75,damageReduction:75,mpCostReduction:50,lifeSteal:30,regen:20,
 unyielding:60,arcaneEcho:60,startMp:60,statusChance:100,captureRate:50,guardPower:100,
 critDamage:150,execution:100,healPower:150,dotDamage:150,counterDamage:150,
 expGain:200,abyssGrowth:200,goldGain:300,dropRate:200,treasureSense:200
});
// Exact ceil(base * 1.3^n), avoiding floating-point rounding and huge integers.
export function cityWorkshopUpgradeCost679(def,count){
 if(!def||!Number.isSafeInteger(count)||count<0||count>150)return null;
 const base=expensive679.has(def.id)||def.legendaryOnly?30n:10n;
 const denominator=10n**BigInt(count),numerator=base*13n**BigInt(count);
 const amount=(numerator+denominator-1n)/denominator;
 return amount>BigInt(Number.MAX_SAFE_INTEGER)?null:Number(amount);
}
// Retain a high-water count both for the effect identity and physical slot.
// Existing rerolls can replace the affix object; neither reroll nor equip/unequip
// must reset previously paid progression. The ledger lives only in the GM run.
function upgradeHistory679(r,i,affixId){
 const index=i.affixes.findIndex(a=>a.id===affixId),ledger=r.workshopUpgrade679??[];
 if(index<0||!Array.isArray(ledger))return null;
 const relevant=ledger.filter(x=>x?.itemId===i.id&&(x.index===index||x.affixId===affixId));
 if(relevant.some(x=>!valid(x.count)))return null;
 return {index,count:relevant.reduce((n,x)=>Math.max(n,x.count),0)};
}
function upgradeLimit679(d){return CITY_WORKSHOP_EFFECT_CAPS679[d.id]??null;}
function recordUpgrade679(r,i,affixId,index,count){
 const ledger=r.workshopUpgrade679??[];
 r.workshopUpgrade679=[...ledger.filter(x=>!(x.itemId===i.id&&x.index===index&&x.affixId===affixId)),{itemId:i.id,index,affixId,count}];
}
function eligible679(i,slot){
 return AFFIX_DEFINITIONS.filter(d=>d.slots.includes(slot)&&!d.legendaryOnly&&!i.affixes.some(a=>a.id===d.id));
}
export function cityWorkshopOptions661(s,r,b,slot,id){
 if(!cityWorkshopAllowed661(s,r,b,slot))return [];
 const i=owned(s,b,slot,id);
 if(!i||i.affixes.length>4||i.affixes.some(a=>!a||typeof a.id!=='string'))return [];
 return i.affixes.flatMap(a=>{
  const d=AFFIX_DEFINITIONS.find(d=>d.id===a.id&&d.slots.includes(slot));
  if(!d||!Number.isSafeInteger(a.value)||a.value<d.min||i.affixes.filter(v=>v.id===a.id).length!==1)return [];
  const h=upgradeHistory679(r,i,a.id),max=upgradeLimit679(d);
  if(!h)return [];
  const cost=cityWorkshopUpgradeCost679(d,h.count);
  return [{id:a.id,value:a.value,max,capped:(max!==null&&a.value>=max)||cost===null,count:h.count,cost,label:formatAffix(a)}];
 });
}
export function cityWorkshopQuote661(s,r,b,{slot,itemId,action,affixId}={}){
 if(!cityWorkshopAllowed661(s,r,b,slot))return fail('locked','この工房はGM都市試遊専用です。');
 const i=owned(s,b,slot,itemId);
 if(!i||i.affixes.length>4||i.affixes.some(a=>!a||typeof a.id!=='string')||new Set(i.affixes.map(a=>a.id)).size!==i.affixes.length)return fail('item','対象の装備を確認できません。');
 let cost,affix,candidates=[],before=i.affixes.length,after=before,previous=null,maximum=null,progress=null,nextCost=null;
 if(action==='unlock'){
  if(affixId)return fail('affix','新しい追加効果は選択できません。');
  if(before>=4)return fail('full','この装備は最大4枠です。');
  candidates=eligible679(i,slot).map(d=>({id:d.id,value:d.min,quality:'normal',locked:false}));
  if(!candidates.length)return fail('affix','解放可能な追加効果がありません。');
  cost={...prices[before]};after++;
 }else if(action==='upgrade'){
  const a=i.affixes.find(a=>a.id===affixId),d=AFFIX_DEFINITIONS.find(d=>d.id===affixId&&d.slots.includes(slot));
  if(!a||!d||!Number.isSafeInteger(a.value)||a.value<d.min)return fail('affix','現在の追加効果を選んでください。');
  maximum=upgradeLimit679(d);
  if(maximum!==null&&a.value>=maximum)return fail('max','既存の戦闘・報酬計算での有効上限に達しています。');
  if(!Number.isSafeInteger(a.value+1))return fail('overflow','安全に扱える数値の範囲を超えます。');
  progress=upgradeHistory679(r,i,affixId);
  if(!progress)return fail('progress','強化履歴を確認できません。');
  const crystals=cityWorkshopUpgradeCost679(d,progress.count);
  if(crystals===null)return fail('overflow','必要な魔晶石が安全に扱える数値の範囲を超えます。');
  nextCost=cityWorkshopUpgradeCost679(d,progress.count+1);
  previous={...a};affix={...a,value:a.value+1};
  cost={crystals};
 }else return fail('action','加工方法を選択してください。');
 const funds=balance(s);
 if(!Object.values(funds).every(valid))return fail('balance','所持資産を確認できません。');
 const lacking=Object.keys(cost).filter(k=>funds[k]<cost[k]);
 const signature=JSON.stringify([slot,itemId,action,affixId??null,i.affixes,affix??null,candidates,cost,funds,progress]);
 return {ok:true,slot,itemId,action,affixId,affix,previous,maximum,progress,nextCost,candidates,cost,balance:funds,affordable:!lacking.length,lacking,signature,before,after};
}
export function cityWorkshopApply661(s,r,b,request,signature){
 const q=cityWorkshopQuote661(s,r,b,request);
 if(!q.ok)return q;
 if(typeof signature!=='string'||q.signature!==signature)return fail('stale','加工内容が変わりました。もう一度確認してください。');
 if(!q.affordable)return fail('funds','加工に必要な資産が不足しています。');
 const i=owned(s,b,q.slot,q.itemId);
 const affix=q.action==='unlock'?q.candidates[Math.floor(Math.random()*q.candidates.length)]:q.affix;
 if(!affix)return fail('affix','加工できませんでした。');
 i.affixes=q.action==='unlock'?[...i.affixes,{...affix}]:i.affixes.map(a=>a.id===q.affixId?{...affix}:a);
 if(q.action==='upgrade')recordUpgrade679(r,i,q.affixId,q.progress.index,q.progress.count+1);
 if(q.cost.gold)s.player.gold-=q.cost.gold;
 if(q.cost.crystals)s.player.crystals-=q.cost.crystals;
 if(q.cost.abyssKeys)s.inventory.abyssKeys=(s.inventory.abyssKeys??0)-q.cost.abyssKeys;
 return {ok:true,affix:{...affix},cost:{...q.cost},after:q.after,message:q.action==='unlock'?'スロット解放：'+formatAffix(affix)+' を獲得しました。':formatAffix(q.previous)+' → '+formatAffix(affix)+' に強化しました。'};
}

export function openCityWorkshop661(g,{state,run,boot,slot,onClose=()=>{},normal=null}={}){
 const readNormal=work=>normal?normal.inspect(work):work(state,run,boot);
 const writeNormal=work=>normal?normal.act(work):work(state,run,boot);
 const stage=g?.canvas?.closest('.explore-stage'),screen=stage?.closest('.city-layout657');
 if(!g?.city649||!g.running||!stage||!screen||g.cityDialogue657||g.cityWorkshop661||g.cityService662||readNormal((s,r,b)=>cityWorkshopAllowed661(s,r,b,slot))!==true)return false;
 const doc=stage.ownerDocument,focus=doc.activeElement,paused=g.paused;
 const el=(tag,txt,css)=>{const n=doc.createElement(tag);if(txt!==undefined)n.textContent=txt;if(css)n.style.cssText=css;return n;};
 const panel=el('section',undefined,'padding:14px!important;max-height:calc(100% - 12px);overflow:auto;overscroll-behavior:contain;touch-action:pan-y;line-height:1.45;');
 panel.className='city-dialogue657 city-workshop661';panel.dataset.cityWorkshop661='';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',plans[slot].name);
 const title=el('h2',plans[slot].name,'margin:0 45px 6px 0;font:700 18px serif;color:#f6d8a0;'),exit=el('button','×');exit.className='city-dialogue657-close';exit.type='button';exit.setAttribute('aria-label','工房を閉じる');
 const desc=el('p',plans[slot].desc+' 最大4枠。新規効果はランダム。既存効果を1%ずつ強化し、料金は強化ごとに1.3倍（切り上げ）。','font-size:12px;margin:4px 0;color:#dfd0b5;');
 const notice=el('p',normal?'通常セーブに保存します（開発版・仮料金）。':'GM試遊専用・仮の加工料金。本編には保存されません。','font-size:11px;margin:4px 0 10px;color:#c9ae80;');
 const equipmentLabel=el('label','加工する装備'),equipment=el('select'),modeLabel=el('label','加工方法'),mode=el('select'),affixLabel=el('label','強化する追加効果'),affix=el('select');
 equipment.dataset.cityWorkshopEquipment661='';mode.dataset.cityWorkshopMode679='';affix.dataset.cityWorkshopAffix661='';
 for(const [label,select] of [[equipmentLabel,equipment],[modeLabel,mode],[affixLabel,affix]]){label.style.cssText='display:block;font-size:12px;color:#e8cf9e;margin-top:8px;';select.style.cssText='display:block;width:100%;min-height:42px;padding:6px;background:#29241e;color:#fff0d6;border:1px solid #9e8457;border-radius:3px;font-size:16px;';label.append(select);}
 const current=el('div',undefined,'margin:9px 0;padding:7px;border:1px solid #80694466;font-size:12px;'),cost=el('div',undefined,'white-space:pre-line;font-size:12px;margin:8px 0;'),status=el('p',undefined,'font-size:12px;min-height:1.4em;margin:5px 0;color:#e3c58e;');
 current.dataset.cityWorkshopSlots661='';cost.dataset.cityWorkshopCost661='';status.dataset.cityWorkshopStatus661='';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const confirm=el('button','加工内容を確認','display:block;width:100%;min-height:44px;font-size:15px;margin:6px 0 0;');confirm.type='button';confirm.dataset.cityWorkshopConfirm661='';
 const pay=el('button','確定して資産を支払う','display:none;width:100%;min-height:44px;font-size:15px;margin:6px 0 0;');pay.type='button';pay.hidden=true;pay.dataset.cityWorkshopPay661='';
 const cancel=el('button','確認を取り消す','display:none;width:100%;min-height:42px;margin:5px 0 0;');cancel.type='button';cancel.hidden=true;
 panel.append(title,exit,desc,notice,equipmentLabel,current,modeLabel,affixLabel,cost,status,confirm,pay,cancel);
 const inertNodes=[...Array.from(screen.children).filter(n=>n!==stage),...Array.from(stage.children)].map(n=>[n,n.inert]);
 let closed=false,changed=false,pending=null;
 const pick=()=>({slot,itemId:equipment.value,action:mode.value,...(mode.value==='upgrade'?{affixId:affix.value}:{})});
 const option=(select,value,label)=>{const n=el('option',label);n.value=value;select.append(n);};
 option(mode,'upgrade','既存効果の強化（+1%）');option(mode,'unlock','スロット解放（ランダム）');
 function refreshEquipment(keep=''){
  equipment.replaceChildren();option(equipment,'','装備を選択してください');
  const list=state.equipment.filter(i=>i?.slot===slot&&typeof i.id==='string'&&Array.isArray(i.affixes));
  for(const i of list)option(equipment,i.id,String(i.name??i.id)+' ['+String(i.rarity??'')+'] Lv.'+String(i.level??1)+' / '+i.affixes.length+'/4枠');
  if(list.some(i=>i.id===keep))equipment.value=keep;else {const first=list[0];if(first)equipment.value=first.id;}
 }
 function reset(){pending=null;confirm.textContent='加工内容を確認';pay.hidden=true;pay.style.display='none';cancel.hidden=true;cancel.style.display='none';equipment.disabled=equipment.options.length<=1;mode.disabled=!equipment.value;affix.disabled=mode.value!=='upgrade'||affix.options.length<=1;affixLabel.style.display=mode.value==='upgrade'?'block':'none';}
 function renderQuote(){
  const q=readNormal((s,r,b)=>cityWorkshopQuote661(s,r,b,pick()));cost.textContent='';confirm.disabled=!q.ok||!q.affordable;
  if(!q.ok){status.textContent=q.message;return;}
  cost.textContent=(q.action==='unlock'?'加工後 '+q.after+'/4枠 ／ 効果はランダム（通常・最低値）':formatAffix(q.previous)+' → '+formatAffix(q.affix)+' ／ 強化 '+q.progress.count+' → '+(q.progress.count+1)+' 回'+(q.maximum===null?' ／ 工房上限なし':' ／ 戦闘・報酬の合算上限 '+q.maximum+'%')+(q.nextCost===null?'':(q.maximum!==null&&q.affix.value>=q.maximum?'':'\n次回の料金 魔晶石 '+money('crystals',q.nextCost))))+'\n'+Object.keys(q.cost).map(k=>labels[k]+' '+money(k,q.cost[k])+' ／ 所持 '+money(k,q.balance[k])).join('\n');
  status.textContent=q.affordable?'内容を確認してから確定してください。':'不足：'+q.lacking.map(k=>labels[k]).join('、');
 }
 function refreshOptions(){
  const keep=affix.value;
  affix.replaceChildren();option(affix,'','強化する効果を選択');
  const rawChoices=readNormal((s,r,b)=>cityWorkshopOptions661(s,r,b,slot,equipment.value)),choices=Array.isArray(rawChoices)?rawChoices:[];
  for(const a of choices)option(affix,a.id,a.label+(a.capped?' ／ 上限':' ／ 強化'+a.count+'回・魔晶石 '+money('crystals',a.cost)));
  if(choices.some(a=>a.id===keep))affix.value=keep;else if(choices.length)affix.value=(choices.find(a=>!a.capped)??choices[0]).id;
  const i=state.equipment.find(i=>i.id===equipment.value&&i.slot===slot);
  if(i?.affixes?.length===0)mode.value='unlock';else if(i?.affixes?.length>=4)mode.value='upgrade';
  current.replaceChildren();current.append(el('strong','現在の追加効果 '+(i?.affixes?.length??0)+'/4'));
  for(let k=0;k<4;k++){const a=i?.affixes?.[k];current.append(el('div',(k+1)+'. '+(a?formatAffix(a)+(a.locked?' ／固定':'')+((choices.find(v=>v.id===a.id)?.count??0)>0?' ／ 強化 '+choices.find(v=>v.id===a.id).count+'回':''):'未解放'),'color:'+(a?'#eee1c7':'#a59b8a')));}
  reset();renderQuote();
 }
 function close(restore=true){
  if(closed)return;closed=true;doc.removeEventListener('keydown',key);panel.remove();for(const [n,was] of inertNodes)n.inert=was;
  g.paused=paused;if(g.cityWorkshop661?.close===close)delete g.cityWorkshop661;
  if(restore){if(changed)onClose();else if(focus?.isConnected)focus.focus?.({preventScroll:true});}
 }
 const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}};
 g.paused=true;g.player?.setPath?.([]);g.input?.pts?.clear();if(g.input){g.input.pinch=null;g.input.drag=false;}
 for(const [n] of inertNodes)n.inert=true;g.cityWorkshop661={close};
 equipment.addEventListener('change',refreshOptions);mode.addEventListener('change',()=>{reset();renderQuote();});affix.addEventListener('change',()=>{reset();renderQuote();});
 confirm.addEventListener('click',()=>{
  if(closed||pending)return;
  const q=readNormal((s,r,b)=>cityWorkshopQuote661(s,r,b,pick()));if(!q.ok||!q.affordable){reset();renderQuote();return;}
  pending=q.signature;confirm.disabled=true;confirm.textContent='内容を確認しました';pay.hidden=false;pay.style.display='block';cancel.hidden=false;cancel.style.display='block';equipment.disabled=true;mode.disabled=true;affix.disabled=true;status.textContent=q.action==='unlock'?'確定後、ランダムな追加効果が1つ解放されます。':'この追加効果を強化しますか？　確認中は資産を消費しません。';
 });
 pay.addEventListener('click',()=>{
  if(closed||!pending)return;
  const signature=pending;pending=null;
  const result=writeNormal((s,r,b)=>cityWorkshopApply661(s,r,b,pick(),signature));if(result.ok){changed=true;if(normal){close(false);onClose(result);return;}}
  const keep=equipment.value;refreshEquipment(keep);refreshOptions();status.textContent=result.message;
 });
 cancel.addEventListener('click',()=>{reset();renderQuote();});exit.addEventListener('click',()=>close());doc.addEventListener('keydown',key);
 stage.append(panel);refreshEquipment();refreshOptions();exit.focus?.({preventScroll:true});return true;
}
