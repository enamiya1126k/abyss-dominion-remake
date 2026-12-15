import {normalChapterThreeDraft706,object706,ids706,bool706,require706} from './ChapterThreeSaveCodec706.js';
import {chapterThreeUnlocked632} from './ChapterThreeGate632.js';
// Build697: Regional city polish is GM-world-local and presentation-only.
// Existing geometry, discovery counters, reward ledgers and guardian routes stay authoritative.
const freeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const x of Object.values(v))freeze(x);Object.freeze(v);}return v;};
export const REGIONAL_CITY_POLISH697=freeze({
 filnea:{name:'森林都市フィルネア',color:'#91ca68',dark:'#24482e',floor:'#617e43',room:'shrine',facades:['workshop','shrine','lodge'],reserve:[22,29],anchors:[[29,16],[16,19],[13,27],[6,30],[30,12]],quest:'木漏れ日に残る手紙',keeper:'森の記録係リーファ',folk:['薬草摘みのミナ','樹守の獣人ノル'],roomFolk:['枝細工見習い','祠を守る巡礼者','旅の薬草師'],clues:['古樹の旅人標','祠の織り紋'],hint:'南西の樹林、古い根のそばを探してみて。',secret:'森護神への感謝状',story:['この森では、人間と魔物が互いの住処を守る約束をしているんだ。','古い道標には、樹冠の祠を訪れる旅人の印が刻まれていた。','祠の織り紋には、南西の樹林へ続く葉の印が残る。','森の共存を守った最初の旅人たちの感謝状だった。']},
 riveria:{name:'港湾都市リヴェリア',color:'#76d4df',dark:'#234857',floor:'#7b9b9b',room:'lighthouse',facades:['shipyard','lighthouse','inn'],reserve:[43,18],anchors:[[9,18],[22,17],[27,11],[8,30],[32,18]],quest:'潮風の航海日誌',keeper:'港の記録係セリナ',folk:['帆縫い職人','鱗の水先案内人'],roomFolk:['船大工の弟子','灯台の見習い','遠洋の船乗り'],clues:['旧式の係留標','灯台の航海紋'],hint:'南西の岸辺、船乗りが休む場所の近くを探してみて。',secret:'帰港を願う航海日誌',story:['灯台の灯は、種族を問わず帰る船の目印だったんだ。','係留標の古い刻みは、南の宿場を示している。','航海紋に重なる数字は、帰港した船の記念日だった。','最後の航海日誌には、人間と魔物が共に嵐を越えた記録が残っていた。']},
 granbel:{name:'鉱山都市グランベル',color:'#e5a15c',dark:'#493427',floor:'#a38b70',room:'control',facades:['forge','control','inn'],reserve:[39,33],anchors:[[18,6],[12,13],[32,16],[5,20],[25,11]],quest:'鋼脈に眠る銘',keeper:'鉱山の記録係ガルド',folk:['炉守の職人','雷晶を運ぶ魔物'],roomFolk:['鍛造見習い','計器の整備士','坑道帰りの鉱夫'],clues:['旧鉱脈の刻印','制御所の職人札'],hint:'封鎖坑道ではなく、街の南西側の炉跡を探してみて。',secret:'共作の初代鋼印',story:['鋼は腕力だけじゃ鍛えられない。人間と魔物の技術が合わさって完成する。','鉱脈の刻印には、古い共同工房の位置が記されている。','職人札には、初代の鍛冶師と鉱夫が並んで記録されていた。','一つの鋼印に二つの異なる手形が刻まれていた。']},
 mercadia:{name:'交易都市メルカディア',color:'#d4a3eb',dark:'#4b3258',floor:'#b69a77',room:'archive',facades:['guild','archive','inn'],reserve:[42,31],anchors:[[10,18],[20,17],[28,22],[7,30],[15,9]],quest:'二つの署名の由来',keeper:'旅商人の記録係ノア',folk:['布を売る旅商人','荷運びの角族'],roomFolk:['商会の算盤係','文書修復師','旅の楽師'],clues:['古い市場の紋札','契約文書の余白'],hint:'南西の旅商人の宿の近くに、最初の商会の記録が残る。',secret:'共存の原契約',story:['この街では、種族ではなく約束を守れるかが信用の証なんだ。','紋札には人間と角族の印が並んでいる。','契約文書の余白に、古い宿場を示す道案内が残されていた。','争いを終わらせた最初の交易契約。その原本の写しだった。']},
 valdia:{name:'古王都ヴァルディア',color:'#e3d4a1',dark:'#514b5d',floor:'#a7a0ac',room:'memorial',facades:['sanctuary','memorial','inn'],reserve:[41,10],anchors:[[27,36],[17,24],[34,34],[5,37],[27,27]],quest:'忘れられた民の誓い',keeper:'旧騎士団の記録係エレナ',folk:['石工の老騎士','墓碑を磨く魔物'],roomFolk:['白銀鎧の修復師','史料整理の見習い','巡礼帰りの旅人'],clues:['欠けた街路紋章','記念館の名簿'],hint:'王宮の封印の先ではなく、南西の宿場近くの小さな慰霊碑を探してみて。',secret:'無名の守護騎士の誓い',story:['昔の騎士は王のためだけではなく、街に住む皆を守るために剣を取った。','欠けた紋章には民の名を刻むための空白がある。','古い名簿は、南の宿場に慰霊碑が建てられたことを示している。','名を残さなかった騎士の誓いが、人間と魔物の両方の文字で刻まれていた。']}
});
export const REGIONAL_LORE701=freeze({
 filnea:'感謝状の裏には、種族の違う二人が描いた半円の印が並んでいる。森護神はその印を、戦争より古い約束の証と呼んでいた。',
 riveria:'日誌の末尾には、現在の暦と一致しない日付と、黒い軍旗を掲げた救難船の写しがある。船は沈没したのではなく、光の裂け目へ消えたと記されていた。',
 granbel:'鋼印の試料に、王国から持ち込まれた古い鉱片と同じ反応が残る。職人は、それが普通の武器ではなく境界に触れる器具の材料だったと記している。',
 mercadia:'原契約の余白には近年の追記がある。王国の使者は「冠の修復に使う」と、半円の紋を持つ古い破片を買い取っていた。',
 valdia:'誓いの裏面には、人間王国と魔王軍の研究者が並んで署名した古い記録の断片が貼られていた。二つの半円の印の片方に、後から削った跡がある。'
});
export const REGIONAL_MEMORY_REWARD698=Object.freeze({gold:500000,crystals:10,abyssKeys:1});
const memoryRewardText698='500,000 GOLD・魔晶石10個・深淵の鍵1個';
const visits=new WeakMap();
const same=(a,b)=>a?.x===b?.x&&a?.y===b?.y;
const idFor=(region,key)=>'memory697:'+region+':'+key;
function stateFor(run,region,create=false){let map=visits.get(run);if(!map&&create){map=new Map();visits.set(run,map);}let s=map?.get(region);if(!s&&create){s={accepted:false,seen:new Set(),revealed:false,complete:false,rewardClaimed698:false};map.set(region,s);}return s;}
function reachable(w){
 const found=new Set(),queue=[];if(!w.start||w.tiles[w.start.y]?.[w.start.x]!==0)return found;
 const blocked=new Set(w.objects.filter(o=>o.type==='door'||o.type==='exit').map(o=>o.x+','+o.y));
 const add=(x,y)=>{const k=x+','+y;if(w.tiles[y]?.[x]===0&&!blocked.has(k)&&!found.has(k)){found.add(k);queue.push([x,y]);}};
 add(w.start.x,w.start.y);for(let i=0;i<queue.length;i++){const [x,y]=queue[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])add(x+dx,y+dy);}return found;
}
function freePoint(w,x,y,reserve=[]){
 const r=reachable(w),used=new Set(w.objects.map(o=>o.x+','+o.y));used.add(w.start.x+','+w.start.y);for(const o of w.objects)if(o.type==='door')used.add(o.x+','+(o.y+1));for(const p of reserve)used.add(p.join(','));
 const near=[...r].map(k=>k.split(',').map(Number)).filter(p=>!used.has(p.join(','))&&p[0]>1&&p[1]>1&&p[0]<w.cols-2&&p[1]<w.rows-2);
 near.sort((a,b)=>(Math.abs(a[0]-x)+Math.abs(a[1]-y))-(Math.abs(b[0]-x)+Math.abs(b[1]-y))||a[1]-b[1]||a[0]-b[0]);
 if(!near.length)throw Error('No accessible regional memory site');return {x:near[0][0],y:near[0][1]};
}
function place(w,region,key,position,fields,reserve=[]){
 const p=freePoint(w,...position,reserve);
 const o={id:idFor(region,key),...p,region697:region,memory697:key,...fields};w.objects.push(o);return o;
}
export function polishRegionalWorld697(w,region){
 const d=REGIONAL_CITY_POLISH697[region];if(!d||w.regionPolish697)return w;
 w.regionPolish697=region;const room=w.indoors?w.interiorId?.slice(region.length+1):null;
 const reserve=w.indoors?[]:[d.reserve];
 const npc=(key,position,label,role,text,species='human')=>place(w,region,key,position,{type:'npc',label,text,kind:species==='human'?'human':'monster',species659:species,role659:role,look659:region.length+key.length,regionalCoat697:d.color},reserve);
 const clue=(key,position,label,text)=>place(w,region,key,position,{type:'inspect',label,text,kind:'record'},reserve);
 if(!room){
  npc('keeper',d.anchors[0],d.keeper,'scholar',d.story[0]);npc('folk-a',d.anchors[1],d.folk[0],region==='riveria'?'sailor':region==='granbel'?'smith':'merchant',d.story[0]);
  npc('folk-b',d.anchors[2],d.folk[1],'worker','この街には、守護者の試練だけでは見つからない歴史がある。記録係に話してみるといい。',region==='riveria'?'lizard':region==='filnea'?'beast':'horned');
  clue('clue-a',d.anchors[4],d.clues[0],d.story[1]);
  w.regionMemorySite697=freePoint(w,...d.anchors[3],reserve);
 }else{
  const index=d.facades.indexOf(room);if(index<0)return w;
  npc('room-'+room,[11,11],d.roomFolk[index],index===0?'worker':index===1?'scholar':'traveler',index===1?'記録は一人で読むより、街で見た紋様と照らし合わせると意味が分かる。':'旅人さん、ここの施設には街独自の仕事と歴史があるんだ。');
  if(room===d.room)clue('clue-b',[4,12],d.clues[1],d.story[2]);
 }
 return w;
}
export function regionalMemoryInteract697(run,requested){
 const w=run?.world,region=w?.regionPolish697,d=REGIONAL_CITY_POLISH697[region];if(!d)return null;
 const o=w.objects.find(v=>v.id===requested?.id&&v.region697===region&&v.memory697);
 if(!o)return null;if(!same(o,run.position)||w.tiles[o.y]?.[o.x]!==0)return {ok:false};
 const s=stateFor(run,region,true),out=(text,more={})=>({ok:true,title:o.label,text,art677:'ledger',...more});
 if(o.memory697==='keeper'){
  if(s.complete)return out('ありがとう。'+d.secret+'は冒険手帳に記録されているよ。'+(s.rewardClaimed698?'':' 報酬は現地の記録をもう一度調べると受け取れる。'));
  if(s.revealed)return out(d.hint+' ここから先は地図に載せていないよ。');
  if(!s.accepted){s.accepted=true;return out(o.text+'\n【任意依頼】'+d.quest+'\n'+d.clues.join('・')+'を調べ、私に報告してほしい。\n報酬：'+memoryRewardText698,{required679:true});}
  if(!['clue-a','clue-b'].every(k=>s.seen.has(k)))return out('まだ見つかっていない記録があるよ。冒険手帳を開いてみて。');
  const site=w.regionMemorySite697;if(w.indoors||!site||w.tiles[site.y]?.[site.x]!==0||w.objects.some(v=>same(v,site)))return out('記録の場所を確認できない。もう一度話しかけてね。');
  w.objects.push({id:idFor(region,'secret'),...site,region697:region,memory697:'secret',type:'inspect',kind:'record',label:d.secret,text:d.story[3]});s.revealed=true;
  return out('二つの記録がつながったよ。\n'+d.hint+'\n【隠し発見】地図には印を付けない。実際に歩いて探してみよう。',{required679:true});
 }
 if(o.memory697==='clue-a'||o.memory697==='clue-b'){
  if(!s.accepted)return out(o.text+'\n記録係なら、もっと詳しいことを知っているかもしれない。');
  const first=!s.seen.has(o.memory697);s.seen.add(o.memory697);
  return out(o.text+(first?'\n【旅の記録 '+s.seen.size+'/2】':''),{required679:first});
 }
 if(o.memory697==='secret'){
  if(!s.revealed)return {ok:false};
  const first=!s.complete;s.complete=true;
  return out(o.text+'\n'+REGIONAL_LORE701[region]+(first?'\n【隠し発見・依頼完了】'+d.quest+'\n冒険手帳に街の記憶を記録した。':''),{required679:first,...(!s.rewardClaimed698?{memoryReward698:region}:{})});
 }
 return out(o.text);
}
// A one-time receipt, derived from a real contact on the current GM world.
export function claimRegionalMemoryReward698(state,run,boot,region){
 const d=Object.hasOwn(REGIONAL_CITY_POLISH697,region)?REGIONAL_CITY_POLISH697[region]:null,w=run?.world,s=d&&stateFor(run,region);
 if(!d||!s?.accepted||!s.revealed||!s.complete||s.rewardClaimed698||!w||w.indoors||w.regionPolish697!==region)return {ok:false};
 if(!normalChapterThreeDraft706(state,run,boot)&&(boot?.preview634!==true||boot?.city649!==true||!chapterThreeUnlocked632(boot.state)||!chapterThreeUnlocked632(state)||state===boot.state||!state?.player||state.player===boot.state.player||!state.inventory||state.inventory===boot.state.inventory))return {ok:false};
 const o=w.objects.find(v=>v.id===idFor(region,'secret')&&v.region697===region&&v.memory697==='secret');
 if(!o||!same(o,run.position)||w.tiles[o.y]?.[o.x]!==0)return {ok:false};
 const reward=REGIONAL_MEMORY_REWARD698,before=[state.player.gold,state.player.crystals,state.inventory.abyssKeys??0],delta=[reward.gold,reward.crystals,reward.abyssKeys];
 if(!before.every((n,i)=>Number.isSafeInteger(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER-delta[i]))return {ok:false};
 state.player.gold=before[0]+delta[0];state.player.crystals=before[1]+delta[1];state.inventory.abyssKeys=before[2]+delta[2];s.rewardClaimed698=true;
 return {ok:true,...reward};
}
export function regionalMemoryDestinations697(run){
 const region=run?.world?.regionPolish697,d=REGIONAL_CITY_POLISH697[region],s=d&&stateFor(run,region);
 if(!d||!s?.accepted||s.revealed||s.complete)return [];
 const q=idFor(region,'quest'),dest=(key,title,room=null)=>({id:q,kind:'side',title,target:idFor(region,key),room});
 const out=[];if(!s.seen.has('clue-a'))out.push(dest('clue-a',d.clues[0]+'を調べる'));if(!s.seen.has('clue-b'))out.push(dest('clue-b',d.clues[1]+'を調べる',region+'-'+d.room));
 return out.length?out:[dest('keeper',d.quest+'・報告')];
}
export function regionalMemoryJournal697(run){
 const active=[],complete=[],discoveries=[];
 for(const [region,s] of visits.get(run)??[]){const d=REGIONAL_CITY_POLISH697[region],id=idFor(region,'quest');if(!s.accepted)continue;
  if(s.complete){complete.push({id,title:d.quest,next:'完了・'+d.secret+(s.rewardClaimed698?' ／ 報酬受領済み':' ／ 報酬未受領：現地の記録を再調査'),art:'ledger'});discoveries.push({id:idFor(region,'secret'),title:d.secret,place:d.name,art:'ledger'});}
  else active.push({id,title:d.quest,next:s.revealed?'隠し発見：'+d.hint:s.seen.size===2?'記録係へ報告':'記録 '+s.seen.size+'/2・'+d.clues.filter((_,i)=>!s.seen.has(i?'clue-b':'clue-a')).join('、'),art:'ledger'});
 }return {active,complete,discoveries};
}
export function regionalFacadeSpec697(b){
 for(const [region,key] of [['filnea','forestFacade685'],['riveria','harborFacade687'],['granbel','mineFacade688'],['mercadia','tradeFacade689'],['valdia','historyFacade690']]){
  const id=b?.[key];if(b?.door&&REGIONAL_CITY_POLISH697[region].facades.includes(id))return {region,id,path:'assets/chapter-three/polish697/'+region+'-'+id+'.webp',fallbackPath:'assets/chapter-three/polish697/'+region+'-'+id+'.svg'};
 }return null;
}
// Dedicated native-scale furnishings and static resident atlas; no new geometry.
const FURNITURE_KIND699=Object.freeze({
 'filnea-workshop':'forge','filnea-shrine':'altar','filnea-lodge':'bed',
 'riveria-shipyard':'forge','riveria-lighthouse':'altar','riveria-inn':'bed',
 'granbel-forge':'forge','granbel-control':'altar','granbel-inn':'bed',
 'mercadia-guild':'shelf','mercadia-archive':'table','mercadia-inn':'bed',
 'valdia-sanctuary':'weaponrack','valdia-memorial':'altar','valdia-inn':'bed'
});
export function regionalFurnitureSpec699(b){
 const id=b?.room658;if(!id||b.door||!Object.hasOwn(FURNITURE_KIND699,id)||FURNITURE_KIND699[id]!==b.kind||!(b.w>=4))return null;
 // The small side table in the archive keeps its ordinary artwork.
 if(id==='mercadia-archive'&&b.w<5)return null;
 return {path:'assets/chapter-three/polish699/'+id+'-furniture.webp',width:128,height:112};
}
export function regionalFurnitureRect699(b,p,s){
 if(!regionalFurnitureSpec699(b)||!(s>0)||!(b.h>0)||!Number.isFinite(p?.x)||!Number.isFinite(p?.y))return null;
 const scale=Math.min(b.w*s*.98/128,(b.h+.82)*s/112),w=128*scale,h=112*scale;
 return {x:p.x+b.w*s*.5-w*.5,y:p.y+(b.h-.02)*s-106*scale,w,h};
}
const REGIONAL_NPC_ROWS699=Object.freeze(['filnea','riveria','granbel','mercadia','valdia']);
export function regionalNPCSpec699(o){
 if(o?.type!=='npc'||!Object.hasOwn(REGIONAL_CITY_POLISH697,o.region697)||o.id!==idFor(o.region697,o.memory697))return null;
 const region=o.region697,d=REGIONAL_CITY_POLISH697[region],row=REGIONAL_NPC_ROWS699.indexOf(region),col=['keeper','folk-a','folk-b',...d.facades.map(id=>'room-'+id)].indexOf(o.memory697);
 if(row<0||col<0)return null;
 return {path:'assets/chapter-three/polish699/regional-residents.webp',width:288,height:320,rect:[48*col,64*row,48,64]};
}
const paint=(c,x,y,w,h,color)=>{if(w<=0||h<=0)return;c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
export function drawRegionalGround697(c,w,t,wx,wy,x,y,s){
 const region=w.regionPolish697,d=REGIONAL_CITY_POLISH697[region];if(!d)return;
 const u=s/16,box=(a,b,cw,ch,color)=>paint(c,x+a*u,y+b*u,cw*u,ch*u,color),n=((wx*73+wy*131)>>>0)%31;
 if(w.indoors){
  if(t==='wood'){
   box(0,0,16,16,d.dark+'38');
   // Rugs are baked into the ground cache, never create collision tiles.
   const room=w.interiorId?.slice(region.length+1),middle=room===d.room?wx>=7&&wx<=11:wx>=8&&wx<=10;
   if(middle&&wy>=10&&wy<=13&&w.tiles[wy]?.[wx]===0){
    box(0,0,16,16,d.dark);box(1,1,14,14,d.floor);box(2,2,12,12,d.dark);box(7,4,2,8,d.color);box(4,7,8,2,d.color);box(6,6,4,4,'#ead5a4');
   }else if(n%4===0){box(3,5,4,1,d.color+'55');box(10,11,3,1,d.dark+'77');}
  }else if(t==='wall'){box(0,0,16,16,d.dark+'44');box(1,13,14,2,d.color+'88');}
  return;
 }
 if(t==='grass'||t==='garden'){
  box(0,0,16,16,d.dark+'27');
  if(region==='filnea'||n%3===0){const a=2+n%10,b=2+(n*3)%10;box(a,b,2,1,d.color);box(a+1,b-1,1,3,d.color);if(n%5===0)box(a,b-1,1,1,'#f5dfa0');}
  if(region==='mercadia')box(2,12,4,1,'#c4a56899');
 }else if(t==='water'&&region==='riveria'){
  if(n%3===0){box(1,4,7,1,'#79c1caaa');box(9,11,5,1,'#9ee3df77');}if(n%7===0){box(4,7,2,1,'#b6ebe099');box(6,8,3,1,'#4e94aa');}
 }else if(t==='wood'&&region==='riveria'){box(0,0,16,16,'#21465b20');box(2,2,1,1,'#e1c99e');box(13,13,1,1,'#e1c99e');if(wx%3===0)box(0,0,2,16,'#65452b66');}
 else if(t==='rail'||t==='mine_floor'||t==='rock'||t==='mine_gate'){
  if(t==='mine_floor'&&n%4===0){box(2,5,3,2,'#55463b');box(3,5,2,1,'#c98a45');box(9,11,2,1,'#7eacaa');}
 }else if(['road','stone','plaza','market'].includes(t)){
  box(0,0,16,16,d.dark+'22');
  if(t==='plaza'&&(wx+wy)%2===0){box(1,1,14,1,d.color+'99');box(1,14,14,1,d.dark+'77');box(7,7,2,2,d.color+'99');}
  if(region==='valdia'&&n%4===0){box(2,4,5,1,'#554c6088');box(6,4,1,4,'#554c6088');box(7,7,4,1,'#554c6088');box(3,5,3,1,'#ddd2aa66');}
  if(region==='granbel'&&n%4===0){box(3,3,2,2,'#70492c');box(4,3,1,1,'#e9aa62');}
  if(region==='mercadia'&&t==='plaza'&&wx%4===0){box(0,2,16,1,'#88538988');box(0,12,16,1,'#be8d5299');}
  if(region==='filnea'&&n%4===0)box(3,3,2,1,'#7aab5c99');
 }
}

export function exportRegionalMemory706(run){
 return Object.fromEntries([...(visits.get(run)??[])].map(([id,s])=>[id,{...s,seen:[...s.seen]}]));
}
export function restoreRegionalMemory706(run,data,worlds){
 const map=new Map();
 for(const [id,v] of Object.entries(object706(data,Object.keys(REGIONAL_CITY_POLISH697)))){
  const d=REGIONAL_CITY_POLISH697[id],w=worlds[id];require706(w);
  object706(v,['accepted','seen','revealed','complete','rewardClaimed698']);
  const s={accepted:bool706(v.accepted),seen:new Set(ids706(v.seen,['clue-a','clue-b'])),revealed:bool706(v.revealed),complete:bool706(v.complete),rewardClaimed698:bool706(v.rewardClaimed698)};
  require706((!s.seen.size||s.accepted)&&(!s.revealed||s.accepted&&s.seen.size===2)&&(!s.complete||s.revealed)&&(!s.rewardClaimed698||s.complete));
  if(s.revealed){
   const site=w.regionMemorySite697;require706(site&&w.tiles[site.y]?.[site.x]===0&&!w.objects.some(o=>same(o,site)));
   w.objects.push({id:idFor(id,'secret'),...site,region697:id,memory697:'secret',type:'inspect',kind:'record',label:d.secret,text:d.story[3]});
  }map.set(id,s);
 }visits.set(run,map);
}
