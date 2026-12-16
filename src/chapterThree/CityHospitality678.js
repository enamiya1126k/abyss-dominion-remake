import {normalChapterThreeDraft706} from './ChapterThreeSaveCodec706.js';
// Normal visits commit through the city session. GM visits use only their copy.
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
import {calculatedStats} from '../models/Monster.js?v=3.1.90-build410';
import {maxMp} from '../battle/SkillSystem.js?v=3.1.89-build409';
import {normalizePersistentAilments} from '../data/statusEffects.js?v=3.1.90-build410';
import {cityQuestArtSpec677} from './CityArt650.js?v=city650';

export const CITY_BREAD678=Object.freeze({price:2000,stock:10,hpRate:.25,mpRate:.1});
const MEAL_REWARD=3000;
const valid=n=>Number.isSafeInteger(n)&&n>=0;
const no=(reason,message)=>({ok:false,reason,message});
const fmt=n=>n.toLocaleString('ja-JP');
const names=Object.freeze({inn:'宿屋',west_market:'パン屋',tavern:'酒場',north_avenue:'旅人案内所'});
const facilityTitle=Object.freeze({inn:'安息の宿',west_market:'焼きたての旅支度',tavern:'街道の噂と依頼',north_avenue:'旅立ちの記録'});
const initial=()=>({bread:0,bought:0,eaten:0,rests:0,rumors:[],meal:'unseen',prologue:'unseen'});
const read=r=>r.hospitality678??initial();
const ledger=r=>r.hospitality678??(r.hospitality678=initial());
// A player who ate all ten loaves can still finish Rosa's errand. The
// additional purchase has no healing value and may only be delivered once.
export const canOrder714=h=>h.meal==='accepted'&&h.bought===CITY_BREAD678.stock&&h.eaten===h.bought&&h.bread===0;
const carryingOrder714=h=>h.bought===CITY_BREAD678.stock+1&&h.meal==='accepted'&&h.bread===1;
export function validCityBread714({bread,bought,eaten,meal}){
 if(![bread,bought,eaten].every(valid)||!['unseen','accepted','delivered','complete'].includes(meal))return false;
 const delivered=meal==='delivered'||meal==='complete';
 if(bread+eaten+Number(delivered)!==bought)return false;
 return bought<=CITY_BREAD678.stock||
  (bought===CITY_BREAD678.stock+1&&eaten===CITY_BREAD678.stock&&(meal==='accepted'||delivered));
}
export const CITY_RUMORS678=Object.freeze([
 Object.freeze({id:'forest',label:'西・森林都市の話',text:'森護神エルヴァードは森の安全を守る者だ。長く戦う相手には回復と毒への備えが欠かせない。力だけで押し通さず、森を傷つけない意思を伝えるといい。'}),
 Object.freeze({id:'harbor',label:'東・港湾都市の話',text:'蒼海竜ネレヴァスは海の守り手だ。海賊の噂と竜の行動は同じとは限らない。水の力や速度を奪う技に備え、宿帳の証言も確かめておくといい。'}),
 Object.freeze({id:'mine',label:'南・鉱山都市の話',text:'鋼殻機兵グラディオスには古い通行審査の命令が残っている。堅い防御と反撃に注意して、武器だけでなく部隊全体の装備を整えよう。'}),
 Object.freeze({id:'trade',label:'旧街道・交易都市の話',text:'契約魔ヴェルクスは契約者の力の使い方を見ている。強化を奪うという話も聞く。契約の文言をよく読み、妨害に備えておくといい。'}),
 Object.freeze({id:'history',label:'北・古王都の話',text:'忘却の聖騎士アルゼオンは旧魔王軍に似た魔力を警戒している。強化を解く技や連撃への備えだけでなく、教会と図書館の記録にも目を通しておこう。'})
]);
export function cityHospitalityOffer678(r,o){
 const id=r?.interiorId;
 if(!Object.hasOwn(names,id)||r.world?.interiorId!==id||o?.type!=='npc'||o.id!=='npc:inside:'+id)return null;
 return id;
}
export function cityHospitalityActionLabel678(id){return Object.hasOwn(names,id)?names[id]+'を利用する':null;}
export function cityHospitalityNpc678(r,o,text){
 if(r.interiorId||o?.id!=='resident659:rosa')return {text};
 const h=read(r);
 if(h.meal==='accepted'){
  if(canOrder714(h))return {text:text+'\n売り切れでも、パン屋さんに私の分を一つだけ特注できるそうよ。'};
  if(!valid(h.bread)||h.bread===0)return {text:text+'\n酒場の店主から聞いたの？ パン屋の旅のパンを一つ持ってきてくれたら嬉しいわ。'};
  const v=ledger(r);v.bread--;v.meal='delivered';
  return {text:text+'\nありがとう！ 旅の途中で食べるつもりだったの。これで安心して出発できるわ。酒場の店主にもお礼を伝えてね。\n【依頼更新】旅人の昼食',art677:'bread'};
 }
 if(h.meal==='delivered'||h.meal==='complete')return {text:text+'\nあのパン、とてもおいしかったわ。'};
 return {text};
}
export function cityHospitalityJournal678(r){
 const h=read(r),meal=({unseen:'未受注',accepted:h.bread?'宿屋前のローザへ届ける':canOrder714(h)?'パン屋で配達用のパンを特注する':'パンを買い、宿屋前のローザへ',delivered:'酒場へ報告',complete:'完了'})[h.meal]??'未受注';
 const prologue=({unseen:'案内所で開始',started:'街道の情報を集めて案内所へ',complete:'旅立ちの記録・序章完了'})[h.prologue]??'未開始';
 const stock=CITY_BREAD678.stock,order=h.bought>stock?'／配達用1個'+(carryingOrder714(h)?'所持':'配達済み'):'';
 return '【旅支度の記録】\n旅のパン：'+(carryingOrder714(h)?0:h.bread)+'個／購入 '+Math.min(h.bought,stock)+'/'+stock+'個'+order+'\n宿泊：'+h.rests+'回\n街道の情報：'+h.rumors.length+'/5\n旅人の昼食：'+meal+'\n第3章 序章：'+prologue;
}
function allowed(s,r,b,facility){
 if(normalChapterThreeDraft706(s,r,b))return Object.hasOwn(names,facility)&&r?.interiorId===facility&&r.world?.interiorId===facility;
 return !!(Object.hasOwn(names,facility)&&b?.preview634===true&&b?.city649===true&&chapterThreeUnlocked632(b.state)&&chapterThreeUnlocked632(s)&&s!==b.state&&s?.player&&s.player!==b.state.player&&Array.isArray(s.monsters)&&s.monsters!==b.state.monsters&&r?.interiorId===facility&&r.world?.interiorId===facility);
}
function partyPlan(s,b,mode){
 if(!Array.isArray(s.party)||s.party.length<1||s.party.length>4||new Set(s.party).size!==s.party.length)return null;
 const rows=[];
 for(const id of s.party){
  const found=s.monsters.filter(m=>m?.id===id),m=found[0];
  if(found.length!==1||!m||b.state.monsters?.some(x=>x===m))return null;
  let hpMax,mpMax;try{hpMax=calculatedStats(m).hp;mpMax=maxMp(m);}catch{return null;}
  const hp=m.currentHp??hpMax,mp=m.currentMp??mpMax;
  if(![hpMax,mpMax,hp,mp].every(n=>Number.isFinite(n)&&n>=0)||hpMax<=0||mpMax<=0)return null;
  const ailments=normalizePersistentAilments([m.ailments,m.statuses,m.status]);
  const dead=hp<=0;
  const afterHp=mode==='rest'?hpMax:dead?hp:Math.max(hp,Math.min(hpMax,hp+Math.max(1,Math.floor(hpMax*CITY_BREAD678.hpRate))));
  const afterMp=mode==='rest'?mpMax:dead?mp:Math.max(mp,Math.min(mpMax,mp+Math.max(1,Math.floor(mpMax*CITY_BREAD678.mpRate))));
  rows.push({id,hp,mp,hpMax,mpMax,ailments,afterHp,afterMp});
 }
 return rows;
}
export function cityHospitalityActions678(r,facility){
 const h=read(r);
 if(facility==='inn')return [{id:'rest',label:'部隊を休ませる'},{id:'eat',label:'旅のパンを食べる'}];
 if(facility==='west_market')return [{id:'buy',label:canOrder714(h)?'配達用のパンを特注する':'旅のパンを1個買う'},{id:'eat',label:'旅のパンを食べる'}];
 if(facility==='tavern')return [...CITY_RUMORS678.map(v=>({id:'rumor:'+v.id,label:v.label+(h.rumors.includes(v.id)?'（記録済）':'')})),{id:h.meal==='delivered'?'meal-report':'meal-start',label:h.meal==='delivered'?'昼食の依頼を報告':'依頼・旅人の昼食'}];
 if(facility==='north_avenue')return [{id:h.prologue==='unseen'?'story-start':'story-finish',label:h.prologue==='unseen'?'序章・旅立ちの記録を始める':'序章・集めた情報を報告する'}];
 return [];
}
export function cityHospitalityQuote678(s,r,b,facility,action){
 if(!allowed(s,r,b,facility))return no('locked','該当する施設でのみ利用できます。');
 if(!cityHospitalityActions678(r,facility).some(x=>x.id===action))return no('action','利用できない項目です。');
 const h=read(r),gold=s.player.gold;
 if(!valid(gold)||!validCityBread714(h)||!valid(h.rests)||!Array.isArray(h.rumors)||new Set(h.rumors).size!==h.rumors.length||h.rumors.some(id=>!CITY_RUMORS678.some(v=>v.id===id))||!['unseen','started','complete'].includes(h.prologue))return no('balance','所持金と在庫を確認できません。');
 let cost=0,reward=0,rows=[],detail='',title='',art='';
 if(action==='rest'||action==='eat'){
  if(action==='eat'&&carryingOrder714(h))return no('delivery','配達用のパンは食べられません。宿屋前のローザに届けてください。');
  if(action==='eat'&&h.bread===0)return no('bread','パン屋で旅のパンを購入してください。');
  rows=partyPlan(s,b,action);if(!rows)return no('party','編成中の仲間の状態を確認できません。');
  const hp=rows.reduce((n,x)=>n+Math.max(0,x.afterHp-x.hp),0),mp=rows.reduce((n,x)=>n+Math.max(0,x.afterMp-x.mp),0),ailments=action==='rest'?rows.reduce((n,x)=>n+x.ailments.length,0):0;
  if(hp+mp+ailments<=0)return no('full',action==='rest'?'部隊はすでに万全です。料金はかかりません。':'今の部隊にはパンで回復できるHP・MPがありません。');
  if(action==='rest')cost=Math.max(20,Math.ceil(hp/250+mp/8+ailments*50));
  title=action==='rest'?'宿泊・全回復':'旅のパン・食事';art=action==='eat'?'bread':'woodExit';
  detail='編成中の'+rows.length+'体\nHP ＋'+fmt(hp)+'／MP ＋'+fmt(mp)+(action==='rest'?'\n状態異常解除 '+ailments+'件・戦闘不能も回復':'\n戦闘不能・状態異常は回復しません。旅のパン1個を消費。');
 }else if(action==='buy'&&canOrder714(h)){
  cost=CITY_BREAD678.price;title='ローザの昼食';art='bread';
  detail='売り切れのため、配達用のパンを1個だけ特注します。宿屋前のローザに届けてください。部隊の回復には使えません。';
 }else if(action==='buy'){
  if(h.bought>=CITY_BREAD678.stock)return no('stock','旅のパンは売り切れです。');
  cost=CITY_BREAD678.price;title='旅のパン';art='bread';detail='旅のパンを1個購入。宿屋またはパン屋で食べられます。\n生存中の部隊の最大HPの25%・最大MPの10%を回復。\n購入可能 残り'+(CITY_BREAD678.stock-h.bought)+'個';
 }else if(action.startsWith('rumor:')){
  const v=CITY_RUMORS678.find(x=>x.id===action.slice(6));if(!v)return no('action','情報が見つかりません。');
  if(h.rumors.includes(v.id))return no('recorded',v.text+'\nこの情報は記録済みです。');
  title=v.label;detail=v.text;art='ledger';
 }else if(action==='meal-start'){
  if(h.meal!=='unseen')return no('quest',h.meal==='complete'?'依頼は完了しています。':'宿屋前の旅人ローザに旅のパンを一つ届けよう。');
  title='依頼・旅人の昼食';art='bread';detail='宿屋前の旅人ローザは、旅の準備に忙しく昼食を買いに行けないそうだ。パン屋の旅のパンを一つ届け、酒場へ報告しよう。\n報酬 3,000G';
 }else if(action==='meal-report'){
  if(h.meal!=='delivered'||gold>Number.MAX_SAFE_INTEGER-MEAL_REWARD)return no('quest','報告できません。');
  reward=MEAL_REWARD;title='旅人の昼食・報告';art='bread';detail='ローザにパンが届いた。酒場の店主からお礼を受け取る。';
 }else if(action==='story-start'){
  if(h.prologue!=='unseen')return no('story','すでに記録を始めています。');
  title='第3章 序章・旅立ちの記録';art='ledger';detail='ミレイ：この街からは五つの街道が伸びています。酒場では街道と守護者の情報を集められます。情報収集は任意です。今すぐ門で守護者に挑んでも構いません。';
 }else if(action==='story-finish'){
  if(h.prologue==='complete')return no('story','序章は完了しています。');
  if(h.prologue!=='started')return no('story','案内所で記録を始めてください。');
  if(h.rumors.length!==CITY_RUMORS678.length)return no('rumors','酒場の未確認の街道情報を集めてください。確認 '+h.rumors.length+'/5');
  title='序章・五つの街道';art='ledger';detail='ミレイ「五つの街道には、それぞれ守るべきものがあります。どうか、門の向こうで暮らす人たちにも会ってみてくださいね」\n【序章完了】守護者に挑む順番は自由。試練を越えると、その先の街へ行き来できます。';
 }else return no('action','利用できない項目です。');
 return {ok:true,title,detail,art,cost,reward,rows,affordable:gold>=cost,signature:JSON.stringify([facility,action,gold,h,rows,cost,reward])};
}
export function cityHospitalityApply678(s,r,b,facility,action,signature){
 const q=cityHospitalityQuote678(s,r,b,facility,action);if(!q.ok)return q;
 if(typeof signature!=='string'||signature!==q.signature)return no('stale','内容が変わりました。再確認してください。');
 if(!q.affordable)return no('funds','GOLDが不足しています。');
 const h=ledger(r);
 if(action==='rest'||action==='eat'){
  for(const row of q.rows){const m=s.monsters.find(x=>x.id===row.id);m.currentHp=row.afterHp;m.currentMp=row.afterMp;if(action==='rest'){m.statuses=[];m.status=null;m.ailments=[];}}
  if(action==='rest')h.rests++;else{h.bread--;h.eaten++;}
 }else if(action==='buy'){h.bought++;h.bread++;}
 else if(action.startsWith('rumor:'))h.rumors.push(action.slice(6));
 else if(action==='meal-start')h.meal='accepted';
 else if(action==='meal-report')h.meal='complete';
 else if(action==='story-start')h.prologue='started';
 else if(action==='story-finish')h.prologue='complete';
 s.player.gold=s.player.gold-q.cost+q.reward;
 const message=action==='rest'?'部隊の休息が完了しました。':action==='eat'?'旅のパンを食べました。':action==='buy'?(carryingOrder714(h)?'配達用のパンを1個購入しました。宿屋前のローザに届けましょう。':'旅のパンを1個購入しました。'):action.startsWith('rumor:')?'街道の情報を記録しました。':action==='meal-start'?'【依頼開始】旅人の昼食':action==='meal-report'?'【依頼完了】旅人の昼食 ／ 3,000G':action==='story-start'?'【序章開始】旅立ちの記録':'【序章完了】五つの街道';
 return {ok:true,message,gold:s.player.gold};
}
export function openCityHospitality678(g,{state,run,boot,facility,onClose=()=>{},normal=null}={}){
 const readNormal=work=>normal?normal.inspect(work):work(state,run,boot);
 const writeNormal=work=>normal?normal.act(work):work(state,run,boot);
 const stage=g?.canvas?.closest('.explore-stage'),screen=stage?.closest('.city-layout657');
 if(!g?.city649||!g.running||!stage||!screen||g.cityDialogue657||g.cityWorkshop661||g.cityService662||readNormal((s,r,b)=>allowed(s,r,b,facility))!==true)return false;
 const doc=stage.ownerDocument,focus=doc.activeElement,paused=g.paused;
 const el=(tag,txt,css)=>{const n=doc.createElement(tag);if(txt!==undefined)n.textContent=txt;if(css)n.style.cssText=css;return n;};
 const panel=el('section',undefined,'padding:12px!important;max-height:calc(100% - 12px);overflow:auto;overscroll-behavior:contain;touch-action:pan-y;line-height:1.5;');
 panel.className='city-dialogue657 city-service662';panel.dataset.cityHospitality678=facility;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',names[facility]+'・'+facilityTitle[facility]);
 const h=el('h2',names[facility]+'・'+facilityTitle[facility],'font:700 17px serif;color:#f6d8a0;margin:0 42px 8px 0;'),exit=el('button','×');exit.type='button';exit.className='city-dialogue657-close';exit.setAttribute('aria-label','施設を閉じる');
 const note=el('p',normal?'利用結果は通常セーブに保存されます。':'GM試遊専用・料金は仮設定。本編には保存されません。','font-size:11px;color:#c9ae80;margin:0 0 8px;');
 const journal=el('div',undefined,'white-space:pre-line;font-size:12px;color:#e3d4bb;border-bottom:1px solid #80694466;padding-bottom:8px;margin-bottom:8px;');journal.dataset.cityHospitalityJournal678='';
 const buttons=el('div',undefined,'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;');
 const summary=el('div',undefined,'white-space:pre-line;font-size:13px;line-height:1.5;margin:8px 0;padding:9px;border:1px solid #80694488;min-height:70px;');summary.dataset.cityHospitalitySummary678='';
 const art=el('span',undefined,'display:none;width:56px;height:56px;float:left;margin:0 9px 4px 0;background-size:400% 100%;background-repeat:no-repeat;image-rendering:pixelated;');
 const description=el('span');summary.append(art,description);
 const status=el('p',undefined,'font-size:12px;color:#e3c58e;min-height:1.3em;margin:5px 0;');status.dataset.cityHospitalityStatus678='';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const button=(txt)=>{const n=el('button',txt,'min-height:42px;font-size:13px;padding:5px;white-space:normal;line-height:1.35;');n.type='button';return n;};
 const confirm=button('実行する');confirm.dataset.cityHospitalityConfirm678='';
 const footer=el('div',undefined,'display:flex;gap:6px;clear:both;');confirm.style.flex='1';footer.append(confirm);
 panel.append(h,exit,note,journal,buttons,summary,status,footer);
 const inert=[...Array.from(screen.children).filter(n=>n!==stage),...Array.from(stage.children)].map(n=>[n,n.inert]);
 let selection,changed=false,closed=false,lastDetail=null,displayedQuote=null;
 const instant=id=>id?.startsWith('rumor:')||['story-start','story-finish','meal-start','meal-report'].includes(id);
 const show=(n,yes)=>{n.hidden=!yes;n.style.display=yes?'block':'none';};
 function render(message){
  // Normal saves replace the state and its city ledger after each operation.
  // Build the whole menu from one fresh inspection, never the initial objects.
  const view=readNormal((s,r,b)=>{
   if(!allowed(s,r,b,facility))return no('locked','施設を開き直してください。');
   const options=cityHospitalityActions678(r,facility),data=read(r);
   const id=options.some(v=>v.id===selection)?selection:options[0]?.id;
   const bread=carryingOrder714(data)?'配達用のパン 1個':'旅のパン '+data.bread+'個';
   const info='所持GOLD '+fmt(s.player.gold)+'G ／ '+bread+'\n街道情報 '+data.rumors.length+'/5'+(facility==='north_avenue'?'\n'+cityHospitalityJournal678(r):'');
   return {ok:true,options,id,info,q:cityHospitalityQuote678(s,r,b,facility,id)};
  });
  buttons.replaceChildren();
  if(!view?.ok){
   displayedQuote=null;lastDetail=null;confirm.disabled=true;show(confirm,false);
   journal.textContent='';description.textContent='';art.style.display='none';
   status.textContent=message??view?.message??'施設を開き直してください。';return;
  }
  const {options,q}=view;selection=view.id;displayedQuote=q;journal.textContent=view.info;
  for(const v of options){
   const n=button(v.label);n.dataset.cityHospitalityAction678=v.id;n.setAttribute('aria-pressed',String(v.id===selection));
   if(v.id===selection){n.style.borderColor='#f3d79b';n.style.color='#f3d79b';}
   n.addEventListener('click',()=>{if(closed||n.isConnected===false)return;selection=v.id;lastDetail=null;if(instant(v.id))execute();else render();});
   buttons.append(n);
  }
  const visible=lastDetail??q;const spec=visible.ok?cityQuestArtSpec677(visible.art):null;art.style.display=spec?'block':'none';if(spec){art.style.backgroundImage='url("'+spec.url+'")';art.style.backgroundPosition=(spec.rect[0]/192*100)+'% 0';art.setAttribute('role','img');art.setAttribute('aria-label',spec.label);}
  if(!spec){art.removeAttribute('role');art.removeAttribute('aria-label');}
  description.textContent=visible.ok?visible.title+'\n'+visible.detail+(visible.cost?'\n支払 '+fmt(visible.cost)+'G':'')+(visible.reward?'\n受取 '+fmt(visible.reward)+'G':''):visible.message;
  status.textContent=message??(q.ok?(q.affordable?(instant(selection)?'項目をタップすると記録・受注します。':'内容と料金を確認して実行してください。'):'GOLDが不足しています。'):'');
  confirm.textContent=selection==='buy'?'購入する（'+fmt(q.cost??0)+'G）':selection==='rest'?'休む（'+fmt(q.cost??0)+'G）':'パンを食べる（1個）';
  confirm.disabled=!q.ok||!q.affordable;show(confirm,!instant(selection));
 }
 function close(restore=true){if(closed)return;closed=true;doc.removeEventListener('keydown',key);panel.remove();for(const [n,v] of inert)n.inert=v;g.paused=paused;if(g.cityService662?.close===close)delete g.cityService662;if(restore){if(changed)onClose();else if(focus?.isConnected)focus.focus?.({preventScroll:true});}}
 const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}};
 g.paused=true;g.player?.setPath?.([]);g.input?.pts?.clear();if(g.input){g.input.pinch=null;g.input.drag=false;}
 for(const [n] of inert)n.inert=true;g.cityService662={close};
 function execute(){
  if(closed)return;
  const free=instant(selection);
  // Paid actions must still match the price and effects that were displayed.
  const q=free?readNormal((s,r,b)=>cityHospitalityQuote678(s,r,b,facility,selection)):displayedQuote;
  if(!q?.ok)return render();
  if(!q.affordable)return render('GOLDが不足しています。');
  const result=writeNormal((s,r,b)=>cityHospitalityApply678(s,r,b,facility,selection,q.signature));
  if(result.ok){
   changed=true;
   if(free)lastDetail=q;
   else if(normal){close(false);onClose(result);return;}
  }
  render(result.message);
 }
 confirm.addEventListener('click',()=>{if(!instant(selection)){lastDetail=null;execute();}});exit.addEventListener('click',()=>close());doc.addEventListener('keydown',key);
 stage.append(panel);render();exit.focus?.({preventScroll:true});return true;
}
