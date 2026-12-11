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
 return '<div data-chapter-three-gate="632"><div class="destination379-name" style="--destination-skin:none"><small>CHAPTER III</small><strong>第3章実装作業中！</strong></div><p class="destination379-status">第三章は現在開発中です。</p><section class="departure379-options"><p><a href="./gm-aurecia-654.html" target="_blank" rel="noopener noreferrer" style="display:block;padding:12px;border:1px solid #a28a60;text-align:center;color:#ead2a0">GMコードでアウレシアを試遊（サーバー不要）</a></p><form data-ch3-gm-form method="post" autocomplete="off"><label for="chapterThreeGmCode633" style="display:block;margin-bottom:8px">GM用コード（開発テスト）</label><input id="chapterThreeGmCode633" data-ch3-gm-code style="width:100%;box-sizing:border-box" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="128" placeholder="GM用コードを入力" required><button type="submit" data-ch3-gm-submit>GM認証・模擬探索を開始</button><p data-ch3-gm-status role="status" aria-live="polite">対応サーバーと運営用コードが必要です。本編に保存されない専用地形・建物の6区画で、移動・宝箱・泉・新規敵3体との戦闘、貸出魔物との混成、GM限定訓練EXP・再戦・専用貸出装備・国境の物語3場面・三紋の封門・新ボス戦・第2地域の水路探索・守備隊3戦・水路の守護者戦を検証できます。</p></form></section></div>';
}
