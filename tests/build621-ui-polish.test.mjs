import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ROOT = new URL('../', import.meta.url);
const read = path => fs.readFileSync(new URL(path, ROOT), 'utf8');
const baselineSettings = "import {homeSkinSettings400} from '../HomeSkin400.js?v=3.1.87-build407';\nimport{APP_VERSION,CONTENT_TEST_MODE,CONTENT_TEST_UNLOCK_FLOOR}from\"../../core/config.js?v=3.1.87-build407\";\nimport{SERIAL_CODE_COUNT}from\"../../core/SerialCodeSystem.js?v=3.1.82-build402\";\nimport { PlayerNameForm } from \"../components/PlayerNameForm.js?v=3.1.43-build363\";\nimport {audioRecoveryPanel561} from '../../core/AudioRecovery561.js?v=3.1.240-build561';\nexport function SettingsScreen(state,{playerName}={}){\n  const redeemedCount=Object.keys(state.serialCodes?.redeemed??{}).length;\n  return`\n    <section class=\"screen settings-screen-v3\">\n      <header class=\"settings-hero-v3\">\n        <button id=\"backHome\" aria-label=\"戻る\">←</button>\n        <div><small>ABYSS DOMINION</small><h2>設定</h2></div>\n        <span class=\"settings-gear-v3\" aria-hidden=\"true\">⚙</span>\n      </header>\n      <div class=\"settings-page-v3\">\n        ${PlayerNameForm(playerName)}\n        ${homeSkinSettings400(state)}\n        <div class=\"settings-control-card-v3\">\n          <div><small>BATTLE</small><b>戦闘AUTO初期値</b></div>\n          <button id=\"toggleAuto\" class=\"metal-toggle-v3 ${state.settings.autoBattle?\"on\":\"off\"}\" aria-pressed=\"${state.settings.autoBattle}\"><i></i><span>${state.settings.autoBattle?\"ON\":\"OFF\"}</span></button>\n        </div>\n        <div class=\"settings-control-card-v3\">\n          <div><small>EXPLORATION</small><b>ミニマップ初期表示</b></div>\n          <button id=\"toggleMinimap\" class=\"metal-toggle-v3 ${state.settings.minimapVisible?\"on\":\"off\"}\" aria-pressed=\"${state.settings.minimapVisible}\"><i></i><span>${state.settings.minimapVisible?\"ON\":\"OFF\"}</span></button>\n        </div>\n        <div class=\"settings-control-card-v3\">\n          <div><small>ABYSS DOMINION ORIGINAL SOUNDTRACK</small><b>BGM・効果音</b><em>場面別BGMと本作専用効果音</em></div>\n          <button id=\"toggleAudio\" class=\"metal-toggle-v3 ${state.settings.audioEnabled!==false?\"on\":\"off\"}\" aria-pressed=\"${state.settings.audioEnabled!==false}\"><i></i><span>${state.settings.audioEnabled!==false?\"ON\":\"OFF\"}</span></button>\n        </div>\n        <div class=\"settings-audio-mix-v3\">\n          <label><span><b>BGM</b><output id=\"musicVolumeOutput\">${Math.round((state.settings.musicVolume??.28)*100)}%</output></span><input id=\"musicVolume\" type=\"range\" min=\"0\" max=\"100\" step=\"1\" value=\"${Math.round((state.settings.musicVolume??.28)*100)}\"></label>\n          <label><span><b>SE</b><output id=\"sfxVolumeOutput\">${Math.round((state.settings.sfxVolume??.45)*100)}%</output></span><input id=\"sfxVolume\" type=\"range\" min=\"0\" max=\"100\" step=\"1\" value=\"${Math.round((state.settings.sfxVolume??.45)*100)}\"></label>\n        </div>\n        ${audioRecoveryPanel561(state)}\n        <div class=\"settings-tutorial-v3\"><span aria-hidden=\"true\">📖</span><div><b>実践ガイド</b><small>初回操作ガイドの進み具合・停止・やり直し</small></div><button id=\"openTutorialBook\">ガイド設定</button></div>\n        <div class=\"serial-code-panel settings-gm-console-v3\">\n          <div class=\"serial-code-heading\"><div><small>GAME MASTER SEALED GIFT</small><h3>シリアルコード</h3></div><span>${redeemedCount}/${SERIAL_CODE_COUNT} 使用済み</span></div>\n          <form id=\"serialCodeForm\" class=\"serial-code-form\">\n            <input id=\"serialCodeInput\" type=\"text\" inputmode=\"text\" autocomplete=\"off\" autocapitalize=\"characters\" spellcheck=\"false\" maxlength=\"32\" placeholder=\"AD-GM-XXXX-XXXX-XXXX\" aria-label=\"シリアルコード\">\n            <button id=\"redeemSerialCode\" type=\"submit\">封印を解き、報酬を受け取る</button>\n          </form>\n          <small>英字の大小・ハイフンの有無は問いません。各コードは初期化前の同じゲームデータにつき1回限りです。</small>\n        </div>\n        <div class=\"serial-code-panel settings-gm-console-v3 gm-master-panel\">\n          <div class=\"serial-code-heading\"><div><small>AUTHORIZED GAME MASTER</small><h3>GMコード</h3></div><span>${state.gameMaster?.claimedAt?\"支援受取済み\":\"未使用\"}</span></div>\n          <form id=\"gameMasterCodeForm\" class=\"serial-code-form\">\n            <input id=\"gameMasterCodeInput\" type=\"password\" autocomplete=\"off\" maxlength=\"40\" placeholder=\"GMコードを入力\" aria-label=\"GMコード\">\n            <button id=\"redeemGameMasterCode\" type=\"submit\">GM権限を認証する</button>\n          </form>\n          <small>100階想定パックは仲間・装備・資源の配布のみです（${state.gameMaster?.progressPack356?.claimedAt?\"受取済み\":\"未受取\"}）。旧支援コードの出発階層解放とは別に使用できます。</small>\n          <small>最終決戦想定パック：十神2体・深淵2体と専用装備・資源（${state.gameMaster?.finalePack359?.claimedAt?\"受取済み\":\"未受取\"}）。階層・討伐記録・編成は変更しません。</small>\n        </div>\n        ${CONTENT_TEST_MODE?`<div class=\"settings-test-plaque-v3\"><b>TEST ACCESS ACTIVE</b><small>高難度コンテンツを${CONTENT_TEST_UNLOCK_FLOOR}階で試遊できます。正式条件の値は保持されています。</small></div>`:\"\"}\n        <div class=\"settings-version-plaque-v3\"><small>ABYSS DOMINION</small><h3>REMAKE v${APP_VERSION}</h3><span>GDD v1.0同期 / 保存互換 / 製品モード</span></div>\n        <div class=\"settings-version-plaque-v3\" id=\"fullResetDescription\">\n          <small>PUBLIC FULL RESET</small><h3>最初からやり直す</h3>\n          <span>進行・仲間・装備・所持品・シリアルコード使用履歴・今週のレイド記録を初期化します。フレンドID・フレンド／ギルド関係・固定サーバーURLは保持されます。オンラインサーバーへ接続できない場合や、交換品を預けている間は実行できません。</span>\n        </div>\n        <button id=\"resetSave\" class=\"settings-reset-v3\" aria-describedby=\"fullResetDescription\">ゲームデータを初期化</button>\n      </div>\n    </section>\n  `;\n}\n";
const baselinePlayerName = "import { PLAYER_NAME_MAX_LENGTH, readPlayerName } from \"../../core/PlayerNameSystem.js?v=3.1.43-build363\";\n\nconst escape = value => String(value ?? \"\").replace(/[&<>\"']/g, char => ({ \"&\": \"&amp;\", \"<\": \"&lt;\", \">\": \"&gt;\", '\"': \"&quot;\", \"'\": \"&#39;\" }[char]));\n\nexport function PlayerNameForm(name = readPlayerName(), id = \"settingsPlayerName\") {\n  return `<form class=\"player-name-form363\" data-player-name-form>\n    <header><small>PLAYER PROFILE</small><label for=\"${id}\">プレイヤー名</label></header>\n    <p id=\"${id}Help\">ランキング・オンライン広場で表示する、あなたの名前です。</p>\n    <div class=\"player-name-controls363\"><input id=\"${id}\" data-player-name-input type=\"text\" value=\"${escape(name)}\" maxlength=\"${PLAYER_NAME_MAX_LENGTH}\" autocomplete=\"nickname\" autocapitalize=\"off\" spellcheck=\"false\" enterkeyhint=\"done\" aria-describedby=\"${id}Help ${id}Status\"><button type=\"submit\">名前を保存</button></div>\n    <small>16文字まで・いつでも変更できます</small>\n    <p id=\"${id}Status\" data-player-name-status role=\"status\" aria-live=\"polite\"></p>\n  </form>`;\n}\n";

async function views({baseline = false, testMode = false} = {}) {
  const context = vm.createContext({});
  const stub = values => new vm.SyntheticModule(Object.keys(values), function () {
    for (const [key, value] of Object.entries(values)) this.setExport(key, value);
  }, {context});
  const nameSystem = stub({PLAYER_NAME_MAX_LENGTH: 16, readPlayerName: () => '保存済みの名前'});
  const player = new vm.SourceTextModule(baseline ? baselinePlayerName : read('src/ui/components/PlayerNameForm.js'), {context});
  await player.link(() => nameSystem);
  await player.evaluate();
  const modules = {
    'HomeSkin400.js': stub({homeSkinSettings400: () => '<aside data-existing-home-skin>既存の背景選択</aside>'}),
    'config.js': stub({APP_VERSION: '3.1.300', CONTENT_TEST_MODE: testMode, CONTENT_TEST_UNLOCK_FLOOR: 1}),
    'SerialCodeSystem.js': stub({SERIAL_CODE_COUNT: 12}),
    'PlayerNameForm.js': player,
    'AudioRecovery561.js': stub({audioRecoveryPanel561: () => '<aside data-existing-audio-recovery>既存の音声復旧</aside>'}),
  };
  const settings = new vm.SourceTextModule(baseline ? baselineSettings : read('src/ui/screens/SettingsScreen.js'), {context});
  await settings.link(specifier => {
    const key = specifier.split('?')[0].split('/').at(-1);
    assert.ok(modules[key], 'Unexpected new view dependency: ' + specifier);
    return modules[key];
  });
  await settings.evaluate();
  return {settings: settings.namespace.SettingsScreen, name: player.namespace.PlayerNameForm};
}

const state = overrides => ({
  settings: {autoBattle: true, minimapVisible: false, audioEnabled: true, musicVolume: .28, sfxVolume: .45},
  serialCodes: {redeemed: {one: 1, two: 1}},
  gameMaster: {claimedAt: 1, progressPack356: {claimedAt: 1}, finalePack359: {claimedAt: 1}},
  ...overrides,
});
const ids = html => [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]).sort();

function unrelatedMarkup(html) {
  return html
    .replace(/        <div class="serial-code-panel settings-gm-console-v3 gm-master-panel">[\s\S]*?\n        <\/div>/, '')
    .replace(/        <details class="serial-code-panel settings-gm-console-v3 gm-master-panel">[\s\S]*?<\/details>/, '')
    .replace(/        <section class="settings-offline621"[^>]*>[\s\S]*?<\/section>/, '')
    .replace('ランキング・オンライン広場で表示する、あなたの名前です。', 'ランキングなどに表示する、あなたの名前です。')
    .replace('GAME MASTER SEALED GIFT', 'GIFT CODE')
    .replace('<span>GDD v1.0同期 / 保存互換 / 製品モード</span>', '')
    .replace('PUBLIC FULL RESET', 'RESET')
    .replace(/>\s+</g, '><').trim();
}

test('settings retain all existing control IDs and all unrelated rendered content', async () => {
  const old = await views({baseline: true}), current = await views();
  for (const input of [state(), state({gameMaster: undefined, serialCodes: undefined}), state({settings: {autoBattle: false, minimapVisible: true, audioEnabled: false, musicVolume: 0, sfxVolume: 1}})]) {
    const before = old.settings(input, {playerName: 'えなみ'}), after = current.settings(input, {playerName: 'えなみ'});
    assert.deepEqual(ids(after), ids(before), 'Existing event bindings remain addressable');
    assert.equal(new Set(ids(after)).size, ids(after).length, 'No duplicate IDs');
    assert.equal(unrelatedMarkup(after), unrelatedMarkup(before), 'Only approved view sections change');
    assert.match(after, /2\/12 使用済み|0\/12 使用済み/);
  }
});

test('administrator redemption stays usable behind a native, initially closed disclosure', async () => {
  const current = await views();
  const html = current.settings(state()), disclosure = html.match(/<details\b([^>]*)\bgm-master-panel\b([^>]*)>([\s\S]*?)<\/details>/);
  assert.ok(disclosure, 'Administrator form is in a native details disclosure');
  assert.doesNotMatch(disclosure[1] + disclosure[2], /\bopen(?:\s|=|$)/);
  assert.match(disclosure[3], /<summary[^>]*>管理者用コード<\/summary>/);
  assert.match(disclosure[3], /<form id="gameMasterCodeForm"/);
  assert.match(disclosure[3], /<input id="gameMasterCodeInput" type="password"[^>]*maxlength="40"/);
  assert.match(disclosure[3], /<button id="redeemGameMasterCode" type="submit">コードを認証する<\/button>/);
  assert.doesNotMatch(disclosure[3], /\bdisabled\b/);
  const ordinary = html.match(/<form id="serialCodeForm"[\s\S]*?<\/form>/)?.[0];
  assert.ok(ordinary);
  assert.ok(!disclosure[3].includes(ordinary), 'Ordinary serial redemption remains outside the disclosure');
  assert.match(ordinary, /id="serialCodeInput"[^>]*maxlength="32"/);
  assert.match(ordinary, /id="redeemSerialCode" type="submit"/);
});

test('release and test configurations reveal no development copy or unreached pack contents', async () => {
  for (const testMode of [false, true]) {
    const current = await views({testMode});
    const html = current.settings(state());
    assert.doesNotMatch(html, /GDD|保存互換|製品モード|TEST ACCESS|AUTHORIZED GAME MASTER|100階想定パック|最終決戦想定パック|十神2体|深淵2体|旧支援コード/);
    assert.match(html, /REMAKE v3\.1\.300/);
    assert.match(html, /ゲームデータを初期化/);
    assert.match(html, /aria-describedby="fullResetDescription"/);
  }
});

test('player-name help changes without altering escaping, limits, labels or saved-name fallback', async () => {
  const old = await views({baseline: true}), current = await views();
  for (const name of ['えなみ', '<img src=x onerror=alert(1)>"&\'', '', undefined]) {
    const before = old.name(name, 'rankingPlayerName'), after = current.name(name, 'rankingPlayerName');
    assert.equal(after, before.replace('ランキング・オンライン広場で表示する、あなたの名前です。', 'ランキングなどに表示する、あなたの名前です。'));
    assert.doesNotMatch(after, /<img/);
    assert.match(after, /maxlength="16"/);
    assert.match(after, /aria-describedby="rankingPlayerNameHelp rankingPlayerNameStatus"/);
    assert.match(after, /aria-live="polite"/);
  }
  assert.match(current.name(), /value="保存済みの名前"/);
});

test('offline readiness has one scoped binding surface and no second live announcement', async () => {
  const current = await views(), html = current.settings(state());
  const panel = html.match(/<section class="settings-offline621"[\s\S]*?<\/section>/)?.[0];
  assert.ok(panel);
  for (const attribute of ['data-offline-readiness621', 'data-offline-readiness-label621', 'data-offline-readiness-retry621'])
    assert.equal((panel.match(new RegExp('\\b' + attribute + '(?=[\\s>])', 'g')) ?? []).length, 1, attribute);
  assert.match(panel, /type="button" data-offline-readiness-retry621 disabled/);
  assert.doesNotMatch(panel, /aria-live|role="status"/);
  assert.ok(html.indexOf(panel) < html.indexOf('REMAKE v'));
});

test('new styles are limited to raid podium cards, the two requested dialogs and the administrator disclosure', () => {
  const css = read('src/Styles/build621-ui-polish.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  assert.ok(rules.length > 0);
  for (const [, selector] of rules) {
    assert.ok(selector.trim().startsWith('#app '), selector);
    assert.match(selector, /raid-ranking-row439:is\(\.podium-1, \.podium-2, \.podium-3\)|:is\(\.boss-gate-modal-v2, \.(?:battle-status-detail-modal|emergency-warning)\)|\.settings-screen-v3 \.gm-master-panel/);
  }
  assert.doesNotMatch(css, /url\(|@keyframes|raid-boss-name620|raid-boss-stage432|battle-arena|body\s*\{/);
  assert.match(css, /grid-template-columns:\s*20%[^;]+minmax\(0, 1fr\)/);
  assert.match(css, /\.power-ranking-avatar\s*\{[^}]*overflow:\s*hidden/s);
});
