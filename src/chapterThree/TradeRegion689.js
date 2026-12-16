import {normalChapterThreeDraft706,regionData706,decodeRegion706,require706} from './ChapterThreeSaveCodec706.js';
import {polishRegionalWorld697} from './RegionalCityPolish697.js';
// GM-only trading city; independent of other regions and ordinary saves.
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
import {chapterThreeGearLevel713,regionalTrialStatus686,regionalTrialRecord686} from './RegionalTrials686.js';

const deepFreeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const x of Object.values(v))deepFreeze(x);Object.freeze(v);}return v;};
export const MERCADIA689=deepFreeze({id:'mercadia',name:'交易都市メルカディア',route:'trade_road',guardian:'velx'});
export const TRADE_ROOMS689=deepFreeze({guild:'交易商会',archive:'契約文書館',inn:'旅商人の宿'});
export const TRADE_DISCOVERIES689=deepFreeze({'mercadia:invoice':'隊商の荷札','mercadia:seal':'偽造印章','mercadia:register':'原本契約台帳','mercadia:audit':'契約照合の完了'});
export const TRADE_CIRCLE689='ch3_velx_covenant689';
const asset=id=>'assets/chapter-three/mercadia689/'+id+'.svg';
const affix=(id,value)=>({id,value,quality:'legendary',locked:false});
export const TRADE_REWARDS689=deepFreeze({
 staff:{name:'契約魔の黒印杖',slot:'weapon',weaponType:'staff',stats:{matk:155,mp:75,spd:18},affixes:[affix('matkPct',15),affix('darkDamage',20),affix('mpCostReduction',12),affix('bossDamage',18)],visualAsset:'assets/chapter-three/mercadia689/staff.webp'},
 covenant:{name:'契約魔・双印の盟約陣',circleId:TRADE_CIRCLE689,visualAsset:'assets/chapter-three/mercadia689/circle.webp'},
 mantle:{name:'契約魔の盟約衣',slot:'armor',stats:{hp:135,mp:75,mdef:95},affixes:[affix('hpPct',18),affix('mdefPct',15),affix('mpCostReduction',12),affix('damageReduction',10)],visualAsset:'assets/chapter-three/mercadia689/mantle.webp'}
});
const quests=deepFreeze({
 staff:{title:'失われた隊商記録',room:'guild',npc:'mercadia:guildmaster',needs:['mercadia:invoice','mercadia:seal']},
 covenant:{title:'契約の真偽',room:'archive',npc:'mercadia:archivist',needs:['mercadia:register','mercadia:audit']}
});
const ledger=new WeakMap(),same=(a,b)=>Boolean(a&&b&&a.x===b.x&&a.y===b.y),roomId=k=>'mercadia-'+k,hidden='mercadia:sealed-cache';
const grid=(cols,rows,f)=>Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>f(x,y)));
function shape(cols,rows,indoors=false){
 const tiles=grid(cols,rows,(x,y)=>x===0||y===0||x===cols-1||y===rows-1?1:0);
 return {cols,rows,tiles,terrain:grid(cols,rows,(x,y)=>tiles[y][x]?'wall':indoors?'wood':'stone'),region689:'mercadia',indoors,buildings:[],objects:[],tradeOpened689:false,theme:{id:'city-aurecia649',name:MERCADIA689.name,accent:'#d2ae68',variant:0,minimapWall:'#635247',minimapFloor:'#c2a780',dark:'#392f27',light:'#ead2a1',floor:'#b49b74',wall:'#645343'},chapterTwo:true,sectionPortals:[],sections:[],bosses:[],chests:[],campaignKeys:[],enemies:[],decorations:[],exit:{x:0,y:0,active:false,locked:true},hotSpring:{x:0,y:0,active:false,hidden:true},shop:null};
}
function add(w,o){
 if(w.tiles[o.y]?.[o.x]!==0||same(w.start,o)||w.objects.some(v=>same(v,o)||v.id===o.id))throw Error('Invalid Mercadia contact '+o.id);
 w.objects.push(o);return o;
}
function building(w,b){
 for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++){
  if(w.tiles[y]?.[x]!==0||w.objects.some(o=>o.x===x&&o.y===y)||same(w.start,{x,y}))throw Error('Mercadia building collision '+b.id);
  w.tiles[y][x]=1;
 }
 w.buildings.push(b);return b;
}
function npc(w,id,label,x,y,role,text,kind='human'){return add(w,{id,type:'npc',label,text,x,y,kind,species659:kind==='monster'?'horned':'human',role659:role,look659:(x+y)%8});}
function inspect(w,id,label,x,y,kind,text){return add(w,{id,type:'inspect',label,text,x,y,kind});}
export function createMercadiaWorld689(){
 const w=shape(46,38);w.start={x:2,y:18};
 // West entry and central market; the east bonded warehouse is truly blocked.
 for(let y=1;y<w.rows-1;y++)for(let x=1;x<w.cols-1;x++){
  if(x===33||x===34){w.tiles[y][x]=1;w.terrain[y][x]='wall';}
  else w.terrain[y][x]=y>=16&&y<=20?'plaza':(x<33&&x>=10&&x<=28?'stone':'grass');
 }
 for(const [key,x,y,kind] of [['guild',8,5,'exchange'],['archive',23,5,'library'],['inn',9,27,'inn']]){
  const id=roomId(key),b=building(w,{id,x,y,w:6,h:5,kind,variant:0,label:TRADE_ROOMS689[key],tradeFacade689:key});
  b.door=add(w,{id:'door:'+id,type:'door',district:id,label:b.label,x:x+3,y:y+5});
 }
 for(const [id,x,y,bw,bh,kind] of [['stall-a',8,13,3,2,'shop'],['stall-b',17,13,3,2,'shop'],['stall-c',25,13,3,2,'shop'],['stall-d',20,23,3,2,'shop'],['cargo-a',4,25,2,2,'crates'],['cargo-b',29,24,2,2,'crates'],['cargo-c',38,6,3,2,'crates'],['cargo-d',38,28,3,2,'crates'],['bench-a',15,22,2,1,'bench'],['lamp-a',5,15,1,1,'lamp'],['lamp-b',30,15,1,1,'lamp']])building(w,{id:'mercadia:'+id,x,y,w:bw,h:bh,kind,variant:0});
 add(w,{id:'exit:mercadia',type:'exit',label:'アウレシアへ戻る',district:'inn',x:1,y:18,kind:'exit'});
 npc(w,'mercadia:guide','隊商の案内人',5,18,'traveler','メルカディアは人間と魔物の隊商が行き交う交易の街。東の保税倉庫は契約の照合が済むまで閉鎖されている。');
 npc(w,'mercadia:merchant','行商の魔物',14,15,'merchant','市場の荷札と偽造印章を調べてほしい。商会が隊商の記録を探している。','monster');
 npc(w,'mercadia:scrivener','契約の代書人',24,21,'scholar','文書館に原本がある。証拠を確認してから照合卓を調べれば、倉庫への封印を解ける。');
 npc(w,'mercadia:warden','保税倉庫の監視兵',31,18,'guard','倉庫では虚偽の契約から生まれた魔物が暴走している。契約照合が先だ。');
 inspect(w,'mercadia:invoice',TRADE_DISCOVERIES689['mercadia:invoice'],6,23,'record','積荷の識別番号と本来の届け先を記録した。');
 inspect(w,'mercadia:seal',TRADE_DISCOVERIES689['mercadia:seal'],28,27,'record','市場の不自然な印章を発見した。原本との照合が必要だ。');
 add(w,{id:'mercadia:boss-mimic',type:'gate',label:'偽契約の魔櫃ヴァウル',text:'保税倉庫の奥で偽契約の魔櫃が暴走している。討伐は任意。',x:41,y:18,kind:'guardian'});
 return polishRegionalWorld697(w,'mercadia');
}
export function createMercadiaRoom689(key){
 if(!Object.hasOwn(TRADE_ROOMS689,key))return null;
 const w=shape(19,16,true);w.interiorId=roomId(key);w.start={x:9,y:12};
 const sets={guild:[[2,2,5,3,'shelf'],[12,2,5,2,'crates'],[2,8,5,2,'counter'],[13,9,3,2,'table']],archive:[[2,2,5,2,'shelf'],[12,2,5,2,'shelf'],[7,7,5,2,'table'],[2,10,4,1,'table']],inn:[[2,2,4,3,'bed'],[13,2,4,3,'bed'],[2,8,5,2,'counter'],[13,9,3,2,'table']]};
 for(const [x,y,bw,bh,kind] of sets[key])building(w,{id:w.interiorId+':'+kind+':'+x+':'+y,kind,x,y,w:bw,h:bh,room658:w.interiorId,variant:0});
 if(key==='guild')npc(w,'mercadia:guildmaster','交易商会の長',9,5,'merchant','隊商の荷札と偽造印章の記録を集めてくれ。契約魔の杖を再現できる。');
 if(key==='archive'){
  npc(w,'mercadia:archivist','契約文書館の司書',9,4,'scholar','原本台帳を読み、照合卓で荷札と印章の記録を照合してほしい。');
  inspect(w,'mercadia:register',TRADE_DISCOVERIES689['mercadia:register'],3,5,'record','原本の署名・印章・届け先を記録した。');
  inspect(w,'mercadia:audit','契約照合卓',14,6,'record','原本・荷札・印章の不一致を特定した。東の保税倉庫への封印が解除された。');
 }
 if(key==='inn')npc(w,'mercadia:innkeeper','旅商人の宿の主人',9,5,'tavern','消耗した部隊を休ませていきなさい。ここでは無料だよ。');
 add(w,{id:'exit:'+w.interiorId,type:'exit',district:key==='archive'?'library':'inn',label:'交易都市へ戻る',x:9,y:14,kind:'exit'});return polishRegionalWorld697(w,'mercadia');
}
export function tradeActive689(run){const l=run&&ledger.get(run);return Boolean(l?.active&&run.world===(l.room?l.rooms[l.room]:l.world)&&run.interiorId==null);}
export function tradeRecord689(run){const l=run&&ledger.get(run);return {active:tradeActive689(run),visits:l?.visits??0,room:l?.room??null,discoveries:[...(l?.discoveries??[])],entered:[...(l?.entered??[])],quests:{...(l?.quests??{})},claimed:[...(l?.claimed??[])],audited:l?.discoveries.includes('mercadia:audit')??false};}
export function tradeContext689(run,overview=false){if(!tradeActive689(run))return null;const l=ledger.get(run);return {world:overview?l.world:run.world,room:!overview&&l.room?roomId(l.room):null,position:overview&&l.room?l.returnPoint:run.position,title:!overview&&l.room?TRADE_ROOMS689[l.room]:MERCADIA689.name};}
function allowed(s,r,b){
 if(normalChapterThreeDraft706(s,r,b))return true;
 return Boolean(s&&r&&b?.preview634===true&&b.city649===true&&chapterThreeUnlocked632(s)&&chapterThreeUnlocked632(b.state)&&s!==b.state&&s.player&&s.player!==b.state.player&&s.inventory&&s.inventory!==b.state.inventory&&Array.isArray(s.party)&&s.party!==b.state.party&&Array.isArray(s.monsters)&&s.monsters!==b.state.monsters&&!s.monsters.some(m=>b.state.monsters?.includes(m))&&Array.isArray(s.equipment)&&s.equipment!==b.state.equipment&&!s.equipment.some(i=>b.state.equipment?.includes(i))&&(!s.magicCircles||s.magicCircles!==b.state.magicCircles));
}
export function enterTrade689(s,r,b){
 if(!allowed(s,r,b)||tradeActive689(r)||regionalTrialStatus686(s,r,b,MERCADIA689.guardian).status!=='cleared')return false;
 let l=ledger.get(r);if(!l){l={active:false,world:createMercadiaWorld689(),rooms:{},room:null,returnPoint:null,visits:0,discoveries:[],entered:[],quests:{},claimed:[],hiddenRevealed:false};ledger.set(r,l);}
 l.active=true;l.visits++;l.room=null;r.world=l.world;r.room=0;r.position={...l.world.start};return true;
}
const ready=(l,id)=>l.quests[id]==='accepted'&&quests[id].needs.every(k=>l.discoveries.includes(k));
const auditPrereqs=['mercadia:invoice','mercadia:seal','mercadia:register'];
function reveal(l){
 if(l.hiddenRevealed||!Object.keys(TRADE_DISCOVERIES689).every(k=>l.discoveries.includes(k)))return false;
 add(l.world,{id:hidden,type:'inspect',label:'隊商の古い保管箱',text:'正しい契約の印章を刻んだ古い箱を発見した。',x:42,y:31,kind:'garden_cache'});l.hiddenRevealed=true;return true;
}
export function tradeInteract689(run,requested){
 if(!tradeActive689(run)||!regionalTrialRecord686(run,MERCADIA689.guardian).cleared)return {ok:false};
 const l=ledger.get(run),o=run.world.objects.find(v=>v.id===requested?.id);if(!o||!same(run.position,o))return {ok:false};
 if(o.type==='door'&&!l.room){
  const key=Object.keys(TRADE_ROOMS689).find(k=>'door:'+roomId(k)===o.id),p={x:o.x,y:o.y+1};if(!key||l.world.tiles[p.y]?.[p.x]!==0)return {ok:false};
  l.rooms[key]??=createMercadiaRoom689(key);l.room=key;l.returnPoint=p;if(!l.entered.includes(key))l.entered.push(key);run.world=l.rooms[key];run.room=1;run.position={...run.world.start};return {ok:true,transition:true};
 }
 if(l.room&&o.id==='exit:'+roomId(l.room)){
  const p=l.returnPoint;if(!p||l.world.tiles[p.y]?.[p.x]!==0)return {ok:false};l.room=null;l.returnPoint=null;run.world=l.world;run.room=0;run.position={...p};return {ok:true,transition:true};
 }
 if(!l.room&&o.id==='exit:mercadia'){
  const gate=run.exterior.objects.find(v=>v.id==='gate:trade_road'),p=gate&&{x:gate.x-1,y:gate.y};if(!p||run.exterior.tiles[p.y]?.[p.x]!==0)return {ok:false};
  l.active=false;run.world=run.exterior;run.room=0;run.position=p;return {ok:true,transition:true};
 }
 if(o.id==='mercadia:boss-mimic'&&!l.room&&l.world.tradeOpened689){l.bossHint689=true;return {ok:true,title:o.label,text:o.text,guardian681:'mercadia_mimic',required679:false};}
 if(o.id===hidden)return {ok:l.hiddenRevealed,title:o.label,text:l.claimed.includes('mantle')?'箱はすでに開けた。':o.text,...(!l.claimed.includes('mantle')&&l.hiddenRevealed?{tradeReward689:'mantle',art677:'medallion',required679:true}:{})};
 if(o.type==='inspect'){
  if(!Object.hasOwn(TRADE_DISCOVERIES689,o.id))return {ok:false};
  if(o.id==='mercadia:audit'&&!auditPrereqs.every(k=>l.discoveries.includes(k)))return {ok:true,title:o.label,text:'照合に必要な証拠が足りない：'+auditPrereqs.filter(k=>!l.discoveries.includes(k)).map(k=>TRADE_DISCOVERIES689[k]).join('、')};
  const first=!l.discoveries.includes(o.id);if(first)l.discoveries.push(o.id);
  if(o.id==='mercadia:audit'){for(let x=33;x<=34;x++)for(let y=17;y<=19;y++){l.world.tiles[y][x]=0;l.world.terrain[y][x]='plaza';}l.world.tradeOpened689=true;}
  const opened=reveal(l);
  return {ok:true,title:o.label,text:o.text+(first?'\n【メルカディア・発見記録】':'')+(opened?'\n倉庫の奥で古い紋章が光った。':''),required679:first};
 }
 if(o.type==='npc'){
  const id=Object.keys(quests).find(k=>quests[k].npc===o.id);
  if(id){const q=quests[id];if(l.claimed.includes(id))return {ok:true,title:o.label,text:'正しい契約を、仲間のために使ってくれ。'};
   if(!l.quests[id]){l.quests[id]='accepted';return {ok:true,title:o.label,text:o.text+'\n【依頼更新】'+q.title+'\n報酬：'+TRADE_REWARDS689[id].name,required679:true,art677:'ledger'};}
   if(ready(l,id))return {ok:true,title:o.label,text:'必要な記録が揃った。契約魔の力を授けよう。',tradeReward689:id,required679:true,art677:'ledger'};
   return {ok:true,title:o.label,text:'未確認：'+q.needs.filter(k=>!l.discoveries.includes(k)).map(k=>TRADE_DISCOVERIES689[k]).join('、')};
  }
  if(o.id==='mercadia:warden'){l.bossHint689=true;return {ok:true,title:o.label,text:o.text+'\n【任意依頼】倉庫の魔櫃を鎮める。',required679:true};}
  return {ok:true,title:o.label,text:o.text,...(o.id==='mercadia:innkeeper'?{tradeRest689:true}:{})};
 }
 return {ok:false};
}
function remaining(l,q){const out=q.needs.filter(k=>!l.discoveries.includes(k));if(out.includes('mercadia:audit'))return [...new Set([...out.filter(k=>k!=='mercadia:audit'),...auditPrereqs.filter(k=>!l.discoveries.includes(k)),...(auditPrereqs.every(k=>l.discoveries.includes(k))?['mercadia:audit']:[])])];return out;}
export function tradeDestinations689(run){
 if(!tradeActive689(run))return [];const l=ledger.get(run),out=[{id:'return-aurecia',kind:'side',title:'アウレシアへ戻る（任意）',target:'exit:mercadia',room:null}];
 const room=k=>['mercadia:register','mercadia:audit'].includes(k)?roomId('archive'):null;
 if(l.bossHint689&&!regionalTrialRecord686(run,'mercadia_mimic').cleared){
  if(l.world.tradeOpened689)out.push({id:'mercadia-mimic',kind:'side',title:'任意・偽契約の魔櫃',target:'mercadia:boss-mimic',room:null});
  else for(const k of remaining(l,{needs:['mercadia:audit']}))out.push({id:'mercadia-mimic',kind:'side',title:TRADE_DISCOVERIES689[k],target:k,room:room(k)});
 }
 for(const [id,q] of Object.entries(quests)){
  if(l.quests[id]!=='accepted')continue;
  if(ready(l,id))out.push({id:'mercadia-'+id,kind:'side',title:q.title+'・報告',target:q.npc,room:roomId(q.room)});
  else for(const k of remaining(l,q))out.push({id:'mercadia-'+id,kind:'side',title:TRADE_DISCOVERIES689[k],target:k,room:room(k)});
 }
 return out;
}
export function tradeJournal689(run){
 const l=run&&ledger.get(run);if(!l)return null;const active=[],complete=[];
 for(const [id,q] of Object.entries(quests)){
  if(l.claimed.includes(id))complete.push({id:'mercadia-'+id,title:q.title,next:'完了・'+TRADE_REWARDS689[id].name,art:'ledger'});
  else if(l.quests[id]==='accepted')active.push({id:'mercadia-'+id,title:q.title,next:(ready(l,id)?TRADE_ROOMS689[q.room]+'へ報告':remaining(l,q).map(k=>TRADE_DISCOVERIES689[k]).join('、')+'を確認')+'\n報酬：'+TRADE_REWARDS689[id].name,art:'ledger'});
 }
 if(l.bossHint689){const v=regionalTrialRecord686(run,'mercadia_mimic');(v.cleared?complete:active).push({id:'mercadia-mimic',title:'偽契約の魔櫃の討伐',next:v.cleared?(v.rewarded?'討伐・報酬獲得':'討伐済み・現地で報酬受領可能'):'契約照合を完了し倉庫へ挑戦（任意）',art:'ledger'});}
 if(l.claimed.includes('mantle'))complete.push({id:'mercadia-mantle',title:'隊商の古い保管箱',next:'発見済み・'+TRADE_REWARDS689.mantle.name,art:'medallion'});
 return {active,complete,discoveries:l.discoveries.map(id=>({id,title:TRADE_DISCOVERIES689[id],place:MERCADIA689.name,art:'ledger'})),entered:l.entered.length,visits:l.visits,claimed:[...l.claimed]};
}
export function claimTradeReward689(s,r,b,id,{createEquipment,createMagicCircleInstance,equipmentLimit=500}={}){
 const fail=reason=>({ok:false,reason});
 if(!allowed(s,r,b)||!tradeActive689(r)||!regionalTrialRecord686(r,MERCADIA689.guardian).cleared||!Object.hasOwn(TRADE_REWARDS689,id))return fail('locked');
 const l=ledger.get(r),d=TRADE_REWARDS689[id];if(l.claimed.includes(id))return fail('claimed');
 const o=r.world.objects.find(v=>v.id===(id==='mantle'?hidden:quests[id].npc));
 if(!same(r.position,o)||(id==='mantle'?l.room||!l.hiddenRevealed:l.room!==quests[id].room||!ready(l,id)))return fail('contact');
 const receipt={ok:true,name:d.name,visualAsset:d.visualAsset};
 if(d.circleId){
  if(typeof createMagicCircleInstance!=='function'||s.magicCircles?.instances?.some(i=>i.circleId===d.circleId&&i.source!=='guardianSummon702'))return fail('conflict');
  const item=createMagicCircleInstance(s,d.circleId,{level:1,source:'mercadia689',locked:true,favorite:true});
  if(!item||item.circleId!==d.circleId||!s.magicCircles?.instances?.some(i=>i.instanceId===item.instanceId))return fail('invalid');s.magicCircles.unlocked[d.circleId]=true;
 }else{
  if(s.equipment.length>=equipmentLimit)return fail('full');
  if(typeof createEquipment!=='function'||s.equipment.some(i=>i.tradeReward689===id))return fail('conflict');
  const members=s.party.map(id=>s.monsters.find(m=>m.id===id)).filter(Boolean);if(!members.length)return fail('invalid');
  const level=chapterThreeGearLevel713(members);
  const item=createEquipment(d.slot,{rarity:'深淵',base:{name:d.name,stats:{...d.stats},...(d.weaponType?{weaponType:d.weaponType}:{})},weaponType:d.weaponType,ruleOverrides:{unsellable:true,...(d.slot==='armor'?{subslot:'armorBody'}:{})},affixes:structuredClone(d.affixes)});
  if(!item?.id||item.name!==d.name||item.slot!==d.slot||s.equipment.some(i=>i.id===item.id))return fail('invalid');
  Object.assign(item,{level,tradeReward689:id,visualAsset:d.visualAsset,locked:true,favorite:true,equippedBy:null});s.equipment.push(item);receipt.level=level;
 }
 l.claimed.push(id);if(id!=='mantle')l.quests[id]='complete';return receipt;
}
export function tradeRestAllowed689(s,r,b){const l=r&&ledger.get(r);return Boolean(allowed(s,r,b)&&tradeActive689(r)&&l.room==='inn'&&same(r.position,r.world.objects.find(o=>o.id==='mercadia:innkeeper')));}

export function exportTrade706(run){return regionData706(ledger.get(run),'bossHint689');}
export function restoreTrade706(run,data){
 if(data===null)return null;
 require706(regionalTrialRecord686(run,'velx').cleared,'Region locked');
 const l=decodeRegion706(data,{rooms:TRADE_ROOMS689,discoveries:TRADE_DISCOVERIES689,rewards:TRADE_REWARDS689,quests,prerequisites:[['mercadia:audit',auditPrereqs]],world:createMercadiaWorld689(),makeRoom:createMercadiaRoom689,region:'mercadia',restoreGeometry:l=>{if(l.discoveries.includes('mercadia:audit')){for(let x=33;x<=34;x++)for(let y=17;y<=19;y++){l.world.tiles[y][x]=0;l.world.terrain[y][x]='plaza';}l.world.tradeOpened689=true;}},reveal:reveal,bossHint:'bossHint689'});
 ledger.set(run,l);
 return {world:l.world,room:l.room,active:l.active,activeWorld:l.room?l.rooms[l.room]:l.world};
}
