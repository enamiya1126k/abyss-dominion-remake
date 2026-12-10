// Exact reversible Build638 deltas; previous source-integrity assertions remain enforced.
const patches={
  "src/data/species.js": [
    [
      "const resolvedSpecies638=Object.fromEntries(\n  Object.entries(ALL_SPECIES).map(([id,species])=>[id,applyChapterTwoPairName406(applyMonsterNameOverride(highRarityStrategicIdentity({...species,element:canonicalAttribute(species.element,id)})))])\n);\n// Only the GM child can resolve the loan IDs. Keep ordinary enumeration intact.\nfor(const species of frontierAllySpecies638(globalThis.__practiceBoot450)){\n Object.defineProperty(resolvedSpecies638,species.id,{value:species,enumerable:false});\n}\nexport const SPECIES=Object.freeze(resolvedSpecies638);",
      "export const SPECIES=Object.freeze(Object.fromEntries(\n  Object.entries(ALL_SPECIES).map(([id,species])=>[id,applyChapterTwoPairName406(applyMonsterNameOverride(highRarityStrategicIdentity({...species,element:canonicalAttribute(species.element,id)})))])\n));"
    ],
    [
      "import {frontierAllySpecies638} from '../chapterThree/FrontierAllies638.js';\nimport {applyChapterTwoPairName406}",
      "import {applyChapterTwoPairName406}"
    ]
  ],
  "src/battle/SkillSystem.js": [
    [
      "// Only the isolated GM realm has these non-enumerated species. Keep their\n// authored mechanics separate from all ordinary generated skill kits.\nfor(const id of FRONTIER_ALLY_IDS638){\n const species=SPECIES[id];\n if(species?.gmFrontier638)GENERATED[id]=structuredClone(species.authoredSkills);\n}\nconst BY_ID=new Map(Object.values(GENERATED).flat().map(skill=>[skill.id,skill]));",
      "const BY_ID=new Map(Object.values(GENERATED).flat().map(skill=>[skill.id,skill]));"
    ],
    [
      "import {FRONTIER_ALLY_IDS638} from '../chapterThree/FrontierAllies638.js';\nimport {hardImmune415,preparationAvailable415}",
      "import {hardImmune415,preparationAvailable415}"
    ]
  ],
  "src/main.js": [
    [
      " if(boot.preview634&&!fromField){\n  const loan=grantFrontierAllies638(save.state,{boot,createMonster,speciesFor:id=>SPECIES[id]});\n  if(!loan.ok)throw Error('GM貸出魔物の準備ができませんでした');\n  normalizeEquipmentState();\n  chapterThreePreviewRun634=createChapterThreePreviewRun634();save.state.settings.minimapVisible=true;screen='chapterTwoField';render();globalThis.__practiceReady450=true;return;\n }",
      " if(boot.preview634&&!fromField){chapterThreePreviewRun634=createChapterThreePreviewRun634();save.state.settings.minimapVisible=true;screen='chapterTwoField';render();globalThis.__practiceReady450=true;return;}"
    ],
    [
      "この探索は本編から隔離されています。編成画面の控えに第3章の貸出魔物3体を追加しています。既存の魔物との交代・固有技・装備を試せます。閉じると全て破棄されます。正式報酬・バランスは未設定です。",
      "この探索は本編から隔離されています。閉じると今回の検証内容は破棄されます。新章の報酬やバランスはまだ設定していません。"
    ],
    [
      "import {FRONTIER_GUARD_NAME637,prepareFrontierOpponent637} from './chapterThree/FrontierEnemies637.js';\nimport {grantFrontierAllies638} from './chapterThree/FrontierAllies638.js';",
      "import {FRONTIER_GUARD_NAME637,prepareFrontierOpponent637} from './chapterThree/FrontierEnemies637.js';"
    ]
  ],
  "src/chapterThree/ChapterThreeGate632.js": [
    [
      "移動・宝箱・泉・新規敵3体との戦闘、貸出魔物と既存魔物の混成を検証できます。",
      "移動・宝箱・泉・新規敵3体との戦闘を検証できます。"
    ]
  ],
  "src/core/config.js": [
    [
      "APP_VERSION=\"3.1.317\"",
      "APP_VERSION=\"3.1.316\""
    ]
  ],
  "src/core/NoticeSystem.js": [
    [
      "export const NOTICE_DEFINITIONS=Object.freeze([\n {\n  id:\"build638-chapter-three-frontier-allies\",\n  kind:\"update\",icon:\"⚔️\",label:\"アップデート\",publishedAt:\"2026-12-10\",requiresChapterThree:true,\n  title:\"第三章・GM貸出魔物3体と混成編成\",\n  body:\"GM模擬探索の控えにガルド・ヴェイラ・ルメアを貸し出します。既存の編成・スキル画面で入れ替えて戦闘を検証できます。\",\n  details:[\"旧魔物が付与した毒もヴェイラの追撃条件になります\",\"貸出個体は開始部隊の平均レベルを基準に生成する仮能力です\",\"本編の捕獲・召喚・図鑑・報酬に追加せず、GM終了時に破棄します\"]\n },\n",
      "export const NOTICE_DEFINITIONS=Object.freeze([\n"
    ]
  ]
};
export function undoFrontier638(path,source){for(const [after,before] of patches[path]??[]){if(source.split(after).length!==2)throw Error('Unexpected Build638 delta: '+path);source=source.replace(after,()=>before);}return source;}
