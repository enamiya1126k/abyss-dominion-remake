import {chapterTwoState,chapterTwoObjective,chapterTwoArea,chapterTwoRooms,CHAPTER_TWO_AREAS,chapterTwoAreaUnlocked} from './ChapterTwoSystem.js?v=3.1.82-build402';
import {chapterTwoTheme} from './ChapterTwoMap.js?v=3.1.60-build380';
import {ExploreScreen} from '../ui/screens/ExploreScreen.js?v=3.1.82-build402';
import {pixelIcon} from '../ui/components/GameChrome.js';
import {buildSectionMiniMapModel,fitMiniMapTransform,projectMiniMapPoint} from '../core/DungeonMiniMapSystem.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function ChapterTwoScreen(state,profile=null){
 const p=profile?null:chapterTwoState(state),r=profile?profile.run:p?.run;if(!r)return '';
 const area=profile?profile.area(r):chapterTwoArea(r),room=(profile?profile.rooms(r):chapterTwoRooms(r))[r.room],objective=profile?profile.objective(r):chapterTwoObjective(r),theme=profile?profile.theme(r.room):chapterTwoTheme(r.room,r.area);
 return ExploreScreen(state,{chapterTwo:true,className:'chapter-two-explore',floor:100,title:`${profile?.chapterLabel??'第二章'}・${area.name}`,run:r,scenery:theme,currentAttribute:'nature',
 commandInfoHtml:`<button type="button" class="explore-biome-card chapter-two-objective" data-ch2-help><div><small>現在の目的</small><b>${objective.title}</b><small>${room.name}・発見 ${r.visited.length}/${profile?.districtCount??6}区画</small><i><em style="width:${profile?profile.progress(r):r.completed?100:objective.seals*40}%"></em></i></div></button>`,
 stageInfoHtml:'',
 autoToggleHtml:`<button type="button" id="exploreAutoToggle" class="explore-auto-toggle ${r.auto377?'active':''}" aria-pressed="${!!r.auto377}">${pixelIcon('formation')}<span><b>自動</b><small>${r.auto377?'ON':'OFF'}</small></span></button>`,
 stageToolsHtml:`<button type="button" id="miniMapToggle" class="minimap-toggle">${pixelIcon('event')}<b>マップ</b></button>`,
 miniMapHtml:'<canvas id="miniMap" role="button" tabindex="0" aria-label="マップを拡大して目的地を確認"></canvas>'});
}
export function chapterTwoDestinations(state){
 const p=chapterTwoState(state);if(!p)return '';
 return `<div class="chapter-two-destinations"><small>第一章・踏破済み</small><button type="button" data-ch2-old-floors>${pixelIcon('dungeon')}<span><b>1〜100階層</b><small>踏破したダンジョンを探索</small></span><em>›</em></button><button type="button" data-ch2-royal>${pixelIcon('crossed-swords')}<span><b>魔王城王室</b><small>勇者一行との記憶再戦</small></span><em>›</em></button><h3>〜 第二章 〜</h3><small>地域を順に攻略して、世界の結末へ</small>${CHAPTER_TWO_AREAS.map(a=>{const unlocked=chapterTwoAreaUnlocked(state,a.id),cleared=p.areaClears378[a.id]>0,run=p.runs378[a.id];return `<section class="chapter-two-region ${unlocked?'is-unlocked':''}"><button type="button" data-ch2-enter="${a.id}" ${unlocked?'':'disabled'} style="--region-accent:${a.accent}"><span class="chapter-two-region-art" style="background-image:url(assets/ui/chapter-two/${a.skin}-378.png)"></span><span><small>${a.id===0?'序章':`第${a.id}節`}・${a.subtitle}</small><b>${a.name}</b><small>${cleared?'踏破済み':unlocked?run?'探索を再開':'新しい地域へ':`${CHAPTER_TWO_AREAS[a.id-1].name}のボス撃破で解放`} ／ 目安Lv.${a.level.toLocaleString()}</small></span><em>${cleared?'✓':unlocked?'›':'鍵'}</em></button>${run?`<button type="button" data-ch2-new="${a.id}">この地域を再探索</button>`:''}${p.endingComplete378?`<button type="button" data-ch2-challenge="${a.id}">強化再戦・段階${Math.min(5,1+(p.challengeClears378[a.id]??0))} ／ 報酬増加</button>`:''}${cleared?`<button type="button" data-ch2-story="${a.id===0?'epilogue':`area${a.id}-outro`}">物語を読み返す</button>`:''}</section>`}).join('')}<div class="chapter-two-replays"><button type="button" data-ch2-story="intro">序章を読み返す</button>${p.endingComplete378?'<button type="button" data-ch2-story="ending">エンディングを読む</button>':''}</div></div>`;
}
export function chapterTwoHelp(run){
 const a=chapterTwoArea(run),objective=chapterTwoObjective(run);
 return `<div class="chapter-two-help"><h3>${objective.title}</h3><p>${objective.detail}</p><ol><li>6区画を探索して、${a.rooms[3].name}と${a.rooms[4].name}へ。</li><li>それぞれの守護者を倒して落ちた鍵を拾い、${a.gate}を2つ揃える。</li><li>${a.rooms[5].name}で地域のボスを倒す。</li></ol><p>泉の区画には任意挑戦の宝物庫の番人がいます。勝つと宝箱10個を一度だけ開けられます。強敵の報酬で部隊を鍛え、次の地域へ進もう。</p><p>帰還しても討伐・拾った鍵・宝箱の記録は残ります。踏破後の再入場では残党が再出現します。自動をONにすると守護者とボスを順番に目指します。</p>${run?.eliteTier393?`<p>精鋭再探索・段階${run.eliteTier393}。残党の3部屋を討伐すると装備報酬を獲得します。途中帰還した場合は、探索開始の「精鋭再探索」から再開できます。HP・MPは引き継ぎます。</p>`:''}${run?.challenge&&!run?.eliteTier393?'<p>強化再戦中：敵の能力と報酬が増加しています。</p>':''}</div>`;
}
export function chapterTwoMapMarkup(world,run,profile=null){
 const ROOMS=profile?profile.rooms(run):chapterTwoRooms(run),model=buildSectionMiniMapModel(world),transform=fitMiniMapTransform(model,360,320,12),point=p=>projectMiniMapPoint(transform,p),objective=profile?profile.objective(run):chapterTwoObjective(run);
 const edges=model.edges.map(e=>{const a=point(e.from),b=point(e.to),locked=[e.a,e.b].includes('forest-5')&&objective.seals<2;return `<path d="M${a.x},${a.y} L${b.x},${b.y}" stroke="${locked?'#a55869':'#c6ac76'}" stroke-width="2" ${e.discovered?'':'stroke-dasharray="4 4"'}/>`}).join('');
 const sections=model.sections.map(s=>{const center=point(s.center),current=s.id===model.currentSectionId;return `<g><path d="${s.cells.map(c=>{const p=point(c);return `M${p.x},${p.y}h${transform.scale}v${transform.scale}h-${transform.scale}z`}).join(' ')}" fill="${s.mode==='frontier'?'#302a37':current?'#587652':'#524739'}"/><text x="${center.x}" y="${center.y}" text-anchor="middle" fill="#fff0bb" font-size="12">${s.mode==='frontier'?'?':s.index+1}</text></g>`}).join('');
 const colors={key:'#efca70',boss:'#ff7d8f',chest:'#efca70',spring:'#8be3ee'};
 const markers=model.markers.map(m=>{const p=point(m);return `<circle cx="${p.x}" cy="${p.y}" r="3" fill="${colors[m.kind]??'#eee'}"/>`}).join('');
 const player=point(run.position);
 return `<div class="chapter-two-map-dialog"><h3>${objective.title}</h3><svg viewBox="0 0 360 320" role="img" aria-label="${(profile?profile.area(run):chapterTwoArea(run)).name}の接続マップ。緑の丸が現在地">${edges}${sections}${markers}<circle cx="${player.x}" cy="${player.y}" r="4" fill="#7cffaf" stroke="#fff"/></svg><p>緑：現在地 ／ 赤：敵・守護者 ／ 金：宝箱 ／ 水色：泉<br>？：隣接する未探索区画 ／ 点線：未探索への道</p><div class="chapter-two-map-places">${model.sections.map(s=>{const n=s.index,known=s.mode!=='frontier';return `<button type="button" data-ch2-map-room="${n}"><b>${known?`${n+1} ${esc(ROOMS[n].name)}`:'？ 未探索の区画'}</b><small>${known?(run.defeated.includes(ROOMS[n].encounter)?'討伐済み':ROOMS[n].hint):'入口まで進んで確かめよう'}</small></button>`}).join('')}</div><small>区画を選ぶと、そこへ向かう通路を案内します。</small></div>`;
}
