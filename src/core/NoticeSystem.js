import {chapterThreeUnlocked632} from '../chapterThree/ChapterThreeGate632.js';

export const NOTICE_DEFINITIONS=Object.freeze([
 {
  id:'build655-chapter-three-city-gm',kind:'update',icon:'🛠️',label:'アップデート',publishedAt:'2026-12-11',requiresChapterThree:true,
  title:'第三章・開発中',body:'第三章は引き続き開発中です。通常の探索はまだ解禁していません。',details:['第一章・第二章の進行、戦闘、報酬、セーブ仕様は変更ありません。']
 },
 {
  id:"build647-chapter-three-aqueduct-boss",
  kind:"update",icon:"⚔️",label:"アップデート",publishedAt:"2026-12-10",requiresChapterThree:true,
  title:"第三章・黎明時守アクレイア",
  body:"GM模擬探索の黎明の水路で3部隊を撃破し、全観測記録を集めて制御盤を起動すると、黎明時守アクレイアに挑戦できます。",
  details:["本体・水位の復元核・刻時の加速核の3体連携戦","補助核の稼働状況を表示。敗北・撤退・引き分け後も再挑戦可能","GM限定の試作。正式報酬・次地域は未実装。本編セーブには反映しません"]
 },
 {
  id:"build646-chapter-three-aqueduct-combat",
  kind:"update",icon:"⚔️",label:"アップデート",publishedAt:"2026-12-10",requiresChapterThree:true,
  title:"第三章・水路の守備隊",
  body:"GM模擬探索の黎明の水路に3体の新魔物と3つの守備隊を追加しました。各部隊を撃破すると観測端末を調べられます。",
  details:["水鎧蟹リヴァル・記晶魚セフィル・刻輪鳥クロノア","敗北・撤退・引き分け後も再挑戦可能。正式報酬はありません","GM終了時に破棄し、通常の第1・2章およびセーブには反映しません"]
 },
 {
  id:"build643-chapter-three-aqueduct",
  kind:"update",icon:"🌊",label:"アップデート",publishedAt:"2026-12-10",requiresChapterThree:true,
  title:"第三章・黎明の水路",
  body:"GM模擬探索で封門機兵オルヴェンを撃破すると、第2地域・黎明の水路へ進めます。6区画の水路を探索し、三つの観測記録と制御盤を調べましょう。",
  details:["独自の4種の地形素材・端末2種","前地域へ戻ってもGM内の探索位置・観測記録・編成を維持","新地域の戦闘・正式報酬は未実装。終了時に破棄し、本編には影響しません"]
 },
 {
  id:"build642-chapter-three-frontier-boss",
  kind:"update",icon:"⚔️",label:"アップデート",publishedAt:"2026-12-10",requiresChapterThree:true,
  title:"第三章・三紋の封門",
  body:"GM模擬探索の国境の記録を読了すると、要塞前広場で三つの紋様を調査し、新ボス・封門機兵オルヴェンに挑戦できます。",
  details:["三紋装甲3層。1層15%の被ダメージ軽減、攻撃で装甲を破壊","独自のボス素材・固有技3種。専用戦闘の勝敗・封門進捗はGM終了時に破棄","仮の能力・ギミック。通常の第3章は未公開、第1・2章のデータ・戦闘画面は変更しません"]
 },
 {
  id:"build641-chapter-three-frontier-story",
  kind:"update",icon:"📜",label:"アップデート",publishedAt:"2026-12-10",requiresChapterThree:true,
  title:"第三章・国境の記録",
  body:"GM模擬探索のヘルプに、第2章エンディングから続く国境の物語3場面を追加しました。",
  details:["入口・東西の見張り台・守備隊撃破後の順に解禁します","会話の途中再開と読了後の回想に対応。専用背景3種を追加しました","GM終了時に破棄。第1・2章の物語・保存・通常戦闘は変更しません。門の奥は開発中です"]
 },
 {
  id:"build640-chapter-three-frontier-equipment",
  kind:"update",icon:"🛡️",label:"アップデート",publishedAt:"2026-12-10",requiresChapterThree:true,
  title:"第三章・GM専用貸出装備3種",
  body:"GM模擬探索の宝箱から盾・指輪・杖の3種を試験貸出します。既存の装備管理画面から旧魔物にも新魔物にも装備できます。",
  details:["防御、毒の付与・継続ダメージ、回復・MP効率をそれぞれ支援します","装備欄に3枠必要。不足時は整理して探索ヘルプから受け取れます","専用素材・能力は試作。正式な入手方法・能力調整は未確定でGM終了時に破棄します"]
 },
 {
  id:"build639-chapter-three-frontier-training",
  kind:"update",icon:"⚔️",label:"アップデート",publishedAt:"2026-12-10",requiresChapterThree:true,
  title:"第三章・GM訓練EXPと再戦",
  body:"GM模擬戦で勝利すると、生存した通常成長の参加魔物へ仮の訓練EXPを付与します。要塞前広場のヘルプから守備隊に再戦できます。",
  details:["次Lv必要EXPの25%を仮付与。正式な報酬ではありません","ヴェイラの毒追撃が成立するとダメージ表示に毒追撃と出ます","GM終了時にすべて破棄。本編の戦闘UI・セーブ・サーバーは維持します"]
 },
 {
  id:"build638-chapter-three-frontier-allies",
  kind:"update",icon:"⚔️",label:"アップデート",publishedAt:"2026-12-10",requiresChapterThree:true,
  title:"第三章・GM貸出魔物3体と混成編成",
  body:"GM模擬探索の控えにガルド・ヴェイラ・ルメアを貸し出します。既存の編成・スキル画面で入れ替えて戦闘を検証できます。",
  details:["旧魔物が付与した毒もヴェイラの追撃条件になります","貸出個体は開始部隊の平均レベルを基準に生成する仮能力です","本編の捕獲・召喚・図鑑・報酬に追加せず、GM終了時に破棄します"]
 },
 {
  id:"build637-chapter-three-frontier-monsters",
  kind:"update",
  icon:"⚔️",
  label:"アップデート",
  publishedAt:"2026-12-10",
  requiresChapterThree:true,
  title:"第三章・国境守備隊の試作",
  body:"GM模擬探索の要塞前広場で、専用グラフィックと固有技を持つ3体の敵に挑戦できます。",
  details:["鉄砦獣ガルドの防御強化、灯晶蛾ルメアの毒と回復、裂風狼ヴェイラの毒への追撃を検証します","敵専用の仮調整で、捕獲・召喚・図鑑・正式な報酬には未追加です","第一章・第二章の進行、戦闘、保存データ、GM認証サーバーは変更していません"]
 },
 {
  id:"build636-chapter-three-frontier-scenery",
  kind:"update",
  icon:"🛠️",
  label:"アップデート",
  publishedAt:"2026-12-10",
  requiresChapterThree:true,
  title:"第三章・境界の荒野に建物と装飾を追加",
  body:"GM模擬探索に専用の見張り台、要塞門、廃壁、旗、物資箱、道標を追加しました。探索経路や報酬は変更していません。",
  details:["建物・装飾は第三章のGM模擬探索専用です。通常の第三章は未公開です","第一章・第二章の操作、戦闘、素材、セーブデータに変更はありません","Build633対応サーバーと同じGM用コードを利用します"]
 },
 {
  id:"build635-chapter-three-frontier-art",
  kind:"update",
  icon:"🛠️",
  label:"アップデート",
  publishedAt:"2026-12-10",
  requiresChapterThree:true,
  title:"第三章・境界の荒野の地形素材を追加",
  body:"GM模擬探索の荒野、石畳、泉、要塞に専用のドット絵地形を追加しました。操作、探索条件、報酬の仕様は変更していません。",
  details:["運営用GM認証後の模擬探索だけで表示する試作素材です。通常の第三章は未公開です","第一章・第二章の素材、操作、バランス、保存データに変更はありません","Build633対応サーバーと同じGM用コードで利用できます"]
 },
 {
  id:"build634-chapter-three-preview-field",
  kind:"update",
  icon:"🛠️",
  label:"アップデート",
  publishedAt:"2026-12-10",
  requiresChapterThree:true,
  title:"第三章・GM探索の試験区画",
  body:"運営用GM認証で、第三章の仮素材による6区画の模擬探索を開始できます。第一章・第二章と同じ探索操作を使います。",
  details:["第三章は引き続き開発中で、通常プレイヤーの探索はまだ解禁していません","模擬探索の移動・編成・泉・宝箱・戦闘を検証します。報酬、進行、HP・MP、装備は本編に反映されません","Build633対応サーバーと同じGM用コードを使用します"]
 },
 {
  id:"build633-chapter-three-gm-preview",
  kind:"update",
  icon:"🛠️",
  label:"アップデート",
  publishedAt:"2026-12-10",
  requiresChapterThree:true,
  title:"第三章・GM模擬戦の入口を追加",
  body:"第二章を最後まで攻略した方の第三章タブに、運営専用のGMコード入力欄を追加しました。第三章は引き続き開発中です。",
  details:["GM模擬戦は対応サーバーの稼働と運営用コードが必要です。一般プレイヤーは第三章をまだ探索できません","隔離検証用の戦闘のみで、経験値・報酬・アイテム・HP・MPは本編に反映しません","第一章・第二章の進行やバランス、既存のセーブ仕様は変更していません"]
 },
 {
  id:"build632-chapter-three-gate",
  kind:"update",
  icon:"🛠️",
  label:"アップデート",
  publishedAt:"2026-12-10",
  requiresChapterThree:true,
  title:"第三章の入口を追加",
  body:"第二章の最終エンディングを見終えた方に、探索開始画面の第三章タブを追加しました。第三章は現在開発中です。",
  details:["現時点では開発状況の案内のみです。第三章の探索・戦闘・GM先行体験はまだ開始できません","第一章・第二章の進行、戦闘、報酬、召喚、既存セーブの仕様は変更していません"]
 },
 {
  id:"build631-ordinary-enemy-tactics",
  kind:"update",
  icon:"⚔️",
  label:"バランス調整",
  publishedAt:"2026-12-09",
  title:"通常戦の敵装備と行動判断を調整",
  body:"通常の遭遇戦で、敵が役割に合った育成済み装備を使い、属性・防御・戦況を見て技と攻撃対象を選ぶようになりました。装備・技・耐性を組み合わせた対策が、戦闘結果に反映されます。",
  details:["敵の装備レベル・強化値・追加効果・シリーズ効果・種族への熟練補正を戦闘に反映します。敵の装備は階層と敵の種類から決まり、味方の育成に合わせて強くなる仕組みではありません","回復・強化・解除も状況に応じて判断します。技はMPを消費し、再使用までのラウンド制限があります","敵にも属性共鳴と役割の連携を適用します。通常戦の会心率は、素早さではなく会心値・装備・強化効果を基に計算します","攻撃・防御の強化には持続ラウンドがあり、解除による対策ができます","戦闘中の敵の状態詳細で、戦闘用装備・MP・使用する技と再使用までのラウンドを確認できます","次に開始する通常の遭遇戦から適用します。更新前から途中保存されている戦闘は従来のルールで再開します","初回ガイド・勇者戦・ボス戦・第二章・オンライン対戦などは今回の対象外です。報酬・装備ドロップ・捕獲判定の仕様は変更していません"]
 },
 {
  id:"build630-lightning-background",
  kind:"update",
  icon:"🛠️",
  label:"不具合修正",
  publishedAt:"2026-12-09",
  title:"雷属性区画の背景表示を修正",
  body:"雷属性の戦闘背景だけが拡大されたように見える不具合を修正しました。背景の縮尺と表示位置を他の属性と揃え、床や奥行きが分かる表示にしました。",
  details:["雷属性の戦闘背景の表示を修正しています","背景素材・戦闘バランス・セーブデータの仕様に変更はありません"]
 },
 {
  id:"build629-hero-battle-header",
  kind:"update",
  icon:"⚔️",
  label:"アップデート",
  publishedAt:"2026-12-09",
  title:"勇者戦の画面上部を刷新",
  body:"勇者との戦闘画面に、対戦相手のキャラクター画像を使用した専用ヘッダーを追加しました。名前・セリフ・ラウンドと操作ボタンをひとつにまとめ、スマートフォンでも読みやすくしました。",
  details:["えなみ・より・りおん・ひで、それぞれの姿と名前を表示します","セリフと「与えた傷は永久保存」の案内を分けて表示します","自動戦闘・戦闘速度・撤退の操作は、画面上部にまとめています","戦闘の強さ・報酬・与えた傷の保存仕様に変更はありません"]
 },
 {
  id:"build628-endgame-attempt-display",
  kind:"update",
  icon:"⚔️",
  label:"アップデート",
  publishedAt:"2026-12-09",
  title:"プレイヤー名の案内・挑戦回数表示を改善",
  body:"初期名「冒険者」の方へ、ホームで名前設定を案内します。「あとで決める」を選ぶと、その起動中は再表示されません。設定からいつでも変更できます。",
  details:["初期名から名前を変更済みの方には、名前設定の案内は表示されません","深淵・十神の挑戦回数は全キャラクター・全段階で共通の1日3回です","残り回数が0回になると「本日の挑戦は終了」と表示します。毎日0時〈日本時間〉に回復します","「人物・権能・装備」の閲覧では挑戦回数を消費しません。上限到達後も確認できます","挑戦回数の上限・戦闘バランス・報酬は変更していません","古い更新記事を非表示にしました。毎日配布・未受取報酬・現在のサーバー案内は引き続き確認できます"]
 },
 {
  id:"v210-battle-presentation",
  archived:true,
  kind:"update",
  icon:"⚔️",
  label:"アップデート",
  publishedAt:"2026-08-15",
  title:"戦闘演出と拠点表示を刷新",
  body:"魔法陣・蘇生・瀕死表示を、見やすさと手応えを両立する形へ更新しました。",
  details:["魔法陣の表示時間と文字の視認性を改善","蘇生時に光柱・魔法陣・HP回復の専用演出を追加","ホームで瀕死の仲間と休息可能なベッドを強調表示"]
 },
 {
  id:"v210-battle-balance",
  archived:true,
  kind:"maintenance",
  icon:"🛠️",
  label:"バランス調整",
  publishedAt:"2026-08-15",
  title:"ミミックと魔法陣抽選を調整",
  body:"絶望感を残しながら、戦闘の理不尽さと分かりにくさを軽減しました。",
  details:["ミミックは各味方の最初の攻撃で1ダメージ","ミミックの攻撃対象を最大2体へ制限","三桁環の999は味方側のみ対象敵を即死"]
 },
 {
  id:"v250-magic-circles",
  archived:true,
  kind:"update",
  icon:"✨",
  label:"新機能",
  publishedAt:"2026-08-13",
  title:"魔法陣システム実装！",
  body:"GOLDで魔法陣を解放・強化し、仲間ごとに戦闘法則を変更できます。装備管理から設定できます。",
  details:["仲間1体につき魔法陣1種類を装着可能","同じ魔法陣を複数の仲間へ同時装着することはできません","装備管理の魔法陣設定から変更・強化できます"]
 },
 {
  id:"v250-slot-pickup",
  archived:true,
  kind:"event",
  icon:"🔮",
  label:"召喚",
  publishedAt:"2026-08-13",
  title:"運命の三桁環ピックアップ開催",
  body:"新たな魔法陣とNo.211〜230の仲間が登場。召喚結果の装備表示も改善しました。",
  details:["運命の三桁環をピックアップ","No.211〜230の仲間を召喚対象へ追加","召喚終了後は召喚トップへ戻るよう導線を改善"]
 },
 {
  id:"v250-new-monsters",
  archived:true,
  kind:"update",
  icon:"🌌",
  label:"新キャラ",
  publishedAt:"2026-08-12",
  title:"深海生物・深淵・十神を追加",
  body:"新キャラを魔物一覧・召喚・深層コンテンツへ実装しました。深淵と十神は欠片から契約できます。",
  details:["深海生物20体を通常コンテンツへ追加","深淵7体・十神10体を深層コンテンツへ追加","深淵と十神は討伐で得た欠片から契約可能"]
 },
 {
  id:"v250-battle-renewal",
  archived:true,
  kind:"update",
  icon:"⚔️",
  label:"アップデート",
  publishedAt:"2026-08-12",
  title:"戦闘演出・活躍表・深層難易度を更新",
  body:"戦闘後の活躍表、敵専用の裏装備と熟練度、バフ表示、数値演出を改善しました。",
  details:["与ダメージ・被ダメージ・回復・蘇生・撃破数を記録","敵専用装備と深層向け能力補正を追加","HP・MPの増減をアニメーション表示"]
 },
 {
  id:"alpha-110-112",
  archived:true,
  kind:"update",
  icon:"✨",
  label:"アップデート",
  publishedAt:"2026-08-10",
  title:"alpha110〜112 品質改善",
  body:"ショップ導線、召喚の提供割合、深淵ツリー価格、共通メニューを改善しました。"
 },
 {
  id:"summon-rates",
  archived:true,
  kind:"update",
  icon:"🔮",
  label:"アップデート",
  publishedAt:"2026-08-10",
  title:"通常召喚の提供割合を明記",
  body:"通常枠と10連確定枠の割合、排出対象外の階級を確認できるようになりました。"
 },
 {
  id:"endgame-emergency",
  archived:true,
  kind:"event",
  icon:"🌌",
  label:"イベント",
  publishedAt:"2026-08-09",
  title:"深淵・十神 緊急戦闘",
  body:"解放条件を満たすと探索中に特別な敵が出現します。"
 },
 {
  id:"tutorial-guide",
  kind:"update",
  icon:"📖",
  label:"ガイド",
  publishedAt:"2026-08-08",
  title:"初回だけの実践ガイド",
  body:"その場の操作を1つずつ案内します。設定から停止・再開・やり直しができます。",
  action:"tutorial"
 },
 {
  id:"codex-guide",
  kind:"update",
  icon:"📚",
  label:"データ",
  publishedAt:"2026-08-08",
  title:"モンスター・装備図鑑",
  body:"発見・捕獲・獲得した記録を確認します。",
  action:"codex"
 },
 {
  id:"save-stability",
  archived:true,
  kind:"maintenance",
  icon:"🛠️",
  label:"メンテナンス",
  publishedAt:"2026-08-15",
  title:"セーブ安定性の継続確認",
  body:"旧セーブとの互換性を保ったまま各機能を更新しています。"
 }
]);

export const SERVER_MAINTENANCE_NOTICE=Object.freeze({
 id:"server-maintenance-live",
 kind:"maintenance",
 icon:"🛠️",
 label:"サーバー状態",
 publishedAt:"現在",
 title:"現在サーバーメンテナンス中です",
 body:"オンライン機能を一時停止しています。通常の探索・育成・セーブはそのまま利用できます。",
 details:["接続の復旧を自動で確認しています","サーバー復旧後、このお知らせは自動で取り下げられます"]
});

export const DAILY_NOTICE_GIFT=Object.freeze({captureCrystals:5,crystals:150});
export function tokyoNoticeDayKey(value=Date.now()){
 const date=value instanceof Date?value:new Date(value),parts=new Intl.DateTimeFormat("en",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date),part=type=>parts.find(entry=>entry.type===type)?.value;
 return`${part("year")}-${part("month")}-${part("day")}`;
}

export function normalizeNoticeState(state){
 const source=state?.notices&&typeof state.notices==="object"&&!Array.isArray(state.notices)?state.notices:{};
 const readIds=Array.isArray(source.readIds)
  ?source.readIds.filter(id=>typeof id==="string"&&id).slice(-200)
  :[];
 const today=tokyoNoticeDayKey(),stored=source.dailyGift&&typeof source.dailyGift==="object"&&!Array.isArray(source.dailyGift)?source.dailyGift:{};
 // A newly opened day replaces an unclaimed prior day. Nothing is queued or
 // backfilled, which makes this a true same-day login gift.
 const dailyGift={dayKey:today,claimedDayKey:typeof stored.claimedDayKey==="string"?stored.claimedDayKey:null,claimedAt:typeof stored.claimedAt==="string"?stored.claimedAt:null};
 const rewardInbox=retainNoticeRewardInbox(source.rewardInbox);
 const liveSource=source.serverMaintenance&&typeof source.serverMaintenance==="object"&&!Array.isArray(source.serverMaintenance)?source.serverMaintenance:{};
 const serverMaintenance={active:Boolean(liveSource.active),changedAt:typeof liveSource.changedAt==="string"?liveSource.changedAt:null,checkedAt:typeof liveSource.checkedAt==="string"?liveSource.checkedAt:null};
 state.notices={...source,readIds:[...new Set(readIds)],dailyGift,rewardInbox,serverMaintenance};
 return state.notices;
}

function noticeDefinitionsForState(notices,state){
 // Archive articles in the catalog, not in player saves. Display and unread
 // counts must use the same visible set, while existing read IDs stay intact.
 const visible=NOTICE_DEFINITIONS.filter(notice=>notice.archived!==true&&(notice.requiresChapterThree!==true||chapterThreeUnlocked632(state)));
 return notices.serverMaintenance.active?[SERVER_MAINTENANCE_NOTICE,...visible]:visible;
}
export function activeNoticeDefinitions(state){return noticeDefinitionsForState(normalizeNoticeState(state),state)}

export function setServerMaintenanceState(state,offline,{now=Date.now()}={}){
 const notices=normalizeNoticeState(state),active=Boolean(offline),previous=Boolean(notices.serverMaintenance.active),timestamp=new Date(now).toISOString();
 notices.serverMaintenance={active,changedAt:previous===active?notices.serverMaintenance.changedAt:timestamp,checkedAt:timestamp};
 if(active&&!previous)notices.readIds=notices.readIds.filter(id=>id!==SERVER_MAINTENANCE_NOTICE.id);
 return{changed:previous!==active,active,notice:SERVER_MAINTENANCE_NOTICE};
}

function validDate(value){const time=new Date(value).getTime();return Number.isFinite(time)?new Date(time).toISOString():new Date(0).toISOString()}
function rewardNumber(value,max=Number.MAX_SAFE_INTEGER){return Math.max(0,Math.min(max,Math.floor(Number(value)||0)))}
function normalizeInboxReward(reward={}){
 const source=reward&&typeof reward==="object"&&!Array.isArray(reward)?reward:{};
 return{gold:rewardNumber(source.gold),crystals:rewardNumber(source.crystals,100000),captureCrystals:rewardNumber(source.captureCrystals,100000),abyssKeys:rewardNumber(source.abyssKeys,10000),experienceItemsUltra:rewardNumber(source.experienceItemsUltra,10000),fullHeals:rewardNumber(source.fullHeals,10000),partyFullHeals:rewardNumber(source.partyFullHeals,10000),mythicEquipment:rewardNumber(source.mythicEquipment,10),equipmentPlus:rewardNumber(source.equipmentPlus,999)};
}

export function retainNoticeRewardInbox(value,{claimedLimit=160}={}){
 const pending=[],claimed=[],seen=new Set();
 for(const entry of Array.isArray(value)?value:[]){
  if(!entry||typeof entry!=="object"||Array.isArray(entry))continue;
  const id=String(entry.id??"").slice(0,160);if(!id||seen.has(id))continue;seen.add(id);
  const normalized={id,source:String(entry.source??"reward").slice(0,32),kind:"gift",icon:String(entry.icon??"🎁").slice(0,8),label:String(entry.label??"達成報酬").slice(0,24),title:String(entry.title??"報酬が届きました").slice(0,80),body:String(entry.body??"").slice(0,500),reward:normalizeInboxReward(entry.reward),milestone:entry.milestone==null?null:Math.max(0,Math.floor(Number(entry.milestone)||0)),seasonId:entry.seasonId==null?null:String(entry.seasonId).slice(0,80),rank:entry.rank==null?null:Math.max(1,Math.floor(Number(entry.rank)||1)),receivedAt:validDate(entry.receivedAt),claimedAt:entry.claimedAt?validDate(entry.claimedAt):null};
  (normalized.claimedAt?claimed:pending).push(normalized)
 }
 return[...pending,...claimed.slice(0,Math.max(0,Math.floor(Number(claimedLimit)||0)))]
}

export function enqueueNoticeReward(state,entry){
 const notices=normalizeNoticeState(state),id=String(entry?.id??"").slice(0,160);if(!id)return{ok:false,reason:"invalid"};
 const existing=notices.rewardInbox.find(item=>item.id===id);if(existing)return{ok:true,duplicate:true,entry:existing};
 const value={id,source:String(entry.source??"reward").slice(0,32),kind:"gift",icon:String(entry.icon??"🎁").slice(0,8),label:String(entry.label??"達成報酬").slice(0,24),title:String(entry.title??"報酬が届きました").slice(0,80),body:String(entry.body??"").slice(0,500),reward:normalizeInboxReward(entry.reward),milestone:entry.milestone??null,seasonId:entry.seasonId??null,rank:entry.rank??null,receivedAt:validDate(entry.receivedAt??Date.now()),claimedAt:null};
 notices.rewardInbox.unshift(value);notices.rewardInbox=retainNoticeRewardInbox(notices.rewardInbox);return{ok:true,duplicate:false,entry:notices.rewardInbox.find(item=>item.id===id)??value};
}

export function pendingNoticeRewards(state){return normalizeNoticeState(state).rewardInbox.filter(entry=>!entry.claimedAt)}

export function claimNoticeReward(state,id,{grantMythicEquipment=null,now=Date.now()}={}){
 const notices=normalizeNoticeState(state),entry=notices.rewardInbox.find(item=>item.id===String(id??""));if(!entry)return{ok:false,reason:"missing"};if(entry.claimedAt)return{ok:true,duplicate:true,entry};
 const reward=normalizeInboxReward(entry.reward),grantedEquipment=[];
 if(reward.mythicEquipment){if(typeof grantMythicEquipment!=="function")return{ok:false,reason:"equipment-handler"};for(let index=0;index<reward.mythicEquipment;index++){const result=grantMythicEquipment({plus:reward.equipmentPlus,index,entry});if(!result?.ok)return{ok:false,reason:"equipment-full",entry};grantedEquipment.push(result)}}
 state.player??={};state.inventory??={};
 state.player.gold=rewardNumber(state.player.gold)+reward.gold;state.player.crystals=rewardNumber(state.player.crystals)+reward.crystals;
 state.inventory.captureCrystals=rewardNumber(state.inventory.captureCrystals)+reward.captureCrystals;state.inventory.abyssKeys=rewardNumber(state.inventory.abyssKeys)+reward.abyssKeys;
 state.inventory.experienceItemsUltra=rewardNumber(state.inventory.experienceItemsUltra)+reward.experienceItemsUltra;state.inventory.fullHeals=rewardNumber(state.inventory.fullHeals)+reward.fullHeals;state.inventory.partyFullHeals=rewardNumber(state.inventory.partyFullHeals)+reward.partyFullHeals;
 entry.claimedAt=new Date(now).toISOString();return{ok:true,duplicate:false,entry,reward,grantedEquipment};
}

export function dailyNoticeGiftStatus(state,value=Date.now()){
 const notices=normalizeNoticeState(state),dayKey=tokyoNoticeDayKey(value),daily=notices.dailyGift;
 // Tests and future server clocks may provide an explicit timestamp different
 // from the real clock used during normalization.
 if(daily.dayKey!==dayKey)daily.dayKey=dayKey;
 const claimed=daily.claimedDayKey===dayKey;
 return{dayKey,claimed,available:!claimed,reward:DAILY_NOTICE_GIFT};
}

export function claimDailyNoticeGift(state,value=Date.now()){
 const status=dailyNoticeGiftStatus(state,value),daily=state.notices.dailyGift;
 if(!status.available)return{ok:false,reason:"already-claimed",...status};
 state.inventory??={};state.player??={};
 state.inventory.captureCrystals=Math.max(0,Number(state.inventory.captureCrystals)||0)+DAILY_NOTICE_GIFT.captureCrystals;
 state.player.crystals=Math.max(0,Number(state.player.crystals)||0)+DAILY_NOTICE_GIFT.crystals;
 daily.claimedDayKey=status.dayKey;daily.claimedAt=new Date(value).toISOString();
 return{ok:true,...dailyNoticeGiftStatus(state,value)};
}

export function unreadNoticeIds(state){
 const notices=normalizeNoticeState(state);
 const read=new Set(notices.readIds);
 return noticeDefinitionsForState(notices,state).map(notice=>notice.id).filter(id=>!read.has(id));
}

export function noticeAttentionCount(state){return unreadNoticeIds(state).length+(dailyNoticeGiftStatus(state).available?1:0)+pendingNoticeRewards(state).length}

export function markNoticeRead(state,id){
 const notices=normalizeNoticeState(state),noticeId=String(id??"");
 if(!noticeDefinitionsForState(notices,state).some(notice=>notice.id===noticeId))return notices;
 notices.readIds=[...new Set([...notices.readIds,noticeId])].slice(-200);
 notices.lastReadAt=new Date().toISOString();
 return notices;
}

export function markAllNoticesRead(state){
 const notices=normalizeNoticeState(state);
 notices.readIds=[...new Set([...notices.readIds,...noticeDefinitionsForState(notices,state).map(notice=>notice.id)])].slice(-200);
 notices.lastReadAt=new Date().toISOString();
 return notices;
}
