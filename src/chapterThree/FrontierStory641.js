import {frontierPreviewAllowed638} from './FrontierAllies638.js';

// Session-scoped ledger: never touches the source save or ordinary story archive.
const progressByRun=new WeakMap();
const freeze=value=>{if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
const line=(speakerId,text)=>({speakerId,text,tone:'normal'});
const backdrop=id=>'assets/ui/chapter-three/story-'+id+'-641.svg?v=3.1.320-build641';
export const FRONTIER_STORY641=freeze([
 {id:'dawn',title:'朝の届いた場所',location:'国境の入口',backgroundAsset:backdrop('dawn'),dialogue:[
  line('lionel','原初の聖胎で受け取った言葉を覚えていますか。「こちらにも、朝が届いた」。記録鏡の反応は、この国境へ続いています。'),
  line('myth_hide','この先に残る道は、十神の回廊とは構造が違います。誰かが、外側から石を積んだようです。'),
  line('myth_rion','橋を直すだけやと思ってたのに、道の向こうにも生活があるんか。物資を持ってきて正解やな。'),
  line('myth_enami','僕らの世界が開いたからって、向こうも同じ事情とは限らないよ。まずは誰があの言葉を送ったのか、確かめよう。'),
  line('myth_yori','おっと〜！？ 見張り台が二つあるで。遠くからでもこっちを見張ってるみたいやな。'),
  line('lionel','石畳をたどり、二つの見張り台を確認しましょう。ここから先は、予言にも記されていない道です。')
 ]},
 {id:'watch',title:'二つの見張り台',location:'境界の荒野・監視記録',backgroundAsset:backdrop('watch'),dialogue:[
  line('myth_hide','西の見張り台には外へ出る者の記録。東には内へ戻る者の記録。日付が同じなのに、人数が一致していません。'),
  line('myth_yori','帰ってきてへん人がおるんか。……いや、出た人数より戻った人数の方が多いんやな。'),
  line('lionel','門の向こうから渡ってきた命を、誰かが数えている。その記録の最後には、同じ言葉が刻まれています。'),
  line('myth_rion','「朝が届いた」……これ、救援を求める合図なんちゃうか？ 先に要塞まで行ってくるわ！'),
  line('myth_hide','待ってください。守備隊は互いの技を補い合って動いています。先に役割を見極めましょう。'),
  line('myth_enami','戦う必要があるなら全員で。だけど、勝つことと相手の事情を知ることは別だ。門の向こうへ行く理由も、ちゃんと考えよう。')
 ]},
 {id:'gate',title:'門の向こうの声',location:'要塞前広場・守備隊撃破後',backgroundAsset:backdrop('gate'),dialogue:[
  line('myth_yori','守備隊、倒したで。せやけど、門は開かへんな。鍵穴もないし、ディフィカルト……。'),
  line('myth_hide','門の中央に三つの紋様があります。石、毒晶、灯。守備隊の力が、門を閉じるための仕組みと繋がっていたようです。'),
  line('lionel','石板に新しい記録が浮かびました。「境界を渡る者よ。こちらの朝は、まだ一日目だ」。'),
  line('myth_rion','一日目？ こっちの数日間と時間の流れが違うんか。それとも、あっちでは朝そのものが珍しかったんか。'),
  line('myth_enami','答えはまだ決められないね。門を守る理由と、向こうから届いた声。どちらも無視したくない。'),
  line('lionel','門の奥には、守備隊とは異なる反応があります。次の記録が開くまで、ここを調査拠点としましょう。')
 ]}
]);
function allowed(state,run,boot){
 return Boolean(frontierPreviewAllowed638(boot,state)&&state!==boot.state&&run&&typeof run==='object'&&Array.isArray(run.visited)&&Array.isArray(run.defeated));
}
const locationReady=(run,i)=>i===0?run.visited.includes(0):i===1?run.visited.includes(3)&&run.visited.includes(4):run.completed===true&&run.chest===true&&[0,1,2,3,4,5].every(id=>run.visited.includes(id))&&run.defeated.includes('preview-guard634');
export function frontierStoryEntries641(state,run,{boot}={}){
 if(!allowed(state,run,boot))return [];
 const progress=progressByRun.get(run)??{};
 return FRONTIER_STORY641.map((scene,i)=>{
  const lineCount=scene.dialogue.length,index=progress[scene.id]??0;
  const available=locationReady(run,i)&&FRONTIER_STORY641.slice(0,i).every(s=>(progress[s.id]??0)>=s.dialogue.length);
  return {id:scene.id,title:scene.title,available,complete:index>=lineCount,index:Math.min(lineCount-1,index),lineCount};
 });
}
export function frontierStoryComplete641(state,run,options={}){
 const entries=frontierStoryEntries641(state,run,options);
 return entries.length===FRONTIER_STORY641.length&&entries.every(e=>e.available&&e.complete);
}
export function frontierStoryScene641(id,characters){
 const source=FRONTIER_STORY641.find(s=>s.id===id);if(!source||!characters)return null;
 const ids=[...new Set(source.dialogue.map(l=>l.speakerId))];
 if(ids.some(id=>!characters[id]))return null;
 return {id:'frontier641-'+id,kind:'frontier641',variant:'frontier641',storyTrack:'demon',routeHidden:true,title:source.title,eyebrow:'第三章・境界の荒野',location:source.location,backgroundAsset:source.backgroundAsset,characters:ids.map(id=>({...characters[id],name:id==='lionel'?'リオネル':characters[id].name})),dialogue:source.dialogue.map(l=>({...l}))};
}
export function advanceFrontierStory641(state,run,id,index,{boot}={}){
 const entry=frontierStoryEntries641(state,run,{boot}).find(e=>e.id===id);
 if(!entry?.available||entry.complete||index!==entry.index)return {ok:false};
 const progress=progressByRun.get(run)??{};
 progress[entry.id]=entry.index+1;progressByRun.set(run,progress);
 return {ok:true,complete:entry.index+1===entry.lineCount,index:Math.min(entry.lineCount-1,entry.index+1)};
}
