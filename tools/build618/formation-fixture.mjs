import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

// Execute the actual screen, chrome, inline layout and optional-detail templates.
// Only game data, calculations and artwork are deterministic fixtures.
export const ROOT=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
export const baselineSource=fs.readFileSync(new URL('./fixtures/FormationScreen617.js.txt',import.meta.url),'utf8');
export const currentSource=read('src/ui/screens/FormationScreen.js');
const actual={
  'FormationLayout.js':read('src/ui/screens/FormationLayout.js'),
  'GameChrome.js':read('src/ui/components/GameChrome.js'),
  'BattlePreparation415.js':read('src/ui/BattlePreparation415.js'),
  'ChapterTwoRelics394.js':read('src/ui/ChapterTwoRelics394.js'),
  'TwinStatus385.js':read('src/ui/TwinStatus385.js')
};
const ids=['astrarius','lunar','behemoth','ragnarok'];
const names=['虚無鯨アストラリス','月蝕狼ルナファング','獣界覇王ベヒモルク','終刻狼ラグナロク'];
const powers=[67762,50252,42162,40527];
export const slots=['weaponRight','weaponLeft','accessoryNeck','accessoryFinger','armorBody','armorSupport'];
const species=Object.fromEntries(ids.flatMap((id,i)=>[id,id+'-pair'].map(key=>[key,{name:names[i],rarity:['神話','LR','LR','UR'][i],element:['light','light','earth','dark'][i],role:['magic','support','tank','assassin'][i],emoji:'◆'}])));
const pair={id:'fixture-pair',name:'検証用ペア',members:['lunar-pair','ragnarok-pair'],names:[names[1],names[3]],description:'ペア説明が編成画面の通常フローに残ることを確認するための検証用データ。'};
const longDescription='装備条件・魔法陣の効果を表示する長文の検証用データ。'.repeat(8);

export function makeState(count=4,{relics=false,pairs=false}={}){
  const monsters=ids.map((id,i)=>({id,speciesId:pairs&&(i===1||i===3)?id+'-pair':id,name:names[i],level:[453,473,448,460][i],plus:0,currentHp:1000,fixturePower:powers[i],fixtureRelics:relics,equipment:Object.fromEntries(slots.map(s=>[s,id+'-'+s])),skills:[]}));
  return {party:ids.slice(0,count),monsters,equipment:ids.flatMap(id=>slots.map((s,i)=>({id:id+'-'+s,name:'検証装備 '+s,rarity:['神話','SSR','UR'][i%3],level:200+i,plus:i,...(relics?{chapterTwoRelic394:'fixture-relic'}:{})}))),player:{currentFloor:36,gold:4028366,crystals:417},inventory:{captureCrystals:56,abyssKeys:12}};
}

export async function loadScreen(source){
  const context=vm.createContext({console}),modules=new Map();
  const circle=m=>m.fixtureRelics?{id:'fixture-circle',name:'検証用魔法陣',level:4,asset:'assets/ui/items/gold.png'}:{id:'none',name:'魔法陣なし',level:0};
  const getPair=m=>pair.members.includes(typeof m==='string'?m:m?.speciesId)?pair:null;
  const helpers={
    'TrialAdaptation415.js':{chapterPreparationReady415:({party})=>party.length>=3,appliedTrial419:()=>null},
    'species.js':{SPECIES:species},
    'Monster.js':{displayName:m=>m.name},
    'SkillSystem.js':{effectiveSkillMpCost:()=>0,maxMp:()=>100,normalizeSkillLoadout:()=>{},skillById:()=>null,skillElementLabel:()=>'',skillProgressFor:()=>({level:1,exp:0,need:0}),skillEffectSummary:()=>''},
    'CombatPower.js':{monsterCombatPower:m=>m.fixturePower,formatCombatPower:n=>String(n)},
    'equipment.js':{equipmentDisplayRarity:i=>i.rarity,equipmentSubslotLabel:s=>s,SLOT_UNLOCK_LEVEL:Object.fromEntries(slots.map(s=>[s,1]))},
    'MonsterVisual.js':{monsterVisual:(m,_emoji,options={})=>'<span class="monster-visual '+(options.className??'')+'" data-fixture-portrait="'+m.id+'">◆</span>'},
    'EquipmentSocketSummary.js':{equipmentSocketSummary:()=>'<span class="equipment-socket-summary">検証</span>'},
    'MagicCircleSystem.js':{equippedMagicCircle:circle},
    'EquipmentDetails404.js':{equipmentReward404:()=>''},
    'chapterTwoRelics394.js':{relicForEncounter394:()=>null,relicById394:id=>id?{id}:null,relicEffectText394:()=>longDescription,relicItemText394:()=>longDescription,relicPercent394:n=>Math.round(n*100)+'%',RELIC_EFFECT_LABELS394:{attack:'攻撃条件',guard:'防御条件',pair:'連携条件'},CHAPTER_TWO_CIRCLES394:{},chapterTwoCircleEffects394:id=>id==='fixture-circle'?{guard:.05,pair:.1}:{}},
    'ChapterTwoRelicCombat394.js':{aggregateRelics394:items=>items.length?{attack:.2,pair:.15}:{}},
    'TwinResonance385.js':{RESONANCE_PAIRS385:[pair],TWIN_RULE385:'検証用ペア共鳴の説明。',twinPair385:getPair,twinMembers385:(p,roster)=>p.members.map(id=>roster.find(m=>m.speciesId===id)),twinActionBlocked395:()=>false},
    'EquipmentVisual.js':{equipmentVisual:()=>''},
    'SingleTraits410.js':{singleTrait410:()=>null},
    'PairSynergy409.js':{PAIR_SERIES409:{'fixture-pair':{feature:{description:'検証用の相乗効果'},counterplay:'検証用'}},pairCondition409:()=> '編成条件を確認済み'},
    'chapterTwoPairNames406.js':{chapterTwoPairMember406:id=>pair.members.includes(id)?{name:pair.names[pair.members.indexOf(id)],group:'検証'}:null},
    'EndgameUltimateSystem.js':{ultimateIsolated:()=>false,ultimateExtraBlocked:()=>false}
  };
  async function resolve(specifier){
    const name=specifier.split('/').at(-1).split('?')[0];
    if(modules.has(name))return modules.get(name);
    let module;
    if(Object.hasOwn(actual,name)){
      module=new vm.SourceTextModule(actual[name],{context,identifier:name});
      modules.set(name,module);
      await module.link(resolve);
    }else{
      const values=helpers[name];
      if(!values)throw new Error('Unexpected dependency in fixture: '+specifier);
      module=new vm.SyntheticModule(Object.keys(values),function(){for(const [key,value]of Object.entries(values))this.setExport(key,value)},{context,identifier:name});
      modules.set(name,module);
    }
    return module;
  }
  const screen=new vm.SourceTextModule(source,{context,identifier:'FormationScreen.js'});
  await screen.link(resolve);await screen.evaluate();return screen.namespace.FormationScreen;
}
export const before=await loadScreen(baselineSource),after=await loadScreen(currentSource);

export function stylesheetLinks(){
  return [...read('index.html').matchAll(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/g)].map(m=>m[0]).join('\n');
}
export function renderDocument({version='after',count=4,origin='home',relics=false,pairs=false,openRelics=false}={}){
  let html=(version==='before'?before:after)(makeState(count,{relics,pairs}),{origin});
  if(openRelics)html=html.replace(/<details class="relic394-loadout"/g,'<details open class="relic394-loadout"');
  return '<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="https://enamiya1126k.github.io/abyss-dominion-remake/"><title>Formation '+version+' layout fixture</title>'+stylesheetLinks()+'</head><body><main id="app">'+html+'</main></body></html>';
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)&&process.argv.includes('--export')){
  const at=process.argv.indexOf('--export'),destination=path.resolve(process.argv[at+1]??'formation-fixtures618');
  fs.mkdirSync(destination,{recursive:true});
  const scenarios=[
    {name:'before-full',version:'before'},
    {name:'after-full'},
    {name:'after-empty',count:0},
    {name:'after-partial',count:2},
    {name:'after-explore',origin:'explore'},
    {name:'after-pair-relics',pairs:true,relics:true},
    {name:'after-open-relics',pairs:true,relics:true,openRelics:true}
  ];
  for(const {name,...options}of scenarios)fs.writeFileSync(path.join(destination,name+'.html'),renderDocument(options));
  fs.writeFileSync(path.join(destination,'screens.json'),JSON.stringify(Object.fromEntries(scenarios.map(({name,...options})=>[name,renderDocument(options)]))));
  console.log(JSON.stringify({destination,files:scenarios.map(s=>s.name+'.html'),styles:stylesheetLinks().split('\n').length}));
}
