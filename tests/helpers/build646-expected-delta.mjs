import {undoAqueduct647} from './build647-expected-delta.mjs';
// Undo exactly reviewed Build646 integration for strict historical regression comparisons.
const patches={
  "src/main.js": [
    [
      "import {AQUEDUCT_AREA643,AQUEDUCT_PROFILE643,enterAqueduct643,aqueductAllowed643,moveAqueduct643,activateAqueduct643} from './chapterThree/Aqueduct643.js';\nimport {AQUEDUCT_ENEMIES646,aqueductEncounter646} from './chapterThree/AqueductEnemies646.js';\nimport {aqueductCombatProfile646,aqueductProgress646,beginAqueductCombat646,cancelAqueductCombat646,settleAqueductCombat646,activateAqueductCombatRecord646} from './chapterThree/AqueductCombat646.js';",
      "import {AQUEDUCT_AREA643,AQUEDUCT_PROFILE643,enterAqueduct643,aqueductAllowed643,moveAqueduct643,activateAqueduct643} from './chapterThree/Aqueduct643.js';"
    ],
    [
      " const profile=aqueductCombatProfile646(save.state,frontier,run,options);if(!profile)return;",
      " const profile={...AQUEDUCT_PROFILE643,run};"
    ],
    [
      "西・東・時計室の守備隊を倒し、記録端末を調べ、黎明の制御盤を起動しよう。</p><p data-aqueduct-wins646>守備隊撃破 '+aqueductProgress646(save.state,frontier,run,options).count+'/3</p><p>観測記録 '+count+'/3</p>",
      "西・東・時計室の記録端末を調べ、黎明の制御盤を起動しよう。</p><p>観測記録 '+count+'/3</p>"
    ],
    [
      "この地域はGM専用。戦闘は試作、正式報酬はありません。前の地域へ戻っても撃破・記録・位置を保持します。",
      "この地域はGM専用。新規戦闘・本編報酬はありません。前の地域へ戻っても記録と位置を保持します。"
    ],
    [
      "  if(object.type==='enemy'){\n   const encounter=aqueductEncounter646(save.state,frontier,run,options);\n   if(!encounter||encounter.id!==object.id||aqueductProgress646(save.state,frontier,run,options).won.includes(object.id))return;\n   run.auto377=false;syncAuto(false);\n   if(!explorationPartyMembers().some(m=>m.currentHp>0)){showToast('泉で回復してください。');return;}\n   const names=encounter.members.map(id=>AQUEDUCT_ENEMIES646.find(m=>m.id===id).name).join('・');\n   app.insertAdjacentHTML('beforeend',Modal(encounter.name,'<div class=\"chapter-two-help\" data-aqueduct-encounter646=\"'+escapeAttribute(encounter.id)+'\"><p>'+escapeAttribute(names)+'が待ち構えている。</p><p>勝利すると、この区画の観測端末が解放されます。敗北・撤退後も再挑戦できます。</p><p>GM模擬戦・正式報酬なし。</p></div>','挑戦する'));\n   const modal=topModal();modal.querySelector('[data-modal-primary]').onclick=()=>{\n    if(!modal.isConnected||battle||!game?.aqueduct643||run!==chapterThreeAqueductRun643)return;\n    modal.remove();startAqueductPractice646(encounter.id);\n   };\n   return;\n  }\n  if(object.type!=='key')return;\n  const result=activateAqueductCombatRecord646(save.state,frontier,run,object.id,options);if(!result.ok)return;",
      "  if(object.type!=='key')return;\n  const result=activateAqueduct643(save.state,frontier,run,object.id,options);if(!result.ok)return;"
    ],
    [
      "function startAqueductPractice646(id){\n const boot=globalThis.__practiceBoot450,run=chapterThreeAqueductRun643,frontier=chapterThreePreviewRun634;\n if(battle||!game?.aqueduct643||!boot?.preview634||!run||saveProtectionPaused621)return false;\n const started=beginAqueductCombat646(save.state,frontier,run,id,{boot,statsFor:calculatedStats,mpFor:maxMp});\n if(!started){showToast('守備隊の挑戦条件を確認してください。');return false;}\n const {ticket,opponent}=started;\n try{\n  if(!duelReady450(opponent.party))throw Error('水路の部隊を準備できませんでした');\n  const enemies=opponent.party.map((m,i)=>{\n   const e=makeDuelEnemy450(m,i,{species:SPECIES[m.speciesId],circle:null});\n   e.id='enemy-aqueduct-'+i;e.aqueductId646=m.aqueductId646;e.aqueductEncounter646=opponent.aqueductEncounter646;e.role=m.role;e.race=m.race;\n   registerDuelSkills450(e);return e;\n  });\n  run.auto377=false;game.saveChapterTwo();stopGame();\n  startBattle(enemies,{specialBattle:true,specialBattleType:'practice450',specialTitle:opponent.displayName+'との模擬戦',specialSubtitle:'GM模擬戦・観測端末の解放',aqueductTicket646:ticket,auto:false});\n  if(battle?.aqueductTicket646!==ticket)throw Error('水路の戦闘を開始できませんでした');\n  return true;\n }catch(error){\n  if(battle?.aqueductTicket646===ticket){battle.resultSettled=true;clearPartySynergy();clearBattleCheckpoint({saveNow:false});battle=null;}\n  cancelAqueductCombat646(save.state,frontier,run,ticket,{boot});\n  screen='chapterTwoField';render();showToast(error?.message??'戦闘を開始できませんでした');return false;\n }\n}\nfunction finishAqueductPractice646(current,result,report){\n const boot=globalThis.__practiceBoot450,run=chapterThreeAqueductRun643,frontier=chapterThreePreviewRun634,ticket=current.aqueductTicket646;\n const receipt=settleAqueductCombat646(save.state,frontier,run,ticket,current,result,{boot});\n if(!receipt.ok)cancelAqueductCombat646(save.state,frontier,run,ticket,{boot});\n clearPartySynergy();clearBattleCheckpoint({saveNow:false});\n if(result==='敗北')fullyRecoverParty();\n document.querySelector('.battle-screen')?.remove();app.classList.remove('battle-active');battle=null;\n const summary=()=>{\n  const status=receipt.won?'守備隊を撃破しました。観測端末が解放されました。':'観測端末は未解放です。再挑戦できます。';\n  app.insertAdjacentHTML('beforeend',Modal('模擬戦・'+escapeAttribute(result),'<div class=\"practice-result450\"><h2>'+escapeAttribute(result)+'</h2><section data-aqueduct-battle-result646><h3>'+escapeAttribute(receipt.name??'水路守備隊')+'</h3><p>'+status+'</p><p>守備隊撃破 '+(receipt.count??aqueductProgress646(save.state,frontier,run,{boot})?.count??0)+'/3</p></section><p>本編のHP・MP・アイテム・報酬・進行には影響しません。</p></div>','探索へ戻る'));\n  const modal=topModal();const finish=()=>{modal.remove();screen='chapterTwoField';render();};modal._onDismiss=finish;modal.querySelector('[data-modal-primary]').onclick=finish;\n };\n const modal=openBattleContributionReport(report,summary,{auto:false});modal.querySelector('[data-modal-primary]').textContent='結果を見る';\n}\nfunction startPracticeChild450({fromField=false,frontierBoss642=false}={}){",
      "function startPracticeChild450({fromField=false,frontierBoss642=false}={}){"
    ],
    [
      " const report=battleContributionSnapshot(current);audio.setScene(result==='勝利'?'victory':'defeat');\n if(globalThis.__practiceBoot450?.preview634&&current.aqueductTicket646)return finishAqueductPractice646(current,result,report);\n if(globalThis.__practiceBoot450?.preview634&&chapterThreePreviewRun634){",
      " const report=battleContributionSnapshot(current);audio.setScene(result==='勝利'?'victory':'defeat');\n if(globalThis.__practiceBoot450?.preview634&&chapterThreePreviewRun634){"
    ],
    [
      "attackElement=element??(e.frontierId637||e.aqueductId646?e.element:SPECIES[e.speciesId]?.element)",
      "attackElement=element??(e.frontierId637?e.element:SPECIES[e.speciesId]?.element)"
    ]
  ],
  "src/core/config.js": [
    [
      "APP_VERSION=\"3.1.325\"",
      "APP_VERSION=\"3.1.324\""
    ]
  ],
  "src/chapterThree/ChapterThreeGate632.js": [
    [
      "第2地域の水路探索・守備隊3戦を検証できます。",
      "第2地域の水路探索を検証できます。"
    ]
  ],
  "src/core/NoticeSystem.js": [
    [
      "export const NOTICE_DEFINITIONS=Object.freeze([\n {\n  id:\"build646-chapter-three-aqueduct-combat\",\n  kind:\"update\",icon:\"⚔️\",label:\"アップデート\",publishedAt:\"2026-12-10\",requiresChapterThree:true,\n  title:\"第三章・水路の守備隊\",\n  body:\"GM模擬探索の黎明の水路に3体の新魔物と3つの守備隊を追加しました。各部隊を撃破すると観測端末を調べられます。\",\n  details:[\"水鎧蟹リヴァル・記晶魚セフィル・刻輪鳥クロノア\",\"敗北・撤退・引き分け後も再挑戦可能。正式報酬はありません\",\"GM終了時に破棄し、通常の第1・2章およびセーブには反映しません\"]\n },\n",
      "export const NOTICE_DEFINITIONS=Object.freeze([\n"
    ]
  ]
};
export function undoAqueduct646(path,source){source=undoAqueduct647(path,source);for(const [after,before] of [...(patches[path]??[])].reverse()){if(source.split(after).length!==2)throw Error('Unexpected Build646 delta: '+path);source=source.replace(after,()=>before);}return source;}
