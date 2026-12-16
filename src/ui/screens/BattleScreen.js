import {mother426} from '../../primordial/Cycle426.js';
import {motherShieldCapacity425} from '../../primordial/Shield425.js';
import {motherDialIndex425} from '../MotherDial425.js';
import {motherHalo423} from '../../primordial/Presentation423.js';
import {singleTraitLabel410} from '../../battle/SingleTraits410.js?v=3.1.90-build410';
import {chapterTwoPairDisplayName406} from '../../data/chapterTwoPairNames406.js?v=3.1.86-build406';
import {twinStatus385} from '../TwinStatus385.js?v=3.1.90-build410';
import {shieldCapacity} from '../../core/HeroShieldDisplay.js?v=3.1.58-build378';
import{hasHeroFortitude,heroFortitudeUsed}from'../../core/HeroFortitudeSystem.js?v=3.1.41-build361';
import{enemyMagicCircleMarkup}from"../../core/MagicCircleSystem.js?v=3.1.78-build398";
import{ultimateCircle,ultimateLabels,ultimateIsolated,ultimateAvailability,ultimateBasicOnly,isEndgameUltimate}from"../../core/EndgameUltimateSystem.js?v=3.1.90-build410";
import{HERO_SOLO_DAMAGE_RATES}from"../../data/mythicSerialSpecies.js?v=3.1.39-build359";
import{BATTLE_ITEM_LAYOUT}from"./BattleItemLayout.js?v=3.1.38-build358";
import{displayName,calculatedStats,colorValue,expNeedFor}from"../../models/Monster.js?v=3.1.90-build410";
import{learnedSkills,maxMp,skillElementLabel,effectiveSkillMpCost,skillCombatKeywords}from"../../battle/SkillSystem.js?v=3.1.89-build409";
import{cooldownRemaining,statusLabel,enemyStatusesFor,allyAilmentsFor,allyEffectsFor,enemyEffectsFor}from"../../battle/BattleRules.js?v=3.1.90-build410";
import{currentAlly,currentTurnEntry,aliveEnemies,selectedEnemy}from"../../battle/TurnSystem.js?v=3.1.82-build402";
import{monsterVisual}from"../MonsterVisual.js?v=3.1.82-build402";
import {CampaignHeroBattleHeader629} from "../components/CampaignHeroBattleHeader629.js";
import{pixelIcon,itemIcon}from"../components/GameChrome.js?v=3.1.1-build311";
import{attributeVisual}from"../components/AttributeVisual.js?v=3.1.1-build311";
import{normalizeBattleSpeed}from"../../core/config.js?v=3.1.90-build410";
import {WORLD_RAID_SPEEDS438} from '../../worldRaid/WorldRaidSpeed438.js';
import{ATTRIBUTE_MATCHUP_MULTIPLIERS,attributesEffectiveAgainst,attributesIneffectiveAgainst}from"../../data/attributes.js?v=3.1.1-build311";
import{heroResonanceProfile,isHeroResonanceSpecies}from"../../core/HeroResonanceSystem.js?v=3.1.39-build359";

import {GUARDIAN_ART692,REGIONAL_PRESENTATION694,isRoyalTroopVisual695} from '../../chapterThree/RegionalTrials686.js';

const ELVARD_PRESENTATION683=`
.city-elvard-battle681 .special-battle-strip{background:linear-gradient(115deg,#222a17,#3f3920)!important;border-color:#a89957!important;color:#f0e5bb!important}
.city-elvard-battle681 .city-elvard-unit681 .side-unit-sprite{isolation:isolate}
.city-elvard-battle681 .city-elvard-unit681 .monster-visual{position:relative;z-index:2}
.city-elvard-battle681 .elvard-circle683{position:absolute;left:50%;top:47%;width:96%;height:96%;transform:translate(-50%,-50%);pointer-events:none;z-index:0;opacity:.7;filter:drop-shadow(0 0 8px #8dba59)}
.city-elvard-battle681 .elvard-circle683 svg{display:block;width:100%;height:100%;animation:elvardOrbit683 22s linear infinite}
.city-elvard-battle681 .city-elvard-unit681[data-elvard-phase683="3"] .elvard-circle683{filter:drop-shadow(0 0 10px #ed9940);opacity:.9}
.city-elvard-battle681 .city-elvard-unit681[data-elvard-broken683="true"] .elvard-circle683{opacity:.18;filter:grayscale(.85)}
.city-elvard-battle681 .elvard-effect683{position:absolute;pointer-events:none;z-index:10;inset:0;border-radius:50%;animation:elvardBurst683 .65s ease-out both}
.city-elvard-battle681 .elvard-effect683.strike{background:linear-gradient(125deg,transparent 36%,#c8ffacaa 48%,#f5ffe5 51%,transparent 57%);filter:drop-shadow(0 0 10px #a4ef7e)}
.city-elvard-battle681 .elvard-effect683.roots{background:repeating-conic-gradient(from 10deg,transparent 0 24deg,#94c969aa 26deg 29deg,transparent 31deg 60deg);box-shadow:inset 0 -12px 14px #68863d}
.city-elvard-battle681 .elvard-effect683.judgment,.city-elvard-battle681 .elvard-effect683.renew{border:2px solid #d8f48c;box-shadow:0 0 22px #a3d669,inset 0 0 25px #a4e05b;background:radial-gradient(ellipse,#d4f59777,transparent 68%)}
.city-elvard-battle681 .elvard-effect683.shatter{background:repeating-conic-gradient(transparent 0 15deg,#ffb45dbb 16deg 18deg,transparent 20deg 48deg);box-shadow:inset 0 0 18px #ff6d34}
.city-elvard-battle681 .elvard-effect683.phase{border:3px double #ffd589;box-shadow:0 0 32px #c48b33;background:radial-gradient(ellipse,#ffcb7588,transparent 70%)}
@keyframes elvardOrbit683{to{transform:rotate(360deg)}}
@keyframes elvardBurst683{0%{transform:scale(.62);opacity:0}28%{opacity:1}100%{transform:scale(1.24);opacity:0}}
@media(prefers-reduced-motion:reduce){.city-elvard-battle681 .elvard-circle683 svg,.city-elvard-battle681 .elvard-effect683{animation:none!important}}
`;
const GUARDIAN_PRESENTATION691=`
.battle-screen .city-elvard-unit681 .battle-enemy-visual,.battle-screen .city-gradios-unit691 .battle-enemy-visual{transform:scaleX(-1)!important;transform-origin:50% 100%!important;isolation:isolate}
.battle-screen .city-elvard-unit681 .battle-enemy-visual img,.battle-screen .city-gradios-unit691 .battle-enemy-visual img{transform:none!important;image-rendering:pixelated!important}
.city-elvard-battle681 .elvard-circle683,.city-gradios-battle691 .gradios-circle691{position:absolute;left:50%;top:47%;width:min(106%,160px);height:auto;aspect-ratio:1/1;box-sizing:border-box;transform:translate(-50%,-50%);pointer-events:none;z-index:0;opacity:.88;filter:drop-shadow(0 0 5px #b4d879)}
.city-elvard-battle681 .elvard-circle683 img,.city-gradios-battle691 .gradios-circle691 img{display:block;width:100%;height:100%;object-fit:contain;image-rendering:pixelated;animation:guardianOrbit691 28s linear infinite;animation-delay:var(--guardian-clock691,0ms);transform-origin:50% 50%}
@keyframes guardianOrbit691{to{transform:rotate(360deg)}}
.city-elvard-battle681 .elvard-circle683:after,.city-gradios-battle691 .gradios-circle691:after{content:none}
.city-elvard-battle681 .city-elvard-unit681[data-elvard-broken683="true"] .elvard-circle683,.city-gradios-battle691 .city-gradios-unit691[data-gradios-broken691="true"] .gradios-circle691{opacity:.2;filter:grayscale(.9)}
.city-gradios-battle691 .special-battle-strip{background:linear-gradient(115deg,#182a36,#3c3426)!important;border-color:#bda16c!important;color:#f5e1b4!important}
.city-gradios-battle691 .city-gradios-unit691 .side-unit-sprite{isolation:isolate}
.city-gradios-battle691 .city-gradios-unit691 .monster-visual{position:relative;z-index:2}
.city-gradios-battle691 .gradios-circle691{filter:drop-shadow(0 0 5px #73c7cc)}
.city-gradios-battle691 .city-gradios-unit691[data-gradios-phase691="2"] .gradios-circle691{filter:drop-shadow(0 0 8px #f5b163);opacity:1}
.city-gradios-battle691 .steel-plates691{position:absolute;left:50%;top:8%;transform:translateX(-50%);display:flex;gap:4px;z-index:5;pointer-events:none}
.steel-plates691 i{width:12px;height:5px;background:#8ae3da;border:1px solid #dfc489;box-shadow:0 0 6px #75f1e4;border-radius:2px}
.steel-plates691 i.lost691{background:#252c30;box-shadow:none;opacity:.5}
.city-gradios-battle691 .gradios-fx691{position:absolute;inset:0;z-index:9;pointer-events:none;border-radius:50%;animation:guardianBurst691 .64s ease-out both}
.gradios-fx691.crush{background:repeating-conic-gradient(from 12deg,transparent 0 42deg,#ffd67b99 43deg 46deg,transparent 48deg 60deg);box-shadow:inset 0 -15px 18px #c28e45}
.gradios-fx691.riposte{border:4px double #f1cd83;box-shadow:0 0 19px #dba343,inset 0 0 17px #ead085;background:radial-gradient(ellipse,#f8c96966,transparent 70%)}
.gradios-fx691.thunder{background:repeating-conic-gradient(from 10deg,transparent 0 25deg,#80f7ef99 26deg 29deg,transparent 30deg 45deg);box-shadow:0 0 14px #5cdee2,inset 0 0 18px #a1ffff}
.gradios-fx691.bind{border:3px double #83f9f0;background:repeating-conic-gradient(#a4fff133 0 7deg,transparent 8deg 29deg);box-shadow:inset 0 0 16px #6ee9ed,0 0 14px #6ee9ed}
.gradios-fx691.overdrive{border:4px double #fff1a6;background:radial-gradient(ellipse,#ffc366aa,transparent 65%);box-shadow:0 0 24px #f5a34f,inset 0 0 20px #f5aa52}
.gradios-fx691.break{background:repeating-conic-gradient(transparent 0 17deg,#ff8a5599 18deg 22deg,transparent 23deg 45deg);box-shadow:inset 0 0 18px #f07846}
@keyframes guardianBurst691{0%{opacity:0;transform:scale(.7)}28%{opacity:.95}100%{opacity:0;transform:scale(1.28)}}
@media(prefers-reduced-motion:reduce){.battle-screen .city-elvard-unit681 img,.battle-screen .city-gradios-unit691 img,.elvard-circle683:after,.gradios-circle691:after,.gradios-fx691{animation:none!important;will-change:auto}}
`;
const REGIONAL_GUARDIAN_PRESENTATION692=`
.city-guardian-battle692 .city-polished-unit692 .side-unit-sprite{isolation:isolate}
.city-guardian-battle692 .city-polished-unit692 .monster-visual{position:relative;z-index:2}
.city-guardian-battle692 .city-polished-unit692 .battle-enemy-visual{transform:scaleX(-1)!important;transform-origin:50% 100%!important}
.city-guardian-battle692 .city-polished-unit692 .battle-enemy-visual img{transform:none!important;image-rendering:pixelated!important}
.guardian-circle692{position:absolute;left:50%;top:47%;width:min(112%,160px);height:auto;aspect-ratio:1/1;box-sizing:border-box;transform:translate(-50%,-50%);pointer-events:none;z-index:0;opacity:.9;filter:drop-shadow(0 0 6px var(--guardian-light));transition:opacity .25s,filter .25s}
.guardian-circle692 img{display:block;width:100%;height:100%;object-fit:contain;image-rendering:pixelated;animation:guardianOrbit691 28s linear infinite;animation-delay:var(--guardian-clock691,0ms);transform-origin:50% 50%}
.guardian-circle692:after{content:none}
.city-polished-unit692[data-guardian-phase692="2"] .guardian-circle692{opacity:1;filter:drop-shadow(0 0 11px var(--guardian-light))}
.city-polished-unit692[data-guardian-broken692="true"] .guardian-circle692{opacity:.18;filter:grayscale(.9)}
.city-guardian-battle692 .guardian-fx692{position:absolute;inset:0;z-index:9;pointer-events:none;animation:guardianBurst691 .72s ease-out both;border-radius:50%;color:var(--guardian-light)}
.city-guardian-battle692 .guardian-fx692:after{position:absolute;content:"";inset:12%;border:2px solid currentColor;border-radius:50%;opacity:.65;transform:rotate(18deg)}
.guardian-fx692[data-guardian692="nerevas"].fang{background:conic-gradient(from 210deg,transparent 0deg,#5ae1ff77 55deg,#c8ffff 80deg,transparent 120deg);box-shadow:inset 0 -18px 30px #33c7e8}
.guardian-fx692[data-guardian692="nerevas"].tide{background:repeating-radial-gradient(ellipse at 50% 85%,transparent 0 14%,#8feaffbb 15% 17%,transparent 18% 29%);box-shadow:inset 0 0 28px #39a9d9}
.guardian-fx692[data-guardian692="nerevas"].ice{background:repeating-conic-gradient(from 15deg,transparent 0deg 24deg,#b2f6ffbb 25deg 29deg,transparent 30deg 60deg);box-shadow:0 0 18px #78dbff,inset 0 0 22px #e0ffff}
.guardian-fx692[data-guardian692="nerevas"].storm{background:conic-gradient(from 20deg,#5ad6ff99,transparent,#a4f7ffdd,transparent,#56b9ff99);box-shadow:inset 0 0 28px #b7ffff,0 0 24px #34b7ff}
.guardian-fx692[data-guardian692="velx"].claw{background:repeating-conic-gradient(from -30deg,transparent 0 34deg,#d0a0ffcc 35deg 40deg,transparent 41deg 92deg)}
.guardian-fx692[data-guardian692="velx"].seize{background:radial-gradient(ellipse at 25% 50%,#e2c46baa,transparent 48%),radial-gradient(ellipse at 75% 50%,#c185faaa,transparent 48%);border:3px double #e3bf84;box-shadow:inset 0 0 20px #9f59ef}
.guardian-fx692[data-guardian692="velx"].chain{background:repeating-conic-gradient(#d2b2ff88 0 6deg,transparent 7deg 27deg);border:5px dotted #d9b77c;box-shadow:inset 0 0 25px #9c61df}
.guardian-fx692[data-guardian692="velx"].judgment{background:linear-gradient(120deg,transparent 25%,#e7bfff 44%,#fff5db 50%,#a07ae5 56%,transparent 75%);box-shadow:0 0 28px #a971fd}
.guardian-fx692[data-guardian692="alzeon"].slash{background:linear-gradient(115deg,transparent 29%,#fbe5acbb 47%,#fffde7 50%,transparent 56%),linear-gradient(55deg,transparent 45%,#d9c1ffbb 52%,transparent 61%)}
.guardian-fx692[data-guardian692="alzeon"].dispel{border:4px double #fff7cc;background:radial-gradient(ellipse,#fff4bd99,transparent 70%);box-shadow:inset 0 0 25px #e8c672,0 0 15px #fff1b9}
.guardian-fx692[data-guardian692="alzeon"].wave{background:repeating-conic-gradient(from -12deg,transparent 0 22deg,#fff0afbb 23deg 26deg,transparent 28deg 45deg);box-shadow:inset 0 -15px 26px #f4d087}
.guardian-fx692[data-guardian692="alzeon"].final{background:linear-gradient(45deg,transparent 35%,#aa82e1aa 44%,#fff2b5 50%,#8d6abcbb 56%,transparent 64%);box-shadow:inset 0 0 20px #7953b7,0 0 20px #f9d789}
.guardian-fx692.break{background:repeating-conic-gradient(transparent 0 17deg,#fff1c7bb 18deg 22deg,transparent 23deg 45deg);box-shadow:inset 0 0 25px #eed9bd}
@media(prefers-reduced-motion:reduce){.guardian-circle692 img,.guardian-circle692:after,.guardian-fx692{animation:none!important}}
`;
const REGIONAL_BOSS_PRESENTATION693=`
.city-regional-boss-battle693 .city-regional-pixel-unit693 .battle-enemy-visual{transform:scaleX(-1)!important;transform-origin:50% 100%!important}
.city-regional-boss-battle693 .city-regional-pixel-unit693 .battle-enemy-visual img{transform:none!important;image-rendering:pixelated!important}
.city-regional-boss-battle693 .regional-boss-fx693{position:absolute;inset:6%;z-index:9;pointer-events:none;color:var(--regional-boss-light);border-radius:50%;animation:regionalBurst693 .64s ease-out both}
.regional-boss-fx693[data-guardian692="valgrow"].claw{background:linear-gradient(125deg,transparent 28%,#c6d58dbb 43% 47%,transparent 50%),linear-gradient(125deg,transparent 50%,#e6e3ad 55% 57%,transparent 61%)}
.regional-boss-fx693[data-guardian692="valgrow"].thorns{background:repeating-conic-gradient(transparent 0 21deg,#aec776bb 23deg 27deg,transparent 29deg 45deg);box-shadow:inset 0 -12px 15px #566c30}
.regional-boss-fx693[data-guardian692="valgrow"].mist{background:radial-gradient(ellipse at 30% 65%,#9ca34b99,transparent 52%),radial-gradient(ellipse at 65% 45%,#6e8c40bb,transparent 65%)}
.regional-boss-fx693[data-guardian692="valgrow"].rampage{background:repeating-radial-gradient(ellipse at 50% 90%,transparent 0 16%,#e0c18d99 17% 20%,transparent 22% 32%)}
.regional-boss-fx693[data-guardian692="thalass"].claw{background:linear-gradient(65deg,transparent 38%,#c8f9ffdd 48% 52%,transparent 56%)}
.regional-boss-fx693[data-guardian692="thalass"].jet{background:linear-gradient(105deg,transparent 20%,#4fb9d6bb 35%,#d1faff 46%,transparent 62%)}
.regional-boss-fx693[data-guardian692="thalass"].anchor{background:repeating-conic-gradient(from 15deg,transparent 0 28deg,#c0bc94bb 30deg 34deg,transparent 36deg 60deg)}
.regional-boss-fx693[data-guardian692="thalass"].fury{background:repeating-radial-gradient(ellipse,transparent 0 14%,#75e6ffbb 16% 19%,transparent 21% 30%)}
.regional-boss-fx693[data-guardian692="ferrogon"].claw{background:linear-gradient(125deg,transparent 32%,#ff773dbb 42%,#ffe4a1 48%,transparent 54%)}
.regional-boss-fx693[data-guardian692="ferrogon"].ram{background:repeating-conic-gradient(from 55deg,transparent 0 25deg,#d5ac7cbb 27deg 30deg,transparent 32deg 60deg)}
.regional-boss-fx693[data-guardian692="ferrogon"].spark{background:repeating-conic-gradient(transparent 0 13deg,#ffb357bb 15deg 18deg,transparent 20deg 34deg)}
.regional-boss-fx693[data-guardian692="ferrogon"].eruption{background:radial-gradient(ellipse at 50% 80%,#fff2b9dd 0 12%,#e96d32bb 25%,transparent 69%)}
.regional-boss-fx693[data-guardian692="mercadia_mimic"].bite{background:repeating-linear-gradient(120deg,transparent 0 17%,#decdb5bb 18% 21%,transparent 23% 31%)}
.regional-boss-fx693[data-guardian692="mercadia_mimic"].coin{background:repeating-conic-gradient(transparent 0 22deg,#f4cd6eaa 24deg 29deg,transparent 30deg 45deg)}
.regional-boss-fx693[data-guardian692="mercadia_mimic"].sigil{border:3px double #d2a6f0;background:radial-gradient(ellipse,#be85ef88,transparent 68%)}
.regional-boss-fx693[data-guardian692="mercadia_mimic"].ruin{background:repeating-radial-gradient(ellipse,transparent 0 18%,#ac6be0aa 20% 23%,transparent 25% 37%)}
.regional-boss-fx693[data-guardian692="valdia_wraith"].claw{background:linear-gradient(130deg,transparent 34%,#99ece7aa 43%,#e1fcff 49%,transparent 55%)}
.regional-boss-fx693[data-guardian692="valdia_wraith"].curse{border:3px dashed #bba8e4;background:radial-gradient(ellipse,#8f72beaa,transparent 70%)}
.regional-boss-fx693[data-guardian692="valdia_wraith"].light{background:linear-gradient(90deg,transparent 20%,#8bdce6aa 42%,#fff1cf 49%,transparent 58%)}
.regional-boss-fx693[data-guardian692="valdia_wraith"].ruin{background:repeating-conic-gradient(transparent 0 22deg,#b2f4e6aa 24deg 29deg,transparent 30deg 45deg)}
.regional-boss-fx693[data-guardian692="royal_marshal"].slash{background:linear-gradient(125deg,transparent 26%,#681b2faa 36%,#f0594699 42%,#ffe6b3 48%,transparent 56%)}
.regional-boss-fx693[data-guardian692="royal_marshal"].volley{background:repeating-linear-gradient(115deg,transparent 0 16%,#d2ac7399 18% 21%,transparent 23% 34%)}
.regional-boss-fx693[data-guardian692="royal_marshal"].dispel{border:3px double #e6ca86;background:radial-gradient(ellipse,#f2ce8f88,transparent 68%)}
.regional-boss-fx693[data-guardian692="royal_marshal"].final{background:linear-gradient(65deg,transparent 25%,#721c33aa 35%,#f2ca6faa 44%,#fff0c7 48%,transparent 55%),linear-gradient(125deg,transparent 25%,#b12b38aa 36%,#f3ab6caa 44%,#fff0c7 48%,transparent 55%)}

.regional-boss-fx693[data-guardian692="royal_king"].slash{background:linear-gradient(130deg,transparent 26%,#e9bc6999 40%,#fff4cf 46%,#e7b269 49%,transparent 55%),linear-gradient(50deg,transparent 54%,#ffe4ac66 62%,transparent 70%)}
.regional-boss-fx693[data-guardian692="royal_king"].usurp{border:3px double #e5c47c;background:radial-gradient(ellipse,#20183299 0 20%,#dcb97099 32%,transparent 68%);box-shadow:inset 0 0 18px #4a305b}
.regional-boss-fx693[data-guardian692="royal_king"].judgment{background:linear-gradient(90deg,#34214f88 0%,transparent 40%,#fff3caaa 50%,transparent 60%,#e9bd6c77 100%),repeating-conic-gradient(transparent 0 27deg,#bca0d577 29deg 31deg,transparent 33deg 60deg)}
.regional-boss-fx693[data-guardian692="royal_king"].last{background:repeating-radial-gradient(ellipse,transparent 0 12%,#f6d78bbb 14% 17%,transparent 19% 30%),linear-gradient(90deg,transparent 36%,#fff3c9 47%,#ffffffcc 50%,#d9ab6a 54%,transparent 64%);box-shadow:0 0 24px #e9bf6a77}
.regional-boss-fx693[data-guardian692="royal_blade"].blade{background:linear-gradient(125deg,transparent 28%,#e7ca8088 42%,#fff5c8dd 48%,transparent 54%)}
.regional-boss-fx693[data-guardian692="royal_blade"].blade-cross{background:linear-gradient(125deg,transparent 36%,#fff3c3bb 47%,transparent 55%),linear-gradient(55deg,transparent 37%,#e8a94cbb 48%,transparent 56%)}
.regional-boss-fx693[data-guardian692="royal_shield"].shield{background:radial-gradient(ellipse at 75% 65%,#ffe6a5cc 0 12%,#c18c4b88 24%,transparent 64%)}
.regional-boss-fx693[data-guardian692="royal_shield"].shield-wall{border:3px double #e7b55e;box-shadow:inset 0 0 16px #d6a45c88,0 0 10px #ad782c88;background:radial-gradient(ellipse,#b17c4433,transparent 72%)}
.regional-boss-fx693[data-guardian692="royal_mage"].mage{background:radial-gradient(ellipse at 60% 55%,#ffd1a1aa 0 10%,#ef6048aa 26%,#692b8888 48%,transparent 72%)}
.regional-boss-fx693[data-guardian692="royal_mage"].mage-storm{background:repeating-conic-gradient(transparent 0 18deg,#eb765f99 20deg 24deg,transparent 27deg 45deg),radial-gradient(ellipse,#692b8877,transparent 70%)}
.regional-boss-fx693[data-guardian692="royal_medic"].medic{background:linear-gradient(90deg,transparent 29%,#d6c8ffa8 43%,#fff9e4dd 49%,transparent 58%)}
.regional-boss-fx693[data-guardian692="royal_medic"].medic-heal{border:3px double #e2e3ff;box-shadow:0 0 18px #b6b1eb88;background:radial-gradient(ellipse,#f6e5a077,transparent 70%)}
.regional-boss-fx693[data-guardian692="royal_hunter"].hunter{background:linear-gradient(110deg,transparent 18%,#50be9999 39%,#d8ffdfcc 47%,transparent 54%)}
.regional-boss-fx693[data-guardian692="royal_hunter"].hunter-bind{background:repeating-linear-gradient(125deg,transparent 0 18%,#92f0bd99 20% 22%,transparent 24% 32%)}
.regional-boss-fx693.break{background:repeating-conic-gradient(transparent 0 14deg,currentColor 16deg 18deg,transparent 20deg 45deg)}
@keyframes regionalBurst693{0%{opacity:0;transform:scale(.75)}28%{opacity:.9}100%{opacity:0;transform:scale(1.22)}}
@media(prefers-reduced-motion:reduce){.regional-boss-fx693{animation:none!important;opacity:.24;transform:none}}
`;
// Keep the ring phase continuous when battle UI is reconstructed between turns.
function guardianCircleClock691(){const now=globalThis.performance?.now?.()??Date.now();return '--guardian-clock691:-'+Math.floor(now%28000)+'ms';}
function regionalGuardianCircle692(enemy){const id=enemy.cityGuardian681,art=Object.hasOwn(GUARDIAN_ART692,id)?GUARDIAN_ART692[id]:null;if(!art||id==='gradios')return '';return '<span class="guardian-circle692" data-guardian-circle692="'+id+'" style="'+guardianCircleClock691()+'" aria-hidden="true"><img src="assets/chapter-three/'+art.folder+'/circle.webp?v=3.1.362-build691-pixel" alt="" draggable="false"></span>';}
function gradiosCircle691(enemy){const plates=enemy.regionalCombat686?.plates??3,cap=enemy.regionalCombat686?.phase===2?2:3;return '<span class="gradios-circle691" data-guardian-circle692="gradios" style="'+guardianCircleClock691()+'" aria-hidden="true"><img src="assets/chapter-three/granbel688/circle.webp?v=3.1.362-build691-pixel" alt=""></span><span class="steel-plates691" aria-hidden="true">'+Array.from({length:cap},(_,i)=>'<i class="'+(i>=plates?'lost691':'')+'"></i>').join('')+'</span>';}

function elvardCircle683(){return '<span class="elvard-circle683" data-guardian-circle692="elvard" style="'+guardianCircleClock691()+'" aria-hidden="true"><img src="assets/chapter-three/filnea685/circle.webp?v=3.1.362-build691-pixel" alt=""></span>';}
function battleInteger(value){return Math.round(Number(value)||0).toLocaleString("ja-JP")}
function battleParty(battle){return(Array.isArray(battle?.party)?battle.party:[]).filter(monster=>monster&&typeof monster==="object"&&monster.id&&monster.speciesId)}
function unitStats(unit){return unit?.onlineStats??calculatedStats(unit)}
function unitMaxMp(unit){return Math.max(0,Number(unit?.onlineMaxMp??maxMp(unit))||0)}
function unitName(unit){return chapterTwoPairDisplayName406(unit,unit?.onlineName??displayName(unit))}
function skillMpCost(actor,skill,battle){return Math.max(0,Number(skill?.onlineMpCost??effectiveSkillMpCost(actor,skill,battle))||0)}
function renderTurnOrder(battle){
 return (battle.turnQueue??[]).map((entry,index)=>{
  const classes=["turn-chip",entry.type,index===battle.queueIndex?"current":"",index<battle.queueIndex?"done":""].filter(Boolean).join(" ");
  const unit=(entry.type==="enemy"?battle.enemies:battle.party)?.find(u=>u.id===entry.id),name=chapterTwoPairDisplayName406(unit,entry.name);
  return `<span class="${classes}" title="${htmlText(name)}"><b>${htmlText(name)}</b><small>速度 ${battleInteger(entry.spd)}</small></span>`;
 }).join("");
}
function growthText(unit){const plus=Math.max(0,Number(unit?.plus??unit?.sourcePlus)||0);return`+${plus}`}
const BATTLE_ROLE_LABELS={
 attacker:"攻撃型",balanced:"万能型",burst:"高火力型",bruiser:"打撃型",controller:"妨害型",control:"制圧型",support:"支援型",speed:"高速型",tank:"防御型",healer:"回復型",magic:"魔法型",physical:"物理型",debuffer:"弱体型",poison:"毒撃型",burner:"炎撃型",assassin:"暗殺型",ambush:"奇襲型",counter:"反撃型",critical:"会心型",drain:"吸収型",hybrid:"複合型",ranged:"遠距離型",sovereign:"支配型",member:"戦闘員",striker:"攻撃型",guardian:"守護型",
 attrition:"持久戦型","guardian-counter":"守護反撃型","magic-tactician":"魔法戦術型","physical-striker":"物理攻撃型","support-controller":"支援妨害型",subboss:"準ボス"
};
const BATTLE_EFFECT_LABELS={authorityPossession:"王命上書き",guaranteedCritical:"確定会心",guaranteedHit:"必中",critUp:"会心率↑",reviveSeal:"蘇生封印",atkDown:"攻撃↓",defDown:"防御↓",spdDown:"速度↓",evasionDown:"回避↓",accuracyDown:"命中↓",healDown:"回復↓",mpRecoveryDown:"MP回復↓",stun:"行動不能",vulnerable:"被ダメ↑",taunt:"挑発",guard:"防御",counter:"反撃",atkUp:"攻撃↑",defUp:"防御↑",spdUp:"速度↑",evasionUp:"回避↑",accuracyUp:"命中↑",regen:"再生",lifeSteal:"吸収",magicToPhysical:"魔力→物理"};
function battleRoleLabel(role){return BATTLE_ROLE_LABELS[String(role??"balanced").toLowerCase()]??String(role??"万能型")}
function soloHeroBadge(battle,unit,side){if(mother426(battle)===unit&&battle.motherCycle426)return `<span class="status-chip guard">ふんばり ${battle.motherCycle426.gutsUsed?'使用済み':'残1'}</span>`;if(unit?.motherSummon426)return `<span class="status-chip guard">召喚${unit.readyRound426>battle.turn?'・次Rから':''}</span>`;const fortitude=hasHeroFortitude(unit)?`<span class="status-chip guard">${heroFortitudeUsed(battle,unit)?'ふんばり 使用済み':'ふんばり 残1'}</span>`:'';return fortitude+(isHeroResonanceSpecies(unit?.speciesId)&&heroResonanceProfile(side==="enemy"?battle.enemies:battle.party).count===1?`<span class="status-chip guard" title="生存する勇者が1人：被ダメージ30%軽減・与ダメージ${Math.round(HERO_SOLO_DAMAGE_RATES[unit.speciesId]*100)}%">被ダメ↓30%</span><span class="status-chip guard">単独火力 ${Math.round(HERO_SOLO_DAMAGE_RATES[unit.speciesId]*100)}%</span>`:"");}
function circleArt358(b,u,original,ally=false){const borrowed=(b.ultimates358?.effects??[]).some(e=>e.kind==='borrow'&&!e.done&&(e.source===u.id||e.targets?.includes(u.id)));if(!borrowed)return original;return enemyMagicCircleMarkup(ultimateCircle(b,u,ally?b.magicCircleProfiles?.[u.id]:u.enemyMagicCircle),{className:ally?'battle-magic-circle':'enemy-battle-magic-circle'})}
function ultimateBadges358(battle,unit){const side=battle.party?.includes(unit)?"ally":"enemy",trait=singleTraitLabel410(battle,unit,side),shield=battle.singleTraits410?.shields?.[JSON.stringify([side,String(unit.id)])],extra=[trait,...(shield?.amount>0&&(battle.turn??1)<=shield.expires?[`従騎盾 ${Math.floor(shield.amount)}`]:[])].filter(Boolean);return [...ultimateLabels(battle,unit),...extra].map(label=>`<span class="status-chip ultimate-authority">${htmlText(label)}</span>`).join("")}
function battleEffectLabel(effect){return BATTLE_EFFECT_LABELS[effect?.kind]??effect?.name??"特殊効果"}
function battleStatusLabel(status){const labels={poison:"毒",burn:"炎上",bleed:"出血",curse:"呪い",paralysis:"麻痺",freeze:"凍結",shock:"感電",sleep:"睡眠",charm:"魅了",confusion:"混乱",fear:"恐怖"};return labels[status?.id]??status?.name??statusLabel(status)}
function remainingTurns(turns,persistent=false){const value=Math.max(0,Number(turns)||0);return value?` ${value}T`:persistent?"・持続":""}
const COMBAT_RANK_POWER=Object.freeze({N:0,R:1,SR:2,SSR:3,UR:4,LR:5,"神話":6,BOSS:7,"深淵":8,"十神":9});
function combatRank(unit,species={}){
 const value=unit?.endgameFaction==="tenGod"||unit?.faction==="tenGod"?"十神":unit?.endgameFaction==="abyss"||unit?.faction==="abyss"?"深淵":unit?.boss?"BOSS":unit?.summonTier??unit?.summonRarity??unit?.combatRarity??species.rarity??null;
 return Object.prototype.hasOwnProperty.call(COMBAT_RANK_POWER,value)?value:null;
}
// A boss is an encounter role; the badge beside it uses the unit's rarity.
function displayRank405(unit,species={}){
 if(unit?.endgameFaction==='tenGod'||unit?.faction==='tenGod')return '十神';
 if(unit?.endgameFaction==='abyss'||unit?.faction==='abyss')return '深淵';
 return [unit?.summonTier,unit?.summonRarity,unit?.combatRarity,unit?.rarity,species?.rarity].find(rank=>rank!=='BOSS'&&Object.prototype.hasOwnProperty.call(COMBAT_RANK_POWER,rank))??null;
}
function rankTone(rank){return({N:"n",R:"r",SR:"sr",SSR:"ssr",UR:"ur",LR:"lr","神話":"mythic",BOSS:"boss","深淵":"abyss","十神":"ten-god"})[rank]??""}
function rankBadge(rank){return rank?`<span class="combat-rank-badge rank-${rankTone(rank)}">${rank}</span>`:""}
function htmlText(value){return String(value??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function equipmentAuthorityBadge(unit){const authorities=unit?._equipmentAuthorities??[];if(!authorities.length)return"";const first=authorities[0],extra=authorities.length-1,title=authorities.map(authority=>`${authority.name}：${authority.description}`).join("／");return`<span class="equipment-authority-badge" title="${htmlText(title)}"><i>◆</i><b>${htmlText(first.name)}</b>${extra?`<em>+${extra}</em>`:""}</span>`}
function biomeAttributeMarks(elements,label){return(elements??[]).map(element=>attributeVisual(element,{className:"battle-biome-attribute",label:`${label} ${element}属性`})).join("")}
function renderBiomeBadge(environment,{collapsed=false}={}){
 if(!environment)return"";
 const primary=environment.primary??environment.favorable?.[0]??"neutral",effective=attributesEffectiveAgainst(primary),ineffective=attributesIneffectiveAgainst(primary),strong=ATTRIBUTE_MATCHUP_MULTIPLIERS.strong.toFixed(2),weak=ATTRIBUTE_MATCHUP_MULTIPLIERS.weak.toFixed(2),name=htmlText(environment.name),state=collapsed?"collapsed":"expanded";
 return`<button type="button" class="battle-biome-badge compact ${collapsed?"is-collapsed":"is-expanded"}" data-battle-biome-toggle data-battle-biome-state="${state}" aria-expanded="${!collapsed}" aria-label="${name}。正式な属性相性を${collapsed?"開く":"閉じる"}" style="--biome-accent:${htmlText(environment.accent??"#9d89bf")}"><b class="battle-biome-summary">${attributeVisual(primary,{className:"battle-biome-primary",label:"階層属性"})}<span>${name}</span><em class="battle-biome-toggle-cue" aria-hidden="true">${collapsed?"＋":"−"}</em></b><small data-battle-biome-details aria-hidden="${collapsed}" ${collapsed?"hidden":""}><span class="favorable"><em>攻撃有利</em>${effective.length?biomeAttributeMarks(effective,"この区画へ有利な属性"):'<b class="no-attribute">—</b>'}<strong>×${strong}</strong></span><i aria-hidden="true"></i><span class="adverse"><em>攻撃不利</em>${ineffective.length?biomeAttributeMarks(ineffective,"この区画へ不利な属性"):'<b class="no-attribute">—</b>'}<strong>×${weak}</strong></span></small></button>`;
}
function shieldLabel(unit){const current=Math.max(0,Math.floor(Number(unit.heroShield348)||0)),maximum=shieldCapacity(unit);if(!maximum)return '';return `<div class="battle-bar battle-shield-gauge" role="meter" aria-label="盾の残量／最大容量" aria-valuemin="0" aria-valuemax="${maximum}" aria-valuenow="${current}"><i style="width:${Math.min(100,current/maximum*100)}%"></i><span class="bar-label">盾 ${battleInteger(current)}/${battleInteger(maximum)}</span></div>`;}

function motherShieldLabel425(enemy){const maximum=motherShieldCapacity425(enemy),current=Math.max(0,Math.floor(Number(enemy._floorBossHpShield)||0));if(!maximum)return '';return `<div class="battle-bar battle-shield-gauge mother-hp-shield425" role="meter" aria-label="HP障壁の残量／最大容量" aria-valuemin="0" aria-valuemax="${maximum}" aria-valuenow="${current}"><i style="width:${Math.min(100,current/maximum*100)}%"></i><span class="bar-label">HP障壁 ${battleInteger(current)}/${battleInteger(maximum)}</span></div>`;}

function hpBar(battle,id,rate,label,tone){
 const normalized=Math.max(0,Math.min(100,Number(rate)||0)),trail=battle.hpTrails?.[id],elapsed=trail?Math.max(0,Date.now()-(Number(trail.startedAt)||0)):Infinity,delay=Math.max(0,Number(trail?.delay)||0),duration=Math.max(1,Number(trail?.duration)||1400),from=Math.max(normalized,Number(trail?.from)||normalized),active=Boolean(trail&&elapsed<delay+duration&&from>normalized),animationDelay=elapsed<delay?delay-elapsed:-Math.min(elapsed-delay,duration);
 const timing=active?` style="--hp-from:${from.toFixed(3)}%;--hp-to:${normalized.toFixed(3)}%;--hp-trail-duration:${duration}ms;--hp-trail-delay:${animationDelay}ms"`:"";
 const afterimage=active?'<i class="hp-trail" aria-hidden="true"></i>':"";
 return`<div class="battle-bar ${tone} ${active?"has-hp-trail":""}"${timing}>${afterimage}<i class="hp-fill ${active?"hp-fill-draining":""}" style="width:${normalized}%"></i><span class="bar-label">${label}</span></div>`;
}

function renderEnemies(battle,enemies,target){
 return enemies.filter(Boolean).map((enemy,index)=>{
  const statuses=enemyStatusesFor(battle,enemy.id),effects=enemyEffectsFor(battle,enemy.id);
  const statusHtml=`<div class="status-row enemy-status-row" data-status-detail="${enemy.id}" ${statuses.length||effects.length||ultimateBadges358(battle,enemy)||soloHeroBadge(battle,enemy,"enemy")?"":'aria-hidden="true"'}>${ultimateBadges358(battle,enemy)}${soloHeroBadge(battle,enemy,"enemy")}${statuses.map(s=>`<span class="status-chip ${s.id}">${battleStatusLabel(s)}${remainingTurns(s.turns)}</span>`).join("")}${effects.map(e=>`<span class="status-chip ${e.kind}">${battleEffectLabel(e)}${remainingTurns(e.turns)}</span>`).join("")}</div>`;
  const cityGuardian=Boolean(battle.cityGuardianTicket681?.guardianId==="elvard"&&enemy.cityGuardian681==="elvard"),regional686=Boolean(["nerevas","valgrow","thalass","gradios","ferrogon","velx","mercadia_mimic","alzeon","valdia_wraith","royal_marshal","royal_king"].includes(enemy.cityGuardian681)&&battle.cityGuardianTicket681?.guardianId===enemy.cityGuardian681),royalTroop695=isRoyalTroopVisual695(battle,enemy),floorBoss=Boolean(cityGuardian||regional686||enemy.floorBossCatalogId||enemy.boss&&enemy.campaignBossId&&!enemy.endgameBossId),endgameBoss=Boolean(enemy.endgameBossId||["abyss","tenGod"].includes(enemy.faction)),badge=enemy.boss?`<span class="boss-badge">${cityGuardian||regional686&&["nerevas","gradios","velx","alzeon"].includes(enemy.cityGuardian681)?"守護神":regional686?(["royal_marshal","royal_king"].includes(enemy.cityGuardian681)?"王国軍":"地域BOSS"):floorBoss?"階層BOSS":endgameBoss?(enemy.faction==="tenGod"?"十神":"深淵"):"BOSS"}</span>`:enemy.elite?`<span class="elite-badge">${htmlText(enemy.eliteAffixIcon??"🜲")} 強敵・${htmlText(enemy.eliteAffixName??"変異")}</span>`:"",safeName=htmlText(chapterTwoPairDisplayName406(enemy,enemy.name??"").replace(/^[\s⚔\uFE0F]+/u,""));const danger="";
  const hpRate=Math.max(0,Math.min(100,enemy.hp/Math.max(1,enemy.maxHp)*100));
  const line=index<2?"front-line":"rear-line";
  const isChapterTwo=['chapterTwo','mother422','royalSolo434'].includes(battle.specialBattleType),dead=enemy.hp<=0,pendingKo=dead&&(battle.presentationKoIds??[]).map(String).includes(String(enemy.id)),element=enemy.trialElement??enemy.element??battle.species?.[enemy.speciesId]?.element??"neutral",rank=combatRank(enemy,battle.species?.[enemy.speciesId])??"N",rankClass=floorBoss?"combat-rank-unit rank-floor-boss":`combat-rank-unit rank-${rankTone(rank)}`,rankMarkup=enemy.boss&&!isChapterTwo?"":rankBadge(displayRank405(enemy,battle.species?.[enemy.speciesId])??(enemy.boss?null:rank)),floatingName=`<span class="battle-unit-floating-name battle-unit-floating-badges ${endgameBoss?"compact-boss-name375":""}">${endgameBoss?"":badge}${rankMarkup}<b title="${safeName}">${safeName}</b></span>`;
  return `<button id="enemy-${enemy.id}" ${battle.specialBattleType==='mother422'&&enemy.speciesId==='ch2_ionea'?'data-mother-unit425':''} ${dead||ultimateIsolated(battle,enemy)?`disabled${dead&&!pendingKo?' aria-hidden="true"':""}`:`data-enemy-target="${enemy.id}"`} ${cityGuardian?`data-elvard-phase683="${enemy.elvardCombat681?.phase??1}" data-elvard-broken683="${Boolean(enemy.elvardBroken681)}"`:""} ${regional686&&enemy.cityGuardian681==="gradios"?`data-gradios-phase691="${enemy.regionalCombat686?.phase??1}" data-gradios-broken691="${Boolean(enemy.gradiosBroken691)}"`:""} ${regional686&&Object.hasOwn(GUARDIAN_ART692,enemy.cityGuardian681)?`data-guardian-phase692="${enemy.regionalCombat686?.phase??1}" data-guardian-broken692="${Boolean(enemy.regionalBroken692)}"`:""} style="--formation-index:${index};--unit-color:${enemy.color}${regional686&&Object.hasOwn(GUARDIAN_ART692,enemy.cityGuardian681)?`;--guardian-light:${GUARDIAN_ART692[enemy.cityGuardian681].color}`:""}${(regional686||royalTroop695)&&Object.hasOwn(REGIONAL_PRESENTATION694,enemy.cityGuardian681)?`;--regional-boss-light:${REGIONAL_PRESENTATION694[enemy.cityGuardian681].color}`:""}" class="combatant enemy-combatant side-battle-unit formation-slot-${index+1} ${line} ${dead?"dead":""} ${pendingKo?"presentation-ko-pending":""} ${enemy.boss?"boss-enemy":""} ${enemy.raidMainBoss?"raid-main-boss":""} ${enemy.raidSubBoss?"raid-sub-boss":""} ${floorBoss?"floor-boss-enemy":""} ${cityGuardian?"city-elvard-unit681":""} ${regional686?"city-regional-unit686":""} ${regional686&&Object.hasOwn(REGIONAL_PRESENTATION694,enemy.cityGuardian681)?"city-regional-boss-unit693":""} ${(regional686||royalTroop695)&&REGIONAL_PRESENTATION694[enemy.cityGuardian681]?.pixel?"city-regional-pixel-unit693":""} ${royalTroop695?"city-royal-troop695":""} ${regional686&&enemy.cityGuardian681==="gradios"?"city-gradios-unit691":""} ${regional686&&Object.hasOwn(GUARDIAN_ART692,enemy.cityGuardian681)?"city-polished-unit692":""} ${endgameBoss?"party-floor-boss endgame-boss-art":""} ${enemy.elite?"elite-enemy":""} ${rankClass} ${target?.id===enemy.id?"targeted":""}">
   <span class="target-reticle" aria-hidden="true"></span>
   ${enemy.boss&&!isChapterTwo?"":floatingName}
   <div class="side-unit-sprite enemy-orb">${cityGuardian?elvardCircle683():regional686&&enemy.cityGuardian681==="gradios"?gradiosCircle691(enemy):regional686?regionalGuardianCircle692(enemy):""}${battle.specialBattleType==='mother422'&&enemy.speciesId==='ch2_ionea'?motherHalo423({index:motherDialIndex425(battle)}):''}${circleArt358(battle,enemy,battle.enemyMagicCircleArt?.[enemy.id]??"")}${enemy.boss&&!isChapterTwo?floatingName:""}${monsterVisual(enemy,enemy.emoji??"👾",{frame:enemy.visualFrame??(enemy.hp<=0&&!pendingKo?"down":"idle"),className:"battle-enemy-visual",partyArt:endgameBoss})}</div>
   <div class="side-unit-card enemy-info">
    <div class="side-unit-name enemy-name ${enemy.boss&&!isChapterTwo?"boss-meta-only":""}">${danger}${enemy.boss&&!isChapterTwo?"":`<b class="enemy-card-name" title="${safeName}">${safeName}</b>`}<span class="enemy-card-meta"><small>Lv.${battleInteger(enemy.level)}</small><em class="battle-unit-growth">${growthText(enemy)}</em><i class="unit-attribute-logo">${attributeVisual(element,{label:`${element}属性`})}</i></span></div>
    <div class="side-unit-intent enemy-intent"><span>${enemy.magicCircleName?`魔法陣 Lv.${enemy.magicCircleLevel}`:"戦闘特性"}</span><b>${enemy.magicCircleName??`${enemy.enraged?"狂暴化・":""}${battleRoleLabel(enemy.role)}`}</b></div>
    
    ${hpBar(battle,`enemy:${enemy.id}`,hpRate,`HP ${battleInteger(enemy.hp)}/${battleInteger(enemy.maxHp)}`,"enemy-hp")}
    ${shieldLabel(enemy,enemy.maxHp)}
    ${battle.specialBattleType==='mother422'?motherShieldLabel425(enemy):''}
    <!-- enemy-mini-stats retired in Build321: enemy cards intentionally expose HP only. -->
    ${enemy.elite?`<small class="elite-description">${enemy.eliteDescription??"第二世界で変異した強敵"}</small>`:""}
    ${statusHtml}
   </div>
  </button>`;
 }).join("");
}

function renderParty(battle,actor){
 return battleParty(battle).map((m,index)=>{
 const stats=unitStats(m),mp=unitMaxMp(m),need=expNeedFor(m);
 const circle=ultimateCircle(battle,m,battle.magicCircleProfiles?.[m.id]??null),circleName=circle?.name??"魔法陣なし",circleLevel=Math.max(0,Number(circle?.level)||0);
 const ailments=allyAilmentsFor(battle,m.id),effects=allyEffectsFor(battle,m.id),effectHtml=`<div class="status-row ally-status-row" data-status-detail="${m.id}" ${ailments.length||effects.length||ultimateBadges358(battle,m)||soloHeroBadge(battle,m,"ally")?"":'aria-hidden="true"'}>${ultimateBadges358(battle,m)}${soloHeroBadge(battle,m,"ally")}${ailments.map(e=>`<span class="status-chip ${e.id}">${battleStatusLabel(e)}${remainingTurns(e.turns,true)}</span>`).join("")}${effects.map(e=>`<span class="status-chip ${e.kind}">${battleEffectLabel(e)}${remainingTurns(e.turns)}</span>`).join("")}</div>`;
  const hpRate=Math.max(0,Math.min(100,m.currentHp/Math.max(1,stats.hp)*100)),mpRate=Math.max(0,Math.min(100,m.currentMp/Math.max(1,mp)*100));
  const line=index<2?"front-line":"rear-line",element=m.attribute??battle.species?.[m.speciesId]?.element??"neutral",rank=combatRank(m,battle.species?.[m.speciesId]),rankClass=rank?`combat-rank-unit rank-${rankTone(rank)}`:"";
  const formerFloorBoss=Boolean(m.floorBossCatalogId||m.floorBossId||m.obtainedMethod==="floorBossContract"||m.endgameBossId);
  return `<button id="ally-${m.id}" data-battle-detail="${m.id}" ${battle.onlineMode?`data-online-ally-target="${m.id}"`:""} style="--formation-index:${index};--unit-color:${colorValue(m)}" class="battle-unit combatant side-battle-unit formation-slot-${index+1} ${line} ${formerFloorBoss?"party-floor-boss":""} ${rankClass} ${battle.onlineMode&&battle.onlineSelectedAlly===m.id?"online-selected-ally":""} ${actor?.id===m.id?"active":""} ${m.currentHp<=0?"dead":""}">
   <span class="active-turn-marker" aria-hidden="true">行動中</span>
   ${formerFloorBoss?"":`<span class="battle-unit-floating-name">${rankBadge(rank)}<b>${unitName(m)}</b></span>`}
   <div class="side-unit-sprite unit-orb">${circleArt358(battle,m,battle.magicCircleArt?.[m.id]??"",true)}${formerFloorBoss?`<span class="battle-unit-floating-name">${rankBadge(rank)}<b>${unitName(m)}</b></span>`:""}${monsterVisual(m,battle.species?.[m.speciesId]?.emoji??"●",{frame:m.currentHp<=0?"down":"idle",className:"battle-ally-visual",partyArt:true})}</div>
   <div class="side-unit-card ally-info">
    <div class="side-unit-name unit-head"><small>Lv.${battleInteger(m.level)}</small><em class="battle-unit-growth">${growthText(m)}</em>${equipmentAuthorityBadge(m)}<i class="unit-attribute-logo">${attributeVisual(element,{label:`${element}属性`})}</i></div>
    <div class="side-unit-intent ally-circle-intent"><span>${circleLevel?`魔法陣 Lv.${circleLevel}`:"魔法陣"}</span><b>${circleName}</b></div>
    ${hpBar(battle,`ally:${m.id}`,hpRate,`HP ${battleInteger(m.currentHp)}/${battleInteger(stats.hp)}`,"ally")}
    ${shieldLabel(m,stats.hp)}
    <div class="battle-bar mp ally-mp"><span class="bar-label">MP ${battleInteger(m.currentMp)}/${battleInteger(mp)}</span><i class="resource-fill" style="width:${mpRate}%"></i></div>
    <small class="battle-mini-stats">物攻 ${battleInteger(stats.atk)}　魔攻 ${battleInteger(stats.matk??stats.atk)}<br>物防 ${battleInteger(stats.def)}　魔防 ${battleInteger(stats.mdef??stats.def)}　速度 ${battleInteger(stats.spd)}</small>${effectHtml}
    <div class="battle-exp-row" aria-hidden="true"><small>あと${battleInteger(Math.max(0,need-m.exp))}</small><div class="battle-bar exp"><i style="width:${Math.min(100,m.exp/Math.max(1,need)*100)}%"></i></div></div>
   </div>
  </button>`;
 }).join("");
}

function renderSkills(battle,actor,skills){
 const rows=skills.map(skill=>{
  const ultimate358=isEndgameUltimate(skill)?ultimateAvailability(battle,actor,skill.id):null,cd=Math.max(0,Number(cooldownRemaining(battle,actor.id,skill.id))||0),baseCd=Math.max(0,Number(skill.cooldown)||0),mpCost=skillMpCost(actor,skill,battle),disabled=actor.currentMp<mpCost||cd>0||ultimate358&&!ultimate358.ok||ultimateBasicOnly(battle,actor);
  const cooldownLabel=baseCd>0?`CT ${baseCd}`:"CTなし",stateLabel=ultimate358&&!ultimate358.ok?htmlText(ultimate358.reason):ultimateBasicOnly(battle,actor)?"領域中は通常攻撃のみ":cd>0?`再使用まで ${cd}`:actor.currentMp<mpCost?"MP不足":"使用可能";
  const details=[...(skill.description?[skill.description]:[]),...skillCombatKeywords(skill)].map(line=>`<li>${htmlText(line)}</li>`).join("");
  const skillName=skill.equipmentGranted?`装備技・${skill.name}`:skill.name,skillTag=skill.equipmentGranted?`${skill.equipmentAuthorityName??"装備固有"}・装備中限定`:skill.tag??"スキル",element=skillElementLabel(skill);
  return `<button class="battle-skill-choice" data-skill-id="${htmlText(skill.id)}" ${disabled?"disabled":""}><i class="battle-skill-edge" aria-hidden="true"></i><span class="battle-skill-copy"><small>${htmlText(skillTag)}</small><b>${htmlText(skillName)}</b><em>${htmlText(skill.target??"敵単体")}・${htmlText(element)}属性・${cooldownLabel}</em><ul class="battle-skill-spec">${details}</ul></span><span class="battle-skill-cost"><b>MP ${mpCost}</b><small>${stateLabel}</small></span></button>`;
 }).join("");
 return `<section class="battle-skill-panel-v317"><header><span><small>SKILL COMMAND</small><b>スキルを選択</b></span><em>MP ${battleInteger(actor.currentMp)} / ${battleInteger(unitMaxMp(actor))}</em><button type="button" id="closeSkillMenu" class="battle-skill-close-top" aria-label="スキル一覧を閉じる">×</button></header><div class="skill-command-list battle-skill-command-list-v317">${rows}</div></section>`;
}

function renderItems(inventory,battle={}){
 const defs=[
  ["potions",itemIcon("potions"),"薬草","単体HP100＋最大HP10%回復"],
  ["highPotions",itemIcon("highPotions"),"ハイポーション","単体HP300＋最大HP25%回復"],
  ["partyPotions",itemIcon("partyPotions"),"全体回復薬","生存者全員HP50＋最大HP7%回復"],
  ["manaPotions",itemIcon("manaPotions"),"マナポーション","単体MP30＋最大MP10%回復"],
  ["highManaPotions",itemIcon("highManaPotions"),"ハイマナポーション","単体MP100＋最大MP25%回復"],
  ["partyManaPotions",itemIcon("partyManaPotions"),"全体マナポーション","生存者全員MP30＋最大MP7%回復"],
  ["fullManaPotions",itemIcon("fullManaPotions"),"精霊の雫","単体MP全回復"],
  ["partyFullManaPotions",itemIcon("partyFullManaPotions"),"深淵の霊水","生存者全員MP全回復"],
  ["reviveLeaves",itemIcon("reviveLeaves"),"命の葉","戦闘不能者をHP30%で蘇生"],
  ["statusCures",itemIcon("statusCures"),"万能薬・単体","単体の状態異常解除"],
  ["partyStatusCures",itemIcon("partyStatusCures"),"万能薬・全体","全員の状態異常解除"],
  ["fullHeals",itemIcon("fullHeals"),"完全回復薬・単体","HP・MP・異常を全回復"],
  ["partyFullHeals",itemIcon("partyFullHeals"),"完全回復薬・全体","全員を完全回復"]
 ];
 const selected=defs.find(([id])=>id===battle.itemTargetType);
 if(selected){
  const [id,icon,name,desc]=selected;
  const targets=battleParty(battle).map(monster=>{const dead=monster.currentHp<=0,disabled=ultimateIsolated(battle,monster)||(id==="reviveLeaves"?!dead:dead);return`<button type="button" data-battle-item-target="${htmlText(monster.id)}" ${disabled?"disabled":""}><span><b>${htmlText(unitName(monster))} Lv.${battleInteger(monster.level)}</b><small>HP ${battleInteger(monster.currentHp)} / ${battleInteger(unitStats(monster).hp)}<br>MP ${battleInteger(monster.currentMp)} / ${battleInteger(unitMaxMp(monster))}</small></span><strong>${disabled?(dead?"戦闘不能":"生存中"):"選択"}</strong></button>`}).join("");
  const summary=`<div class="battle-item-selection"><span><b>${icon} ${name} ×${inventory[id]??0}</b><small>${desc}</small></span><button type="button" id="backBattleItemMenu">戻る</button></div>`;
  return renderItemPanel(`${summary}${targets}`,"closeItemMenu","閉じる","使用対象を選択");
 }
 const rows=defs.filter(d=>(inventory[d[0]]??0)>0).map(([id,icon,name,desc])=>`<button type="button" data-battle-item="${id}"><span><b>${icon} ${name}</b><small>${desc}</small></span><strong>×${inventory[id]??0}</strong></button>`).join("");
 const body=rows||'<div class="empty">使用できるアイテムがありません</div>';
 return renderItemPanel(body);
}

function renderItemPanel(body,closeId="closeItemMenu",closeLabel="閉じる",title="戦闘アイテム"){
 return `<div class="battle-item-toolbar"><b>${title}</b><button type="button" id="${closeId}" aria-label="${closeLabel}">${closeLabel}</button></div><div class="skill-command-list battle-item-list">${body}</div>`;
}
function renderOnlineItems(battle){
 if(battle.onlineItemTargetMenu){
  const targets=battleParty(battle).map(monster=>`<button type="button" data-online-item-target="${monster.id}" ${monster.currentHp<=0?"disabled":""}><span><b>${unitName(monster)}</b><small>HP ${battleInteger(monster.currentHp)} / ${battleInteger(unitStats(monster).hp)}　MP ${battleInteger(monster.currentMp)} / ${battleInteger(unitMaxMp(monster))}</small></span><strong>対象</strong></button>`).join("");
  return renderItemPanel(`<div class="online-item-step"><b>2 / 2　使用対象を選択</b><small>選択後に行動が確定します</small></div>${targets}`,"closeOnlineItemTarget","戻る")
 }
 const count=Math.max(0,Number(battle.onlineItemCharges)||0),disabled=count<=0;
 return renderItemPanel(`<div class="online-item-step"><b>1 / 2　使用アイテムを選択</b><small>このあと使用対象を選びます</small></div><button type="button" data-online-battle-item="emergency" ${disabled?"disabled":""}><span><b>${itemIcon("potions")} 共闘応急薬</b><small>味方単体のHP40%・MP25%を回復</small></span><strong>×${battleInteger(count)}</strong></button>`)
}

function renderCommands(battle,actor,current,enemies,target,inventory,skills){
 const title=battle.onlineReadOnly?"観戦中":actor?`${unitName(actor)}の行動`:current?.type==="enemy"?`${(()=>{const unit=(battle.enemies??[]).find(e=>e.id===current.id);return htmlText(chapterTwoPairDisplayName406(unit,unit?.name??"敵"))})()}が行動中`:"ラウンド処理中";
 const targetHelp=actor&&enemies.length>1?`<small class="target-help">攻撃対象：${target?htmlText(chapterTwoPairDisplayName406(target,target.name)):"なし"}（敵をタップして変更）</small>`:"";
 let controls;
 if(battle.onlineReadOnly)controls='<div class="enemy-thinking">両チームの戦況を同期しています…</div>';
 else if(battle.auto)controls=`<div class="auto-command-wait"><span>${pixelIcon("crossed-swords")}</span><div><b>完全自動戦闘 進行中</b><small>戦場をタップ、または上の自動ボタンで手動操作へ</small></div></div>`;
 else if(battle.onlineActionSubmitted)controls='<div class="auto-command-wait"><span>✓</span><div><b>行動入力済み</b><small>ほかのプレイヤーの入力を待っています</small></div></div>';
 else if(!actor)controls='<div class="enemy-thinking">敵の行動を処理しています…</div>';
 else if(battle.skillMenu)controls=renderSkills(battle,actor,skills);
 else if(battle.onlineMode&&(battle.itemMenu||battle.onlineItemTargetMenu))controls=renderOnlineItems(battle);
 else if(battle.itemMenu)controls=renderItems(inventory,battle);
 else{const blocked=Boolean(battle.onlineMode&&!battle.onlineAllowCapture)||Boolean(target&&(target.boss||target.floorBossCatalogId||target.uncapturable||target.endgameBossId||["abyss","tenGod"].includes(target.faction)));controls=`<div class="command-grid"><button data-command="attack"><i>${pixelIcon("crossed-swords")}</i><span>たたかう</span></button><button data-command="guard"><i>${pixelIcon("equipment")}</i><span>ガード</span></button><button data-command="skill"><i>${pixelIcon("skills")}</i><span>スキル</span></button><button data-command="item"><i>${pixelIcon("growth")}</i><span>${battle.onlineMode?"応急薬":"アイテム"}</span></button><button data-command="capture" ${blocked?'disabled aria-label="この敵は捕獲できません"':""}><i>${pixelIcon("capture")}</i><span>${blocked?"捕獲不可":"捕獲"}</span></button></div>`}
 const itemOpen=Boolean(actor&&!battle.auto&&!battle.onlineReadOnly&&!battle.onlineActionSubmitted&&!battle.skillMenu&&(battle.itemMenu||battle.onlineItemTargetMenu));
 const skillOpen=Boolean(actor&&!battle.auto&&!battle.onlineReadOnly&&!battle.onlineActionSubmitted&&battle.skillMenu);
 const countdown=battle.onlineCountdownMode?`<strong class="online-shared-countdown" data-online-countdown="${battle.onlineCountdownMode}">${battle.phase==="command"?"--.-":"処理中"}</strong>`:"";
 return `<div class="battle-command ${battle.auto?"is-auto":""} ${itemOpen?"has-item-menu":""} ${skillOpen?"has-skill-menu":""}"><div class="battle-command-head spread"><h2>${title}</h2>${countdown}<span class="muted">${pixelIcon("capture")} 捕獲結晶 ${inventory.captureCrystals??0}</span></div>${targetHelp}${controls}</div>`;
}

export function BattleScreen(battle,inventory,settings,floor=1){
 const party=battleParty(battle);if(party.length!==(Array.isArray(battle?.party)?battle.party.length:0))battle={...battle,party};
 const actor=battle.onlineActorId?party.find(monster=>monster.id===battle.onlineActorId&&monster.currentHp>0)??null:currentAlly(battle),current=currentTurnEntry(battle),livingEnemies=aliveEnemies(battle),enemies=(battle.enemies??[]).filter(Boolean),target=selectedEnemy(battle),skills=actor?(battle.onlineSkills??learnedSkills(actor)):[];
 const pairStatus405=battle.onlineMode?"":twinStatus385(party,{battle,compact:true})+twinStatus385(battle.enemies??[],{side:"enemy",battle,compact:true});
 const campaignHeroHeader629=Boolean(battle.specialBattle&&battle.specialBattleType==="campaignHero"&&!battle.onlineMode);
 const special=battle.specialBattle&&!campaignHeroHeader629?`<div class="special-battle-strip ${battle.specialBattleType}"><b>${battle.specialTitle??"特別戦"}</b><small>${battle.specialSubtitle??"敗北ペナルティなし"}</small></div>`:"";
 const floorBand=Math.max(1,Math.min(20,Math.floor((Math.max(1,Number(floor)||1)-1)/50)+1));
 const speed=battle.onlineMode==='raid'&&battle.worldRaid428&&WORLD_RAID_SPEEDS438.includes(Number(battle.speed))?Number(battle.speed):normalizeBattleSpeed(battle.onlineMode?battle.speed??settings.battleSpeed:settings.battleSpeed),scaled=ms=>`${Math.max(1,Math.round(ms/speed))}ms`;
 const timingStyle=`--battle-lunge:${scaled(220)};--battle-skill-lunge:${scaled(300)};--battle-hit:${scaled(260)};--battle-critical-hit:${scaled(300)};--battle-defeat:${scaled(500)};--battle-float:1500ms;--battle-banner-in:${scaled(280)};--battle-banner-out:${scaled(220)};--battle-flash:${scaled(380)};--battle-particle:${Math.max(560,Math.round(920/speed))}ms`;
 const theme=String(battle.battleTheme??"default").replace(/[^a-z0-9-]/gi,"");
 const biomeBadge=battle.biomePanelCollapsed?renderBiomeBadge(battle.biomeBattle,{collapsed:true}):renderBiomeBadge(battle.biomeBattle);
 const heroResonance=heroResonanceProfile(party),invincibleBadge=heroResonance.count>=2?`<div class="invincible-alliance-status resonance-${heroResonance.count}" role="status" aria-label="${heroResonance.name}・${heroResonance.count}神話共鳴が発動中"><span>${heroResonance.name}</span><small>${heroResonance.count}人共鳴・最大${heroResonance.totalActions}行動・被ダメージ${Math.round(heroResonance.damageReduction*100)}%軽減</small></div>`:"";
 const onlineExit=battle.onlineMode==="explore"?'<button type="button" data-online-return>帰還</button>':'<button type="button" disabled>逃走不可</button>';
 const onlineAuto=battle.onlineAutoAvailable?`<button type="button" data-online-battle-auto="${htmlText(battle.onlineMode)}" aria-pressed="${Boolean(battle.auto)}" aria-label="自動戦闘を${battle.auto?"無効":"有効"}にする" class="${battle.auto?"enabled":""}"><span>自動</span><b>${battle.auto?"有効":"無効"}</b></button>`:battle.onlineAutoUnsupported?'<button type="button" disabled class="online-sync-state" title="サーバー197更新後に利用できます"><span>自動</span><b>要更新</b></button>':'<button type="button" disabled class="enabled online-sync-state"><span>同期</span><b>有効</b></button>';
 const offlineExit=battle.specialBattle?`<button id="escapeBattle" type="button" ${battle.escapePending?"disabled":""}>${battle.escapePending?"撤退待ち":"撤退"}</button>`:`<button id="escapeBattle" type="button" ${battle.escapePending?"disabled":""}>${battle.escapePending?"逃走待ち":"逃げる"}</button>`;
 const headerControls629=`${battle.onlineMode?onlineAuto:`<button id="toggleBattleAuto" type="button" aria-pressed="${battle.auto}" aria-label="自動戦闘を${battle.auto?"無効":"有効"}にする" class="${battle.auto?"enabled":""}"><span>自動</span><b>${battle.auto?"有効":"無効"}</b></button>`}<button id="battleSpeed" ${battle.onlineMode?`data-online-speed-cycle="${battle.onlineMode}"`:""}>×${speed}</button>${battle.onlineMode?onlineExit:offlineExit}`;
 const header629=campaignHeroHeader629?CampaignHeroBattleHeader629(battle,{controls:headerControls629}):`<div class="battle-header"><div class="round-label"><small>ラウンド</small><b>${battle.turn}</b></div><div class="battle-header-title"><b>${battle.specialTitle??`${floor}階・遭遇戦`}</b><small>${battle.onlineMode?battle.auto?"サーバー同期・自動戦闘":"サーバー同期戦闘":battle.auto?"完全自動":"コマンド戦闘"}</small></div>${headerControls629}</div>`;
 return `<section class="battle-screen side-battle-v2${campaignHeroHeader629?" campaign-hero-battle629":""} ${battle.specialBattleType==='mother422'?'mother-battle422':''} ${battle.cityGuardianTicket681?.guardianId==="elvard"?"city-elvard-battle681":battle.cityGuardianTicket681?.guardianId==="gradios"?"city-gradios-battle691 city-guardian-battle692":Object.hasOwn(GUARDIAN_ART692,battle.cityGuardianTicket681?.guardianId)?"city-guardian-battle692":""} ${(Object.hasOwn(REGIONAL_PRESENTATION694,battle.cityGuardianTicket681?.guardianId)||battle.enemies?.some(e=>isRoyalTroopVisual695(battle,e)))?"city-regional-boss-battle693":""} ${pairStatus405?"has-pair-resonance405":""} ${['chapterTwo','royalSolo434'].includes(battle.specialBattleType)?'chapter-two-battle380':''} battle-history-hidden battle-theme-${theme} ${battle.auto?"auto-mode":"manual-mode"} ${battle.biomePanelCollapsed?"biome-panel-collapsed":"biome-panel-expanded"} ${battle.specialBattle?"special-battle":""} ${battle.onlineMode?"online-shared-battle":""}" ${battle.onlineMode?`data-online-battle-view="${battle.onlineMode}"`:""} data-speed="${speed}" style="${timingStyle}" data-floor-band="${floorBand}"><style>${BATTLE_ITEM_LAYOUT}${battle.cityGuardianTicket681?.guardianId==="elvard"?ELVARD_PRESENTATION683+GUARDIAN_PRESENTATION691:Object.hasOwn(GUARDIAN_ART692,battle.cityGuardianTicket681?.guardianId)?GUARDIAN_PRESENTATION691+REGIONAL_GUARDIAN_PRESENTATION692:""}${(Object.hasOwn(REGIONAL_PRESENTATION694,battle.cityGuardianTicket681?.guardianId)||battle.enemies?.some(e=>isRoyalTroopVisual695(battle,e)))?REGIONAL_BOSS_PRESENTATION693:""}</style>${special}
  ${header629}
  <div class="turn-order" tabindex="0" role="region" aria-label="行動順・左右にスワイプして全員を確認"><span class="turn-order-title">行動順</span>${renderTurnOrder(battle)}</div>
  ${pairStatus405?`<div class="battle-resonance405" tabindex="0" role="region" aria-label="ペア共鳴・左右にスワイプして確認">${pairStatus405}</div>`:""}
  <div class="battle-arena side-battle-arena multi-enemy">
   <div class="battle-stage-vignette" aria-hidden="true"></div>
   ${biomeBadge}
   ${invincibleBadge}${heroResonanceProfile(enemies).count>=2?`<div class="invincible-alliance-status" role="status"><span>敵・${heroResonanceProfile(enemies).name}</span><small>最大${heroResonanceProfile(enemies).totalActions}行動・被ダメージ${Math.round(heroResonanceProfile(enemies).damageReduction*100)}%軽減</small></div>`:""}
   <div class="battle-party side-party">${renderParty(battle,actor)}</div>
   <div class="battle-clash-line" aria-hidden="true"><span>対</span></div>
   <div class="enemy-party side-enemies">${renderEnemies(battle,enemies,target)}</div>
   <div id="battleFxLayer" class="battle-fx-layer"></div>
  </div>
  ${renderCommands(battle,actor,current,livingEnemies,target,inventory,skills)}
 </section>`;
}
