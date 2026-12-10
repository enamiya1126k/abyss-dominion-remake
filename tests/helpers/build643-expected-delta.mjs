// Exact reviewed reversible GM-only changes; previous strict comparisons remain enforced.
const patches={
  "src/main.js": [
    [
      "chapterThreeAqueductRun643=null;chapterThreePreviewRun634=createChapterThreePreviewRun634();save.state.settings.minimapVisible=true;",
      "chapterThreePreviewRun634=createChapterThreePreviewRun634();save.state.settings.minimapVisible=true;"
    ],
    [
      "function drawCampaignKey(key){\n if(game?.aqueduct643&&key?.aqueduct643){if(!key.collected){drawExploreGlow(key,'#9cdbce',2.2,.25);drawExplorationGroundAsset(key,cachedExplorationImage(key.asset),key.id==='aqueduct-control643'?1.9:1.5);}return;}\n if(!key||key.collected)return;",
      "function drawCampaignKey(key){\n if(!key||key.collected)return;"
    ],
    [
      "function renderChapterThreeAqueduct643(){\n const run=chapterThreeAqueductRun643,frontier=chapterThreePreviewRun634,options={boot:globalThis.__practiceBoot450};\n if(!aqueductAllowed643(save.state,frontier,run,options)){chapterThreeAqueductRun643=null;return renderChapterThreePreview634();}\n stopGame();\n const profile={...AQUEDUCT_PROFILE643,run};\n app.innerHTML=ChapterTwoScreen(save.state,profile);\n const syncAuto=on=>{const b=document.getElementById('exploreAutoToggle');b?.classList.toggle('active',on);b?.setAttribute('aria-pressed',String(on));if(b)b.querySelector('small').textContent=on?'ON':'OFF';};\n const help=()=>{\n  const count=run.records643.length;\n  app.insertAdjacentHTML('beforeend',Modal('第3章・黎明の水路','<div class=\"chapter-two-help\" data-aqueduct-help643><h3>黎明の水路（仮）</h3><p>門を越えた先に、静かに水が流れる回廊が広がっている。西・東・時計室の記録端末を調べ、黎明の制御盤を起動しよう。</p><p>観測記録 '+count+'/3</p>'+(run.completed?'<p data-aqueduct-complete643>調査完了。水路の先は開発中です。</p>':'')+'<p>この地域はGM専用。新規戦闘・本編報酬はありません。前の地域へ戻っても記録と位置を保持します。</p><button type=\"button\" class=\"primary\" style=\"width:100%\" data-aqueduct-return643>境界の荒野へ戻る</button></div>','探索へ戻る'));\n  const modal=topModal();modal.querySelector('[data-modal-primary]').onclick=closeTopModal;\n  modal.querySelector('[data-aqueduct-return643]').onclick=()=>{\n   if(!modal.isConnected||battle||!game?.aqueduct643||run!==chapterThreeAqueductRun643)return;\n   run.auto377=false;game.saveChapterTwo();modal.remove();stopGame();chapterThreeAqueductRun643=null;render();\n  };\n };\n const map=()=>{\n  if(!game?.aqueduct643)return;game.saveChapterTwo();\n  app.insertAdjacentHTML('beforeend',Modal('黎明の水路・マップ',chapterTwoMapMarkup(game.world,run,profile),'探索へ戻る'));\n  const modal=topModal();modal.classList.add('chapter-two-help-modal');modal.querySelector('[data-modal-primary]').onclick=()=>modal.remove();\n  modal.querySelectorAll('[data-ch2-map-room]').forEach(b=>b.onclick=()=>{modal.remove();game?.chapterTwoNavigate?.(Number(b.dataset.ch2MapRoom));});\n };\n game={preview634:true,aqueduct643:true};\n mountChapterTwoField(game,{canvas:document.getElementById('gameCanvas'),Entity,Camera,findPath:path,drawScene:draw,bindInput,updateTrail:updateExplorationPartyTrail,TILE,run,profile,onSave:()=>{},onAutoChange:syncAuto,blocked:()=>Boolean(battle||document.querySelector('.game-modal')),onContact:object=>{\n  if(object.type==='door'){if(moveAqueduct643(save.state,frontier,run,object.id,options))render();return;}\n  if(object.type==='spring'){recoverChapterTwoSpring418(object);return;}\n  if(object.type!=='key')return;\n  const result=activateAqueduct643(save.state,frontier,run,object.id,options);if(!result.ok)return;\n  render();\n  app.insertAdjacentHTML('beforeend',Modal(result.title,'<div class=\"chapter-two-reward\" data-aqueduct-receipt643><h3>'+escapeAttribute(result.title)+'</h3><p>'+escapeAttribute(result.text)+'</p><p>観測記録 '+result.count+'/3</p>'+(result.complete?'<p data-aqueduct-complete643>調査完了。次の地域は開発中です。</p>':'')+'<p>GM内の記録です。本編の報酬には反映されません。</p></div>','探索へ戻る'));\n  const modal=topModal();modal.classList.add('chapter-two-reward-modal');modal.querySelector('[data-modal-primary]').onclick=()=>modal.remove();chapterTwoAutoModal380(modal,()=>modal.remove(),run.auto377);\n }});\n for(const object of game.chapterTwoObjects??[])if(object.type==='key'&&object.aqueduct643){const source=game.world.campaignKeys.find(key=>key.id===object.id);if(source)object.label=source.label;}\n document.getElementById('centerCamera').onclick=()=>game?.centerChapterTwo?.();\n document.getElementById('resourceHelp').onclick=help;document.querySelector('[data-ch2-help]').onclick=help;\n bindMovableMapToggle({onMapTap:map,onAutoTap:()=>game?.chapterTwoToggleAuto?.(),alwaysVisible:true,holdDelay:260,toggleMapButton:true});\n const menu=target=>{stopGame();snapshot=null;if(target==='formation')formationOrigin='chapterTwoField';else if(target==='equipment')navigationOrigin='chapterTwoField';else inventoryNavigationOrigin='chapterTwoField';go(target);};\n document.getElementById('pauseParty').onclick=()=>menu('formation');document.getElementById('fieldEquipment').onclick=()=>menu('equipment');document.getElementById('pauseItems').onclick=()=>{inventoryCategory='consumable';menu('inventory');};\n const homeButton=document.getElementById('returnHome');homeButton.innerHTML='<i>'+pixelIcon('rest')+'</i>拠点へ';homeButton.onclick=()=>{stopGame();parent.postMessage({type:'practice-close450'},new URL(document.baseURI).origin);};\n document.getElementById('toggleExplorePartyHud').onclick=()=>{save.state.settings.explorePartyHudCollapsed=!save.state.settings.explorePartyHudCollapsed;render();};\n document.querySelectorAll('[data-explore-monster]').forEach(b=>b.onclick=()=>{equipmentTarget=b.dataset.exploreMonster;menu('equipment');});\n}\n\nfunction recoverChapterTwoSpring418(spring,now=performance.now()){",
      "function recoverChapterTwoSpring418(spring,now=performance.now()){"
    ],
    [
      "  modal.querySelector('[data-aqueduct-enter643]')?.addEventListener('click',()=>{\n   if(!modal.isConnected||battle||!game?.preview634||game.aqueduct643||run!==chapterThreePreviewRun634)return;\n   const next=enterAqueduct643(save.state,run,storyOptions641);if(!next)return;\n   run.auto377=false;game.saveChapterTwo();modal.remove();stopGame();chapterThreeAqueductRun643=next;render();\n  });\n  modal.querySelector('[data-frontier-open-gate642]')?.addEventListener('click',()=>{if(!modal.isConnected||battle||!game?.preview634)return;modal.remove();openGate642();});",
      "  modal.querySelector('[data-frontier-open-gate642]')?.addEventListener('click',()=>{if(!modal.isConnected||battle||!game?.preview634)return;modal.remove();openGate642();});"
    ],
    [
      "  const passage643=gate642.cleared?'<p><button type=\"button\" class=\"primary\" data-aqueduct-enter643 style=\"width:100%\">第2地域・黎明の水路へ</button></p>':'';\n  app.insertAdjacentHTML('beforeend',Modal('第3章・GM探索検証','<div class=\"chapter-two-help\"><h3>境界の荒野（仮）</h3><p>6区画を歩き、泉と検証用宝箱から貸出装備を受け取り、要塞前広場の検証部隊に挑戦できます。第3章専用の地形と建物・旗などの装飾を試作しています。</p><p>編成画面の控えに第3章の貸出魔物3体を追加しています。勝利時、生存している通常成長の参加魔物に次Lv必要EXPの25%を訓練用に付与します。初勝利後は要塞前広場のこのヘルプから再戦できます。すべてGM内の仮調整で、終了時に破棄されます。</p>'+story641+boss642+passage643+gear640+training+'</div>','探索へ戻る'));",
      "  app.insertAdjacentHTML('beforeend',Modal('第3章・GM探索検証','<div class=\"chapter-two-help\"><h3>境界の荒野（仮）</h3><p>6区画を歩き、泉と検証用宝箱から貸出装備を受け取り、要塞前広場の検証部隊に挑戦できます。第3章専用の地形と建物・旗などの装飾を試作しています。</p><p>編成画面の控えに第3章の貸出魔物3体を追加しています。勝利時、生存している通常成長の参加魔物に次Lv必要EXPの25%を訓練用に付与します。初勝利後は要塞前広場のこのヘルプから再戦できます。すべてGM内の仮調整で、終了時に破棄されます。</p>'+story641+boss642+gear640+training+'</div>','探索へ戻る'));"
    ],
    [
      "gate642.cleared?'黎明の水路へ':gate642.status==='ready'",
      "gate642.cleared?'国境の試練・制覇':gate642.status==='ready'"
    ],
    [
      "function renderChapterThreePreview634(){\n if(!globalThis.__practiceBoot450?.preview634||!chapterThreeUnlocked632(save.state)||!chapterThreePreviewRun634)return;\n if(chapterThreeAqueductRun643)return renderChapterThreeAqueduct643();",
      "function renderChapterThreePreview634(){\n if(!globalThis.__practiceBoot450?.preview634||!chapterThreeUnlocked632(save.state)||!chapterThreePreviewRun634)return;"
    ],
    [
      "let chapterThreePreviewRun634=null;\nlet chapterThreeAqueductRun643=null;",
      "let chapterThreePreviewRun634=null;"
    ],
    [
      "import {FRONTIER_BOSS_NAME642,FRONTIER_BOSS_ART642,FRONTIER_ARMOR642,frontierGateState642,touchFrontierSigil642,prepareFrontierBoss642,frontierBossSubtitle642,settleFrontierBoss642} from './chapterThree/FrontierBoss642.js';\nimport {AQUEDUCT_AREA643,AQUEDUCT_PROFILE643,enterAqueduct643,aqueductAllowed643,moveAqueduct643,activateAqueduct643} from './chapterThree/Aqueduct643.js';",
      "import {FRONTIER_BOSS_NAME642,FRONTIER_BOSS_ART642,FRONTIER_ARMOR642,frontierGateState642,touchFrontierSigil642,prepareFrontierBoss642,frontierBossSubtitle642,settleFrontierBoss642} from './chapterThree/FrontierBoss642.js';"
    ]
  ],
  "src/chapterThree/ChapterThreeGate632.js": [
    [
      "三紋の封門・新ボス戦・第2地域の水路探索を検証できます。",
      "三紋の封門・新ボス戦を検証できます。"
    ]
  ],
  "src/core/config.js": [
    [
      "APP_VERSION=\"3.1.322\"",
      "APP_VERSION=\"3.1.321\""
    ]
  ],
  "src/core/NoticeSystem.js": [
    [
      "export const NOTICE_DEFINITIONS=Object.freeze([\n {\n  id:\"build643-chapter-three-aqueduct\",\n  kind:\"update\",icon:\"🌊\",label:\"アップデート\",publishedAt:\"2026-12-10\",requiresChapterThree:true,\n  title:\"第三章・黎明の水路\",\n  body:\"GM模擬探索で封門機兵オルヴェンを撃破すると、第2地域・黎明の水路へ進めます。6区画の水路を探索し、三つの観測記録と制御盤を調べましょう。\",\n  details:[\"独自の4種の地形素材・端末2種\",\"前地域へ戻ってもGM内の探索位置・観測記録・編成を維持\",\"新地域の戦闘・正式報酬は未実装。終了時に破棄し、本編には影響しません\"]\n },\n",
      "export const NOTICE_DEFINITIONS=Object.freeze([\n"
    ]
  ]
};
export function undoFrontier643(path,source){for(const [after,before] of patches[path]??[]){if(source.split(after).length!==2)throw Error('Unexpected Build643 delta: '+path);source=source.replace(after,()=>before);}return source;}
