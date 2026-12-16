import {chapterProgress703,claimChapterProgress703,chapterReadiness703,guardianAdvice712} from './ChapterThreeProgress703.js';
import {guardianSummonStatus702,drawGuardianSummon702,exchangeGuardian702,GUARDIAN_SUMMON_COST702,GUARDIAN_SUMMON_RATES702,GUARDIAN_EXCHANGE_COST713,GUARDIAN_FRAGMENTS713} from './GuardianSummon702.js';
import {createCityGround667,drawCityGround667,cityBuilding650,cityProp650,cityQuestArtSpec677} from './CityArt650.js?v=city650';
import {cityRememberPosition649,cityContact649,cityTarget649,cityInteract649,cityDistrict649,cityJournal680,cityMapMarkup649,cityQuestDestinations682,cityQuestMarkers682,cityRegionalContext687,cityRegionalProgress687} from './CityWorld649.js?v=city649';

export {openCityWorkshop661} from './CityWorkshop661.js';
export {openCityService662,cityApplyFixtureReward677} from './CityServices662.js';
export {openCityHospitality678,cityHospitalityActionLabel678} from './CityHospitality678.js?v=3.1.349-build678';

import {ELVARD681,cityGuardianStatus681,cityGuardianPreview681} from './CityGuardian681.js';
import {REGIONAL_TRIALS686,regionalTrialStatus686,regionalTrialPreview686,defenseBrief690} from './RegionalTrials686.js';
import {ROYAL_INTRO691,royalCampaignStatus691,canBeginRoyalCampaign691,royalEndingPages691,completeRoyalEnding691,royalStoryCast692,royalAftermathJournal700,royalDeparturePages700,completeRoyalDeparture700,reportRoyalRelief701} from './RoyalCampaign691.js';

// City-only presentation; keep Chapters I/II and the native exploration engine intact.
const CITY_CONTROL_STRIP652 = `
#app .explore-screen.city-layout657[data-scenery="city-aurecia649"]{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto auto auto minmax(0,1fr) auto!important;gap:4px!important;min-height:0!important;max-height:none!important;width:100%!important;max-width:none!important;margin:0!important;padding:4px!important;box-sizing:border-box!important;overflow:hidden!important;}
#app .city-layout657>.v2-screen-hud{grid-row:1!important;position:relative!important;display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:2px!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;padding:5px 8px!important;box-sizing:border-box!important;}
#app .city-layout657 .v2-hud-title{position:static!important;inset:auto!important;transform:none!important;width:auto!important;max-width:none!important;min-width:0!important;margin:0!important;padding:0!important;text-align:left!important;}
#app .city-layout657 .v2-hud-title small{display:none!important;}
#app .city-layout657 .v2-hud-title h1{font-size:clamp(13px,4vw,17px)!important;line-height:1.2!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;margin:0!important;padding:0!important;}
#app .city-layout657 .v2-hud-resources{position:static!important;inset:auto!important;transform:none!important;display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:2px!important;width:100%!important;min-width:0!important;max-width:none!important;height:auto!important;min-height:0!important;margin:0!important;padding:2px 0!important;}
#app .city-layout657 .v2-hud-resources>span{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:center!important;gap:3px!important;min-width:0!important;width:auto!important;height:23px!important;min-height:0!important;margin:0!important;padding:0!important;overflow:hidden!important;}
#app .city-layout657 .v2-hud-resources>span i,#app .city-layout657 .v2-hud-resources>span img{width:14px!important;height:14px!important;min-width:0!important;object-fit:contain!important;}
#app .city-layout657 .v2-hud-resources>span>b{font-size:clamp(9px,2.75vw,12px)!important;line-height:1!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;}
#app .city-layout657>.explore-command-header{grid-row:2!important;display:grid!important;grid-template-columns:minmax(0,1fr) 44px 44px 44px!important;gap:3px!important;align-items:center!important;min-height:0!important;height:auto!important;margin:0!important;padding:0!important;}
#app .city-layout657 #exploreCombatPower{display:none!important;}
#app .city-layout657 [data-ch2-help]{position:static!important;display:flex!important;align-items:center!important;justify-content:flex-start!important;min-width:0!important;min-height:44px!important;height:44px!important;max-height:44px!important;padding:3px 7px!important;margin:0!important;overflow:hidden!important;text-align:left!important;}
#app .city-layout657 [data-ch2-help]>div{min-width:0!important;width:100%!important;display:block!important;}
#app .city-layout657 [data-ch2-help] small:first-of-type,#app .city-layout657 [data-ch2-help] b,#app .city-layout657 [data-ch2-help] i{display:none!important;}
#app .city-layout657 [data-ch2-help] small:last-of-type{display:block!important;font-size:clamp(10px,3.1vw,13px)!important;line-height:1.25!important;color:#ead9b2!important;white-space:normal!important;overflow-wrap:anywhere!important;margin:0!important;}
#app .city-layout657 .explore-command-header :is(#miniMapToggle,#toggleExplorePartyHud,#resourceHelp){position:static!important;inset:auto!important;transform:none!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:1px!important;box-sizing:border-box!important;width:44px!important;min-width:44px!important;max-width:44px!important;height:44px!important;min-height:44px!important;max-height:44px!important;padding:2px!important;margin:0!important;font-size:11px!important;line-height:1.1!important;touch-action:manipulation!important;}
#app .city-layout657 #miniMapToggle{flex-direction:column!important;}
#app .city-layout657 #miniMapToggle .home-pixel-icon{width:16px!important;height:16px!important;}
#app .city-layout657 #miniMapToggle b{font-size:10px!important;}
#app .city-layout657 #toggleExplorePartyHud{flex-direction:column!important;}
#app .city-layout657 #toggleExplorePartyHud span,#app .city-layout657 #toggleExplorePartyHud b{font-size:10px!important;}
#app .city-layout657 #resourceHelp{font-size:15px!important;background:linear-gradient(180deg,#403021,#231b13)!important;border:1px solid #a88a53!important;color:#f5e0b1!important;}
#app .city-layout657 [data-ch2-help] small:last-of-type{white-space:pre-line!important;font-size:clamp(9px,2.8vw,12px)!important;}
#app .city-layout657 .city-main-pulse682{animation:cityQuestPulse682 1.35s ease-in-out infinite;}
@keyframes cityQuestPulse682{0%,100%{opacity:.18}50%{opacity:.72}}
@media(prefers-reduced-motion:reduce){#app .city-layout657 .city-main-pulse682{animation:none;opacity:.36}}
#app .city-layout657 .city-journal680 .city-quest-map-link682{display:block;min-height:36px;margin:6px 0 0;width:100%;font-size:12px;}
#app .city-layout657>.explore-party-hud{grid-row:3!important;grid-template-rows:auto!important;min-height:0!important;height:auto!important;max-height:27vh!important;margin:0!important;padding:0!important;overflow:auto!important;}
#app .city-layout657.party-hud-collapsed>.explore-party-hud{display:none!important;}
#app .city-layout657:not(.party-hud-collapsed)>.explore-party-hud{display:grid!important;}
#app .city-layout657:not(.party-hud-collapsed) .explore-party-strip{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;min-height:0!important;}
#app .city-layout657>.explore-stage{grid-row:4!important;position:relative!important;align-self:stretch!important;min-width:0!important;width:100%!important;min-height:0!important;height:100%!important;max-height:none!important;box-sizing:border-box!important;margin:0!important;padding:0!important;overflow:hidden!important;}
#app .city-layout657 .explore-stage #gameCanvas{position:absolute!important;inset:0 0 auto 0!important;width:100%!important;height:calc(100% - var(--city-nav-inset653, 0px))!important;min-height:0!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;display:block!important;touch-action:none!important;}
#app .city-layout657 .explore-stage-tools,#app .city-layout657 .explore-run-clock,#app .city-layout657 #miniMap[hidden],#app .city-layout657 .explore-version{display:none!important;}
#app .city-layout657>.explore-nav{grid-row:5!important;position:relative!important;inset:auto!important;transform:none!important;width:100%!important;min-width:0!important;height:auto!important;min-height:0!important;max-height:none!important;box-sizing:border-box!important;margin:0!important;padding:0!important;z-index:10!important;}
#app .city-layout657>.explore-nav button{height:48px!important;min-height:44px!important;max-height:52px!important;margin:0!important;padding:2px!important;}
#app .city-layout657 .city-dialogue657{position:absolute!important;z-index:30!important;left:6px!important;right:6px!important;bottom:6px!important;display:block!important;max-height:calc(100% - 12px);overflow:auto;box-sizing:border-box;padding:12px 12px 9px;background:linear-gradient(145deg,#211b16f7,#100f0efc);border:1px solid #c9aa6b;box-shadow:0 0 0 2px #332a1b,0 5px 18px #0008;color:#f5e9d3;border-radius:4px;touch-action:manipulation;}
#app .city-layout657 .city-focus677{position:absolute;z-index:15;left:50%;bottom:9px;transform:translateX(-50%);max-width:calc(100% - 20px);padding:5px 12px;border:1px solid #bda16a;border-radius:4px;background:#181410ed;color:#f4dbab;font:700 12px/1.35 serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;}
#app .city-layout657 .city-focus677[hidden]{display:none!important;}
#app .city-layout657 .city-quest-art677{float:left;width:clamp(60px,20vw,84px);aspect-ratio:1;margin:4px 10px 4px 0;background-repeat:no-repeat;background-size:400% 100%;image-rendering:pixelated;border:1px solid #947c5277;background-color:#272017;border-radius:4px;}
#app .city-layout657 .city-dialogue657-advance:after{content:"";display:block;clear:both;}
#app .city-layout657 .city-dialogue657:before{content:"";position:absolute;inset:4px;border:1px solid #8d744b66;pointer-events:none;}
#app .city-layout657 .city-dialogue657-name{position:relative;display:block;padding:0 40px 7px 0;color:#f6d8a0;font-family:serif;font-size:16px;font-weight:700;line-height:1.2;border-bottom:1px solid #947c5266;}
#app .city-layout657 .city-dialogue657-advance{position:relative!important;display:block!important;width:100%!important;min-height:0!important;height:auto!important;max-height:none!important;margin:0!important;padding:7px 0 0!important;border:0!important;background:none!important;box-shadow:none!important;color:inherit!important;text-align:left!important;touch-action:manipulation!important;}
#app .city-layout657 .city-dialogue657-body{display:block;min-height:3.4em;font-size:clamp(13px,3.7vw,16px);line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;}
#app .city-layout657 .city-dialogue657-hint{display:block;margin-top:5px;text-align:right;font-size:10px;color:#d0b88b;}
#app .city-layout657 .city-dialogue-backdrop679{position:absolute;inset:0;z-index:29;pointer-events:auto;touch-action:manipulation;background:transparent;}
#app .city-layout657 .city-dialogue657 button:not(.city-dialogue657-advance):not(.city-dialogue657-close){background:linear-gradient(180deg,#403021,#231b13)!important;border:1px solid #a88a53!important;border-radius:4px!important;color:#f5e0b1!important;box-shadow:inset 0 0 0 2px #221a13,0 2px 5px #0006!important;text-shadow:0 1px 2px #000!important;}
#app .city-layout657 .city-dialogue657 button:not(.city-dialogue657-advance):not(.city-dialogue657-close):disabled{opacity:.45!important;}
#app .city-layout657 .city-dialogue657-close{position:absolute!important;z-index:1!important;right:5px!important;top:5px!important;display:grid!important;place-items:center!important;width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;padding:0!important;margin:0!important;border:0!important;background:transparent!important;box-shadow:none!important;color:#d8c298!important;font-size:18px!important;}
`;
export function cityNavInset653(stageHeight,canvasTop,navTop,viewportBottom){
 const limit=Math.min(Number.isFinite(navTop)?navTop:Infinity,Number.isFinite(viewportBottom)?viewportBottom:Infinity);
 return Math.max(0,Math.ceil(stageHeight-56-Math.max(1,limit-canvasTop-32)));
}
// A wider outdoor view reveals nearby streets and shop fronts; preserve the
// indoor framing and the existing user-controlled zoom on resize.
export function cityInitialZoom675(width,tile,indoors){
 return Math.max(.25,Math.min(1.25,width/(tile*(indoors?13:17))));
}
export function cityCanvasSize652(rect,dpr=1){
 const ratio=Math.min(2,Math.max(1,Number(dpr)||1));
 return {width:Math.max(1,Math.round(rect.width*ratio)),height:Math.max(1,Math.round(rect.height*ratio)),ratio};
}

export function cityCanvasClip657(stageHeight,canvasTop,navTop,viewportBottom){
 const limit=Math.min(Number.isFinite(navTop)?navTop:Infinity,Number.isFinite(viewportBottom)?viewportBottom:Infinity);
 return Math.max(0,Math.ceil(stageHeight-Math.max(1,limit-canvasTop)));
}
export function installCityLayout657(screen,cityName='中央都市アウレシア'){
 if(!screen||screen.dataset.scenery!=='city-aurecia649')return false;
 const command=screen.querySelector('.explore-command-header'),map=screen.querySelector('#miniMapToggle'),party=screen.querySelector('#toggleExplorePartyHud'),help=screen.querySelector('#resourceHelp');
 if(!command||!map||!party||!help)return false;
 screen.classList.add('city-layout657');
 const title=screen.querySelector('.v2-hud-title h1');if(title)title.textContent=cityName;
 const mapText=map.querySelector('b');if(mapText)mapText.textContent='地図';map.setAttribute('aria-label','都市の地図');
 const partyText=party.querySelector('span');if(partyText)partyText.textContent='部隊';party.setAttribute('aria-label','部隊状況を切り替える');
 help.setAttribute('aria-label','都市探索の遊び方');
 command.append(map,party,help);
 screen.querySelector('#exploreAutoToggle')?.remove();
 const mini=screen.querySelector('#miniMap');if(mini)mini.hidden=true;
 return true;
}
// Shared city-only book and map panel; reuses the native paused UI lifecycle.
export function openCityJournal680(g,run,initial='quests',{state,boot,createMonster,speciesFor,createEquipment,createMagicCircleInstance,statsFor,mpFor,skillsFor,onSummonChange=()=>{},normal=null}={}){
 const stage=g?.canvas?.closest('.explore-stage'),screen=stage?.closest('.city-layout657');
 if(!g?.city649||!g.running||!stage||!screen||!run||g.cityDialogue657||g.cityWorkshop661||g.cityService662)return false;
 const doc=stage.ownerDocument,focus=doc.activeElement,paused=g.paused;
 const el=(tag,value,css)=>{const n=doc.createElement(tag);if(value!==undefined)n.textContent=value;if(css)n.style.cssText=css;return n;};
 const panel=el('section',undefined,'padding:13px!important;max-height:calc(100% - 12px);overflow:auto;overscroll-behavior:contain;touch-action:pan-y;line-height:1.5;');
 panel.className='city-dialogue657 city-journal680';panel.dataset.cityJournal680='';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','冒険手帳');
 const title=el('h2','冒険手帳','margin:0 45px 8px 0;font:700 19px serif;color:#f6d8a0;'),exit=el('button','×');exit.type='button';exit.className='city-dialogue657-close';exit.setAttribute('aria-label','冒険手帳を閉じる');
 const tabs=el('div',undefined,'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:5px 0 10px;'),content=el('div');content.dataset.cityJournalContent680='';
 const sections={quests:'依頼',roads:'守護者・街道',discoveries:'発見',map:'地図・遊び方'};
 const progress=()=>normal?normal.inspect((s,r,b)=>chapterProgress703(s,r,b)):chapterProgress703(state,run,boot);
 if(progress()?.rows)sections.preparation='戦備・攻略報酬';
 const summonInfo=()=>normal?normal.inspect((s,r,b)=>guardianSummonStatus702(s,r,b)):guardianSummonStatus702(state,run,boot);
 if(summonInfo()?.available)sections.summon='五護神召喚';
 let selected=Object.hasOwn(sections,initial)?initial:'quests',closed=false,overview=false,mapFocus=null,summonDirty=false,summonBusy=false,summonResults=[],summonNotice='',progressNotice='';
 // The journal pauses walking. Keep one destination snapshot until it closes.
 const j=cityJournal680(run),destinations=cityQuestDestinations682(run,j);
 const room=cityRegionalContext687(run)?.room??run.interiorId;
 const selectedDestination=d=>mapFocus===d.id||(mapFocus?.id===d.id&&mapFocus.target===d.target);
 const tile=(head,detail,art,portrait,questId=null)=>{
  const a=el('article',undefined,'border:1px solid #80694488;padding:8px;margin:5px 0;overflow:hidden;min-height:34px;');
  const spec=cityQuestArtSpec677(art);
  if(portrait){const img=el('img',undefined,'float:left;width:64px;height:64px;object-fit:contain;margin:0 8px 3px 0;');img.src=portrait;img.alt='';a.append(img);}
  else if(spec){const img=el('span',undefined,'float:left;width:44px;height:44px;margin:0 8px 3px 0;image-rendering:pixelated;background-size:400% 100%;background-repeat:no-repeat;background-image:url("'+spec.url+'");background-position:'+(spec.rect[0]/192*100)+'% 0;');img.setAttribute('aria-hidden','true');a.append(img);}
  a.append(el('strong',head,'font-size:14px;color:#f6d8a0;display:block;'),el('div',detail,'font-size:12px;color:#e7dac5;white-space:pre-line;overflow-wrap:anywhere;'));
  if(questId&&destinations.some(d=>d.id===questId)){
   const b=el('button','地図で目的地を確認');b.type='button';b.className='city-quest-map-link682';b.dataset.cityQuestLocate682=questId;
   b.addEventListener('click',()=>{mapFocus=questId;overview=false;selected='map';render();panel.scrollTop=0;});
   a.append(b);
  }
  content.append(a);
 };
 const heading=(text)=>content.append(el('h3',text,'font:700 14px serif;color:#d9bf8c;margin:10px 0 5px;'));
 const render=()=>{
  tabs.replaceChildren();content.replaceChildren();
  for(const [id,label] of Object.entries(sections)){const b=el('button',label,'min-height:40px;font-size:13px;padding:4px;');b.type='button';b.dataset.cityJournalTab680=id;b.setAttribute('aria-pressed',String(id===selected));if(id===selected)b.style.outline='2px solid #e5c58c';b.addEventListener('click',()=>{selected=id;mapFocus=null;overview=false;render();panel.scrollTop=0;});tabs.append(b);}
  panel.dataset.cityJournalSection680=selected;
  if(selected==='preparation'){
   const p=progress();if(!p?.rows)return;
   const prepare=s=>chapterReadiness703(s,{statsFor,mpFor,skillsFor}),prep=normal?normal.inspect(prepare):prepare(state);
   heading('第三章・攻略記録');
   tile('自由攻略の進捗','守護者 '+p.guardians+'/5 ／ 地域ボス '+p.regions+'/5\n国王軍の決着 '+(p.finale?'記録済み':'未到達')+' ／ 勝利 '+(p.won?'達成':'未達成')+'\n温存守護者 '+p.support+'/5（援軍）'+(p.citizens?'\n市民調査 '+p.citizens.seen+'/'+p.citizens.total+'・救護連絡 '+p.citizens.relief+'人':''),'banner');
   if(prep?.rows){
    heading('現在の戦備');
    tile('編成 '+prep.count+'/4・生存 '+prep.alive+'体','平均HP '+prep.hp+'% ／ 平均MP '+prep.mp+'%\n生存中の仲間の通常攻撃と装備中の技\n炎 '+prep.coverage.fire+'体・雷 '+prep.coverage.lightning+'体・光 '+prep.coverage.light+'体・闇 '+prep.coverage.dark+'体\n物理 '+prep.counters.physical+'体・魔法 '+prep.counters.magic+'体','ledger');
    for(const m of prep.rows)tile(m.name,'Lv.'+m.level+' ／ HP '+(m.alive&&!m.hp?'1%未満':m.hp+'%')+' ／ MP '+m.mp+'%','ledger');
    tile('攻略の助言',prep.hints.join('\n')+'\n守護者を倒す順序は自由。召喚は必須ではありません。','ledger');
   }
   heading('初回攻略報酬・魔晶石');
   tile('獲得済み '+p.received+' / '+p.total,'未受領 '+p.available+'個。再戦で同じ報酬は増えません。','banner');
   const claim=el('button',p.available?'未受領報酬をまとめて受け取る（'+p.available+'個）':'現在受け取れる報酬はありません','display:block;width:100%;min-height:48px;background:#382b1b;color:#f6e1b8;border:1px solid #c8a369;');claim.type='button';claim.dataset.chapterReward703='';claim.disabled=!p.available;
   bindCityFreshActivation684(claim,()=>{if(closed||claim.disabled||!claim.isConnected)return;const v=normal?normal.act((s,r,b)=>claimChapterProgress703(s,r,b)):claimChapterProgress703(state,run,boot);if(normal&&v.ok){summonDirty=true;close();return;}progressNotice=v.ok?'魔晶石 '+v.amount+'個を受け取った。':'報酬を受け取れませんでした。';if(v.ok)summonDirty=true;render();});content.append(claim);
   if(progressNotice)content.append(el('p',progressNotice,'font-size:13px;color:#f0d9a0;'));
   for(const v of p.rows)tile(v.title,'魔晶石 '+v.value+'個 ／ '+(v.claimed?'受領済み':v.ready?'受領可能':'未達成'),'ledger');
  }else if(selected==='summon'){
   const info=summonInfo(),deps={createMonster,speciesFor,createEquipment,createMagicCircleInstance,statsFor,mpFor};
   if(!info?.entries)return;
   const runAction=action=>{if(closed||summonBusy)return;summonBusy=true;try{const result=action();if(result.ok){summonDirty=true;summonResults=result.results;summonNotice='獲得しました。編成・装備・魔法陣から確認できます。';}else{summonResults=[];summonNotice=({locked:'解禁条件を確認してください。',crystals:'魔晶石が不足しています。',full:'魔物・装備・魔法陣の所持枠に空きを作ってください。',short:'交換に必要な証・欠片が足りません。',invalid:'召喚を確定できませんでした。魔晶石は消費されていません。'})[result.reason]??'召喚できませんでした。';}}finally{summonBusy=false;}render();};
   const rates=GUARDIAN_SUMMON_RATES702,exchange=GUARDIAN_EXCHANGE_COST713,fragments=GUARDIAN_FRAGMENTS713;
   const rounded=Number(info.perGuardianRate.toFixed(2)),odds=(rounded===info.perGuardianRate?'':'約')+rounded+'%';
   const fmt=n=>Number(n).toLocaleString('ja-JP');
   tile((normal?'':'試遊限定・')+'五護神召喚　解禁 '+info.unlockedCount+'/'+info.entries.length+'体',
    '魔晶石 '+fmt(info.crystals)+'個 ／ 累計 '+fmt(info.draws)+'回\n召喚の証 '+fmt(info.tickets)+' / '+exchange+'枚（1回につき1枚）','banner');
   content.append(el('p','守護者 合計'+rates.guardian+'% ／ 解禁済み1体あたり'+odds+'\n専用装備 '+rates.equipment+'%・魔法陣 '+rates.circle+'%・契約欠片 '+rates.fragment+'%・育成素材 '+rates.training+'%\n欠片は'+fragments.draw+'個。契約済みの守護者は欠片'+fragments.duplicate+'個に変換。\n10回召喚も同じ確率。確定枠なし。','white-space:pre-line;color:#e4ceaa;font-size:12px;line-height:1.5;margin:7px 0;'));
   const pulls=el('div',undefined,'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;');
   for(const n of [1,10]){
    const cost=n*GUARDIAN_SUMMON_COST702,balance=info.crystals-cost;
    const b=el('button',n+'回召喚 / 💎'+fmt(cost),'min-height:54px;background:#382b1b;color:#f6e1b8;border:1px solid #c8a369;padding:5px 2px;font-size:13px;line-height:1.4;white-space:normal;overflow-wrap:anywhere;font-weight:bold;');
    b.type='button';b.dataset.guardianSummon702=String(n);b.disabled=!info.available||balance<0;
    if(b.disabled)b.style.setProperty('opacity','.72','important');
    b.append(el('small',(balance<0?'不足 ':'召喚後 ')+fmt(Math.abs(balance))+'個','display:block;font-size:12px;font-weight:normal;'));
    bindCityFreshActivation684(b,()=>{if(b.disabled||!b.isConnected)return;runAction(()=>normal?normal.summon(n):drawGuardianSummon702(state,run,boot,n,deps));});
    pulls.append(b);
   }
   content.append(pulls);
   if(summonNotice)content.append(el('p',summonNotice,'color:#e8d7af;line-height:1.5;font-size:13px;'));
   if(summonResults.length){heading('召喚結果');for(const x of summonResults)tile(x.name+(x.level?' Lv.'+x.level:''),({guardian:'神話・守護者加入',equipment:'深淵・専用装備',circle:'専用魔法陣',fragment:'契約欠片',training:'育成素材'})[x.kind],'ledger',x.asset);}
   heading('守護者の契約');
   for(const x of info.entries){const row=el('article',undefined,'border:1px solid #80694488;padding:8px;margin:6px 0;overflow:hidden;');const img=el('img',undefined,'float:left;width:64px;height:64px;object-fit:contain;margin:0 8px 3px 0;image-rendering:pixelated;');img.src=x.asset;img.alt='';row.append(img,el('strong',x.name,'font-size:14px;color:#f6d8a0;display:block;'),el('div',!x.unlocked?'未解禁・試練に勝利すると解放':x.owned?'契約済み・欠片 '+fmt(x.fragments)+'個':'排出対象・契約欠片 '+fmt(x.fragments)+' / '+exchange+'個','font-size:12px;color:#e7dac5;'));
    if(x.unlocked&&!x.owned)for(const [kind,label,ready] of [['ticket','証'+exchange+'枚で契約',info.tickets>=exchange],['fragment','欠片'+exchange+'個で契約',x.fragments>=exchange]]){const b=el('button',label,'min-height:44px;margin:4px 2px;background:#382b1b;color:#f6e1b8;border:1px solid #c8a369;');b.type='button';b.dataset.guardianExchange702=x.id+':'+kind;b.disabled=!ready;bindCityFreshActivation684(b,()=>{if(b.disabled||!b.isConnected)return;runAction(()=>normal?normal.exchangeGuardian(x.id,kind):exchangeGuardian702(state,run,boot,x.id,kind,deps));});row.append(b);}content.append(row);
   }
   content.append(el('p',normal?'召喚結果と消費魔晶石は一括保存されます。街の確定報酬も引き続き入手できます。':'GM試遊を終了すると獲得物・召喚記録は破棄されます。街の確定報酬も引き続き入手できます。','font-size:12px;color:#c7b69a;line-height:1.5;'));
  }else if(selected==='quests'){
   if(j.past?.active){
    tile('第4章・序幕　旧世界','旧魔王軍の砦を自由に探索できる。発見 '+j.past.found+'/'+j.past.total+' ／ 保護された住民 '+j.past.protected+'/3。元の歴史や育成データは変わらない。','banner');
    for(const d of destinations)tile(d.title,d.kind==='main'?'旧魔王軍と話す':'任意・探索','ledger',null,d.id);
    return;
   }
   if(cityRegionalProgress687(run))tile(cityRegionalProgress687(run).name,'施設を訪ね、任意依頼や隠された力を探す。帰還は自由。','ledger',null,'return-aurecia');
   else tile('メイン・守護者の試練',j.road.next+'\n守護者情報 '+j.road.count+'/5','ledger',null,'main');
   if(!cityRegionalProgress687(run))tile('任意・旅立ちの記録',j.road.storyNext+'\n街道情報 '+j.road.rumors+'/5','ledger',null,'story');
   if(sections.preparation)tile('戦備・攻略報酬','HP・MP、属性構成と初回攻略報酬を戦備タブで確認できます。','banner');
   if(sections.summon)tile('五護神召喚','守護者の試練で解放済み。上部の五護神召喚タブから利用できます。','banner');
   if(!cityRegionalProgress687(run)&&!j.finale.ending)tile('任意・国王軍総攻撃','中央広場の防衛隊長へ。5部隊＋国王。開戦は自分で選べる。\n温存守護者 '+j.defense.count+'/5','banner',null,'defense690');
   if(j.aftermath){heading('市民の所在記録');tile('確認 '+j.aftermath.seen+'/'+j.aftermath.total,'姿が変わっていても同じ住民です。調査は任意。\n救護連絡 '+j.aftermath.relief+'人 ／ 連絡待ち '+j.aftermath.pending+'人','ledger');for(const d of j.aftermath.rows)tile(d.name??'未確認の住民',d.place+' ／ '+(d.status==='changed'?(d.relief?'変異・救護連絡済み':'変異・生存'):d.status==='missing'?'所在不明・手掛かりあり':d.status==='protected'?'旧世界で保護・生存確認':d.status==='evacuated'?'避難済み':'未確認'),'ledger',null,'citizen701:'+d.id);}
   heading('進行中 '+j.active.length+'件');if(!j.active.length)tile('まだ依頼を受けていない','街の住民や気になる物を調べてみよう。');for(const q of j.active)tile(q.title,q.next,q.art,null,q.id);
   heading('完了 '+j.complete.length+'件');for(const q of j.complete)tile(q.title,q.next,q.art);
  }else if(selected==='roads'){
   tile('旅立ちの準備',j.road.next+'\n情報登録 '+j.road.count+'/5','ledger');
   for(const v of j.road.routes)tile(v.gate+'・'+v.city,v.guardian+'\n'+(v.briefed?'記録済み ／ '+v.role+'\n'+v.trial:v.known?'酒場の情報あり・門で確認':'酒場で情報を確認')+'\n'+(v.trialStatus==='cleared'?'試練クリア済み・再戦可能／'+v.city+'へ通行可能':v.trialStatus==='ready'?v.gate+'で自由に挑戦可能／撃破で'+v.city+'解放':v.trialStatus==='locked'?'現在は挑戦できない':'戦闘・通行は開発中'),'banner',v.portrait);
  }else if(selected==='discoveries'){
   if(j.past?.visits){tile('旧世界の探索記録','訪問 '+j.past.visits+'回 ／ 発見 '+j.past.found+'/'+j.past.total+' ／ 保護確認 '+j.past.protected+'/3','banner');for(const d of j.past.discoveries)tile(d.title,'旧世界で確認','ledger');}
   if(j.historyRegion){tile('ヴァルディアの探索記録','発見 '+j.historyRegion.discoveries.length+'/4 ／ 施設 '+j.historyRegion.entered+'/3 ／ 訪問 '+j.historyRegion.visits+'回','ledger');for(const d of j.historyRegion.discoveries)tile(d.title,d.place,d.art);}
   if(j.trade){tile('メルカディアの探索記録','発見 '+j.trade.discoveries.length+'/4 ／ 施設 '+j.trade.entered+'/3 ／ 訪問 '+j.trade.visits+'回','ledger');for(const d of j.trade.discoveries)tile(d.title,d.place,d.art);}
   if(j.mine){tile('グランベルの探索記録','発見 '+j.mine.discoveries.length+'/4 ／ 施設 '+j.mine.entered+'/3 ／ 訪問 '+j.mine.visits+'回','ledger');for(const d of j.mine.discoveries)tile(d.title,d.place,d.art);}
   if(j.harbor){tile('リヴェリアの探索記録','発見 '+j.harbor.discoveries.length+'/4 ／ 施設 '+j.harbor.entered+'/3 ／ 訪問 '+j.harbor.visits+'回','water');for(const d of j.harbor.discoveries)tile(d.title,d.place,d.art);}
   if(j.forest){tile('フィルネアの探索記録','発見 '+j.forest.discoveries.length+'/3 ／ 施設 '+j.forest.entered+'/3 ／ 訪問 '+j.forest.visits+'回','leaf');for(const d of j.forest.discoveries)tile(d.title,d.place,d.art);}
   if(j.regionalMemories697.length||cityRegionalProgress687(run)){tile('周辺都市の隠し記録','発見 '+j.regionalMemories697.length+'/5','ledger');for(const d of j.regionalMemories697)tile(d.title,d.place,d.art);}
   tile('街の探索記録','発見 '+j.found+'/'+j.total+' ／ 木札 '+j.tokens+'/3\n家具・景観 '+j.inspected+'件 ／ 区画 '+j.visited+'/25'+(j.tokenHint?'\n'+j.tokenHint:''),'medallion');
   if(!j.discoveries.length)tile('まだ発見はありません','街を自由に歩いてみよう。');for(const d of j.discoveries)tile(d.title,d.place,d.art);
  }else{
   if(room){
    const choices=el('div',undefined,'display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:7px;');
    for(const [label,whole] of [['現在の建物',false],['街全体',true]]){const b=el('button',label,'min-height:36px;font-size:12px;');b.type='button';b.dataset.cityMapScope682=whole?'overview':'room';b.setAttribute('aria-pressed',String(overview===whole));b.addEventListener('click',()=>{overview=whole;render();});choices.append(b);}content.append(choices);
   }
   const chosen=mapFocus?destinations.filter(selectedDestination):[];
   if(chosen.length){
    const outside=room&&!overview&&chosen.every(d=>d.room!==room);
    const label=chosen.length===1?chosen[0].title:'目的地 '+chosen.length+'か所';
    const hint=el('p',(outside?'まず建物の出口へ → ':'')+label,'font-size:13px;font-weight:bold;line-height:1.5;margin:6px 0;color:#f4d79b;');
    hint.dataset.cityRoute714='';hint.setAttribute('role','status');content.append(hint);
   }
   const map=el('div');map.innerHTML=cityMapMarkup649(run,{overview,focus:mapFocus});const svg=map.querySelector('svg');if(svg)svg.style.cssText='display:block;width:100%;max-height:52vh;margin:auto;';content.append(map);
   if(destinations.length){
    const list=el('div',undefined,'border-top:1px solid #80694488;padding-top:6px;');
    const header=el('strong','次の目的地','font-size:14px;color:#f6d8a0;');list.append(header);
    for(const d of destinations){
     const b=el('button',(d.kind==='main'?'！ ':'● ')+d.title,'display:block;text-align:left;width:100%;min-height:36px;margin:4px 0;font-size:12px;');
     b.type='button';b.dataset.cityQuestDestination682=d.id;b.dataset.cityRouteTarget714=d.target;
     b.setAttribute('aria-pressed',String(selectedDestination(d)));
     if(selectedDestination(d))b.style.outline='2px solid #e5c58c';
     b.addEventListener('click',()=>{mapFocus={id:d.id,target:d.target};overview=false;render();panel.scrollTop=0;});list.append(b);
    }
    content.append(list);
   }else content.append(el('p','現在、案内できるメイン・サブクエストはありません。','font-size:12px;color:#d0c1a5;'));
   tile('探索と施設','地面をタップして移動。入口に触れて入る。住民・家具をタップして調査。会話内タップで次へ、通常会話は外側タップでスキップ。\n工房：スロット解放・累進強化。両替所：通貨交換。宿屋・パン屋・酒場・雑貨屋・育て屋：旅支度。','ledger');
  }
 };
 const inert=[...Array.from(screen.children).filter(n=>n!==stage),...Array.from(stage.children)].map(n=>[n,n.inert]);
 const close=(restore=true)=>{if(closed)return;closed=true;doc.removeEventListener('keydown',key);panel.remove();for(const [n,v] of inert)n.inert=v;g.paused=paused;if(g.cityService662?.close===close)delete g.cityService662;if(restore&&focus?.isConnected)focus.focus?.({preventScroll:true});if(restore&&summonDirty)onSummonChange();};
 const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}};
 g.paused=true;g.player?.setPath?.([]);g.input?.pts?.clear();if(g.input){g.input.pinch=null;g.input.drag=false;}
 for(const [n] of inert)n.inert=true;g.cityService662={close};exit.addEventListener('click',()=>close());doc.addEventListener('keydown',key);
 panel.append(title,exit,tabs,content);stage.append(panel);render();exit.focus?.({preventScroll:true});return true;
}
// The pointerup on the map can create a panel synchronously. A following
// compatibility click is not an intentional button press. Keyboard and
// assistive technology activation (detail 0) still work.
export function bindCityFreshActivation684(button,action){
 let pointer=null,armed=false;
 button.addEventListener('pointerdown',e=>{armed=false;pointer=e.isPrimary===false||e.button>0?null:{id:e.pointerId,x:e.clientX,y:e.clientY};});
 button.addEventListener('pointerup',e=>{armed=Boolean(pointer&&pointer.id===e.pointerId&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<=18);pointer=null;});
 button.addEventListener('pointercancel',()=>{pointer=null;armed=false;});
 button.addEventListener('click',e=>{const ok=armed||e.detail===0;armed=false;pointer=null;if(!ok){e.preventDefault();e.stopPropagation();return;}action(e);});
}
// Guardian confirmation and result share the town's dark gold panel.
export function openCityGuardian681(g,{state,run,boot,statsFor,mpFor,skillsFor,onFight=()=>false,onTravel=null,onReward=null,onRoyalCampaign=null,guardianId='elvard',result=null,normal=false,onNormalChange=()=>{}}={}){
 const stage=g?.canvas?.closest('.explore-stage'),screen=stage?.closest('.city-layout657');
 if(!g?.city649||!g.running||!stage||!screen||g.cityDialogue657||g.cityWorkshop661||g.cityService662)return false;
 const isElvard=guardianId==='elvard',def=isElvard?ELVARD681:REGIONAL_TRIALS686[guardianId];if(!def)return false;
 const status=isElvard?cityGuardianStatus681(state,run,boot):regionalTrialStatus686(state,run,boot,guardianId);
 if(!['ready','cleared'].includes(status.status))return false;
 const preview=isElvard?cityGuardianPreview681(state,run,{boot,statsFor,mpFor}):regionalTrialPreview686(state,run,{boot,statsFor,mpFor,id:guardianId}),doc=stage.ownerDocument,focus=doc.activeElement,paused=g.paused;
 const el=(tag,txt,css)=>{const n=doc.createElement(tag);if(txt!==undefined)n.textContent=txt;if(css)n.style.cssText=css;return n;};
 const panel=el('section',undefined,'padding:12px!important;max-height:calc(100% - 12px);overflow:auto;overscroll-behavior:contain;touch-action:pan-y;line-height:1.45;');
 panel.className='city-dialogue657 city-guardian681';panel.dataset.cityGuardian681='';panel.dataset.regionalTrial686=guardianId;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',def.name);
 const title=el('h2',result?def.title+'・結果':def.title,'margin:0 45px 6px 0;font:700 18px serif;color:#f6d8a0;'),exit=el('button','×');exit.type='button';exit.className='city-dialogue657-close';exit.setAttribute('aria-label','守護者画面を閉じる');
 const hero=el('div',undefined,'position:relative;text-align:center;padding:6px 0 8px;background:radial-gradient(ellipse at 50% 47%,#46533b88,#17191244 55%,#100f0c 85%);border:1px solid #80694488;');
 const img=el('img',undefined,'display:block;width:min(100%,200px);height:clamp(110px,23vh,172px);object-fit:contain;image-rendering:pixelated;margin:auto;');img.src=def.asset;img.alt=def.name;img.dataset.cityGuardianArt681='';hero.append(img,el('strong',def.name,'font:700 17px serif;color:#e8d4a8;display:block;'),el('div',def.theme??'森羅の守護者 ／ 土・毒','font-size:12px;color:#c7d2a6;'));
 const detail=el('div',undefined,'padding:7px;border:1px solid #80694466;margin:8px 0;font-size:12px;white-space:pre-line;color:#e7dac5;');
 const resultText=result==='勝利'?(isElvard?'【試練達成】森の守護神に力を認められた。':guardianId==='nerevas'?'【試練達成】蒼海竜に力を認められた。':guardianId==='gradios'?'【試練達成】鋼殻機兵に力を認められた。':guardianId==='velx'?'【試練達成】契約魔に力を認められた。':guardianId==='alzeon'?'【試練達成】聖騎士に力を認められた。':guardianId==='valdia_wraith'?'【討伐成功】廃王の残影を鎮めた。':guardianId==='royal_marshal'?'【防衛成功】国王軍を退けた。':guardianId==='mercadia_mimic'?'【討伐成功】偽契約の魔櫃を鎮めた。':guardianId==='ferrogon'?'【討伐成功】坑道の炉心暴走を鎮めた。':guardianId==='thalass'?'【討伐成功】港の航路を取り戻した。':'【討伐成功】古森の暴走を鎮めた。'):result==='敗北'?'試練に敗れた。部隊はGM内で回復した。':result==='撤退'?'試練から撤退した。':result==='引き分け'?'試練は引き分けとなった。':result?'戦闘結果を記録できなかった。':null;
 const record=el('p',resultText??def.quote,'font:700 13px/1.55 serif;color:#f0dfb7;margin:8px 0;');record.dataset.cityGuardianResult681=result??'';
 detail.textContent='固有能力：'+def.passive.name+'\n'+def.passive.description+'\n'+def.skills.map(k=>k.name+'：'+k.description).join('\n')+'\n攻略のヒント：'+def.hints.join('\n')+(preview?'\n対戦Lv.'+preview.party[0].level+' ／ HP '+preview.party[0].duel.stats.hp.toLocaleString('ja-JP'):'\n生存中の仲間を編成してください。');
 const extra=isElvard?(status.cleared?'\n西側の地域探索を解放済み。':'\n撃破で森林都市への通行を解放。'):guardianId==='nerevas'?(status.cleared?'\n東側の地域探索を解放済み。':'\n撃破で港湾都市への通行を解放。'):guardianId==='gradios'?(status.cleared?'\n南側の地域探索を解放済み。':'\n撃破で鉱山都市への通行を解放。'):guardianId==='velx'?(status.cleared?'\n交易地域探索を解放済み。':'\n撃破で交易都市への通行を解放。'):guardianId==='alzeon'?(status.cleared?'\n古王都探索を解放済み。':'\n撃破で古王都への通行を解放。'):guardianId==='royal_marshal'?(status.cleared?'\n防衛成功。探索と再戦は引き続き自由。'+(status.rewarded?' 防衛勲章受領済み。':' 防衛勲章受領可能。'):'\n防衛戦は任意。未撃破の守護者が援軍として参加。初勝利で防衛勲章を獲得。'):status.rewarded?'\n専用アクセサリー受領済み。':guardianId==='thalass'?'\n初勝利で深海の真珠環を獲得（GM試遊限定）。':guardianId==='ferrogon'?'\n初勝利で熔核の歯車環を獲得（GM試遊限定）。':guardianId==='mercadia_mimic'?'\n初勝利で真契約の印章環を獲得（GM試遊限定）。':guardianId==='valdia_wraith'?'\n初勝利で追憶の王冠環を獲得（GM試遊限定）。':'\n初勝利で古森の獣牙首飾りを獲得（GM試遊限定）。';
 const note=el('p',(status.cleared?'クリア済み ／ 再戦可能':'未クリア')+' ／ 挑戦 '+status.attempts+'回\nGM試遊のみ。通常報酬・捕獲なし。'+extra,'font-size:11px;white-space:pre-line;color:#c9ae80;margin:6px 0;');
 const fight=el('button',status.cleared?'再戦する':guardianId==='royal_marshal'?'前哨戦・元帥と戦う':'試練に挑む','display:block;width:100%;min-height:46px;font-size:15px;margin-top:6px;');fight.type='button';fight.dataset.cityGuardianFight681='';fight.disabled=!preview;if(normal){record.textContent=record.textContent.replace('GM内で','街で');note.textContent=note.textContent.replace('GM試遊のみ。通常報酬・捕獲なし。','戦闘結果・消費は決着時に保存。').replaceAll('（GM試遊限定）','');}
 const back=el('button','探索へ戻る','display:block;width:100%;min-height:42px;font-size:13px;margin-top:5px;');back.type='button';
 const details=el('details',undefined,'border:1px solid #80694466;margin:8px 0;padding:7px;');const summary=el('summary','固有能力・攻略のヒント（開く）','color:#e8c88e;font-weight:bold;font-size:13px;cursor:pointer;');details.append(summary,detail);
 panel.append(title,exit,hero,record);
 if(!result&&def.route){
  const advice=guardianAdvice712(guardianId,chapterReadiness703(state,{statsFor,mpFor,skillsFor}));
  if(advice){
   const tip=el('p',advice,'padding:7px 9px;border-left:2px solid #ba9655;background:#241e15;margin:6px 0;color:#f5dda9;font-size:13px;line-height:1.5;');
   tip.dataset.guardianAdvice712=guardianId;panel.append(tip);
  }
  if(!status.cleared)note.textContent+='\n勝利後、この守護者は国王軍戦の援軍から外れます。';
 }
 if(guardianId==='royal_marshal'){
  const d=defenseBrief690(run),aid=result&&d.lastSupport?d.lastSupport:d,percent=n=>Math.round((1-n)*100)+'%';
  const a=el('section',undefined,'padding:8px;border:1px solid #9a7b4777;background:#241e15;margin:8px 0;white-space:pre-line;font-size:12px;color:#ead9b2;');a.dataset.defenseSupport690='';
  a.append(el('strong',(result?'今回の援軍':'今回参加する守護者')+' '+aid.count+'/5','display:block;color:#f5d69a;font-size:14px;margin-bottom:4px;'),el('div',aid.allies.length?aid.allies.map(g=>g.name+'：'+g.aid).join('\n'):'守護者援軍なし。自身の部隊だけで挑む。'),el('div','前哨戦・全5部隊・国王に適用\n初期HP −'+percent(aid.hpRate)+' ／ ATK・MATK −'+percent(aid.attackRate)+' ／ DEF・MDEF −'+percent(aid.defenseRate),'margin-top:6px;color:#d7c68a;'),el('div','準備が整うまで自由に探索できます。撃破済み守護者は援軍に参加しません。','margin-top:5px;color:#c8bda6;'));
  panel.append(a);
  const prep=chapterReadiness703(state,{statsFor,mpFor,skillsFor});
  if(prep){
   const readiness=el('div',undefined,'padding:8px;border:1px solid #80694488;background:#211c16;white-space:pre-line;font-size:12px;margin:6px 0;color:#e7dac5;');
   readiness.dataset.royalReadiness703='';
   const recover=prep.alive<prep.count||prep.hp<80||prep.mp<70?'\n宿屋で回復してから連戦に備えよう。':'';
   readiness.append(el('strong','開戦前の戦備','display:block;color:#f6d8a0;'),el('div','編成 '+prep.count+'/4 ／ 生存 '+prep.alive+'体\n平均HP '+prep.hp+'% ／ MP '+prep.mp+'%'+recover),
    el('strong','国王戦　闇 '+prep.coverage.dark+'体・光 '+prep.coverage.light+'体','display:block;margin-top:5px;color:#f6d8a0;'),
    el('div','奇数ターンは闇、偶数ターンは光。同じターンに異なる2体で当てると王権が崩れる。国王のHPが25%以下になると属性は自由。'));
   panel.append(readiness);
  }
  const finale=royalCampaignStatus691(run);
  if(finale.ending){
   const ending=el('button',finale.endingRead?'第3章の結末をもう一度見る':'第3章の結末を見る','display:block;width:100%;min-height:46px;margin:6px 0;color:#f6e1b8;background:#382b1b;border:1px solid #c8a369;font-weight:bold;');ending.type='button';ending.dataset.royalEndingOpen691='';
   bindCityFreshActivation684(ending,()=>{if(closed)return;close(false);openRoyalStory691(g,{state,run,boot,normal,onNormalChange,mode:'ending'});});panel.append(ending);
   if(finale.endingRead){
    const a=royalAftermathJournal700(run),door=el('button',a?.departureRead?'旧世界への導入をもう一度見る':'記録鏡を調べる・旧世界への導入','display:block;width:100%;min-height:48px;margin:6px 0;color:#f6e1b8;background:#382b1b;border:1px solid #c8a369;font-weight:bold;');door.type='button';door.dataset.royalDepartureOpen700='';
    bindCityFreshActivation684(door,()=>{if(closed)return;close(false);openRoyalStory691(g,{state,run,boot,normal,onNormalChange,mode:'departure'});});panel.append(door);
    if(!normal&&a?.departureRead&&typeof onTravel==='function'){
     const cross=el('button','GM限定・境界監視砦を試遊する','display:block;width:100%;min-height:52px;margin:6px 0;color:#f4dfc1;background:#443047;border:1px solid #bf9dc7;font-weight:bold;');cross.type='button';cross.dataset.pastTravel704='';bindCityFreshActivation684(cross,()=>{if(closed)return;close(false);onTravel('past704');});panel.append(cross,el('p','第4章本編は開発中。この砦の試遊はGM限定。記録鏡から現世に戻れる。','font-size:12px;color:#d8c6a4;'));
    }
    if(a){
     const aid=el('button','救護の連絡 '+a.pending+'人','display:block;width:100%;min-height:44px;margin:6px 0;color:#f6e1b8;background:#382b1b;border:1px solid #c8a369;'),noteAid=el('p','確認した変異市民へ水・食料を届けるよう依頼する。姿は戻さず、所在も変えない。','font-size:12px;color:#d8c6a4;');aid.type='button';aid.dataset.royalRelief701='';aid.disabled=!a.pending;
     bindCityFreshActivation684(aid,()=>{if(closed||aid.disabled)return;const result=normal?normal.act((s,r,b)=>reportRoyalRelief701(s,r,b)):reportRoyalRelief701(state,run,boot);if(!result.ok)return;if(normal){close(false);onNormalChange(result);return;}aid.disabled=true;aid.textContent='救護連絡済み '+result.total+'人';noteAid.textContent=result.added+'人の所在を防衛隊へ連絡した。';g.cityQuestMarkers682=cityQuestMarkers682(run);});panel.append(aid,noteAid);
    }
    if(finale.firstEnding?.attempt!==finale.ending.attempt){const original=el('button','最初の終幕を回想する','display:block;width:100%;min-height:44px;margin:6px 0;color:#f6e1b8;background:#382b1b;border:1px solid #c8a369;');original.type='button';original.dataset.royalOriginalOpen700='';bindCityFreshActivation684(original,()=>{if(closed)return;close(false);openRoyalStory691(g,{state,run,boot,normal,onNormalChange,mode:'original'});});panel.append(original);}
   }
  }
  if(typeof onRoyalCampaign==='function'){
   const campaign=el('button',finale.endingRead?'国王軍総攻撃・再挑戦':'国王軍総攻撃に挑む','display:block;width:100%;min-height:50px;margin:6px 0;color:#fce6b5;background:#4a3120;border:1px solid #d9b36e;font-size:15px;font-weight:bold;');campaign.type='button';campaign.dataset.royalCampaignOpen691='';campaign.disabled=!canBeginRoyalCampaign691(state,run,boot);
   bindCityFreshActivation684(campaign,()=>{if(closed||campaign.disabled)return;close(false);openRoyalStory691(g,{state,run,boot,normal,onNormalChange,mode:'intro',onStart:onRoyalCampaign});});
   panel.append(campaign,el('p','全5部隊（各4体）＋国王本人。HP・MPを引き継ぐ。前哨戦の勝利も守護者撃破も必須ではない。勝敗いずれも物語の終幕へ進む。','font-size:12px;color:#d8c6a4;margin:5px 0 9px;line-height:1.5;'));
  }
 }
 if((isElvard||guardianId==='nerevas'||guardianId==='gradios'||guardianId==='velx'||guardianId==='alzeon')&&status.cleared&&typeof onTravel==='function'){const travel=el('button',isElvard?'森林都市フィルネアへ':guardianId==='nerevas'?'港湾都市リヴェリアへ':guardianId==='gradios'?'鉱山都市グランベルへ':guardianId==='velx'?'交易都市メルカディアへ':'古王都ヴァルディアへ','display:block;width:100%;min-height:46px;margin:6px 0;font-size:15px;');travel.type='button';travel.dataset.cityGuardianTravel684='';bindCityFreshActivation684(travel,()=>{if(closed)return;close(false);onTravel(guardianId);});panel.append(travel);}
 if(['valgrow','thalass','ferrogon','mercadia_mimic','valdia_wraith','royal_marshal'].includes(guardianId)&&status.cleared&&!status.rewarded&&typeof onReward==='function'){const reward=el('button','討伐報酬を受け取る','display:block;width:100%;min-height:46px;margin:6px 0;');reward.type='button';if(guardianId==='valgrow')reward.dataset.valgrowReward686='';else if(guardianId==='thalass')reward.dataset.thalassReward687='';else if(guardianId==='ferrogon')reward.dataset.ferrogonReward688='';else if(guardianId==='mercadia_mimic')reward.dataset.mercadiaReward689='';else if(guardianId==='valdia_wraith')reward.dataset.valdiaReward690='';else reward.dataset.defenseReward690='';bindCityFreshActivation684(reward,()=>{if(closed)return;close(false);onReward(guardianId);});panel.append(reward);}
 panel.append(fight,note,details,back);
 const inert=[...Array.from(screen.children).filter(n=>n!==stage),...Array.from(stage.children)].map(n=>[n,n.inert]);
 let closed=false;
 const close=(restore=true)=>{if(closed)return;closed=true;doc.removeEventListener('keydown',key);panel.remove();for(const [n,v] of inert)n.inert=v;g.paused=paused;if(g.cityService662?.close===close)delete g.cityService662;if(restore&&focus?.isConnected)focus.focus?.({preventScroll:true});};
 const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}};
 g.paused=true;g.player?.setPath?.([]);g.input?.pts?.clear();if(g.input){g.input.pinch=null;g.input.drag=false;}
 for(const [n] of inert)n.inert=true;g.cityService662={close};
 bindCityFreshActivation684(exit,()=>close());bindCityFreshActivation684(back,()=>close());bindCityFreshActivation684(fight,()=>{if(closed||fight.disabled)return;close(false);onFight(guardianId);});doc.addEventListener('keydown',key);
 stage.append(panel);exit.focus?.({preventScroll:true});return true;
}
export function openRoyalStory691(g,{state,run,boot,mode='intro',onStart=()=>false,normal=false,onNormalChange=()=>{}}={}){
 const stage=g?.canvas?.closest('.explore-stage'),screen=stage?.closest('.city-layout657');
 if(!g?.city649||!g.running||!stage||!screen||g.cityDialogue657||g.cityService662||g.cityWorkshop661)return false;
 const intro=mode==='intro',departure=mode==='departure',read=(s,r,b)=>intro?(canBeginRoyalCampaign691(s,r,b)?ROYAL_INTRO691:null):departure?royalDeparturePages700(s,r,b):royalEndingPages691(s,r,b,{original:mode==='original'}),pages=normal?normal.inspect(read):read(state,run,boot);
 if(!pages?.length)return false;
 const doc=stage.ownerDocument,el=(tag,txt,css)=>{const n=doc.createElement(tag);if(txt!==undefined)n.textContent=txt;if(css)n.style.cssText=css;return n;};
 const focus=doc.activeElement,paused=g.paused;
 const panel=el('section',undefined,'padding:14px!important;max-height:calc(100% - 12px);overflow:auto;overscroll-behavior:contain;touch-action:pan-y;background:#211a14!important;color:#f1dfbc;');
 panel.className='city-dialogue657 city-guardian681';panel.dataset.royalStory691=mode;panel.dataset.royalStoryCount700=String(pages.length);panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',intro?'第三章・国王軍総攻撃':departure?'第四章・序幕':'第三章・エンディング');
 const tag=el('div',intro?'CHAPTER III / INVASION':departure?'CHAPTER IV / PROLOGUE':'CHAPTER III / FINALE','font-size:11px;letter-spacing:2px;color:#c4a56f;');
 const title=el('h2',undefined,'font:700 20px serif;margin:6px 0;color:#f7dfaa;');
 const scene=el('div',undefined,'position:relative;width:100%;height:clamp(125px,28vh,205px);overflow:hidden;background:#121211;border:1px solid #78613d;');
 const image=el('img',undefined,'display:block;width:100%;height:100%;object-fit:cover;');image.alt='';
 const cast=el('div',undefined,'position:absolute;inset:5px 5px 3px;display:flex;gap:3px;align-items:stretch;justify-content:center;');cast.dataset.royalCast692='';
 scene.append(image,cast);
 const renderCast=p=>{
  cast.replaceChildren();const people=royalStoryCast692(p);cast.hidden=people.length===0;cast.style.display=people.length?'flex':'none';
  for(const person of people){
   const figure=el('figure',undefined,'display:flex;flex-direction:column;justify-content:flex-end;align-items:center;min-width:0;width:min(48%,160px);flex:1;margin:0;');
   figure.dataset.royalCharacter692=person.id;
   const art=el('div',undefined,'display:flex;justify-content:center;align-items:flex-end;min-height:0;width:100%;flex:1;overflow:hidden;');
   if(person.atlas){
    const {width,height,box}=person.atlas,[left,top,right,bottom]=box,bw=right-left,bh=bottom-top;
    const crop=el('div',undefined,'position:relative;height:100%;max-width:100%;aspect-ratio:'+bw+'/'+bh+';overflow:hidden;');
    const pic=el('img',undefined,'position:absolute;max-width:none;max-height:none;width:'+(width/bw*100)+'%;height:'+(height/bh*100)+'%;left:'+(-left/bw*100)+'%;top:'+(-top/bh*100)+'%;object-fit:fill;');
    pic.src=person.asset;pic.alt=person.name;crop.append(pic);art.append(crop);
   }else{
    const pic=el('img',undefined,'display:block;width:100%;height:100%;min-height:0;object-fit:contain;object-position:center bottom;filter:drop-shadow(0 2px 4px #111);');pic.src=person.asset;pic.alt=person.name;art.append(pic);
   }
   const label=el('figcaption',person.name,'width:100%;text-align:center;font-size:10px;padding:2px 1px;background:#211b18dc;color:#f4e0b5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;');
   figure.append(art,label);cast.append(figure);
  }
 };
 const speaker=el('strong',undefined,'display:block;margin:10px 0 5px;font:700 13px serif;color:#e3b971;');
 const body=el('p',undefined,'white-space:pre-line;font-size:14px;line-height:1.75;margin:0 0 12px;');
 const progress=el('div',undefined,'font-size:11px;color:#cfb88c;text-align:right;');
 const next=el('button',undefined,'display:block;width:100%;min-height:48px;margin-top:6px;background:#4a3120;color:#f7e2b7;border:1px solid #c9a66a;font-weight:bold;');next.type='button';next.dataset.royalStoryNext691='';
 const back=el('button','前のページ','display:block;width:100%;min-height:40px;margin-top:5px;');back.type='button';back.dataset.royalStoryPrev691='';
 const leave=el('button',intro?'準備に戻る':'後で読む','display:block;width:100%;min-height:40px;margin-top:5px;');leave.type='button';leave.dataset.royalStoryClose691='';
 const chapterNotice=el('aside',undefined,'border:1px solid #9b8051;padding:12px 10px;margin:12px 0;background:#181510;text-align:center;color:#f4ddb0;line-height:1.55;');chapterNotice.dataset.chapterFourTeaser705='';chapterNotice.hidden=true;
 chapterNotice.append(el('strong','第4章 実装作業中！','display:block;font:700 17px serif;margin-bottom:5px;'),el('div','第3章の探索・育成・未攻略の守護者には引き続き挑戦できます。','font-size:12px;'));
 panel.append(tag,title,scene,speaker,body,chapterNotice,progress,next,back,leave);
 const inert=[...Array.from(screen.children).filter(n=>n!==stage),...Array.from(stage.children)].map(n=>[n,n.inert]);
 let page=0,closed=false;
 const renderPage=()=>{const p=pages[page];title.textContent=p.title;image.src=p.art;renderCast(p);speaker.textContent=p.speaker;body.textContent=p.text;chapterNotice.hidden=p.chapterCard705!==true;progress.textContent=(page+1)+' / '+pages.length;next.textContent=page===pages.length-1?(intro?'迎撃を開始する':departure?'序幕を記録して第3章へ戻る':mode==='original'?'回想を閉じる':'終幕を記録して街を調べる'):'次へ';back.disabled=page===0;panel.scrollTop=0;};
 const close=(restore=true)=>{if(closed)return;closed=true;doc.removeEventListener('keydown',key);panel.remove();for(const [n,v] of inert)n.inert=v;g.paused=paused;if(g.cityService662?.close===close)delete g.cityService662;if(restore&&focus?.isConnected)focus.focus?.({preventScroll:true});};
 const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}};
 bindCityFreshActivation684(next,()=>{if(closed)return;if(page<pages.length-1){page++;renderPage();return;}if(intro){close(false);onStart();}else if(mode==='original'){close();}else if(normal){const receipt=normal.act((s,r,b)=>({ok:(departure?completeRoyalDeparture700:completeRoyalEnding691)(s,r,b)}));if(receipt.ok){close(false);onNormalChange(receipt);}else next.textContent='保存できませんでした・再試行';}else if(departure?completeRoyalDeparture700(state,run,boot):completeRoyalEnding691(state,run,boot)){close();g.cityQuestMarkers682=cityQuestMarkers682(run);g.cityMiniLayer=null;}});
 bindCityFreshActivation684(back,()=>{if(!closed&&page>0){page--;renderPage();}});bindCityFreshActivation684(leave,()=>close());
 g.paused=true;g.player?.setPath?.([]);g.input?.pts?.clear();if(g.input){g.input.pinch=null;g.input.drag=false;}for(const [n] of inert)n.inert=true;g.cityService662={close};doc.addEventListener('keydown',key);
 stage.append(panel);renderPage();next.focus?.({preventScroll:true});return true;
}
export function splitCityDialogue657(text,limit=48){
 const size=Math.max(12,Math.floor(Number(limit)||48)),pages=[];
 for(const paragraph of String(text??'').split(/\r?\n/)){
  let rest=Array.from(paragraph.trim());
  while(rest.length>size){
   let cut=size;
   for(let i=size-1;i>=Math.floor(size*.5);i--)if(/[。！？!?、]/.test(rest[i])){cut=i+1;break;}
   const page=rest.splice(0,cut).join('').trim();if(page)pages.push(page);
  }
  if(rest.length)pages.push(rest.join('').trim());
 }
 return pages.length?pages:[''];
}
export function openCityDialogue657(g,{title,text,art677,action678,required679=false}={}){
 const stage=g?.canvas?.closest('.explore-stage'),screen=stage?.closest('.city-layout657');
 if(!g?.city649||!g.running||!stage||!screen||g.cityDialogue657||g.cityService662||g.cityWorkshop661)return false;
 const doc=stage.ownerDocument,previousFocus=doc.activeElement,previousPaused=g.paused;
 const backdrop=doc.createElement('div');backdrop.className='city-dialogue-backdrop679';backdrop.dataset.cityDialogueBackdrop679='';backdrop.setAttribute('aria-hidden','true');
 const panel=doc.createElement('section'),name=doc.createElement('strong'),advance=doc.createElement('button'),body=doc.createElement('span'),hint=doc.createElement('span'),exit=doc.createElement('button');
 panel.className='city-dialogue657';panel.dataset.cityDialogue657='';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',String(title??'会話'));
 name.className='city-dialogue657-name';name.textContent=String(title??'会話');
 advance.className='city-dialogue657-advance';advance.type='button';advance.dataset.cityDialogueAdvance657='';
 body.className='city-dialogue657-body';body.dataset.cityDialogueBody657='';
 hint.className='city-dialogue657-hint';hint.dataset.cityDialogueHint657='';
 exit.className='city-dialogue657-close';exit.type='button';exit.textContent='×';exit.setAttribute('aria-label','会話を閉じる');
 const artSpec=cityQuestArtSpec677(art677);
 if(artSpec&&artSpec.rect[0]>=0){
  const art=doc.createElement('span');art.className='city-quest-art677';art.dataset.cityQuestArt677=art677;art.setAttribute('role','img');art.setAttribute('aria-label',artSpec.label);
  art.setAttribute('style','background-image:url("'+artSpec.url+'");background-position:'+(artSpec.rect[0]/192*100)+'% 0');advance.append(art);
 }
 advance.append(body,hint);panel.append(name,advance);if(!required679)panel.append(exit);
 const pages=splitCityDialogue657(text),inertNodes=Array.from(screen.children).filter(node=>node!==stage).map(node=>[node,node.inert]);
 const reduced=Boolean(doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
 let page=0,cursor=0,chars=[],timer=null,closed=false;
 const cancel=()=>{if(timer!==null){clearInterval(timer);timer=null;}};
 const full=()=>{cancel();cursor=chars.length;body.textContent=chars.join('');hint.textContent=page+1<pages.length?'タップで次へ ▼':'タップで閉じる ▼';};
 const show=()=>{cancel();chars=Array.from(pages[page]);cursor=0;body.textContent='';advance.setAttribute('aria-label',pages[page]+'。タップで進む');if(reduced||!chars.length){full();return;}hint.textContent='タップで全文表示';body.textContent=chars[0];cursor=1;if(cursor>=chars.length){full();return;}timer=setInterval(()=>{if(closed)return cancel();body.textContent=chars.slice(0,++cursor).join('');if(cursor>=chars.length)full();},24);};
 const close=(restoreFocus=true)=>{if(closed)return;closed=true;cancel();doc.removeEventListener('keydown',key);panel.remove();backdrop.remove();for(const [node,was] of inertNodes)node.inert=was;g.paused=previousPaused;if(g.cityDialogue657?.close===close)delete g.cityDialogue657;if(restoreFocus&&previousFocus?.isConnected)previousFocus.focus?.({preventScroll:true});};
 const next=()=>{if(closed)return;if(cursor<chars.length){full();return;}if(page+1<pages.length){page++;show();return;}close();};
 const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(!required679)close();}};
 g.paused=true;g.input?.pts?.clear();if(g.input){g.input.pinch=null;g.input.drag=false;}
 for(const [node] of inertNodes)node.inert=true;
 g.cityDialogue657={close};
 // The canvas pointerup may open the dialogue underneath the same finger.
 // Require a new activation on dialogue controls, just like guardian buttons.
 bindCityFreshActivation684(advance,next);bindCityFreshActivation684(name,next);bindCityFreshActivation684(panel,e=>{if(e.target===panel)next();});bindCityFreshActivation684(exit,()=>{if(!required679)close();});
 // A canvas pointerup can synchronously create this backdrop. Its following
 // compatibility click must not skip the just-opened conversation.
 let skipPointer=null,skipReady=false;
 backdrop.addEventListener('pointerdown',e=>{skipReady=false;skipPointer={id:e.pointerId,x:e.clientX,y:e.clientY};e.stopPropagation?.();});
 backdrop.addEventListener('pointerup',e=>{skipReady=Boolean(skipPointer&&skipPointer.id===e.pointerId&&Math.hypot(e.clientX-skipPointer.x,e.clientY-skipPointer.y)<=12);skipPointer=null;e.stopPropagation?.();});
 backdrop.addEventListener('pointercancel',()=>{skipPointer=null;skipReady=false;});
 backdrop.addEventListener('click',e=>{e?.preventDefault?.();e?.stopPropagation?.();const armed=skipReady;skipReady=false;if(armed&&!required679)close();});doc.addEventListener('keydown',key);
 if(!required679&&action678&&typeof action678.run==='function'&&typeof action678.label==='string'){
  const action=doc.createElement('button');action.type='button';action.textContent=action678.label;action.dataset.cityHospitalityOpen678='';action.style.cssText='display:block;width:100%;min-height:40px;margin-top:7px;color:#f2d49b;border:1px solid #a68b58;background:#30251b;font:700 13px serif;';
  bindCityFreshActivation684(action,()=>{if(closed)return;close(false);action678.run();});panel.append(action);
 }
 stage.append(panel,backdrop);show();advance.focus?.({preventScroll:true});return true;
}
// Keep the game's Entity, Camera, tap/pan/pinch input, pathfinder and party renderer.
// Only the town's terrain, interaction rules and room transitions differ.
// A normal contact rebuilds the scene from a fresh checkpoint. Keep only
// numeric camera data per live session; no map, canvas or save references.
const sessionViews714=new WeakMap();
export function mountCityField649(g,{canvas,Entity,Camera,findPath,bindInput,updateTrail,drawParty,TILE,run,onResult,onPosition,interact=null,onWalkEnd=null,blocked=()=>false,viewOwner=null}){
 const region=cityRegionalContext687(run);
 const area=region?.world?.regionPolish697??cityRegionalProgress687(run)?.name??'aurecia';
 const room=region?.room??run.interiorId;
 const prior=viewOwner&&sessionViews714.get(viewOwner);
 const resume=prior&&prior.area===area&&prior.room===room&&prior.px===run.position.x&&prior.py===run.position.y;
 g.chapterTwo=true;g.cityGround667=createCityGround667();g.world=run.world;g.cityQuestMarkers682=cityQuestMarkers682(run);g.cityReducedMotion682=Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);g.player=new Entity(run.position.x,run.position.y);g.canvas=canvas;g.ctx=canvas.getContext('2d');g.camera=new Camera(canvas);g.running=true;g.paused=false;g.partyTrail=[];
 const strip=document.createElement('style');strip.dataset.cityControlStrip652='';strip.textContent=CITY_CONTROL_STRIP652;canvas.closest('.explore-stage')?.append(strip);
 const focus=document.createElement('div');focus.className='city-focus677';focus.dataset.cityFocus677='';focus.hidden=true;canvas.closest('.explore-stage')?.append(focus);
 const setFocus=o=>{focus.textContent=o?(o.type==='door'?'入る：':o.type==='exit'?'':o.type==='fixture'||o.type==='inspect'?'調べる：':'')+(o.label??''):'';focus.hidden=!o;};
 let frame=0,disposed=false,last=performance.now(),lastPaint=null,target=null,fitted=false;
 const busy=()=>blocked()||g.paused||disposed;
 function fit(resetZoom=false){
  const screen=canvas.closest('.explore-screen'),stage=canvas.closest('.explore-stage'),nav=screen?.querySelector('.explore-nav');
  const viewportHeight=Math.max(1,Math.floor(window.innerHeight))+'px';if(screen&&screen.style.getPropertyValue('height')!==viewportHeight)screen.style.setProperty('height',viewportHeight,'important');
  if(stage){const inset=cityCanvasClip657(stage.clientHeight,canvas.getBoundingClientRect().top,nav?.getBoundingClientRect().top,window.innerHeight)+'px';
   if(canvas.style.getPropertyValue('--city-nav-inset653')!==inset)canvas.style.setProperty('--city-nav-inset653',inset);}
  const rect=canvas.getBoundingClientRect(),{width,height,ratio}=cityCanvasSize652(rect,globalThis.devicePixelRatio);
  if(!resetZoom&&fitted&&canvas.width===width&&canvas.height===height)return;
  const oldWidth=canvas.width,oldZoom=g.camera.z;
  canvas.width=width;canvas.height=height;
  g.camera.z=resetZoom||!fitted?cityInitialZoom675(width,TILE,g.world.indoors):Math.max(.25,Math.min(2.25,oldZoom*width/Math.max(1,oldWidth)));
  if(!fitted&&resume){
   const scale=width/Math.max(1,prior.width);
   Object.assign(g.camera,{x:prior.x,y:prior.y,z:Math.max(.25,Math.min(2.25,prior.z*scale)),ox:prior.ox*scale,oy:prior.oy*scale,manual:prior.manual});
  }
  fitted=true;g.camera.clamp(g.world);
  const mini=document.getElementById('miniMap');if(mini){const r=mini.getBoundingClientRect();mini.width=Math.max(1,Math.round((r.width||170)*ratio));mini.height=Math.max(1,Math.round((r.height||170)*ratio));}
  if(g.paused&&!disposed&&!document.hidden)drawCityField649(g,{TILE,drawParty});
 }
 g.camera.reset(g.player.x*TILE,g.player.y*TILE);fit(true);const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>fit()):null;observer?.observe(canvas);const stage=canvas.closest('.explore-stage'),nav=canvas.closest('.explore-screen')?.querySelector('.explore-nav');if(stage)observer?.observe(stage);if(nav)observer?.observe(nav);const resized=()=>fit();window.addEventListener('resize',resized);
 const persist=()=>{if(run.world===g.world)cityRememberPosition649(run,{x:g.player.x,y:g.player.y});};
 function contact(o){
  if(busy()||!o||run.world!==g.world)return false;
  persist();const result=interact?interact(o):cityInteract649(run,o);if(!result?.ok){if(interact)onResult(result??{ok:false});return false;}
  target=null;setFocus(null);g.player.setPath([]);g.cityMiniLayer=null;
  if(!interact&&run.world===g.world){g.cityQuestMarkers682=cityQuestMarkers682(run);onPosition?.();}
  onResult(result);return true;
 }
 g.chapterTwoTap=goal=>{
  if(busy())return;
  const o=cityTarget649(run,goal),destination=o?{x:o.x,y:o.y}:goal;
  if(!Number.isInteger(destination?.x)||!Number.isInteger(destination?.y)||g.world.tiles[destination.y]?.[destination.x]!==0)return;
  // Doors trigger on touch; avoid routing through unrelated door tiles.
  const doors=g.world.objects.filter(v=>(v.type==='door'||v.type==='exit')&&(v.x!==destination.x||v.y!==destination.y)&&(v.x!==g.player.x||v.y!==g.player.y));
  const routeWorld=doors.length?{...g.world,tiles:g.world.tiles.map(row=>row.slice())}:g.world;
  for(const d of doors)routeWorld.tiles[d.y][d.x]=1;
  const route=findPath(routeWorld,g.player,destination),atDestination=g.player.x===destination.x&&g.player.y===destination.y;
  if(!atDestination&&!route.length)return;
  target=o??null;setFocus(target);g.player.setPath(route);g.camera.manual=false;
  if(atDestination&&o)contact(o);
 };
 bindInput(canvas);
 const keyboard=e=>{
  if(busy()||e.target?.matches('input,textarea,button')||document.querySelector('.game-modal'))return;
  const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!d)return;e.preventDefault();
  if(!g.player.path.length)g.chapterTwoTap({x:g.player.x+d[0],y:g.player.y+d[1]});
 };
 document.addEventListener('keydown',keyboard);
 function tick(now){
  if(disposed||!g.running||!canvas.isConnected)return;
  const dt=Math.min(.05,(now-last)/1000);last=now;
  const walking=!document.hidden&&!busy();
  if(walking){
   const moved=g.player.move(dt,5);
   if(g.player.path.length||moved){updateTrail();g.camera.follow(g.player.rx*TILE,g.player.ry*TILE,dt);g.camera.clamp(g.world);}
   if(moved){
    persist();onPosition?.();
    const door=cityContact649(run,g.player);
    if(door)contact(door);
    else if(target&&g.player.x===target.x&&g.player.y===target.y)contact(target);
    else if(!g.player.path.length)onWalkEnd?.();
   }
  }
  // The first animation frame may already be behind a dialogue or shop.
  // Paint that background once without advancing movement while paused.
  if(!disposed&&(walking||(lastPaint===null&&!document.hidden))){
   const paint=cityPaintClock673(lastPaint,now);
   if(paint!==null){drawCityField649(g,{TILE,drawParty});lastPaint=paint;}
  }
  if(!disposed)frame=requestAnimationFrame(tick);
 }
 g.centerChapterTwo=()=>{g.camera.reset(g.player.rx*TILE,g.player.ry*TILE);fit(true);};
 g.saveChapterTwo=persist;
 g.disposeChapterTwo=()=>{
  if(disposed)return;
  if(viewOwner){
   const {x,y,z,ox,oy,manual}=g.camera;
   sessionViews714.set(viewOwner,{area,room,px:g.player.x,py:g.player.y,width:canvas.width,x,y,z,ox,oy,manual});
  }
  g.cityDialogue657?.close(false);g.cityWorkshop661?.close(false);g.cityService662?.close(false);disposed=true;g.cityGround667?.chunks.clear();g.cityScene673=null;g.cityLabels673?.clear();cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener('resize',resized);strip.remove();focus.remove();g.movableControlsResizeObserver?.disconnect();document.removeEventListener('keydown',keyboard);canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=null;persist();};
 frame=requestAnimationFrame(tick);return g;
}

// Temporary original town art; native monster sprites are drawn by the existing game.
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h));}
function polygon(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
// Cache rasterized nearby labels, rather than stroking the same Japanese text
// every frame. Half-pixel font buckets keep zoom changes visually smooth.
const CITY_LABEL_LIMIT673=64;
function label(c,text,x,y,s,cache){
 const size=Math.round(Math.max(10,Math.min(18,s*.24))*2)/2,key=size+':'+text;
 let a=cache.get(key);
 if(a){cache.delete(key);cache.set(key,a);}
 else{
  a=document.createElement('canvas');let q=a.getContext('2d');
  const font='bold '+size+'px serif';q.font=font;
  a.width=Math.max(1,Math.ceil(q.measureText(text).width)+8);a.height=Math.ceil(size*1.55)+8;q=a.getContext('2d');
  q.font=font;q.textAlign='center';q.textBaseline='middle';q.strokeStyle='#242018';q.lineWidth=3;q.strokeText(text,a.width/2,a.height/2);q.fillStyle='#fff3d5';q.fillText(text,a.width/2,a.height/2);
  cache.set(key,a);while(cache.size>CITY_LABEL_LIMIT673)cache.delete(cache.keys().next().value);
 }
 c.drawImage(a,Math.round(x-a.width/2),Math.round(y-a.height/2));
}
function prop(c,o,p,s){
 const x=p.x,y=p.y;
 if(o.type==='door'||o.type==='exit'){
  rect(c,x+s*.1,y+s*.72,s*.8,s*.16,'#8b7554');
  if(o.type==='exit'){rect(c,x+s*.08,y+s*.02,s*.84,s*.24,'#634733');rect(c,x+s*.22,y+s*.25,s*.56,s*.65,'#b8a17e');}
  return;
 }
 if(o.type==='npc'||o.type==='gate'){
  const colors=['#6a463d','#587060','#6d637d','#a0794e','#536477'];const color=o.type==='gate'?'#796c50':colors[(o.variant??0)%colors.length];
  rect(c,x+s*.16,y+s*.82,s*.72,s*.14,'#2d2a2488');
  if(o.kind==='monster'){rect(c,x+s*.16,y-s*.4,s*.22,s*.33,'#a39a72');rect(c,x+s*.62,y-s*.4,s*.22,s*.33,'#a39a72');}
  rect(c,x+s*.32,y+s*.54,s*.17,s*.28,'#453b32');rect(c,x+s*.53,y+s*.54,s*.17,s*.28,'#453b32');rect(c,x+s*.23,y+s*.02,s*.56,s*.56,color);rect(c,x+s*.13,y+s*.1,s*.12,s*.42,color);rect(c,x+s*.77,y+s*.1,s*.12,s*.42,color);
  rect(c,x+s*.3,y-s*.35,s*.42,s*.39,o.kind==='monster'?'#a8aa78':'#e0b38c');rect(c,x+s*.27,y-s*.4,s*.49,s*.15,'#554236');rect(c,x+s*.4,y-s*.14,s*.07,s*.06,'#3d3934');rect(c,x+s*.59,y-s*.14,s*.07,s*.06,'#3d3934');
  if(o.type==='gate'){rect(c,x+s*.84,y-s*.65,s*.08,s*1.4,'#9d8358');polygon(c,[[x+s*.7,y-s*.58],[x+s*.88,y-s*.95],[x+s*1.04,y-s*.58]],'#d9c39a');}
  return;
 }
 if(o.kind==='fountain'){
  c.fillStyle='#817e72';c.beginPath();c.ellipse(x+s*.5,y+s*.58,s*1.1,s*.72,0,0,Math.PI*2);c.fill();c.fillStyle='#5b99a6';c.beginPath();c.ellipse(x+s*.5,y+s*.53,s*.86,s*.51,0,0,Math.PI*2);c.fill();rect(c,x+s*.41,y-s*.22,s*.18,s*.8,'#c7c2ab');return;
 }
 if(o.kind==='root'){rect(c,x+s*.06,y+s*.62,s*.88,s*.16,'#7b6443');rect(c,x+s*.55,y+s*.55,s*.12,s*.12,'#c8c3a4');return;}
 if(['stone','grave','altar'].includes(o.kind)){rect(c,x+s*.24,y-s*.2,s*.52,s*.98,'#9c9c8a');rect(c,x+s*.19,y+s*.63,s*.62,s*.2,'#66685e');return;}
 if(['painting','portrait','record','chronicle','shelf','notice'].includes(o.kind)){rect(c,x+s*.17,y-s*.08,s*.66,s*.83,'#59442f');rect(c,x+s*.24,y,s*.52,s*.65,'#c5af86');rect(c,x+s*.36,y+s*.1,s*.26,s*.31,'#746b63');return;}
 rect(c,x+s*.12,y+s*.22,s*.76,s*.62,'#97794f');rect(c,x+s*.2,y+s*.3,s*.6,s*.43,'#b29a6d');rect(c,x+s*.45,y+s*.21,s*.07,s*.61,'#6a5339');
}
// Build673: camera motion usually changes pixels, not the visible tile bounds.
// Reuse the pre-sorted static scene until the bounds, room or object arrays
// change. Native city residents/fixtures have fixed coordinates; discoveries
// append objects, which invalidates this cache automatically.
const sceneOrder673=(a,b)=>a.y-b.y||a.order-b.order;
export function citySceneCache673(){return {world:null,buildings:null,objects:null,bcount:0,ocount:0,bounds:'',entries:[],labels:[],rebuilds:0};}
export function cityVisibleScene673(cache,w,{minX,minY,maxX,maxY}){
 const key=[minX,minY,maxX,maxY].join(':');
 if(cache.world===w&&cache.buildings===w.buildings&&cache.objects===w.objects&&cache.bcount===w.buildings.length&&cache.ocount===w.objects.length&&cache.bounds===key)return cache;
 const visible=o=>o.x+(o.w??1)>=minX-2&&o.x<=maxX+2&&o.y+(o.h??1)>=minY-2&&o.y<=maxY+2;
 const entries=[],labels=[];
 for(const b of w.buildings)if(visible(b))entries.push({y:b.y+b.h,order:10,kind:'building',entity:b});
 for(const o of w.objects)if(visible(o)){
  entries.push({y:o.y+.8,order:20,kind:'object',entity:o});
  if(['door','exit','npc','gate'].includes(o.type))labels.push(o);
 }
 entries.sort(sceneOrder673);
 Object.assign(cache,{world:w,buildings:w.buildings,objects:w.objects,bcount:w.buildings.length,ocount:w.objects.length,bounds:key,entries,labels,rebuilds:cache.rebuilds+1});
 return cache;
}
export function cityDrawOrdered673(entries,party,drawStatic){
 const moving=party.slice().sort(sceneOrder673);let i=0,j=0;
 while(i<entries.length||j<moving.length){
  if(j===moving.length||(i<entries.length&&sceneOrder673(entries[i],moving[j])<=0))drawStatic(entries[i++]);
  else moving[j++].draw();
 }
}
// Keep the existing 30 fps render target without dropping to an irregular
// cadence on 60 Hz displays due to sub-millisecond rAF rounding.
export function cityPaintClock673(last,now){
 const interval=1000/30;
 if(last===null||now<last||now-last>=interval*2)return now;
 return now-last+.35>=interval?last+interval:null;
}

// Pure placement helper: map-space anchors become screen-space positions.
// Main destinations stay visible at screen edges; subquests are shown only nearby.
export function cityQuestScreenMarker682(marker,anchor,width,height,ratio=1){
 const pad=17*ratio,x=anchor.x,y=anchor.y;
 const off=x<pad||x>width-pad||y<pad||y>height-pad;
 if(off&&marker.kind!=='main')return null;
 if(!off)return {x,y,off:false,angle:0};
 const cx=width/2,cy=height/2,dx=x-cx,dy=y-cy;
 const t=Math.min(dx?Math.max(0,(width/2-pad)/Math.abs(dx)):Infinity,dy?Math.max(0,(height/2-pad)/Math.abs(dy)):Infinity,1);
 return {x:cx+dx*t,y:cy+dy*t,off:true,angle:Math.atan2(dy,dx)};
}
function drawCityQuestMarkers682(g,p,s){
 const c=g.ctx,ratio=Math.max(1,g.canvas.width/Math.max(1,g.canvas.clientWidth||g.canvas.width));
 const pulse=g.cityReducedMotion682?.5:.5+.5*Math.sin(performance.now()*Math.PI*2/1350);
 const markers=g.cityQuestMarkers682??[];
 for(const marker of markers.slice().sort((a,b)=>(a.kind==='main')-(b.kind==='main'))){
  const a=p(marker.x+.5,marker.y),main=marker.kind==='main',lift=marker.type==='npc'||marker.type==='gate'?s*.95:s*.35;
  const v=cityQuestScreenMarker682(marker,{x:a.x,y:a.y-lift},g.canvas.width,g.canvas.height,ratio);if(!v)continue;
  c.save();c.translate(v.x,v.y);
  const radius=(main?10:4.5)*ratio;
  if(main){
   c.beginPath();c.arc(0,0,radius*(1.45+pulse*.35),0,Math.PI*2);c.fillStyle='rgba(255,63,57,'+(.18+pulse*.25)+')';c.fill();
  }
  c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.fillStyle=main?'#c9242b':'#258fdd';c.fill();c.lineWidth=1.5*ratio;c.strokeStyle='#fff0d3';c.stroke();
  if(main){c.font='bold '+(15*ratio)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff7e7';c.fillText('!',0,1*ratio);}
  if(v.off){
   c.rotate(v.angle);c.beginPath();c.moveTo(radius+6*ratio,0);c.lineTo(radius+1*ratio,-4*ratio);c.lineTo(radius+1*ratio,4*ratio);c.closePath();c.fillStyle='#ff7067';c.fill();
  }
  c.restore();
 }
}

export function cityRoyalDamage692(w,b){
 if((!w?.royalAttack691&&!w?.royalAftermath700)||w.indoors||!b?.door)return null;
 const seed=(b.x*31+b.y*17)%13;
 if(seed%3===0)return null;
 return {seed,heavy:seed%2===0};
}
// Static cosmetic decals: no new collision or moving object.
export function royalScar701(w,x,y){
 if(!w?.royalAftermath700||w.tiles[y]?.[x]!==0)return null;
 const terrain=w.terrain[y]?.[x];if(!['road','plaza','market','stone','wood','carpet','garden'].includes(terrain))return null;
 const seed=(Math.imul(x+7,73856093)^Math.imul(y+13,19349663))>>>0;
 if(seed%13!==0||w.objects.some(o=>o.x===x&&o.y===y&&['door','exit'].includes(o.type)))return null;
 return {seed,rift:!w.indoors&&seed%5===0};
}
function drawRoyalScars701(c,w,p,s,{minX,minY,maxX,maxY}){
 if(!w.royalAftermath700)return;
 c.save();c.lineWidth=Math.max(1,s*.065);
 for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
  const d=royalScar701(w,x,y);if(!d)continue;
  const a=p(x,y),q=s/8;
  rect(c,a.x+q,a.y+q*2,q*6,q*4,'rgba(33,25,23,.24)');
  c.strokeStyle=d.rift?'#d2c1e3':'#483c37';c.beginPath();c.moveTo(a.x+q,a.y+q*2);c.lineTo(a.x+3*q,a.y+3*q);c.lineTo(a.x+2*q,a.y+5*q);c.lineTo(a.x+6*q,a.y+7*q);c.stroke();
  if(d.rift){c.strokeStyle='rgba(245,237,255,.55)';c.lineWidth=Math.max(1,s*.025);c.stroke();c.lineWidth=Math.max(1,s*.065);}
  else {rect(c,a.x+5*q,a.y+2*q,q,q,'#766457');rect(c,a.x+6*q,a.y+q,q,q,'#aa9380');}
 }
 c.restore();
}
function drawRoyalDamage692(c,w,b,p,s){
 const damage=cityRoyalDamage692(w,b);if(!damage)return;
 const width=b.w*s,height=b.h*s,x=p.x,y=p.y;
 const {seed,heavy}=damage,q=Math.max(1,s/8);
 // Charred roof, broken masonry and fixed smoke silhouettes, all inside the building footprint.
 c.save();
 const bx=x+width*(.22+(seed%4)*.07),by=y+height*.28;
 rect(c,bx,by,width*.33,height*.22,'#292526c9');
 rect(c,bx+q,by+q,width*.26,q,'#58433b');
 for(let i=0;i<5;i++){const xx=x+width*(.18+((seed+i*5)%12)/18),yy=y+height*(.80+((seed+i)%3)*.035);rect(c,xx,yy,q*(2+(i%2)),q*2,'#49413b');rect(c,xx,yy,q*2,q,'#8b7560');}
 if(heavy){rect(c,x+width*.44,y+height*.54,width*.14,height*.25,'#32282a');rect(c,x+width*.48,y+height*.70,width*.08,q,'#a95e3e');rect(c,x+width*.64,y+height*.26,width*.18,height*.19,'#3c3432');c.strokeStyle='#211b1a';c.lineWidth=Math.max(1,q*.65);c.beginPath();c.moveTo(x+width*.63,y+height*.32);c.lineTo(x+width*.59,y+height*.48);c.lineTo(x+width*.70,y+height*.54);c.lineTo(x+width*.66,y+height*.73);c.stroke();}
 c.restore();
}
export function drawCityField649(g,{TILE,drawParty}){
 const c=g.ctx,w=g.world,s=TILE*g.camera.z,p=(x,y)=>g.camera.world(x*TILE,y*TILE);
 c.imageSmoothingEnabled=false;rect(c,0,0,g.canvas.width,g.canvas.height,w.indoors?'#25221d':'#33382d');
 const top=g.camera.screen(0,0),bottom=g.camera.screen(g.canvas.width,g.canvas.height),minX=Math.max(0,Math.floor(top.x/TILE)-2),minY=Math.max(0,Math.floor(top.y/TILE)-2),maxX=Math.min(w.cols-1,Math.ceil(bottom.x/TILE)+2),maxY=Math.min(w.rows-1,Math.ceil(bottom.y/TILE)+2);
 drawCityGround667(c,w,p,s,{minX,minY,maxX,maxY},g.cityGround667??(g.cityGround667=createCityGround667()));
 drawRoyalScars701(c,w,p,s,{minX,minY,maxX,maxY});
 const scene=cityVisibleScene673(g.cityScene673??(g.cityScene673=citySceneCache673()),w,{minX,minY,maxX,maxY});
 cityDrawOrdered673(scene.entries,drawParty(),entry=>{
  const o=entry.entity,a=p(o.x,o.y);
  if(entry.kind==='building'){cityBuilding650(c,o,a,s);drawRoyalDamage692(c,w,o,a,s);}
  else if(!cityProp650(c,o,a,s))prop(c,o,a,s);
 });
 if(w.pastThreshold704){c.save();rect(c,0,0,g.canvas.width,g.canvas.height,'rgba(31,24,44,.20)');c.restore();}
 if(w.royalAttack691||w.royalAftermath700){c.save();rect(c,0,0,g.canvas.width,g.canvas.height,w.royalAttack691?'rgba(88,35,20,.28)':w.indoors?'rgba(70,52,42,.10)':'rgba(70,52,42,.16)');c.restore();}
 // Build682: only active objectives get markers; ordinary NPC names remain hidden.
 drawCityQuestMarkers682(g,p,s);
 const mini=document.getElementById('miniMap');
 if(mini&&!mini.hidden&&g.miniPaint!==false){const mc=mini.getContext('2d'),m=Math.min(mini.width/w.cols,mini.height/w.rows),ox=(mini.width-w.cols*m)/2,oy=(mini.height-w.rows*m)/2;
  if(!g.cityMiniLayer||g.cityMiniWorld673!==w||g.cityMiniLayer.width!==mini.width||g.cityMiniLayer.height!==mini.height){g.cityMiniWorld673=w;const layer=document.createElement('canvas');layer.width=mini.width;layer.height=mini.height;const lc=layer.getContext('2d');rect(lc,0,0,layer.width,layer.height,'#26382a');for(let y=0;y<w.rows;y++)for(let x=0;x<w.cols;x++)rect(lc,ox+x*m,oy+y*m,m,m,w.terrain[y][x]==='water'?'#387b95':w.terrain[y][x]==='mine_gate'?'#a57d45':w.terrain[y][x]==='rail'?'#91765b':w.tiles[y][x]?'#544d40':w.terrain[y][x]==='grass'?'#63784a':'#b3a17e');g.cityMiniLayer=layer;}
  mc.drawImage(g.cityMiniLayer,0,0);rect(mc,ox+g.player.rx*m,oy+g.player.ry*m,Math.max(3,m),Math.max(3,m),'#7bffad');
 }
}
