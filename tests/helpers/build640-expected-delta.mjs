// Exact reviewed reversible GM-only changes; prior strict regression comparisons remain enforced.
const patches={
  "src/main.js": [
    [
      "   run.chest=true;run.completed=run.visited.length===6&&run.defeated.length>0;\n   const receipt640=loanEquipment640();\n   render();\n   app.insertAdjacentHTML('beforeend',Modal('宝箱を開いた','<div class=\"chapter-two-reward\"><h3>検証用宝箱・開封完了</h3>'+equipmentReceipt640(receipt640)+'<p>本編の報酬には反映されません。</p></div>','探索へ戻る'));",
      "   run.chest=true;run.completed=run.visited.length===6&&run.defeated.length>0;\n   render();\n   app.insertAdjacentHTML('beforeend',Modal('宝箱を開いた','<div class=\"chapter-two-reward\"><h3>検証用宝箱・開封完了</h3><p>模擬探索のみ。報酬は付与しません。</p></div>','探索へ戻る'));"
    ],
    [
      "  const modal=topModal();modal.querySelector('[data-modal-primary]').onclick=closeTopModal;\n  modal.querySelector('[data-frontier-gear640]')?.addEventListener('click',()=>{\n   if(!modal.isConnected||battle||!game?.preview634||run!==chapterThreePreviewRun634)return;\n   const receipt=loanEquipment640();modal.remove();\n   app.insertAdjacentHTML('beforeend',Modal('GM貸出装備',equipmentReceipt640(receipt),'探索へ戻る'));topModalButton().onclick=closeTopModal;\n  });\n  modal.querySelector('[data-frontier-rematch639]')",
      "  const modal=topModal();modal.querySelector('[data-modal-primary]').onclick=closeTopModal;\n  modal.querySelector('[data-frontier-rematch639]')"
    ],
    [
      "  const equipmentState640=frontierEquipmentStatus640(save.state,run,{boot:globalThis.__practiceBoot450});\n  const gear640=equipmentState640==='claimed'?'<p>第3章貸出装備3種：受取済み</p>':equipmentState640==='ready'||equipmentState640==='full'?'<p>第3章貸出装備3種（GM限定）'+(equipmentState640==='full'?'・空き3枠が必要':'')+'</p><button type=\"button\" class=\"primary\" data-frontier-gear640 style=\"width:100%\" '+(equipmentState640==='full'?'disabled':'')+'>貸出装備を受け取る</button>':'';\n  app.insertAdjacentHTML('beforeend',Modal('第3章・GM探索検証','<div class=\"chapter-two-help\"><h3>境界の荒野（仮）</h3><p>6区画を歩き、泉と検証用宝箱から貸出装備を受け取りし、要塞前広場の検証部隊に挑戦できます。第3章専用の地形と建物・旗などの装飾を試作しています。</p><p>編成画面の控えに第3章の貸出魔物3体を追加しています。勝利時、生存している通常成長の参加魔物に次Lv必要EXPの25%を訓練用に付与します。初勝利後は要塞前広場のこのヘルプから再戦できます。すべてGM内の仮調整で、終了時に破棄されます。</p>'+gear640+training+'</div>','探索へ戻る'));",
      "  app.insertAdjacentHTML('beforeend',Modal('第3章・GM探索検証','<div class=\"chapter-two-help\"><h3>境界の荒野（仮）</h3><p>6区画を歩き、泉と検証用宝箱を確認し、要塞前広場の検証部隊に挑戦できます。第3章専用の地形と建物・旗などの装飾を試作しています。</p><p>編成画面の控えに第3章の貸出魔物3体を追加しています。勝利時、生存している通常成長の参加魔物に次Lv必要EXPの25%を訓練用に付与します。初勝利後は要塞前広場のこのヘルプから再戦できます。すべてGM内の仮調整で、終了時に破棄されます。</p>'+training+'</div>','探索へ戻る'));"
    ],
    [
      " const loanEquipment640=()=>grantFrontierEquipment640(save.state,run,{boot:globalThis.__practiceBoot450,createEquipment});\n const equipmentReceipt640=result=>result.reason==='granted'\n  ?'<div data-frontier-equipment-receipt640><h3>第3章・貸出装備</h3>'+result.items.map(item=>'<p>'+equipmentVisual(item,{className:'equipment-picker-art'})+' '+escapeAttribute(item.name)+'</p>').join('')+'<p>装備管理で旧魔物にも新魔物にも装備できます。GM終了時に破棄されます。</p></div>'\n  :result.reason==='full'?'<p>装備欄に3枠の空きが必要です。整理後、探索ヘルプから受け取れます。</p>'\n  :'<p>貸出装備は未取得です。探索ヘルプから再度確認してください。</p>';\n const help=()=>{\n  const rematch=canFrontierRematch639",
      " const help=()=>{\n  const rematch=canFrontierRematch639"
    ],
    [
      "import {canFrontierRematch639,frontierPursuitCue639,settleFrontierTraining639} from './chapterThree/FrontierTraining639.js';\nimport {frontierEquipmentStatus640,grantFrontierEquipment640} from './chapterThree/FrontierEquipment640.js';",
      "import {canFrontierRematch639,frontierPursuitCue639,settleFrontierTraining639} from './chapterThree/FrontierTraining639.js';"
    ]
  ],
  "src/chapterThree/ChapterThreeGate632.js": [
    [
      "GM限定訓練EXP・再戦・専用貸出装備を検証できます。",
      "GM限定訓練EXPと再戦を検証できます。"
    ]
  ],
  "src/core/config.js": [
    [
      "APP_VERSION=\"3.1.319\"",
      "APP_VERSION=\"3.1.318\""
    ]
  ],
  "src/core/NoticeSystem.js": [
    [
      "export const NOTICE_DEFINITIONS=Object.freeze([\n {\n  id:\"build640-chapter-three-frontier-equipment\",\n  kind:\"update\",icon:\"🛡️\",label:\"アップデート\",publishedAt:\"2026-12-10\",requiresChapterThree:true,\n  title:\"第三章・GM専用貸出装備3種\",\n  body:\"GM模擬探索の宝箱から盾・指輪・杖の3種を試験貸出します。既存の装備管理画面から旧魔物にも新魔物にも装備できます。\",\n  details:[\"防御、毒の付与・継続ダメージ、回復・MP効率をそれぞれ支援します\",\"装備欄に3枠必要。不足時は整理して探索ヘルプから受け取れます\",\"専用素材・能力は試作。正式な入手方法・能力調整は未確定でGM終了時に破棄します\"]\n },\n",
      "export const NOTICE_DEFINITIONS=Object.freeze([\n"
    ]
  ]
};
export function undoFrontier640(path,source){for(const [after,before] of patches[path]??[]){if(source.split(after).length!==2)throw Error('Unexpected Build640 delta: '+path);source=source.replace(after,()=>before);}return source;}
