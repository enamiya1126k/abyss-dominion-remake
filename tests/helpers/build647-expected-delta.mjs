import {undoAqueduct648} from './build648-expected-delta.mjs';
// Undo exactly reviewed Build647 integration for strict historical regression comparisons.
const patches={
  "src/main.js": [
    [
      "import {aqueductCombatProfile646,aqueductProgress646,beginAqueductCombat646,cancelAqueductCombat646,settleAqueductCombat646,activateAqueductCombatRecord646} from './chapterThree/AqueductCombat646.js';\nimport {AQUEDUCT_BOSS_NAME647,AQUEDUCT_BOSS_PARTS647,aqueductBossState647,aqueductBossCleared647,aqueductBossProfile647,beginAqueductBoss647,cancelAqueductBoss647,settleAqueductBoss647,aqueductBossSubtitle647} from './chapterThree/AqueductBoss647.js';",
      "import {aqueductCombatProfile646,aqueductProgress646,beginAqueductCombat646,cancelAqueductCombat646,settleAqueductCombat646,activateAqueductCombatRecord646} from './chapterThree/AqueductCombat646.js';"
    ],
    [
      " const profile=aqueductBossProfile647(save.state,frontier,run,options);if(!profile)return;",
      " const profile=aqueductCombatProfile646(save.state,frontier,run,options);if(!profile)return;"
    ],
    [
      " const openBoss647=()=>{\n  if(battle||!game?.aqueduct643||run!==chapterThreeAqueductRun643||aqueductBossState647(save.state,frontier,run,options).status!=='ready')return;\n  if(!explorationPartyMembers().some(m=>m.currentHp>0)){showToast('泉で回復してください。');return;}\n  if(run.auto377)game.chapterTwoToggleAuto();game.saveChapterTwo();\n  const cards=AQUEDUCT_BOSS_PARTS647.map(part=>'<p><img src=\"'+escapeAttribute(part.customVisualAsset)+'\" alt=\"\" width=\"48\" height=\"48\" style=\"vertical-align:middle;image-rendering:pixelated\"> '+escapeAttribute(part.name)+'</p>').join('');\n  app.insertAdjacentHTML('beforeend',Modal(AQUEDUCT_BOSS_NAME647,'<div class=\"chapter-two-help\" data-aqueduct-boss-prompt647>'+cards+'<p>復元核が回復を、加速核が速度強化を担当します。補助核を停止させるか、本体を先に狙うかは編成次第です。</p><p>全3体を撃破すれば勝利。GM模擬戦・正式報酬なし。</p></div>','挑戦する'));\n  const modal=topModal();modal.querySelector('[data-modal-primary]').onclick=()=>{\n   if(!modal.isConnected||battle||!game?.aqueduct643||run!==chapterThreeAqueductRun643)return;\n   modal.remove();startAqueductBossPractice647();\n  };\n };\n const help=()=>{\n  const count=run.records643.length;\n  const bossState647=aqueductBossState647(save.state,frontier,run,options),bossCleared647=aqueductBossCleared647(save.state,frontier,run,options);\n  const bossInfo647=bossCleared647?'<p data-aqueduct-boss-cleared647>黎明時守アクレイア・撃破済み。水路制覇！ 次の地域は開発中です。</p>':bossState647.status==='ready'?'<button type=\"button\" class=\"primary\" style=\"width:100%\" data-aqueduct-boss-start647>黎明時守アクレイアに挑戦</button>':run.completed?'<p>黎明の制御室で水路の守護者に挑戦できます。</p>':'';",
      " const help=()=>{\n  const count=run.records643.length;"
    ],
    [
      "(run.completed?'<p data-aqueduct-complete643>観測調査完了・制御盤起動済み。</p>':'')+bossInfo647",
      "(run.completed?'<p data-aqueduct-complete643>調査完了。水路の先は開発中です。</p>':'')"
    ],
    [
      "  modal.querySelector('[data-aqueduct-boss-start647]')?.addEventListener('click',()=>{if(!modal.isConnected||battle||!game?.aqueduct643)return;modal.remove();openBoss647();});\n  modal.querySelector('[data-aqueduct-return643]').onclick=()=>{",
      "  modal.querySelector('[data-aqueduct-return643]').onclick=()=>{"
    ],
    [
      "  if(object.type==='enemy'){\n   if(object.id==='aqueduct-boss647'){openBoss647();return;}\n   const encounter=aqueductEncounter646",
      "  if(object.type==='enemy'){\n   const encounter=aqueductEncounter646"
    ],
    [
      "(result.complete?'<p data-aqueduct-complete643>調査完了。黎明時守アクレイアへの挑戦が解放されました。</p><button type=\"button\" class=\"primary\" style=\"width:100%\" data-aqueduct-boss-start647>守護者に挑戦</button>':'')",
      "(result.complete?'<p data-aqueduct-complete643>調査完了。次の地域は開発中です。</p>':'')"
    ],
    [
      "  const modal=topModal();modal.classList.add('chapter-two-reward-modal');modal.querySelector('[data-modal-primary]').onclick=()=>modal.remove();modal.querySelector('[data-aqueduct-boss-start647]')?.addEventListener('click',()=>{if(!modal.isConnected||battle||!game?.aqueduct643)return;modal.remove();openBoss647();});chapterTwoAutoModal380(modal,()=>modal.remove(),run.auto377);\n }});\n for(const object",
      "  const modal=topModal();modal.classList.add('chapter-two-reward-modal');modal.querySelector('[data-modal-primary]').onclick=()=>modal.remove();chapterTwoAutoModal380(modal,()=>modal.remove(),run.auto377);\n }});\n for(const object"
    ],
    [
      " const subtitle642=frontierBossSubtitle642(globalThis.__practiceBoot450,battle);if(subtitle642)battle.specialSubtitle=subtitle642;\n const subtitle647=aqueductBossSubtitle647(globalThis.__practiceBoot450,battle);if(subtitle647)battle.specialSubtitle=subtitle647;",
      " const subtitle642=frontierBossSubtitle642(globalThis.__practiceBoot450,battle);if(subtitle642)battle.specialSubtitle=subtitle642;"
    ],
    [
      "function startAqueductBossPractice647(){\n const boot=globalThis.__practiceBoot450,run=chapterThreeAqueductRun643,frontier=chapterThreePreviewRun634;\n if(battle||!game?.aqueduct643||!boot?.preview634||!run||saveProtectionPaused621)return false;\n const started=beginAqueductBoss647(save.state,frontier,run,{boot,statsFor:calculatedStats,mpFor:maxMp});\n if(!started){showToast('水路の守護者の挑戦条件を確認してください。');return false;}\n const {ticket,opponent}=started;\n try{\n  if(!duelReady450(opponent.party))throw Error('水路の守護者を準備できませんでした');\n  const enemies=opponent.party.map((m,i)=>{\n   const e=makeDuelEnemy450(m,i,{species:SPECIES[m.speciesId],circle:null});\n   e.id='enemy-aqueduct-boss-'+i;e.aqueductId646=m.aqueductId646;e.aqueductBossPart647=m.aqueductBossPart647;e.role=m.role;e.race=m.race;\n   registerDuelSkills450(e);return e;\n  });\n  run.auto377=false;game.saveChapterTwo();stopGame();\n  startBattle(enemies,{specialBattle:true,specialBattleType:'practice450',specialTitle:AQUEDUCT_BOSS_NAME647+'との模擬戦',specialSubtitle:'復元核 稼働 ／ 加速核 稼働',aqueductBossTicket647:ticket,auto:false});\n  if(battle?.aqueductBossTicket647!==ticket)throw Error('水路の守護者戦を開始できませんでした');\n  return true;\n }catch(error){\n  if(battle?.aqueductBossTicket647===ticket){battle.resultSettled=true;clearPartySynergy();clearBattleCheckpoint({saveNow:false});battle=null;}\n  cancelAqueductBoss647(save.state,frontier,run,ticket,{boot});\n  screen='chapterTwoField';render();showToast(error?.message??'戦闘を開始できませんでした');return false;\n }\n}\nfunction finishAqueductBossPractice647(current,result,report){\n const boot=globalThis.__practiceBoot450,run=chapterThreeAqueductRun643,frontier=chapterThreePreviewRun634,ticket=current.aqueductBossTicket647;\n const receipt=settleAqueductBoss647(save.state,frontier,run,ticket,current,result,{boot});\n if(!receipt.ok)cancelAqueductBoss647(save.state,frontier,run,ticket,{boot});\n clearPartySynergy();clearBattleCheckpoint({saveNow:false});\n if(result==='敗北')fullyRecoverParty();\n document.querySelector('.battle-screen')?.remove();app.classList.remove('battle-active');battle=null;\n const summary=()=>{\n  const status=receipt.won?'黎明時守アクレイアを撃破しました。水路制覇！ 次の地域は開発中です。':'守護者は未撃破です。再挑戦できます。';\n  app.insertAdjacentHTML('beforeend',Modal('模擬戦・'+escapeAttribute(result),'<div class=\"practice-result450\"><h2>'+escapeAttribute(result)+'</h2><section data-aqueduct-boss-result647><h3>'+AQUEDUCT_BOSS_NAME647+'</h3><p>'+status+'</p></section><p>本編のHP・MP・アイテム・報酬・進行には影響しません。</p></div>','探索へ戻る'));\n  const modal=topModal();const finish=()=>{modal.remove();screen='chapterTwoField';render();};modal._onDismiss=finish;modal.querySelector('[data-modal-primary]').onclick=finish;\n };\n const modal=openBattleContributionReport(report,summary,{auto:false});modal.querySelector('[data-modal-primary]').textContent='結果を見る';\n}\nfunction startAqueductPractice646(id){",
      "function startAqueductPractice646(id){"
    ],
    [
      " if(globalThis.__practiceBoot450?.preview634&&current.aqueductBossTicket647)return finishAqueductBossPractice647(current,result,report);\n if(globalThis.__practiceBoot450?.preview634&&current.aqueductTicket646)return finishAqueductPractice646(current,result,report);",
      " if(globalThis.__practiceBoot450?.preview634&&current.aqueductTicket646)return finishAqueductPractice646(current,result,report);"
    ]
  ],
  "src/core/config.js": [
    [
      "APP_VERSION=\"3.1.326\"",
      "APP_VERSION=\"3.1.325\""
    ]
  ],
  "src/chapterThree/ChapterThreeGate632.js": [
    [
      "水路探索・守備隊3戦・水路の守護者戦を検証できます。",
      "水路探索・守備隊3戦を検証できます。"
    ]
  ],
  "src/core/NoticeSystem.js": [
    [
      "export const NOTICE_DEFINITIONS=Object.freeze([\n {\n  id:\"build647-chapter-three-aqueduct-boss\",\n  kind:\"update\",icon:\"⚔️\",label:\"アップデート\",publishedAt:\"2026-12-10\",requiresChapterThree:true,\n  title:\"第三章・黎明時守アクレイア\",\n  body:\"GM模擬探索の黎明の水路で3部隊を撃破し、全観測記録を集めて制御盤を起動すると、黎明時守アクレイアに挑戦できます。\",\n  details:[\"本体・水位の復元核・刻時の加速核の3体連携戦\",\"補助核の稼働状況を表示。敗北・撤退・引き分け後も再挑戦可能\",\"GM限定の試作。正式報酬・次地域は未実装。本編セーブには反映しません\"]\n },\n",
      "export const NOTICE_DEFINITIONS=Object.freeze([\n"
    ]
  ]
};
export function undoAqueduct647(path,source){source=undoAqueduct648(path,source);for(const [after,before] of [...(patches[path]??[])].reverse()){if(source.split(after).length!==2)throw Error('Unexpected Build647 delta: '+path);source=source.replace(after,()=>before);}return source;}
