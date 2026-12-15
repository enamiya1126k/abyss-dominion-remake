import {normalChapterThreeDraft706,object706,int706,bool706,enum706,ids706,require706,battleBasis706} from './ChapterThreeSaveCodec706.js';
// Chapter III GM-only invasion. Five four-unit waves, then the king.
// Nothing in this module writes the original save, server or Chapter I/II flags.
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
import {defenseSupport690,defenseSupportFromIds706,REGIONAL_TRIALS686,regionalFrameUrl686} from './RegionalTrials686.js';
import {CAMPAIGN_STORY_CHARACTERS} from '../core/CampaignStorySystem.js';
import {MOTHER_ATLAS422} from '../primordial/Mother422.js';
const freeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const x of Object.values(v))freeze(x);Object.freeze(v);}return v;};
export const ROYAL_CAMPAIGN_STAGES691=6;
export const ROYAL_CAMPAIGN_CONTACT691='defense:royal_marshal';
const asset=id=>'assets/chapter-three/finale691/'+id+'.svg';
const skill=(id,name,fields={})=>({id:'royal691-'+id,name,type:'attack',damageClass:'physical',target:'敵単体',power:1,mp:7,cooldown:0,...fields});
const roles=freeze({
 blade:{name:'王国近衛剣士',visual:'royal_blade',role:'attacker',element:'light',hp:.92,atk:1.20,matk:.60,def:.95,mdef:.80,spd:1.05,skills:[skill('blade','近衛の斬撃',{element:'light',power:1.45}),skill('blade-cross','交差斬り',{element:'light',power:1.05,hits:2,mp:13,cooldown:1})]},
 shield:{name:'王国重装騎士',visual:'royal_shield',role:'tank',element:'earth',hp:1.35,atk:.90,matk:.60,def:1.45,mdef:1.0,spd:.74,skills:[skill('shield','重盾の鉄槌',{element:'earth',power:1.35}),skill('shield-wall','盾の構え',{type:'buff',mp:14,cooldown:2,effects:[{kind:'defUp',value:.30,turns:2}]})]},
 mage:{name:'王国宮廷術士',visual:'royal_mage',role:'mage',element:'fire',hp:.77,atk:.50,matk:1.35,def:.75,mdef:1.30,spd:.98,skills:[skill('mage','王火の術',{element:'fire',damageClass:'magic',power:1.45}),skill('mage-storm','封術火雨',{element:'fire',damageClass:'magic',power:1.10,mp:17,cooldown:2,allEnemies:true})]},
 medic:{name:'王国従軍司祭',visual:'royal_medic',role:'healer',element:'light',hp:.85,atk:.52,matk:1.15,def:.80,mdef:1.20,spd:.94,skills:[skill('medic','白光の裁き',{element:'light',damageClass:'magic',power:1.2}),skill('medic-heal','王軍の祈り',{type:'allHeal',power:.24,heal:.24,mp:22,cooldown:2})]},
 hunter:{name:'王国遊撃隊長',visual:'royal_hunter',role:'attacker',element:'wind',hp:.83,atk:1.20,matk:.70,def:.83,mdef:.85,spd:1.25,skills:[skill('hunter','風刃',{element:'wind',power:1.42}),skill('hunter-bind','追撃の矢',{element:'wind',power:1.05,hits:2,mp:13,cooldown:1,slow:.18})]}
});
export const ROYAL_WAVES691=freeze([
 {title:'第一部隊・先遣近衛',scale:1.00,roles:['blade','shield','mage','hunter']},
 {title:'第二部隊・攻城騎士',scale:1.16,roles:['shield','shield','blade','mage']},
 {title:'第三部隊・宮廷術団',scale:1.32,roles:['mage','mage','medic','shield']},
 {title:'第四部隊・王国精鋭',scale:1.48,roles:['hunter','blade','mage','medic']},
 {title:'第五部隊・王直属護衛',scale:1.68,roles:['shield','blade','mage','medic']}
]);
// Reuse the established Chapter I/II portraits; no duplicated binary assets.
const storyCharacter692=id=>({id,name:CAMPAIGN_STORY_CHARACTERS[id].name,asset:CAMPAIGN_STORY_CHARACTERS[id].portrait.asset});
export const ROYAL_STORY_CAST692=freeze({
 ...Object.fromEntries(['myth_enami','myth_yori','myth_hide','myth_rion','lionel','sairan'].map(id=>[id,storyCharacter692(id)])),
 ionea:{id:'ionea',name:'原母イオネア',asset:MOTHER_ATLAS422.url,atlas:{width:MOTHER_ATLAS422.width,height:MOTHER_ATLAS422.height,box:[...MOTHER_ATLAS422.frames.idle1.box]}}
});
export const royalStoryCast692=page=>(page?.cast??[]).map(id=>ROYAL_STORY_CAST692[id]).filter(Boolean);
export const ROYAL_INTRO691=freeze([
 {title:'国王の恐れ',art:asset('royal-standard'),speaker:'語り',text:'魔物軍が力を増す一方、アウレシアでは人間も魔物も同じ朝を迎えていた。国王は共存を王国への脅威と見なし、勇者四人に召集の勅書を送った。'},
 {title:'帰還命令',art:asset('royal-standard'),cast:['myth_enami','myth_hide'],speaker:'ひで',text:'「魔王軍との関係を断ち、王国へ帰還せよ」。……この先には、市民を種族で分けて引き渡せとあります。'},
 {title:'勇者たちの選択',art:asset('royal-standard'),cast:['myth_enami','myth_yori','myth_hide','myth_rion'],speaker:'勇者一行',text:'えなみ「僕らが守るのは王様の命令じゃない。ここに暮らす人たちです。」\nより「うん。人間も魔物も、飯食う仲間やもんな。」\nひで「この勅書には従いません。」\nりおん「オレは避難路を確保する。いこうぜ！」'},
 {title:'二つの印',art:asset('royal-standard'),cast:['lionel','sairan'],speaker:'リオネル',text:'勅書の封蝋に、見覚えのある印がございます。二つの半円……いえ、片方が削られている。陛下、念のため記録鏡をこちらに。'},
 {title:'アウレシア襲撃',art:asset('ruined-city'),speaker:'防衛隊長',text:'王国軍だ！ 市街地が襲われている。住民はまだ避難の途中だ。各方面の守護者には民の保護を頼む！'},
 {title:'王冠の異変',art:asset('ruined-city'),cast:['myth_hide','lionel'],speaker:'ひで',text:'炎とは違う反応が出ています。道の上に白い亀裂が……。王軍が持ち込んだ何かが、境界に干渉しているようです。'},
 {title:'帰る場所を守る',art:asset('ruined-city'),cast:['myth_enami','myth_rion'],speaker:'えなみ',text:'あのパン屋も、酒場も、僕らが知ってる街や。勝つだけじゃ意味がない。帰れる場所を守ろう。'},
 {title:'最後の戦線',art:asset('royal-standard'),speaker:'防衛隊長',text:'国王軍五部隊、そして国王本人。連戦中はHP・MPを引き継ぐ。温存した守護者は各方面で市民を守る。準備が整ったら迎撃を開始しよう。'}
]);
const sessions=new WeakMap();

// The first authentic finale establishes history within this isolated GM run.
// Subsequent mock battles cannot rewrite civilian locations or observations.
const CIVILIANS700=freeze([
 {id:'noa',name:'巡礼者 ノア',place:'教会前',kind:'changed',asset:'assets/monsters/001_slime/idle1.png',label:'祈るスライム',text:'小さなスライムが、教会に向かって何度も頭を下げている。\n「……イオ……ネア……さま……」\n足元に、ノアが持っていた祈りの紐がある。リオネルは声を落とした。「姿は違いますが、この方の魔力はノアのものです。」'},
 {id:'nello',name:'鍛冶見習い ネロ',place:'武器商通り',kind:'changed',asset:'assets/monsters/032_stone_golem/idle1.png',label:'金床を探す石ゴーレム',text:'石の巨体が、見えない金床を叩くように手を動かしている。\n「……し……しょう……」\n胸元には鍛冶見習いの札。ひで「体の構造は違います。でも、魔力の反応は同じです。」'},
 {id:'toma',name:'近所の子 トマ',place:'西住宅街',kind:'changed',asset:'assets/monsters/002_baby_slime/idle1.png',label:'小さなベビースライム',text:'小さな魔物が、首飾りの絵を描いた紙を抱いている。\n「……おばあ……ちゃん……」\nえなみ「トマ……？ 大丈夫。君を置いていかないよ。」'},
 {id:'seren',name:'旅芸人 セレン',place:'北大通り',kind:'changed',asset:'assets/monsters/004_bat/idle1.png',label:'歌うコウモリ',text:'コウモリが短い節を繰り返している。広場へ向かう途中、セレンが口ずさんでいた歌だ。\nより「その歌、覚えてるで。お前、セレンか？」'},
 {id:'lino',name:'花売り リノ',place:'北西公園',kind:'missing',label:'置き去りの花籠',text:'リノの花籠だけが残っている。近くの石畳には、白い裂け目へ向かって途切れた足跡がある。死を示すものは見つからない。所在を記録した。'},
 {id:'fina',name:'写本職人 フィナ',place:'図書館前',kind:'missing',label:'途切れた写本',text:'写本の途中に、二つの半円が重なる印。最後の一行は「白い光が、向こう側から……」。フィナの姿はない。所在不明として記録した。'},
 {id:'miri',name:'宝石商 ミリ',place:'宝飾商通り',kind:'changed',asset:'assets/monsters/006_skeleton/idle1.png',label:'宝石を抱くスケルトン',text:'骨の姿になった者が、割れた宝石を光にかざしている。\n「……持ち主……力……」\nひで「ミリさんです。宝石の話をしていた時と同じ手の動きですね。」'},
 {id:'pino',name:'買い物客 ピノ',place:'西商店街',kind:'changed',asset:'assets/monsters/028_orc/idle1.png',label:'パン屋を見つめるオーク',text:'オークがパン屋の扉を見つめている。手にはパンの包み紙。\n「……親方の……パン……」\nより「お腹が空いたんやな。大丈夫、ちゃんと届けるよ。」'},
 {id:'marin',name:'船旅帰りの マリン',place:'東門',kind:'missing',label:'海色の船旅札',text:'リヴェリアの船旅札と、小さな貝殻が落ちている。旅人マリンの姿はない。白い光の痕跡が船旅札のそばに途切れている。'},
 {id:'yuri',name:'庭師 ユリ',place:'東住宅街',kind:'changed',asset:'assets/monsters/018_frost_slime/idle1.png',label:'花を守る氷結スライム',text:'冷たい体のスライムが、小さな花を踏まないように何度も位置を変えている。\n「……花……となりの……」\nリオネル「ユリさんです。寒さに強い草花の世話をされていましたね。」'},
 {id:'garm',name:'墓守 ガルム',place:'墓地',kind:'evacuated',label:'墓守 ガルム',safeText:'「人間も魔物も、ここへ逃げてきた。花を供える場所は、皆が生きて集まる場所にもなれる。」 ガルムは元の姿のまま、避難してきた住民の名を数えている。'},
 {id:'bram',name:'門番補佐 ブラム',place:'北門',kind:'changed',asset:'assets/monsters/006_skeleton/idle1.png',label:'門を見張るスケルトン',text:'スケルトンが門番の腕章を大切に持ち、通りの安全を確かめている。\nひで「ブラムさんも元は魔物です。人間だけに起きる現象ではないんですね。」',safeText:'「アルゼオンたちのおかげで退避できた。まだ戻らない仲間を待っている。」'}
]);
export const ROYAL_CITIZENS700=CIVILIANS700;
function aftermathRows700(e){
 return CIVILIANS700.map(d=>{
  const safe=(d.id==='toma'&&e.support.count>=3)||(d.id==='seren'&&e.outcome==='victory'&&e.support.count>=1)||(d.id==='bram'&&e.support.allies?.some(a=>a.id==='alzeon'));
  return {...d,status:safe?'evacuated':d.kind};
 });
}
function applyRoyalAftermath700(r,l){
 if(l.aftermath)return;
 const rows=aftermathRows700(l.firstEnding),objects=r.exterior.objects;
 // Existing resident positions are authoritative; no new enemy or tile.
 for(const d of rows){if(!objects.some(o=>o.id==='resident659:'+d.id&&o.type==='npc'))throw Error('Missing finale resident '+d.id);}
 l.aftermath={rows:freeze(rows),observed:new Set(),relief:new Set(),located704:new Map(),departureRead:false};
 r.exterior.objects=objects.map(o=>{
  const d=rows.find(x=>o.id==='resident659:'+x.id);if(!d)return o;
  if(d.status==='evacuated')return {...o,royalCitizen700:d.id,royalCitizenStatus700:d.status};
  if(d.status==='missing')return {...o,type:'inspect',kind:'record',label:d.label,royalCitizen700:d.id,royalCitizenStatus700:d.status};
  return {...o,kind:'monster',species659:'slime',label:d.label,royalCitizen700:d.id,royalCitizenStatus700:d.status,royalCitizenAsset700:d.asset};
 });
 r.exterior.royalAftermath700=true;
}
export function royalAftermathJournal700(r){
 const a=r&&sessions.get(r)?.aftermath;if(!a)return null;
 const pending=a.rows.filter(d=>d.status==='changed'&&a.observed.has(d.id)&&!a.relief.has(d.id)).length;
 return {total:a.rows.length,seen:a.observed.size,relief:a.relief.size,pending,departureRead:a.departureRead,rows:a.rows.map(d=>({id:d.id,place:a.located704.get(d.id)??d.place,originalPlace:d.place,seen:a.observed.has(d.id),name:a.observed.has(d.id)?d.name:null,status:a.observed.has(d.id)?(a.located704.has(d.id)?'protected':d.status):null,relief:a.relief.has(d.id)}))};
}
// A discovered refugee is the same individual, not a copy or resurrection.
// The physical present-world trace remains on its original tile.
export function recordRoyalPastCitizen704(r,o){
 const l=r&&sessions.get(r),a=l?.aftermath;
 if(!a?.departureRead||l.active||!r.world?.pastThreshold704||!r.world.objects.includes(o)||r.position?.x!==o.x||r.position?.y!==o.y||!['旧世界・治療所','旧世界・兵舎'].includes(o.pastPlace704))return false;
 const d=a.rows.find(x=>x.id===o.pastCitizen704&&x.status==='missing');if(!d)return false;
 a.observed.add(d.id);a.located704.set(d.id,o.pastPlace704);return true;
}
export function inspectRoyalCitizen700(r,o){
 const l=r&&sessions.get(r),a=l?.aftermath;
 if(!a||r.world!==r.exterior||r.interiorId||!o||!r.exterior.objects.includes(o)||r.position?.x!==o.x||r.position?.y!==o.y)return null;
 const d=a.rows.find(d=>o.id==='resident659:'+d.id&&o.royalCitizen700===d.id);if(!d)return null;
 a.observed.add(d.id);
 if(a.located704.has(d.id))return {ok:true,title:o.label,text:d.text.split('。')[0]+'。\n【市民の記録】'+d.name+'は'+a.located704.get(d.id)+'で生存を確認した。ここにあるのは転移前に残った手掛かり。',art677:'ledger'};
 const detail=d.status==='evacuated'?(d.safeText??(d.id==='toma'?'「守護者さんが、僕とおばあちゃんを逃がしてくれたんだ。」 トマは首飾りの絵を大事そうに持っている。':'「守護者に助けられたんです。……いつか、また広場で歌いたい。」')):a.relief.has(d.id)?d.text+'\n防衛隊へ水と食料の手配が伝わっている。本人の意思を尊重し、今はこの場所で休んでもらう。':d.text;
 return {ok:true,title:o.label,text:detail+'\n【市民の記録】'+d.name+' ／ '+(d.status==='changed'?'姿が変異・生存確認':d.status==='missing'?'行方不明・手掛かり確認':'避難・生存確認'),art677:'ledger'};
}
// Aid does not restore a body, relocate a person or award currency.
export function reportRoyalRelief701(s,r,b){
 const l=r&&sessions.get(r),a=l?.aftermath;
 if(!eligible(s,r,b)||!l?.endingRead||!a||l.active)return {ok:false,added:0};
 const ids=a.rows.filter(d=>d.status==='changed'&&a.observed.has(d.id)&&!a.relief.has(d.id)).map(d=>d.id);
 for(const id of ids)a.relief.add(id);
 return {ok:true,added:ids.length,total:a.relief.size};
}
// Public release scope: Chapter IV stops at this prologue. The existing
// threshold map is a separate authenticated GM prototype, not a release requirement.
// No future-chapter truth or full character reveal belongs in this sequence.
export const CHAPTER_FOUR_PROLOGUE705=freeze([
 {title:'鏡の向こうの救難信号',art:asset('time-rift'),cast:['lionel','myth_hide'],speaker:'ひで',text:'記録鏡に反応があります。こちらから消えた住民の魔力と一致する波形が、向こう側に残っています。まだ、手掛かりは途切れていません。'},
 {title:'失われた名前',art:asset('ruined-city'),cast:['myth_enami','myth_yori'],speaker:'勇者一行',text:'えなみ「姿が変わっても、あの街で暮らしていた人たちです。向こうにいるなら、僕らは会いに行きます。」\nより「うん。帰ってきたら、またみんなで飯を食おう。」'},
 {title:'かつての軍旗',art:asset('time-rift'),cast:['lionel','sairan'],speaker:'サイラーン',text:'鏡に映った旗をよく見せろ。……その紋は、余の軍のものだ。今の軍ではない。滅びる前の、我が軍だ。'},
 {title:'戻らないはずの時間',art:asset('time-rift'),cast:['lionel','myth_hide'],speaker:'リオネル',text:'陛下。記録の中の景色であれば、同じ光景を繰り返すはずです。……ですが、旗の揺れも、灯火の位置も、先ほどとは違います。向こうにも時間が流れているのです。'},
 {title:'帰る道を残して',art:asset('time-rift'),cast:['ionea'],speaker:'原母イオネア',text:'私はこの世界を消しません。あなたたちが歩んだ時間は、そのまま残します。向こう側への道を開きましょう。戻る道も、必ず残します。'},
 {title:'見知らぬ救援者',art:asset('time-rift'),speaker:'記録鏡の声',text:'……境界監視隊より報告。裂け目から流れ着いた者を保護した。種族は不問。生きている者を、すべて城へ運べ。'},
 {title:'見覚えのある門',art:asset('time-rift'),cast:['myth_rion','myth_hide'],speaker:'勇者一行',text:'りおん「おっと、あの城門……オレらが迷宮で見たものと似てるな。」\nひで「似ているというより、同じ造りです。でも、崩れた跡がどこにもありません。」'},
 {title:'聞き覚えのある声',art:asset('time-rift'),speaker:'鏡の向こうの声',text:'「王へ報告を。救援隊の帰還を確認した。次の軍議まで、保護した者たちには静かな寝床を。」'},
 {title:'滅びたはずの世界',art:asset('time-rift'),cast:['lionel','sairan'],speaker:'リオネル',text:'……今の声は……。\n陛下。あちらの城には、まだ誰かがいるのです。\n私たちが、二度と帰れないと思っていた、あの時代に。'},
 {title:'CHAPTER IV — 旧魔王軍の時代',art:asset('time-rift'),speaker:'第4章・序幕',text:'滅びたはずの城に、再び灯がともる。\nそして、閉ざされた王室の奥から、一つの命令が響いた。\n「――客人を、余のもとへ通せ。」',chapterCard705:true}
]);
export function royalDeparturePages700(s,r,b){
 const l=r&&sessions.get(r),a=l?.aftermath;
 if(!eligible(s,r,b)||!l?.endingRead||!a||l.active)return null;
 return CHAPTER_FOUR_PROLOGUE705.map(p=>({...p,...(p.cast?{cast:[...p.cast]}:{})}));
}
export function completeRoyalDeparture700(s,r,b){
 const l=r&&sessions.get(r);
 if(!royalDeparturePages700(s,r,b))return false;
 l.aftermath.departureRead=true;return true;
}

const clamp=(n,min=1,max=1e12)=>Math.max(min,Math.min(max,Math.floor(Number.isFinite(Number(n))?Number(n):min)));
function isolated(s,b){
 return Boolean(b?.preview634===true&&b.city649===true&&s&&s!==b.state&&chapterThreeUnlocked632(s)&&chapterThreeUnlocked632(b.state)&&s.player&&s.player!==b.state.player&&s.inventory&&s.inventory!==b.state.inventory&&Array.isArray(s.party)&&s.party!==b.state.party&&Array.isArray(s.monsters)&&s.monsters!==b.state.monsters&&!s.monsters.some(m=>b.state.monsters?.includes(m))&&Array.isArray(s.equipment)&&s.equipment!==b.state.equipment&&!s.equipment.some(i=>b.state.equipment?.includes(i))&&(!s.magicCircles||s.magicCircles!==b.state.magicCircles));
}
function atCommander(r){
 const o=r?.exterior?.objects?.find(x=>x.id===ROYAL_CAMPAIGN_CONTACT691);
 return Boolean(o&&r.world===r.exterior&&!r.interiorId&&r.defenseBriefed690&&r.position?.x===o.x&&r.position?.y===o.y);
}
function eligible(s,r,b){return (normalChapterThreeDraft706(s,r,b)||isolated(s,b))&&atCommander(r);}
function partyMembers(s){if(!Array.isArray(s?.party)||s.party.length<1||s.party.length>4||new Set(s.party).size!==s.party.length)return [];return s.party.map(id=>s.monsters.find(m=>m.id===id)).filter(Boolean);}
export function royalCampaignStatus691(r){
 const l=r&&sessions.get(r);
 return {active:Boolean(l?.active),stage:l?.active?.stage??0,attempts:l?.attempts??0,wins:l?.wins??0,ending:l?.ending?structuredClone(l.ending):null,endingRead:l?.endingRead===true,firstEndingRead:l?.firstEndingRead===true,firstEnding:l?.firstEnding?structuredClone(l.firstEnding):null,support:l?.active?structuredClone(l.active.support):null};
}
export function canBeginRoyalCampaign691(s,r,b){
 const l=r&&sessions.get(r),party=partyMembers(s);
 return Boolean(eligible(s,r,b)&&!l?.active&&(!l?.ending||l.endingRead)&&party.length===s.party.length&&party.some(m=>m.currentHp>0));
}
function statSnapshot(s,b,statsFor,mpFor,r){
 if(typeof statsFor!=='function'||typeof mpFor!=='function')return null;
 const party=partyMembers(b.state);if(party.length!==b.state.party.length||!party.length)return null;
 const persisted=battleBasis706(r),base=persisted??structuredClone(party),stats=persisted??base.map(statsFor),keys=['hp','atk','matk','def','mdef','spd'];
 if(stats.some(x=>!x||!keys.every(k=>Number.isFinite(x[k])&&x[k]>=0)))return null;
 const sum=k=>stats.reduce((n,x)=>n+clamp(x[k],0),0),avg=k=>sum(k)/base.length;
 return freeze({hp:avg('hp'),partyHp:sum('hp'),atk:avg('atk'),matk:avg('matk'),def:avg('def'),mdef:avg('mdef'),spd:Math.max(...stats.map(x=>x.spd)),mp:Math.max(120,...base.map(persisted?m=>m.mp:mpFor)),level:clamp(base.reduce((n,m)=>n+clamp(m.level,1,99999),0)/base.length,1,99999)});
}
const duel=(stats,skills,element,mp)=>({version:1,stats:{...stats,crit:0,evasion:0,accuracy:105},maxMp:clamp(mp),plus:0,rank:1,affection:0,skills:structuredClone(skills),circleId:'none',circleLevel:0,goldRate:1,affixes:{},signature:null,abyss:{},element});
export function createRoyalStage691(stage,base,support){
 if(!Number.isInteger(stage)||stage<1||stage>6||!base||!support)return null;
 if(stage===6){
  const d=REGIONAL_TRIALS686.royal_king;if(!d)return null;
  const sc=d.scale,stats={hp:clamp(base.partyHp*sc.hp*support.hpRate),atk:clamp(base.atk*sc.atk*support.attackRate),matk:clamp(base.matk*sc.matk*support.attackRate),def:clamp(base.def*sc.def*support.defenseRate,0),mdef:clamp(base.mdef*sc.mdef*support.defenseRate,0),spd:clamp(base.spd*sc.spd)};
  return freeze({title:'最終戦・国王本人',party:[{speciesId:'slime',cityGuardian681:'royal_king',name:d.name,role:d.role,race:d.race,rarity:'神話',level:base.level,customVisualAsset:d.asset,duel:duel(stats,d.skills,d.element,Math.max(220,base.mp*1.5))}]});
 }
 const wave=ROYAL_WAVES691[stage-1],scale=wave.scale;
 const party=wave.roles.map((key,index)=>{const d=roles[key],stats={hp:clamp(base.hp*d.hp*1.7*scale*support.hpRate),atk:clamp(base.atk*d.atk*scale*support.attackRate),matk:clamp(base.matk*d.matk*scale*support.attackRate),def:clamp(base.def*d.def*scale*support.defenseRate,0),mdef:clamp(base.mdef*d.mdef*scale*support.defenseRate,0),spd:clamp(base.spd*d.spd)};
  return {speciesId:'slime',cityGuardian681:d.visual,name:d.name+' '+String.fromCharCode(65+index),role:d.role,race:'human',rarity:'深淵',level:base.level,customVisualAsset:regionalFrameUrl686(d.visual),duel:duel(stats,d.skills,d.element,base.mp)};
 });
 return freeze({title:wave.title,party});
}
export const royalEnemyId691=(stage,index)=>'royal691-'+stage+'-'+index;
function prepare(l,stage){
 const a=l.active,opponent=createRoyalStage691(stage,a.base,a.support);
 if(!opponent)return null;
 const ticket=freeze({guardianId:stage===6?'royal_king':'royal_wave',stage,attempt:a.attempt,defenseSupport690:a.support});
 a.stage=stage;a.pending=ticket;a.opponent=opponent;
 return {ticket,opponent:structuredClone(opponent)};
}
export function beginRoyalCampaign691(s,r,{boot,statsFor,mpFor}={}){
 if(!canBeginRoyalCampaign691(s,r,boot))return null;
 const base=statSnapshot(s,boot,statsFor,mpFor,r);if(!base)return null;
 let l=sessions.get(r);if(!l){l={attempts:0,wins:0,active:null,ending:null,endingRead:false,firstEnding:null};sessions.set(r,l);}
 l.attempts++;l.active={attempt:l.attempts,base,support:freeze(defenseSupport690(r)),stage:0,pending:null,opponent:null};
 r.exterior.royalAttack691=true;
 return prepare(l,1);
}
function authenticBattle(s,r,b,t,battle){
 const l=r&&sessions.get(r),a=l?.active,expected=a?.opponent?.party;
 if(!eligible(s,r,b)||!t||a?.pending!==t||battle?.royalCampaignTicket691!==t||battle.specialBattleType!=='practice450'||battle.resultSettled!==true||!expected||battle.enemies?.length!==expected.length)return false;
 if(!expected.every((e,i)=>{const actual=battle.enemies.find(x=>x.id===royalEnemyId691(t.stage,i));return actual?.cityGuardian681===e.cityGuardian681&&Number.isFinite(actual.hp);}))return false;
 const party=partyMembers(s);
 return party.length===s.party.length&&battle.party?.length===party.length&&party.every(m=>battle.party.includes(m)&&Number.isFinite(m.currentHp));
}
export function cancelRoyalCampaign691(s,r,t,{boot}={}){
 const l=r&&sessions.get(r);
 if(!eligible(s,r,boot)||!t||l?.active?.pending!==t)return false;
 l.active=null;r.exterior.royalAttack691=false;return true;
}
export function settleRoyalCampaign691(s,r,t,battle,result,{boot}={}){
 if(!authenticBattle(s,r,boot,t,battle)||!['勝利','敗北','撤退','引き分け'].includes(result))return {ok:false};
 const l=sessions.get(r),a=l.active,living=battle.party.some(m=>m.currentHp>0);
 if(result==='勝利'&&(!living||battle.enemies.some(e=>e.hp>0)))return {ok:false};
 if(result==='敗北'&&living)return {ok:false};
 if(result==='撤退'){l.active=null;r.exterior.royalAttack691=false;return {ok:true,retreated:true};}
 a.pending=null;
 if(result==='勝利'&&t.stage<6){const next=prepare(l,t.stage+1);return {ok:true,next};}
 const outcome=result==='勝利'?'victory':'defeat',ending=freeze({outcome,stage:t.stage,attempt:t.attempt,support:a.support});
 l.ending=ending;l.endingRead=false;l.firstEnding??=ending;if(outcome==='victory')l.wins++;l.active=null;
 applyRoyalAftermath700(r,l);
 return {ok:true,ending:structuredClone(ending)};
}
export function royalEndingPages691(s,r,b,{original=false}={}){
 const l=r&&sessions.get(r),e=original?l?.firstEnding:l?.ending;if(!eligible(s,r,b)||!e||l.active)return null;
 const won=e.outcome==='victory',support=e.support.count,location=e.stage===6?'国王本人との決戦':'国王軍第'+e.stage+'部隊',replay=e.attempt!==l.firstEnding.attempt;
 if(replay)return [
  {title:won?'王冠の落日':'敗れた戦線',art:asset('ruined-city'),speaker:'戦闘の記録',text:(won?'六連戦を突破した。':location+'で戦いを終えた。')+' これは模擬再戦の結果です。最初の終幕、市民の所在、救出の記録は書き換わりません。'},
  {title:'再戦の記録',art:asset('royal-standard'),speaker:'防衛隊長',text:'今回の守護者援軍は '+support+'/5。街の調査と次章への導入は、最初の歴史に沿って続けられる。'}
 ];
 return [
  {title:won?'王冠の落日':'敗れた戦線',art:asset('ruined-city'),speaker:'語り',text:won?'国王は倒れた。だが王冠から放たれた白い光は、剣を止めた後も街を包んでいた。':'戦線は崩れた。'+location+'で部隊は力尽きた。防衛隊が退路を確保する間、王冠から放たれた白い光が街へ広がっていく。'},
  {title:'守り抜いた命',art:asset('ruined-city'),cast:['myth_enami','myth_yori','myth_hide','myth_rion'],speaker:'勇者一行',text:(support?'温存した'+support+'体の守護者が住民の避難を支えた。':'守護者の援軍がなく、防衛隊と住民は自力で避難した。')+' まだ戻らない者がいる。名前を一人ずつ確かめよう。'},
  {title:'王冠の記憶',art:asset('ruined-city'),cast:['lionel','sairan'],speaker:'サイラーン',text:'リオネル、記録鏡をあの光へ向けろ。……忘れるものか。余の世界が滅んだ夜にも、同じ魔力を感じた。'},
  {title:'静まり返った街',art:asset('ruined-city'),cast:['myth_rion','myth_yori'],speaker:'りおん',text:'……おかしい。店の前に人がおらん。足跡が途中で消えてる。より、あそこに小さい魔物がおるぞ。'},
  {title:'祈りを忘れない者',art:asset('ruined-city'),cast:['myth_enami','lionel'],speaker:'リオネル',text:'あのスライムは、教会へ向かって祈っています。……ノアの魔力です。姿が変わっているだけで、まだここに生きています。'},
  {title:'最弱の器',art:asset('ruined-city'),cast:['lionel','myth_hide'],speaker:'リオネル',text:'私も、新世界に入るため力と姿を封じ、スライムの器を選びました。ですが、この方たちは選んでいない。王冠の不完全な力が、無理やり存在の形を変えたのでしょう。'},
  {title:'消えた足跡',art:asset('ruined-city'),cast:['myth_hide','myth_enami'],speaker:'ひで',text:'魔力の痕跡が裂け目の先へ続いています。姿が変わった人と、行方の分からない人がいる。まだ亡くなったとは決められません。'},
  {title:'閉じない世界',art:asset('time-rift'),cast:['ionea'],speaker:'原母イオネア',text:'かつての私なら、起きたことを消そうとしたでしょう。でも、それでは皆さんが選んだ明日まで奪ってしまう。今度は道を開くだけです。'},
  {title:'向こう側からの反応',art:asset('time-rift'),cast:['lionel','sairan'],speaker:'リオネル',text:'記録鏡の先に、リオネルとサイラーンが知る古い軍旗の反応がございます。……まさか、あの時代へ通じているのですか。'},
  {title:'名前を、記録する',art:asset('ruined-city'),speaker:'防衛隊長',text:'街を歩き、変わってしまった住民と行方不明者の手掛かりを冒険手帳へ記録しよう。調査は任意。準備ができたら中央広場の私に話してくれ。記録鏡から第4章への導入を確認できる。'}
 ];
}
export function completeRoyalEnding691(s,r,b){
 const l=r&&sessions.get(r);
 if(!eligible(s,r,b)||!l?.ending||l.active)return false;
 l.endingRead=true;l.firstEndingRead=true;r.exterior.royalAttack691=false;return true;
}

export function exportRoyalCampaign706(run){
 const l=sessions.get(run);if(!l)return null;
 require706(!l.aftermath?.located704.size,'GM-only citizen relocation is not a normal checkpoint');
 const ending=e=>e?{outcome:e.outcome,stage:e.stage,attempt:e.attempt,support:e.support.allies.map(x=>x.id)}:null;
 return {attempts:l.attempts,wins:l.wins,ending:ending(l.ending),firstEnding:ending(l.firstEnding),endingRead:l.endingRead===true,firstEndingRead:l.firstEndingRead===true,
  aftermath:l.aftermath?{observed:[...l.aftermath.observed],relief:[...l.aftermath.relief],departureRead:l.aftermath.departureRead}:null};
}
export function restoreRoyalCampaign706(run,data){
 if(data===null)return;
 object706(data,['attempts','wins','ending','firstEnding','endingRead','firstEndingRead','aftermath']);
 const attempts=int706(data.attempts),wins=int706(data.wins,0,attempts);
 const readEnding=e=>{
  if(e===null)return null;object706(e,['outcome','stage','attempt','support']);
  const outcome=enum706(e.outcome,['victory','defeat']),stage=int706(e.stage,1,6);
  require706(outcome!=='victory'||stage===6);
  return freeze({outcome,stage,attempt:int706(e.attempt,1,attempts),support:defenseSupportFromIds706(e.support)});
 };
 const ending=readEnding(data.ending),firstEnding=readEnding(data.firstEnding);
 const l={attempts,wins,active:null,ending,firstEnding,endingRead:bool706(data.endingRead),firstEndingRead:bool706(data.firstEndingRead)};
 require706(Boolean(ending)===Boolean(firstEnding)&&Boolean(firstEnding)===Boolean(data.aftermath));
 require706(!l.endingRead||l.firstEndingRead);require706(!l.firstEndingRead||firstEnding);
 require706(!firstEnding||firstEnding.attempt<=ending.attempt);
 require706(!firstEnding||firstEnding.attempt!==ending.attempt||JSON.stringify(firstEnding)===JSON.stringify(ending));
 require706(wins===0?(!ending||ending.outcome!=='victory'&&firstEnding.outcome!=='victory'):Boolean(ending));
 if(firstEnding){
  applyRoyalAftermath700(run,l);const a=l.aftermath,v=object706(data.aftermath,['observed','relief','departureRead']);
  a.observed=new Set(ids706(v.observed,a.rows.map(d=>d.id)));
  a.relief=new Set(ids706(v.relief,a.rows.filter(d=>d.status==='changed'&&a.observed.has(d.id)).map(d=>d.id)));
  a.departureRead=bool706(v.departureRead);require706(!a.departureRead||l.firstEndingRead);
 }
 run.exterior.royalAttack691=false;sessions.set(run,l);
}
