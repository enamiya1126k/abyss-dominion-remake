// Exact reviewed reversible GM-only changes; prior strict regression comparisons remain enforced.
const patches={
  "src/main.js": [
    [
      "  const e=makeDuelEnemy450(m,i,{species:SPECIES[m.speciesId],circle});if(frontier){e.id='enemy-frontier-'+i;e.frontierId637=m.frontierId637;e.role=m.role;e.race=m.race;}registerDuelSkills450(e);return e;",
      "  const e=makeDuelEnemy450(m,i,{species:SPECIES[m.speciesId],circle});if(frontier){e.frontierId637=m.frontierId637;e.role=m.role;e.race=m.race;}registerDuelSkills450(e);return e;"
    ],
    [
      "  const summary=()=>{\n   const rows=training639.rows.map(row=>{const m=save.state.monsters.find(x=>x.id===row.id);return '<p><b>'+escapeAttribute(displayName(m))+'</b>　EXP +'+row.exp.toLocaleString()+(row.afterLevel>row.beforeLevel?'　Lv.'+row.beforeLevel+' → '+row.afterLevel:'')+'</p>';}).join('');\n   const reward=training639.ok?'<section data-frontier-training639><h3>GM訓練EXP</h3>'+(rows||'<p>今回は成長上限または訓練対象外のためEXP加算なし。</p>')+'<p>累計訓練勝利 '+training639.wins+'回。要塞前広場のヘルプから再戦できます。</p></section>':'';\n   app.insertAdjacentHTML('beforeend',Modal('模擬戦・'+result,'<div class=\"practice-result450\"><h2>'+escapeAttribute(result)+'</h2>'+reward+'<p>本編のHP・MP・アイテム・報酬・進行には影響しません。</p></div>','探索へ戻る'));const modal=topModal();const finish=()=>{modal.remove();back();};modal._onDismiss=finish;modal.querySelector('[data-modal-primary]').onclick=finish;\n  };",
      "  const summary=()=>{app.insertAdjacentHTML('beforeend',Modal('模擬戦・'+result,'<div class=\"practice-result450\"><h2>'+escapeAttribute(result)+'</h2><p>本編のHP・MP・アイテム・報酬・進行には影響しません。</p></div>','探索へ戻る'));const modal=topModal();const finish=()=>{modal.remove();back();};modal._onDismiss=finish;modal.querySelector('[data-modal-primary]').onclick=finish;};"
    ],
    [
      "  clearPartySynergy();clearBattleCheckpoint({saveNow:false});\n  const vitals639=new Map(current.party.map(m=>[m.id,captureVitalSnapshot(m)]));\n  const training639=settleFrontierTraining639(save.state,run,current,result,{boot:globalThis.__practiceBoot450,totalExperience,expNeedFor,applyTotalExperience});\n  if(training639.rows.length){normalizeEquipmentState();for(const row of training639.rows){const m=save.state.monsters.find(x=>x.id===row.id);if(m)restoreVitalSnapshot(m,vitals639.get(m.id));}}\n  if(result==='敗北')fullyRecoverParty();",
      "  clearPartySynergy();clearBattleCheckpoint({saveNow:false});\n  if(result==='敗北')fullyRecoverParty();"
    ],
    [
      "specialSubtitle:frontier?'GM模擬戦・訓練EXPのみ':'AI対戦・報酬なし'",
      "specialSubtitle:frontier?'GM模擬戦・報酬なし':'AI対戦・報酬なし'"
    ],
    [
      "recordBattleDamage(a,applied.damage);registerWeaponFinisher(a,e,applied.beforeHp);total+=applied.damage;targetTotal+=applied.damage;await animateHit(e.id,critical);if(critical&&applied.damage)burstParticles(e.id,\"critical\",14);const pursuit639=frontierPursuitCue639(globalThis.__practiceBoot450,a,skill,statusBonus,applied.damage);if(pursuit639)addBattleLog(battle,`${displayName(a)}：毒追撃 ×${statusBonus}`);await floatText(applied.damage?`${pursuit639?\"毒追撃 \":\"\"}${critical?\"会心 \":\"\"}-${applied.damage}`:\"完全ガード\",e.id,applied.damage?(critical?\"critical\":\"skill\"):\"guard\",applied.damage>0?affinity620:1)",
      "recordBattleDamage(a,applied.damage);registerWeaponFinisher(a,e,applied.beforeHp);total+=applied.damage;targetTotal+=applied.damage;await animateHit(e.id,critical);if(critical&&applied.damage)burstParticles(e.id,\"critical\",14);await floatText(applied.damage?`${critical?\"会心 \":\"\"}-${applied.damage}`:\"完全ガード\",e.id,applied.damage?(critical?\"critical\":\"skill\"):\"guard\",applied.damage>0?affinity620:1)"
    ],
    [
      "GM用の仮調整戦闘。勝利するとGM内限定の訓練EXPを獲得します。勝敗・消費アイテムは本編に反映されません。",
      "GM用の仮調整戦闘。勝敗・消費アイテムは本編に反映されません。"
    ],
    [
      "  const rematch=canFrontierRematch639(save.state,run,{boot:globalThis.__practiceBoot450});\n  const training=rematch?'<p>訓練勝利：'+(Number(run.trainingWins639)||0)+'回</p><button type=\"button\" class=\"primary\" data-frontier-rematch639 style=\"width:100%\">国境守備隊に再戦</button>':'';\n  app.insertAdjacentHTML('beforeend',Modal('第3章・GM探索検証','<div class=\"chapter-two-help\"><h3>境界の荒野（仮）</h3><p>6区画を歩き、泉と検証用宝箱を確認し、要塞前広場の検証部隊に挑戦できます。第3章専用の地形と建物・旗などの装飾を試作しています。</p><p>編成画面の控えに第3章の貸出魔物3体を追加しています。勝利時、生存している通常成長の参加魔物に次Lv必要EXPの25%を訓練用に付与します。初勝利後は要塞前広場のこのヘルプから再戦できます。すべてGM内の仮調整で、終了時に破棄されます。</p>'+training+'</div>','探索へ戻る'));\n  const modal=topModal();modal.querySelector('[data-modal-primary]').onclick=closeTopModal;\n  modal.querySelector('[data-frontier-rematch639]')?.addEventListener('click',()=>{\n   if(!modal.isConnected||battle||!game?.preview634||run!==chapterThreePreviewRun634||!canFrontierRematch639(save.state,run,{boot:globalThis.__practiceBoot450}))return;\n   if(!explorationPartyMembers().some(m=>m.currentHp>0)){showToast('泉で回復してください。');return;}\n   run.auto377=false;syncAuto(false);game.saveChapterTwo();modal.remove();stopGame();startPracticeChild450({fromField:true});\n  });",
      "  app.insertAdjacentHTML('beforeend',Modal('第3章・GM探索検証','<div class=\"chapter-two-help\"><h3>境界の荒野（仮）</h3><p>6区画を歩き、泉と検証用宝箱を確認し、要塞前広場の検証部隊に挑戦できます。第3章専用の地形と建物・旗などの装飾を試作しています。</p><p>この探索は本編から隔離されています。編成画面の控えに第3章の貸出魔物3体を追加しています。既存の魔物との交代・固有技・装備を試せます。閉じると全て破棄されます。正式報酬・バランスは未設定です。</p></div>','探索へ戻る'));topModalButton().onclick=closeTopModal;"
    ],
    [
      "import {grantFrontierAllies638} from './chapterThree/FrontierAllies638.js';\nimport {canFrontierRematch639,frontierPursuitCue639,settleFrontierTraining639} from './chapterThree/FrontierTraining639.js';",
      "import {grantFrontierAllies638} from './chapterThree/FrontierAllies638.js';"
    ]
  ],
  "src/chapterThree/ChapterThreeGate632.js": [
    [
      "新規敵3体との戦闘、貸出魔物との混成、GM限定訓練EXPと再戦を検証できます。",
      "新規敵3体との戦闘、貸出魔物と既存魔物の混成を検証できます。"
    ]
  ],
  "src/core/config.js": [
    [
      "APP_VERSION=\"3.1.318\"",
      "APP_VERSION=\"3.1.317\""
    ]
  ],
  "src/core/NoticeSystem.js": [
    [
      "export const NOTICE_DEFINITIONS=Object.freeze([\n {\n  id:\"build639-chapter-three-frontier-training\",\n  kind:\"update\",icon:\"⚔️\",label:\"アップデート\",publishedAt:\"2026-12-10\",requiresChapterThree:true,\n  title:\"第三章・GM訓練EXPと再戦\",\n  body:\"GM模擬戦で勝利すると、生存した通常成長の参加魔物へ仮の訓練EXPを付与します。要塞前広場のヘルプから守備隊に再戦できます。\",\n  details:[\"次Lv必要EXPの25%を仮付与。正式な報酬ではありません\",\"ヴェイラの毒追撃が成立するとダメージ表示に毒追撃と出ます\",\"GM終了時にすべて破棄。本編の戦闘UI・セーブ・サーバーは維持します\"]\n },\n",
      "export const NOTICE_DEFINITIONS=Object.freeze([\n"
    ]
  ]
};
export function undoFrontier639(path,source){for(const [after,before] of patches[path]??[]){if(source.split(after).length!==2)throw Error('Unexpected Build639 delta: '+path);source=source.replace(after,()=>before);}return source;}
