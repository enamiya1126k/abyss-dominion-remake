// Exact reviewed reversible GM-only changes; previous strict comparisons remain enforced.
const patches={
  "src/main.js": [
    [
      "   const bossSummary642=isBoss642?'<section data-frontier-boss-result642><h3>'+FRONTIER_BOSS_NAME642+'</h3><p>'+(bossResult642?.ok?'三紋の封門・撃破記録を更新しました。':'封門は開いたままです。再挑戦できます。')+'</p><p>GM限定・訓練EXPおよび正式報酬なし。</p></section>':'';\n   app.insertAdjacentHTML('beforeend',Modal('模擬戦・'+result,'<div class=\"practice-result450\"><h2>'+escapeAttribute(result)+'</h2>'+reward+bossSummary642+'<p>本編のHP・MP・アイテム・報酬・進行には影響しません。</p></div>','探索へ戻る'));const modal=topModal();const finish=()=>{modal.remove();back();};modal._onDismiss=finish;modal.querySelector('[data-modal-primary]').onclick=finish;",
      "   app.insertAdjacentHTML('beforeend',Modal('模擬戦・'+result,'<div class=\"practice-result450\"><h2>'+escapeAttribute(result)+'</h2>'+reward+'<p>本編のHP・MP・アイテム・報酬・進行には影響しません。</p></div>','探索へ戻る'));const modal=topModal();const finish=()=>{modal.remove();back();};modal._onDismiss=finish;modal.querySelector('[data-modal-primary]').onclick=finish;"
    ],
    [
      "  const training639=isBoss642?{ok:false,rows:[],wins:0}:settleFrontierTraining639(save.state,run,current,result,{boot:globalThis.__practiceBoot450,totalExperience,expNeedFor,applyTotalExperience});",
      "  const training639=settleFrontierTraining639(save.state,run,current,result,{boot:globalThis.__practiceBoot450,totalExperience,expNeedFor,applyTotalExperience});"
    ],
    [
      "  const run=chapterThreePreviewRun634,isBoss642=current.enemies?.length===1&&current.enemies[0]?.frontierBoss642===true;\n  const bossResult642=isBoss642?settleFrontierBoss642(save.state,run,current,result,{boot:globalThis.__practiceBoot450}):null;\n  if(!isBoss642)settleChapterThreePreview634(run,result);",
      "  const run=chapterThreePreviewRun634;settleChapterThreePreview634(run,result);"
    ],
    [
      "specialSubtitle:frontierBoss642?'三紋装甲 3/3・被ダメージ 45%軽減':frontier?'GM模擬戦・訓練EXPのみ':'AI対戦・報酬なし'",
      "specialSubtitle:frontier?'GM模擬戦・訓練EXPのみ':'AI対戦・報酬なし'"
    ],
    [
      "  const e=makeDuelEnemy450(m,i,{species:SPECIES[m.speciesId],circle});if(frontier){e.id='enemy-frontier-'+i;e.frontierId637=m.frontierId637;e.role=m.role;e.race=m.race;}\n  if(frontierBoss642&&m.frontierBoss642===true){e.id='enemy-frontier-boss642';e.frontierBoss642=true;e.boss=true;e.floorBossPassive={...FRONTIER_ARMOR642};e._floorBossArmorLayers=FRONTIER_ARMOR642.startingArmorLayers;}\n  registerDuelSkills450(e);return e;",
      "  const e=makeDuelEnemy450(m,i,{species:SPECIES[m.speciesId],circle});if(frontier){e.id='enemy-frontier-'+i;e.frontierId637=m.frontierId637;e.role=m.role;e.race=m.race;}registerDuelSkills450(e);return e;"
    ],
    [
      " const frontier=Boolean(boot.preview634&&fromField);\n if(frontierBoss642&&!frontier)return;\n const opponent=frontierBoss642?prepareFrontierBoss642(save.state,chapterThreePreviewRun634,{boot,statsFor:calculatedStats,mpFor:maxMp}):frontier?prepareFrontierOpponent637(save.state,{statsFor:calculatedStats,mpFor:maxMp}):boot.opponent;\n if(frontierBoss642&&!opponent){screen='chapterTwoField';render();showToast('封門の条件を確認してください。');return;}",
      " const frontier=Boolean(boot.preview634&&fromField),opponent=frontier?prepareFrontierOpponent637(save.state,{statsFor:calculatedStats,mpFor:maxMp}):boot.opponent;"
    ],
    [
      "function startPracticeChild450({fromField=false,frontierBoss642=false}={}){",
      "function startPracticeChild450({fromField=false}={}){"
    ],
    [
      " refreshBattleHpTrails();\n const subtitle642=frontierBossSubtitle642(globalThis.__practiceBoot450,battle);if(subtitle642)battle.specialSubtitle=subtitle642;\n app.classList.add(\"battle-active\");mountBattleScreen(app,BattleScreen(battle,save.state.inventory,save.state.settings,save.state.player.currentFloor));",
      " refreshBattleHpTrails();\n app.classList.add(\"battle-active\");mountBattleScreen(app,BattleScreen(battle,save.state.inventory,save.state.settings,save.state.player.currentFloor));"
    ],
    [
      "  modal.querySelector('[data-frontier-open-gate642]')?.addEventListener('click',()=>{if(!modal.isConnected||battle||!game?.preview634)return;modal.remove();openGate642();});\n  modal.querySelectorAll('[data-frontier-story641]').forEach(button=>button.onclick=()=>{",
      "  modal.querySelectorAll('[data-frontier-story641]').forEach(button=>button.onclick=()=>{"
    ],
    [
      "  const gate642=frontierGateState642(save.state,run,storyOptions641);\n  const boss642=gate642.status==='locked'?'':'<p><button type=\"button\" class=\"primary\" data-frontier-open-gate642 style=\"width:100%\">三紋の封門'+(gate642.cleared?'・撃破済み':'')+'</button></p>';\n  app.insertAdjacentHTML('beforeend',Modal('第3章・GM探索検証','<div class=\"chapter-two-help\"><h3>境界の荒野（仮）</h3><p>6区画を歩き、泉と検証用宝箱から貸出装備を受け取り、要塞前広場の検証部隊に挑戦できます。第3章専用の地形と建物・旗などの装飾を試作しています。</p><p>編成画面の控えに第3章の貸出魔物3体を追加しています。勝利時、生存している通常成長の参加魔物に次Lv必要EXPの25%を訓練用に付与します。初勝利後は要塞前広場のこのヘルプから再戦できます。すべてGM内の仮調整で、終了時に破棄されます。</p>'+story641+boss642+gear640+training+'</div>','探索へ戻る'));",
      "  app.insertAdjacentHTML('beforeend',Modal('第3章・GM探索検証','<div class=\"chapter-two-help\"><h3>境界の荒野（仮）</h3><p>6区画を歩き、泉と検証用宝箱から貸出装備を受け取り、、要塞前広場の検証部隊に挑戦できます。第3章専用の地形と建物・旗などの装飾を試作しています。</p><p>編成画面の控えに第3章の貸出魔物3体を追加しています。勝利時、生存している通常成長の参加魔物に次Lv必要EXPの25%を訓練用に付与します。初勝利後は要塞前広場のこのヘルプから再戦できます。すべてGM内の仮調整で、終了時に破棄されます。</p>'+story641+gear640+training+'</div>','探索へ戻る'));"
    ],
    [
      "  const story641='<section data-frontier-story-list641><h3>国境の記録 '+read641+'/3</h3>'+entries641.map(e=>'<p><button type=\"button\" class=\"primary\" data-frontier-story641=\"'+e.id+'\" style=\"width:100%\" '+(e.available?'':'disabled')+'>'+escapeAttribute(e.title)+'　'+(e.complete?'回想':e.available?'読む':'未解禁')+'</button></p>').join('')+(frontierStoryComplete641(save.state,run,storyOptions641)?'<p data-frontier-story-ready641>国境の記録を読了。要塞前広場で三紋の封門を調べましょう。</p>':'<p>入口・東西の見張り台・守備隊撃破後の順に記録を解禁します。</p>')+'</section>';",
      "  const story641='<section data-frontier-story-list641><h3>国境の記録 '+read641+'/3</h3>'+entries641.map(e=>'<p><button type=\"button\" class=\"primary\" data-frontier-story641=\"'+e.id+'\" style=\"width:100%\" '+(e.available?'':'disabled')+'>'+escapeAttribute(e.title)+'　'+(e.complete?'回想':e.available?'読む':'未解禁')+'</button></p>').join('')+(frontierStoryComplete641(save.state,run,storyOptions641)?'<p data-frontier-story-ready641>国境の記録を読了。門の奥は開発中です。</p>':'<p>入口・東西の見張り台・守備隊撃破後の順に記録を解禁します。</p>')+'</section>';"
    ],
    [
      " const openGate642=()=>{\n  if(battle||!game?.preview634||run!==chapterThreePreviewRun634||frontierGateState642(save.state,run,storyOptions641).status==='locked')return;\n  if(run.auto377)game.chapterTwoToggleAuto();\n  game.saveChapterTwo();\n  app.insertAdjacentHTML('beforeend',Modal('三紋の封門','<div class=\"chapter-two-help\" data-frontier-gate-body642></div>','探索へ戻る'));\n  const modal=topModal(),body=modal.querySelector('[data-frontier-gate-body642]');\n  const drawGate=feedback=>{\n   const entry=frontierGateState642(save.state,run,storyOptions641),puzzle=entry.status==='puzzle';\n   body.innerHTML='<p>石板の記録：石の礎に毒晶を納め、最後に灯を点す。</p><h3>紋様 '+entry.step+'/3</h3><p aria-live=\"polite\" data-frontier-gate-feedback642>'+escapeAttribute(feedback??'')+'</p>'+(puzzle?'<div style=\"display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px\"><button type=\"button\" data-frontier-sigil642=\"light\">灯紋</button><button type=\"button\" data-frontier-sigil642=\"stone\">石紋</button><button type=\"button\" data-frontier-sigil642=\"venom\">毒晶紋</button></div>':'<div data-frontier-boss-ready642><img src=\"'+FRONTIER_BOSS_ART642+'\" alt=\"\" style=\"display:block;width:112px;height:112px;margin:0 auto;image-rendering:pixelated\"><h3>'+FRONTIER_BOSS_NAME642+'</h3><p>三紋装甲：3層。1層につき受けるダメージ15%軽減。攻撃などで装甲が破損し、軽減率が下がります。</p><p>'+ (entry.cleared?'初回撃破済み。再戦可能。':'封門の先に待つ新たな敵。')+' GM限定・捕獲・正式報酬なし。</p><button class=\"primary\" type=\"button\" style=\"width:100%\" data-frontier-boss-start642>'+ (entry.cleared?'ボスに再戦':'ボスに挑戦')+'</button></div>');\n   body.querySelectorAll('[data-frontier-sigil642]').forEach(button=>button.onclick=()=>{\n    if(!modal.isConnected||battle||!game?.preview634||run!==chapterThreePreviewRun634)return;\n    const result=touchFrontierSigil642(save.state,run,button.dataset.frontierSigil642,storyOptions641);\n    if(result.ok)drawGate(result.correct?(result.step===3?'三紋の封門が開いた。':'紋様が光った。'):'順序が違います。最初の紋様に戻りました。');\n   });\n   body.querySelector('[data-frontier-boss-start642]')?.addEventListener('click',()=>{\n    if(!modal.isConnected||battle||!game?.preview634||run!==chapterThreePreviewRun634)return;\n    if(!explorationPartyMembers().some(m=>m.currentHp>0)){showToast('泉で回復してください。');return;}\n    if(!['ready','cleared'].includes(frontierGateState642(save.state,run,storyOptions641).status))return;\n    run.auto377=false;syncAuto(false);game.saveChapterTwo();modal.remove();stopGame();startPracticeChild450({fromField:true,frontierBoss642:true});\n   });\n  };\n  modal.querySelector('[data-modal-primary]').onclick=closeTopModal;drawGate('');\n };\n const help=()=>{\n  const rematch=canFrontierRematch639",
      " const help=()=>{\n  const rematch=canFrontierRematch639"
    ],
    [
      "  const gate642=frontierGateState642(save.state,r,storyOptions641);\n  if(gate642.status!=='locked')return {...objective,title:gate642.cleared?'国境の試練・制覇':gate642.status==='ready'?'封門機兵に挑戦':'三紋の封門を解く'};\n  return next&&(r.room===0||r.completed)?{...objective,title:'物語：'+next.title}:objective;",
      "  return next&&(r.room===0||r.completed)?{...objective,title:'物語：'+next.title}:objective;"
    ],
    [
      "import {frontierStoryEntries641,frontierStoryComplete641,frontierStoryScene641,advanceFrontierStory641} from './chapterThree/FrontierStory641.js';\nimport {FRONTIER_BOSS_NAME642,FRONTIER_BOSS_ART642,FRONTIER_ARMOR642,frontierGateState642,touchFrontierSigil642,prepareFrontierBoss642,frontierBossSubtitle642,settleFrontierBoss642} from './chapterThree/FrontierBoss642.js';",
      "import {frontierStoryEntries641,frontierStoryComplete641,frontierStoryScene641,advanceFrontierStory641} from './chapterThree/FrontierStory641.js';"
    ]
  ],
  "src/chapterThree/ChapterThreeGate632.js": [
    [
      "国境の物語3場面・三紋の封門・新ボス戦を検証できます。",
      "国境の物語3場面を検証できます。"
    ]
  ],
  "src/core/config.js": [
    [
      "APP_VERSION=\"3.1.321\"",
      "APP_VERSION=\"3.1.320\""
    ]
  ],
  "src/core/NoticeSystem.js": [
    [
      "export const NOTICE_DEFINITIONS=Object.freeze([\n {\n  id:\"build642-chapter-three-frontier-boss\",\n  kind:\"update\",icon:\"⚔️\",label:\"アップデート\",publishedAt:\"2026-12-10\",requiresChapterThree:true,\n  title:\"第三章・三紋の封門\",\n  body:\"GM模擬探索の国境の記録を読了すると、要塞前広場で三つの紋様を調査し、新ボス・封門機兵オルヴェンに挑戦できます。\",\n  details:[\"三紋装甲3層。1層15%の被ダメージ軽減、攻撃で装甲を破壊\",\"独自のボス素材・固有技3種。専用戦闘の勝敗・封門進捗はGM終了時に破棄\",\"仮の能力・ギミック。通常の第3章は未公開、第1・2章のデータ・戦闘画面は変更しません\"]\n },\n",
      "export const NOTICE_DEFINITIONS=Object.freeze([\n"
    ]
  ]
};
export function undoFrontier642(path,source){for(const [after,before] of patches[path]??[]){if(source.split(after).length!==2)throw Error('Unexpected Build642 delta: '+path);source=source.replace(after,()=>before);}return source;}
