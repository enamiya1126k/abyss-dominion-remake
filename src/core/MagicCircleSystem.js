import {CHAPTER_TWO_CIRCLES394,isChapterTwoCircle394,chapterTwoCircleEffects394,RELIC_EFFECT_LABELS394,relicPercent394} from '../data/chapterTwoRelics394.js?v=3.1.74-build394';
import {MAGIC_CIRCLES398,isMagicCircle398,magicCircleEffects398} from '../data/magicCircles398.js?v=3.1.78-build398';
import {chapterThreeAssetGrant709} from '../chapterThree/ChapterThreeSaveCodec706.js';
import {chapterThreeUnlocked632,CHAPTER_THREE_SAVE_KEY706} from '../chapterThree/ChapterThreeGate632.js';
const freeze=value=>Object.freeze(value);
const filneaCircle685=freeze({id:'ch3_elvard_canopy685',name:'森護神・樹冠結界陣',glyph:'樹',tone:'gold',effect:'shield',baseUpgrade:320000000,summary:'開戦時、味方全体に樹冠の障壁を展開し、装着者の与ダメージを増加。',asset:'./assets/chapter-three/filnea685/circle.webp',frames:freeze(['./assets/chapter-three/filnea685/circle.webp'])});
const riveriaCircle687=freeze({id:'ch3_nerevas_tide687',name:'蒼海竜・逆潮の奔流陣',glyph:'潮',tone:'cyan',effect:'rage',baseUpgrade:360000000,summary:'装着者の与ダメージを増加。被弾を重ねるほど火力が上がり、追加連撃を得る。',asset:'./assets/chapter-three/riveria687/circle.webp',frames:freeze(['./assets/chapter-three/riveria687/circle.webp'])});
const granbelCircle688=freeze({id:'ch3_gradios_oath688',name:'鋼殻機兵・不壊の鋼誓陣',glyph:'鋼',tone:'gold',effect:'lastLife',baseUpgrade:400000000,summary:'装着者の与ダメージを増加。戦闘中1回、致死ダメージを受けても最大HPの一部で踏みとどまる。',asset:'./assets/chapter-three/granbel688/circle.webp',frames:freeze(['./assets/chapter-three/granbel688/circle.webp'])});
const mercadiaCircle689=freeze({id:'ch3_velx_covenant689',name:'契約魔・双印の盟約陣',glyph:'契',tone:'gold',effect:'revive',baseUpgrade:420000000,summary:'装着者の与ダメージを増加。戦闘中1回、自身の戦闘不能からHP・MPの一部を回復して復帰。',asset:'./assets/chapter-three/mercadia689/circle.webp',frames:freeze(['./assets/chapter-three/mercadia689/circle.webp'])});
const valdiaCircle690=freeze({id:'ch3_alzeon_remembrance690',name:'忘却の聖騎士・誓光の追憶陣',glyph:'誓',tone:'gold',effect:'lastLife',baseUpgrade:450000000,summary:'装着者の与ダメージを増加。戦闘中1回、致死ダメージから踏みとどまる。',asset:'./assets/chapter-three/valdia690/circle.webp',frames:freeze(['./assets/chapter-three/valdia690/circle.webp'])});
const gmCircles687=freeze([filneaCircle685,riveriaCircle687,granbelCircle688,mercadiaCircle689,valdiaCircle690]);
const isGmCircle687=id=>gmCircles687.some(c=>c.id===id);
const filneaRealm685=()=>{const b=globalThis.__practiceBoot450;return b?.preview634===true&&b.city649===true&&chapterThreeUnlocked632(b.state)?b:null;};
const filneaCircleAllowed685=s=>{const b=filneaRealm685();return Boolean(b&&s&&s!==b.state&&chapterThreeUnlocked632(s)&&s.player&&s.player!==b.state.player&&s.magicCircles!==b.state.magicCircles&&Array.isArray(s.monsters)&&s.monsters!==b.state.monsters&&Array.isArray(s.party)&&s.party!==b.state.party);};
// Known definitions can be resolved without authorizing acquisition. Preserve
// earned inventory across a reload or release rollback, only for Chapter III
// saves (or the isolated GM child). Generic loot keeps the old catalog.
const normalCircleState709=state=>!globalThis.__practiceBoot450&&state?.[CHAPTER_THREE_SAVE_KEY706]?.version===1;
const circleStateAllowed709=state=>filneaCircleAllowed685(state)||normalCircleState709(state);
const rewardSources709=new Map(gmCircles687.map((c,i)=>[c.id,['filnea685','riveria687','granbel688','mercadia689','valdia690'][i]]));
const validSource709=(id,source)=>source==='guardianSummon702'||rewardSources709.get(id)===source;
export function magicCircleCatalogForState685(state){return circleStateAllowed709(state)?[...MAGIC_CIRCLES,...gmCircles687]:MAGIC_CIRCLES;}

export const MAGIC_CIRCLE_STATE_VERSION=4;
export const RAID_EXCLUSIVE_MAGIC_CIRCLE_IDS=freeze(["reincarnation","raid_zero_sovereign","raid_vajra_beast"]);
const RAID_EXCLUSIVE_MAGIC_CIRCLE_SET=new Set(RAID_EXCLUSIVE_MAGIC_CIRCLE_IDS);
export function isRaidExclusiveMagicCircle(id){return RAID_EXCLUSIVE_MAGIC_CIRCLE_SET.has(String(id??""))}

function safeCircleLevel(level=1){return Math.max(1,Math.min(99,Math.floor(Number(level)||1)))}
function circleLevelProgress(level=1){return(safeCircleLevel(level)-1)/98}
function roundedRate(value){return Number(Math.max(0,Number(value)||0).toFixed(4))}
function percentText(value,digits=1){
 const amount=Math.max(0,Number(value)||0)*100;
 return`${amount.toFixed(digits).replace(/\.0$/,"")}%`;
}

const circle=(id,name,glyph,tone,baseUpgrade,summary,effect,asset,{staticArt=false}={})=>{
 const assetId=asset??id,primary=`./assets/magic-circles/${assetId}.png`;
 return freeze({
  id,name,glyph,tone,baseUpgrade,summary,effect,asset:primary,
  frames:freeze(id==="none"||staticArt?[primary]:[primary,`./assets/magic-circles/${assetId}-2.png`,`./assets/magic-circles/${assetId}-3.png`])
 });
};

export const MAGIC_CIRCLES=freeze([
 circle("none","魔法陣なし","◇","plain",0,"効果なし。足元には素環ガイドだけを表示します。","none","plain"),
 circle("slot_fate","運命の三桁環","777","violet",180_000_000,"行動開始時に000〜999。000は休止、999は即死判定。それ以外は抽選で威力が変わる。","slot"),
 circle("last_life","不屈の残光","1","gold",120_000_000,"戦闘中1回、致死ダメージをHP1で耐える。","lastLife"),
 circle("reincarnation","輪廻の魔法陣","∞","rose",360_000_000,"装着者の与ダメージが常時大幅上昇。戦闘不能時に一度だけ高いHP・MPで蘇生する。","revive"),
 circle("mana_reversal","魔力反転陣","MP","cyan",160_000_000,"与ダメージ上昇。MP回復時、回復量に応じてHPを失う。","manaReversal"),
 circle("deep_silence","深神封殺陣","×","black",900_000_000,"深淵・十神からの会心を無効化し、被ダメージも軽減する。","endgameNoCrit"),
 circle("aegis","半月障壁陣","50","blue",220_000_000,"戦闘開始時、最大HP50%分のシールドを得る。","shield"),
 circle("opening_rite","開戦共鳴陣","20","red",280_000_000,"戦闘開始時、味方全体の与ダメージ・会心率を少し上げる。","openingBuff"),
 circle("judgment20","二十刻終焉陣","XX","black",1_600_000_000,"20ターン生存すると、自分以外の敵味方を終焉へ導く。","turn20"),
 circle("blood_acceleration","血走加速陣","≫","red",420_000_000,"被弾するほど速度・連撃率・最終ダメージが増す。","rage"),
 circle("weak_critical","弱撃必殺陣","!","gold",240_000_000,"与ダメージが常時上昇。弱い攻撃ほどクリティカル率も高くなる。","weakCrit"),
 circle("sacrifice_lottery","等価滅殺陣","⇄","rose",720_000_000,"味方をランダムに1体失い、敵をランダムに1体即死させる。","sacrifice"),
 circle("inheritance","継承の葬環","†","violet",300_000_000,"この者が倒れると、生存する味方へ力を継承する。","inheritance"),
 circle("gold_power","黄金換力陣","G","gold",1_100_000_000,"所持GOLDに応じて攻撃上昇（強い逓減・Lv.1は最大+20%、Lv.99は最大+30%）。行動ごとの消費は最大10万G。","goldPower"),
 circle("random_arsenal","万象抽選陣","?","rainbow",1_800_000_000,"通常攻撃・おまかせスキルで抽選し、その技を強化。通常戦闘は所持仲間の習得技、オンライン共闘は共通の抽選候補から選ぶ。","randomSkill"),
 circle("sole_survivor","孤王覚醒陣","Ⅰ","black",620_000_000,"最後の生存者になると全能力と連撃率が大幅上昇。","soleSurvivor"),
 circle("death_drain","断末吸魔陣","MP","violet",380_000_000,"この者が倒れると、敵全体のMPを減らし、生存味方のMPを回復する（1戦1回）。","deathDrain"),
 circle("crimson_threshold","瀕死紅蓮陣","HP","red",460_000_000,"HPが少ないほど最終ダメージが上昇する。","lowHpPower"),
 circle("death_mirror","即死返鏡陣","鏡","cyan",760_000_000,"開戦時に自身へ障壁。最初に受ける即死を無効化し、使用者へ反射する。","deathMirror"),
 circle("raid_zero_sovereign","零界凍結陣","氷","blue",980_000_000,"強大な氷晶の障壁で味方全体を守り、装着者の与ダメージも常時大幅上昇。","shield","raid-zero-sovereign",{staticArt:true}),
 circle("raid_vajra_beast","天雷轟界陣","雷","gold",1_080_000_000,"装着直後から高火力。被弾でさらに与ダメージが上昇し、少ない被弾で追加連撃を得る。","rage","raid-vajra-beast",{staticArt:true}),
 ...CHAPTER_TWO_CIRCLES394,
 ...MAGIC_CIRCLES398
]);

// Tree node 22/31 are the final stretch; chapter-II trophies share that tier.
const LATE_TREE443=new Set(['sacrifice_lottery','sole_survivor','judgment20','weak_critical','crimson_threshold','death_mirror']);
export function magicCircleTier443(id){
 if(id==='none')return {rank:0,label:'装着なし'};
 if(isGmCircle687(id))return {rank:3,label:'第三章・守護者の術式'};
 if(isRaidExclusiveMagicCircle(id))return {rank:3,label:'最上位・レイド限定'};
 if(isChapterTwoCircle394(id)||isMagicCircle398(id))return {rank:2,label:'上位・第二章'};
 if(LATE_TREE443.has(id))return {rank:2,label:'上位・深淵ツリー終盤'};
 return {rank:1,label:'基礎〜中上位・深淵ツリー'};
}

const BY_ID=new Map(MAGIC_CIRCLES.map(entry=>[entry.id,entry]));
export function magicCircleById(id){return gmCircles687.find(c=>c.id===id)??BY_ID.get(id)??BY_ID.get("none")}

/**
 * Canonical player-side values for a magic circle at a given level.
 *
 * Keeping the progression contract here prevents the workshop, battle and
 * online profile from inventing different values.  Build443 orders player circles by acquisition tier.
 * Balance patches do not change the inventory migration version.
 */
export function magicCircleLevelEffect(entryOrId,level=1){
 const entry=typeof entryOrId==="string"?magicCircleById(entryOrId):entryOrId??magicCircleById("none"),safeLevel=entry.id==="none"?0:safeCircleLevel(level),progress=entry.id==="none"?0:circleLevelProgress(safeLevel);
 const base={id:entry.id,effect:entry.effect,level:safeLevel,progress:roundedRate(progress),balanceVersion443:443};
 if(entry.effect==="none")return freeze({...base,summary:"効果なし"});
 if(entry.id===filneaCircle685.id){
  const shieldRate=roundedRate(.80+.30*progress),baseDamageRate=roundedRate(.32+.18*progress);
  return freeze({...base,shieldRate,baseDamageRate,summary:`味方全体に最大HP${percentText(shieldRate)}の開戦障壁 ／ 装着者 与ダメージ +${percentText(baseDamageRate)}`});
 }
 if(entry.id===valdiaCircle690.id){
  const surviveHpRate=roundedRate(.25+.25*progress),baseDamageRate=roundedRate(.40+.18*progress);
  return freeze({...base,surviveHpRate,minimumHp:1,baseDamageRate,summary:'装着者 与ダメージ +'+percentText(baseDamageRate)+' ／ 致死時 HP'+percentText(surviveHpRate)+'で生存（戦闘中1回）'});
 }
 if(entry.id===mercadiaCircle689.id){
  const reviveHpRate=roundedRate(.35+.20*progress),reviveMpRate=roundedRate(.20+.15*progress),baseDamageRate=roundedRate(.34+.16*progress);
  return freeze({...base,reviveHpRate,reviveMpRate,baseDamageRate,summary:'装着者 与ダメージ +'+percentText(baseDamageRate)+' ／ 蘇生 HP'+percentText(reviveHpRate)+'・MP'+percentText(reviveMpRate)+'（1戦1回）'});
 }
 if(entry.id===granbelCircle688.id){
  const surviveHpRate=roundedRate(.30+.20*progress),baseDamageRate=roundedRate(.36+.16*progress);
  return freeze({...base,surviveHpRate,minimumHp:1,baseDamageRate,summary:`装着者 与ダメージ +${percentText(baseDamageRate)} ／ 致死ダメージ時、最大HP${percentText(surviveHpRate)}で生存（戦闘中1回）`});
 }
 if(entry.id===riveriaCircle687.id){
  const baseDamageRate=roundedRate(.28+.14*progress),damagePerHit=roundedRate(.07+.03*progress),maxDamageBonus=roundedRate(.42+.28*progress);
  return freeze({...base,baseDamageRate,damagePerHit,maxDamageBonus,firstChainHits:3,secondChainHits:7,summary:`装着者 与ダメージ +${percentText(baseDamageRate)} ／ 被弾ごと +${percentText(damagePerHit)}（上限+${percentText(maxDamageBonus)}） ／ 3・7回被弾で追加連撃1・2回`});
 }
 if(isMagicCircle398(entry.id))return freeze({...base,...magicCircleEffects398(entry.id,safeLevel)});
 if(isChapterTwoCircle394(entry.id)){const relicEffects394=chapterTwoCircleEffects394(entry.id,safeLevel);return freeze({...base,relicEffects394,summary:Object.entries(relicEffects394).map(([k,v])=>`${RELIC_EFFECT_LABELS394[k]} ${k==='guard'?'−':'+'}${relicPercent394(v)}`).join(' ／ ')});}
 if(entry.effect==="slot"){
  const damageMin=roundedRate(.65+.15*progress),damageMax=1.45+.25*progress;
  return freeze({...base,damageMin,damageMax:roundedRate(damageMax),instantKillRoll:999,summary:`通常抽選 ${damageMin.toFixed(2)}〜${damageMax.toFixed(2)}倍`});
 }
 if(entry.effect==="lastLife"){
  const surviveHpRate=.20*progress;
  return freeze({...base,surviveHpRate:roundedRate(surviveHpRate),minimumHp:1,summary:surviveHpRate?`致死耐久後 HP${percentText(surviveHpRate)}で生存`:`致死耐久後 HP1で生存`});
 }
 if(entry.effect==="revive"){
  const raidExclusive=isRaidExclusiveMagicCircle(entry.id),reviveHpRate=(raidExclusive?0.85:0.40)+(raidExclusive?0.15:0.30)*progress,reviveMpRate=(raidExclusive?0.75:0.25)+(raidExclusive?0.25:0.25)*progress;
  return freeze({...base,reviveHpRate:roundedRate(reviveHpRate),reviveMpRate:roundedRate(reviveMpRate),baseDamageRate:raidExclusive?roundedRate(.60+.25*progress):0,summary:`蘇生 HP${percentText(reviveHpRate)}・MP${percentText(reviveMpRate)}（1戦1回）${raidExclusive?` ／ 常時与ダメ +${percentText(.60+.25*progress)}`:""}`});
 }
 if(entry.effect==="manaReversal"){
  const damageMultiplier=1.15+.10*progress;
  return freeze({...base,damageMultiplier:roundedRate(damageMultiplier),summary:`与ダメージ ×${damageMultiplier.toFixed(3)}`});
 }
 if(entry.effect==="endgameNoCrit"){
  const damageReductionRate=.10+.10*progress;
  return freeze({...base,preventsCritical:true,damageReductionRate:roundedRate(damageReductionRate),summary:`深淵・十神の会心無効${damageReductionRate?`・被ダメージ${percentText(damageReductionRate)}軽減`:""}`});
 }
 if(entry.effect==="shield"){
  const raidExclusive=isRaidExclusiveMagicCircle(entry.id),shieldRate=(raidExclusive?1.50:0.50)+(raidExclusive?0.50:0.20)*progress;
  return freeze({...base,shieldRate:roundedRate(shieldRate),baseDamageRate:raidExclusive?roundedRate(.60+.25*progress):0,summary:`味方全体に開戦障壁 最大HP${percentText(shieldRate)}${raidExclusive?` ／ 装着者の常時与ダメ +${percentText(.60+.25*progress)}`:""}`});
 }
 if(entry.effect==="openingBuff"){
  const damageRate=.08+.04*progress,criticalRate=.08+.04*progress;
  return freeze({...base,damageRate:roundedRate(damageRate),criticalRate:roundedRate(criticalRate),summary:`味方全体 与ダメ・会心率 +${percentText(damageRate)}`});
 }
 if(entry.effect==="turn20"){
  const triggerTurn=Math.round(20-8*progress);
  return freeze({...base,triggerTurn,summary:`終焉発動 ${triggerTurn}ターン`});
 }
 if(entry.effect==="rage"){
  const raidExclusive=isRaidExclusiveMagicCircle(entry.id),damagePerHit=(raidExclusive?0.15:0.04)+(raidExclusive?0.05:0.02)*progress,maxDamageBonus=(raidExclusive?1.50:0.30)+(raidExclusive?0.50:0.20)*progress;
  return freeze({...base,damagePerHit:roundedRate(damagePerHit),maxDamageBonus:roundedRate(maxDamageBonus),baseDamageRate:raidExclusive?roundedRate(.75+.25*progress):0,firstChainHits:raidExclusive?1:4,secondChainHits:raidExclusive?3:9,summary:`${raidExclusive?`常時与ダメ +${percentText(.75+.25*progress)} ／ `:""}被弾ごと +${percentText(damagePerHit)}（被弾分の上限+${percentText(maxDamageBonus)}） ／ ${raidExclusive?"1・3":"4・9"}回被弾で追加連撃1・2回`});
 }
 if(entry.effect==="weakCrit"){
  const criticalCeiling=.48+.12*progress;
  return freeze({...base,criticalCeiling:roundedRate(criticalCeiling),minimumCriticalBonus:.05,damageRate:roundedRate(.30+.15*progress),summary:`与ダメ +${percentText(.30+.15*progress)}・弱攻撃の会心補正 最大+${percentText(criticalCeiling-.10)}`});
 }
 if(entry.effect==="sacrifice"){
  const survivorShieldRate=.45+.20*progress;
  return freeze({...base,survivorShieldRate:roundedRate(survivorShieldRate),summary:survivorShieldRate?`等価滅殺後、生存者へ最大HP${percentText(survivorShieldRate)}障壁`:`味方1体と敵1体へ即死判定`});
 }
 if(entry.effect==="inheritance"){
  const attackRate=.15+.10*progress,defenseRate=.15+.10*progress,speedRate=.10+.05*progress,turns=Math.round(3+2*progress);
  return freeze({...base,attackRate:roundedRate(attackRate),defenseRate:roundedRate(defenseRate),speedRate:roundedRate(speedRate),turns,summary:`継承 ATK・DEF+${percentText(attackRate)}／SPD+${percentText(speedRate)}・${turns}T`});
 }
 if(entry.effect==="goldPower"){
  const damageCap=.20+.10*progress;
  return freeze({...base,damageCap:roundedRate(damageCap),summary:`所持GOLD換力 最大+${percentText(damageCap)}`});
 }
 if(entry.effect==="randomSkill"){
  const randomSkillDamageRate=.15+.10*progress;
  return freeze({...base,randomSkillDamageRate:roundedRate(randomSkillDamageRate),summary:randomSkillDamageRate?`ランダム発動スキル 与ダメ+${percentText(randomSkillDamageRate)}`:`全スキルからランダム発動`});
 }
 if(entry.effect==="soleSurvivor"){
  const damageMultiplier=2+.4*progress,damageReductionRate=.40+.15*progress;
  return freeze({...base,damageMultiplier:roundedRate(damageMultiplier),damageReductionRate:roundedRate(damageReductionRate),summary:`最後の生存者 与ダメ×${damageMultiplier.toFixed(2)}・被ダメ${percentText(damageReductionRate)}軽減`});
 }
 if(entry.effect==="deathDrain"){
  const enemyMpDrainRate=.45+.20*progress;
  return freeze({...base,enemyMpDrainRate:roundedRate(enemyMpDrainRate),allyMpRecoveryRate:roundedRate(.15+.10*progress),summary:`戦闘不能時、敵MP −${percentText(enemyMpDrainRate)}・生存味方MP +${percentText(.15+.10*progress)}（1戦1回）`});
 }
 if(entry.effect==="lowHpPower"){
  const maximumDamageBonus=1.25+.35*progress;
  return freeze({...base,maximumDamageBonus:roundedRate(maximumDamageBonus),summary:`瀕死時の最大与ダメージ +${percentText(maximumDamageBonus)}`});
 }
 if(entry.effect==="deathMirror"){
  const reflectedHealRate=.15+.15*progress;
  return freeze({...base,reflectedHealRate:roundedRate(reflectedHealRate),openingShieldRate:roundedRate(.35+.25*progress),summary:`開戦時に自身へHP${percentText(.35+.25*progress)}障壁・最初の即死を反射${reflectedHealRate?`・反射後HP${percentText(reflectedHealRate)}回復`:""}`});
 }
 return freeze({...base,genericPowerRate:roundedRate(.25*progress),summary:`基礎効果 +${percentText(.25*progress)}`});
}

function safeInstanceId(value){return/^[a-zA-Z0-9:_-]{4,120}$/.test(String(value??""))?String(value):null}
function nextInstanceId(state,circleId){
 const source=globalThis.crypto?.randomUUID?.()??`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`;
 let id=`mc:${circleId}:${source}`,suffix=1,used=new Set((state.magicCircles?.instances??[]).map(item=>item.instanceId));
 while(used.has(id))id=`mc:${circleId}:${source}:${suffix++}`;
 return id;
}
function rebuildOwnedCompatibility(magicCircles){
 const owned={};
 for(const item of magicCircles.instances??[])owned[item.circleId]=Math.max(owned[item.circleId]??0,item.level);
 magicCircles.owned=owned;
}

function roundedUpgradePrice(baseUpgrade,level,{coefficient,exponent}){
 const safeBase=Math.max(0,Number(baseUpgrade)||0),safeLevel=safeCircleLevel(level),raw=safeBase*coefficient*Math.pow(safeLevel+1,exponent);
 return Math.min(Number.MAX_SAFE_INTEGER,Math.max(1000,Math.round(raw/1000)*1000));
}

export function legacyMagicCircleUpgradePrice(entryOrId,level=1){
 const entry=typeof entryOrId==="string"?magicCircleById(entryOrId):entryOrId;
 return roundedUpgradePrice(entry?.baseUpgrade,level,{coefficient:.004,exponent:1.65});
}

function upgradeInvestment(instances,priceForLevel){
 let total=0;
 for(const instance of instances??[]){
  const entry=magicCircleById(instance?.circleId),level=safeCircleLevel(instance?.level);
  if(entry.id==="none")continue;
  for(let paidLevel=1;paidLevel<level;paidLevel++)total=Math.min(Number.MAX_SAFE_INTEGER,total+priceForLevel(entry,paidLevel));
 }
 return total;
}

export function normalizeMagicCircleState(state){
 const source=state?.magicCircles&&typeof state.magicCircles==="object"&&!Array.isArray(state.magicCircles)?state.magicCircles:{};
 const sourceVersion=Math.max(0,Math.floor(Number(source.version)||0));
 const legacyOwned=source.owned&&typeof source.owned==="object"&&!Array.isArray(source.owned)?source.owned:{};
 const unlocked={};
 for(const entry of magicCircleCatalogForState685(state)){
  if(entry.id==="none")continue;
  if(isGmCircle687(entry.id)&&normalCircleState709(state)){if(Array.isArray(source.instances)&&source.instances.some(i=>i?.circleId===entry.id&&validSource709(entry.id,i.source)))unlocked[entry.id]=true;continue;}
  if(source.unlocked?.[entry.id]||Number(legacyOwned[entry.id])>0)unlocked[entry.id]=true;
 }
 const instances=[],usedIds=new Set();
 if(Array.isArray(source.instances))for(const raw of source.instances){
  const circleId=magicCircleById(raw?.circleId).id;
  if(circleId==="none"||(isGmCircle687(circleId)&&(!circleStateAllowed709(state)||(normalCircleState709(state)&&!validSource709(circleId,raw?.source)))))continue;
  let instanceId=safeInstanceId(raw?.instanceId)??`mc:${circleId}:migrated-${instances.length+1}`;
  while(usedIds.has(instanceId))instanceId=`${instanceId}-${instances.length+1}`;
  usedIds.add(instanceId);
  instances.push({instanceId,circleId,level:Math.max(1,Math.min(99,Math.floor(Number(raw?.level)||1))),source:String(raw?.source??"inventory").slice(0,32),createdAt:Math.max(0,Math.floor(Number(raw?.createdAt)||0)),locked:Boolean(raw?.locked),favorite:Boolean(raw?.favorite)});
 }
 // v2の「種類ごとに1個」を、決定的な現物IDを持つ1個へ移行する。
 if(!instances.length)for(const entry of magicCircleCatalogForState685(state)){
  if(entry.id==="none"||(isGmCircle687(entry.id)&&normalCircleState709(state)))continue;
  const level=Math.floor(Number(legacyOwned[entry.id])||0);if(level<=0)continue;
  const instanceId=`mc:${entry.id}:legacy`;usedIds.add(instanceId);
  instances.push({instanceId,circleId:entry.id,level:Math.min(99,level),source:"legacy",createdAt:0,locked:false,favorite:false});
 }
 let goldSpent=Math.max(0,Math.floor(Number(source.goldSpent)||0));
 const rebalanceApplied=Number(state?.magicCircleRebalance?.version)>=MAGIC_CIRCLE_STATE_VERSION;
 if(sourceVersion>0&&sourceVersion<MAGIC_CIRCLE_STATE_VERSION&&!rebalanceApplied){
  const legacyInvestment=upgradeInvestment(instances,legacyMagicCircleUpgradePrice),currentInvestment=upgradeInvestment(instances,magicCircleUpgradePrice),theoreticalRefund=Math.max(0,legacyInvestment-currentInvestment),refund=Math.min(goldSpent,theoreticalRefund);
  state.player??={};state.player.gold=Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,Math.floor(Number(state.player.gold)||0))+refund);goldSpent=Math.max(0,goldSpent-refund);
  state.magicCircleRebalance={version:MAGIC_CIRCLE_STATE_VERSION,refund,appliedAt:new Date().toISOString()};
 }
 state.magicCircles={...source,unlocked,instances,goldSpent,version:MAGIC_CIRCLE_STATE_VERSION};
 rebuildOwnedCompatibility(state.magicCircles);

 // 魔法陣は出撃パーティー専用。旧版で控えへ残った装着情報もここで
 // 自動修復し、一覧へ名前だけが残り続ける状態を防ぐ。
 const byId=new Map((state.monsters??[]).map(monster=>[monster.id,monster]));
 const partyIds=new Set((state.party??[]).filter(id=>byId.has(id)));
 for(const monster of state.monsters??[])if(!partyIds.has(monster.id)){monster.magicCircleId="none";monster.magicCircleInstanceId=null}
 const ordered=[...(state.party??[]).map(id=>byId.get(id)).filter(Boolean)],assigned=new Set(),byInstance=new Map(instances.map(item=>[item.instanceId,item]));
 for(const monster of ordered){
  let instance=byInstance.get(monster.magicCircleInstanceId);
  const legacyId=monster.magicCircleId;
  if(!instance&&legacyId&&legacyId!=="none"&&legacyId!=="plain")instance=instances.find(item=>item.circleId===legacyId&&!assigned.has(item.instanceId));
  if(!instance||assigned.has(instance.instanceId)){monster.magicCircleId="none";monster.magicCircleInstanceId=null;continue}
  assigned.add(instance.instanceId);monster.magicCircleId=instance.circleId;monster.magicCircleInstanceId=instance.instanceId;
 }
 return state.magicCircles;
}

export function isMagicCircleUnlocked(state,id){normalizeMagicCircleState(state);return id==="none"||Boolean(state.magicCircles.unlocked?.[id])}
export function magicCircleInstances(state,id=null){normalizeMagicCircleState(state);return state.magicCircles.instances.filter(item=>!id||item.circleId===id)}
export function magicCircleInstanceById(state,instanceId){normalizeMagicCircleState(state);return state.magicCircles.instances.find(item=>item.instanceId===instanceId)??null}
export function createMagicCircleInstance(state,circleId,{level=1,instanceId=null,source="reward",locked=false,favorite=false}={}){
 if(isGmCircle687(circleId)&&!filneaCircleAllowed685(state)&&!(normalCircleState709(state)&&chapterThreeAssetGrant709(state)&&validSource709(circleId,source)))return null;
 normalizeMagicCircleState(state);const entry=magicCircleById(circleId);if(entry.id==="none")return null;
 const safeId=safeInstanceId(instanceId);if(safeId&&state.magicCircles.instances.some(item=>item.instanceId===safeId))return null;
 const item={instanceId:safeId??nextInstanceId(state,entry.id),circleId:entry.id,level:Math.max(1,Math.min(99,Math.floor(Number(level)||1))),source:String(source).slice(0,32),createdAt:Date.now(),locked:Boolean(locked),favorite:Boolean(favorite)};
 state.magicCircles.instances.push(item);rebuildOwnedCompatibility(state.magicCircles);return item;
}
export function removeMagicCircleInstance(state,instanceId){
 normalizeMagicCircleState(state);const index=state.magicCircles.instances.findIndex(item=>item.instanceId===instanceId);if(index<0)return null;
 const[item]=state.magicCircles.instances.splice(index,1);for(const monster of state.monsters??[])if(monster.magicCircleInstanceId===instanceId){monster.magicCircleId="none";monster.magicCircleInstanceId=null}rebuildOwnedCompatibility(state.magicCircles);return item;
}

export function magicCircleOwner(state,idOrInstance,{excludeMonsterId=null}={}){
 if(!idOrInstance||idOrInstance==="none")return null;normalizeMagicCircleState(state);
 const instance=state.magicCircles.instances.find(item=>item.instanceId===idOrInstance),circleId=instance?.circleId??idOrInstance;
 const assigned=new Set((state.monsters??[]).filter(monster=>monster.id!==excludeMonsterId).map(monster=>monster.magicCircleInstanceId).filter(Boolean));
 if(instance)return(state.monsters??[]).find(monster=>monster.id!==excludeMonsterId&&monster.magicCircleInstanceId===instance.instanceId)??null;
 const free=state.magicCircles.instances.some(item=>item.circleId===circleId&&!assigned.has(item.instanceId));if(free)return null;
 return(state.monsters??[]).find(monster=>monster.id!==excludeMonsterId&&monster.magicCircleId===circleId)??null;
}

export function unlockMagicCircleFromTree(state,id){
 normalizeMagicCircleState(state);const entry=magicCircleById(id);if(isGmCircle687(id))return {ok:false,message:"第3章で入手する術式です。"};if(entry.id==="none")return{ok:false,message:"無装備は解禁不要です。"};
 const already=Boolean(state.magicCircles.unlocked[entry.id]);state.magicCircles.unlocked[entry.id]=true;
 let instance=state.magicCircles.instances.find(item=>item.circleId===entry.id)??null;if(!already&&!instance)instance=createMagicCircleInstance(state,entry.id,{level:1,source:"skillTree"});
 return{ok:true,circle:entry,level:instance?.level??0,instance,already};
}

export function equippedMagicCircle(monster,state){
 normalizeMagicCircleState(state);const instance=state.magicCircles.instances.find(item=>item.instanceId===monster?.magicCircleInstanceId),resolved=magicCircleById(instance?.circleId??monster?.magicCircleId),entry=isGmCircle687(resolved.id)&&!instance?magicCircleById("none"):resolved,level=entry.id==="none"?0:instance?.level??magicCircleLevel(state,entry.id);
 const p=state.campaign100?.reincarnation319,cap=p?.cycle>0?Math.max(1,Math.floor((Number(p.cycleMaxFloor)||1)*.99)):99,effectiveLevel=Math.min(level,cap);
 return{...entry,level:effectiveLevel,originalLevel:level,levelEffect:magicCircleLevelEffect(entry,effectiveLevel||1),instanceId:instance?.instanceId??null};
}

export function magicCircleLevel(state,idOrInstance){
 if(idOrInstance==="none")return 0;normalizeMagicCircleState(state);const exact=state.magicCircles.instances.find(item=>item.instanceId===idOrInstance);if(exact)return exact.level;
 return Math.max(0,...state.magicCircles.instances.filter(item=>item.circleId===idOrInstance).map(item=>item.level));
}

export function magicCirclePrice(state,id){
 const entry=magicCircleById(id),level=magicCircleLevel(state,id);
 if(entry.id==="none"||!level)return 0;
 return magicCircleUpgradePrice(entry,level);
}
export function magicCircleUpgradePrice(entryOrId,level=1){const entry=typeof entryOrId==="string"?magicCircleById(entryOrId):entryOrId;return roundedUpgradePrice(entry?.baseUpgrade,level,{coefficient:.0002,exponent:1.30})}

export function magicCircleLevelCapForFloor(floor=1){
 void floor;
 return 99;
}

export function magicCircleProgressionStatus(state,level=1){
 const floor=Math.max(1,Math.floor(Number(state?.player?.maxFloor)||1)),cap=99,current=Math.max(1,Math.floor(Number(level)||1));
 return Object.freeze({floor,cap,current,atCap:current>=cap,nextFloor:null});
}

export function magicCircleNextEffect(entryOrId,level=0){
 const entry=typeof entryOrId==="string"?magicCircleById(entryOrId):entryOrId;
 if(entry.id==="none")return"強化なし";
 const current=safeCircleLevel(level),next=Math.min(99,current+1);
 if(current>=99)return"最大Lv.99・強化完了";
 return`Lv.${next}：${magicCircleLevelEffect(entry,next).summary}`;
}

// GOLDを際限なく貯めても火力が発散しないよう、対数逓減とLv別の
// 明確な上限を両方設ける。所持資産の楽しさは残しつつ、Lv.1で最大
// +20%、Lv.99でも最大+30%までに限定する。
export function goldPowerDamageMultiplier(gold=0,level=1){
 const safeGold=Math.max(0,Number(gold)||0),safeLevel=Math.max(1,Math.min(99,Math.floor(Number(level)||1)));
 const cap=magicCircleLevelEffect("gold_power",safeLevel).damageCap;
 const progress=Math.min(1,Math.log10(1+safeGold/100_000)/4);
 return Number((1+cap*Math.max(0,progress)).toFixed(6));
}
export function goldPowerActionCost(gold=0){return Math.min(100_000,Math.max(1_000,Math.floor(Math.max(0,Number(gold)||0)*.00001)))}

export function buyOrUpgradeMagicCircle(state,id){
 normalizeMagicCircleState(state);
 // normalizeMagicCircleState は互換配列を再構築するため、この関数内では
 // 以後 normalize を呼ぶ公開ヘルパーを使わず、同じ現物IDを最後に再取得する。
 const exact=state.magicCircles.instances.find(item=>item.instanceId===id)??null,entry=magicCircleById(exact?.circleId??id),candidate=exact??state.magicCircles.instances.filter(item=>item.circleId===entry.id).sort((a,b)=>b.level-a.level)[0],instanceId=candidate?.instanceId??null,level=candidate?.level??0;
 if(entry.id==="none")return{ok:false,message:"魔法陣なしは強化できません。"};
 if(!state.magicCircles.unlocked?.[entry.id])return{ok:false,message:isGmCircle687(entry.id)?"第3章の依頼報酬または五護神召喚で入手してください。":isMagicCircle398(entry.id)?"第二章を解放後、魔法陣画面で術式を受け取ってください。":isChapterTwoCircle394(entry.id)?"第二章の対応地域で精鋭3部隊を制圧すると入手・解禁できます。":isRaidExclusiveMagicCircle(entry.id)?"この術式はレイドボス交換所で未入手です。":"この術式の知識は深淵ツリーで未解禁です。"};
 if(!level)return{ok:false,message:"現物を所持していません。再構築または交換で入手してください。"};
 if(level>=99)return{ok:false,message:"最大Lv.99です。"};
 const price=magicCircleUpgradePrice(entry,level),gold=Math.max(0,Number(state.player?.gold)||0);
 if(gold<price)return{ok:false,message:`GOLDが${price.toLocaleString()}G必要です`};
 const instance=state.magicCircles.instances.find(item=>item.instanceId===instanceId);
 if(!instance||instance.level!==level)return{ok:false,message:"強化対象が更新されました。もう一度お試しください。"};
 // Lv更新とGOLD消費を同じ確定点で行う。対象が消えた場合は1Gも引かない。
 instance.level=level+1;rebuildOwnedCompatibility(state.magicCircles);
 state.player.gold=Math.floor(gold-price);
 state.magicCircles.goldSpent+=price;
 return{ok:true,circle:entry,instance,level:level+1,price};
}

export function equipMagicCircle(state,monster,idOrInstance){
 normalizeMagicCircleState(state);
 if(!monster)return{ok:false,message:"対象が見つかりません"};
 const exact=magicCircleInstanceById(state,idOrInstance),entry=magicCircleById(exact?.circleId??idOrInstance);
 if(entry.id==="none"){monster.magicCircleId="none";monster.magicCircleInstanceId=null;return{ok:true,circle:entry,instance:null}}
 if(!isMagicCircleUnlocked(state,entry.id))return{ok:false,message:isGmCircle687(entry.id)?"第3章の依頼報酬または五護神召喚で入手してください。":isMagicCircle398(entry.id)?"第二章を解放後、魔法陣画面で術式を受け取ってください。":isChapterTwoCircle394(entry.id)?"第二章の対応地域で精鋭3部隊を制圧すると装着できます":isRaidExclusiveMagicCircle(entry.id)?"レイドボス交換所で入手すると装着できます":"現物は所持していますが、深淵ツリーで術式の知識が未解禁です"};
 const occupied=new Set((state.monsters??[]).filter(item=>item.id!==monster.id).map(item=>item.magicCircleInstanceId).filter(Boolean)),instance=exact??(monster.magicCircleId===entry.id?magicCircleInstanceById(state,monster.magicCircleInstanceId):null)??state.magicCircles.instances.find(item=>item.circleId===entry.id&&!occupied.has(item.instanceId));
 if(!instance)return{ok:false,message:"使用できる現物がありません。装着中の仲間から外すか、同じ種類をもう1個入手してください。"};
 const owner=magicCircleOwner(state,instance.instanceId,{excludeMonsterId:monster.id});
 if(owner)return{ok:false,owner,message:`${String(owner.nickname??"他の仲間").trim()||"他の仲間"}が装着中です。先に外してください。`};
 monster.magicCircleId=entry.id;monster.magicCircleInstanceId=instance.instanceId;
 return{ok:true,circle:entry,instance};
}

function circleMarkup(entry,{className=""}={}){
 const high=entry.level>=20?"magic-circle-high":"",slot=entry.effect==="slot"?"magic-circle-slot":"";
 const sources=entry.frames?.length?entry.frames:[entry.asset];
 const frames=sources.map((source,index)=>`<img class="magic-circle-frame magic-circle-frame-${index+1}" src="${source}" alt="" draggable="false">`).join("");
 return`<span class="magic-circle magic-circle-${entry.tone} ${high} ${slot} ${sources.length===1?"magic-circle-static413":""} ${className}" data-circle-id="${entry.id}" data-circle-level="${entry.level}" aria-hidden="true">${frames}<i class="magic-circle-ring-a"></i><i class="magic-circle-ring-b"></i><b>${entry.glyph}</b></span>`;
}

export function magicCircleMarkup(monster,state,{className=""}={}){return circleMarkup(equippedMagicCircle(monster,state),{className})}

const ENEMY_CIRCLE_RANK_BONUS=Object.freeze({n:0,r:0,sr:1,ssr:2,ur:3,lr:4,"神話":5,"深淵":8,"十神":10,abyss:8,tengod:10});
function normalizedEnemyRank(rank){return String(rank??"N").trim().toLowerCase()}
// This low-level API takes legacy depth (campaign floor × 10).
export function enemyMagicCircleRateForFloor(floor,rank="N"){
 const f=Math.max(1,Math.floor(Number(floor)||1)),bonus=Math.min(.12,(ENEMY_CIRCLE_RANK_BONUS[normalizedEnemyRank(rank)]??0)*.012);
 if(f>=400)return 1;
 if(f<100)return Math.min(.25,.03+bonus);
 return Math.min(1,.15+(f-100)/300*.85+bonus);
}
export function enemyMagicCircleLevelForFloor(floor,{rank="N",random=Math.random}={}){
 const rankId=normalizedEnemyRank(rank);
 const f=Math.max(1,Math.floor(Number(floor)||1));
 const roll=Math.max(0,Math.min(.999999,Number(random())||0));
 const points=[[20,1,1],[50,1,2],[100,1,4],[200,3,8],[500,7,16],[1000,14,28],[2000,25,45],[5000,45,70],[10000,70,95]];
 let lower=points[0],upper=points[points.length-1];
 for(let index=1;index<points.length;index++)if(f<=points[index][0]){lower=points[index-1];upper=points[index];break}
 const t=Math.max(0,Math.min(1,(f-lower[0])/Math.max(1,upper[0]-lower[0]))),minimum=lower[1]+(upper[1]-lower[1])*t,maximum=lower[2]+(upper[2]-lower[2])*t,rankBonus=(ENEMY_CIRCLE_RANK_BONUS[rankId]??0)*(.25+t*.35);
 return Math.max(1,Math.min(99,Math.round(minimum+(maximum-minimum)*roll+rankBonus)));
}
export function rollEnemyMagicCircle(floor,{rank="N",random=Math.random,force=false,excludeIds=[]}={}){
 const chance=force?1:enemyMagicCircleRateForFloor(floor,rank);
 if(Math.max(0,Math.min(.999999,Number(random())||0))>=chance)return null;
 const excluded=new Set(Array.isArray(excludeIds)?excludeIds:excludeIds instanceof Set?[...excludeIds]:[]),choices=MAGIC_CIRCLES.filter(entry=>entry.id!=="none"&&!isRaidExclusiveMagicCircle(entry.id)&&!isChapterTwoCircle394(entry.id)&&!isMagicCircle398(entry.id)&&!excluded.has(entry.id)),roll=Math.max(0,Math.min(.999999,Number(random())||0)),entry=choices[Math.floor(roll*choices.length)]??choices[0];
 if(!entry)return null;
 const level=enemyMagicCircleLevelForFloor(floor,{rank,random});
 return{...entry,level,enemyOnly:true,chance};
}
export function enemyMagicCircleMarkup(profile,{className="enemy-battle-magic-circle"}={}){
 return profile?circleMarkup(profile,{className}):"";
}

export function slotDamageMultiplier(value,level=1){
 const roll=Math.max(0,Math.min(999,Math.floor(Number(value)||0)));if(roll===0)return 0;
 const e=magicCircleLevelEffect("slot_fate",level);
 return Number((e.damageMin+(roll/999)*(e.damageMax-e.damageMin)).toFixed(3));
}

export function autoEquipMagicCircle(state,monster){
 normalizeMagicCircleState(state);
 if(!monster||!(state.party??[]).includes(monster.id))return{ok:false};
 const occupied=new Set((state.monsters??[]).filter(m=>m.id!==monster.id).map(m=>m.magicCircleInstanceId).filter(Boolean));
 const choices=state.magicCircles.instances.filter(i=>state.magicCircles.unlocked[i.circleId]&&!occupied.has(i.instanceId));
 choices.sort((a,b)=>b.level-a.level||magicCircleTier443(b.circleId).rank-magicCircleTier443(a.circleId).rank||Number(b.instanceId===monster.magicCircleInstanceId)-Number(a.instanceId===monster.magicCircleInstanceId));
 return choices.length?equipMagicCircle(state,monster,choices[0].instanceId):{ok:false};
}
