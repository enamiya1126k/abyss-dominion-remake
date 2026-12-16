// Release switch is intentionally static, and never sourced from a URL.
export const CHAPTER_THREE_PUBLIC_ENABLED706=false;
export const CHAPTER_THREE_SAVE_KEY706='chapterThree706';
// Read-only gate: do not initialize or migrate existing saves.
export function chapterThreeUnlocked632(state){
 const area=Number(state?.chapterTwo376?.areaClears378?.[4]);
 return Number.isFinite(area)&&area>0
  && state?.primordial422?.cleared===true
  && state?.primordial422?.endingRead===true;
}
export function chapterThreeTab632(state,active=false){
 return chapterThreeUnlocked632(state)?'<button type="button" data-depart-tab="chapterThree"'+(active?' class="active" aria-current="page"':'')+'>第三章</button>':'';
}
export function chapterThreeColumns632(state){
 return chapterThreeUnlocked632(state)?' style="grid-template-columns:repeat(4,minmax(0,1fr))"':'';
}
export function chapterThreeGateMarkup632(state,{normal=false,resume=false}={}){
 if(!chapterThreeUnlocked632(state))return '';
 const ordinary=normal?'<div data-chapter-three-gate="707"><div class="destination379-name" style="--destination-skin:none"><small>CHAPTER III</small><strong>中央都市アウレシア</strong></div><p class="destination379-status">攻略記録と獲得物を通常セーブに保存します。</p><button type="button" data-ch3-normal707>'+ (resume?'第3章の続きから探索する':'第3章へ出発する')+'</button></div>':'';
 return ordinary+'<div data-chapter-three-gate="632"><div class="destination379-name" style="--destination-skin:none"><small>CHAPTER III</small><strong>第3章実装作業中！</strong></div><p class="destination379-status">第三章は現在開発中です。</p><section class="departure379-options"><form data-ch3-gm-form method="post" autocomplete="off"><label for="chapterThreeGmCode633" style="display:block;margin-bottom:8px">GM用コード（開発テスト）</label><input id="chapterThreeGmCode633" data-ch3-gm-code style="width:100%;box-sizing:border-box" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="128" placeholder="GM用コードを入力" required><button type="submit" data-ch3-city-submit>GM認証・アウレシアを試遊する</button><button type="submit" data-ch3-gm-submit>GM認証・従来の模擬探索</button><p data-ch3-gm-status role="status" aria-live="polite">GM用コードで開発中のアウレシアを現在の部隊・装備のコピーで試遊できます。サーバー起動は不要です。試遊の進行・装備・報酬は本編に保存されません。従来の模擬探索も選択できます。</p></form></section></div>';
}
