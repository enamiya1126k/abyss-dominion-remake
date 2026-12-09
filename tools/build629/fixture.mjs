import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

export const ROOT=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
export const HERO_NAMES=Object.freeze({myth_yori:'より',myth_hide:'ひで',myth_rion:'りおん',myth_enami:'えなみ'});
export const HERO_QUOTES=Object.freeze({
 myth_yori:'イージー！！ ……と言いたいところやけど、まずは最後まで見せてもらう。',
 myth_hide:'いいゾ〜！コレ〜！ 戦闘記録の誤差はゼロです。',
 myth_rion:'いこうぜ！ 戦って得た情報まで、全部次の勝ちへ変える。',
 myth_enami:'そっちにも理由はあるんやろ。まず聞く。でも仲間を狙うなら、話は別や。',
});

// Only gameplay/state services are fixed in this presentation fixture. The
// BattleScreen, new header, sprite resolver/catalog, icon markup, attributes,
// speed normalization, and item layout all run from production source.
const empty=()=>[],nothing=()=>'',no=()=>false;
function gameplayStubs(){return new Map([
 ['src/primordial/Cycle426.js',{mother426:()=>null}],
 ['src/primordial/Shield425.js',{motherShieldCapacity425:()=>0}],
 ['src/ui/MotherDial425.js',{motherDialIndex425:()=>0}],
 ['src/primordial/Presentation423.js',{motherHalo423:nothing}],
 ['src/battle/SingleTraits410.js',{singleTraitLabel410:nothing}],
 ['src/data/chapterTwoPairNames406.js',{chapterTwoPairDisplayName406:(_unit,name)=>String(name??'')}],
 ['src/ui/TwinStatus385.js',{twinStatus385:nothing}],
 ['src/core/HeroShieldDisplay.js',{shieldCapacity:()=>0}],
 ['src/core/HeroFortitudeSystem.js',{hasHeroFortitude:no,heroFortitudeUsed:no}],
 ['src/core/MagicCircleSystem.js',{enemyMagicCircleMarkup:nothing}],
 ['src/core/EndgameUltimateSystem.js',{ultimateCircle:()=>null,ultimateLabels:empty,ultimateIsolated:no,ultimateAvailability:()=>({available:true}),ultimateBasicOnly:no,isEndgameUltimate:no}],
 ['src/data/mythicSerialSpecies.js',{HERO_SOLO_DAMAGE_RATES:{myth_yori:.25,myth_hide:.35,myth_rion:.5,myth_enami:.35}}],
 ['src/models/Monster.js',{displayName:unit=>unit.name??unit.nickname??unit.id,calculatedStats:unit=>unit.stats,colorValue:unit=>unit.color??'#b7ae94',expNeedFor:()=>1000}],
 ['src/battle/SkillSystem.js',{learnedSkills:empty,maxMp:unit=>unit.maxMp??80,skillElementLabel:nothing,effectiveSkillMpCost:()=>0,skillCombatKeywords:empty}],
 ['src/battle/BattleRules.js',{cooldownRemaining:()=>0,statusLabel:nothing,enemyStatusesFor:empty,allyAilmentsFor:empty,allyEffectsFor:empty,enemyEffectsFor:empty}],
 ['src/battle/TurnSystem.js',{currentAlly:b=>b.party?.[0]??null,currentTurnEntry:b=>b.turnQueue?.[0]??null,aliveEnemies:b=>(b.enemies??[]).filter(e=>e.hp>0),selectedEnemy:b=>b.enemies?.[0]??null}],
 ['src/core/HeroResonanceSystem.js',{heroResonanceProfile:()=>({count:0,totalActions:1,damageReduction:0,name:''}),isHeroResonanceSpecies:no}],
]);}

export async function loadProduction({baseline=false}={}){
 if(typeof vm.SourceTextModule!=='function')throw Error('Run with node --experimental-vm-modules');
 const context=vm.createContext({console:{log(){},warn(){},error(){}},URL,TextEncoder,TextDecoder});
 const stubs=gameplayStubs(),cache=new Map();
 const allowedActual=new Set([
  'src/ui/screens/BattleScreen.js','src/ui/components/CampaignHeroBattleHeader629.js',
  'src/ui/MonsterVisual.js','src/ui/EndgameSprite399.js','src/ui/ChapterTwoSprite383.js',
  'src/core/RaidPresentation.js','src/core/config.js','src/worldRaid/WorldRaidSpeed438.js',
  'src/ui/screens/BattleItemLayout.js','src/ui/components/GameChrome.js',
  'src/ui/components/AttributeVisual.js','src/primordial/Mother422.js',
 ]);
 const load=async relative=>{
  if(cache.has(relative))return cache.get(relative);
  if(stubs.has(relative)){
   const exports=stubs.get(relative),module=new vm.SyntheticModule(Object.keys(exports),function(){for(const[k,v]of Object.entries(exports))this.setExport(k,v);},{context,identifier:relative});
   cache.set(relative,module);return module;
  }
  if(!allowedActual.has(relative)&&!/^src\/data\/(?:monsterCatalog|attributes|endgameSpriteBounds399|chapterTwoSprites\d+)\.js$/.test(relative))throw Error('Unexpected presentation dependency: '+relative);
  const source=await fs.readFile(path.join(ROOT,baseline&&relative==='src/ui/screens/BattleScreen.js'?'tools/build629/fixtures/BattleScreen628.js':relative),'utf8');
  const module=new vm.SourceTextModule(source,{context,identifier:relative});cache.set(relative,module);
  return module;
 };
 const linker=async(specifier,parent)=>{
  if(!specifier.startsWith('.'))throw Error('External module forbidden: '+specifier);
  return load(path.posix.normalize(path.posix.join(path.posix.dirname(parent.identifier),specifier.split('?')[0])));
 };
 const screen=await load('src/ui/screens/BattleScreen.js');await screen.link(linker);await screen.evaluate();
 let header=null;
 if(!baseline){
  header=await load('src/ui/components/CampaignHeroBattleHeader629.js');
  if(header.status==='unlinked')await header.link(linker);
  if(header.status==='linked')await header.evaluate();
 }
 const sprites=await load('src/ui/MonsterVisual.js');
 return{BattleScreen:screen.namespace.BattleScreen,header:header?.namespace,sprites:sprites.namespace};
}

export function heroBattle(heroId='myth_rion',overrides={}){
 const stats={hp:2300,atk:260,matk:220,def:180,mdef:160,spd:120,crit:10,evasion:5};
 const party=['slime','goblin','skeleton','fairy'].map((speciesId,i)=>({
  id:'fixture-ally-'+i,speciesId,name:['スライム','ゴブリン','スケルトン','フェアリー'][i],
  stats:{...stats},level:57+i*3,currentHp:1900-i*200,currentMp:65,maxMp:90,exp:120,
  attribute:['water','earth','dark','light'][i],color:'#ccb574',summonRarity:'SR',plus:2,
 }));
 const name=HERO_NAMES[heroId]??'不明の勇者';
 const enemy={id:'fixture-hero',speciesId:heroId,visualSpeciesId:heroId,campaignHeroId:heroId,
  name,level:1000,hp:87500,maxHp:100000,maxMp:300,currentMp:240,stats:{...stats,hp:100000},
  role:'attacker',boss:true,uncapturable:true,combatRarity:'神話',element:'nature',color:'#c9ac58'};
 return{party,enemies:[enemy],turn:1,turnQueue:[{id:party[0].id,type:'ally',name:party[0].name,spd:120},{id:enemy.id,type:'enemy',name,spd:110}],queueIndex:0,
  specialBattle:true,specialBattleType:'campaignHero',campaignHeroId:heroId,
  specialTitle:'勇者・'+name,specialSubtitle:'「'+(HERO_QUOTES[heroId]??'誰だ。')+'」 / 与えた傷は永久保存',
  auto:false,escapePending:false,speed:1,battleTheme:'default',species:{},...overrides};
}

export const FIXTURE_INVENTORY=Object.freeze({captureCrystals:12,consumables:{}});
export const FIXTURE_SETTINGS=Object.freeze({battleSpeed:2});
export function renderBattle(api,battle,settings=FIXTURE_SETTINGS){return api.BattleScreen(battle,FIXTURE_INVENTORY,settings,37);}

export async function productionStylesheets(){
 const html=await fs.readFile(path.join(ROOT,'index.html'),'utf8');
 const links=[...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)].map(m=>({html:m[0],href:m[1]}));
 if(!links.some(x=>x.href.includes('build629-hero-battle-header.css')))throw Error('Build629 stylesheet has not been appended to production index');
 return links;
}
