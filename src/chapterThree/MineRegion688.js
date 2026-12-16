import {normalChapterThreeDraft706,regionData706,decodeRegion706,require706} from './ChapterThreeSaveCodec706.js';
import {polishRegionalWorld697} from './RegionalCityPolish697.js';
// GM-only mining city. Independently unlocked after Gradios; the real mine
// corridor stays blocked until the control-room power sequence is completed.
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
import {chapterThreeGearLevel713,regionalTrialRecord686,regionalTrialStatus686,REGIONAL_TRIALS686} from './RegionalTrials686.js';
const freeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
export const GRANBEL688=freeze({id:'granbel',name:'鉱山都市グランベル',route:'mine_road'});
export const GRANBEL_ROOMS688=freeze({forge:'鋼脈の鍛冶工房',control:'坑道制御所',inn:'鉱灯亭'});
export const GRANBEL_DISCOVERIES688=freeze({'granbel:ore':'黒鋼鉱の鉱脈','granbel:crystal':'雷晶石の鉱脈','granbel:blueprint':'坑道制御図','granbel:power':'坑道電源の復旧'});
export const GRANBEL_CIRCLE688='ch3_gradios_oath688';
const asset=id=>'assets/chapter-three/granbel688/'+id+'.svg';
const affix=(id,value)=>({id,value,quality:'legendary',locked:false});
export const GRANBEL_REWARDS688=freeze({
 hammer:{name:'鋼殻機兵の震鉄槌',slot:'weapon',weaponType:'hammer',stats:{atk:155,hp:55,def:28},affixes:[affix('atkPct',15),affix('earthDamage',20),affix('counterDamage',30),affix('bossDamage',18)],visualAsset:'assets/chapter-three/granbel688/hammer.webp'},
 oath:{name:'鋼殻機兵・不壊の鋼誓陣',circleId:GRANBEL_CIRCLE688,visualAsset:'assets/chapter-three/granbel688/circle.webp'},
 plate:{name:'鋼殻機兵の黒鋼重鎧',slot:'armor',stats:{hp:165,def:95,mdef:42},affixes:[affix('hpPct',18),affix('defPct',15),affix('guardPower',18),affix('damageReduction',10)],visualAsset:'assets/chapter-three/granbel688/armor.webp'}
});
const quests=freeze({
 hammer:{title:'黒鋼と雷晶の鍛造',room:'forge',npc:'granbel:smith',needs:['granbel:ore','granbel:crystal'],art:'ledger'},
 oath:{title:'眠れる坑道を起こす',room:'control',npc:'granbel:control-keeper',needs:['granbel:blueprint','granbel:power'],art:'ledger'}
});
const ledgers=new WeakMap(),same=(a,b)=>Boolean(a&&b&&a.x===b.x&&a.y===b.y),roomId=k=>'granbel-'+k,hidden='granbel:sealed-cache';
const grid=(cols,rows,fn)=>Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>fn(x,y)));
function shape(cols,rows,indoors=false){
 const tiles=grid(cols,rows,(x,y)=>x===0||y===0||x===cols-1||y===rows-1?1:0),terrain=grid(cols,rows,(x,y)=>tiles[y][x]?'wall':indoors?'wood':'stone');
 return {cols,rows,tiles,terrain,region688:GRANBEL688.id,indoors,buildings:[],objects:[],mineOpened688:false,theme:{id:'city-aurecia649',name:GRANBEL688.name,accent:'#c9ad77',variant:0,minimapWall:'#4d4a42',minimapFloor:'#b6a17e',dark:'#362d25',light:'#d7bf92',floor:'#a18b69',wall:'#524739'},chapterTwo:true,sectionPortals:[],sections:[],bosses:[],chests:[],campaignKeys:[],enemies:[],decorations:[],exit:{x:0,y:0,active:false,locked:true},hotSpring:{x:0,y:0,active:false,hidden:true},shop:null};
}
function add(w,o){if(w.tiles[o.y]?.[o.x]!==0||same(w.start,o)||w.objects.some(v=>same(v,o)))throw Error('Invalid Granbel contact '+o.id);w.objects.push(o);return o;}
function building(w,b){for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++){if(w.tiles[y]?.[x]!==0)throw Error('Granbel building collision '+b.id);w.tiles[y][x]=1;}w.buildings.push(b);return b;}
function npc(w,id,label,x,y,role,text,kind='human'){return add(w,{id,type:'npc',label,text,x,y,kind,species659:kind==='monster'?'beast':'human',role659:role,look659:(x+y)%8});}
function inspect(w,id,label,x,y,kind,text){return add(w,{id,type:'inspect',label,text,x,y,kind});}
export function createGranbelWorld688(){
 const w=shape(44,38);w.start={x:22,y:2};
 for(let y=1;y<w.rows-1;y++)for(let x=1;x<w.cols-1;x++){
  const rail=x>=21&&x<=23,wall=(y===24||y===25);
  w.terrain[y][x]=wall?(rail?'mine_gate':'rock'):rail?'rail':y>=26?'mine_floor':(y>=13&&y<=15?'plaza':'stone');
  w.tiles[y][x]=wall?1:0;
 }
 for(const [key,x,y,kind] of [['forge',8,6,'forge'],['control',29,6,'church'],['inn',8,16,'inn']]){
  const id=roomId(key),b=building(w,{id,x,y,w:5,h:4,kind,variant:0,label:GRANBEL_ROOMS688[key],mineFacade688:key});
  b.door=add(w,{id:'door:'+id,type:'door',district:id,label:b.label,x:x+2,y:y+4});
 }
 for(const [id,x,y,bw,bh,kind] of [['ore-a',3,5,3,3,'mineOre688'],['ore-b',35,5,3,3,'mineOre688'],['ore-c',3,28,4,4,'mineOre688'],['ore-d',35,28,3,3,'mineOre688'],['cart-a',17,8,2,2,'mineCart688'],['cart-b',26,18,2,2,'mineCart688'],['cart-c',15,31,2,2,'mineCart688'],['crates-a',6,10,2,2,'crates'],['crates-b',33,20,2,2,'crates'],['lamp-a',19,12,1,1,'lamp'],['lamp-b',25,22,1,1,'lamp'],['lamp-c',19,30,1,1,'lamp'],['lamp-d',25,34,1,1,'lamp'],['bench',14,18,2,1,'bench']])building(w,{id:'granbel:'+id,x,y,w:bw,h:bh,kind,variant:0});
 add(w,{id:'exit:granbel',type:'exit',label:'アウレシアへ戻る',district:'inn',x:22,y:1,kind:'exit'});
 npc(w,'granbel:guide','鉱山の案内人',22,5,'traveler','ようこそ、グランベルへ。人間も魔物も協力して鋼を鍛える街だ。坑道は制御所で電源を復旧するまで閉じている。');
 npc(w,'granbel:miner','鉱石掘りの魔物',16,13,'smith','西側の黒鋼鉱と東側の雷晶石を確認してくれ。鍛冶工房に報告するといい。','monster');
 npc(w,'granbel:merchant','鉱石商人',31,16,'merchant','雷晶石は照明や坑道の動力にも使われる。制御所の古い図面を読むと起動方法が分かるぞ。');
 npc(w,'granbel:warden','坑道の監視兵',24,22,'guard','南の坑道は電源が復旧するまで立ち入り禁止だ。');
 add(w,{id:'granbel:boss-ferrogon',type:'gate',label:REGIONAL_TRIALS686.ferrogon.name,text:'坑道の奥で熔核機獣が暴走している。討伐は任意。',x:22,y:33,kind:'guardian'});
 inspect(w,'granbel:ore',GRANBEL_DISCOVERIES688['granbel:ore'],5,13,'stone','黒鋼鉱の硬度と純度を確認した。工房に役立つ記録だ。');
 inspect(w,'granbel:crystal',GRANBEL_DISCOVERIES688['granbel:crystal'],36,17,'stone','雷晶石の組成を記録した。黒鋼と合わせると鋼殻機兵の武器を再現できる。');
 return polishRegionalWorld697(w,'granbel');
}
export function createGranbelRoom688(key){
 if(!Object.hasOwn(GRANBEL_ROOMS688,key))return null;
 const w=shape(19,16,true);w.interiorId=roomId(key);w.start={x:9,y:12};
 const sets={forge:[[2,2,5,3,'forge'],[12,2,5,2,'weaponrack'],[2,8,5,2,'counter'],[13,9,3,2,'crates']],control:[[2,2,5,2,'shelf'],[12,2,5,2,'crates'],[7,7,5,2,'altar'],[2,10,4,1,'table']],inn:[[2,2,4,3,'bed'],[13,2,4,3,'bed'],[2,8,5,2,'counter'],[13,9,3,2,'table']]};
 for(const [x,y,bw,bh,kind] of sets[key])building(w,{id:w.interiorId+':'+kind+':'+x+':'+y,kind,x,y,w:bw,h:bh,room658:w.interiorId,variant:0});
 if(key==='forge')npc(w,'granbel:smith','鋼脈工房の親方',9,5,'smith','黒鋼鉱と雷晶石の記録があれば、鋼殻機兵の武器を再現できる。');
 if(key==='control'){
  npc(w,'granbel:control-keeper','坑道制御技師',9,4,'smith','制御図を読んでから電源盤を操作すれば、南の坑道の遮断機が開く。');
  inspect(w,'granbel:blueprint',GRANBEL_DISCOVERIES688['granbel:blueprint'],3,5,'record','制御図に安全な電源復旧手順が記されていた。');
  inspect(w,'granbel:power','坑道電源盤',14,6,'forge','制御図の手順で電源を復旧した。南の坑道の遮断機が開いた。');
 }
 if(key==='inn')npc(w,'granbel:innkeeper','鉱灯亭の主人',9,5,'tavern','消耗した部隊を休ませていきなさい。ここでは無料だよ。');
 add(w,{id:'exit:'+w.interiorId,type:'exit',district:key==='control'?'church':'inn',label:'鉱山へ戻る',x:9,y:14,kind:'exit'});return polishRegionalWorld697(w,'granbel');
}
export function mineActive688(run){const l=run&&ledgers.get(run);return Boolean(l?.active&&run.world===(l.room?l.rooms[l.room]:l.world)&&run.interiorId==null);}
export function mineRecord688(run){const l=run&&ledgers.get(run);return {active:mineActive688(run),visits:l?.visits??0,room:l?.room??null,discoveries:[...(l?.discoveries??[])],entered:[...(l?.entered??[])],quests:{...(l?.quests??{})},claimed:[...(l?.claimed??[])],powered:l?.discoveries.includes('granbel:power')??false};}
export function mineContext688(run,overview=false){if(!mineActive688(run))return null;const l=ledgers.get(run);return {world:overview?l.world:run.world,room:!overview&&l.room?roomId(l.room):null,position:overview&&l.room?l.returnPoint:run.position,title:!overview&&l.room?GRANBEL_ROOMS688[l.room]:GRANBEL688.name};}
function allowed(s,r,b){
 if(normalChapterThreeDraft706(s,r,b))return true;
 return Boolean(s&&r&&b?.preview634===true&&b.city649===true&&chapterThreeUnlocked632(s)&&chapterThreeUnlocked632(b.state)&&s!==b.state&&s.player&&s.player!==b.state.player&&s.inventory&&s.inventory!==b.state.inventory&&Array.isArray(s.party)&&s.party!==b.state.party&&Array.isArray(s.monsters)&&s.monsters!==b.state.monsters&&!s.monsters.some(m=>b.state.monsters?.includes(m))&&Array.isArray(s.equipment)&&s.equipment!==b.state.equipment&&!s.equipment.some(i=>b.state.equipment?.includes(i))&&(!s.magicCircles||s.magicCircles!==b.state.magicCircles));
}
export function enterMine688(s,r,b){
 if(!allowed(s,r,b)||mineActive688(r)||regionalTrialStatus686(s,r,b,'gradios').status!=='cleared')return false;
 let l=ledgers.get(r);if(!l){l={active:false,world:createGranbelWorld688(),rooms:{},room:null,returnPoint:null,visits:0,discoveries:[],entered:[],quests:{},claimed:[],hiddenRevealed:false};ledgers.set(r,l);}
 l.active=true;l.visits++;l.room=null;r.world=l.world;r.room=0;r.position={...l.world.start};return true;
}
const ready=(l,id)=>l.quests[id]==='accepted'&&quests[id].needs.every(k=>l.discoveries.includes(k));
function reveal(l){
 if(l.hiddenRevealed||!Object.keys(GRANBEL_DISCOVERIES688).every(k=>l.discoveries.includes(k)))return false;
 add(l.world,{id:hidden,type:'inspect',label:'封鎖坑道の鋼殻の箱',text:'復旧した坑道の奥で、鋼殻機兵の紋章を刻んだ箱を発見した。',x:39,y:33,kind:'garden_cache'});l.hiddenRevealed=true;return true;
}
export function mineInteract688(run,requested){
 if(!mineActive688(run)||!regionalTrialRecord686(run,'gradios').cleared)return {ok:false};
 const l=ledgers.get(run),o=run.world.objects.find(v=>v.id===requested?.id);if(!o||!same(run.position,o))return {ok:false};
 if(o.type==='door'&&!l.room){
  const key=Object.keys(GRANBEL_ROOMS688).find(k=>'door:'+roomId(k)===o.id),p={x:o.x,y:o.y+1};if(!key||l.world.tiles[p.y]?.[p.x]!==0)return {ok:false};
  l.rooms[key]??=createGranbelRoom688(key);l.room=key;l.returnPoint=p;if(!l.entered.includes(key))l.entered.push(key);
  run.world=l.rooms[key];run.room=1;run.position={...run.world.start};return {ok:true,transition:true};
 }
 if(l.room&&o.id==='exit:'+roomId(l.room)){
  const p=l.returnPoint;if(!p||l.world.tiles[p.y]?.[p.x]!==0)return {ok:false};
  l.room=null;l.returnPoint=null;run.world=l.world;run.room=0;run.position={...p};return {ok:true,transition:true};
 }
 if(!l.room&&o.id==='exit:granbel'){
  const gate=run.exterior.objects.find(v=>v.id==='gate:mine_road'),p=gate&&{x:gate.x,y:gate.y-1};if(!p||run.exterior.tiles[p.y]?.[p.x]!==0)return {ok:false};
  l.active=false;run.world=run.exterior;run.room=0;run.position=p;return {ok:true,transition:true};
 }
 if(o.id==='granbel:boss-ferrogon'&&!l.room&&l.world.mineOpened688===true){l.bossHint688=true;return {ok:true,title:o.label,text:o.text,guardian681:'ferrogon',required679:false};}
 if(o.id===hidden)return {ok:l.hiddenRevealed,title:o.label,text:l.claimed.includes('plate')?'箱はすでに開けた。':o.text,...(!l.claimed.includes('plate')&&l.hiddenRevealed?{mineReward688:'plate',art677:'medallion',required679:true}:{})};
 if(o.type==='inspect'){
  if(!Object.hasOwn(GRANBEL_DISCOVERIES688,o.id))return {ok:false};
  if(o.id==='granbel:power'&&!l.discoveries.includes('granbel:blueprint'))return {ok:true,title:o.label,text:'安全な起動手順が分からない。近くにある制御図を確認しよう。'};
  const first=!l.discoveries.includes(o.id);if(first)l.discoveries.push(o.id);
  if(o.id==='granbel:power'){for(let y=24;y<=25;y++)for(let x=21;x<=23;x++){l.world.tiles[y][x]=0;l.world.terrain[y][x]='rail';}l.world.mineOpened688=true;const control=l.world.buildings.find(b=>b.mineFacade688==='control');if(control)control.powerOn688=true;}
  const opened=reveal(l);
  return {ok:true,title:o.label,text:o.text+(first?'\n【グランベル・発見記録】':'')+(opened?'\n坑道の奥で、古い鋼殻の紋様が光った。':''),required679:first};
 }
 if(o.type==='npc'){
  const id=Object.keys(quests).find(k=>quests[k].npc===o.id);
  if(id){const q=quests[id];if(l.claimed.includes(id))return {ok:true,title:o.label,text:'鋼の力を、仲間のために使ってくれ。'};
   if(!l.quests[id]){l.quests[id]='accepted';return {ok:true,title:o.label,text:o.text+'\n【依頼更新】'+q.title+'\n'+q.needs.map(k=>GRANBEL_DISCOVERIES688[k]).join('と')+'を確認し、報告する。\n報酬：'+GRANBEL_REWARDS688[id].name,required679:true,art677:q.art};}
   if(ready(l,id))return {ok:true,title:o.label,text:'必要な準備は整った。鋼殻機兵の力を授けよう。',mineReward688:id,required679:true,art677:q.art};
   return {ok:true,title:o.label,text:'未確認：'+q.needs.filter(k=>!l.discoveries.includes(k)).map(k=>GRANBEL_DISCOVERIES688[k]).join('、')};
  }
  if(o.id==='granbel:warden'){l.bossHint688=true;return {ok:true,title:o.label,text:o.text+'\n【任意依頼】南の坑道に熔核機獣フェロガンがいる。討伐報酬は熔核の歯車環だ。',required679:true};}
  return {ok:true,title:o.label,text:o.text,...(o.id==='granbel:innkeeper'?{mineRest688:true}:{})};
 }
 return {ok:false};
}
export function mineDestinations688(run){
 if(!mineActive688(run))return [];const l=ledgers.get(run),out=[{id:'return-aurecia',kind:'side',title:'アウレシアへ戻る（任意）',target:'exit:granbel',room:null}];
 if(l.bossHint688&&!regionalTrialRecord686(run,'ferrogon').cleared){const unlocked=l.discoveries.includes('granbel:power'),chart=l.discoveries.includes('granbel:blueprint');out.push({id:'granbel-ferrogon',kind:'side',title:unlocked?'任意・熔核機獣フェロガン':'任意・坑道の電源を復旧',target:unlocked?'granbel:boss-ferrogon':chart?'granbel:power':'granbel:blueprint',room:unlocked?null:roomId('control')});}
 for(const [id,q] of Object.entries(quests)){
  if(l.quests[id]!=='accepted')continue;const missing=q.needs.filter(k=>!l.discoveries.includes(k));
  if(!missing.length)out.push({id:'granbel-'+id,kind:'side',title:q.title+'・報告',target:q.npc,room:roomId(q.room)});
  else for(const k of missing){if(k==='granbel:power'&&missing.includes('granbel:blueprint'))continue;out.push({id:'granbel-'+id,kind:'side',title:GRANBEL_DISCOVERIES688[k],target:k,room:k==='granbel:blueprint'||k==='granbel:power'?roomId('control'):null});}
 }
 return out;
}
export function mineJournal688(run){
 const l=run&&ledgers.get(run);if(!l)return null;const active=[],complete=[];
 for(const [id,q] of Object.entries(quests)){
  if(l.claimed.includes(id))complete.push({id:'granbel-'+id,title:q.title,next:'完了・'+GRANBEL_REWARDS688[id].name,art:q.art});
  else if(l.quests[id]==='accepted')active.push({id:'granbel-'+id,title:q.title,next:(ready(l,id)?GRANBEL_ROOMS688[q.room]+'へ報告':q.needs.filter(k=>!l.discoveries.includes(k)).map(k=>GRANBEL_DISCOVERIES688[k]).join('、')+'を確認')+'\n報酬：'+GRANBEL_REWARDS688[id].name,art:q.art});
 }
 if(l.bossHint688){const v=regionalTrialRecord686(run,'ferrogon');if(v.cleared)complete.push({id:'granbel-ferrogon',title:'熔核機獣の討伐',next:v.rewarded?'討伐・熔核の歯車環獲得':'討伐済み・現地で報酬受領可能',art:'medallion'});else active.push({id:'granbel-ferrogon',title:'熔核機獣の討伐',next:'坑道の電源を復旧し、南の坑道にいるフェロガンに挑戦（任意）',art:'ledger'});}
 if(l.claimed.includes('plate'))complete.push({id:'granbel-plate',title:'封鎖坑道の贈り物',next:'発見済み・'+GRANBEL_REWARDS688.plate.name,art:'medallion'});
 return {active,complete,discoveries:l.discoveries.map(id=>({id,title:GRANBEL_DISCOVERIES688[id],place:GRANBEL688.name,art:'ledger'})),entered:l.entered.length,visits:l.visits,claimed:[...l.claimed]};
}
export function claimMineReward688(s,r,b,id,{createEquipment,createMagicCircleInstance,equipmentLimit=500}={}){
 const fail=reason=>({ok:false,reason});
 if(!allowed(s,r,b)||!mineActive688(r)||!regionalTrialRecord686(r,'gradios').cleared||!Object.hasOwn(GRANBEL_REWARDS688,id))return fail('locked');
 const l=ledgers.get(r),d=GRANBEL_REWARDS688[id];if(l.claimed.includes(id))return fail('claimed');
 const o=r.world.objects.find(v=>v.id===(id==='plate'?hidden:quests[id].npc));
 if(!same(r.position,o)||(id==='plate'?l.room||!l.hiddenRevealed:l.room!==quests[id].room||!ready(l,id)))return fail('contact');
 const receipt={ok:true,name:d.name,visualAsset:d.visualAsset};
 if(d.circleId){
  if(typeof createMagicCircleInstance!=='function'||s.magicCircles?.instances?.some(i=>i.circleId===d.circleId&&i.source!=='guardianSummon702'))return fail('conflict');
  const item=createMagicCircleInstance(s,d.circleId,{level:1,source:'granbel688',locked:true,favorite:true});
  if(!item||item.circleId!==d.circleId||!s.magicCircles?.instances?.some(i=>i.instanceId===item.instanceId))return fail('invalid');
  s.magicCircles.unlocked[d.circleId]=true;
 }else{
  if(s.equipment.length>=equipmentLimit)return fail('full');
  if(typeof createEquipment!=='function'||s.equipment.some(i=>i.mineReward688===id))return fail('conflict');
  const members=s.party.map(id=>s.monsters.find(m=>m.id===id)).filter(Boolean);if(!members.length)return fail('invalid');
  const level=chapterThreeGearLevel713(members);
  const item=createEquipment(d.slot,{rarity:'深淵',base:{name:d.name,stats:{...d.stats},...(d.weaponType?{weaponType:d.weaponType}:{})},weaponType:d.weaponType,ruleOverrides:{unsellable:true,...(d.slot==='armor'?{subslot:'armorBody'}:{})},affixes:structuredClone(d.affixes)});
  if(!item?.id||item.name!==d.name||item.slot!==d.slot||s.equipment.some(i=>i.id===item.id))return fail('invalid');
  Object.assign(item,{level,mineReward688:id,visualAsset:d.visualAsset,locked:true,favorite:true,equippedBy:null});s.equipment.push(item);receipt.level=level;
 }
 l.claimed.push(id);if(id!=='plate')l.quests[id]='complete';return receipt;
}
export function mineRestAllowed688(s,r,b){const l=r&&ledgers.get(r);return Boolean(allowed(s,r,b)&&mineActive688(r)&&l.room==='inn'&&same(r.position,r.world.objects.find(o=>o.id==='granbel:innkeeper')));}

export function exportMine706(run){return regionData706(ledgers.get(run),'bossHint688');}
export function restoreMine706(run,data){
 if(data===null)return null;
 require706(regionalTrialRecord686(run,'gradios').cleared,'Region locked');
 const l=decodeRegion706(data,{rooms:GRANBEL_ROOMS688,discoveries:GRANBEL_DISCOVERIES688,rewards:GRANBEL_REWARDS688,quests,prerequisites:[['granbel:power',['granbel:blueprint']]],world:createGranbelWorld688(),makeRoom:createGranbelRoom688,region:'granbel',restoreGeometry:l=>{if(l.discoveries.includes('granbel:power')){for(let y=24;y<=25;y++)for(let x=21;x<=23;x++){l.world.tiles[y][x]=0;l.world.terrain[y][x]='rail';}l.world.mineOpened688=true;const control=l.world.buildings.find(b=>b.mineFacade688==='control');if(control)control.powerOn688=true;}},reveal:reveal,bossHint:'bossHint688'});
 ledgers.set(run,l);
 return {world:l.world,room:l.room,active:l.active,activeWorld:l.room?l.rooms[l.room]:l.world};
}
