const patches={
  "src/data/species.js": [
    [
      "import {frontierAllySpecies638} from '../chapterThree/FrontierAllies638.js';\nimport {aqueductAllySpecies648} from '../chapterThree/AqueductAllies648.js';",
      "import {frontierAllySpecies638} from '../chapterThree/FrontierAllies638.js';"
    ],
    [
      "for(const species of [...frontierAllySpecies638(globalThis.__practiceBoot450),...aqueductAllySpecies648(globalThis.__practiceBoot450)]){",
      "for(const species of frontierAllySpecies638(globalThis.__practiceBoot450)){"
    ]
  ],
  "src/battle/SkillSystem.js": [
    [
      "import {FRONTIER_ALLY_IDS638} from '../chapterThree/FrontierAllies638.js';\nimport {AQUEDUCT_ALLY_IDS648} from '../chapterThree/AqueductAllies648.js';",
      "import {FRONTIER_ALLY_IDS638} from '../chapterThree/FrontierAllies638.js';"
    ],
    [
      "for(const id of [...FRONTIER_ALLY_IDS638,...AQUEDUCT_ALLY_IDS648]){\n const species=SPECIES[id];\n if(species?.gmFrontier638||species?.gmAqueduct648)GENERATED[id]=structuredClone(species.authoredSkills);\n}",
      "for(const id of FRONTIER_ALLY_IDS638){\n const species=SPECIES[id];\n if(species?.gmFrontier638)GENERATED[id]=structuredClone(species.authoredSkills);\n}"
    ]
  ]
};
export function undoAqueduct648(path,source){for(const [after,before] of [...(patches[path]??[])].reverse()){if(source.split(after).length!==2)throw Error('Unexpected Build648 delta: '+path);source=source.replace(after,()=>before);}return source;}
