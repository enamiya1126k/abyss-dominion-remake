import {homeSkinSettings400} from '../HomeSkin400.js?v=3.1.87-build407';
import{APP_VERSION}from"../../core/config.js?v=3.1.87-build407";
import{SERIAL_CODE_COUNT}from"../../core/SerialCodeSystem.js?v=3.1.82-build402";
import { PlayerNameForm } from "../components/PlayerNameForm.js?v=3.1.43-build363";
import {audioRecoveryPanel561} from '../../core/AudioRecovery561.js?v=3.1.240-build561';
export function SettingsScreen(state,{playerName}={}){
  const redeemedCount=Object.keys(state.serialCodes?.redeemed??{}).length;
  return`
    <section class="screen settings-screen-v3">
      <header class="settings-hero-v3">
        <button id="backHome" aria-label="戻る">←</button>
        <div><small>ABYSS DOMINION</small><h2>設定</h2></div>
        <span class="settings-gear-v3" aria-hidden="true">⚙</span>
      </header>
      <div class="settings-page-v3">
        ${PlayerNameForm(playerName)}
        ${homeSkinSettings400(state)}
        <div class="settings-control-card-v3">
          <div><small>BATTLE</small><b>戦闘AUTO初期値</b></div>
          <button id="toggleAuto" class="metal-toggle-v3 ${state.settings.autoBattle?"on":"off"}" aria-pressed="${state.settings.autoBattle}"><i></i><span>${state.settings.autoBattle?"ON":"OFF"}</span></button>
        </div>
        <div class="settings-control-card-v3">
          <div><small>EXPLORATION</small><b>ミニマップ初期表示</b></div>
          <button id="toggleMinimap" class="metal-toggle-v3 ${state.settings.minimapVisible?"on":"off"}" aria-pressed="${state.settings.minimapVisible}"><i></i><span>${state.settings.minimapVisible?"ON":"OFF"}</span></button>
        </div>
        <div class="settings-control-card-v3">
          <div><small>ABYSS DOMINION ORIGINAL SOUNDTRACK</small><b>BGM・効果音</b><em>場面別BGMと本作専用効果音</em></div>
          <button id="toggleAudio" class="metal-toggle-v3 ${state.settings.audioEnabled!==false?"on":"off"}" aria-pressed="${state.settings.audioEnabled!==false}"><i></i><span>${state.settings.audioEnabled!==false?"ON":"OFF"}</span></button>
        </div>
        <div class="settings-audio-mix-v3">
          <label><span><b>BGM</b><output id="musicVolumeOutput">${Math.round((state.settings.musicVolume??.28)*100)}%</output></span><input id="musicVolume" type="range" min="0" max="100" step="1" value="${Math.round((state.settings.musicVolume??.28)*100)}"></label>
          <label><span><b>SE</b><output id="sfxVolumeOutput">${Math.round((state.settings.sfxVolume??.45)*100)}%</output></span><input id="sfxVolume" type="range" min="0" max="100" step="1" value="${Math.round((state.settings.sfxVolume??.45)*100)}"></label>
        </div>
        ${audioRecoveryPanel561(state)}
        <div class="settings-tutorial-v3"><span aria-hidden="true">📖</span><div><b>実践ガイド</b><small>初回操作ガイドの進み具合・停止・やり直し</small></div><button id="openTutorialBook">ガイド設定</button></div>
        <div class="serial-code-panel settings-gm-console-v3">
          <div class="serial-code-heading"><div><small>GIFT CODE</small><h3>シリアルコード</h3></div><span>${redeemedCount}/${SERIAL_CODE_COUNT} 使用済み</span></div>
          <form id="serialCodeForm" class="serial-code-form">
            <input id="serialCodeInput" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="32" placeholder="AD-GM-XXXX-XXXX-XXXX" aria-label="シリアルコード">
            <button id="redeemSerialCode" type="submit">封印を解き、報酬を受け取る</button>
          </form>
          <small>英字の大小・ハイフンの有無は問いません。各コードは初期化前の同じゲームデータにつき1回限りです。</small>
        </div>
        <details class="serial-code-panel settings-gm-console-v3 gm-master-panel">
          <summary class="gm-summary621">管理者用コード</summary>
          <div class="gm-details621">
            <form id="gameMasterCodeForm" class="serial-code-form">
              <input id="gameMasterCodeInput" type="password" autocomplete="off" maxlength="40" placeholder="管理者用コードを入力" aria-label="管理者用コード">
              <button id="redeemGameMasterCode" type="submit">コードを認証する</button>
            </form>
          </div>
        </details>
        <section class="settings-offline621" data-offline-readiness621><div><b>オフラインデータ</b><small data-offline-readiness-label621>準備状況を確認しています</small></div><button type="button" data-offline-readiness-retry621 disabled>確認中…</button>
          <details class="offline-diagnostics622" data-offline-failure622 hidden><summary>失敗の詳細</summary><dl>
            <div><dt>バージョン</dt><dd data-offline-failure-build622></dd></div>
            <div><dt>発生日時</dt><dd data-offline-failure-at622></dd></div>
            <div><dt>処理</dt><dd data-offline-failure-stage622></dd></div>
            <div><dt>ファイル</dt><dd data-offline-failure-path622></dd></div>
            <div><dt>HTTP状態</dt><dd data-offline-failure-status622></dd></div>
            <div><dt>エラー名</dt><dd data-offline-failure-name622></dd></div>
            <div><dt>詳細</dt><dd data-offline-failure-message622></dd></div>
          </dl></details>
        </section>
        <div class="settings-version-plaque-v3"><small>ABYSS DOMINION</small><h3>REMAKE v${APP_VERSION}</h3></div>
        <div class="settings-version-plaque-v3" id="fullResetDescription">
          <small>RESET</small><h3>最初からやり直す</h3>
          <span>進行・仲間・装備・所持品・シリアルコード使用履歴・今週のレイド記録を初期化します。フレンドID・フレンド／ギルド関係・固定サーバーURLは保持されます。オンラインサーバーへ接続できない場合や、交換品を預けている間は実行できません。</span>
        </div>
        <button id="resetSave" class="settings-reset-v3" aria-describedby="fullResetDescription">ゲームデータを初期化</button>
      </div>
    </section>
  `;
}
