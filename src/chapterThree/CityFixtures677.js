// Build677: descriptive interactions for the existing scenery footprints.
// No new solid tiles, storage, source-save references, or map objects.
const labels=Object.freeze({tree:'木',flowers:'花壇',bench:'ベンチ',lamp:'街灯',stall:'露店',gravestone:'墓石',basin:'噴水',gatepost:'門柱',altar:'祭壇',pew:'長椅子',shelf:'本棚',table:'机',forge:'鍛冶炉',weaponrack:'武器棚',armorrack:'防具棚',counter:'カウンター',crates:'木箱',jewelcase:'宝飾ケース',oven:'パン窯',bed:'ベッド',barrels:'樽',pen:'飼育柵'});
const descriptions={
 tree:['葉の間から陽光がこぼれている。','幹に昔の枝を切った跡がある。','小鳥が枝の奥で休んでいる。','根元には柔らかな苔が生えている。'],
 flowers:['赤と白の花が仲良く咲いている。','誰かが丁寧に水をやった跡がある。','風に揺れる花から、ほのかな香りがする。'],
 bench:['木目がすり減っている。多くの旅人がここで休んだらしい。','街を行き交う人々を眺めるのにちょうどいい。','座面には木の葉が一枚落ちている。'],
 lamp:['夜に備えて油が補充されている。','真鍮の枠がきれいに磨かれている。'],
 stall:['色鮮やかな布が風に揺れている。','店先には旅人向けの品物が並ぶ。','かごの中から焼き菓子の香りがする。'],
 gravestone:['古い文字が刻まれている。足元には花が手向けられている。','石の一部が苔に覆われている。','人間と魔物の名が並ぶ墓碑だ。'],
 basin:['透き通った水が石の縁を伝って流れている。'],
 gatepost:['何度も修繕された跡がある。街の守りを支える柱だ。']
};
const indoor=Object.freeze({
 church:['磨かれた祭壇に香が焚かれている。','古い木の長椅子。背もたれに手の跡が残る。','旅人にも使えるよう席が空けてある。','小さな祈りの言葉が彫られている。','床には椅子を直した跡が残っている。','子供でも腰掛けやすい高さだ。','長い年月、人々の祈りを見守ってきた椅子だ。'],
 library:['古王都の地誌が年代順に並んでいる。','人間界と魔界の辞書が隣同士に置かれている。','貸出中の本の間に、薄い紙が挟まっている。','航海の記録や古い星図が並ぶ。','羽根ペンと空白の写本が置かれている。'],
 weapon:['炉の中に赤い火が残っている。','刃の形が異なる剣が整然と並ぶ。','研磨用の石と道具が置かれている。','木箱には予備の柄が入っている。'],
 armor:['大柄な魔物向けの鎧が並んでいる。','細かな彫刻を施した盾が並ぶ。','採寸用の革ひもが置かれている。'],
 accessory:['光の角度で色が変わる石が並んでいる。','職人が磨いた銀の指輪が輝いている。','小さな天秤と宝石用の布が置かれている。'],
 exchange:['硬貨を仕分けする皿が置かれている。','空の木箱だ。底まできれいに掃除されている。','両替用の袋がきちんと畳まれている。'],
 west_market:['窯の中から温かな香りが漂う。','焼きたてのパンが種類ごとに並んでいる。','粉が少し残っている。つい先ほど生地をこねたようだ。'],
 east_market:['薬草の束や小さな包みが並んでいる。','遠い港の印が焼き付けられている。','細かい道具が種類別に分けられている。'],
 residence_w:['清潔な毛布が掛けられている。','古い家族の写真と小さな本が並ぶ。','茶器が二つ並んでいる。'],
 residence_e:['日なたで干したような布団の香りがする。','子供の絵本が手の届く高さに並んでいる。','小さな木の食器が置かれている。','手入れされた花が生き生きと咲いている。'],
 inn:['柔らかな寝具が整えられている。','長旅の疲れを癒やせそうな寝台だ。','旅人の部屋割りが記された板がある。','旅人が書いた封筒が置かれている。'],
 tavern:['木の杯がきれいに洗われている。','樽は空のようだ。古い荷札が結ばれている。','旅の地図を広げた跡がある。','料理の香りがまだ残っている。','木の表面に古い傷がいくつもある。'],
 nursery:['飼育用の道具が種類別に入っている。','技能の練習方法を記した本が並ぶ。','小さな魔物が安心して休める柵だ。','餌皿と柔らかな敷物が用意されている。'],
 memorial:['戦いの年代を記した資料が並んでいる。','修復を待つ記録の束が置かれている。','保存状態のよい古い写本が眠っている。','閲覧用の複製と原本が区別されている。'],
 north_avenue:['街の施設を紹介した手引きが並んでいる。','各地から届いた地図が整理されている。','旅の相談を受け付ける机だ。','旅人向けの書き置きが用意されている。'],
 south_avenue:['衛兵の予備の鎧だ。手入れが行き届いている。','使用許可を得た武器だけが置かれている。','交代勤務の記録が残っている。','予備の防寒具が入っている。']
});
export const CITY_FIXTURE_QUESTS677=Object.freeze([
 Object.freeze({id:'return-slip',title:'返し忘れた貸出札',fixture:'library:furniture:2',target:'npc:inside:library',item:'図書館の貸出札',art:'letter',found:'貸出札には返却済みの本の名前が書かれている。司書に渡そう。',done:'この札を探していたんです。おかげで本の記録を整理できます。ありがとう！',gold:5000}),
 Object.freeze({id:'traveler-letter',title:'旅人の届け忘れ',fixture:'inn:furniture:3',target:'npc:inside:north_avenue',item:'封をした手紙',art:'letter',found:'旅人案内所のミレイ宛ての手紙だ。届けてほしいと書かれている。',done:'あの旅人からの便りですね。無事に帰れたようで安心しました！',gold:6000}),
 Object.freeze({id:'harbor-tag',title:'港の荷札',fixture:'tavern:furniture:1',target:'resident659:luca',item:'港印の荷札',art:'letter',found:'荷運びのルカの名前がある。東商店街にいる本人に渡そう。',done:'それは探していた荷札だ！ これで港に返す樽の行き先が分かる。助かったよ！',gold:4000}),
 Object.freeze({id:'archive-copy',title:'失われかけた記録',fixture:'memorial:furniture:2',target:'npc:inside:memorial',item:'古い記録の写し',art:'ledger',found:'棚の閲覧用写本に補修すべき箇所が書かれている。学芸員に知らせよう。',done:'大切な記録です。教えてくれてありがとう。原本を傷めずに修復できそうです。',gold:8000})
]);
const publicGifts=Object.freeze({
 'outdoor:bench:0':Object.freeze({gold:1000,text:'座面の端に「旅人へ」と書かれた小さな袋がある。'}),
 'outdoor:flowers:2':Object.freeze({gold:1500,text:'花壇の縁に、庭師が用意した旅人用のお守り袋がある。'}),
 'outdoor:bench:4':Object.freeze({gold:2000,text:'木の座面の下に、街の歓迎のしるしと書かれた小袋がある。'})
});
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
const key=(x,y)=>x+','+y;
const scope=w=>w.interiorId??'outdoor';
const fixtureKey=(w,b)=>scope(w)+':'+b.id;
const fixtureId=(w,b)=>'fixture677:'+fixtureKey(w,b);
const ledger=run=>run.fixture677??(run.fixture677={inspected:[],quests:{},rewards:{}});
export function cityFixtureLabel677(b){return labels[b?.kind]??'調査';}
export function cityFixtureCells677(w,b){
 if(!w?.buildings?.includes(b)||b.door)return [];
 const occupied=new Set(w.objects.map(o=>key(o.x,o.y))),out=[];
 const push=(x,y)=>{if(w.tiles[y]?.[x]===0&&!occupied.has(key(x,y)))out.push({x,y});};
 for(let x=b.x;x<b.x+b.w;x++){push(x,b.y-1);push(x,b.y+b.h);}
 for(let y=b.y;y<b.y+b.h;y++){push(b.x-1,y);push(b.x+b.w,y);}
 return out;
}
function reachableNeighbor(w,b,position){
 const candidates=cityFixtureCells677(w,b),goals=new Set(candidates.map(p=>key(p.x,p.y)));
 if(!goals.size||w.tiles[position?.y]?.[position?.x]!==0)return null;
 const blocked=new Set(w.objects.filter(o=>['door','exit'].includes(o.type)).map(o=>key(o.x,o.y)));
 const queue=[{x:position.x,y:position.y}],seen=new Set([key(position.x,position.y)]);
 for(let i=0;i<queue.length;i++){
  const p=queue[i];if(goals.has(key(p.x,p.y)))return p;
  for(const [dx,dy] of dirs){const x=p.x+dx,y=p.y+dy,k=key(x,y);if(w.tiles[y]?.[x]===0&&!seen.has(k)&&!blocked.has(k)){seen.add(k);queue.push({x,y});}}
 }
 return null;
}
export function cityFixtureTarget677(run,goal){
 const w=run?.world;if(!w||!Number.isInteger(goal?.x)||!Number.isInteger(goal?.y))return null;
 const b=w.buildings.find(b=>!b.door&&goal.x>=b.x&&goal.x<b.x+b.w&&goal.y>=b.y&&goal.y<b.y+b.h);
 if(!b)return null;
 const p=reachableNeighbor(w,b,run.position);if(!p)return null;
 return {id:fixtureId(w,b),type:'fixture',fixtureId:b.id,label:cityFixtureLabel677(b),x:p.x,y:p.y};
}
function fixtureText(w,b){
 const i=Number(b.id.split(':').at(-1));
 const row=indoor[w.interiorId];if(row?.[i])return row[i];
 const variants=descriptions[b.kind]??['よく手入れされている。'];
 return variants[(Number.isSafeInteger(i)&&i>=0?i:0)%variants.length];
}
function queueReward(run,id,gold){
 const state=ledger(run);if(Object.hasOwn(state.rewards,id))return null;
 state.rewards[id]={gold,claimed:false};return id;
}
export function cityFixtureInteract677(run,target){
 const w=run?.world;if(!w||target?.type!=='fixture')return {ok:false};
 const b=w.buildings.find(b=>!b.door&&fixtureId(w,b)===target.id&&b.id===target.fixtureId);
 if(!b||run.position.x!==target.x||run.position.y!==target.y||!cityFixtureCells677(w,b).some(p=>p.x===target.x&&p.y===target.y))return {ok:false};
 const state=ledger(run),id=fixtureKey(w,b),first=!state.inspected.includes(id);
 if(first)state.inspected.push(id);
 let text=fixtureText(w,b),art677,reward677;
 const q=CITY_FIXTURE_QUESTS677.find(q=>q.fixture===id);
 if(q){
  if(!state.quests[q.id]){state.quests[q.id]='found';text+='\n'+q.found+'\n【発見】'+q.item;art677=q.art;}
  else if(state.quests[q.id]==='found')text+='\n'+q.item+'はすでに預かっている。';
  else text+='\n先ほどの届け物は渡し終えた。';
 }
 const gift=publicGifts[id];
 if(gift&&first){text+='\n'+gift.text;reward677=queueReward(run,'gift:'+id,gift.gold);}
 else if(gift)text+='\n贈り物はすでに受け取っている。';
 return {ok:true,title:cityFixtureLabel677(b),text,...(art677?{art677}:{}),...(reward677?{reward677}:{})};
}
export function cityFixtureNpc677(run,o,text){
 const state=run.fixture677;if(!state)return {text};
 const q=CITY_FIXTURE_QUESTS677.find(q=>q.target===o.id&&state.quests[q.id]==='found');if(!q)return {text};
 state.quests[q.id]='complete';const reward677=queueReward(run,'quest:'+q.id,q.gold);
 return {text:text+'\n'+q.done+'\n【依頼完了】'+q.title,art677:q.art,...(reward677?{reward677}:{})};
}
export function cityFixtureRewardAmount677(run,id){
 const r=run?.fixture677?.rewards;
 if(typeof id!=='string'||!r||!Object.hasOwn(r,id)||r[id]?.claimed!==false)return 0;
 const q=CITY_FIXTURE_QUESTS677.find(q=>'quest:'+q.id===id&&run.fixture677.quests[q.id]==='complete');
 const gift=id.startsWith('gift:')&&Object.hasOwn(publicGifts,id.slice(5))&&run.fixture677.inspected.includes(id.slice(5))?publicGifts[id.slice(5)]:null;
 const gold=q?.gold??gift?.gold??0;return gold===r[id].gold?gold:0;
}
export function cityFixtureJournal677(run){
 const state=run.fixture677,quests=CITY_FIXTURE_QUESTS677.filter(q=>state?.quests[q.id]);
 return '【家具・景観の調査記録】'+(state?.inspected.length??0)+'件'+(quests.length?'\n'+quests.map(q=>q.title+'：'+(state.quests[q.id]==='complete'?'完了':'届け先を訪ねる')).join('\n'):'\nまだ新しい届け物は見つかっていない。');
}
