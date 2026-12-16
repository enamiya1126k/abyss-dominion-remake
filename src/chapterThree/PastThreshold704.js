// Chapter IV threshold, GM preview only. Separate live map, no rewriting the
// present, no normal saves, no new capture/loot/battle paths.
import {guardianSummonAllowed702} from './GuardianSummon702.js';
import {royalAftermathJournal700,royalCampaignStatus691,recordRoyalPastCitizen704} from './RoyalCampaign691.js';
export const PAST_THRESHOLD704=Object.freeze({name:'旧世界・境界監視砦',rooms:Object.freeze({'past-barracks':'旧魔王軍・兵舎','past-infirmary':'旧魔王軍・治療所'})});
const discoveries=Object.freeze({'past:warden':'境界監視隊長','past:banner':'旧魔王軍の軍旗','past:medic':'治療所の記録','past:lino':'花売り リノ','past:fina':'写本職人 フィナ','past:marin':'船旅帰りの マリン'});
const ledger=new WeakMap(),same=(a,b)=>Boolean(a&&b&&a.x===b.x&&a.y===b.y);
const grid=(cols,rows,fn)=>Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>fn(x,y)));
const theme={id:'city-aurecia649',name:PAST_THRESHOLD704.name,accent:'#c9a4a8',variant:0,minimapWall:'#38343c',minimapFloor:'#767181',dark:'#26232d',light:'#e2c7a5',floor:'#655d6b',wall:'#3c3843'};
function shape(cols,rows,indoors=false){
 const tiles=grid(cols,rows,(x,y)=>x===0||y===0||x===cols-1||y===rows-1?1:0);
 return {cols,rows,tiles,terrain:grid(cols,rows,(x,y)=>tiles[y][x]?'wall':'stone'),pastThreshold704:true,indoors,buildings:[],objects:[],theme:{...theme},chapterTwo:true,sectionPortals:[],sections:[],bosses:[],chests:[],campaignKeys:[],enemies:[],decorations:[],exit:{x:0,y:0,active:false,locked:true},hotSpring:{x:0,y:0,active:false,hidden:true},shop:null,start:indoors?{x:10,y:14}:{x:19,y:25}};
}
function add(w,o){if(w.tiles[o.y]?.[o.x]!==0||w.objects.some(v=>same(v,o))||same(w.start,o))throw Error('Invalid old-world object '+o.id);w.objects.push(o);return o;}
function block(w,id,kind,x,y,width,height,extra={}){
 for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++){if(w.tiles[j]?.[i]!==0)throw Error('Old-world structure overlaps '+id);w.tiles[j][i]=1;}
 const b={id,kind,x,y,w:width,h:height,variant:0,...extra};w.buildings.push(b);return b;
}
function paint(w,x,y,width,height,type){for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++)if(w.tiles[j]?.[i]===0)w.terrain[j][i]=type;}
function npc(w,id,x,y,label,text,{asset,person,place,role='guard'}={}){
 return add(w,{id,type:'npc',kind:asset?'monster':'human',species659:asset?'horned':'human',role659:role,variant:4,look659:4,x,y,label,text,...(asset?{royalCitizenStatus700:'changed',royalCitizenAsset700:'assets/monsters/'+asset+'/idle1.png'}:{}),...(person?{pastCitizen704:person,pastPlace704:place}:{})});
}
function prop(w,id,x,y,label,text,kind='record'){return add(w,{id,type:'inspect',kind,x,y,label,text});}
export function createPastWorld704(){
 const w=shape(38,30);
 paint(w,16,6,7,21,'road');paint(w,3,12,32,8,'plaza');paint(w,7,23,7,5,'garden');paint(w,26,23,7,5,'garden');
 for(const [id,x,y,width,height,style] of [['past-barracks',3,3,10,7,'barracks'],['past-infirmary',25,3,10,7,'infirmary']]){
  const b=block(w,id,'house',x,y,width,height,{pastStructure704:style,label:PAST_THRESHOLD704.rooms[id]});
  b.door=add(w,{id:'door:'+id,type:'door',district:id,x:x+Math.floor(width/2),y:y+height,label:b.label});
 }
 block(w,'past:fortress','house',14,2,10,5,{pastStructure704:'gate'});
 for(const [i,x,y] of [[0,5,14],[1,32,14],[2,5,21],[3,32,21],[4,14,24],[5,23,24]])block(w,'past:torch:'+i,'lamp',x,y,1,1,{pastStructure704:'torch'});
 for(const [i,x,y] of [[0,3,26],[1,34,26],[2,3,17],[3,34,17]])block(w,'past:column:'+i,'pillar',x,y,1,2,{pastStructure704:'column'});
 add(w,{id:'exit:past',type:'exit',kind:'record',x:19,y:28,label:'記録鏡・現世へ戻る',pastPortal704:true});
 npc(w,'past:warden',19,9,'旧魔王軍・境界監視隊長','「境界から来た旅人か。剣を収めよ。裂け目から流れ着いた者たちは治療所と兵舎で休ませている。」\nひで「……助けてくれたんですか？ 元は人間だった者もいるはずです。」\n「種族が何だというのだ。助けを求める者を見捨てろとは、陛下から命じられておらぬ。」',{asset:'048_dark_knight'});
 npc(w,'past:patrol',11,18,'旧魔王軍・見張り兵','「ここの石壁は陛下の城へ続く。旅人の保護が優先だ。城の奥へ入る許可はまだ出ていない。」',{asset:'006_skeleton'});
 npc(w,'past:sentinel',27,18,'旧魔王軍・救援兵','「白い裂け目は突然開いた。あの者たちは自分の名前を思い出そうとしている。急がせるな。」',{asset:'028_orc'});
 prop(w,'past:banner',18,14,'黒金の軍旗','黒い軍旗に金糸の紋章。現世の魔王城に残っている紋章とよく似ている。\nリオネル「……懐かしい。私が知る、滅びる前の軍旗です。」');
 prop(w,'past:gate-record',20,7,'城門の記録','ここは旧魔王城へ続く境界監視砦。奥の城門は閉じている。第4章本編の城内探索はまだ解放されていない。');
 return w;
}
export function createPastRoom704(id){
 if(!Object.hasOwn(PAST_THRESHOLD704.rooms,id))return null;
 const w=shape(21,17,true);w.pastRoom704=id;w.theme.name=PAST_THRESHOLD704.rooms[id];
 paint(w,8,2,5,11,'carpet');
 for(const [i,x,y] of [[0,3,3],[1,15,3],[2,3,8],[3,15,8]])block(w,'past:bed:'+id+':'+i,'bed',x,y,3,2,{pastStructure704:'bed'});
 block(w,'past:table:'+id,'table',8,3,5,2,{pastStructure704:'table'});
 add(w,{id:'exit:'+id,type:'exit',kind:'record',x:10,y:15,label:'砦の広場へ戻る'});
 if(id==='past-infirmary'){
  npc(w,'past:medic',10,6,'旧魔王軍・治療係','「この者たちは傷だけでなく、姿まで変わっている。無理に戻そうとするとかえって負担になる。まず本人が安心できる場所を作ろう。」\nリオネル「……そのとおりです。どうか、しばらく力を貸してください。」',{role:'priest'});
  npc(w,'past:lino',5,6,'花を抱くスライム','色の違う花が二本、枕元に置かれている。\n「……きれい……いっしょに……」\nえなみ「リノさん……！ あの花を売っていた人だ。」\nリオネル「この魔力は間違いありません。生きて、こちらへ渡っていたのですね。」',{asset:'001_slime',person:'lino',place:'旧世界・治療所',role:'resident'});
  npc(w,'past:fina',15,6,'写本を抱えるスケルトン','骨の手で文字をなぞる魔物。その書き癖はアウレシアの写本職人と同じだ。\n「……ことば……違っても……同じ……」\nひで「フィナさん。あなたが残した写本は、現世の街にありました。」',{asset:'006_skeleton',person:'fina',place:'旧世界・治療所',role:'resident'});
 }else{
  npc(w,'past:marin',5,6,'貝殻を守るコウモリ','小さな貝殻を翼で抱える魔物が、潮騒のような音を出している。\n「……みなと……リヴェリア……」\nより「マリンさんや。港の話をしてくれたの、覚えてるで。」',{asset:'004_bat',person:'marin',place:'旧世界・兵舎',role:'resident'});
  npc(w,'past:quartermaster',10,6,'旧魔王軍・補給係','「救出した者は兵士ではない。無理に軍へ入れるつもりもない。帰る道が見つかるまでは、ここで食料と寝床を提供する。」',{asset:'028_orc'});
 }
 return w;
}
export function pastActive704(r){const l=r&&ledger.get(r);return Boolean(l?.active&&r.interiorId==null&&r.world===(l.room?l.rooms[l.room]:l.world));}
export function pastContext704(r,overview=false){const l=r&&ledger.get(r);if(!pastActive704(r))return null;return {world:overview?l.world:r.world,room:!overview?l.room:null,position:overview&&l.room?l.roomReturn:r.position,title:!overview&&l.room?PAST_THRESHOLD704.rooms[l.room]:PAST_THRESHOLD704.name};}
export function pastRecord704(r){
 const l=r&&ledger.get(r);return {active:pastActive704(r),room:pastActive704(r)?l.room:null,visits:l?.visits??0,found:l?.seen.size??0,total:Object.keys(discoveries).length,protected:['lino','fina','marin'].filter(id=>l?.seen.has('past:'+id)).length,discoveries:[...(l?.seen??[])].filter(id=>Object.hasOwn(discoveries,id)).map(id=>({id,title:discoveries[id]}))};
}
function nearCommander(r,commander){
 return [{x:commander.x,y:commander.y+1},{x:commander.x+1,y:commander.y},{x:commander.x-1,y:commander.y},{x:commander.x,y:commander.y-1}].find(p=>r.exterior.tiles[p.y]?.[p.x]===0&&!r.exterior.objects.some(o=>same(o,p)));
}
export function enterPastThreshold704(s,r,b){
 const a=royalAftermathJournal700(r),f=royalCampaignStatus691(r),commander=r?.exterior?.objects?.find(o=>o.id==='defense:royal_marshal');
 if(b?.preview634!==true||b?.city649!==true||!guardianSummonAllowed702(s,r,b)||!a?.departureRead||!f.firstEndingRead||f.active||r.world!==r.exterior||r.interiorId||!r.defenseBriefed690||!same(r.position,commander))return false;
 const point=nearCommander(r,commander);if(!point)return false;
 let l=ledger.get(r);if(!l){l={world:createPastWorld704(),rooms:{},active:false,room:null,roomReturn:null,returnPoint:null,seen:new Set(),visits:0};ledger.set(r,l);}
 l.active=true;l.visits++;l.returnPoint={...point};l.room=null;l.roomReturn=null;r.world=l.world;r.room=0;r.position={...l.world.start};return true;
}
export function pastInteract704(r,requested){
 if(!pastActive704(r))return {ok:false};const l=ledger.get(r),o=r.world.objects.find(x=>x.id===requested?.id);
 if(!o||!same(r.position,o)||r.world.tiles[o.y]?.[o.x]!==0)return {ok:false};
 if(o.type==='door'&&!l.room&&Object.hasOwn(PAST_THRESHOLD704.rooms,o.district)){
  const point={x:o.x,y:o.y+1};if(l.world.tiles[point.y]?.[point.x]!==0)return {ok:false};
  l.roomReturn=point;l.room=o.district;l.rooms[l.room]??=createPastRoom704(l.room);r.world=l.rooms[l.room];r.room=1;r.position={...r.world.start};return {ok:true,transition:true};
 }
 if(o.type==='exit'&&l.room&&o.id==='exit:'+l.room){r.world=l.world;r.room=0;r.position={...l.roomReturn};l.room=null;l.roomReturn=null;return {ok:true,transition:true};}
 if(o.id==='exit:past'&&!l.room){const point=l.returnPoint;if(!point||r.exterior.tiles[point.y]?.[point.x]!==0)return {ok:false};l.active=false;r.world=r.exterior;r.room=0;r.position={...point};return {ok:true,transition:true};}
 if(o.pastCitizen704&&!recordRoyalPastCitizen704(r,o))return {ok:false};
 const first=Object.hasOwn(discoveries,o.id)&&!l.seen.has(o.id);if(first)l.seen.add(o.id);
 return {ok:true,title:o.label,text:o.text+(first?'\n【旧世界・発見記録】'+discoveries[o.id]:'')+(o.pastCitizen704?'\n【生存確認】現世から転移した同一人物。旧魔王軍の保護下にいる。帰還・姿の復元は今後の物語へ続く。':''),art677:'ledger',required679:first};
}
export function pastDestinations704(r){
 if(!pastActive704(r))return [];const l=ledger.get(r),out=[{id:'return-aurecia',kind:'side',title:'記録鏡・現世へ戻る',target:'exit:past',room:null}];
 for(const [id,room] of [['past:warden',null],['past:banner',null],['past:medic','past-infirmary'],['past:lino','past-infirmary'],['past:fina','past-infirmary'],['past:marin','past-barracks']])if(!l.seen.has(id))out.push({id:'oldworld704:'+id,kind:id==='past:warden'?'main':'side',title:id.startsWith('past:')&&['past:lino','past:fina','past:marin'].includes(id)?'保護された住民を確認':discoveries[id],target:id,room});
 return out;
}
