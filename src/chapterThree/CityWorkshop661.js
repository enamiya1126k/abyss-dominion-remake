import {AFFIX_DEFINITIONS,formatAffix} from '../data/equipmentAffixes.js?v=3.1.55-build375';
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';

// Build661: only the isolated GM city child can change its copied resources and equipment.
const plans={
 weapon:{name:'武器屋・刻印工房',desc:'攻撃・クリティカル・属性など、武器の追加効果を刻む。',ids:['atkPct','critRate','critDamage','bossDamage','normalDamage','statusChance','dotDamage','fireDamage','waterDamage','iceDamage','thunderDamage','windDamage','earthDamage','lightDamage','darkDamage','poisonDamage','lifeSteal','skillMasteryGain']},
 armor:{name:'防具屋・守護工房',desc:'防御・耐久・回復など、生存を支える効果を刻む。',ids:['hpPct','defPct','mpPct','evasion','damageReduction','guardPower','counterDamage','regen','healPower','startMp']},
 accessory:{name:'アクセサリー屋・宝飾工房',desc:'速度・探索・魔力など、冒険を支える効果を刻む。',ids:['spdPct','mpPct','mpCostReduction','healPower','startMp','expGain','goldGain','dropRate','captureRate','statusChance','skillMasteryGain']}
};
const prices=[{gold:500000,crystals:10,abyssKeys:1},{gold:2000000,crystals:20,abyssKeys:3},{gold:4500000,crystals:30,abyssKeys:6},{gold:8000000,crystals:40,abyssKeys:10}];
const labels={gold:'GOLD',crystals:'魔晶石',abyssKeys:'深淵の鍵'};
const fail=(reason,message)=>({ok:false,reason,message});
const valid=n=>Number.isSafeInteger(n)&&n>=0;
const balance=s=>({gold:s.player.gold,crystals:s.player.crystals,abyssKeys:s.inventory.abyssKeys??0});
const money=(k,n)=>n.toLocaleString('ja-JP')+(k==='gold'?' G':' 個');
export function cityWorkshopAllowed661(s,r,b,slot){
 return !!(Object.hasOwn(plans,slot??'')&&b?.preview634===true&&b?.city649===true&&chapterThreeUnlocked632(b.state)&&chapterThreeUnlocked632(s)&&s!==b.state&&s?.player&&s.player!==b.state.player&&s?.inventory&&s.inventory!==b.state.inventory&&Array.isArray(s.equipment)&&s.equipment!==b.state.equipment&&r?.interiorId===slot&&r.world?.interiorId===slot);
}
function owned(s,b,slot,id){
 const matches=s.equipment.filter(i=>i?.id===id),i=matches.length===1?matches[0]:null;
 return i&&typeof i.id==='string'&&i.slot===slot&&Array.isArray(i.affixes)&&!b.state.equipment?.some(x=>x===i||x?.affixes===i.affixes)?i:null;
}
export function cityWorkshopOptions661(s,r,b,slot,id){
 if(!cityWorkshopAllowed661(s,r,b,slot))return [];
 const i=owned(s,b,slot,id);
 if(!i||i.affixes.length>=4||i.affixes.some(a=>!a||typeof a.id!=='string'))return [];
 return plans[slot].ids.map(id=>AFFIX_DEFINITIONS.find(d=>d.id===id&&d.slots.includes(slot)&&!d.legendaryOnly)).filter(d=>d&&!i.affixes.some(a=>a.id===d.id)).map(d=>({id:d.id,value:d.min,label:formatAffix({id:d.id,value:d.min})}));
}
export function cityWorkshopQuote661(s,r,b,{slot,itemId,affixId}={}){
 if(!cityWorkshopAllowed661(s,r,b,slot))return fail('locked','この工房はGM都市試遊専用です。');
 const i=owned(s,b,slot,itemId);
 if(!i)return fail('item','対象の装備が見つかりません。');
 if(i.affixes.length>=4)return fail('full','この装備は最大4枠です。');
 const d=cityWorkshopOptions661(s,r,b,slot,itemId).find(a=>a.id===affixId);
 if(!d)return fail('affix','この工房では選択できない効果です。');
 const cost={...prices[i.affixes.length]},funds=balance(s);
 if(!Object.values(funds).every(valid))return fail('balance','所持資産を確認できません。');
 const lacking=Object.keys(cost).filter(k=>funds[k]<cost[k]);
 const affix={id:d.id,value:d.value,quality:'normal',locked:false};
 const signature=JSON.stringify([slot,itemId,i.affixes,affix,cost,funds]);
 return {ok:true,slot,itemId,affixId,affix,cost,balance:funds,affordable:!lacking.length,lacking,signature,before:i.affixes.length,after:i.affixes.length+1};
}
export function cityWorkshopApply661(s,r,b,request,signature){
 const q=cityWorkshopQuote661(s,r,b,request);
 if(!q.ok)return q;
 if(typeof signature!=='string'||q.signature!==signature)return fail('stale','加工内容が変わりました。もう一度確認してください。');
 if(!q.affordable)return fail('funds','加工に必要な資産が不足しています。');
 const i=owned(s,b,q.slot,q.itemId);
 i.affixes=[...i.affixes,{...q.affix}];
 s.player.gold-=q.cost.gold;s.player.crystals-=q.cost.crystals;s.inventory.abyssKeys=(s.inventory.abyssKeys??0)-q.cost.abyssKeys;
 return {ok:true,affix:{...q.affix},cost:{...q.cost},after:q.after,message:formatAffix(q.affix)+' を追加しました。'};
}

export function openCityWorkshop661(g,{state,run,boot,slot,onClose=()=>{}}={}){
 const stage=g?.canvas?.closest('.explore-stage'),screen=stage?.closest('.city-layout657');
 if(!g?.city649||!g.running||!stage||!screen||g.cityDialogue657||g.cityWorkshop661||!cityWorkshopAllowed661(state,run,boot,slot))return false;
 const doc=stage.ownerDocument,focus=doc.activeElement,paused=g.paused;
 const el=(tag,txt,css)=>{const n=doc.createElement(tag);if(txt!==undefined)n.textContent=txt;if(css)n.style.cssText=css;return n;};
 const panel=el('section',undefined,'padding:14px!important;max-height:calc(100% - 12px);overflow:auto;overscroll-behavior:contain;touch-action:pan-y;line-height:1.45;');
 panel.className='city-dialogue657 city-workshop661';panel.dataset.cityWorkshop661='';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',plans[slot].name);
 const title=el('h2',plans[slot].name,'margin:0 45px 6px 0;font:700 18px serif;color:#f6d8a0;'),exit=el('button','×');exit.className='city-dialogue657-close';exit.type='button';exit.setAttribute('aria-label','工房を閉じる');
 const desc=el('p',plans[slot].desc+' 既存効果を残し最大4枠。','font-size:12px;margin:4px 0;color:#dfd0b5;');
 const notice=el('p','GM試遊専用・仮の加工料金。本編には保存されません。','font-size:11px;margin:4px 0 10px;color:#c9ae80;');
 const equipmentLabel=el('label','加工する装備'),equipment=el('select'),affixLabel=el('label','追加する効果'),affix=el('select');
 equipment.dataset.cityWorkshopEquipment661='';affix.dataset.cityWorkshopAffix661='';
 for(const [label,select] of [[equipmentLabel,equipment],[affixLabel,affix]]){label.style.cssText='display:block;font-size:12px;color:#e8cf9e;margin-top:8px;';select.style.cssText='display:block;width:100%;min-height:42px;padding:6px;background:#29241e;color:#fff0d6;border:1px solid #9e8457;border-radius:3px;font-size:16px;';label.append(select);}
 const current=el('div',undefined,'margin:9px 0;padding:7px;border:1px solid #80694466;font-size:12px;'),cost=el('div',undefined,'white-space:pre-line;font-size:12px;margin:8px 0;'),status=el('p',undefined,'font-size:12px;min-height:1.4em;margin:5px 0;color:#e3c58e;');
 current.dataset.cityWorkshopSlots661='';cost.dataset.cityWorkshopCost661='';status.dataset.cityWorkshopStatus661='';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const confirm=el('button','加工内容を確認','display:block;width:100%;min-height:44px;font-size:15px;margin:6px 0 0;');confirm.type='button';confirm.dataset.cityWorkshopConfirm661='';
 const pay=el('button','確定して資産を支払う','display:none;width:100%;min-height:44px;font-size:15px;margin:6px 0 0;');pay.type='button';pay.hidden=true;pay.dataset.cityWorkshopPay661='';
 const cancel=el('button','確認を取り消す','display:none;width:100%;min-height:42px;margin:5px 0 0;');cancel.type='button';cancel.hidden=true;
 panel.append(title,exit,desc,notice,equipmentLabel,current,affixLabel,cost,status,confirm,pay,cancel);
 const inertNodes=[...Array.from(screen.children).filter(n=>n!==stage),...Array.from(stage.children)].map(n=>[n,n.inert]);
 let closed=false,changed=false,pending=null;
 const pick=()=>({slot,itemId:equipment.value,affixId:affix.value});
 const option=(select,value,label)=>{const n=el('option',label);n.value=value;select.append(n);};
 function refreshEquipment(keep=''){
  equipment.replaceChildren();option(equipment,'','装備を選択してください');
  const list=state.equipment.filter(i=>i?.slot===slot&&typeof i.id==='string'&&Array.isArray(i.affixes));
  for(const i of list)option(equipment,i.id,String(i.name??i.id)+' ['+String(i.rarity??'')+'] Lv.'+String(i.level??1)+' / '+i.affixes.length+'/4枠');
  if(list.some(i=>i.id===keep))equipment.value=keep;else {const first=list.find(i=>i.affixes.length<4);if(first)equipment.value=first.id;}
 }
 function reset(){pending=null;confirm.textContent='加工内容を確認';pay.hidden=true;pay.style.display='none';cancel.hidden=true;cancel.style.display='none';equipment.disabled=equipment.options.length<=1;affix.disabled=affix.options.length<=1;}
 function renderQuote(){
  const q=cityWorkshopQuote661(state,run,boot,pick());cost.textContent='';confirm.disabled=!q.ok||!q.affordable;
  if(!q.ok){status.textContent=q.message;return;}
  cost.textContent='加工後 '+q.after+'/4枠\n'+Object.keys(q.cost).map(k=>labels[k]+' '+money(k,q.cost[k])+' ／ 所持 '+money(k,q.balance[k])).join('\n');
  status.textContent=q.affordable?'追加効果は通常品質の最低値です。':'不足：'+q.lacking.map(k=>labels[k]).join('、');
 }
 function refreshOptions(){
  affix.replaceChildren();option(affix,'','追加効果を選択');
  const choices=cityWorkshopOptions661(state,run,boot,slot,equipment.value);
  for(const a of choices)option(affix,a.id,a.label+'（通常）');if(choices.length)affix.value=choices[0].id;
  const i=state.equipment.find(i=>i.id===equipment.value&&i.slot===slot);
  current.replaceChildren();current.append(el('strong','現在の追加効果 '+(i?.affixes?.length??0)+'/4'));
  for(let k=0;k<4;k++){const a=i?.affixes?.[k];current.append(el('div',(k+1)+'. '+(a?formatAffix(a)+(a.locked?' ／固定':''):'空き枠'),'color:'+(a?'#eee1c7':'#a59b8a')));}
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
 equipment.addEventListener('change',refreshOptions);affix.addEventListener('change',()=>{reset();renderQuote();});
 confirm.addEventListener('click',()=>{
  if(closed||pending)return;
  const q=cityWorkshopQuote661(state,run,boot,pick());if(!q.ok||!q.affordable){reset();renderQuote();return;}
  pending=q.signature;confirm.disabled=true;confirm.textContent='内容を確認しました';pay.hidden=false;pay.style.display='block';cancel.hidden=false;cancel.style.display='block';equipment.disabled=true;affix.disabled=true;status.textContent='この内容で追加しますか？　確認中は資産を消費しません。';
 });
 pay.addEventListener('click',()=>{
  if(closed||!pending)return;
  const signature=pending;pending=null;
  const result=cityWorkshopApply661(state,run,boot,pick(),signature);if(result.ok)changed=true;
  const keep=equipment.value;refreshEquipment(keep);refreshOptions();status.textContent=result.message;
 });
 cancel.addEventListener('click',()=>{reset();renderQuote();});exit.addEventListener('click',()=>close());doc.addEventListener('keydown',key);
 stage.append(panel);refreshEquipment();refreshOptions();exit.focus?.({preventScroll:true});return true;
}
