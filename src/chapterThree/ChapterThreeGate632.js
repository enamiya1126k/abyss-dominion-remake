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
export function chapterThreeGateMarkup632(state){
 if(!chapterThreeUnlocked632(state))return '';
 return '<div data-chapter-three-gate="632"><div class="destination379-name" style="--destination-skin:none"><small>CHAPTER III</small><strong>第3章実装作業中！</strong></div><p class="destination379-status">第三章は現在開発中です。</p><p>GM用コードによる模擬プレイは、先行体験環境の準備ができ次第追加します。</p></div>';
}
