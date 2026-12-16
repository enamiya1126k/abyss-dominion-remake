import {normalChapterThreeDraft706,regionData706,decodeRegion706,require706} from './ChapterThreeSaveCodec706.js';
import {polishRegionalWorld697} from './RegionalCityPolish697.js';
// GM-only coastal exploration. No writes to the original save, server or
// ordinary Chapter I/II progression. Independent of Filnea and its quest ledger.
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
import {chapterThreeGearLevel713,regionalTrialRecord686,regionalTrialStatus686,REGIONAL_TRIALS686} from './RegionalTrials686.js';
const freeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
export const RIVERIA687=freeze({id:'riveria',name:'港湾都市リヴェリア',route:'harbor_road'});
export const RIVERIA_ROOMS687=freeze({shipyard:'潮鋼の造船工房',lighthouse:'蒼潮の灯台',inn:'潮風亭'});
export const RIVERIA_DISCOVERIES687=freeze({'riveria:cargo':'漂着した積荷','riveria:tide-mark':'古い潮位標','riveria:chart':'航海図の記録','riveria:beacon':'灯台の再点灯'});
export const RIVERIA_CIRCLE687='ch3_nerevas_tide687';
const asset=id=>'assets/chapter-three/riveria687/'+id+'.svg';
const affix=(id,value)=>({id,value,quality:'legendary',locked:false});
export const RIVERIA_REWARDS687=freeze({
 trident:{name:'蒼海竜の潮牙槍',slot:'weapon',weaponType:'spear',stats:{atk:80,matk:75,spd:15},affixes:[affix('atkPct',15),affix('waterDamage',20),affix('critRate',9),affix('bossDamage',18)],visualAsset:'assets/chapter-three/riveria687/trident.webp'},
 tide:{name:'蒼海竜・逆潮の奔流陣',circleId:RIVERIA_CIRCLE687,visualAsset:'assets/chapter-three/riveria687/circle.webp'},
 scale:{name:'蒼海竜の潮鱗鎧',slot:'armor',stats:{hp:140,def:52,mdef:68},affixes:[affix('hpPct',18),affix('damageReduction',10),affix('spdPct',14),affix('mpCostReduction',12)],visualAsset:'assets/chapter-three/riveria687/armor.webp'}
});
const quests=freeze({
 trident:{title:'海に流された積荷',room:'shipyard',npc:'riveria:shipwright',needs:['riveria:cargo','riveria:tide-mark'],art:'ledger'},
 tide:{title:'蒼潮の灯をもう一度',room:'lighthouse',npc:'riveria:lighthouse-keeper',needs:['riveria:chart','riveria:beacon'],art:'water'}
});
const ledgers=new WeakMap(),same=(a,b)=>Boolean(a&&b&&a.x===b.x&&a.y===b.y),roomId=k=>'riveria-'+k,hidden='riveria:sunken-cache';
const grid=(cols,rows,fn)=>Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>fn(x,y)));
function shape(cols,rows,indoors=false){
 const tiles=grid(cols,rows,(x,y)=>x===0||y===0||x===cols-1||y===rows-1?1:0),terrain=grid(cols,rows,(x,y)=>tiles[y][x]?'wall':indoors?'wood':'road');
 return {cols,rows,tiles,terrain,region687:RIVERIA687.id,indoors,buildings:[],objects:[],theme:{id:'city-aurecia649',name:RIVERIA687.name,accent:'#81bdc5',variant:0,minimapWall:'#34495c',minimapFloor:'#b2a184',dark:'#243a46',light:'#dbd0ae',floor:'#aa9570',wall:'#534739'},chapterTwo:true,sectionPortals:[],sections:[],bosses:[],chests:[],campaignKeys:[],enemies:[],decorations:[],exit:{x:0,y:0,active:false,locked:true},hotSpring:{x:0,y:0,active:false,hidden:true},shop:null};
}
function add(w,o){
 if(w.tiles[o.y]?.[o.x]!==0||same(w.start,o)||w.objects.some(v=>same(v,o)))throw Error('Invalid Riveria contact '+o.id);
 w.objects.push(o);return o;
}
function building(w,b){
 for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++){if(w.tiles[y]?.[x]!==0)throw Error('Riveria building collision '+b.id);w.tiles[y][x]=1;}
 w.buildings.push(b);return b;
}
function npc(w,id,label,x,y,role,text,kind='human'){return add(w,{id,type:'npc',label,text,x,y,kind,species659:kind==='monster'?'beast':'human',role659:role,look659:(x+y)%8});}
function inspect(w,id,label,x,y,kind,text){return add(w,{id,type:'inspect',label,text,x,y,kind});}
export function createRiveriaWorld687(){
 const w=shape(46,36);w.start={x:2,y:18};
 // The east half is seawater and is physically impassable. Wooden piers
 // remain traversable, as do the coastal roads and squares.
 for(let y=1;y<w.rows-1;y++)for(let x=1;x<w.cols-1;x++){
  const sea=x>=32;
  w.tiles[y][x]=sea?1:0;
  w.terrain[y][x]=sea?'water':x>=28?'stone':(y>=15&&y<=20?'plaza':'road');
 }
 const pier=(x,y,width,height)=>{for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++){w.tiles[j][i]=0;w.terrain[j][i]='wood';}};
 pier(30,7,12,3);pier(30,17,15,3);pier(30,28,12,3);
 pier(37,8,3,11);pier(37,19,3,10);
 for(const [key,x,y,kind] of [['shipyard',11,5,'forge'],['lighthouse',24,4,'church'],['inn',14,24,'inn']]){
  const id=roomId(key),b=building(w,{id,x,y,w:5,h:4,kind,variant:0,label:RIVERIA_ROOMS687[key],harborFacade687:key});
  b.door=add(w,{id:'door:'+id,type:'door',district:id,label:b.label,x:x+2,y:y+4});
 }
 // The warehouse remains exterior scenery, not a fake interactive doorway.
 for(const [id,x,y,bw,bh,kind] of [
  ['warehouse',4,5,4,3,'house'],['sailmaker',4,26,5,3,'house'],
  ['market-a',19,13,3,2,'stall'],['market-b',20,22,3,2,'stall'],['crates-a',29,5,2,2,'crates'],['crates-b',29,25,2,2,'crates'],
  ['lamp-a',7,12,1,1,'lamp'],['lamp-b',29,15,1,1,'lamp'],['lamp-c',30,21,1,1,'lamp'],
  ['bench-a',17,10,2,1,'bench'],['bench-b',8,23,2,1,'bench'],['tree-a',3,12,1,1,'tree'],['tree-b',5,32,1,1,'tree']
 ])building(w,{id:'riveria:'+id,x,y,w:bw,h:bh,kind,variant:0,...(kind==='house'?{decorativeHouse684:true}:{})});
 // A fishing vessel is a static decorative overlay wholly over blocked water.
 w.buildings.push({id:'riveria:ship-north',x:40,y:11,w:4,h:5,kind:'harborShip687',variant:0},{id:'riveria:ship-south',x:40,y:22,w:4,h:5,kind:'harborShip687',variant:1});
 add(w,{id:'exit:riveria',type:'exit',label:'アウレシアへ戻る',district:'inn',x:1,y:18,kind:'exit'});
 npc(w,'riveria:guide','港の案内人',5,18,'traveler','ようこそ、リヴェリアへ。人間も魔物も船を出す、自由な港だ。工房・灯台・宿を訪ねてみるといい。');
 npc(w,'riveria:fisher','漁師の魔物',36,18,'traveler','北の桟橋に流れ着いた積荷がある。潮位標を見れば、流されてきた道筋も分かるぞ。','monster');
 npc(w,'riveria:merchant','交易商人',19,17,'merchant','灯台が消えてから、船の帰りが遅くなった。航海図と灯台の装置を確かめてくれ。');
 npc(w,'riveria:warden','港の監視兵',30,29,'guard','桟橋の外は深い海だ。足場のある場所だけを進もう。');
 add(w,{id:'riveria:boss-thalass',type:'gate',label:REGIONAL_TRIALS686.thalass.name,text:'南の桟橋に深海甲獣が現れた。討伐は任意。',x:40,y:29,kind:'guardian'});
 inspect(w,'riveria:cargo',RIVERIA_DISCOVERIES687['riveria:cargo'],40,8,'park_box','積荷の木箱に造船工房の印がある。船から流れ着いた部品を確認した。');
 inspect(w,'riveria:tide-mark',RIVERIA_DISCOVERIES687['riveria:tide-mark'],33,29,'stone','石柱に満潮と干潮の高さが刻まれている。古い水路の入り口を示す記号も見つけた。');
 return polishRegionalWorld697(w,'riveria');
}
export function createRiveriaRoom687(key){
 if(!Object.hasOwn(RIVERIA_ROOMS687,key))return null;
 const w=shape(19,16,true);w.interiorId=roomId(key);w.start={x:9,y:12};
 const sets={shipyard:[[2,2,5,3,'forge'],[12,2,5,2,'weaponrack'],[2,8,5,2,'counter'],[13,9,3,2,'crates']],lighthouse:[[2,2,5,2,'shelf'],[12,2,5,2,'shelf'],[7,7,5,2,'altar'],[2,10,4,1,'table']],inn:[[2,2,4,3,'bed'],[13,2,4,3,'bed'],[2,8,5,2,'counter'],[13,9,3,2,'table']]};
 for(const [x,y,bw,bh,kind] of sets[key])building(w,{id:w.interiorId+':'+kind+':'+x+':'+y,kind,x,y,w:bw,h:bh,room658:w.interiorId,variant:0});
 if(key==='shipyard')npc(w,'riveria:shipwright','造船工房の親方',9,5,'smith','失われた積荷と潮位標の記録があれば、蒼海竜の武器を再現できる。');
 if(key==='lighthouse'){
  npc(w,'riveria:lighthouse-keeper','灯台守',9,4,'priest','灯台の装置を直したい。古い航海図から潮の流れを読み、装置の位置を合わせてくれ。');
  inspect(w,'riveria:chart',RIVERIA_DISCOVERIES687['riveria:chart'],3,5,'record','航海図に点灯装置の調整手順が残っていた。');
  inspect(w,'riveria:beacon','灯台の点灯装置',14,6,'forge','航海図の手順で装置を調整すると、蒼い灯が港を照らし始めた。');
 }
 if(key==='inn')npc(w,'riveria:innkeeper','潮風亭の主人',9,5,'tavern','旅の間に消耗した部隊を休ませていきなさい。ここでは無料だよ。');
 add(w,{id:'exit:'+w.interiorId,type:'exit',district:key==='lighthouse'?'church':'inn',label:'港へ戻る',x:9,y:14,kind:'exit'});return polishRegionalWorld697(w,'riveria');
}
export function harborActive687(run){const l=run&&ledgers.get(run);return Boolean(l?.active&&run.world===(l.room?l.rooms[l.room]:l.world)&&run.interiorId==null);}
export function harborRecord687(run){const l=run&&ledgers.get(run);return {active:harborActive687(run),visits:l?.visits??0,room:l?.room??null,discoveries:[...(l?.discoveries??[])],entered:[...(l?.entered??[])],quests:{...(l?.quests??{})},claimed:[...(l?.claimed??[])],beaconLit:l?.discoveries.includes('riveria:beacon')??false};}
export function harborContext687(run,overview=false){if(!harborActive687(run))return null;const l=ledgers.get(run);return {world:overview?l.world:run.world,room:!overview&&l.room?roomId(l.room):null,position:overview&&l.room?l.returnPoint:run.position,title:!overview&&l.room?RIVERIA_ROOMS687[l.room]:RIVERIA687.name};}
function allowed(s,r,b){
 if(normalChapterThreeDraft706(s,r,b))return true;
 return Boolean(s&&r&&b?.preview634===true&&b.city649===true&&chapterThreeUnlocked632(s)&&chapterThreeUnlocked632(b.state)&&s!==b.state&&s.player&&s.player!==b.state.player&&s.inventory&&s.inventory!==b.state.inventory&&Array.isArray(s.party)&&s.party!==b.state.party&&Array.isArray(s.monsters)&&s.monsters!==b.state.monsters&&!s.monsters.some(m=>b.state.monsters?.includes(m))&&Array.isArray(s.equipment)&&s.equipment!==b.state.equipment&&!s.equipment.some(i=>b.state.equipment?.includes(i))&&(!s.magicCircles||s.magicCircles!==b.state.magicCircles));
}
export function enterHarbor687(s,r,b){
 if(!allowed(s,r,b)||harborActive687(r)||regionalTrialStatus686(s,r,b,'nerevas').status!=='cleared')return false;
 let l=ledgers.get(r);if(!l){l={active:false,world:createRiveriaWorld687(),rooms:{},room:null,returnPoint:null,visits:0,discoveries:[],entered:[],quests:{},claimed:[],hiddenRevealed:false};ledgers.set(r,l);}
 l.active=true;l.visits++;l.room=null;r.world=l.world;r.room=0;r.position={...l.world.start};return true;
}
const ready=(l,id)=>l.quests[id]==='accepted'&&quests[id].needs.every(k=>l.discoveries.includes(k));
function reveal(l){
 if(l.hiddenRevealed||!Object.keys(RIVERIA_DISCOVERIES687).every(k=>l.discoveries.includes(k)))return false;
 add(l.world,{id:hidden,type:'inspect',label:'潮に隠された竜鱗の箱',text:'潮位標と航海図が示した場所に、蒼海竜の紋様を刻んだ箱が現れた。',x:43,y:18,kind:'garden_cache'});l.hiddenRevealed=true;return true;
}
export function harborInteract687(run,requested){
 if(!harborActive687(run)||!regionalTrialRecord686(run,'nerevas').cleared)return {ok:false};
 const l=ledgers.get(run),o=run.world.objects.find(v=>v.id===requested?.id);if(!o||!same(run.position,o))return {ok:false};
 if(o.type==='door'&&!l.room){
  const key=Object.keys(RIVERIA_ROOMS687).find(k=>'door:'+roomId(k)===o.id),p={x:o.x,y:o.y+1};if(!key||l.world.tiles[p.y]?.[p.x]!==0)return {ok:false};
  l.rooms[key]??=createRiveriaRoom687(key);l.room=key;l.returnPoint=p;if(!l.entered.includes(key))l.entered.push(key);
  run.world=l.rooms[key];run.room=1;run.position={...run.world.start};return {ok:true,transition:true};
 }
 if(l.room&&o.id==='exit:'+roomId(l.room)){
  const p=l.returnPoint;if(!p||l.world.tiles[p.y]?.[p.x]!==0)return {ok:false};
  l.room=null;l.returnPoint=null;run.world=l.world;run.room=0;run.position={...p};return {ok:true,transition:true};
 }
 if(!l.room&&o.id==='exit:riveria'){
  const gate=run.exterior.objects.find(v=>v.id==='gate:harbor_road'),p=gate&&{x:gate.x-1,y:gate.y};if(!p||run.exterior.tiles[p.y]?.[p.x]!==0)return {ok:false};
  l.active=false;run.world=run.exterior;run.room=0;run.position=p;return {ok:true,transition:true};
 }
 if(o.id==='riveria:boss-thalass'&&!l.room){l.bossHint687=true;return {ok:true,title:o.label,text:o.text,guardian681:'thalass',required679:false};}
 if(o.id===hidden)return {ok:l.hiddenRevealed,title:o.label,text:l.claimed.includes('scale')?'箱はすでに開けた。':o.text,...(!l.claimed.includes('scale')&&l.hiddenRevealed?{harborReward687:'scale',art677:'medallion',required679:true}:{})};
 if(o.type==='inspect'){
  if(!Object.hasOwn(RIVERIA_DISCOVERIES687,o.id))return {ok:false};
  if(o.id==='riveria:beacon'&&!l.discoveries.includes('riveria:chart'))return {ok:true,title:o.label,text:'装置の合わせ方が分からない。近くにある航海図を調べてみよう。'};
  const first=!l.discoveries.includes(o.id);if(first)l.discoveries.push(o.id);
  if(o.id==='riveria:beacon'){const tower=l.world.buildings.find(b=>b.harborFacade687==='lighthouse');if(tower)tower.beaconLit687=true;}
  const opened=reveal(l);
  return {ok:true,title:o.label,text:o.text+(first?'\n【リヴェリア・発見記録】':'')+(opened?'\n海の方で、古い竜鱗の紋様が光った。':''),required679:first};
 }
 if(o.type==='npc'){
  const id=Object.keys(quests).find(k=>quests[k].npc===o.id);
  if(id){const q=quests[id];if(l.claimed.includes(id))return {ok:true,title:o.label,text:'海の力を、仲間のために使ってくれ。'};
   if(!l.quests[id]){l.quests[id]='accepted';return {ok:true,title:o.label,text:o.text+'\n【依頼更新】'+q.title+'\n'+q.needs.map(k=>RIVERIA_DISCOVERIES687[k]).join('と')+'を確認し、報告する。\n報酬：'+RIVERIA_REWARDS687[id].name,required679:true,art677:q.art};}
   if(ready(l,id))return {ok:true,title:o.label,text:'必要な準備は整った。蒼海竜の力を授けよう。',harborReward687:id,required679:true,art677:q.art};
   return {ok:true,title:o.label,text:'未確認：'+q.needs.filter(k=>!l.discoveries.includes(k)).map(k=>RIVERIA_DISCOVERIES687[k]).join('、')};
  }
  if(o.id==='riveria:warden'){l.bossHint687=true;return {ok:true,title:o.label,text:o.text+'\n【任意依頼】南の桟橋に深海甲獣タラッサがいる。討伐報酬は深海の真珠環だ。',required679:true};}
  return {ok:true,title:o.label,text:o.text,...(o.id==='riveria:innkeeper'?{harborRest687:true}:{})};
 }
 return {ok:false};
}
export function harborDestinations687(run){
 if(!harborActive687(run))return [];const l=ledgers.get(run),out=[{id:'return-aurecia',kind:'side',title:'アウレシアへ戻る（任意）',target:'exit:riveria',room:null}];
 if(l.bossHint687&&!regionalTrialRecord686(run,'thalass').cleared)out.push({id:'riveria-thalass',kind:'side',title:'任意・深海甲獣タラッサ',target:'riveria:boss-thalass',room:null});
 for(const [id,q] of Object.entries(quests)){
  if(l.quests[id]!=='accepted')continue;const missing=q.needs.filter(k=>!l.discoveries.includes(k));
  if(!missing.length)out.push({id:'riveria-'+id,kind:'side',title:q.title+'・報告',target:q.npc,room:roomId(q.room)});
  else for(const k of missing){if(k==='riveria:beacon'&&missing.includes('riveria:chart'))continue;out.push({id:'riveria-'+id,kind:'side',title:RIVERIA_DISCOVERIES687[k],target:k,room:k==='riveria:chart'||k==='riveria:beacon'?roomId('lighthouse'):null});}
 }
 return out;
}
export function harborJournal687(run){
 const l=run&&ledgers.get(run);if(!l)return null;const active=[],complete=[];
 for(const [id,q] of Object.entries(quests)){
  if(l.claimed.includes(id))complete.push({id:'riveria-'+id,title:q.title,next:'完了・'+RIVERIA_REWARDS687[id].name,art:q.art});
  else if(l.quests[id]==='accepted')active.push({id:'riveria-'+id,title:q.title,next:(ready(l,id)?RIVERIA_ROOMS687[q.room]+'へ報告':q.needs.filter(k=>!l.discoveries.includes(k)).map(k=>RIVERIA_DISCOVERIES687[k]).join('、')+'を確認')+'\n報酬：'+RIVERIA_REWARDS687[id].name,art:q.art});
 }
 if(l.bossHint687){const v=regionalTrialRecord686(run,'thalass');if(v.cleared)complete.push({id:'riveria-thalass',title:'深海甲獣の討伐',next:v.rewarded?'討伐・深海の真珠環獲得':'討伐済み・現地で報酬受領可能',art:'medallion'});else active.push({id:'riveria-thalass',title:'深海甲獣の討伐',next:'南の桟橋にいるタラッサに挑戦（任意）',art:'water'});}
 if(l.claimed.includes('scale'))complete.push({id:'riveria-scale',title:'潮に隠された贈り物',next:'発見済み・'+RIVERIA_REWARDS687.scale.name,art:'medallion'});
 return {active,complete,discoveries:l.discoveries.map(id=>({id,title:RIVERIA_DISCOVERIES687[id],place:RIVERIA687.name,art:'water'})),entered:l.entered.length,visits:l.visits,claimed:[...l.claimed]};
}
export function claimHarborReward687(s,r,b,id,{createEquipment,createMagicCircleInstance,equipmentLimit=500}={}){
 const fail=reason=>({ok:false,reason});
 if(!allowed(s,r,b)||!harborActive687(r)||!regionalTrialRecord686(r,'nerevas').cleared||!Object.hasOwn(RIVERIA_REWARDS687,id))return fail('locked');
 const l=ledgers.get(r),d=RIVERIA_REWARDS687[id];if(l.claimed.includes(id))return fail('claimed');
 const o=r.world.objects.find(v=>v.id===(id==='scale'?hidden:quests[id].npc));
 if(!same(r.position,o)||(id==='scale'?l.room||!l.hiddenRevealed:l.room!==quests[id].room||!ready(l,id)))return fail('contact');
 const receipt={ok:true,name:d.name,visualAsset:d.visualAsset};
 if(d.circleId){
  if(typeof createMagicCircleInstance!=='function'||s.magicCircles?.instances?.some(i=>i.circleId===d.circleId&&i.source!=='guardianSummon702'))return fail('conflict');
  const item=createMagicCircleInstance(s,d.circleId,{level:1,source:'riveria687',locked:true,favorite:true});
  if(!item||item.circleId!==d.circleId||!s.magicCircles?.instances?.some(i=>i.instanceId===item.instanceId))return fail('invalid');
  s.magicCircles.unlocked[d.circleId]=true;
 }else{
  if(s.equipment.length>=equipmentLimit)return fail('full');
  if(typeof createEquipment!=='function'||s.equipment.some(i=>i.harborReward687===id))return fail('conflict');
  const members=s.party.map(id=>s.monsters.find(m=>m.id===id)).filter(Boolean);if(!members.length)return fail('invalid');
  const level=chapterThreeGearLevel713(members);
  const item=createEquipment(d.slot,{rarity:'深淵',base:{name:d.name,stats:{...d.stats},...(d.weaponType?{weaponType:d.weaponType}:{})},weaponType:d.weaponType,ruleOverrides:{unsellable:true,...(d.slot==='armor'?{subslot:'armorBody'}:{})},affixes:structuredClone(d.affixes)});
  if(!item?.id||item.name!==d.name||item.slot!==d.slot||s.equipment.some(i=>i.id===item.id))return fail('invalid');
  Object.assign(item,{level,harborReward687:id,visualAsset:d.visualAsset,locked:true,favorite:true,equippedBy:null});s.equipment.push(item);receipt.level=level;
 }
 l.claimed.push(id);if(id!=='scale')l.quests[id]='complete';return receipt;
}
export function harborRestAllowed687(s,r,b){const l=r&&ledgers.get(r);return Boolean(allowed(s,r,b)&&harborActive687(r)&&l.room==='inn'&&same(r.position,r.world.objects.find(o=>o.id==='riveria:innkeeper')));}

export function exportHarbor706(run){return regionData706(ledgers.get(run),'bossHint687');}
export function restoreHarbor706(run,data){
 if(data===null)return null;
 require706(regionalTrialRecord686(run,'nerevas').cleared,'Region locked');
 const l=decodeRegion706(data,{rooms:RIVERIA_ROOMS687,discoveries:RIVERIA_DISCOVERIES687,rewards:RIVERIA_REWARDS687,quests,prerequisites:[['riveria:beacon',['riveria:chart']]],world:createRiveriaWorld687(),makeRoom:createRiveriaRoom687,region:'riveria',restoreGeometry:l=>{if(l.discoveries.includes('riveria:beacon')){const tower=l.world.buildings.find(b=>b.harborFacade687==='lighthouse');if(tower)tower.beaconLit687=true;}},reveal:reveal,bossHint:'bossHint687'});
 ledgers.set(run,l);
 return {world:l.world,room:l.room,active:l.active,activeWorld:l.room?l.rooms[l.room]:l.world};
}
