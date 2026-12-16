import {normalChapterThreeDraft706,trial706,object706,ids706,require706,battleBasis706} from './ChapterThreeSaveCodec706.js';
// GM-only optional encounters. The two ledgers are independent of Elvard and
// the original save. Defeating Nerevas does not require the forest trial.
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
import {cityGuardianRecord681} from './CityGuardian681.js';
const freeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
export const REGIONAL_FRAMES686=Object.freeze(['idle1','idle2','idle3','walk1','walk2','attack','damage','down']);
export const REGIONAL_IDLE686=Object.freeze(['idle1','idle2','idle3','idle2']);
// All four regional guardians use the original eight right-facing WebP poses.
// Regional bosses have their own presentation catalog; ordinary enemies remain unchanged.
export const GUARDIAN_ART692=freeze({
 nerevas:{folder:'riveria687',color:'#6be8ff',skills:{fang:'physical',tide:'magic',ice:'magic',storm:'magic'}},
 gradios:{folder:'granbel688',color:'#80f7ef',skills:{crush:'physical',riposte:'physical',thunder:'magic',bind:'magic',overdrive:'physical'}},
 velx:{folder:'mercadia689',color:'#c28bff',skills:{claw:'physical',seize:'magic',chain:'magic',judgment:'magic'}},
 alzeon:{folder:'valdia690',color:'#ffe4a0',skills:{slash:'physical',dispel:'magic',wave:'physical',final:'physical'}}
});
// Chapter III regional bosses have independent presentation metadata.
export const REGIONAL_BOSS_VISUAL693=freeze({
 valgrow:{pixel:true,color:'#b6c969',skills:{claw:'physical',thorns:'physical',mist:'magic',rampage:'physical'}},
 thalass:{pixel:true,color:'#68cde0',skills:{claw:'physical',jet:'magic',anchor:'physical',fury:'magic'}},
 ferrogon:{pixel:true,color:'#ff9d46',skills:{claw:'physical',ram:'physical',spark:'magic',eruption:'magic'}},
 mercadia_mimic:{pixel:true,color:'#c99cf2',skills:{bite:'physical',coin:'physical',sigil:'magic',ruin:'magic'}},
 valdia_wraith:{pixel:true,color:'#90ded5',skills:{claw:'physical',curse:'magic',light:'magic',ruin:'magic'}}
});
// Royal presentation is independent from the five regional bosses and their circles.
export const ROYAL_BOSS_VISUAL694=freeze({royal_marshal:{pixel:true,color:'#d96b54',skills:{slash:'physical',volley:'physical',dispel:'magic',final:'physical'}},royal_king:{pixel:true,color:'#e5c47c',skills:{slash:'physical',usurp:'magic',judgment:'magic',last:'magic'}}});
// Royal wave presentation only: no regional boss rules or stats for troop roles.
export const ROYAL_TROOP_VISUAL695=freeze({
 royal_blade:{pixel:true,color:'#e7ca80',skills:{blade:'physical','blade-cross':'physical'}},
 royal_shield:{pixel:true,color:'#d6a45c',skills:{shield:'physical','shield-wall':'magic'}},
 royal_mage:{pixel:true,color:'#ed7660',skills:{mage:'magic','mage-storm':'magic'}},
 royal_medic:{pixel:true,color:'#e2e3ff',skills:{medic:'magic','medic-heal':'magic'}},
 royal_hunter:{pixel:true,color:'#6bdca6',ranged:true,skills:{hunter:'physical','hunter-bind':'physical'}}
});
export const REGIONAL_PRESENTATION694=freeze({...REGIONAL_BOSS_VISUAL693,...ROYAL_BOSS_VISUAL694,...ROYAL_TROOP_VISUAL695});
export function isRoyalTroopVisual695(b,e){const t=b?.royalCampaignTicket691;return Boolean(e&&Object.hasOwn(ROYAL_TROOP_VISUAL695,e.cityGuardian681)&&b?.specialBattleType==='practice450'&&t?.guardianId==='royal_wave'&&Number.isInteger(t.stage)&&t.stage>=1&&t.stage<=5&&b.enemies?.includes(e));}
export function royalTroopSkillVisual695(id,action){const d=Object.hasOwn(ROYAL_TROOP_VISUAL695,id)?ROYAL_TROOP_VISUAL695[id]:null;if(!d)return null;const key=String(action??'').split(':').at(-1).replace(/^royal691-/,''),kind=Object.hasOwn(d.skills,key)?key:Object.keys(d.skills)[0];return {kind,magic:d.skills[kind]==='magic',ranged:d.ranged===true};}
export function royalBossSkillVisual694(id,action){const d=Object.hasOwn(ROYAL_BOSS_VISUAL694,id)?ROYAL_BOSS_VISUAL694[id]:null;if(!d)return null;const key=String(action??'').split(':').at(-1).replace(id+'686-',''),kind=Object.hasOwn(d.skills,key)?key:Object.keys(d.skills)[0];return {kind,magic:d.skills[kind]==='magic'};}
export function regionalBossSkillVisual693(id,action){const d=Object.hasOwn(REGIONAL_BOSS_VISUAL693,id)?REGIONAL_BOSS_VISUAL693[id]:null;if(!d)return null;const key=String(action??'').split(':').at(-1).replace(id+'686-',''),kind=Object.hasOwn(d.skills,key)?key:Object.keys(d.skills)[0];return {kind,magic:d.skills[kind]==='magic'};}
export function guardianSkillVisual692(id,action){const d=Object.hasOwn(GUARDIAN_ART692,id)?GUARDIAN_ART692[id]:null;if(!d)return null;const key=String(action??'').split(':').at(-1).replace(id+'686-',''),kind=Object.hasOwn(d.skills,key)?key:Object.keys(d.skills)[0];return {kind,magic:d.skills[kind]==='magic'};}
export function regionalFrameUrl686(id,frame='idle1'){const folder=['nerevas','valgrow'].includes(id)?'guardians686':id==='thalass'?'riveria687':['gradios','ferrogon'].includes(id)?'granbel688':['velx','mercadia_mimic'].includes(id)?'mercadia689':['alzeon','valdia_wraith','royal_marshal'].includes(id)?'valdia690':['royal_king','royal_blade','royal_shield','royal_mage','royal_medic','royal_hunter'].includes(id)?'finale691':null;return folder?'assets/chapter-three/'+folder+'/'+id+'-'+(REGIONAL_FRAMES686.includes(frame)?frame:'idle1')+(Object.hasOwn(GUARDIAN_ART692,id)?'.webp?v=3.1.362-build691-pixel512':(ROYAL_TROOP_VISUAL695[id]?.pixel||ROYAL_BOSS_VISUAL694[id]?.pixel)?'.webp?v=3.1.364-royal695-dark':REGIONAL_BOSS_VISUAL693[id]?.pixel?(id==='valdia_wraith'?'.webp?v=3.1.362-region693-r2':'.webp?v=3.1.362-region693'):'.svg'):null;}
const skill=(id,name,fields)=>({id,name,type:'attack',power:1,mp:8,cooldown:0,damageClass:'physical',target:'敵単体',...fields});
export const REGIONAL_TRIALS686=freeze({
 nerevas:{
  id:'nerevas',name:'蒼海竜ネレヴァス',title:'東門・蒼海竜の試練',contact:'gate:harbor_road',route:'harbor_road',element:'water',role:'mage',race:'dragon',rarity:'神話',asset:regionalFrameUrl686('nerevas'),theme:'蒼海の守護者 ／ 水・氷',
  quote:'海は奪う者にも、守る者にも同じ波を返す。お前たちがこの街を守る力を持つか、潮に問おう。',
  passive:{name:'蒼潮の水膜',description:'満潮（1・4・7…ターン）中は被ダメージ55%軽減・攻撃30%増加。中潮は軽減30%、干潮は軽減10%。雷の直撃3回（同じ仲間は1ターン1回）で水膜崩壊、2ターン被ダメージ40%増加・満潮補正停止。HP35%以下で攻撃25%増加。'},
  skills:[
   skill('nerevas686-fang','蒼潮の牙',{element:'water',power:1.65,mp:7,description:'水属性物理1.65倍。'}),
   skill('nerevas686-tide','深海の逆巻き',{element:'water',damageClass:'magic',power:1.25,mp:18,cooldown:1,allEnemies:true,slow:.28,description:'水属性全体魔法1.25倍、SPD28%低下・3ターン。'}),
   skill('nerevas686-ice','氷鱗の鎖',{element:'ice',damageClass:'magic',power:1.55,mp:12,cooldown:1,status:{id:'freeze',name:'凍結',chance:.45,turns:2,power:0},description:'氷属性単体魔法1.55倍、凍結45%。'}),
   skill('nerevas686-storm','海神の奔流',{element:'water',damageClass:'magic',power:1.5,mp:25,cooldown:2,allEnemies:true,slow:.35,description:'満潮またはHP35%以下に解禁。水属性全体魔法1.5倍・SPD35%低下。'})
  ],
  hints:['雷で水膜を崩すか、干潮で攻める。','満潮の全体攻撃はガード・障壁・速度対策で耐える。','HP35%以下は奔流が増え、回復を怠ると押し切られる。'],
  scale:{hp:6.6,atk:1.9,matk:2.1,def:1.15,mdef:1.45,spd:1.18},pierce:.35,weak:['shock'],resistant:['freeze','sleep','charm','confusion','fear']
 },
 valgrow:{
  id:'valgrow',name:'古森の暴獣ヴァルグロウ',title:'フィルネア・古森の暴獣',contact:'filnea:boss-valgrow',element:'earth',role:'tank',race:'beast',rarity:'深淵',asset:regionalFrameUrl686('valgrow'),theme:'森林地域ボス ／ 土・毒',
  quote:'……樹の奥から唸り声が響く。古森の力を暴走させる巨獣が、旅人の道を塞いでいる。',
  passive:{name:'棘殻の反動',description:'通常は被ダメージ35%軽減。同じ味方の連続した直撃は2撃目以降さらに35%軽減（1ターン内）。風・炎属性の直撃は30%増加。異なる仲間3体の直撃で殻を崩し、2ターン被ダメージ35%増加。HP40%以下で攻撃30%増加。'},
  skills:[
   skill('valgrow686-claw','裂樹の爪',{element:'earth',power:1.5,mp:6,description:'土属性単体物理1.5倍。'}),
   skill('valgrow686-thorns','棘牙の嵐',{element:'earth',power:1.12,mp:16,cooldown:1,allEnemies:true,description:'土属性全体物理1.12倍。'}),
   skill('valgrow686-mist','腐樹の瘴霧',{element:'poison',damageClass:'magic',power:.85,mp:15,cooldown:2,allEnemies:true,status:{id:'poison',name:'毒',chance:.75,turns:3,power:.035},description:'毒属性全体魔法0.85倍、毒75%。'}),
   skill('valgrow686-rampage','古森の暴走',{element:'earth',power:1.15,hits:2,mp:20,cooldown:1,description:'HP40%以下に解禁。土属性単体物理1.15倍×2。'})
  ],
  hints:['同じ仲間の連撃だけに頼らず複数の仲間で攻撃する。','炎・風の攻撃が有効。','地域攻略は任意。勝利すると専用アクセサリーを一度獲得できる。'],
  scale:{hp:4.2,atk:1.65,matk:1.35,def:1.1,mdef:1.0,spd:.83},pierce:.25,weak:['burn'],resistant:['poison','sleep','charm','confusion','fear']
 },
 thalass:{
  id:'thalass',name:'深海甲獣タラッサ',title:'リヴェリア・深海甲獣',contact:'riveria:boss-thalass',element:'water',role:'tank',race:'beast',rarity:'深淵',asset:regionalFrameUrl686('thalass'),theme:'港湾地域ボス ／ 水・土',
  quote:'海底の鎖を引きずる巨甲獣が、桟橋の先で待ち構えている。',
  passive:{name:'反転潮殻',description:'奇数ターンは物理を65%軽減・魔法を15%軽減。偶数ターンは魔法を65%軽減・物理を15%軽減。その他の攻撃は35%軽減。有利な攻撃種別で異なる味方2体が直撃すると、2ターン殻崩壊・被ダメージ40%増加。雷の直撃は25%増加。HP40%以下で攻撃30%増加。'},
  skills:[
   skill('thalass686-claw','碧殻の鋏',{element:'water',power:1.55,mp:7,description:'水属性単体物理1.55倍。'}),
   skill('thalass686-jet','深海水圧砲',{element:'water',damageClass:'magic',power:1.25,mp:18,cooldown:1,allEnemies:true,slow:.20,description:'水属性全体魔法1.25倍・SPD20%低下。'}),
   skill('thalass686-anchor','錨砕き',{element:'earth',power:1.8,mp:12,cooldown:1,description:'土属性単体物理1.8倍。'}),
   skill('thalass686-fury','反転潮流',{element:'water',damageClass:'magic',power:1.1,hits:2,mp:24,cooldown:2,description:'HP40%以下で解禁。水属性単体魔法1.1倍×2。'})
  ],
  hints:['奇数ターンは魔法、偶数ターンは物理で攻める。','有利な攻撃種別を異なる2体で当て、殻を崩して集中攻撃する。','雷属性が有効。討伐は任意で、初勝利時に専用アクセサリーを獲得できる。'],
  scale:{hp:4.8,atk:1.7,matk:1.65,def:1.25,mdef:1.25,spd:.92},pierce:.25,weak:['shock'],resistant:['freeze','sleep','charm','confusion','fear']
 },
 gradios:{
  id:'gradios',name:'鋼殻機兵グラディオス',title:'南門・鋼殻機兵の試練',contact:'gate:mine_road',route:'mine_road',element:'earth',role:'tank',race:'machine',rarity:'神話',asset:regionalFrameUrl686('gradios'),theme:'鋼殻の守護者 ／ 土・雷',
  quote:'その力が街を護るためのものか、鋼の試練で証明せよ。私の装甲を砕けるなら、南の道を託そう。',
  passive:{name:'三重鋼殻と反撃蓄積',description:'鋼殻3/2/1層で被ダメージ70/50/30%軽減。炎・雷の直撃で1体につき各ターン1層破壊。炎は1.2倍。雷は土への属性不利0.8倍に鋼殻特効1.5倍が乗り、合計1.2倍。全層崩壊で2ターン被ダメージ45%増加。装甲中、異なる仲間または別ターンの物理直撃2回で反撃を蓄積、次の使用可能な行動で鋼殻反撃。崩壊すると反撃蓄積は解除。崩壊中は鋼王の震撃も封じる。HP40%以下で攻撃30%増加、装甲上限2層。'},
  skills:[
   skill('gradios686-crush','震鉄の鉄拳',{element:'earth',power:1.65,mp:8,description:'土属性単体物理1.65倍。'}),
   skill('gradios686-riposte','鋼殻反撃',{element:'earth',power:2.35,mp:16,cooldown:1,description:'反撃蓄積2で使用する土属性単体物理2.35倍。'}),
   skill('gradios686-thunder','磁雷震',{element:'lightning',damageClass:'magic',power:1.30,mp:20,cooldown:1,allEnemies:true,status:{id:'paralysis',name:'麻痺',chance:.30,turns:1,power:0},description:'雷属性全体魔法1.30倍・麻痺30%。'}),
   skill('gradios686-bind','鋼鎖磁縛',{element:'lightning',damageClass:'magic',power:1.05,mp:14,cooldown:2,allEnemies:true,slow:.25,description:'雷属性全体魔法1.05倍、SPD25%低下・3ターン。'}),
   skill('gradios686-overdrive','鋼王の震撃',{element:'earth',power:1.25,hits:2,mp:25,cooldown:2,allEnemies:true,description:'HP40%以下で鋼殻がある時のみ。土属性全体物理1.25倍×2。'})
  ],
  hints:['炎・雷属性の攻撃で鋼殻を1層ずつ破壊する。','物理連打で反撃を蓄積させないように、魔法とガードを使う。','装甲が崩壊した2ターンに集中攻撃。最終形態は装甲が薄くなるが攻撃が増す。'],
  scale:{hp:6.2,atk:2.05,matk:1.65,def:1.55,mdef:1.25,spd:.88},pierce:.35,weak:['burn','shock'],resistant:['poison','freeze','sleep','charm','confusion','fear']
 },
 ferrogon:{
  id:'ferrogon',name:'熔核機獣フェロガン',title:'グランベル・熔核機獣',contact:'granbel:boss-ferrogon',element:'fire',role:'attacker',race:'machine',rarity:'深淵',asset:regionalFrameUrl686('ferrogon'),theme:'鉱山地域ボス ／ 炎・土',
  quote:'熱を帯びた炉心が赤く脈動する。坑道の奥で暴走する機獣だ。',
  passive:{name:'過熱炉心',description:'熱量2から開始し、毎ターン+1（最大5）。通常被ダメージ25%軽減、熱量4以上で45%軽減。熱量1ごとに攻撃10%増加。水・氷の直撃は25%増加し、同じ仲間は各ターン1回まで熱量を1減らす。熱量0で2ターン冷却崩壊、被ダメージ40%増加・熱量上昇停止。崩壊終了時に熱量2へ。HP40%以下で攻撃30%増加。'},
  skills:[
   skill('ferrogon686-claw','熔鉄の爪',{element:'fire',power:1.55,mp:7,description:'炎属性単体物理1.55倍。'}),
   skill('ferrogon686-ram','鉱脈突進',{element:'earth',power:1.75,mp:12,cooldown:1,description:'土属性単体物理1.75倍。'}),
   skill('ferrogon686-spark','火花の嵐',{element:'fire',damageClass:'magic',power:1.0,mp:16,cooldown:1,allEnemies:true,status:{id:'burn',name:'火傷',chance:.45,turns:2,power:.03},description:'炎属性全体魔法1倍・火傷45%。'}),
   skill('ferrogon686-eruption','熔核噴出',{element:'fire',damageClass:'magic',power:1.45,mp:24,cooldown:2,allEnemies:true,description:'熱量4以上またはHP40%以下で使用（冷却中は使用しない）。炎属性全体魔法1.45倍。'})
  ],
  hints:['水・氷を複数の仲間で当て、炉心を冷却する。','熱量4以上の大技に備え、ガードや回復を使う。','冷却崩壊中が攻撃の好機。討伐は任意。'],
  scale:{hp:5.0,atk:1.85,matk:1.8,def:1.3,mdef:1.15,spd:.96},pierce:.25,weak:['freeze'],resistant:['burn','poison','sleep','charm','confusion','fear']
 },
 velx:{
  id:'velx',name:'契約魔ヴェルクス',title:'旧街道口・契約魔の試練',contact:'gate:trade_road',route:'trade_road',element:'dark',role:'mage',race:'demon',rarity:'神話',asset:regionalFrameUrl686('velx'),theme:'契約の守護者 ／ 闇・光',
  quote:'力を借りる者よ、契約には代償がある。力を奪われても、仲間を守り抜けるか？',
  passive:{name:'双印の契約',description:'通常は被ダメージ55%軽減。光属性の直撃は25%増加。同一ターンに異なる2体が物理・魔法の両方を直撃させると2ターン契約崩壊、被ダメージ45%増加。3ターンごとの黒印で味方の強化を1つ奪い、70%で複写する（崩壊中は不使用）。HP40%以下で攻撃30%増加。'},
  skills:[
   skill('velx686-claw','黒印の爪',{element:'dark',power:1.65,mp:8,description:'闇属性単体物理1.65倍。'}),
   skill('velx686-seize','契約の徴収',{element:'dark',type:'buff',mp:17,cooldown:1,dispelOne:true,stealOneBuffRate:.70,description:'味方の強化を1つ解除し、70%で複写する。'}),
   skill('velx686-chain','盟約の鎖',{element:'dark',damageClass:'magic',power:1.25,mp:18,cooldown:1,allEnemies:true,slow:.25,description:'闇属性全体魔法1.25倍、SPD25%低下。'}),
   skill('velx686-judgment','反故の審判',{element:'light',damageClass:'magic',power:1.30,hits:2,mp:25,cooldown:2,description:'HP40%以下で解禁。光属性単体魔法1.3倍×2。'})
  ],
  hints:['同じ仲間に頼らず物理と魔法を別の仲間で当てる。','光の直撃が有効。強化は奪取直後や契約崩壊中に使う。','最終形態では大技に備える。'],
  scale:{hp:7.8,atk:1.85,matk:2.35,def:1.25,mdef:1.45,spd:1.12},pierce:.35,weak:[],resistant:['sleep','charm','confusion','fear']
 },
 mercadia_mimic:{
  id:'mercadia_mimic',name:'偽契約の魔櫃ヴァウル',title:'メルカディア・偽契約の魔櫃',contact:'mercadia:boss-mimic',element:'dark',role:'tank',race:'machine',rarity:'深淵',asset:regionalFrameUrl686('mercadia_mimic'),theme:'交易地域ボス ／ 闇・土',
  quote:'破られた契約が形を得た。商人たちの積荷を守るため、偽りの印章を砕け。',
  passive:{name:'偽印の護り',description:'通常被ダメージ45%軽減。光・雷の直撃は25%増加。同一ターンに異なる2体の光・雷直撃で2ターン崩壊、被ダメージ40%増加。HP40%以下で攻撃30%増加。'},
  skills:[
   skill('mercadia_mimic686-bite','封蝋の牙',{element:'dark',power:1.6,mp:7,description:'闇属性単体物理1.6倍。'}),
   skill('mercadia_mimic686-coin','呪貨の雨',{element:'earth',power:1.2,mp:18,cooldown:1,allEnemies:true,description:'土属性全体物理1.2倍。'}),
   skill('mercadia_mimic686-sigil','偽印の呪い',{element:'dark',damageClass:'magic',power:1.2,mp:14,cooldown:1,status:{id:'poison',name:'毒',chance:.55,turns:2,power:.035},description:'闇属性単体魔法1.2倍、毒55%。'}),
   skill('mercadia_mimic686-ruin','契約破棄',{element:'dark',damageClass:'magic',power:1.4,mp:24,cooldown:2,allEnemies:true,description:'HP40%以下で解禁。闇属性全体魔法1.4倍。'})
  ],
  hints:['光・雷を異なる2体で当てる。','崩壊中に集中攻撃。討伐は任意。'],
  scale:{hp:5.1,atk:1.75,matk:1.85,def:1.25,mdef:1.25,spd:.96},pierce:.25,weak:['shock'],resistant:['poison','sleep','charm','confusion','fear']
 },
 alzeon:{
  id:'alzeon',name:'忘却の聖騎士アルゼオン',title:'北門・忘却の聖騎士の試練',contact:'gate:historic_road',route:'historic_road',element:'light',role:'attacker',race:'human',rarity:'神話',asset:regionalFrameUrl686('alzeon'),theme:'追憶の守護者 ／ 光・闇',
  quote:'失われた誓いを継ぐ者よ。その力は復讐のためか、それとも民のためか。剣で答えよ。',
  passive:{name:'追憶の聖鎧',description:'通常は被ダメージ60%軽減。闇属性の直撃は25%増加。同じターンに異なる仲間2体から闇の直撃を受けると2ターン聖鎧崩壊、被ダメージ45%増加。3ターンごとに強化効果を1つ解除（崩壊中は不使用）。HP40%以下で攻撃30%増加。'},
  skills:[
   skill('alzeon686-slash','誓光の連撃',{element:'light',power:1.25,hits:2,mp:8,description:'光属性単体物理1.25倍×2。'}),
   skill('alzeon686-dispel','忘却の宣告',{type:'buff',element:'light',mp:16,cooldown:1,dispelOne:true,description:'味方の強化効果を1つ解除する。'}),
   skill('alzeon686-wave','白銀の剣圧',{element:'light',power:1.35,mp:18,cooldown:1,allEnemies:true,description:'光属性全体物理1.35倍。'}),
   skill('alzeon686-final','終誓の刃',{element:'dark',power:1.45,hits:2,mp:25,cooldown:2,description:'HP40%以下で解禁。闇属性単体物理1.45倍×2。'})
  ],
  hints:['異なる2体の闇属性直撃で聖鎧を崩す。','強化は忘却の宣告直後や聖鎧崩壊中に使う。','終誓の刃に備えHP・防御を確保する。'],
  scale:{hp:6.2,atk:1.90,matk:1.55,def:1.45,mdef:1.35,spd:1.17},pierce:.35,weak:[],resistant:['sleep','charm','confusion','fear']
 },
 valdia_wraith:{
  id:'valdia_wraith',name:'廃王の残影レグナス',title:'ヴァルディア・廃王の残影',contact:'valdia:boss-wraith',element:'dark',role:'mage',race:'undead',rarity:'深淵',asset:regionalFrameUrl686('valdia_wraith'),theme:'古王都地域ボス ／ 闇・光',
  quote:'朽ちた王座に、終わらない命令が響く。民を忘れた王の残影を鎮めよ。',
  passive:{name:'亡国の残響',description:'通常被ダメージ45%軽減。光の直撃は30%増加。同一ターンに異なる2体の光直撃で2ターン残響崩壊、被ダメージ40%増加。HP40%以下で攻撃30%増加。'},
  skills:[
   skill('valdia_wraith686-claw','残影の剣',{element:'dark',power:1.65,mp:7,description:'闇属性単体物理1.65倍。'}),
   skill('valdia_wraith686-curse','王命の呪縛',{element:'dark',damageClass:'magic',power:1.15,mp:17,cooldown:1,allEnemies:true,slow:.20,description:'闇属性全体魔法1.15倍・SPD20%低下。'}),
   skill('valdia_wraith686-light','虚光の槍',{element:'light',damageClass:'magic',power:1.45,mp:13,cooldown:1,description:'光属性単体魔法1.45倍。'}),
   skill('valdia_wraith686-ruin','滅びの王冠',{element:'dark',damageClass:'magic',power:1.4,mp:25,cooldown:2,allEnemies:true,description:'HP40%以下で解禁。闇属性全体魔法1.4倍。'})
  ],
  hints:['光を異なる2体で当てる。','崩壊中に集中攻撃。討伐は任意。'],
  scale:{hp:5.5,atk:1.75,matk:2.0,def:1.2,mdef:1.4,spd:1.02},pierce:.25,weak:[],resistant:['poison','sleep','charm','confusion','fear']
 },
 royal_marshal:{
  id:'royal_marshal',name:'国王軍・征伐元帥ヴァルゼン',title:'アウレシア防衛戦',contact:'defense:royal_marshal',element:'light',role:'attacker',race:'human',rarity:'神話',asset:regionalFrameUrl686('royal_marshal'),theme:'国王軍総攻撃 ／ 光・土',
  quote:'王命に従い、魔物との共存を終わらせる。抵抗する者は全て、王国への反逆者だ。',
  passive:{name:'王国軍の包囲陣',description:'通常被ダメージ50%軽減。同じターンに異なる3体の直撃で2ターン包囲崩壊、被ダメージ40%増加。HP40%以下で攻撃30%増加。未撃破の守護者が防衛に参加し、元帥の初期HP・攻撃能力・防御能力を減らす。'},
  skills:[
   skill('royal_marshal686-slash','王軍の断罪剣',{element:'light',power:1.65,mp:8,description:'光属性単体物理1.65倍。'}),
   skill('royal_marshal686-volley','総攻撃',{element:'earth',power:1.25,mp:18,cooldown:1,allEnemies:true,description:'土属性全体物理1.25倍。'}),
   skill('royal_marshal686-dispel','王命の制裁',{type:'buff',element:'light',mp:17,cooldown:1,dispelOne:true,description:'味方の強化効果を1つ解除する。'}),
   skill('royal_marshal686-final','王国の最後通牒',{element:'light',power:1.3,hits:2,mp:26,cooldown:2,allEnemies:true,description:'HP40%以下で解禁。光属性全体物理1.3倍×2。'})
  ],
  hints:['防衛戦は任意のタイミングで開始できる。','未撃破の守護者は各持ち場を守り、元帥の戦力を削る。','異なる3体の直撃で包囲陣を崩す。'],
  scale:{hp:12,atk:3.0,matk:2.4,def:1.65,mdef:1.6,spd:1.2},pierce:.40,weak:[],resistant:['sleep','charm','confusion','fear']
 },
 royal_king:{
  id:'royal_king',name:'人間界の国王',title:'終戦・王冠の権能',contact:'defense:royal_marshal',element:'light',role:'attacker',race:'human',rarity:'神話',asset:regionalFrameUrl686('royal_king'),theme:'第三章最終戦 ／ 王権・光と闇',
  quote:'魔物が力を持つ世界など認めぬ。王たる私が、この世界の秩序を決める。',
  passive:{name:'偽りの王権',description:'HP65%・25%で不可逆の形態変化。通常被ダメージ65%／55%／40%軽減。奇数ターンは闇、偶数ターンは光の直撃が30%増加。異なる2体の有利属性直撃で2ターン王権崩壊、被ダメージ50%増加。最終形態は属性不問で異なる2体の直撃。3ターンごとの強化奪取（80%複写、崩壊中は使用しない）。第2／3形態の攻撃30%／60%増加。'},
  skills:[
   skill('royal_king686-slash','王剣・断絶',{element:'light',power:1.7,mp:8,description:'光属性単体物理1.7倍。'}),
   skill('royal_king686-usurp','偽王の勅命',{type:'buff',element:'dark',mp:18,cooldown:1,dispelOne:true,stealOneBuffRate:.80,description:'味方の強化を1つ奪い、80%で複写。'}),
   skill('royal_king686-judgment','光闇の王裁',{element:'dark',damageClass:'magic',power:1.40,mp:22,cooldown:1,allEnemies:true,description:'闇属性全体魔法1.4倍。'}),
   skill('royal_king686-last','滅国の勅令',{element:'light',damageClass:'magic',power:1.30,hits:2,mp:30,cooldown:2,allEnemies:true,description:'最終形態で解禁。光属性全体魔法1.3倍×2。'})
  ],
  hints:['奇数ターンは闇、偶数ターンは光を異なる2体で当てる。','最終形態では属性不問の連携が有効。','王権崩壊中に集中攻撃。HP・MPは連戦から持ち越される。'],
  scale:{hp:8.8,atk:2.55,matk:2.3,def:1.55,mdef:1.6,spd:1.24},pierce:.45,weak:[],resistant:['poison','sleep','freeze','charm','confusion','fear']
 }
});
const ledgers=new WeakMap(),same=(a,b)=>a?.x===b?.x&&a?.y===b?.y;
const read=(r,id)=>r&&ledgers.get(r)?.get(id);
const record=(r,id)=>{let m=ledgers.get(r);if(!m){m=new Map();ledgers.set(r,m);}if(!m.has(id))m.set(id,{attempts:0,opponent:null,pending:null,cleared:false,last:null,rewarded:false});return m.get(id);};
function isolated(s,b){
 return Boolean(b?.preview634===true&&b.city649===true&&s&&s!==b.state&&chapterThreeUnlocked632(s)&&chapterThreeUnlocked632(b.state)&&s.player&&s.player!==b.state.player&&s.inventory&&s.inventory!==b.state.inventory&&Array.isArray(s.monsters)&&s.monsters!==b.state.monsters&&!s.monsters.some(m=>b.state.monsters?.includes(m))&&Array.isArray(s.party)&&s.party!==b.state.party&&Array.isArray(s.equipment)&&s.equipment!==b.state.equipment&&!s.equipment.some(i=>b.state.equipment?.includes(i)));
}
function allowed(s,r,b,id){
 const d=REGIONAL_TRIALS686[id];if(!d||!r||r.interiorId||!(normalChapterThreeDraft706(s,r,b)||isolated(s,b)))return false;
 if(['nerevas','gradios','velx','alzeon'].includes(id)){if(r.world!==r.exterior||!r.routeBriefings680?.includes(d.route))return false;}
 else if(id==='valgrow'){if(r.world?.region686!=='filnea'||r.world.indoors||!cityGuardianRecord681(r).cleared)return false;}
 else if(id==='thalass'){if(r.world?.region687!=='riveria'||r.world.indoors||!regionalTrialRecord686(r,'nerevas').cleared)return false;}
 else if(id==='ferrogon'){if(r.world?.region688!=='granbel'||r.world.indoors||r.world.mineOpened688!==true||!regionalTrialRecord686(r,'gradios').cleared)return false;}
 else if(id==='mercadia_mimic'){if(r.world?.region689!=='mercadia'||r.world.indoors||r.world.tradeOpened689!==true||!regionalTrialRecord686(r,'velx').cleared)return false;}
 else if(id==='valdia_wraith'){if(r.world?.region690!=='valdia'||r.world.indoors||r.world.historyOpened690!==true||!regionalTrialRecord686(r,'alzeon').cleared)return false;}
 else if(id==='royal_marshal'){if(r.world!==r.exterior||r.interiorId||!r.defenseBriefed690)return false;}
 else return false;
 const contact=r.world?.objects?.find(o=>o.id===d.contact);return Boolean(contact&&r.position&&same(r.position,contact));
}
export function regionalTrialRecord686(r,id){
 const l=read(r,id);return {attempts:l?.attempts??0,cleared:l?.cleared===true,pending:Boolean(l?.pending),last:l?.last??null,rewarded:l?.rewarded===true};
}
// The campaign starts only by explicit player contact and confirmation. No timers.
const DEFENSE_GUARDIANS690=freeze([
 {id:'elvard',name:'森護神エルヴァード',aid:'西の森林線を防衛',hp:.08,attack:.06,defense:.02},
 {id:'nerevas',name:'蒼海竜ネレヴァス',aid:'東からの補給を遮断',hp:.10,attack:.04,defense:.02},
 {id:'gradios',name:'鋼殻機兵グラディオス',aid:'南門の攻城部隊を阻止',hp:.06,attack:.08,defense:.03},
 {id:'velx',name:'契約魔ヴェルクス',aid:'王軍の強化術式を妨害',hp:.06,attack:.06,defense:.04},
 {id:'alzeon',name:'忘却の聖騎士アルゼオン',aid:'北門の精鋭部隊を迎撃',hp:.10,attack:.06,defense:.03}
]);
export function defenseSupport690(run){
 const allies=DEFENSE_GUARDIANS690.filter(g=>!(g.id==='elvard'?cityGuardianRecord681(run).cleared:regionalTrialRecord686(run,g.id).cleared));
 return {allies:allies.map(g=>({id:g.id,name:g.name,aid:g.aid})),count:allies.length,hpRate:1-allies.reduce((sum,g)=>sum+g.hp,0),attackRate:1-allies.reduce((sum,g)=>sum+g.attack,0),defenseRate:1-allies.reduce((sum,g)=>sum+g.defense,0)};
}
export function defenseBrief690(run){
 const plan=defenseSupport690(run),record=regionalTrialRecord686(run,'royal_marshal');
 return {briefed:run?.defenseBriefed690===true,cleared:record.cleared,attempts:record.attempts,...plan,lastSupport:read(run,'royal_marshal')?.lastSupport690??null};
}
export function regionalTrialStatus686(s,r,b,id){
 const receipt=regionalTrialRecord686(r,id);return {...receipt,status:!allowed(s,r,b,id)?'locked':receipt.pending?'fighting':receipt.cleared?'cleared':'ready'};
}
const bounded=(n,min=1,max=1e12)=>Math.max(min,Math.min(max,Math.floor(Number.isFinite(Number(n))?Number(n):min)));
export function regionalTrialPreview686(s,r,{boot,statsFor,mpFor,id}={}){
 const d=REGIONAL_TRIALS686[id],status=regionalTrialStatus686(s,r,boot,id);if(!d||!['ready','cleared'].includes(status.status))return null;
 const party=s.party.map(k=>s.monsters.find(m=>m.id===k));
 if(!party.length||party.length>4||new Set(s.party).size!==party.length||party.some(m=>!m)||!party.some(m=>m.currentHp>0))return null;
 const prior=read(r,id)?.opponent;if(prior&&id!=='royal_marshal')return prior;
 if(typeof statsFor!=='function'||typeof mpFor!=='function')return null;
 // Initial GM snapshot fixes difficulty across first-challenge order and retries.
 // Later equipment, level-ups and reward claims cannot raise it.
 const persisted=battleBasis706(r),base=persisted??structuredClone(boot.state.party.map(k=>boot.state.monsters.find(m=>m.id===k)).filter(Boolean));if(!base.length||base.length>4)return null;
 const stats=persisted??base.map(statsFor);if(stats.some(x=>!x||!['hp','atk','matk','def','mdef','spd'].every(k=>Number.isFinite(x[k])&&x[k]>=0)))return null;
 const sum=k=>stats.reduce((n,x)=>n+bounded(x[k],0),0),avg=k=>sum(k)/base.length;
 const level=bounded(base.reduce((n,m)=>n+bounded(m.level,1,99999),0)/base.length,1,99999);
 const aid=id==='royal_marshal'?defenseSupport690(r):{hpRate:1,attackRate:1,defenseRate:1};
 return freeze({displayName:d.name,party:[{speciesId:'slime',cityGuardian681:d.id,name:d.name,role:d.role,race:d.race,rarity:d.rarity,level,customVisualAsset:d.asset,duel:{version:1,stats:{hp:bounded(sum('hp')*d.scale.hp*aid.hpRate),atk:bounded(avg('atk')*d.scale.atk*aid.attackRate),matk:bounded(avg('matk')*d.scale.matk*aid.attackRate),def:bounded(avg('def')*d.scale.def*aid.defenseRate,0),mdef:bounded(avg('mdef')*d.scale.mdef*aid.defenseRate,0),spd:bounded(Math.max(...stats.map(x=>x.spd))*d.scale.spd),crit:0,evasion:0,accuracy:105},maxMp:bounded(Math.max(120,...base.map(persisted?m=>m.mp:mpFor))),plus:0,rank:1,affection:0,skills:structuredClone(d.skills.slice(0,4)),circleId:'none',circleLevel:0,goldRate:1,affixes:{},signature:null,abyss:{},element:d.element}}]});
}
export function beginRegionalTrial686(s,r,options={}){
 const opponent=regionalTrialPreview686(s,r,options);if(!opponent)return null;
 const l=record(r,options.id);if(l.pending)return null;if(options.id==='royal_marshal')l.opponent=opponent;else l.opponent??=opponent;
 const ticket=freeze({guardianId:options.id,attempt:l.attempts+1,...(options.id==='royal_marshal'?{defenseSupport690:defenseSupport690(r)}:{})});l.pending=ticket;return {ticket,opponent:structuredClone(l.opponent)};
}
export function cancelRegionalTrial686(s,r,ticket,{boot}={}){
 const l=read(r,ticket?.guardianId);if(!ticket||!allowed(s,r,boot,ticket.guardianId)||l?.pending!==ticket)return false;l.pending=null;return true;
}
export function settleRegionalTrial686(s,r,ticket,battle,result,{boot}={}){
 const id=ticket?.guardianId,l=read(r,id),none={ok:false,won:false,cleared:l?.cleared===true};
 if(!allowed(s,r,boot,id)||!ticket||l?.pending!==ticket||battle?.cityGuardianTicket681!==ticket||battle.specialBattleType!=='practice450'||battle.resultSettled!==true||!['勝利','敗北','撤退','引き分け'].includes(result)||battle.enemies?.length!==1||battle.enemies[0]?.cityGuardian681!==id)return none;
 if(result==='勝利'&&(!Number.isFinite(battle.enemies[0].hp)||battle.enemies[0].hp>0||!battle.party?.some(m=>s.monsters.includes(m)&&s.party.includes(m.id)&&m.currentHp>0)))return none;
 l.pending=null;l.attempts++;l.last=result;if(id==='royal_marshal')l.lastSupport690=ticket.defenseSupport690;const first=result==='勝利'&&!l.cleared;if(result==='勝利')l.cleared=true;return {ok:true,won:result==='勝利',first,cleared:l.cleared,attempts:l.attempts};
}
export const VALGROW_REWARD686=freeze({name:'古森の獣牙首飾り',visualAsset:'assets/chapter-three/guardians686/valgrow-amulet.webp',stats:{hp:85,atk:40,spd:12},affixes:[{id:'hpPct',value:18,quality:'legendary',locked:false},{id:'windDamage',value:20,quality:'legendary',locked:false},{id:'critRate',value:9,quality:'legendary',locked:false},{id:'regen',value:6,quality:'legendary',locked:false}]});
export const THALASS_REWARD687=freeze({name:'深海の真珠環',visualAsset:'assets/chapter-three/riveria687/pearl.webp',stats:{mp:75,matk:45,spd:12},affixes:[{id:'thunderDamage',value:20,quality:'legendary',locked:false},{id:'critDamage',value:35,quality:'legendary',locked:false},{id:'bossDamage',value:18,quality:'legendary',locked:false},{id:'mpCostReduction',value:12,quality:'legendary',locked:false}]});
export const FERROGON_REWARD688=freeze({name:'熔核の歯車環',visualAsset:'assets/chapter-three/granbel688/gear.webp',stats:{hp:90,def:55,matk:40},affixes:[{id:'fireDamage',value:20,quality:'legendary',locked:false},{id:'iceDamage',value:20,quality:'legendary',locked:false},{id:'critDamage',value:35,quality:'legendary',locked:false},{id:'damageReduction',value:10,quality:'legendary',locked:false}]});
export const MERCADIA_REWARD689=freeze({name:'真契約の印章環',visualAsset:'assets/chapter-three/mercadia689/seal.webp',stats:{mp:90,matk:55,mdef:35},affixes:[{id:'matkPct',value:15,quality:'legendary',locked:false},{id:'darkDamage',value:20,quality:'legendary',locked:false},{id:'mpCostReduction',value:12,quality:'legendary',locked:false},{id:'bossDamage',value:18,quality:'legendary',locked:false}]});
export const VALDIA_REWARD690=freeze({name:'追憶の王冠環',visualAsset:'assets/chapter-three/valdia690/crown.webp',stats:{hp:100,atk:50,mdef:45},affixes:[{id:'lightDamage',value:20,quality:'legendary',locked:false},{id:'darkDamage',value:20,quality:'legendary',locked:false},{id:'critDamage',value:35,quality:'legendary',locked:false},{id:'damageReduction',value:10,quality:'legendary',locked:false}]});
export const DEFENSE_REWARD690=freeze({name:'アウレシアの防衛勲章',visualAsset:'assets/chapter-three/valdia690/medal.svg',stats:{hp:160,atk:65,matk:65},affixes:[{id:'hpPct',value:18,quality:'legendary',locked:false},{id:'atkPct',value:15,quality:'legendary',locked:false},{id:'matkPct',value:15,quality:'legendary',locked:false},{id:'bossDamage',value:18,quality:'legendary',locked:false}]});
// Scale new gear by the active party's average at receipt. A single trainee
// must not set the whole reward to Lv.1. Never rescale existing equipment.
export function chapterThreePartyLevel713(members){
 if(!members.length)return 1;
 const total=members.reduce((sum,m)=>sum+Math.max(1,Math.min(10000,Number(m.level)||1)),0);
 return Math.floor(total/members.length);
}
export function chapterThreeGearLevel713(members){return Math.min(1000,chapterThreePartyLevel713(members));}
export function claimValgrowReward686(s,r,b,options={}){return claimRegionalReward687(s,r,b,'valgrow',options);}
export function claimRegionalReward687(s,r,b,id,{createEquipment,equipmentLimit=500}={}){
 const l=read(r,id),d=id==='valgrow'?VALGROW_REWARD686:id==='thalass'?THALASS_REWARD687:id==='ferrogon'?FERROGON_REWARD688:id==='mercadia_mimic'?MERCADIA_REWARD689:id==='valdia_wraith'?VALDIA_REWARD690:id==='royal_marshal'?DEFENSE_REWARD690:null;const no=reason=>({ok:false,reason});
 if(!d||!allowed(s,r,b,id)||!l?.cleared||l.pending)return no('locked');
 if(l.rewarded)return no('claimed');if(s.equipment.length>=equipmentLimit)return no('full');
 if(typeof createEquipment!=='function'||s.equipment.some(i=>i.regionalReward686===id))return no('conflict');
 const members=s.party.map(id=>s.monsters.find(m=>m.id===id)).filter(Boolean);if(!members.length)return no('invalid');
 const item=createEquipment('accessory',{rarity:'深淵',base:{name:d.name,stats:{...d.stats}},ruleOverrides:{subslot:['valgrow','royal_marshal'].includes(id)?'accessoryNeck':'accessoryFinger',unsellable:true},affixes:structuredClone(d.affixes)});
 if(!item?.id||item.name!==d.name||item.slot!=='accessory'||s.equipment.some(i=>i.id===item.id))return no('invalid');
 const level=chapterThreeGearLevel713(members);
 Object.assign(item,{level,regionalReward686:id,visualAsset:d.visualAsset,locked:true,favorite:true,equippedBy:null});s.equipment.push(item);l.rewarded=true;return {ok:true,name:d.name,level};
}
export function isRegionalTrial686(b,e){return Boolean(e&&REGIONAL_TRIALS686[e.cityGuardian681]&&b?.specialBattleType==='practice450'&&b.cityGuardianTicket681?.guardianId===e.cityGuardian681&&(e.cityGuardian681!=='royal_king'||b.royalCampaignTicket691===b.cityGuardianTicket681)&&b.enemies?.includes(e));}
const turn=b=>Math.max(1,Math.floor(Number(b.turn)||1));
const mem=e=>e.regionalCombat686??(e.regionalCombat686={phase:1,round:0,sources:[],charge:0,breakUntil:0});
export function regionalPhase686(b,e,log=()=>{}){
 if(!isRegionalTrial686(b,e))return 0;const m=mem(e),threshold=e.cityGuardian681==='nerevas'?.35:.4;
 if(e.cityGuardian681==='royal_king'){
  const rate=e.hp/Math.max(1,e.maxHp);
  if(rate<=.25&&m.phase<3){m.phase=3;log('滅国の勅令：偽りの王権が暴走。');log('サイラーン「その光は……余の世界を滅ぼした力だ。」');}
  else if(rate<=.65&&m.phase<2){m.phase=2;log('王権顕現：国王の力が増幅した。');log('リオネル「陛下、記録鏡を……！ この魔力を覚えていますか。」');}
  return m.phase;
 }
 if(e.hp/Math.max(1,e.maxHp)<=threshold&&m.phase===1){m.phase=2;log(e.cityGuardian681==='nerevas'?'深海の怒り：海神の奔流を解放。':e.cityGuardian681==='thalass'?'反転潮流：深海甲獣が攻撃を激化。':e.cityGuardian681==='gradios'?'鋼王の震撃：装甲上限2層、攻撃激化。':e.cityGuardian681==='ferrogon'?'熔核暴走：攻撃激化。':e.cityGuardian681==='velx'?'反故の審判：契約魔の攻撃激化。':e.cityGuardian681==='mercadia_mimic'?'契約破棄：魔櫃の攻撃激化。':e.cityGuardian681==='alzeon'?'終誓の刃：聖騎士の攻撃激化。':e.cityGuardian681==='valdia_wraith'?'滅びの王冠：残影の攻撃激化。':e.cityGuardian681==='royal_marshal'?'最後通牒：王軍の総攻撃。':'古森の暴走：攻撃が激化。');}
 return m.phase;
}
export const tide686=b=>(turn(b)-1)%3;
export function regionalBroken686(b,e){return isRegionalTrial686(b,e)&&mem(e).breakUntil>=turn(b);}
// Dedicated mine combat counters share the same authenticated battle ticket.
// Advance at most once per round, not per render or hit.
function steelMemory688(b,e){
 const m=mem(e),r=turn(b),cap=regionalPhase686(b,e)===2?2:3;
 if(!Number.isInteger(m.plates))m.plates=cap;
 m.plates=Math.min(m.plates,cap);m.counter??=0;
 if(m.steelRound!==r){m.steelRound=r;m.plateSources=[];m.counterSources=[];if(m.plates===0&&m.breakUntil<r)m.plates=cap;}
 return m;
}
function heatMemory688(b,e){
 const m=mem(e),r=turn(b);
 if(!Number.isInteger(m.heat)){m.heat=2;m.heatRound=r;m.coolSources=[];}
 if(m.heatRound!==r){
  const previous=m.heatRound;m.heatRound=r;m.coolSources=[];
  if(m.breakUntil>=r)m.heat=0;
  else if(m.heat===0)m.heat=2;
  else m.heat=Math.min(5,m.heat+Math.max(1,r-previous));
 }
 return m;
}
function mineIncoming688(b,e,amount,{sourceId,element,damageClass,source,log}){
 const r=turn(b);
 if(e.cityGuardian681==='gradios'){
  const m=steelMemory688(b,e),weak=source&&['fire','lightning','thunder'].includes(element);
  if(weak&&m.plates>0&&!m.plateSources.includes(sourceId)){
   m.plateSources.push(sourceId);m.plates--;log('鋼殻破壊 '+m.plates+'層');
   if(m.plates===0){m.breakUntil=r+1;m.counter=0;log('三重鋼殻崩壊！ 2ターン反撃停止・攻勢の好機。');}
  }
  const broken=regionalBroken686(b,e);
  if(!broken&&source&&damageClass==='physical'&&!m.counterSources.includes(sourceId)){
   m.counterSources.push(sourceId);m.counter=Math.min(2,m.counter+1);if(m.counter===2)log('鋼殻反撃準備！ 次の攻撃に注意。');
  }
  // Native lightning vs earth is 0.8. Keep the affinity popup accurate and apply the armor bonus separately.
  const bonus=weak?(element==='fire'?1.20:1.50):1;
  const factor=bonus*(broken?1.45:Math.max(.3,1-(.1+.2*m.plates))),cap=broken?.30:.16;
  return Math.max(1,Math.min(Math.max(1,Math.floor(e.maxHp*cap)),Math.floor(amount*factor+1e-9)));
 }
 const m=heatMemory688(b,e),weak=source&&['water','ice'].includes(element);
 if(weak&&m.heat>0&&!m.coolSources.includes(sourceId)){
  m.coolSources.push(sourceId);m.heat--;log('炉心冷却 '+m.heat+'/5');
  if(m.heat===0){m.breakUntil=r+1;log('炉心冷却崩壊！ 2ターン熱量停止・攻勢の好機。');}
 }
 const broken=regionalBroken686(b,e),factor=(weak?1.25:1)*(broken?1.4:m.heat>=4?.55:.75),cap=broken?.30:.22;
 return Math.max(1,Math.min(Math.max(1,Math.floor(e.maxHp*cap)),Math.floor(amount*factor+1e-9)));
}
function tradeMemory689(b,e){
 const m=mem(e),r=turn(b);
 if(m.tradeRound!==r){m.tradeRound=r;m.tradeSources=[];m.tradeClasses=[];}
 return m;
}
function tradeIncoming689(b,e,amount,{sourceId,element,damageClass,source,log}){
 const m=tradeMemory689(b,e),velx=e.cityGuardian681==='velx',weak=source&&(element==='light'||(!velx&&['lightning','thunder'].includes(element))),valid=source&&!m.tradeSources.includes(sourceId)&&(velx?['physical','magic'].includes(damageClass)&&!m.tradeClasses.includes(damageClass):weak);
 if(valid&&!regionalBroken686(b,e)){
  m.tradeSources.push(sourceId);m.tradeClasses.push(damageClass);log((velx?'双印への連携 ':'偽印への放電 ')+m.tradeSources.length+'/2');
  if(m.tradeSources.length>=2){m.breakUntil=turn(b)+1;log('契約崩壊！ 2ターン攻勢の好機。');}
 }
 const broken=regionalBroken686(b,e),factor=(weak?1.25:1)*(broken?(velx?1.45:1.4):velx?.45:.55),cap=broken?.30:velx?.17:.22;
 return Math.max(1,Math.min(Math.max(1,Math.floor(e.maxHp*cap)),Math.floor(amount*factor+1e-9)));
}
function historyMemory690(b,e){
 const m=mem(e),r=turn(b);
 if(m.historyRound!==r){m.historyRound=r;m.historySources=[];}
 return m;
}
function historyIncoming690(b,e,amount,{sourceId,element,source,log}){
 const m=historyMemory690(b,e),knight=e.cityGuardian681==='alzeon',royal=e.cityGuardian681==='royal_marshal',weak=source&&!royal&&element===(knight?'dark':'light'),required=royal?3:2;
 if(source&&(royal||weak)&&!m.historySources.includes(sourceId)&&!regionalBroken686(b,e)){
  m.historySources.push(sourceId);log((royal?'包囲陣への連携 ':knight?'聖鎧への暗撃 ':'残響への光撃 ')+m.historySources.length+'/'+required);
  if(m.historySources.length>=required){m.breakUntil=turn(b)+1;log((royal?'包囲陣':knight?'聖鎧':'残響')+'崩壊！ 2ターン攻勢の好機。');}
 }
 const broken=regionalBroken686(b,e),factor=(weak?(knight?1.25:1.30):1)*(broken?(knight?1.45:1.4):royal?.50:knight?.40:.55),cap=broken?.30:royal?.15:knight?.17:.22;
 return Math.max(1,Math.min(Math.max(1,Math.floor(e.maxHp*cap)),Math.floor(amount*factor+1e-9)));
}
function kingMemory691(b,e){
 const m=mem(e),round=turn(b);
 if(m.kingRound!==round){m.kingRound=round;m.kingSources=[];}
 return m;
}
function kingIncoming691(b,e,amount,{sourceId,element,source,log}){
 const m=kingMemory691(b,e),phase=regionalPhase686(b,e,log),weak=source&&element===(turn(b)%2===1?'dark':'light');
 if(source&&(phase===3||weak)&&!m.kingSources.includes(sourceId)&&!regionalBroken686(b,e)){
  m.kingSources.push(sourceId);log('王権への連携 '+m.kingSources.length+'/2');
  if(m.kingSources.length>=2){m.breakUntil=turn(b)+1;log('偽りの王権崩壊！ 2ターン攻勢の好機。');}
 }
 const broken=regionalBroken686(b,e),factor=(weak?1.30:1)*(broken?1.50:[.35,.45,.60][phase-1]),cap=broken?.30:phase===3?.20:.14;
 return Math.max(1,Math.min(Math.max(1,Math.floor(e.maxHp*cap)),Math.floor(amount*factor+1e-9)));
}
export function regionalIncoming686(b,e,amount,{sourceId,element,damageClass,log=()=>{},direct=true}={}){
 if(!isRegionalTrial686(b,e)||!(amount>0))return amount;
 const m=mem(e),round=turn(b),sea=e.cityGuardian681==='nerevas',thunder=element==='lightning'||element==='thunder',source=direct&&b.party?.some(p=>p.id===sourceId&&p.currentHp>0);
 if(e.cityGuardian681==='royal_king')return kingIncoming691(b,e,amount,{sourceId,element,source,log});
 if(['alzeon','valdia_wraith','royal_marshal'].includes(e.cityGuardian681))return historyIncoming690(b,e,amount,{sourceId,element,source,log});
 if(['velx','mercadia_mimic'].includes(e.cityGuardian681))return tradeIncoming689(b,e,amount,{sourceId,element,damageClass,source,log});
 if(['gradios','ferrogon'].includes(e.cityGuardian681))return mineIncoming688(b,e,amount,{sourceId,element,damageClass,source,log});
 if(m.round!==round){m.round=round;m.sources=[];if(!sea)m.charge=0;}
 const repeated=source&&m.sources.includes(sourceId);
 if(e.cityGuardian681==='thalass'){
  const weakClass=round%2===1?'magic':'physical',strongClass=weakClass==='magic'?'physical':'magic';
  if(source&&damageClass===weakClass&&!repeated&&!regionalBroken686(b,e)){m.sources.push(sourceId);m.charge++;log('反転潮殻の亀裂 '+m.charge+'/2');if(m.charge>=2){m.charge=0;m.breakUntil=round+1;log('反転潮殻崩壊！ 2ターン攻勢の好機。');}}
  const broken=regionalBroken686(b,e),factor=(thunder&&source?1.25:1)*(broken?1.4:damageClass===strongClass?.35:damageClass===weakClass?.85:.65),cap=broken?.30:.22;
  return Math.max(1,Math.min(Math.max(1,Math.floor(e.maxHp*cap)),Math.floor(amount*factor)));
 }
 if(source&&!repeated&&!regionalBroken686(b,e)&&(!sea||thunder)){
  m.sources.push(sourceId);m.charge++;log((sea?'水膜放電 ':'棘殻への連携 ')+m.charge+'/3');
  if(m.charge>=3){m.charge=0;m.breakUntil=round+1;log(sea?'蒼潮水膜崩壊！ 2ターン攻勢の好機。':'棘殻崩壊！ 2ターン攻勢の好機。');}
 }
 const broken=regionalBroken686(b,e),affinity=sea?(thunder?1.25:1):(['wind','fire'].includes(element)?1.30:1);
 const armor=sea?[.55,.30,.10][tide686(b)]:.35;
 const factor=affinity*(broken?(sea?1.40:1.35):(1-armor)*(!sea&&repeated?.65:1));
 const cap=broken?.30:sea?.17:.22;
 return Math.max(1,Math.min(Math.max(1,Math.floor(e.maxHp*cap)),Math.floor(amount*factor)));
}
export function regionalOffense686(b,e,invincible=false){
 if(!isRegionalTrial686(b,e))return invincible?0:1;const sea=e.cityGuardian681==='nerevas',phase=regionalPhase686(b,e),heat=e.cityGuardian681==='ferrogon'?heatMemory688(b,e).heat:0,factor=(sea&&!regionalBroken686(b,e)&&tide686(b)===0?1.30:1)*(phase===3?1.60:phase===2?(sea?1.25:1.30):1)*(1+.10*heat);
 return factor*(invincible?REGIONAL_TRIALS686[e.cityGuardian681].pierce:1);
}
export function regionalChooseAction686(b,e){
 if(!isRegionalTrial686(b,e))return null;const sea=e.cityGuardian681==='nerevas',phase=regionalPhase686(b,e),t=turn(b);e.guard=false;e.duelReadyTurns450??={};
 const can=suffix=>e.duel450?.skills?.find(s=>s.id===e.cityGuardian681+'686-'+suffix&&(e.duelReadyTurns450[s.id]??0)<=t&&Number(s.mp??0)<=e.currentMp);
 let s;if(sea){if(phase===2||tide686(b)===0&&!regionalBroken686(b,e))s=can('storm');s??=tide686(b)===1?can('tide'):can('ice');s??=can('fang');}
 else if(e.cityGuardian681==='thalass'){if(phase===2)s=can('fury');s??=t%2===0?can('jet'):can('anchor');s??=can('claw');}
 else if(e.cityGuardian681==='gradios'){const m=steelMemory688(b,e);if(m.counter>=2&&!regionalBroken686(b,e)){s=can('riposte');if(s)m.counter=0;}if(!s&&phase===2&&!regionalBroken686(b,e))s=can('overdrive');s??=t%3===0?can('thunder'):t%3===2&&!regionalBroken686(b,e)?can('bind'):null;s??=can('crush');}
 else if(e.cityGuardian681==='ferrogon'){const m=heatMemory688(b,e);if(!regionalBroken686(b,e)&&(m.heat>=4||phase===2))s=can('eruption');s??=t%2===0?can('spark'):can('ram');s??=can('claw');}
 else if(e.cityGuardian681==='royal_king'){if(t%3===0&&!regionalBroken686(b,e))s=can('usurp');if(!s&&phase===3)s=can('last');if(!s&&(phase>=2||t%2===0))s=can('judgment');s??=can('slash');}
 else if(e.cityGuardian681==='alzeon'||e.cityGuardian681==='royal_marshal'){if(t%3===0&&!regionalBroken686(b,e))s=can('dispel');if(!s&&phase===2)s=can('final');s??=t%2===0?can(e.cityGuardian681==='alzeon'?'wave':'volley'):null;s??=can('slash');}
 else if(e.cityGuardian681==='valdia_wraith'){if(phase===2)s=can('ruin');s??=t%2===0?can('curse'):can('light');s??=can('claw');}
 else if(e.cityGuardian681==='velx'){if(t%3===0&&!regionalBroken686(b,e))s=can('seize');if(!s&&phase===2)s=can('judgment');s??=t%2===0?can('chain'):null;s??=can('claw');}
 else if(e.cityGuardian681==='mercadia_mimic'){if(phase===2)s=can('ruin');s??=t%2===0?can('coin'):can('sigil');s??=can('bite');}
 else{if(phase===2)s=can('rampage');s??=t%3===0?can('mist'):t%2===0?can('thorns'):null;s??=can('claw');}
 e.intent=s?.name??'通常攻撃';return s?'practice450:'+e.id+':'+s.id:'attack';
}
export function regionalSubtitle686(b,e){
 if(!isRegionalTrial686(b,e))return null;const sea=e.cityGuardian681==='nerevas',m=mem(e),phase=regionalPhase686(b,e),broken=regionalBroken686(b,e);
 if(e.cityGuardian681==='royal_king'){const m=kingMemory691(b,e);return '最終戦 6/6 ／ '+['第1形態','王権顕現','滅国の勅令'][phase-1]+' ／ '+(broken?'王権崩壊':(phase===3?'属性不問':turn(b)%2===1?'闇有利':'光有利')+'・連携 '+m.kingSources.length+'/2')+' ／ 守護者援軍 '+(b.cityGuardianTicket681.defenseSupport690?.count??0)+'/5';}
 if(e.cityGuardian681==='gradios'){const m=steelMemory688(b,e);return (phase===2?'鋼王の震撃':'第1形態')+' ／ '+(broken?'鋼殻崩壊':('鋼殻 '+m.plates+'層 ／ 反撃 '+m.counter+'/2'));}
 if(e.cityGuardian681==='ferrogon'){const m=heatMemory688(b,e);return (phase===2?'熔核暴走':'第1形態')+' ／ '+(broken?'炉心冷却崩壊':'熱量 '+m.heat+'/5'+(m.heat>=4?'・過熱':'') );}
 if(['alzeon','valdia_wraith','royal_marshal'].includes(e.cityGuardian681)){const m=historyMemory690(b,e),royal=e.cityGuardian681==='royal_marshal',knight=e.cityGuardian681==='alzeon',aid=royal?' ／ 守護者援軍 '+(b.cityGuardianTicket681.defenseSupport690?.count??0)+'/5':'';return (phase===2?(royal?'最後通牒':knight?'終誓の刃':'滅びの王冠'):'第1形態')+' ／ '+(broken?(royal?'包囲陣崩壊':knight?'聖鎧崩壊':'残響崩壊'):(royal?'包囲陣連携 ':knight?'聖鎧暗撃 ':'残響光撃 ')+m.historySources.length+'/'+(royal?3:2))+aid;}
 if(['velx','mercadia_mimic'].includes(e.cityGuardian681)){const m=tradeMemory689(b,e);return (phase===2?(e.cityGuardian681==='velx'?'反故の審判':'契約破棄'):'第1形態')+' ／ '+(broken?'契約崩壊':(e.cityGuardian681==='velx'?'双印連携 ':'偽印放電 ')+m.tradeSources.length+'/2');}
 if(e.cityGuardian681==='thalass')return (phase===2?'反転潮流':'第1形態')+' ／ '+(broken?'潮殻崩壊':(turn(b)%2===1?'物理耐性・魔法有利':'魔法耐性・物理有利')+' ／ 亀裂 '+(m.round===turn(b)?m.charge:0)+'/2');
 return (phase===2?(sea?'深海の怒り':'古森の暴走'):'第1形態')+' ／ '+(broken?(sea?'水膜崩壊':'棘殻崩壊'):sea?['満潮','中潮','干潮'][tide686(b)]+'・水膜放電 '+m.charge+'/3':'棘殻連携 '+(m.round===turn(b)?m.charge:0)+'/3');
}

const regionalIds706=Object.keys(REGIONAL_TRIALS686).filter(id=>id!=='royal_king');
export function defenseSupportFromIds706(ids){
 const allies=DEFENSE_GUARDIANS690.filter(g=>ids.includes(g.id));
 ids706(ids,DEFENSE_GUARDIANS690.map(g=>g.id));
 return {allies:allies.map(g=>({id:g.id,name:g.name,aid:g.aid})),count:allies.length,hpRate:1-allies.reduce((sum,g)=>sum+g.hp,0),attackRate:1-allies.reduce((sum,g)=>sum+g.attack,0),defenseRate:1-allies.reduce((sum,g)=>sum+g.defense,0)};
}
export function exportRegionalTrials706(run){
 const out={};for(const [id,l] of ledgers.get(run)??[]){
  require706(regionalIds706.includes(id));out[id]={record:trial706({attempts:l.attempts,cleared:l.cleared,last:l.last,rewarded:l.rewarded},{reward:true}),support:l.lastSupport690?.allies.map(a=>a.id)??null};
 }return out;
}
export function restoreRegionalTrials706(run,data){
 const m=new Map();for(const [id,v] of Object.entries(object706(data,regionalIds706))){
  object706(v,['record','support']);const l={...trial706(v.record,{reward:true}),opponent:null,pending:null};
  if(v.support!==null){require706(id==='royal_marshal'&&l.attempts>0);l.lastSupport690=defenseSupportFromIds706(v.support);}
  else require706(id!=='royal_marshal'||l.attempts===0);
  m.set(id,l);
 }ledgers.set(run,m);
}
