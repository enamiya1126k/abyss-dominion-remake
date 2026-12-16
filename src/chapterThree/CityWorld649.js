import {affixDefinition} from '../data/equipmentAffixes.js?v=3.1.55-build375';
import {object706,int706,bool706,enum706,ids706,point706,require706,battleBasis706} from "./ChapterThreeSaveCodec706.js";
import {pastActive704,pastContext704,pastRecord704,pastInteract704,pastDestinations704,enterPastThreshold704,PAST_THRESHOLD704} from './PastThreshold704.js';
export {pastRecord704,enterPastThreshold704};
import {regionalMemoryInteract697,regionalMemoryJournal697,regionalMemoryDestinations697,claimRegionalMemoryReward698} from './RegionalCityPolish697.js';
import {CITY_DISTRICTS648,CITY_DETAIL648,CITY_INTERIORS648,CITY_ROUTES648,CITY_RESIDENTS659} from './CitySession648.js?v=city648';

import {cityFixtureTarget677,cityFixtureInteract677,cityFixtureNpc677,cityFixtureJournal677,CITY_FIXTURE_QUESTS677} from './CityFixtures677.js?v=3.1.348-build677';
export {cityFixtureCells677,cityFixtureTarget677,cityFixtureJournal677,CITY_FIXTURE_QUESTS677} from './CityFixtures677.js?v=3.1.348-build677';

import {cityHospitalityOffer678,cityHospitalityNpc678,cityHospitalityJournal678,CITY_RUMORS678,validCityBread714,canOrder714} from './CityHospitality678.js?v=3.1.349-build678';

import {ELVARD681,cityGuardianRecord681} from './CityGuardian681.js';
import {REGIONAL_TRIALS686,regionalTrialRecord686,defenseBrief690} from './RegionalTrials686.js';
import {FOREST_REGION684,FILNEA_DISCOVERIES685,forestRegionActive684,forestInteract684,enterForest684,forestRegionRecord684,forestDistrict685,forestMapContext685,forestQuestDestinations685,forestJournal685,claimForestReward685,forestRestAllowed685} from './CityRegion684.js';
import {RIVERIA687,RIVERIA_DISCOVERIES687,enterHarbor687,harborActive687,harborRecord687,harborContext687,harborInteract687,harborDestinations687,harborJournal687,claimHarborReward687,harborRestAllowed687} from './HarborRegion687.js';
import {GRANBEL688,GRANBEL_DISCOVERIES688,enterMine688,mineActive688,mineRecord688,mineContext688,mineInteract688,mineDestinations688,mineJournal688,claimMineReward688,mineRestAllowed688} from './MineRegion688.js';
import {MERCADIA689,TRADE_DISCOVERIES689,enterTrade689,tradeActive689,tradeRecord689,tradeContext689,tradeInteract689,tradeDestinations689,tradeJournal689,claimTradeReward689,tradeRestAllowed689} from './TradeRegion689.js';
import {VALDIA690,HISTORY_DISCOVERIES690,enterHistory690,historyActive690,historyRecord690,historyContext690,historyInteract690,historyDestinations690,historyJournal690,claimHistoryReward690,historyRestAllowed690} from './HistoryRegion690.js';
import {royalCampaignStatus691,royalAftermathJournal700,inspectRoyalCitizen700} from './RoyalCampaign691.js';
export {royalCampaignStatus691};
export {enterHistory690,historyActive690,historyRecord690,claimHistoryReward690,historyRestAllowed690,HISTORY_DISCOVERIES690,defenseBrief690};
export {enterTrade689,tradeActive689,tradeRecord689,claimTradeReward689,tradeRestAllowed689,TRADE_DISCOVERIES689};
export {enterForest684,forestRegionActive684,forestRegionRecord684,forestMapContext685,claimForestReward685,forestRestAllowed685,FILNEA_DISCOVERIES685,enterHarbor687,harborActive687,harborRecord687,claimHarborReward687,harborRestAllowed687,RIVERIA_DISCOVERIES687,enterMine688,mineActive688,mineRecord688,claimMineReward688,mineRestAllowed688,GRANBEL_DISCOVERIES688};
export const cityRegionalContext687=(run,overview=false)=>pastContext704(run,overview)??forestMapContext685(run,overview)??harborContext687(run,overview)??mineContext688(run,overview)??tradeContext689(run,overview)??historyContext690(run,overview);
export const cityRegionalProgress687=run=>pastActive704(run)?{name:PAST_THRESHOLD704.name,found:pastRecord704(run).found,total:pastRecord704(run).total}:forestRegionActive684(run)?{name:FOREST_REGION684.name,found:forestRegionRecord684(run).discoveries.length,total:Object.keys(FILNEA_DISCOVERIES685).length}:harborActive687(run)?{name:RIVERIA687.name,found:harborRecord687(run).discoveries.length,total:Object.keys(RIVERIA_DISCOVERIES687).length}:mineActive688(run)?{name:GRANBEL688.name,found:mineRecord688(run).discoveries.length,total:Object.keys(GRANBEL_DISCOVERIES688).length}:tradeActive689(run)?{name:MERCADIA689.name,found:tradeRecord689(run).discoveries.length,total:Object.keys(TRADE_DISCOVERIES689).length}:historyActive690(run)?{name:VALDIA690.name,found:historyRecord690(run).discoveries.length,total:Object.keys(HISTORY_DISCOVERIES690).length}:null;

export function cityClaimRegionalMemory698(state,run,boot,region){
 const active=cityRegionalContext687(run);
 if(!active||run.world?.regionPolish697!==region)return {ok:false};
 return claimRegionalMemoryReward698(state,run,boot,region);
}
export const CITY_SIZE649=72;
const unit=14;
const districts=new Map(CITY_DISTRICTS648.map(d=>[d.id,d]));
const interiorIds=Object.keys(CITY_INTERIORS648);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const key=(x,y)=>x+','+y;
const point=(x,y)=>({x,y});
const same=(a,b)=>a?.x===b?.x&&a?.y===b?.y;
const grid=(w,h,fn)=>Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>fn(x,y)));
const base=d=>({x:1+d.x*unit,y:1+d.y*unit});
const worldTheme={id:'city-aurecia649',name:'アウレシア',accent:'#c2af7d',variant:0,minimapWall:'#514636',minimapFloor:'#b3a17e',dark:'#273c2b',light:'#e3cc96',floor:'#aa9570',wall:'#534739'};
const getDistrict=p=>CITY_DISTRICTS648.find(d=>d.x===clamp(Math.floor((p.x-1)/unit),0,4)&&d.y===clamp(Math.floor((p.y-1)/unit),0,4));
const gateLocations={north_gate:[36,1],west_gate:[1,36],east_gate:[70,36],south_gate:[36,70],old_road:[70,65]};
// Authored, asymmetrical town plan. Districts are bookkeeping, not movement rooms.
const buildings650={
 church:[16,3,9,7,20,'church'],library:[46,3,9,6,50,'library'],
 weapon:[2,17,7,6,5,'forge'],armor:[16,18,7,5,19,'armory'],
 accessory:[45,17,7,6,48,'jeweler'],exchange:[60,19,8,5,64,'exchange'],
 west_market:[17,30,6,4,20,'bakery'],east_market:[47,29,7,5,50,'shop'],
 residence_w:[3,46,8,6,7,'house'],inn:[16,44,9,7,20,'inn'],
 tavern:[45,45,9,5,50,'tavern'],residence_e:[60,46,8,6,64,'house'],
 nursery:[2,59,9,6,6,'farm'],memorial:[46,58,10,8,51,'memorial'],
 north_avenue:[39,17,5,5,41,'guidehall'],south_avenue:[30,49,3,5,31,'guardhall']
};
const npcLocations650={park:[9,10],church:[22,12],north_gate:[38,4],library:[52,11],cemetery:[65,11],weapon:[10,24],armor:[23,25],north_avenue:[36,21],accessory:[53,24],exchange:[66,26],west_gate:[4,38],west_market:[24,38],plaza:[39,37],east_market:[45,38],east_gate:[67,38],residence_w:[11,53],inn:[25,52],south_avenue:[35,47],tavern:[54,52],residence_e:[59,53],nursery:[11,66],garden:[20,63],south_gate:[38,67],memorial:[55,67],old_road:[65,64]};
const propLocations650={park:[[5,8],[9,5]],cemetery:[[62,7]],plaza:[[35,32]]};
function paint(w,x,y,width,height,t){for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++)if(w.tiles[j]?.[i]===0)w.terrain[j][i]=t;}
function scenery(w,id,kind,x,y,width=1,height=1,{solid=true,variant=0}={}){
 if(solid)block(w,x,y,width,height,w.terrain[y][x]);
 w.buildings.push({id,kind,x,y,w:width,h:height,variant,...(w.interiorId?{room658:w.interiorId}:{})});
}
function makeWorld(cols,rows,indoors){
 const tiles=grid(cols,rows,(x,y)=>x===0||y===0||x===cols-1||y===rows-1?1:0);
 const terrain=grid(cols,rows,(x,y)=>tiles[y][x]?'wall':indoors?'wood':'grass');
 return {cols,rows,tiles,terrain,indoors,buildings:[],objects:[],theme:worldTheme,chapterTwo:true,sectionPortals:[],sections:[],bosses:[],chests:[],campaignKeys:[],enemies:[],decorations:[],exit:{x:0,y:0,active:false,locked:true},hotSpring:{x:0,y:0,active:false,hidden:true},shop:null};
}
function block(w,x,y,width,height,terrain){
 for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++){w.tiles[j][i]=1;if(terrain)w.terrain[j][i]=terrain;}
}
function object(w,entry){if(w.tiles[entry.y]?.[entry.x]!==0)throw Error('Invalid city object '+entry.id);w.objects.push(entry);}

// Additional townspeople never change collision tiles or player save data.
const outdoorRoles659={park:'farmer',church:'priest',north_gate:'guard',library:'scholar',cemetery:'elder',weapon:'smith',armor:'smith',north_avenue:'traveler',accessory:'merchant',exchange:'merchant',west_gate:'guard',west_market:'merchant',plaza:'resident',east_market:'merchant',east_gate:'guard',residence_w:'elder',inn:'traveler',south_avenue:'worker',tavern:'tavern',residence_e:'resident',nursery:'farmer',garden:'farmer',south_gate:'guard',memorial:'scholar',old_road:'traveler'};
const indoorRoles659={church:'priest',library:'scholar',weapon:'smith',armor:'smith',accessory:'merchant',exchange:'merchant',west_market:'baker',east_market:'merchant',residence_w:'resident',residence_e:'resident',inn:'tavern',tavern:'tavern',nursery:'farmer',memorial:'scholar',north_avenue:'scholar',south_avenue:'guard'};
function residentLook659(district,label,inside=false,variant=0){
 const monster=/魔物/.test(label),species=monster?(['horned','beast','lizard'][variant%3]):'human';
 return {species659:species,role659:(inside?indoorRoles659:outdoorRoles659)[district]??'resident',look659:variant+(inside?31:0)};
}
function addResidents659(w,rows){
 for(const r of rows){
  if(w.tiles[r.y]?.[r.x]!==0||w.objects.some(o=>o.x===r.x&&Math.abs(o.y-r.y)<=1)||w.objects.some(o=>(o.type==='door'||o.type==='exit')&&o.x===r.x&&o.y+1===r.y))throw Error('Invalid resident placement '+r.id);
  if(w.start&&same(w.start,r))throw Error('Resident at player spawn '+r.id);
  object(w,{id:'resident659:'+r.id,type:'npc',district:r.district,label:r.label,text:r.first,x:r.x,y:r.y,kind:r.species==='human'?'human':'monster',variant:r.variant,species659:r.species,role659:r.role,look659:r.variant,resident659:r.id,repeat659:r.repeat,...(r.afterQuest?{afterQuest659:r.afterQuest}:{}),...(r.afterArchive?{afterArchive659:r.afterArchive}:{})});
 }
}
function residentDialogue659(run,o){
 if(!o.resident659)return o.text;
 const talks=run.residentTalks659??(run.residentTalks659={}),count=Math.max(0,Number(talks[o.resident659])||0);
 talks[o.resident659]=Math.min(100000,count+1);
 if(run.quest==='complete'&&o.afterQuest659)return o.afterQuest659;
 if(run.archiveOpen&&o.afterArchive659)return o.afterArchive659;
 return count===0?o.text:o.repeat659;
}

// Optional city discoveries, never persistent inventory or economy rewards.
const discoveries666=Object.freeze([
 {key:'park_box',district:'park',x:5,y:4,label:'小さな木箱',kind:'park_box',name:'若葉の木札',text:'木箱に若葉の印を刻んだ木札が入っている。箱には「旅人へ。ひとつどうぞ」と書かれていた。',token:true},
 {key:'plaza_bowl',district:'plaza',x:37,y:33,label:'噴水脇の石皿',kind:'plaza_bowl',name:'水滴の木札',text:'水の模様が刻まれた木札が置かれている。街を訪れる旅人のためのものらしい。',token:true},
 {key:'garden_tag',district:'garden',x:18,y:65,label:'花壇の木札',kind:'garden_tag',name:'花の木札',text:'花壇の札の裏に、小さな花の木札が掛けてある。「お持ち帰り自由」の文字が見える。',token:true},
 {key:'paving',district:'south_avenue',x:41,y:47,label:'石畳の補修跡',kind:'paving',name:'二人の石工の印',text:'色の異なる石がぴたりと合わさっている。小さな工具の印が二種類、並んで刻まれていた。'},
 {key:'offering',district:'cemetery',x:67,y:8,label:'墓地の献花台',kind:'offering',name:'二色の花束',text:'白い花と紫の花が一緒に供えられている。名の違う墓に、同じ花束が置かれている。'},
 {key:'road_sign',district:'old_road',x:61,y:62,label:'古い道標',kind:'road_sign',name:'旅人たちの道標',text:'古い街道の方角が、異なる二つの文字で刻まれている。新しい矢印が街の方向へ描き足されていた。'}
].map(Object.freeze));
const cache666=Object.freeze({key:'garden_cache',district:'garden',x:22,y:64,label:'庭園の石箱',kind:'garden_cache',name:'アウレシアの記念章',text:'箱の中には、若葉・水滴・花の印を合わせた小さな記念章と手紙があった。「この街を歩いてくれてありがとう。」'});
const allDiscoveries666=[...discoveries666,cache666];
function addDiscovery666(w,d){
 if(w.objects.some(o=>o.x===d.x&&Math.abs(o.y-d.y)<=1)||w.objects.some(o=>o.type==='door'&&o.x===d.x&&o.y+1===d.y)||same(w.start,d))throw Error('Invalid discovery placement '+d.key);
 object(w,{id:'discovery666:'+d.key,type:'inspect',district:d.district,key:d.key,label:d.label,text:d.text,kind:d.kind,x:d.x,y:d.y,discovery666:d.key});
}
export function createCityExterior649(){
 const w=makeWorld(CITY_SIZE649,CITY_SIZE649,false);
 // Broad cross-town avenues, narrower staggered lanes, market courts and parks.
 for(const [x,y,width,height] of [[33,1,6,70],[1,35,70,6],[2,13,31,3],[39,12,31,3],[5,24,25,3],[41,25,29,3],[11,15,3,20],[27,15,3,20],[56,15,3,20],[13,41,3,17],[27,40,3,15],[56,40,3,18],[3,54,30,3],[39,54,30,3],[12,57,3,12],[25,56,3,14],[42,57,3,12],[57,58,3,11],[59,64,12,3]])paint(w,x,y,width,height,'road');
 paint(w,29,28,15,15,'plaza');paint(w,15,34,13,7,'market');paint(w,44,34,14,7,'market');
 paint(w,15,10,12,3,'stone');paint(w,45,9,12,3,'stone');paint(w,44,66,14,3,'stone');
 for(const [x,y,width,height] of [[2,2,12,10],[58,2,12,9],[16,59,10,10]])paint(w,x,y,width,height,'garden');
 for(const d of CITY_DISTRICTS648){
  const b=base(d),data=CITY_DETAIL648[d.id],inside=CITY_INTERIORS648[d.id];
  if(inside){
   const [x,y,bw,bh,doorX,kind]=buildings650[d.id],building={id:d.id,label:inside.name,kind,x,y,w:bw,h:bh};
   block(w,x,y,bw,bh,'foundation');
   const door={id:'door:'+d.id,type:'door',district:d.id,label:inside.name,x:doorX,y:y+bh};
   building.door=door;w.buildings.push(building);paint(w,door.x-1,door.y,3,2,'stone');object(w,door);
  }
  const [nx,ny]=npcLocations650[d.id];
  object(w,{id:'npc:'+d.id,type:'npc',district:d.id,label:data.npc[0],text:data.npc[1],x:nx,y:ny,kind:/魔物/.test(data.npc[0])?'monster':'human',variant:d.x+d.y*5,...residentLook659(d.id,data.npc[0],false,d.x+d.y*5)});
  for(const [i,[id,label,description]] of (data.objects??[]).entries()){
   const [x,y]=propLocations650[d.id]?.[i]??[b.x+2+i*3,b.y+11];
   object(w,{x,y,id:'prop:'+d.id+':'+id,type:'inspect',key:id,district:d.id,label,text:description,kind:id});
  }
  const route=CITY_ROUTES648.find(r=>r.gate===d.id);
  if(route){const [x,y]=gateLocations[d.id];object(w,{id:'gate:'+route.id,type:'gate',district:d.id,label:route.guardian.name,text:route.guardian.trial,x,y,kind:'guardian'});}
 }
 // Hand-placed greenery, market awnings and public furniture; never obscure a door.
 for(const [i,[x,y]] of [[3,3],[7,3],[11,4],[3,10],[12,9],[18,60],[23,60],[17,67],[24,67],[60,3],[68,4],[68,9],[41,29],[30,41],[42,42],[31,46],[40,48],[29,4],[42,6],[4,29],[67,30],[4,42],[68,42]].entries())scenery(w,'tree:'+i,'tree',x,y,1,1,{variant:i%4});
 for(const [i,[x,y]] of [[5,6],[10,7],[19,62],[22,66],[30,29],[42,29],[30,42],[42,40],[26,11],[45,12],[4,57],[10,57]].entries())scenery(w,'flowers:'+i,'flowers',x,y,2,1,{variant:i%3});
 for(const [i,[x,y]] of [[8,9],[21,61],[31,33],[40,40],[62,9],[26,37]].entries())scenery(w,'bench:'+i,'bench',x,y,2,1);
 for(const [i,[x,y]] of [[30,34],[41,34],[30,40],[41,41],[13,33],[58,33],[32,12],[39,53],[32,55],[39,12],[15,41],[55,41]].entries())scenery(w,'lamp:'+i,'lamp',x,y,1,1);
 for(const [i,[x,y]] of [[15,36],[22,35],[44,35],[55,35],[25,39],[46,39]].entries())scenery(w,'stall:'+i,'stall',x,y,2,1,{variant:i%3});
 for(const [i,[x,y]] of [[59,5],[63,4],[66,6]].entries())scenery(w,'grave:'+i,'gravestone',x,y,1,1);
 scenery(w,'fountain-basin','basin',34,30,3,2); // the front water rim (35,32) is the inspection point
 for(const [i,[x,y]] of [[32,1],[39,1],[1,34],[1,41],[70,34],[70,41],[32,70],[39,70],[70,63],[70,67]].entries())scenery(w,'gatepost:'+i,'gatepost',x,y,1,1);
 for(const o of w.objects)if(w.tiles[o.y]?.[o.x]!==0)throw Error('Scenery blocks '+o.id);
 w.start={x:36,y:37};addResidents659(w,CITY_RESIDENTS659.outdoor);for(const d of discoveries666)addDiscovery666(w,d);
 const defenseSlot=[[37,40],[37,39],[36,40],[38,39],[34,39],[34,38]].map(([x,y])=>({x,y})).find(p=>w.tiles[p.y]?.[p.x]===0&&!same(w.start,p)&&!w.objects.some(o=>o.x===p.x&&Math.abs(o.y-p.y)<=1));
 if(!defenseSlot)throw Error('No available defense commander tile');
 object(w,{id:'defense:royal_marshal',type:'npc',district:'plaza',label:'アウレシア防衛隊長',text:'国王軍が進軍している。準備が整ったら、防衛戦の指揮を執ってほしい。',...defenseSlot,kind:'human',species659:'human',role659:'guard',look659:3});return w;
}
const interiors650={
 church:{size:[23,21],floor:'stone',fixtures:[[9,2,5,2,'altar'],[3,7,6,1,'pew'],[14,7,6,1,'pew'],[3,10,6,1,'pew'],[14,10,6,1,'pew'],[3,13,6,1,'pew'],[14,13,6,1,'pew']],npc:[11,6],props:[[11,4],[17,4]],carpet:[10,5,3,14]},
 library:{size:[23,18],floor:'wood',fixtures:[[2,2,6,2,'shelf'],[15,2,6,2,'shelf'],[2,7,4,2,'shelf'],[17,7,4,2,'shelf'],[8,9,7,2,'table']],npc:[11,6],props:[[5,4],[18,4]]},
 weapon:{size:[19,16],floor:'stone',fixtures:[[2,2,5,3,'forge'],[12,2,5,2,'weaponrack'],[2,8,5,2,'counter'],[13,9,4,2,'crates']],npc:[9,6],props:[[5,5]]},
 armor:{size:[19,17],floor:'wood',fixtures:[[2,2,5,2,'armorrack'],[12,2,5,2,'armorrack'],[2,8,5,2,'counter']],npc:[9,5],props:[[14,4]]},
 accessory:{size:[19,16],floor:'stone',fixtures:[[2,3,5,2,'jewelcase'],[12,3,5,2,'jewelcase'],[6,8,7,1,'counter']],npc:[9,6],props:[[14,5]],carpet:[8,9,3,5]},
 exchange:{size:[19,16],floor:'wood',fixtures:[[3,3,13,2,'counter'],[2,7,3,2,'crates'],[14,7,3,2,'crates']],npc:[9,5],props:[[15,5]]},
 west_market:{size:[19,16],floor:'wood',fixtures:[[2,2,4,3,'oven'],[12,2,5,2,'shelf'],[5,7,9,2,'counter']],npc:[9,5],props:[[4,5]]},
 east_market:{size:[19,16],floor:'wood',fixtures:[[2,2,5,2,'shelf'],[12,2,5,3,'crates'],[3,8,5,2,'counter']],npc:[9,5],props:[[14,5]]},
 residence_w:{size:[17,16],floor:'wood',fixtures:[[2,2,3,4,'bed'],[11,2,4,2,'shelf'],[5,7,5,2,'table']],npc:[11,7],props:[],carpet:[6,10,5,3]},
 residence_e:{size:[18,17],floor:'wood',fixtures:[[2,2,4,3,'bed'],[11,2,5,2,'shelf'],[3,8,5,2,'table'],[13,8,2,2,'flowers']],npc:[10,6],props:[]},
 inn:{size:[21,18],floor:'wood',fixtures:[[2,2,4,3,'bed'],[15,2,4,3,'bed'],[2,8,6,2,'counter'],[13,9,5,2,'table']],npc:[8,6],props:[[4,7]]},
 tavern:{size:[21,18],floor:'wood',fixtures:[[2,2,7,2,'counter'],[14,2,5,2,'barrels'],[3,8,5,2,'table'],[13,8,5,2,'table'],[4,12,4,2,'table']],npc:[10,5],props:[[16,5]]},
 nursery:{size:[21,19],floor:'garden',fixtures:[[2,2,5,2,'crates'],[14,2,5,2,'shelf'],[3,7,4,3,'pen'],[14,8,4,3,'pen']],npc:[10,5],props:[[10,9]]},
 memorial:{size:[23,20],floor:'stone',fixtures:[[2,8,5,2,'shelf'],[16,8,5,2,'shelf'],[2,3,5,2,'shelf'],[16,3,5,2,'shelf']],npc:[11,10],props:[[5,11],[11,3]],carpet:[10,11,3,7]},
 north_avenue:{size:[19,16],floor:'wood',fixtures:[[2,2,5,2,'shelf'],[12,2,5,2,'shelf'],[5,7,9,2,'counter'],[13,11,4,2,'table']],npc:[9,5],props:[[4,5],[14,10]],carpet:[8,9,3,4]},
 south_avenue:{size:[19,16],floor:'stone',fixtures:[[2,2,5,2,'armorrack'],[12,2,5,2,'weaponrack'],[3,8,5,2,'table'],[12,9,4,2,'crates']],npc:[9,5],props:[[4,5],[14,5]],carpet:[8,9,3,4]}
};
function revealArchive650(w){
 if(w.interiorId!=='memorial'||w.archiveOpen)return;
 w.archiveOpen=true;w.tiles[6][11]=0;w.terrain[6][11]='stone';
 const row=CITY_INTERIORS648.memorial.objects.find(o=>o[0]==='record');
 object(w,{id:'prop:inside:memorial:record',type:'inspect',district:'memorial',key:'record',label:row[1],text:row[2],x:11,y:3,kind:'record'});
}
// The church contains a sealed alcove; only this local city run can open it.
function revealPrayer665(w){
 if(w.interiorId!=='church'||w.prayerOpen665)return;
 w.prayerOpen665=true;w.tiles[4][18]=0;w.terrain[4][18]='stone';
 object(w,{id:'prop:inside:church:prayer_record',type:'inspect',district:'church',key:'prayer_record',label:'古い祈りの記録',text:'古い紙に、人間と魔物の名が並んでいる。異なる文字で、同じ言葉が繰り返されている。\n「どうか、明日を迎えられますように。」',x:20,y:2,kind:'prayer_record'});
}
export function createCityInterior649(id,{archiveOpen=false,prayerOpen665=false}={}){
 const data=CITY_INTERIORS648[id],layout=interiors650[id];if(!data||!layout)throw Error('Unknown city building');
 const [cols,rows]=layout.size,w=makeWorld(cols,rows,true);w.interiorId=id;w.start={x:Math.floor(cols/2),y:rows-4};
 paint(w,1,1,cols-2,rows-2,layout.floor);
 if(layout.carpet)paint(w,...layout.carpet,'carpet');
 const exit={id:'exit:'+id,type:'exit',district:id,label:'街へ戻る',x:Math.floor(cols/2),y:rows-2};object(w,exit);
 for(const [i,[x,y,bw,bh,kind]] of layout.fixtures.entries())scenery(w,'furniture:'+i,kind,x,y,bw,bh,{variant:i%3});
 const [nx,ny]=layout.npc;object(w,{id:'npc:inside:'+id,type:'npc',district:id,label:data.npc[0],text:data.npc[1],x:nx,y:ny,kind:/魔物/.test(data.npc[0])?'monster':'human',variant:3,...residentLook659(id,data.npc[0],true,interiorIds.indexOf(id))});
 for(const [i,[pid,label,description]] of (data.objects??[]).entries()){
  if(id==='memorial'&&pid==='record')continue;
  const [x,y]=layout.props[i];object(w,{id:'prop:inside:'+id+':'+pid,type:'inspect',district:id,key:pid,label,text:description,x,y,kind:pid});
 }
 if(id==='memorial'){block(w,1,6,cols-2,1,'wall');w.archiveOpen=false;if(archiveOpen)revealArchive650(w);}
 if(id==='church'){
  block(w,18,1,4,1,'wall');block(w,18,5,4,1,'wall');
  block(w,18,2,1,3,'wall');block(w,21,2,1,3,'wall');
  w.prayerOpen665=false;if(prayerOpen665)revealPrayer665(w);
 }
 addResidents659(w,CITY_RESIDENTS659.indoor.filter(r=>r.district===id));
 return w;
}
export function createCityRun649(){
 const world=createCityExterior649();
 return {room:0,startedAt:Date.now(),position:{...world.start},world,exterior:world,interiorId:null,visited:[getDistrict(world.start).id],entered:[],clues:[],defeated:[],quest:'unseen',delivery663:'unseen',rumor664:'unseen',history665:'unseen',discoveries666:[],cacheRevealed666:false,archiveOpen:false,residentTalks659:{},auto377:false,returnPoint:null};
}
export function cityDistrict649(run){return cityRegionalContext687(run)?.title??(run.interiorId?CITY_INTERIORS648[run.interiorId].name:getDistrict(run.position)?.name??'アウレシア');}
export function cityRememberPosition649(run,p){
 if(!Number.isInteger(p.x)||!Number.isInteger(p.y)||run.world.tiles[p.y]?.[p.x]!==0)return false;
 run.position={x:p.x,y:p.y};if(!run.interiorId&&!cityRegionalContext687(run)){const d=getDistrict(p);if(d&&!run.visited.includes(d.id))run.visited.push(d.id)}return true;
}
export function cityContact649(run,p){
 return run.world.objects.find(o=>(o.type==='door'||o.type==='exit')&&same(o,p))??null;
}
export function cityTarget649(run,goal){
 const w=run.world;
 if(!Number.isInteger(goal?.x)||!Number.isInteger(goal?.y))return null;
 const exact=w.objects.find(o=>same(o,goal));
 if(exact)return exact;
 // Sprites rise above their foot. Tap their visible body; never create a hidden shortcut.
 const body=w.objects.filter(o=>['npc','gate','inspect'].includes(o.type)&&Math.abs(o.x-goal.x)<=0&&goal.y===o.y-1);
 if(body.length===1)return body[0];
 const b=w.buildings.find(b=>b.door&&goal.x>=b.x&&goal.x<b.x+b.w&&goal.y>=b.y&&goal.y<b.y+b.h);
 if(b?.door)return b.door;
 const exit=w.indoors&&w.objects.find(o=>o.type==='exit'&&goal.y===o.y+1&&Math.abs(goal.x-o.x)<=1);
 if(exit)return exit;
 return cityRegionalContext687(run)?null:cityFixtureTarget677(run,goal);
}
// A small errand entirely inside the GM city run. Never grant persistent items or currency.
function deliveryDialogue663(run,o,text){
 if(run.interiorId==='west_market'&&o.id==='npc:inside:west_market'){
  switch(run.delivery663){
   case 'carrying':return '東住宅街の民家に焼きたてのパンを届けてくれ。家の中にいる住民に渡せば大丈夫だ。';
   case 'delivered':
    run.delivery663='complete';
    return '届けてくれたのか！ ありがとう。あの家とはずいぶん長い付き合いでね。人間も魔物も、同じ窯のパンを食べる仲間さ。\n【依頼完了】焼きたての届け物';
   case 'complete':return '今日もいい香りだろう？ 今度は君たちの分も焼いておくよ。';
   default:
    run.delivery663='carrying';
    return text+'\n東住宅街の民家へパンを届けたいんだが、窯から離れられなくてね。家の中の住民に渡してくれないか？\n【依頼開始】焼きたての届け物';
  }
 }
 if(run.interiorId==='residence_e'&&o.id==='npc:inside:residence_e'){
  if(run.delivery663==='carrying'){
   run.delivery663='delivered';
   return 'まあ、あのパン屋さんのパン！ いつも届けてくれるんです。お礼を伝えてくださいね。\n【依頼更新】パン屋の職人に報告しよう。';
  }
  if(run.delivery663==='delivered'||run.delivery663==='complete')return 'おいしいパンをありがとう。子供も喜んでいますよ。';
  return text+' 西商店街のパン屋さんは、子供の頃からの友達なんです。';
 }
 return text;
}
// Local information chain; no combat, rewards, world travel or saved flags.
function rumorDialogue664(run,o,text){
 if(run.interiorId==='tavern'&&(o.id==='npc:inside:tavern'||o.id==='prop:inside:tavern:notice')){
  if(run.rumor664==='verified'){
   run.rumor664='complete';
   return text+'\nなるほど、港へ戻った船乗りの証言か。海賊の噂は本当らしいが、蒼海竜が船を襲ったという話には裏付けがないな。\n【情報収集完了】港からの噂';
  }
  if(run.rumor664==='complete')return text+'\n海の街へ向かう時は、噂と確かな情報を区別するんだぞ。';
  if(run.rumor664==='unseen'){
   run.rumor664='heard';
   return text+'\n少し前に港から戻った船乗りが宿屋に泊まったらしい。宿帳を調べれば、何か分かるかもしれない。\n【情報収集開始】港からの噂';
  }
  return text+'\n宿屋の宿帳を調べてくれ。';
 }
 if(run.interiorId==='inn'&&o.id==='prop:inside:inn:guestbook'){
  if(run.rumor664==='heard'){
   run.rumor664='verified';
   return text+'\n港の船乗りが残した記録：「沖で海賊船を見た。蒼海竜が船を襲ったという話は、人づてに聞いただけだ。」\n【情報更新】酒場に戻って伝えよう。';
  }
  if(run.rumor664==='verified'||run.rumor664==='complete')return text+'\n船乗りの証言は確認済みだ。';
 }
 if(run.interiorId==='inn'&&o.id==='npc:inside:inn'&&run.rumor664==='heard')return text+'\n港の船乗りの記録なら宿帳に残っていますよ。';
 return text;
}
// Evidence is gathered by actual inspection, in any order. Do not change existing lore flags.
const historyClues665=Object.freeze([
 ['prop:inside:church:altar','教会の母神像の台座'],
 ['prop:inside:church:painting','教会の古い祭壇画'],
 ['prop:inside:library:chronicle','図書館の古い年代記'],
 ['prop:inside:memorial:record','旧記念館の奥の軍旗']
]);
const missingHistory665=run=>historyClues665.filter(([id])=>!run.clues.includes(id));
function historyDialogue665(run,o,text){
 if(o.id==='npc:inside:church'&&run.interiorId==='church'){
  if(run.history665==='complete')return text+'\nあの祈りを忘れないでください。昔の人々も、明日を願っていたのですね。';
  if(run.history665==='opened')return text+'\n祭壇画の右手に、小さな保管室が開いています。中の記録をご覧ください。';
  if(run.history665==='authorized')return text+'\n母神像の台座をもう一度調べてください。';
  const missing=missingHistory665(run),first=run.history665==='unseen';
  if(!missing.length){
   run.history665='authorized';
   return text+'\nその四つの史料を照らし合わせると、台座の窪みに合う印の形が分かります。私が持つ古い印をお貸ししましょう。台座を調べてください。\n【史料照合完了】';
  }
  run.history665='researching';
  return text+'\n教会に封じられた古い記録があります。四つの史料を調べて、私に話してください。\n'+(first?'【調査開始】封じられた祈り\n':'')+'未確認：'+missing.map(([,name])=>name).join('、');
 }
 if(o.id==='npc:inside:library'&&run.interiorId==='library'&&run.history665==='researching')
  return text+'\n同じ出来事でも、立場によって書き方が異なります。年代記に残る印にも注目してみてください。';
 if(o.id==='prop:inside:church:altar'&&run.interiorId==='church'){
  if(run.history665==='authorized'){
   revealPrayer665(run.world);run.history665='opened';
   return text+'\n司祭から借りた印が窪みに合った。祭壇画の右側の壁が静かに開いた。\n【隠し区画発見】';
  }
  if(run.history665==='opened'||run.history665==='complete')return text+'\n台座の仕掛けは解除されている。';
 }
 if(o.id==='prop:inside:church:prayer_record'&&run.interiorId==='church'&&run.world.prayerOpen665){
  if(run.history665==='opened'){run.history665='complete';return text+'\n【調査完了】封じられた祈り';}
  return text;
 }
 if(run.history665==='researching'&&historyClues665.some(([id])=>id===o.id)){
  const remaining=missingHistory665(run).length;
  return text+'\n史料の確認：'+(historyClues665.length-remaining)+' / '+historyClues665.length+(remaining?'':'　教会の司祭に報告しよう。');
 }
 return text;
}
export function cityQuestJournal663(run){
 const necklace=({unseen:'未発見',accepted:'探索中・公園を調べる',found:'発見済み・持ち主に返す',complete:'完了'})[run.quest]??'未発見';
 const delivery=({unseen:'未発見・西商店街のパン屋',carrying:'配達中・東住宅街の民家',delivered:'報告待ち・西商店街のパン屋',complete:'完了'})[run.delivery663]??'未発見';
 const rumor=({unseen:'未発見・酒場',heard:'調査中・宿屋の宿帳',verified:'報告待ち・酒場',complete:'完了'})[run.rumor664]??'未発見';
 const history=({researching:'史料調査 '+(historyClues665.length-missingHistory665(run).length)+'/4',authorized:'教会の台座を調べる',opened:'教会の隠し区画を調べる',complete:'完了'})[run.history665];
 return '【街の依頼記録】\n落とし物の首飾り：'+necklace+'\n焼きたての届け物：'+delivery+'\n港からの噂：'+rumor+(history?'\n封じられた祈り：'+history:'');
}
function foundDiscovery666(run,key){return (run.discoveries666??[]).includes(key);}
function tokenCount666(run){return discoveries666.filter(d=>d.token&&foundDiscovery666(run,d.key)).length;}
export function cityDiscoveryJournal666(run){
 const found=allDiscoveries666.filter(d=>foundDiscovery666(run,d.key));
 return '【街の発見記録】'+found.length+' / '+allDiscoveries666.length+'\n'+(found.length?found.map(d=>'・'+d.name).join('\n'):'まだ発見はありません。')+'\n旅人の木札：'+tokenCount666(run)+' / 3'+(run.cacheRevealed666&&!foundDiscovery666(run,'garden_cache')?'\n庭園に新しい手掛かりがある。':'');
}
function discoveryDialogue666(run,o,text){
 if(run.interiorId)return text;
 if(o.id==='resident659:otto'){
  if(foundDiscovery666(run,'garden_cache'))return text+'\n記念章を見つけたか！ またいつでも街を歩きに来てくれ。';
  if(tokenCount666(run)===3){
   if(!run.cacheRevealed666){
    addDiscovery666(run.exterior,cache666);run.cacheRevealed666=true;
    return text+'\nおお、三種類の木札を見つけたんだな。街の職人仲間が用意した小さな贈り物がある。南庭園の石箱を調べてみな。\n【新しい発見の手掛かり】';
   }
   return text+'\n南庭園の石箱に、旅人への贈り物を用意してあるぞ。';
  }
  if(foundDiscovery666(run,'paving'))return text+'\nその石の印は、俺と相棒の仕事の証だ。旅人の木札も二人で作ったんだよ。';
  if(tokenCount666(run)>0)return text+'\n木札を三種類集めてみてくれ。全部見つけたら俺に声を掛けてな。';
 }
 const responses={
  lino:['park_box','あの若葉の木札、私も色を選んだんですよ。広場や南庭園にも違う木札があります。'],
  puru:['plaza_bowl','ぷるっ！ 水の木札、見つけたね！ 石工さんが置いてたよ。'],
  nana:['garden_tag','花の木札は庭を訪ねてくれた人へのお土産です。石工さんが作ったんですよ。'],
  garm:['offering','この花を選んだのは、人間と魔物の家族だ。どちらにも同じように手を合わせるんだよ。'],
  vein:['road_sign','古い文字も、旅人が迷わないためのものだ。いつの時代も街は人を迎える場所だったんだな。']
 };
 const row=responses[o.resident659];
 return row&&foundDiscovery666(run,row[0])?text+'\n'+row[1]:text;
}
export function cityInteract649(run,requested){
 if(pastActive704(run))return pastInteract704(run,requested);
 if(run?.world?.regionPolish697&&cityRegionalContext687(run)){const result=regionalMemoryInteract697(run,requested);if(result!==null)return result;}
 if(forestRegionActive684(run))return forestInteract684(run,requested);
 if(harborActive687(run))return harborInteract687(run,requested);
 if(mineActive688(run))return mineInteract688(run,requested);
 if(tradeActive689(run))return tradeInteract689(run,requested);
 if(historyActive690(run))return historyInteract690(run,requested);
 if(requested?.type==='fixture')return cityFixtureInteract677(run,requested);
 const o=run.world.objects.find(o=>o.id===requested?.id);
 if(!o||!same(run.position,o))return {ok:false};
 const aftermath=inspectRoyalCitizen700(run,o);if(aftermath)return aftermath;
 if(o.id==='defense:royal_marshal'&&run.world===run.exterior&&!run.interiorId){
  run.defenseBriefed690=true;const p=defenseBrief690(run);
  return {ok:true,title:o.label,text:royalAftermathJournal700(run)?'市民の所在を記録しよう。記録鏡の反応も確認できる。模擬再戦で最初の歴史は変わらない。':p.cleared?'防衛成功。探索と模擬再戦は引き続き自由だ。':'国王軍が迫っている。元帥との前哨戦・五部隊と国王本人との総力戦を選べる。開戦は自分で選べる。温存した守護者 '+p.count+'/5体が各方面を守ってくれる。',guardian681:'royal_marshal',required679:false,art677:'banner'};
 }
 if(o.type==='door'){
  if(run.interiorId)return {ok:false};
  run.returnPoint={x:o.x,y:o.y+1};run.interiorId=o.district;run.world=createCityInterior649(o.district,{archiveOpen:run.archiveOpen,prayerOpen665:['opened','complete'].includes(run.history665)});if(run.exterior.royalAftermath700)run.world.royalAftermath700=true;run.room=1;run.position={...run.world.start};
  if(!run.entered.includes(o.district))run.entered.push(o.district);
  return {ok:true,transition:true};
 }
 if(o.type==='exit'){
  if(!run.interiorId||!run.returnPoint||run.exterior.tiles[run.returnPoint.y]?.[run.returnPoint.x]!==0)return {ok:false};
  run.world=run.exterior;run.interiorId=null;run.room=0;run.position={...run.returnPoint};run.returnPoint=null;return {ok:true,transition:true};
 }
 const workshop661=['weapon','armor','accessory'].includes(run.interiorId)&&((o.type==='npc'&&o.id==='npc:inside:'+run.interiorId)||(o.type==='inspect'&&o.key===({weapon:'forge',armor:'armor_rack',accessory:'display'})[run.interiorId]))?run.interiorId:null;
 const service662=['exchange','nursery','east_market'].includes(run.interiorId)&&((o.type==='npc'&&o.id==='npc:inside:'+run.interiorId)||(o.type==='inspect'&&o.key===({exchange:'rates',nursery:'training',east_market:'cargo'})[run.interiorId]))?run.interiorId:null;
 if(o.type==='npc'){
  const oldQuest=run.quest,oldDelivery=run.delivery663;
  let text=discoveryDialogue666(run,o,historyDialogue665(run,o,rumorDialogue664(run,o,deliveryDialogue663(run,o,residentDialogue659(run,o)))));
  if(!run.interiorId&&o.id==='npc:residence_w'){
   if(run.quest==='found'){run.quest='complete';text='まあ、私の首飾り！ ありがとう。本当に大切なものだったの。'}
   else if(run.quest==='complete')text='この間は本当にありがとうね。';
   else run.quest='accepted';
  }
  const fixture=cityFixtureNpc677(run,o,text),hospitality=cityHospitalityNpc678(run,o,fixture.text),facility678=cityHospitalityOffer678(run,o);
  const art677=hospitality.art677??fixture.art677??(oldQuest==='found'&&run.quest==='complete'?'necklace':oldDelivery!==run.delivery663?'bread':null);
  return {ok:true,title:o.label,text:hospitality.text,...(facility678?{facility678}:{}),...(art677?{art677}:{}),...(fixture.reward677?{reward677:fixture.reward677}:{}),...(workshop661?{workshop661}:{}),...(service662?{service662}:{})};
 }
 if(o.type==='inspect'){
  const oldQuest=run.quest;
  if(o.discovery666&&!run.interiorId){
   const d=allDiscoveries666.find(d=>d.key===o.discovery666);
   if(!d||(d===cache666&&!run.cacheRevealed666))return {ok:false};
   if(foundDiscovery666(run,d.key))return {ok:true,title:o.label,text:d.token?'木札はすでに受け取っている。':d===cache666?'記念章はすでに受け取っている。':o.text};
   (run.discoveries666??(run.discoveries666=[])).push(d.key);
   const art677=({park_box:'leaf',plaza_bowl:'water',garden_tag:'flower',garden_cache:'medallion'})[d.key];
   return {ok:true,title:o.label,text:o.text+'\n【発見記録】'+d.name+(d.token&&tokenCount666(run)===3?'\n三種類の木札がそろった。石工オットに話してみよう。':''),...(art677?{art677}:{})};
  }
  let text=rumorDialogue664(run,o,o.text);
  if(run.interiorId==='north_avenue'&&o.id==='prop:inside:north_avenue:notice')text+='\n'+cityQuestJournal663(run)+'\n'+cityFixtureJournal677(run)+'\n'+cityHospitalityJournal678(run);
  if(run.interiorId==='north_avenue'&&o.id==='prop:inside:north_avenue:guestbook')text+='\n'+cityDiscoveryJournal666(run);
  if(o.key==='root'){
   if(run.quest==='complete')text='木の根元には、もう何も落ちていない。';
   else if(run.quest==='found')text='首飾りはすでに拾っている。';
   else{run.quest='found';text+=' 首飾りを拾った。持ち主を探そう。'}
  }
  if(run.interiorId==='memorial'&&o.key==='portrait'&&!run.archiveOpen){run.archiveOpen=true;revealArchive650(run.world);text+=' 額縁がわずかに動く。奥の壁が静かに開いた。';}
  if(['stone','grave','altar','painting','chronicle','shelf','portrait','record'].includes(o.key)&&!run.clues.includes(o.id))run.clues.push(o.id);
  text=historyDialogue665(run,o,text);
  const art677=o.key==='root'&&oldQuest!=='found'&&oldQuest!=='complete'&&run.quest==='found'?'necklace':({chronicle:'ledger',prayer_record:'ledger',guestbook:'ledger',record:'banner'})[o.key];
  return {ok:true,title:o.label,text,...(art677?{art677}:{}),...(workshop661?{workshop661}:{}),...(service662?{service662}:{})};
 }
 if(o.type==='gate'){
  const route=CITY_ROUTES648.find(v=>'gate:'+v.id===o.id);
  if(!route)return {ok:false};
  const preparation=cityRoadPreparation680(run),row=preparation.routes.find(v=>v.id===route.id);
  const first=!row.briefed;
  if(first)run.routeBriefings680=[...(run.routeBriefings680??[]),route.id];
  if(route.id===ELVARD681.route){
   const record=cityGuardianRecord681(run);
   return {ok:true,title:o.label,text:record.cleared?'森護神の試練はクリア済み。フィルネアへの通行とGM再戦が可能。':'森護神の試練に挑戦できる。序章の攻略は不要。',art677:'ledger',required679:false,guardian681:true};
  }
  if(route.id==='harbor_road'){const record=regionalTrialRecord686(run,'nerevas');return {ok:true,title:o.label,text:record.cleared?'蒼海竜の試練はクリア済み。港湾都市リヴェリアへの通行とGM再戦が可能。':'蒼海竜の試練に挑戦できる。西門・序章の攻略は不要。',art677:'ledger',required679:false,guardian681:'nerevas'};}
  if(route.id==='mine_road'){const record=regionalTrialRecord686(run,'gradios');return {ok:true,title:o.label,text:record.cleared?'鋼殻機兵の試練はクリア済み。鉱山都市グランベルへの通行とGM再戦が可能。':'鋼殻機兵の試練に挑戦できる。他の守護者・序章の攻略は不要。',art677:'ledger',required679:false,guardian681:'gradios'};}
  if(route.id==='trade_road'){const record=regionalTrialRecord686(run,'velx');return {ok:true,title:o.label,text:record.cleared?'契約魔の試練はクリア済み。交易都市メルカディアへの通行とGM再戦が可能。':'契約魔の試練に挑戦できる。他の守護者・序章の攻略は不要。',art677:'ledger',required679:false,guardian681:'velx'};}
  if(route.id==='historic_road'){const record=regionalTrialRecord686(run,'alzeon');return {ok:true,title:o.label,text:record.cleared?'聖騎士の試練はクリア済み。古王都ヴァルディアへの通行とGM再戦が可能。':'聖騎士の試練に挑戦できる。他の守護者・序章の攻略は不要。',art677:'ledger',required679:false,guardian681:'alzeon'};}
  return {ok:true,title:o.label,text:o.text+'。\n戦闘の特徴：'+route.guardian.role+'。\n'+(first?'【守護者情報登録】冒険手帳で確認できる。':'この守護者の情報は冒険手帳に記録済み。')+'\n守護者との戦闘・街道の先は現在開発中。',art677:'ledger',required679:first};
 }
 return {ok:false};
}
// Build680: read-only journal derived from the real quest flags. No parallel
// quest state; hidden discoveries/undiscovered fixture titles stay hidden.
const routeLabels680=Object.freeze({forest_road:['西門','森林都市','forest'],harbor_road:['東門','港湾都市','harbor'],mine_road:['南門','鉱山都市','mine'],trade_road:['旧街道口','交易都市','trade'],historic_road:['北門','古王都','history']});
const questRegions714=[FOREST_REGION684,RIVERIA687,GRANBEL688,MERCADIA689,VALDIA690];
// Only journal entries that are already active may produce a route across
// towns. Keep local puzzles and hidden sites under their own visibility rules.
function questTransfers714(run,active){
 if(pastActive704(run))return [];
 const here=run.world?.regionPolish697,transfers=[];
 for(const q of active){
  if(q.id==='past704')continue;
  const city=questRegions714.find(c=>q.id.startsWith(c.id+'-')||q.id==='memory697:'+c.id+':quest');
  if(city?city.id===here:!here)continue;
  const via=city?routeLabels680[city.route][0]+'から'+city.name+'へ':'';
  const direction=here?'アウレシアへ戻る'+(city?' → '+via:''):via;
  q.next=direction+'\n'+q.next;
  transfers.push({id:q.id,kind:'side',title:q.title+'・'+direction,target:here?'exit:'+here:'gate:'+city.route,room:null});
 }
 return transfers;
}
export function cityRoadPreparation680(run){
 const h=run.hospitality678??{},heard=new Set(h.rumors??[]),briefed=new Set(run.routeBriefings680??[]);
 const rumors=CITY_RUMORS678.filter(v=>heard.has(v.id)).length;
 const ready=h.prologue==='complete'&&rumors===5;
 const forestRecord=cityGuardianRecord681(run);
 const routes=CITY_ROUTES648.map(v=>{
  const [gate,city,rumor]=routeLabels680[v.id];
  return {id:v.id,gate,city,guardian:v.guardian.name,known:heard.has(rumor),briefed:briefed.has(v.id),role:briefed.has(v.id)?v.guardian.role:null,trial:briefed.has(v.id)?v.guardian.trial:null,trialStatus:v.id===ELVARD681.route?(forestRecord.cleared?'cleared':'ready'):v.id==='harbor_road'?(regionalTrialRecord686(run,'nerevas').cleared?'cleared':'ready'):v.id==='mine_road'?(regionalTrialRecord686(run,'gradios').cleared?'cleared':'ready'):v.id==='trade_road'?(regionalTrialRecord686(run,'velx').cleared?'cleared':'ready'):v.id==='historic_road'?(regionalTrialRecord686(run,'alzeon').cleared?'cleared':'ready'):'development',portrait:v.id===ELVARD681.route?ELVARD681.asset:v.id==='harbor_road'?REGIONAL_TRIALS686.nerevas.asset:v.id==='mine_road'?REGIONAL_TRIALS686.gradios.asset:v.id==='trade_road'?REGIONAL_TRIALS686.velx.asset:v.id==='historic_road'?REGIONAL_TRIALS686.alzeon.asset:null};
 });
 const count=routes.filter(v=>v.briefed).length;
 const seaRecord=regionalTrialRecord686(run,'nerevas');
 const mineRecord=regionalTrialRecord686(run,'gradios');
 const outstanding=[!forestRecord.cleared?'西門':null,!seaRecord.cleared?'東門':null,!mineRecord.cleared?'南門':null,!regionalTrialRecord686(run,'velx').cleared?'旧街道口':null,!regionalTrialRecord686(run,'alzeon').cleared?'北門':null].filter(Boolean);
 const next=historyActive690(run)?'ヴァルディアを自由に探索／アウレシアへは南の出口から帰還':tradeActive689(run)?'メルカディアを自由に探索／アウレシアへは西の出口から帰還':mineActive688(run)?'グランベルを自由に探索／アウレシアへは北の出口から帰還':harborActive687(run)?'リヴェリアを自由に探索／アウレシアへは西の出口から帰還':forestRegionActive684(run)?'フィルネアを自由に探索／アウレシアへは東の出口から帰還':outstanding.length?outstanding.join('・')+'の試練に自由挑戦（序章・地域攻略は任意）':'五地域の探索・守護者再戦は自由／防衛戦は任意';
 const storyNext=h.prologue!=='started'&&h.prologue!=='complete'?'旅人案内所のミレイに話す':rumors<5?'酒場で未確認の街道情報を集める':!ready?'旅人案内所に戻り情報を報告する':'旅立ちの記録・完了';
 return {ready,rumors,count,next,storyNext,routes,phase:ready?'preparation':h.prologue==='started'?'started':'unseen'};
}
export function cityJournal680(run){
 const road=cityRoadPreparation680(run),h=run.hospitality678??{},active=[],complete=[];
 const add=(id,title,status,next,art)=>{if(status==='complete')complete.push({id,title,next:'完了',art});else if(status)active.push({id,title,next,art});};
 add('necklace','落とし物の首飾り',run.quest==='unseen'?null:run.quest,run.quest==='found'?'西住宅街の持ち主に届ける':'北西公園の木の根元を調べる','necklace');
 add('delivery','焼きたての届け物',run.delivery663==='unseen'?null:run.delivery663,run.delivery663==='delivered'?'西商店街のパン屋へ報告':'東住宅街の民家に届ける','bread');
 add('rumor','港からの噂',run.rumor664==='unseen'?null:run.rumor664,run.rumor664==='verified'?'酒場に証言を報告':'宿屋の宿帳を調べる','ledger');
 const history=run.history665==='unseen'?null:run.history665;
 add('history','封じられた祈り',history,history==='authorized'?'教会の母神像の台座を調べる':history==='opened'?'教会の隠し区画の記録を調べる':missingHistory665(run).length?'史料 '+(historyClues665.length-missingHistory665(run).length)+'/4：'+missingHistory665(run).map(([,name])=>name).join('、'):'教会の司祭に報告','ledger');
 add('meal','旅人の昼食',h.meal==='unseen'?null:h.meal,h.meal==='delivered'?'酒場へ報告':h.bread>0?'宿屋通りのローザへ届ける':canOrder714(h)?'パン屋で配達用のパンを特注する':'パン屋で旅のパンを買う','bread');
 const destinations={'return-slip':'図書館の司書へ','traveler-letter':'旅人案内所のミレイへ','harbor-tag':'東商店街のルカへ','archive-copy':'旧記念館の学芸員へ'};
 for(const q of CITY_FIXTURE_QUESTS677){const status=run.fixture677?.quests?.[q.id];if(status)add(q.id,q.title,status,destinations[q.id],q.art);}
 const found=allDiscoveries666.filter(d=>foundDiscovery666(run,d.key));
 const discoveries=found.map(d=>({id:d.key,title:d.name,place:districts.get(d.district)?.name??'',art:({park_box:'leaf',plaza_bowl:'water',garden_tag:'flower',garden_cache:'medallion'})[d.key]??'ledger'}));
 const forest=forestJournal685(run);if(forest){active.push(...forest.active);complete.push(...forest.complete);}
 const harbor=harborJournal687(run);if(harbor){active.push(...harbor.active);complete.push(...harbor.complete);}
 const mine=mineJournal688(run);if(mine){active.push(...mine.active);complete.push(...mine.complete);}
 const trade=tradeJournal689(run);if(trade){active.push(...trade.active);complete.push(...trade.complete);}
 const historyRegion=historyJournal690(run);if(historyRegion){active.push(...historyRegion.active);complete.push(...historyRegion.complete);}
 const memories697=regionalMemoryJournal697(run);active.push(...memories697.active);complete.push(...memories697.complete);
 const finale=royalCampaignStatus691(run);if(finale.ending){(finale.endingRead?complete:active).push({id:'finale691',title:'第三章・王冠の落日',next:finale.endingRead?'終幕読了／市民の記録・次章への導入':'防衛隊長のところで結末を見る',art:'banner'});}
 const aftermath=royalAftermathJournal700(run);
 if(aftermath&&finale.endingRead){(aftermath.seen===aftermath.total?complete:active).push({id:'aftermath700',title:'失われた市民の記録',next:'所在・手掛かり確認 '+aftermath.seen+'/'+aftermath.total+'（任意）',art:'ledger'});if(aftermath.pending)active.push({id:'relief701',title:'救護の連絡',next:'防衛隊長へ連絡できる住民 '+aftermath.pending+'人（任意）',art:'ledger'});
 (aftermath.departureRead?complete:active).push({id:'departure700',title:'旧世界への導入',next:aftermath.departureRead?(battleBasis706(run)?'序幕読了／第4章本編は開発中':'序幕読了／第4章本編は開発中（GM砦試遊可）'):'中央広場の防衛隊長へ',art:'banner'});}
 const past=pastRecord704(run);if(past.visits)(past.found===past.total?complete:active).push({id:'past704',title:'旧世界・境界監視砦',next:'発見 '+past.found+'/'+past.total+' ／ 保護確認 '+past.protected+'/3',art:'ledger'});
 const defense=defenseBrief690(run);if(defense.briefed||defense.cleared){(defense.cleared?complete:active).push({id:'defense690',title:'アウレシア防衛戦',next:defense.cleared?'防衛成功・探索は継続可能':'中央広場の防衛隊長へ／守護者援軍 '+defense.count+'/5（任意）',art:'banner'});}
 const transfers714=questTransfers714(run,active);
 return {road,active,complete,transfers714,discoveries,regionalMemories697:memories697.discoveries,forest,harbor,mine,trade,historyRegion,defense,finale,aftermath,past,found:found.length,total:allDiscoveries666.length,tokens:tokenCount666(run),tokenHint:tokenCount666(run)===3&&!foundDiscovery666(run,'garden_cache')?(run.cacheRevealed666?'南庭園の石箱を調べる':'石工オットに話す'):'',inspected:run.fixture677?.inspected?.length??0,visited:run.visited.length,entered:run.entered.length,bread:h.bread??0};
}
// Build682: navigation derived exclusively from the existing quest flags.
// A destination names the real interaction object, not an invented map coordinate.
export function cityQuestDestinations682(run,journal=null){
 if(pastActive704(run))return pastDestinations704(run);
 const {transfers714,road}=journal??cityJournal680(run);
 const local=forestRegionActive684(run)?forestQuestDestinations685:harborActive687(run)?harborDestinations687:mineActive688(run)?mineDestinations688:tradeActive689(run)?tradeDestinations689:historyActive690(run)?historyDestinations690:null;
 if(local)return [...local(run),...regionalMemoryDestinations697(run),...transfers714];
 const h=run.hospitality678??{},out=[];
 const add=(id,kind,title,target,room=null)=>out.push({id,kind,title,target,room});
 const main=(title,target,room=null)=>add('main','main',title,target,room);
 const side=(id,title,target,room=null)=>add(id,'side',title,target,room);
 // Uncleared gates remain independent main objectives.
 if(!cityGuardianRecord681(run).cleared)main('西門・エルヴァード','gate:forest_road');
 if(!regionalTrialRecord686(run,'nerevas').cleared)main('東門・ネレヴァス','gate:harbor_road');
 if(!regionalTrialRecord686(run,'gradios').cleared)main('南門・グラディオス','gate:mine_road');
 if(!regionalTrialRecord686(run,'velx').cleared)main('旧街道口・ヴェルクス','gate:trade_road');
 if(!regionalTrialRecord686(run,'alzeon').cleared)main('北門・アルゼオン','gate:historic_road');
 const finale=royalCampaignStatus691(run);if(finale.ending&&!finale.endingRead)side('finale691','第3章・結末を見る','defense:royal_marshal');else if(!finale.ending)side('defense690','任意・国王軍総攻撃','defense:royal_marshal');
 const aftermath=royalAftermathJournal700(run);if(aftermath&&finale.endingRead){
  for(const d of aftermath.rows)if(!d.seen)side('citizen701:'+d.id,d.place+'・住民の手掛かり','resident659:'+d.id);
  if(aftermath.pending)side('relief701','防衛隊長・救護の連絡','defense:royal_marshal');
  if(!aftermath.departureRead)side('departure700','旧世界への導入','defense:royal_marshal');else if(!battleBasis706(run)&&!pastRecord704(run).visits)side('past704','GM限定・境界監視砦の試遊','defense:royal_marshal');
 }
 const guide=()=>side('story','任意・旅人案内所／ミレイ','npc:inside:north_avenue','north_avenue');
 if(h.prologue!=='started'&&h.prologue!=='complete')guide();
 else if(road.rumors<5)side('story','任意・酒場／街道情報 '+road.rumors+'/5','npc:inside:tavern','tavern');
 else if(!road.ready)guide();
 if(run.quest==='accepted')side('necklace','北西公園・木の根元','prop:park:root');
 if(run.quest==='found')side('necklace','西住宅街・首飾りの持ち主','npc:residence_w');
 if(run.delivery663==='carrying')side('delivery','東住宅街・届け先','npc:inside:residence_e','residence_e');
 if(run.delivery663==='delivered')side('delivery','パン屋・報告','npc:inside:west_market','west_market');
 if(run.rumor664==='heard')side('rumor','宿屋・宿帳','prop:inside:inn:guestbook','inn');
 if(run.rumor664==='verified')side('rumor','酒場・証言の報告','npc:inside:tavern','tavern');
 if(run.history665==='researching'){
  const missing=missingHistory665(run);
  if(!missing.length)side('history','教会・司祭へ報告','npc:inside:church','church');
  else for(const [id,name] of missing){
   const room=id.split(':')[2],target=id==='prop:inside:memorial:record'&&!run.archiveOpen?'prop:inside:memorial:portrait':id;
   side('history',target===id?name:'旧記念館・額縁を調べる',target,room);
  }
 }
 if(run.history665==='authorized')side('history','教会・母神像の台座','prop:inside:church:altar','church');
 if(run.history665==='opened')side('history','教会・隠し区画の記録','prop:inside:church:prayer_record','church');
 if(h.meal==='accepted')h.bread>0?side('meal','宿屋通り・ローザ','resident659:rosa'):side('meal',canOrder714(h)?'パン屋・配達用のパンを特注':'パン屋・旅のパン','npc:inside:west_market','west_market');
 if(h.meal==='delivered')side('meal','酒場・昼食の報告','npc:inside:tavern','tavern');
 for(const q of CITY_FIXTURE_QUESTS677)if(run.fixture677?.quests?.[q.id]==='found'){
  const room=q.target.startsWith('npc:inside:')?q.target.split(':')[2]:null;
  side(q.id,room?(CITY_INTERIORS648[room]?.name??'届け先')+'・届け物': '東商店街・ルカ',q.target,room);
 }
 if(tokenCount666(run)===3&&!foundDiscovery666(run,'garden_cache'))run.cacheRevealed666?side('tokens','南庭園・石箱','discovery666:garden_cache'):side('tokens','石工オット','resident659:otto');
 return [...out,...transfers714];
}
export function cityQuestMarkers682(run,{overview=false,focus=null}={}){
 const forest=cityRegionalContext687(run,overview),w=forest?.world??(overview?run.exterior:run.world),room=forest?forest.room:overview?null:run.interiorId,groups=new Map();
 for(const q of cityQuestDestinations682(run)){
  const target=room?(q.room===room?q.target:'exit:'+room):q.room?'door:'+q.room:q.target;
  const o=w.objects.find(v=>v.id===target);if(!o)continue;
  // Match the underlying destination before coalescing it onto a shared
  // door or exit. A quest link selects every stop, a list row just one.
  const selected=typeof focus==='string'?q.id===focus:focus?.id===q.id&&focus?.target===q.target;
  const prior=groups.get(target);
  if(prior){
   if(!prior.quests.includes(q.id))prior.quests.push(q.id);
   if(!prior.titles.includes(q.title))prior.titles.push(q.title);
   if(selected)prior.selected=true;
   continue;
  }
  groups.set(target,{...q,objectId:o.id,x:o.x,y:o.y,type:o.type,quests:[q.id],titles:[q.title],selected,viaExit:o.type==='exit',viaDoor:o.type==='door'});
 }
 return [...groups.values()];
}
export function cityProfile649(run){
 return {run,chapterLabel:pastActive704(run)?'第4章・GM序幕':'第3章・GM',districtCount:25,area:()=>({name:cityRegionalProgress687(run)?.name??'中央都市アウレシア'}),rooms:()=>[{name:cityDistrict649(run)},{name:cityDistrict649(run)}],theme:()=>run.world.theme??worldTheme,objective:()=>({title:'冒険手帳',detail:pastActive704(run)?'旧魔王軍の砦を探索する':cityRoadPreparation680(run).next,seals:2}),progress:()=>{const r=cityRegionalProgress687(run);return r?r.found/r.total*100:run.visited.length/25*100;}};
}
const shortFacility682={north_avenue:'案内所',south_avenue:'衛兵詰所',accessory:'アクセ屋',exchange:'両替所',west_market:'パン屋',east_market:'雑貨屋',residence_w:'西民家',residence_e:'東民家',memorial:'記念館'};
const mapEscape682=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function cityMapMarkup649(run,{overview=false,focus=null}={}){
 const forest=cityRegionalContext687(run,overview),w=forest?.world??(overview?run.exterior:run.world),scale=4,tiles=[],labels=[],room=forest?forest.room:overview?null:run.interiorId;
 // Compress adjacent identical ground tiles into runs (no new images).
 for(let y=0;y<w.rows;y++){
  const color=x=>w.terrain[y][x]==='water'?'#387b95':w.terrain[y][x]==='mine_gate'?'#a57d45':w.terrain[y][x]==='rail'?'#91765b':w.tiles[y][x]?'#544d40':w.terrain[y][x]==='grass'||w.terrain[y][x]==='garden'?'#516346':w.terrain[y][x]==='wood'?'#ac8255':'#b1a180';
  for(let x=0;x<w.cols;){const fill=color(x);let end=x+1;while(end<w.cols&&color(end)===fill)end++;tiles.push('<rect x="'+(x*scale)+'" y="'+(y*scale)+'" width="'+((end-x)*scale)+'" height="4" fill="'+fill+'"/>');x=end;}
 }
 if(!room){
  for(const b of w.buildings.filter(b=>b.door)){
   const x=(b.x+b.w/2)*scale,y=(b.y+b.h/2)*scale;
   labels.push('<text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="central" font-size="8" font-weight="bold" fill="#fff5d9" stroke="#201b14" stroke-width="2.4" paint-order="stroke" data-city-facility682="'+b.id+'">'+mapEscape682(shortFacility682[b.id]??b.label)+'</text>');
  }
  for(const o of w.objects.filter(o=>o.type==='gate'&&o.district)){
   const x=clamp(o.x*scale+2,15,w.cols*scale-15),y=clamp(o.y*scale+(o.y<2?11:-5),10,w.rows*scale-4);
   labels.push('<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="8" font-weight="bold" fill="#fff5d9" stroke="#201b14" stroke-width="2" paint-order="stroke">'+mapEscape682(districts.get(o.district)?.name??'門')+'</text>');
  }
 }else{
  const o=w.objects.find(o=>o.type==='npc'&&(forest||o.id==='npc:inside:'+room));if(o)labels.push('<text x="'+(o.x*scale+2)+'" y="'+Math.max(3,o.y*scale-5)+'" font-size="3.6" text-anchor="middle" fill="#fff5d9" stroke="#201b14" stroke-width="1" paint-order="stroke">'+mapEscape682(o.label)+'</text>');
 }
 const entrances=w.objects.filter(o=>['door','exit','gate'].includes(o.type)).map(o=>'<circle cx="'+(o.x*scale+2)+'" cy="'+(o.y*scale+2)+'" r="'+(room?1.5:2.5)+'" fill="#f2d583"/>');
 const p=forest?.position??(overview&&run.interiorId?run.returnPoint:run.position);
 const here=p?'<circle cx="'+(p.x*scale+2)+'" cy="'+(p.y*scale+2)+'" r="'+(room?2:3.5)+'" fill="#78f8a6" stroke="#fff" stroke-width="'+(room?.5:1)+'"/>':'';
 const markers=cityQuestMarkers682(run,{overview,focus}).slice().sort((a,b)=>(a.kind==='main')-(b.kind==='main')).map(o=>{
  const x=o.x*scale+2,y=o.y*scale+2,m=o.kind==='main',r=room?(m?3:1.7):(m?6:3),selected=o.selected;
  return '<g data-city-map-marker682="'+o.kind+'" data-city-marker-object682="'+mapEscape682(o.objectId)+'" transform="translate('+x+' '+y+')"><title>'+mapEscape682(o.titles.join('／'))+'</title>'+(selected?'<circle r="'+(r*2.3)+'" fill="none" stroke="#fff2aa" stroke-width="'+(room?.6:1.4)+'" stroke-dasharray="2 1"/>':'')+(m?'<circle class="city-main-pulse682" r="'+(r*1.7)+'" fill="#ff4545" opacity=".36"/>':'')+'<circle r="'+r+'" fill="'+(m?'#e63232':'#42adff')+'" stroke="#fff" stroke-width="'+(room?.65:1.1)+'"/>'+(m?'<text y="'+(r*.57)+'" text-anchor="middle" font-size="'+(r*1.65)+'" font-weight="bold" fill="#fff">!</text>':'')+'</g>';
 });
 if(forest&&!room){const exit=w.objects.find(o=>o.id==='exit:filnea'||o.id==='exit:riveria'||o.id==='exit:granbel'||o.id==='exit:mercadia'||o.id==='exit:valdia'||o.id==='exit:past');if(exit){const east=exit.x>w.cols/2;labels.push('<text x="'+((exit.x+(east?-1:1))*scale)+'" y="'+((exit.y<4?exit.y+3:exit.y-2)*scale)+'" text-anchor="'+(east?'end':'start')+'" font-size="6" fill="#fff5d9" stroke="#201b14" stroke-width="1.5" paint-order="stroke">'+(w.pastThreshold704?'現世へ':'アウレシアへ')+'</text>');}}
 const title=forest?.title??(room?CITY_INTERIORS648[room].name:'中央都市アウレシア');
 return '<div class="chapter-two-map-dialog"><p style="margin:3px 0;color:#f0d3a0;font-weight:bold">'+mapEscape682(title)+'</p><svg viewBox="0 0 '+w.cols*scale+' '+w.rows*scale+'" role="img" aria-label="'+mapEscape682(title)+'の地図" style="background:#28251d;border:1px solid #8a7650;border-radius:4px">'+tiles.join('')+entrances.join('')+labels.join('')+here+markers.join('')+'</svg><p style="font-size:11px;line-height:1.6;margin:5px 0"><b style="color:#ff7770">●！ メイン</b>　<b style="color:#64b9ff">● サブ</b>　<b style="color:#78f8a6">● 現在地</b>　<span style="color:#f2d583">● 入口</span></p></div>';
}

// Persistence projection for the capital. All geometry comes from authored
// factories; unopened rooms remain closed. Services retain their usage counters.
export function exportCapital706(run){
 return {
  interior:run.interiorId,visited:[...run.visited],entered:[...run.entered],clues:[...run.clues],quest:run.quest,
  delivery:run.delivery663,rumor:run.rumor664,history:run.history665,discoveries:[...run.discoveries666],
  cacheRevealed:run.cacheRevealed666,archiveOpen:run.archiveOpen,residentTalks:{...run.residentTalks659},
  briefings:[...(run.routeBriefings680??[])],defenseBriefed:run.defenseBriefed690===true,
  fixture:structuredClone(run.fixture677??null),hospitality:structuredClone(run.hospitality678??null),
  exchange:run.exchangeUsed662??0,supplies:{...run.supplyUsed664},workshop:structuredClone(run.workshopUpgrade679??[])
 };
}
export function restoreCapital706(run,v){
 object706(v,['interior','visited','entered','clues','quest','delivery','rumor','history','discoveries','cacheRevealed','archiveOpen','residentTalks','briefings','defenseBriefed','fixture','hospitality','exchange','supplies','workshop']);
 run.interiorId=enum706(v.interior,[null,...interiorIds]);
 run.visited=ids706(v.visited,CITY_DISTRICTS648.map(d=>d.id));require706(run.visited.includes(getDistrict(run.exterior.start).id));
 run.entered=ids706(v.entered,interiorIds);require706(!run.interiorId||run.entered.includes(run.interiorId));
 run.quest=enum706(v.quest,['unseen','accepted','found','complete']);
 run.delivery663=enum706(v.delivery,['unseen','carrying','delivered','complete']);
 run.rumor664=enum706(v.rumor,['unseen','heard','verified','complete']);
 run.history665=enum706(v.history,['unseen','researching','authorized','opened','complete']);
 run.discoveries666=ids706(v.discoveries,allDiscoveries666.map(d=>d.key));
 run.cacheRevealed666=bool706(v.cacheRevealed);require706(!run.cacheRevealed666||tokenCount666(run)===3);
 require706(!foundDiscovery666(run,'garden_cache')||run.cacheRevealed666);
 if(run.cacheRevealed666)addDiscovery666(run.exterior,cache666);
 run.archiveOpen=bool706(v.archiveOpen);
 const interiors=Object.fromEntries(interiorIds.map(id=>[id,createCityInterior649(id,{archiveOpen:run.archiveOpen,prayerOpen665:['opened','complete'].includes(run.history665)})]));
 const worlds=[run.exterior,...Object.values(interiors)],objects=worlds.flatMap(w=>w.objects);
 run.clues=ids706(v.clues,objects.filter(o=>['stone','grave','altar','painting','chronicle','shelf','portrait','record'].includes(o.key)).map(o=>o.id));
 require706(!['authorized','opened','complete'].includes(run.history665)||historyClues665.every(([id])=>run.clues.includes(id)));
 run.residentTalks659={};for(const [id,n] of Object.entries(object706(v.residentTalks,objects.filter(o=>o.resident659).map(o=>o.resident659))))run.residentTalks659[id]=int706(n,1,100000);
 run.routeBriefings680=ids706(v.briefings,CITY_ROUTES648.map(r=>r.id));
 run.defenseBriefed690=bool706(v.defenseBriefed);
 if(v.fixture!==null){
  const f=object706(v.fixture,['inspected','quests','rewards']),known=worlds.flatMap(w=>w.buildings.filter(b=>!b.door).map(b=>(w.interiorId??'outdoor')+':'+b.id));
  const inspected=ids706(f.inspected,known),quests={},rewards={};
  for(const [id,status] of Object.entries(object706(f.quests,CITY_FIXTURE_QUESTS677.map(q=>q.id)))){
   const q=CITY_FIXTURE_QUESTS677.find(q=>q.id===id);require706(inspected.includes(q.fixture));quests[id]=enum706(status,['found','complete']);
  }
  const gifts={'outdoor:bench:0':1000,'outdoor:flowers:2':1500,'outdoor:bench:4':2000};
  const expected={};for(const q of CITY_FIXTURE_QUESTS677)if(quests[q.id]==='complete')expected['quest:'+q.id]=q.gold;
  for(const [id,gold] of Object.entries(gifts))if(inspected.includes(id))expected['gift:'+id]=gold;
  object706(f.rewards,Object.keys(expected));require706(Object.keys(f.rewards).length===Object.keys(expected).length,'Missing fixture reward receipt');
  for(const [id,entry] of Object.entries(f.rewards)){object706(entry,['gold','claimed']);require706(entry.gold===expected[id]);rewards[id]={gold:entry.gold,claimed:bool706(entry.claimed)};}
  run.fixture677={inspected,quests,rewards};
 }
 if(v.hospitality!==null){
  const h=object706(v.hospitality,['bread','bought','eaten','rests','rumors','meal','prologue']);
  require706(validCityBread714(h));
  const {bought,bread,eaten}=h,rests=int706(h.rests),rumors=ids706(h.rumors,CITY_RUMORS678.map(x=>x.id));
  const meal=enum706(h.meal,['unseen','accepted','delivered','complete']),prologue=enum706(h.prologue,['unseen','started','complete']);
  require706(prologue!=='complete'||rumors.length===5);
  run.hospitality678={bread,bought,eaten,rests,rumors,meal,prologue};
 }
 run.exchangeUsed662=int706(v.exchange,0,100);
 const caps={potions:30,captureCrystals:20,abyssKeys:10};run.supplyUsed664={};
 for(const [id,n] of Object.entries(object706(v.supplies,Object.keys(caps))))run.supplyUsed664[id]=int706(n,0,caps[id]);
 require706(Array.isArray(v.workshop)&&v.workshop.length<=20000);
 const keys=new Set();run.workshopUpgrade679=v.workshop.map(row=>{
  object706(row,['itemId','index','affixId','count']);
  require706(typeof row.itemId==='string'&&row.itemId.length>=1&&row.itemId.length<=128&&typeof row.affixId==='string'&&affixDefinition(row.affixId)!=null);
  const index=int706(row.index,0,3),count=int706(row.count,1,151),key=JSON.stringify([row.itemId,index,row.affixId]);require706(!keys.has(key));keys.add(key);
  return {itemId:row.itemId,index,affixId:row.affixId,count};
 });
 if(run.interiorId){
  const door=run.exterior.objects.find(o=>o.type==='door'&&o.district===run.interiorId);require706(door);
  run.returnPoint=point706({x:door.x,y:door.y+1},run.exterior);run.world=interiors[run.interiorId];run.room=1;
 }
 return run;
}
