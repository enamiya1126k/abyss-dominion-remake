import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

// Render the real before/after screen modules. Only game-data helpers and art
// are stubbed; the changed template, HUD, bottom navigation and layout CSS run.
// Full repositories use their own HUD/CSS. A partial audit snapshot can supply
// unchanged HEAD resources with ABYSS_FORMATION_RENDER_FIXTURES.
const ROOT=fileURLToPath(new URL('../../',import.meta.url));
const fixturePath=process.env.ABYSS_FORMATION_RENDER_FIXTURES;
const resources=fixturePath?JSON.parse(fs.readFileSync(fixturePath,'utf8')):null;
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const current=read('src/ui/screens/FormationScreen.js');
const baseline=fs.readFileSync(new URL('./fixtures/FormationScreen616.js.txt',import.meta.url),'utf8');
const layout=read('src/ui/screens/FormationLayout.js');
const chromePath=path.join(ROOT,'src/ui/components/GameChrome.js');
const chrome=fs.existsSync(chromePath)?fs.readFileSync(chromePath,'utf8'):resources?.gameChrome;
assert.ok(chrome,'Actual unchanged GameChrome.js is required');

const ids=['poseidon','behemoth','valva','lunar'];
const names=['蒼海神王ポセイドン','獣界覇王ベヒモルク','血月戦姫ヴァルヴァリア','月蝕狼ルナファング'];
const powers=[31656,25510,23701,23761];
const slots=['weaponRight','weaponLeft','accessoryNeck','accessoryFinger','armorBody','armorSupport'];
const species=Object.fromEntries(ids.map((id,i)=>[id,{name:names[i],rarity:i?'LR':'UR',element:['water','earth','dark','light'][i],role:['magic','tank','assassin','support'][i],emoji:'◆'}]));
function state(count=4){
  const monsters=ids.map((id,i)=>({id,speciesId:id,name:names[i],level:273+i,plus:0,fixturePower:powers[i],equipment:Object.fromEntries(slots.map(s=>[s,id+'-'+s])),skills:[]}));
  return {party:ids.slice(0,count),monsters,equipment:ids.flatMap(id=>slots.map((s,i)=>({id:id+'-'+s,name:'装備 '+s,rarity:['神話','SSR','SR'][i%3],level:200+i,plus:i}))),player:{currentFloor:21,gold:97187,crystals:265},inventory:{captureCrystals:20,abyssKeys:2}};
}
async function loadScreen(source){
  const context=vm.createContext({console});
  const modules=new Map();
  const helpers={
    'BattlePreparation415.js':{preparationHelp415:()=>'<details class="preparation-help415"><summary>部隊の備え：編成条件を満たしています</summary></details>'},
    'ChapterTwoRelics394.js':{relicLoadout394:()=>''},
    'TwinStatus385.js':{twinStatus385:()=>''},
    'species.js':{SPECIES:species},
    'Monster.js':{displayName:m=>m.name},
    'SkillSystem.js':{effectiveSkillMpCost:()=>0,maxMp:()=>100,normalizeSkillLoadout:()=>{},skillById:()=>null,skillElementLabel:()=>'',skillProgressFor:()=>({level:1,exp:0,need:0}),skillEffectSummary:()=>''},
    'CombatPower.js':{monsterCombatPower:m=>m.fixturePower,formatCombatPower:n=>String(n)},
    'equipment.js':{equipmentDisplayRarity:i=>i.rarity,equipmentSubslotLabel:s=>s,SLOT_UNLOCK_LEVEL:Object.fromEntries(slots.map(s=>[s,1]))},
    'MonsterVisual.js':{monsterVisual:(m,_emoji,options={})=>'<span class="monster-visual '+(options.className??'')+'" data-fixture-portrait="'+m.id+'">◆</span>'},
    'EquipmentSocketSummary.js':{equipmentSocketSummary:()=>'<span class="equipment-socket-summary">fixture</span>'},
    'MagicCircleSystem.js':{equippedMagicCircle:()=>({id:'none',name:'魔法陣なし',level:0})}
  };
  const screen=new vm.SourceTextModule(source,{context,identifier:'FormationScreen.js'});
  await screen.link(async specifier=>{
    const name=specifier.split('/').at(-1).split('?')[0];
    if(modules.has(name))return modules.get(name);
    let module;
    if(name==='FormationLayout.js'||name==='GameChrome.js'){
      module=new vm.SourceTextModule(name==='FormationLayout.js'?layout:chrome,{context,identifier:name});
      await module.link(()=>{throw new Error('Unexpected dependency in '+name)});
    }else{
      const values=helpers[name];assert.ok(values,'Unexpected unmocked helper '+name);
      module=new vm.SyntheticModule(Object.keys(values),function(){for(const [key,value]of Object.entries(values))this.setExport(key,value)},{context,identifier:name});
    }
    modules.set(name,module);return module;
  });
  await screen.evaluate();
  return screen.namespace.FormationScreen;
}
const before=await loadScreen(baseline),after=await loadScreen(current);
const occurrences=(html,pattern)=>[...html.matchAll(pattern)].length;
const unchangedBody=html=>html.replace(/\s*<div class="party-mode-tabs"[\s\S]*?<\/div>/,'');

test('Formation removes the retired online entrance and keeps the remaining title across the width',()=>{
  const html=after(state());
  assert.doesNotMatch(html,/data-party-tab=["']online|オンライン広場|友達と同じ部屋で遊ぶ/);
  assert.match(html,/class="party-mode-tabs"[^>]*style="grid-template-columns:minmax\(0,1fr\)"/);
  assert.equal(occurrences(html,/<b>部隊編成<\/b>/g),1);
});

test('The four-member display, total power, equipment and action attributes are identical to Build616',()=>{
  const oldHtml=before(state()),html=after(state());
  assert.equal(unchangedBody(html),unchangedBody(oldHtml));
  assert.equal(occurrences(html,/data-formation-member="/g),4);
  assert.equal(occurrences(html,/data-formation-gear-open="/g),24);
  assert.equal(occurrences(html,/data-formation-circle="/g),4);
  for(const action of ['skills','replace','remove'])assert.equal(occurrences(html,new RegExp('data-formation-'+action+'="','g')),4);
  assert.match(html,/<strong>104628<\/strong>/);
  assert.match(html,/id="goldHud">97,187<\/b>/);
  assert.match(html,/id="crystalHud">265<\/b>/);
  assert.match(html,/id="backFormation"/);
  assert.equal(occurrences(html,/data-ui-route="/g),6);
});

test('Empty slots, partly filled parties and exploration read-only controls retain Build616 behavior',()=>{
  for(const count of [0,2,4])for(const origin of ['home','explore']){
    const options={origin},html=after(state(count),options),oldHtml=before(state(count),options);
    assert.equal(unchangedBody(html),unchangedBody(oldHtml),count+' / '+origin);
    assert.equal(occurrences(html,/data-formation-index="/g),4);
    assert.equal(occurrences(html,/formation-member formation-empty/g),4-count);
    if(origin==='explore'){
      assert.doesNotMatch(html,/data-formation-(?:add|remove|replace|skills)="/);
      assert.equal(occurrences(html,/class="formation-member formation-empty" disabled/g),4-count);
    }else assert.equal(occurrences(html,/data-formation-add="/g),4-count);
  }
});

test('Actual Chromium layout at 320, 393 and 430 px keeps four slots and one full-width tab without horizontal overflow',async t=>{
  let playwright;
  try{
    const require=createRequire(import.meta.url);
    try{playwright=require('playwright')}catch{
      if(!process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES)throw new Error('Playwright is not installed');
      playwright=createRequire(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/probe.cjs')('playwright');
    }
  }catch(error){t.skip(error.message);return}
  const executablePath=process.env.ABYSS_CHROMIUM_PATH??(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined);
  let browser;
  try{browser=await playwright.chromium.launch({headless:true,executablePath,args:['--no-sandbox']})}
  catch(error){t.skip('Chromium unavailable: '+error.message.split('\n')[0]);return}
  try{
    const index=read('index.html');
    const cssPaths=[...index.matchAll(/<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/g)].map(m=>m[1].replace(/[?#].*$/,'').replace(/^\.\//,''));
    const css=cssPaths.map(p=>resources?.css?.[p]??read(p)).join('\n');
    const page=await browser.newPage({viewport:{width:393,height:852}});
    await page.route('**/*',route=>route.abort()); // Art is not needed for geometry.
    const results=[];
    for(const width of [320,393,430]){
      await page.setViewportSize({width,height:852});
      await page.setContent('<!doctype html><html lang="ja"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body><main id="app">'+after(state())+'</main></body></html>');
      const metrics=await page.evaluate(()=>{
        const tab=document.querySelector('.party-mode-tabs'),button=tab.querySelector('button'),style=getComputedStyle(tab),rect=button.getBoundingClientRect();
        const cards=[...document.querySelectorAll('.formation-grid > .formation-member')].map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width,top:r.top}});
        return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,tabContentWidth:tab.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight),buttonWidth:rect.width,buttonCount:tab.querySelectorAll('button').length,cards};
      });
      assert.equal(metrics.buttonCount,1);
      assert.ok(Math.abs(metrics.buttonWidth-metrics.tabContentWidth)<=1,JSON.stringify(metrics));
      assert.ok(metrics.documentWidth<=width+1&&metrics.bodyWidth<=width+1,JSON.stringify(metrics));
      assert.equal(metrics.cards.length,4);
      for(const card of metrics.cards){assert.ok(card.width>0);assert.ok(card.left>=-1&&card.right<=width+1,JSON.stringify(metrics));}
      assert.ok(Math.max(...metrics.cards.map(c=>c.top))-Math.min(...metrics.cards.map(c=>c.top))<=1,JSON.stringify(metrics));
      results.push(metrics);
      if(width===393&&process.env.ABYSS_FORMATION_SCREENSHOT)await page.screenshot({path:process.env.ABYSS_FORMATION_SCREENSHOT,fullPage:true});
    }
    t.diagnostic(JSON.stringify({browser:await browser.version(),cssFiles:cssPaths.length,results}));
    await page.close();
  }finally{await browser.close()}
});
