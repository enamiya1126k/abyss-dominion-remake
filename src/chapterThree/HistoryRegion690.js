import {normalChapterThreeDraft706,regionData706,decodeRegion706,require706} from './ChapterThreeSaveCodec706.js';
import {polishRegionalWorld697} from './RegionalCityPolish697.js';
// GM-only old capital; independent of other regions and ordinary saves.
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
import {chapterThreeGearLevel713,regionalTrialStatus686,regionalTrialRecord686} from './RegionalTrials686.js';

const deepFreeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const x of Object.values(v))deepFreeze(x);Object.freeze(v);}return v;};
export const VALDIA690=deepFreeze({id:'valdia',name:'古王都ヴァルディア',route:'historic_road',guardian:'alzeon'});
export const HISTORY_ROOMS690=deepFreeze({sanctuary:'騎士団工房',memorial:'古王都記念館',inn:'灯火の宿'});
export const HISTORY_DISCOVERIES690=deepFreeze({'valdia:crest':'騎士団の紋章','valdia:epitaph':'追悼の墓碑','valdia:chronicle':'旧王都年代記','valdia:reconcile':'騎士の誓いの復元'});
export const HISTORY_CIRCLE690='ch3_alzeon_remembrance690';
const asset=id=>'assets/chapter-three/valdia690/'+id+'.svg';
const affix=(id,value)=>({id,value,quality:'legendary',locked:false});
export const HISTORY_REWARDS690=deepFreeze({
 sword:{name:'忘却の聖騎士の誓光剣',slot:'weapon',weaponType:'sword',stats:{atk:155,matk:55,spd:20},affixes:[affix('atkPct',15),affix('lightDamage',20),affix('critDamage',35),affix('bossDamage',18)],visualAsset:'assets/chapter-three/valdia690/sword.webp'},
 remembrance:{name:'忘却の聖騎士・誓光の追憶陣',circleId:HISTORY_CIRCLE690,visualAsset:'assets/chapter-three/valdia690/circle.webp'},
 armor:{name:'忘却の聖騎士の白銀鎧',slot:'armor',stats:{hp:170,def:75,mdef:75},affixes:[affix('hpPct',18),affix('defPct',15),affix('mdefPct',15),affix('damageReduction',10)],visualAsset:'assets/chapter-three/valdia690/armor.webp'}
});
const quests=deepFreeze({
 sword:{title:'忘れられた騎士の武具',room:'sanctuary',npc:'valdia:armorer',needs:['valdia:crest','valdia:epitaph']},
 remembrance:{title:'民を守る誓い',room:'memorial',npc:'valdia:historian',needs:['valdia:chronicle','valdia:reconcile']}
});
const ledger=new WeakMap(),same=(a,b)=>Boolean(a&&b&&a.x===b.x&&a.y===b.y),roomId=k=>'valdia-'+k,hidden='valdia:sealed-cache';
const grid=(cols,rows,f)=>Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>f(x,y)));
function shape(cols,rows,indoors=false){
 const tiles=grid(cols,rows,(x,y)=>x===0||y===0||x===cols-1||y===rows-1?1:0);
 return {cols,rows,tiles,terrain:grid(cols,rows,(x,y)=>tiles[y][x]?'wall':indoors?'wood':'stone'),region690:'valdia',indoors,buildings:[],objects:[],historyOpened690:false,theme:{id:'city-aurecia649',name:VALDIA690.name,accent:'#d2ae68',variant:0,minimapWall:'#635247',minimapFloor:'#c2a780',dark:'#392f27',light:'#ead2a1',floor:'#b49b74',wall:'#645343'},chapterTwo:true,sectionPortals:[],sections:[],bosses:[],chests:[],campaignKeys:[],enemies:[],decorations:[],exit:{x:0,y:0,active:false,locked:true},hotSpring:{x:0,y:0,active:false,hidden:true},shop:null};
}
function add(w,o){
 if(w.tiles[o.y]?.[o.x]!==0||same(w.start,o)||w.objects.some(v=>same(v,o)||v.id===o.id))throw Error('Invalid Valdia contact '+o.id);
 w.objects.push(o);return o;
}
function building(w,b){
 for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++){
  if(w.tiles[y]?.[x]!==0||w.objects.some(o=>o.x===x&&o.y===y)||same(w.start,{x,y}))throw Error('Valdia building collision '+b.id);
  w.tiles[y][x]=1;
 }
 w.buildings.push(b);return b;
}
function npc(w,id,label,x,y,role,text,kind='human'){return add(w,{id,type:'npc',label,text,x,y,kind,species659:kind==='monster'?'horned':'human',role659:role,look659:(x+y)%8});}
function inspect(w,id,label,x,y,kind,text){return add(w,{id,type:'inspect',label,text,x,y,kind});}
export function createValdiaWorld690(){
 const w=shape(46,42);w.start={x:23,y:39};
 // South entrance and ruined avenues. A two-tile-thick northern seal blocks the royal district.
 for(let y=1;y<w.rows-1;y++)for(let x=1;x<w.cols-1;x++){
  if(y===14||y===15){w.tiles[y][x]=1;w.terrain[y][x]=x>=22&&x<=24?'mine_gate':'rock';}
  else w.terrain[y][x]=x>=21&&x<=25?'plaza':(y<14?'stone':(y>=19&&y<=34?'stone':'grass'));
 }
 for(const [key,x,y,kind] of [['sanctuary',7,20,'armory'],['memorial',31,20,'memorial'],['inn',7,31,'inn']]){
  const id=roomId(key),b=building(w,{id,x,y,w:6,h:5,kind,variant:0,label:HISTORY_ROOMS690[key],historyFacade690:key});
  b.door=add(w,{id:'door:'+id,type:'door',district:id,label:b.label,x:x+3,y:y+5});
 }
 for(const [id,x,y,bw,bh,kind] of [['ruin-a',4,17,3,2,'crates'],['ruin-b',15,19,3,2,'memorial'],['ruin-c',28,29,3,2,'memorial'],['ruin-d',39,30,3,2,'crates'],['ruin-e',5,5,4,3,'memorial'],['ruin-f',34,5,5,3,'memorial'],['lamp-a',20,18,1,1,'lamp'],['lamp-b',26,18,1,1,'lamp'],['lamp-c',20,36,1,1,'lamp'],['lamp-d',26,36,1,1,'lamp'],['bench-a',16,32,2,1,'bench']])building(w,{id:'valdia:'+id,x,y,w:bw,h:bh,kind,variant:0});
 add(w,{id:'exit:valdia',type:'exit',label:'アウレシアへ戻る',district:'inn',x:23,y:40,kind:'exit'});
 npc(w,'valdia:guide','古王都の案内人',23,35,'traveler','ここはかつての王都。今は人間と魔物が共に遺構を守っている。北の王宮跡は封印されている。');
 npc(w,'valdia:merchant','鎧を修繕する魔物',16,27,'smith','古い騎士団の紋章と墓碑を調べてほしい。騎士の武器を再現できるかもしれない。','monster');
 npc(w,'valdia:scrivener','遺構の研究者',30,34,'scholar','記念館に歴史の原本がある。紋章と墓碑の記録を照らし合わせれば、王宮跡の封印が解ける。');
 npc(w,'valdia:warden','王宮跡の監視兵',23,17,'guard','北の王宮跡では騎士の亡霊が暴走している。封印の解除は任意だ。');
 inspect(w,'valdia:crest',HISTORY_DISCOVERIES690['valdia:crest'],5,28,'record','古い騎士団の紋章に、民を守る誓いが刻まれていた。');
 inspect(w,'valdia:epitaph',HISTORY_DISCOVERIES690['valdia:epitaph'],39,27,'record','墓碑には、人間と魔物が共に戦った記録が残る。');
 add(w,{id:'valdia:boss-wraith',type:'gate',label:'廃王の残影レグナス',text:'北の王宮跡に残る、戦いを終えられない亡霊。討伐は任意。',x:23,y:6,kind:'guardian'});
 return polishRegionalWorld697(w,'valdia');
}
export function createValdiaRoom690(key){
 if(!Object.hasOwn(HISTORY_ROOMS690,key))return null;
 const w=shape(19,16,true);w.interiorId=roomId(key);w.start={x:9,y:12};
 const sets={sanctuary:[[2,2,5,3,'weaponrack'],[12,2,5,2,'crates'],[2,8,5,2,'counter'],[13,9,3,2,'table']],memorial:[[2,2,5,2,'shelf'],[12,2,5,2,'shelf'],[7,7,5,2,'altar'],[2,10,4,1,'table']],inn:[[2,2,4,3,'bed'],[13,2,4,3,'bed'],[2,8,5,2,'counter'],[13,9,3,2,'table']]};
 for(const [x,y,bw,bh,kind] of sets[key])building(w,{id:w.interiorId+':'+kind+':'+x+':'+y,kind,x,y,w:bw,h:bh,room658:w.interiorId,variant:0});
 if(key==='sanctuary')npc(w,'valdia:armorer','騎士団工房の守り手',9,5,'smith','紋章と墓碑の記録を集めてくれ。忘却の聖騎士の剣を再現できる。');
 if(key==='memorial'){
  npc(w,'valdia:historian','古王都記念館の学芸員',9,4,'scholar','年代記を読み、祭壇で紋章と墓碑の記録を照合してほしい。');
  inspect(w,'valdia:chronicle',HISTORY_DISCOVERIES690['valdia:chronicle'],3,5,'record','騎士団の誓いと民を守った戦いの記録を読んだ。');
  inspect(w,'valdia:reconcile','誓約の祭壇',14,6,'record','記録を照合し、旧騎士団の誓いを復元した。北の王宮跡への封印が解除された。');
 }
 if(key==='inn')npc(w,'valdia:innkeeper','灯火の宿の主人',9,5,'tavern','消耗した部隊を休ませていきなさい。ここでは無料だよ。');
 add(w,{id:'exit:'+w.interiorId,type:'exit',district:key==='memorial'?'memorial':'inn',label:'古王都へ戻る',x:9,y:14,kind:'exit'});return polishRegionalWorld697(w,'valdia');
}
export function historyActive690(run){const l=run&&ledger.get(run);return Boolean(l?.active&&run.world===(l.room?l.rooms[l.room]:l.world)&&run.interiorId==null);}
export function historyRecord690(run){const l=run&&ledger.get(run);return {active:historyActive690(run),visits:l?.visits??0,room:l?.room??null,discoveries:[...(l?.discoveries??[])],entered:[...(l?.entered??[])],quests:{...(l?.quests??{})},claimed:[...(l?.claimed??[])],reconciled:l?.discoveries.includes('valdia:reconcile')??false};}
export function historyContext690(run,overview=false){if(!historyActive690(run))return null;const l=ledger.get(run);return {world:overview?l.world:run.world,room:!overview&&l.room?roomId(l.room):null,position:overview&&l.room?l.returnPoint:run.position,title:!overview&&l.room?HISTORY_ROOMS690[l.room]:VALDIA690.name};}
function allowed(s,r,b){
 if(normalChapterThreeDraft706(s,r,b))return true;
 return Boolean(s&&r&&b?.preview634===true&&b.city649===true&&chapterThreeUnlocked632(s)&&chapterThreeUnlocked632(b.state)&&s!==b.state&&s.player&&s.player!==b.state.player&&s.inventory&&s.inventory!==b.state.inventory&&Array.isArray(s.party)&&s.party!==b.state.party&&Array.isArray(s.monsters)&&s.monsters!==b.state.monsters&&!s.monsters.some(m=>b.state.monsters?.includes(m))&&Array.isArray(s.equipment)&&s.equipment!==b.state.equipment&&!s.equipment.some(i=>b.state.equipment?.includes(i))&&(!s.magicCircles||s.magicCircles!==b.state.magicCircles));
}
export function enterHistory690(s,r,b){
 if(!allowed(s,r,b)||historyActive690(r)||regionalTrialStatus686(s,r,b,VALDIA690.guardian).status!=='cleared')return false;
 let l=ledger.get(r);if(!l){l={active:false,world:createValdiaWorld690(),rooms:{},room:null,returnPoint:null,visits:0,discoveries:[],entered:[],quests:{},claimed:[],hiddenRevealed:false};ledger.set(r,l);}
 l.active=true;l.visits++;l.room=null;r.world=l.world;r.room=0;r.position={...l.world.start};return true;
}
const ready=(l,id)=>l.quests[id]==='accepted'&&quests[id].needs.every(k=>l.discoveries.includes(k));
const reconcilePrereqs=['valdia:crest','valdia:epitaph','valdia:chronicle'];
function reveal(l){
 if(l.hiddenRevealed||!Object.keys(HISTORY_DISCOVERIES690).every(k=>l.discoveries.includes(k)))return false;
 add(l.world,{id:hidden,type:'inspect',label:'騎士団の封印箱',text:'民を守る騎士団の紋章を刻んだ古い箱を発見した。',x:41,y:10,kind:'garden_cache'});l.hiddenRevealed=true;return true;
}
export function historyInteract690(run,requested){
 if(!historyActive690(run)||!regionalTrialRecord686(run,VALDIA690.guardian).cleared)return {ok:false};
 const l=ledger.get(run),o=run.world.objects.find(v=>v.id===requested?.id);if(!o||!same(run.position,o))return {ok:false};
 if(o.type==='door'&&!l.room){
  const key=Object.keys(HISTORY_ROOMS690).find(k=>'door:'+roomId(k)===o.id),p={x:o.x,y:o.y+1};if(!key||l.world.tiles[p.y]?.[p.x]!==0)return {ok:false};
  l.rooms[key]??=createValdiaRoom690(key);l.room=key;l.returnPoint=p;if(!l.entered.includes(key))l.entered.push(key);run.world=l.rooms[key];run.room=1;run.position={...run.world.start};return {ok:true,transition:true};
 }
 if(l.room&&o.id==='exit:'+roomId(l.room)){
  const p=l.returnPoint;if(!p||l.world.tiles[p.y]?.[p.x]!==0)return {ok:false};l.room=null;l.returnPoint=null;run.world=l.world;run.room=0;run.position={...p};return {ok:true,transition:true};
 }
 if(!l.room&&o.id==='exit:valdia'){
  const gate=run.exterior.objects.find(v=>v.id==='gate:historic_road'),p=gate&&{x:gate.x,y:gate.y+1};if(!p||run.exterior.tiles[p.y]?.[p.x]!==0)return {ok:false};
  l.active=false;run.world=run.exterior;run.room=0;run.position=p;return {ok:true,transition:true};
 }
 if(o.id==='valdia:boss-wraith'&&!l.room&&l.world.historyOpened690){l.bossHint690=true;return {ok:true,title:o.label,text:o.text,guardian681:'valdia_wraith',required679:false};}
 if(o.id===hidden)return {ok:l.hiddenRevealed,title:o.label,text:l.claimed.includes('armor')?'箱はすでに開けた。':o.text,...(!l.claimed.includes('armor')&&l.hiddenRevealed?{historyReward690:'armor',art677:'medallion',required679:true}:{})};
 if(o.type==='inspect'){
  if(!Object.hasOwn(HISTORY_DISCOVERIES690,o.id))return {ok:false};
  if(o.id==='valdia:reconcile'&&!reconcilePrereqs.every(k=>l.discoveries.includes(k)))return {ok:true,title:o.label,text:'復元に必要な記録が足りない：'+reconcilePrereqs.filter(k=>!l.discoveries.includes(k)).map(k=>HISTORY_DISCOVERIES690[k]).join('、')};
  const first=!l.discoveries.includes(o.id);if(first)l.discoveries.push(o.id);
  if(o.id==='valdia:reconcile'){for(let x=22;x<=24;x++)for(let y=14;y<=15;y++){l.world.tiles[y][x]=0;l.world.terrain[y][x]='plaza';}l.world.historyOpened690=true;}
  const opened=reveal(l);
  return {ok:true,title:o.label,text:o.text+(first?'\n【ヴァルディア・発見記録】':'')+(opened?'\n王宮跡で古い紋章が光った。':''),required679:first};
 }
 if(o.type==='npc'){
  const id=Object.keys(quests).find(k=>quests[k].npc===o.id);
  if(id){const q=quests[id];if(l.claimed.includes(id))return {ok:true,title:o.label,text:'騎士の誓いを、仲間のために使ってくれ。'};
   if(!l.quests[id]){l.quests[id]='accepted';return {ok:true,title:o.label,text:o.text+'\n【依頼更新】'+q.title+'\n報酬：'+HISTORY_REWARDS690[id].name,required679:true,art677:'ledger'};}
   if(ready(l,id))return {ok:true,title:o.label,text:'必要な記録が揃った。聖騎士の力を授けよう。',historyReward690:id,required679:true,art677:'ledger'};
   return {ok:true,title:o.label,text:'未確認：'+q.needs.filter(k=>!l.discoveries.includes(k)).map(k=>HISTORY_DISCOVERIES690[k]).join('、')};
  }
  if(o.id==='valdia:warden'){l.bossHint690=true;return {ok:true,title:o.label,text:o.text+'\n【任意依頼】王宮跡の亡霊を鎮める。',required679:true};}
  return {ok:true,title:o.label,text:o.text,...(o.id==='valdia:innkeeper'?{historyRest690:true}:{})};
 }
 return {ok:false};
}
function remaining(l,q){const out=q.needs.filter(k=>!l.discoveries.includes(k));if(out.includes('valdia:reconcile'))return [...new Set([...out.filter(k=>k!=='valdia:reconcile'),...reconcilePrereqs.filter(k=>!l.discoveries.includes(k)),...(reconcilePrereqs.every(k=>l.discoveries.includes(k))?['valdia:reconcile']:[])])];return out;}
export function historyDestinations690(run){
 if(!historyActive690(run))return [];const l=ledger.get(run),out=[{id:'return-aurecia',kind:'side',title:'アウレシアへ戻る（任意）',target:'exit:valdia',room:null}];
 const room=k=>['valdia:chronicle','valdia:reconcile'].includes(k)?roomId('memorial'):null;
 if(l.bossHint690&&!regionalTrialRecord686(run,'valdia_wraith').cleared){
  if(l.world.historyOpened690)out.push({id:'valdia-wraith',kind:'side',title:'任意・廃王の残影レグナス',target:'valdia:boss-wraith',room:null});
  else for(const k of remaining(l,{needs:['valdia:reconcile']}))out.push({id:'valdia-wraith',kind:'side',title:HISTORY_DISCOVERIES690[k],target:k,room:room(k)});
 }
 for(const [id,q] of Object.entries(quests)){
  if(l.quests[id]!=='accepted')continue;
  if(ready(l,id))out.push({id:'valdia-'+id,kind:'side',title:q.title+'・報告',target:q.npc,room:roomId(q.room)});
  else for(const k of remaining(l,q))out.push({id:'valdia-'+id,kind:'side',title:HISTORY_DISCOVERIES690[k],target:k,room:room(k)});
 }
 return out;
}
export function historyJournal690(run){
 const l=run&&ledger.get(run);if(!l)return null;const active=[],complete=[];
 for(const [id,q] of Object.entries(quests)){
  if(l.claimed.includes(id))complete.push({id:'valdia-'+id,title:q.title,next:'完了・'+HISTORY_REWARDS690[id].name,art:'ledger'});
  else if(l.quests[id]==='accepted')active.push({id:'valdia-'+id,title:q.title,next:(ready(l,id)?HISTORY_ROOMS690[q.room]+'へ報告':remaining(l,q).map(k=>HISTORY_DISCOVERIES690[k]).join('、')+'を確認')+'\n報酬：'+HISTORY_REWARDS690[id].name,art:'ledger'});
 }
 if(l.bossHint690){const v=regionalTrialRecord686(run,'valdia_wraith');(v.cleared?complete:active).push({id:'valdia-wraith',title:'廃王の残影レグナスの討伐',next:v.cleared?(v.rewarded?'討伐・報酬獲得':'討伐済み・現地で報酬受領可能'):'騎士の誓いを復元し王宮跡へ挑戦（任意）',art:'ledger'});}
 if(l.claimed.includes('armor'))complete.push({id:'valdia-armor',title:'騎士団の封印箱',next:'発見済み・'+HISTORY_REWARDS690.armor.name,art:'medallion'});
 return {active,complete,discoveries:l.discoveries.map(id=>({id,title:HISTORY_DISCOVERIES690[id],place:VALDIA690.name,art:'ledger'})),entered:l.entered.length,visits:l.visits,claimed:[...l.claimed]};
}
export function claimHistoryReward690(s,r,b,id,{createEquipment,createMagicCircleInstance,equipmentLimit=500}={}){
 const fail=reason=>({ok:false,reason});
 if(!allowed(s,r,b)||!historyActive690(r)||!regionalTrialRecord686(r,VALDIA690.guardian).cleared||!Object.hasOwn(HISTORY_REWARDS690,id))return fail('locked');
 const l=ledger.get(r),d=HISTORY_REWARDS690[id];if(l.claimed.includes(id))return fail('claimed');
 const o=r.world.objects.find(v=>v.id===(id==='armor'?hidden:quests[id].npc));
 if(!same(r.position,o)||(id==='armor'?l.room||!l.hiddenRevealed:l.room!==quests[id].room||!ready(l,id)))return fail('contact');
 const receipt={ok:true,name:d.name,visualAsset:d.visualAsset};
 if(d.circleId){
  if(typeof createMagicCircleInstance!=='function'||s.magicCircles?.instances?.some(i=>i.circleId===d.circleId&&i.source!=='guardianSummon702'))return fail('conflict');
  const item=createMagicCircleInstance(s,d.circleId,{level:1,source:'valdia690',locked:true,favorite:true});
  if(!item||item.circleId!==d.circleId||!s.magicCircles?.instances?.some(i=>i.instanceId===item.instanceId))return fail('invalid');s.magicCircles.unlocked[d.circleId]=true;
 }else{
  if(s.equipment.length>=equipmentLimit)return fail('full');
  if(typeof createEquipment!=='function'||s.equipment.some(i=>i.historyReward690===id))return fail('conflict');
  const members=s.party.map(id=>s.monsters.find(m=>m.id===id)).filter(Boolean);if(!members.length)return fail('invalid');
  const level=chapterThreeGearLevel713(members);
  const item=createEquipment(d.slot,{rarity:'深淵',base:{name:d.name,stats:{...d.stats},...(d.weaponType?{weaponType:d.weaponType}:{})},weaponType:d.weaponType,ruleOverrides:{unsellable:true,...(d.slot==='armor'?{subslot:'armorBody'}:{})},affixes:structuredClone(d.affixes)});
  if(!item?.id||item.name!==d.name||item.slot!==d.slot||s.equipment.some(i=>i.id===item.id))return fail('invalid');
  Object.assign(item,{level,historyReward690:id,visualAsset:d.visualAsset,locked:true,favorite:true,equippedBy:null});s.equipment.push(item);receipt.level=level;
 }
 l.claimed.push(id);if(id!=='armor')l.quests[id]='complete';return receipt;
}
export function historyRestAllowed690(s,r,b){const l=r&&ledger.get(r);return Boolean(allowed(s,r,b)&&historyActive690(r)&&l.room==='inn'&&same(r.position,r.world.objects.find(o=>o.id==='valdia:innkeeper')));}

export function exportHistory706(run){return regionData706(ledger.get(run),'bossHint690');}
export function restoreHistory706(run,data){
 if(data===null)return null;
 require706(regionalTrialRecord686(run,'alzeon').cleared,'Region locked');
 const l=decodeRegion706(data,{rooms:HISTORY_ROOMS690,discoveries:HISTORY_DISCOVERIES690,rewards:HISTORY_REWARDS690,quests,prerequisites:[['valdia:reconcile',reconcilePrereqs]],world:createValdiaWorld690(),makeRoom:createValdiaRoom690,region:'valdia',restoreGeometry:l=>{if(l.discoveries.includes('valdia:reconcile')){for(let x=22;x<=24;x++)for(let y=14;y<=15;y++){l.world.tiles[y][x]=0;l.world.terrain[y][x]='plaza';}l.world.historyOpened690=true;}},reveal:reveal,bossHint:'bossHint690'});
 ledger.set(run,l);
 return {world:l.world,room:l.room,active:l.active,activeWorld:l.room?l.rooms[l.room]:l.world};
}
