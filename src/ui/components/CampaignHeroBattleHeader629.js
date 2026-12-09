import {monsterSpriteUrl} from '../MonsterVisual.js';

const HERO_NAMES629=Object.freeze({myth_enami:'えなみ',myth_yori:'より',myth_rion:'りおん',myth_hide:'ひで'});
const PERSISTENCE_NOTE629='与えた傷は永久保存';
const PERSISTENCE_SUFFIX629=/\s*\/\s*与えた傷は永久保存\s*$/u;
const escape629=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');

// Presentation only: keep the authored speech and the existing battle state.
export function campaignHeroBattleHeaderModel629(battle={}){
 const candidates=[battle.campaignHeroId,...(Array.isArray(battle.enemies)?battle.enemies:[]).flatMap(enemy=>[enemy?.campaignHeroId,enemy?.visualSpeciesId,enemy?.speciesId])];
 const heroId=candidates.find(id=>Object.hasOwn(HERO_NAMES629,id))??'';
 const title=String(battle.specialTitle??(heroId?`勇者・${HERO_NAMES629[heroId]}`:'特別戦'));
 const name=title.startsWith('勇者・')?title.slice('勇者・'.length):title;
 const subtitle=String(battle.specialSubtitle??'敗北ペナルティなし');
 const hasPersistence=PERSISTENCE_SUFFIX629.test(subtitle);
 return {
  heroId,name,
  quote:hasPersistence?subtitle.replace(PERSISTENCE_SUFFIX629,''):subtitle,
  persistenceNote:hasPersistence?PERSISTENCE_NOTE629:'',
  round:battle.turn??1,
  spriteUrl:heroId?monsterSpriteUrl(heroId,'idle1'):null,
 };
}

// controls is the unchanged control markup authored by BattleScreen.
export function CampaignHeroBattleHeader629(battle,{controls=''}={}){
 const model=campaignHeroBattleHeaderModel629(battle);
 const round=String(model.round),roundSize=Math.max(10,Math.min(28,Math.floor(80/Math.max(1,round.length))));
 const portrait=model.spriteUrl?`<span class="campaign-hero-header629__portrait" aria-hidden="true"><img src="${escape629(model.spriteUrl)}" alt="" draggable="false" decoding="async"></span>`:'';
 return `<header class="battle-header campaign-hero-header629" data-campaign-hero629="${escape629(model.heroId)}" aria-label="勇者・${escape629(model.name)}との戦闘">
  <div class="campaign-hero-header629__scene">
   ${portrait}
   <div class="campaign-hero-header629__identity"><span>勇者</span><strong>${escape629(model.name)}</strong></div>
   <div class="round-label campaign-hero-header629__round"><small>ラウンド</small><b style="--hero-round-size629:${roundSize}px">${escape629(round)}</b></div>
  </div>
  <div class="campaign-hero-header629__speech"><p class="campaign-hero-header629__quote">${escape629(model.quote)}</p>${model.persistenceNote?`<small class="campaign-hero-header629__persistence"><span>${escape629(model.persistenceNote)}</span></small>`:''}</div>
  <div class="campaign-hero-header629__controls">${controls}</div>
 </header>`;
}
