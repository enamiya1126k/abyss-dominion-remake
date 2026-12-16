import {normalChapterThreeDraft706,regionData706,decodeRegion706,require706} from './ChapterThreeSaveCodec706.js';
import {polishRegionalWorld697} from './RegionalCityPolish697.js';
// First regional exploration prototype. No persistent save, reward or network writes.
import {cityGuardianStatus681,cityGuardianRecord681} from './CityGuardian681.js';
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
import {chapterThreeGearLevel713,regionalTrialRecord686,REGIONAL_TRIALS686} from './RegionalTrials686.js';
export const FOREST_REGION684=Object.freeze({id:'filnea',name:'森林都市フィルネア',route:'forest_road'});
const ledgers=new WeakMap();
export const FILNEA_DISCOVERIES685=Object.freeze({'filnea:stone':'古樹の石碑','filnea:spring':'森の小さな泉','filnea:relief':'樹冠の祭祀記録'});
export const FILNEA_ROOMS685=Object.freeze({workshop:'古樹工房',shrine:'樹冠の祠',lodge:'木漏れ日の宿'});
export const FILNEA_CIRCLE_ID685='ch3_elvard_canopy685';
const art685=id=>'assets/chapter-three/filnea685/'+id+'.svg';
const affix=(id,value)=>Object.freeze({id,value,quality:'legendary',locked:false});
const rewards=Object.freeze({
 branch:Object.freeze({id:'branch',name:'森護神の古樹槍',slot:'weapon',weaponType:'spear',stats:Object.freeze({atk:85,hp:45,spd:8}),affixes:Object.freeze([affix('atkPct',15),affix('earthDamage',20),affix('bossDamage',18),affix('lifeSteal',8)]),visualAsset:'assets/chapter-three/filnea685/spear.webp'}),
 canopy:Object.freeze({id:'canopy',name:'森護神・樹冠結界陣',circleId:FILNEA_CIRCLE_ID685,visualAsset:'assets/chapter-three/filnea685/circle.webp'}),
 bark:Object.freeze({id:'bark',name:'森護神の万年樹甲',slot:'armor',stats:Object.freeze({hp:130,def:60,mdef:45}),affixes:Object.freeze([affix('hpPct',18),affix('defPct',15),affix('damageReduction',10),affix('regen',6)]),visualAsset:'assets/chapter-three/filnea685/armor.webp'})
});
export const FILNEA_REWARDS685=rewards;
const quests=Object.freeze({
 branch:Object.freeze({title:'古樹の継承',room:'workshop',npc:'filnea:workshop-master',needs:Object.freeze(['filnea:stone','filnea:spring']),art:'leaf'}),
 canopy:Object.freeze({title:'樹冠に宿る記憶',room:'shrine',npc:'filnea:shrine-keeper',needs:Object.freeze(['filnea:relief','filnea:stone']),art:'ledger'})
});
const hiddenId='filnea:hidden-cache';
const roomKey=room=>'filnea-'+room;
const same=(a,b)=>a?.x===b?.x&&a?.y===b?.y;
const grid=(cols,rows,fn)=>Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>fn(x,y)));
export function createForestWorld684(){
 const cols=40,rows=34,tiles=grid(cols,rows,(x,y)=>x===0||y===0||x===cols-1||y===rows-1?1:0),terrain=grid(cols,rows,(x,y)=>tiles[y][x]?'wall':'grass');
 const w={cols,rows,tiles,terrain,region686:'filnea',indoors:false,buildings:[],objects:[],theme:{id:'city-aurecia649',name:FOREST_REGION684.name,accent:'#9cb77b',variant:0,minimapWall:'#35462f',minimapFloor:'#a6a477',dark:'#273c2b',light:'#e3cc96',floor:'#aa9570',wall:'#534739'},chapterTwo:true,sectionPortals:[],sections:[],bosses:[],chests:[],campaignKeys:[],enemies:[],decorations:[],exit:{x:0,y:0,active:false,locked:true},hotSpring:{x:0,y:0,active:false,hidden:true},shop:null,start:{x:37,y:17}};
 const paint=(x,y,width,height,type)=>{for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++)if(tiles[j][i]===0)terrain[j][i]=type;};
 const scenery=(id,kind,x,y,width=1,height=1)=>{for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++){if(tiles[j]?.[i]!==0)throw Error('Forest scenery overlaps: '+id);tiles[j][i]=1;}w.buildings.push({id,kind,x,y,w:width,h:height,variant:(x+y)%4,...(kind==='house'?{decorativeHouse684:true}:{})});};
 const add=(o)=>{if(tiles[o.y]?.[o.x]!==0||w.objects.some(v=>same(v,o))||same(w.start,o))throw Error('Invalid forest object '+o.id);w.objects.push(o);};
 // Wide east-west road with three connected clearings and three actual facilities.
 paint(2,15,37,5,'road');paint(13,3,4,28,'road');paint(27,6,3,25,'road');paint(8,11,14,12,'plaza');paint(3,3,9,8,'garden');paint(22,22,14,9,'garden');
 for(const [i,x,y] of [[0,3,3],[1,7,3],[2,11,4],[3,3,9],[4,10,9],[5,4,13],[6,7,24],[7,4,28],[8,10,29],[9,18,27],[10,23,29],[11,32,29],[12,36,27],[13,36,22],[14,35,7],[15,32,3],[16,24,4],[17,19,4],[18,31,12],[19,24,13],[20,3,21],[21,36,12],[22,6,22],[23,21,26]])scenery('forest-tree:'+i,'tree',x,y);
 for(const [room,x,y,kind] of [['workshop',18,7,'forge'],['shrine',31,5,'church'],['lodge',30,24,'inn']]){
  const id=roomKey(room);scenery(id,kind,x,y,4,3);
  const building=w.buildings.at(-1),door={id:'door:'+id,type:'door',district:id,label:FILNEA_ROOMS685[room],x:x+2,y:y+3};
  Object.assign(building,{door,label:FILNEA_ROOMS685[room],forestFacade685:room});add(door);
 }
 scenery('forest-bench','bench',10,13,2,1);scenery('forest-flower','flowers',18,22,2,1);scenery('forest-lamp','lamp',33,17);
 add({id:'exit:filnea',type:'exit',label:'アウレシアへ戻る',x:38,y:17,kind:'exit'});
 add({id:'filnea:guide',type:'npc',label:'森の案内人',text:'ようこそフィルネアへ。森護神の試練を越えた方ですね。西の広場と南の樹林を、どうぞ自由に歩いてください。',x:34,y:16,kind:'human',species659:'human',role659:'traveler',look659:4});
 add({id:'filnea:artisan',type:'npc',label:'樹木細工師',text:'古い樹の力は、武器や護りの道具にも宿る。森の贈り物を受け取るには、まず森のことを知るんだ。',x:15,y:14,kind:'human',species659:'human',role659:'smith',look659:3});
 add({id:'filnea:keeper',type:'npc',label:'森の番人',text:'南の樹林に古い石碑がある。刻まれた紋様をよく見てみるといい。',x:27,y:26,kind:'monster',species659:'beast',role659:'guard',look659:5});
 add({id:'filnea:stone',type:'inspect',label:'古樹の石碑',text:'炎に弱い樹皮と、再生する若葉が刻まれている。森護神の権能を表した古い記録のようだ。',x:25,y:28,kind:'stone'});
 add({id:'filnea:boss-valgrow',type:'gate',label:REGIONAL_TRIALS686.valgrow.name,text:'森の奥に暴走した巨獣がいる。挑戦は任意。',x:5,y:7,kind:'guardian'});
 add({id:'filnea:spring',type:'inspect',label:'森の小さな泉',text:'木漏れ日に水面がきらめく。葉の影が、波紋に合わせて揺れている。',x:9,y:8,kind:'fountain'});
 return polishRegionalWorld697(w,'filnea');
}
export function createForestRoom685(room){
 if(!Object.hasOwn(FILNEA_ROOMS685,room))return null;
 const w=createForestWorldShape685(19,16,true);w.interiorId=roomKey(room);w.start={x:9,y:12};
 const sets={
  workshop:[[2,2,5,3,'forge'],[12,2,5,2,'weaponrack'],[2,8,5,2,'counter'],[13,9,3,2,'crates']],
  shrine:[[7,2,5,2,'altar'],[2,7,5,1,'pew'],[12,7,5,1,'pew'],[2,10,5,1,'pew'],[12,10,5,1,'pew']],
  lodge:[[2,2,4,3,'bed'],[13,2,4,3,'bed'],[2,8,5,2,'counter'],[13,9,3,2,'table']]
 };
 for(const [x,y,bw,bh,kind] of sets[room]){for(let j=y;j<y+bh;j++)for(let i=x;i<x+bw;i++)w.tiles[j][i]=1;w.buildings.push({id:w.interiorId+':'+kind+':'+x+':'+y,kind,x,y,w:bw,h:bh,room658:w.interiorId,variant:0});}
 const add=o=>{if(w.tiles[o.y]?.[o.x]!==0||same(w.start,o)||w.objects.some(v=>same(v,o)))throw Error('Invalid forest room object '+o.id);w.objects.push(o);};
 const npc=(id,label,text,role)=>add({id,type:'npc',district:w.interiorId,label,text,x:9,y:5,kind:'human',species659:'human',role659:role,look659:6});
 if(room==='workshop')npc('filnea:workshop-master','古樹工房の親方','森の記録を読んでこそ、古樹の力を受け継げる。','smith');
 if(room==='shrine'){npc('filnea:shrine-keeper','樹冠の司祭','古い祈りを読み解く者に、森の結界を授けよう。','priest');add({id:'filnea:relief',type:'inspect',district:w.interiorId,label:'樹冠の祭祀記録',text:'古樹の石碑と泉を結ぶ祈りが刻まれている。木の根の近くに、守護神からの贈り物が眠るという。',x:14,y:5,kind:'record'});}
 if(room==='lodge')npc('filnea:innkeeper','宿の主人','森の旅人には休息が必要です。ここでは部隊を無料で休ませられます。','tavern');
 add({id:'exit:'+w.interiorId,type:'exit',district:room==='shrine'?'church':'inn',label:'街へ戻る',x:9,y:14,kind:'exit'});
 return polishRegionalWorld697(w,'filnea');
}
function createForestWorldShape685(cols,rows,indoors){
 const tiles=grid(cols,rows,(x,y)=>x===0||y===0||x===cols-1||y===rows-1?1:0),terrain=grid(cols,rows,(x,y)=>tiles[y][x]?'wall':indoors?'wood':'grass');
 return {cols,rows,tiles,terrain,indoors,buildings:[],objects:[],theme:{id:'city-aurecia649',name:FOREST_REGION684.name,accent:'#9cb77b',variant:0,minimapWall:'#35462f',minimapFloor:'#a6a477',dark:'#273c2b',light:'#e3cc96',floor:'#aa9570',wall:'#534739'},chapterTwo:true,sectionPortals:[],sections:[],bosses:[],chests:[],campaignKeys:[],enemies:[],decorations:[],exit:{x:0,y:0,active:false,locked:true},hotSpring:{x:0,y:0,active:false,hidden:true},shop:null};
}
export function forestRegionActive684(run){const l=run&&ledgers.get(run);return Boolean(l&&l.active&&run.world===(l.room?l.rooms[l.room]:l.world)&&run.interiorId==null);}
export function forestRegionRecord684(run){const l=run&&ledgers.get(run);return {visits:l?.visits??0,discoveries:[...(l?.discoveries??[])],active:forestRegionActive684(run),room:l?.room??null,entered:[...(l?.entered??[])],claimed:[...(l?.claimed??[])],quests:{...(l?.quests??{})},hiddenFound:l?.claimed.includes('bark')??false};}
export function forestDistrict685(run){const l=ledgers.get(run);return l?.room?FILNEA_ROOMS685[l.room]:FOREST_REGION684.name;}
export function forestMapContext685(run,overview=false){
 const l=run&&ledgers.get(run);if(!forestRegionActive684(run))return null;
 return {world:overview?l.world:run.world,room:!overview&&l.room?roomKey(l.room):null,position:overview&&l.room?l.returnPoint:run.position,title:!overview&&l.room?FILNEA_ROOMS685[l.room]:FOREST_REGION684.name};
}
export function enterForest684(state,run,boot){
 if(cityGuardianStatus681(state,run,boot).status!=='cleared'||forestRegionActive684(run))return false;
 let l=ledgers.get(run);if(!l){l={world:createForestWorld684(),rooms:{},room:null,returnPoint:null,active:false,visits:0,discoveries:[],entered:[],quests:{},claimed:[],hiddenRevealed:false};ledgers.set(run,l);}
 l.active=true;l.visits++;l.room=null;run.world=l.world;run.room=0;run.position={...l.world.start};return true;
}
function ready(l,id){return l.quests[id]==='accepted'&&quests[id].needs.every(k=>l.discoveries.includes(k));}
function revealCache(l){
 if(l.hiddenRevealed||!Object.keys(FILNEA_DISCOVERIES685).every(k=>l.discoveries.includes(k)))return false;
 const o={id:hiddenId,type:'inspect',label:'古樹の根に眠る宝箱',text:'古い木箱の蓋に森護神の紋様が浮かぶ。',x:22,y:29,kind:'garden_cache'};
 if(l.world.tiles[o.y]?.[o.x]!==0||l.world.objects.some(v=>same(v,o)))return false;
 l.world.objects.push(o);l.hiddenRevealed=true;return true;
}
export function forestInteract684(run,requested){
 if(!forestRegionActive684(run)||!cityGuardianRecord681(run).cleared)return {ok:false};
 const l=ledgers.get(run),o=run.world.objects.find(v=>v.id===requested?.id);if(!o||!same(run.position,o))return {ok:false};
 if(o.type==='door'&&!l.room){
  const room=Object.keys(FILNEA_ROOMS685).find(k=>'door:'+roomKey(k)===o.id),p={x:o.x,y:o.y+1};if(!room||l.world.tiles[p.y]?.[p.x]!==0)return {ok:false};
  l.rooms[room]??=createForestRoom685(room);l.room=room;l.returnPoint=p;if(!l.entered.includes(room))l.entered.push(room);run.world=l.rooms[room];run.room=1;run.position={...run.world.start};return {ok:true,transition:true};
 }
 if(l.room&&o.id==='exit:'+roomKey(l.room)){const p=l.returnPoint;if(!p||l.world.tiles[p.y]?.[p.x]!==0)return {ok:false};l.room=null;l.returnPoint=null;run.world=l.world;run.room=0;run.position={...p};return {ok:true,transition:true};}
 if(o.id==='exit:filnea'&&!l.room){
  const gate=run.exterior.objects.find(v=>v.id==='gate:forest_road'),p=gate&&{x:gate.x+1,y:gate.y};if(!p||run.exterior.tiles[p.y]?.[p.x]!==0)return {ok:false};
  l.active=false;run.world=run.exterior;run.position=p;run.room=0;return {ok:true,transition:true};
 }
 if(o.id==='filnea:boss-valgrow'&&!l.room){l.bossHint686=true;return {ok:true,title:o.label,text:o.text,guardian681:'valgrow',required679:false};}
 if(o.id===hiddenId){return l.hiddenRevealed?{ok:true,title:o.label,text:l.claimed.includes('bark')?'宝箱はすでに開けた。':o.text,...(!l.claimed.includes('bark')?{forestReward685:'bark',required679:true,art677:'medallion'}:{})}:{ok:false};}
 if(o.type==='inspect'){
  if(!Object.hasOwn(FILNEA_DISCOVERIES685,o.id))return {ok:false};
  const first=!l.discoveries.includes(o.id);if(first)l.discoveries.push(o.id);const opened=revealCache(l);
  return {ok:true,title:o.label,text:o.text+(first?'\n【フィルネア・発見記録】':'')+(opened?'\n森のどこかで、古い根が動いたようだ。':''),required679:first};
 }
 if(o.type==='npc'){
  const id=Object.keys(quests).find(k=>quests[k].npc===o.id);
  if(id){const q=quests[id];if(l.claimed.includes(id))return {ok:true,title:o.label,text:'森の力を、どうか仲間のために使ってくれ。'};
   if(!l.quests[id]){l.quests[id]='accepted';return {ok:true,title:o.label,text:o.text+'\n【依頼更新】'+q.title+'\n'+q.needs.map(k=>FILNEA_DISCOVERIES685[k]).join('と')+'を調べ、ここへ報告する。\n報酬：'+rewards[id].name,art677:q.art,required679:true};}
   if(ready(l,id))return {ok:true,title:o.label,text:'必要な記録はそろった。森護神の力を受け取ってくれ。',forestReward685:id,art677:q.art,required679:true};
   return {ok:true,title:o.label,text:'まだ調べていない場所：'+q.needs.filter(k=>!l.discoveries.includes(k)).map(k=>FILNEA_DISCOVERIES685[k]).join('、')};
  }
  if(o.id==='filnea:keeper'){l.bossHint686=true;return {ok:true,title:o.label,text:o.text+'\n【任意依頼】北西の森に暴走した古森の暴獣ヴァルグロウがいる。討伐できれば古森の獣牙首飾りが手に入る。',required679:true};}
  return {ok:true,title:o.label,text:o.text,...(o.id==='filnea:innkeeper'?{forestRest685:true}:{})};
 }
 return {ok:false};
}
export function forestQuestDestinations685(run){
 const l=run&&ledgers.get(run);if(!forestRegionActive684(run))return [];
 const out=[{id:'return-aurecia',kind:'side',title:'アウレシアへ戻る（任意）',target:'exit:filnea',room:null}];
 if(l.bossHint686&&!regionalTrialRecord686(run,'valgrow').cleared)out.push({id:'filnea-valgrow',kind:'side',title:'任意・古森の暴獣ヴァルグロウ',target:'filnea:boss-valgrow',room:null});
 for(const [id,q] of Object.entries(quests)){
  if(l.quests[id]!=='accepted')continue;
  const missing=q.needs.filter(k=>!l.discoveries.includes(k));
  if(!missing.length)out.push({id:'filnea-'+id,kind:'side',title:q.title+'・報告',target:q.npc,room:roomKey(q.room)});
  else for(const k of missing)out.push({id:'filnea-'+id,kind:'side',title:FILNEA_DISCOVERIES685[k]+'を調べる',target:k,room:k==='filnea:relief'?roomKey('shrine'):null});
 }
 return out;
}
export function forestJournal685(run){
 const l=run&&ledgers.get(run);if(!l)return null;
 const active=[],complete=[];
 for(const [id,q] of Object.entries(quests)){
  if(l.claimed.includes(id))complete.push({id:'filnea-'+id,title:q.title,next:'完了・'+rewards[id].name,art:q.art});
  else if(l.quests[id]==='accepted')active.push({id:'filnea-'+id,title:q.title,next:(ready(l,id)?FILNEA_ROOMS685[q.room]+'へ報告':q.needs.filter(k=>!l.discoveries.includes(k)).map(k=>FILNEA_DISCOVERIES685[k]).join('、')+'を調べる')+'\n報酬：'+rewards[id].name,art:q.art});
 }
 if(l.bossHint686){const v=regionalTrialRecord686(run,'valgrow');if(v.cleared)complete.push({id:'filnea-valgrow',title:'古森の暴獣',next:v.rewarded?'討伐・古森の獣牙首飾り獲得':'討伐済み・現地で報酬受領可能',art:'medallion'});else active.push({id:'filnea-valgrow',title:'古森の暴獣',next:'北西の樹林にいるヴァルグロウに挑戦（任意）',art:'leaf'});}
 if(l.claimed.includes('bark'))complete.push({id:'filnea-bark',title:'古樹に眠る贈り物',next:'発見済み・'+rewards.bark.name,art:'medallion'});
 return {active,complete,discoveries:l.discoveries.map(id=>({id,title:FILNEA_DISCOVERIES685[id],place:FOREST_REGION684.name,art:'ledger'})),entered:l.entered.length,visits:l.visits,claimed:[...l.claimed]};
}
function allowed685(s,r,b){
 if(normalChapterThreeDraft706(s,r,b))return forestRegionActive684(r)&&cityGuardianRecord681(r).cleared;
 return Boolean(forestRegionActive684(r)&&cityGuardianRecord681(r).cleared&&b?.preview634===true&&b.city649===true&&chapterThreeUnlocked632(b.state)&&chapterThreeUnlocked632(s)&&s!==b.state&&s?.player&&s.player!==b.state.player&&s.inventory&&s.inventory!==b.state.inventory&&Array.isArray(s.party)&&s.party!==b.state.party&&Array.isArray(s.monsters)&&s.monsters!==b.state.monsters&&!s.monsters.some(m=>b.state.monsters?.includes(m))&&Array.isArray(s.equipment)&&s.equipment!==b.state.equipment&&!s.equipment.some(i=>b.state.equipment?.includes(i))&&(!s.magicCircles||s.magicCircles!==b.state.magicCircles));
}
export function claimForestReward685(s,r,b,id,{createEquipment,createMagicCircleInstance,equipmentLimit=500}={}){
 const fail=reason=>({ok:false,reason});if(!allowed685(s,r,b)||!Object.hasOwn(rewards,id))return fail('locked');
 const l=ledgers.get(r),d=rewards[id];if(l.claimed.includes(id))return fail('claimed');
 const target=id==='bark'?hiddenId:quests[id].npc,o=r.world.objects.find(v=>v.id===target);
 if(!o||!same(r.position,o)||(id==='bark'?!l.hiddenRevealed||!!l.room:!ready(l,id)||l.room!==quests[id].room))return fail('contact');
 const receipt={ok:true,name:d.name,visualAsset:d.visualAsset};
 if(d.circleId){
  if(typeof createMagicCircleInstance!=='function')return fail('invalid');
  if(s.magicCircles?.instances?.some(i=>i.circleId===d.circleId&&i.source!=='guardianSummon702'))return fail('conflict');
  const item=createMagicCircleInstance(s,d.circleId,{level:1,source:'filnea685',locked:true,favorite:true});
  if(!item||item.circleId!==d.circleId||!s.magicCircles?.instances?.some(i=>i.instanceId===item.instanceId))return fail('invalid');
  s.magicCircles.unlocked[d.circleId]=true;
 }else{
  if(s.equipment.length>=equipmentLimit)return fail('full');
  if(s.equipment.some(i=>i.filneaReward685===id)||typeof createEquipment!=='function')return fail('conflict');
  const members=s.party.map(id=>s.monsters.find(m=>m.id===id)).filter(Boolean);if(!members.length)return fail('invalid');
  const level=chapterThreeGearLevel713(members);
  const item=createEquipment(d.slot,{rarity:'深淵',base:{name:d.name,stats:{...d.stats},...(d.weaponType?{weaponType:d.weaponType}:{})},weaponType:d.weaponType,ruleOverrides:{unsellable:true,...(d.slot==='armor'?{subslot:'armorBody'}:{})},affixes:structuredClone(d.affixes)});
  if(!item?.id||item.name!==d.name||item.slot!==d.slot||s.equipment.some(i=>i.id===item.id))return fail('invalid');
  Object.assign(item,{level,filneaReward685:id,visualAsset:d.visualAsset,locked:true,favorite:true,equippedBy:null});s.equipment.push(item);receipt.level=level;
 }
 l.claimed.push(id);if(id!=='bark')l.quests[id]='complete';return receipt;
}
export function forestRestAllowed685(s,r,b){
 if(!allowed685(s,r,b))return false;const l=ledgers.get(r),npc=r.world.objects.find(o=>o.id==='filnea:innkeeper');return l.room==='lodge'&&same(r.position,npc);
}

export function exportForest706(run){return regionData706(ledgers.get(run),'bossHint686');}
export function restoreForest706(run,data){
 if(data===null)return null;
 require706(cityGuardianRecord681(run).cleared,'Region locked');
 const l=decodeRegion706(data,{rooms:FILNEA_ROOMS685,discoveries:FILNEA_DISCOVERIES685,rewards:FILNEA_REWARDS685,quests,prerequisites:[],world:createForestWorld684(),makeRoom:createForestRoom685,region:'filnea',restoreGeometry:l=>{},reveal:revealCache,bossHint:'bossHint686'});
 ledgers.set(run,l);
 return {world:l.world,room:l.room,active:l.active,activeWorld:l.room?l.rooms[l.room]:l.world};
}
