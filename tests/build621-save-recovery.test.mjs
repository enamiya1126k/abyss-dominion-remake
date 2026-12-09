import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ROOT = new URL('../', import.meta.url);
const source = fs.readFileSync(new URL('src/ui/SaveRecovery621.js', ROOT), 'utf8');

class Events621 {
  listeners = new Map();
  addEventListener(type, callback) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(callback);
  }
  dispatchEvent(event) {
    event.defaultPrevented ??= false;
    event.preventDefault ??= () => { event.defaultPrevented = true; };
    for (const callback of this.listeners.get(event.type) ?? []) callback(event);
    return !event.defaultPrevented;
  }
}

class Element621 extends Events621 {
  constructor(document, tag) {
    super(); this.ownerDocument = document; this.tagName = tag.toUpperCase();
    this.children = []; this.parentNode = null; this.attributes = new Map();
    this.disabled = false; this.hidden = false; this._text = '';
  }
  set id(value) { this.setAttribute('id', value); }
  get id() { return this.getAttribute('id') ?? ''; }
  set className(value) { this.setAttribute('class', value); }
  get className() { return this.getAttribute('class') ?? ''; }
  set textContent(value) { for (const child of this.children) child.parentNode = null; this.children = []; this._text = String(value); }
  get textContent() { return this._text + this.children.map(child => child.textContent).join(''); }
  set innerHTML(_value) { throw new Error('The recovery UI must not parse error text or stored save data as HTML'); }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  hasAttribute(name) { return this.attributes.has(name); }
  appendChild(child) { child.remove(); child.parentNode = this; this.children.push(child); return child; }
  append(...children) { for (const child of children) this.appendChild(child); }
  remove() {
    if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(child => child !== this);
    this.parentNode = null;
  }
  get isConnected() {
    let current = this;
    while (current.parentNode) current = current.parentNode;
    return current === this.ownerDocument.body;
  }
  focus() { if (this.isConnected) this.ownerDocument.activeElement = this; }
  click() {
    if (this.disabled) return;
    if (this.tagName === 'A') this.ownerDocument.downloads.push({href: this.href, filename: this.download});
    this.dispatchEvent({type: 'click'});
  }
  querySelectorAll(selectors) {
    const choices = selectors.split(',').map(value => value.trim());
    const matches = node => choices.some(selector => selector.startsWith('#') ? node.id === selector.slice(1)
      : selector.startsWith('.') ? node.className.split(/\s+/).includes(selector.slice(1)) : node.tagName === selector.toUpperCase());
    const result = [];
    const walk = parent => { for (const child of parent.children) { if (matches(child)) result.push(child); walk(child); } };
    walk(this); return result;
  }
}

function document621() {
  const document = {downloads: [], activeElement: null};
  document.createElement = tag => new Element621(document, tag);
  document.body = document.createElement('body');
  document.getElementById = id => document.body.querySelectorAll('#' + id)[0] ?? null;
  document.app = document.createElement('main'); document.app.id = 'app';
  document.gameControl = document.createElement('button'); document.gameControl.textContent = '既存のゲーム画面';
  document.app.appendChild(document.gameControl); document.body.appendChild(document.app);
  document.activeElement = document.gameControl;
  return document;
}

async function harness621(options = {}) {
  const document = document621(), window = new Events621();
  const calls = {initialize: 0, import: 0, construct: 0, readStored: 0, readOriginal: 0, reload: 0, warnings: 0};
  const timers = [], blobs = new Map(), revoked = [];
  let releaseInitialization;
  const waiting = options.pending ? new Promise(resolve => { releaseInitialization = resolve; }) : null;
  const context = vm.createContext({document, window, Blob,
    URL: {createObjectURL(blob) { if (options.downloadError) throw options.downloadError; const url = 'blob:recovery-test/' + (blobs.size + 1); blobs.set(url, blob); return url; }, revokeObjectURL(url) { revoked.push(url); }},
    location: {reload() { calls.reload++; }},
    setTimeout(callback, delay) { timers.push({callback, delay}); return timers.length; },
    console: {warn() { calls.warnings++; }},
  });
  const coordinator = new vm.SyntheticModule(['initializeSaveCoordination621', 'readStoredSave621'], function () {
    this.setExport('initializeSaveCoordination621', async () => {
      calls.initialize++;
      if (options.initializationError) throw options.initializationError;
      return waiting ? await waiting : options.coordination ?? {ok: true};
    });
    this.setExport('readStoredSave621', () => { calls.readStored++; return options.stored ?? {ok: true, raw: '{"persisted":true}', exists: true}; });
  }, {context});
  class SaveService621 {
    constructor() {
      calls.construct++;
      if (options.constructorError) throw options.constructorError;
      Object.assign(this, {loadFailed: false, readOnlyReason621: null, state: {sentinel: 'existing'}}, options.instance);
    }
    getOriginalSaveRaw621() { calls.readOriginal++; return options.original ?? {ok: false, raw: null}; }
  }
  const save = new vm.SyntheticModule(['SaveService'], function () { this.setExport('SaveService', SaveService621); }, {context});
  const module = new vm.SourceTextModule(source, {context, identifier: 'SaveRecovery621.js', importModuleDynamically: async specifier => {
    calls.import++;
    assert.equal(specifier, '../services/SaveService.js');
    if (options.importError) throw options.importError;
    await save.link(() => { throw new Error('Unexpected SaveService stub dependency'); });
    await save.evaluate(); return save;
  }});
  await module.link(specifier => {
    assert.equal(specifier, '../services/SaveCoordination621.js'); return coordinator;
  });
  await module.evaluate();
  return {api: module.namespace, document, window, calls, timers, blobs, revoked, releaseInitialization,
    overlay: () => document.getElementById('save-protection621'),
    buttons: () => document.getElementById('save-protection621')?.querySelectorAll('button') ?? [],
    status: () => document.getElementById('save-protection621')?.querySelectorAll('.save-protection-status621')[0],
    signal: reason => window.dispatchEvent({type: 'abyss-save-protected', detail: reason}),
  };
}

test('a busy writer blocks before importing or constructing SaveService', async () => {
  const h = await harness621({coordination: {ok: false, readState: () => ({code: 'SAVE_WRITER_BUSY'})}});
  assert.equal(await h.api.prepareSaveStartup621(), false);
  assert.equal(h.calls.initialize, 1); assert.equal(h.calls.import, 0); assert.equal(h.calls.construct, 0);
  assert.equal(h.api.getStartupSave621(), null);
  assert.match(h.overlay().textContent, /別の画面で起動しています/);
  assert.equal(h.buttons().length, 1, 'A busy writer is told to use the existing session, not rescue its data');
  assert.equal(h.calls.readStored, 0);
  assert.equal(h.document.app.getAttribute('inert'), '');
});

test('concurrent and repeated normal startup share one promise, one instance and one listener', async () => {
  const h = await harness621({pending: true});
  const first = h.api.prepareSaveStartup621(), second = h.api.prepareSaveStartup621();
  assert.equal(first, second);
  assert.equal(h.calls.initialize, 1); assert.equal(h.calls.construct, 0);
  h.releaseInitialization({ok: true});
  assert.deepEqual(await Promise.all([first, second]), [true, true]);
  const saved = h.api.getStartupSave621();
  assert.ok(saved); assert.equal(saved.state.sentinel, 'existing');
  assert.equal(h.api.prepareSaveStartup621(), first);
  assert.equal(await h.api.prepareSaveStartup621(), true);
  assert.equal(h.api.getStartupSave621(), saved);
  assert.equal(h.calls.import, 1); assert.equal(h.calls.construct, 1);
  assert.equal(h.window.listeners.get('abyss-save-protected').size, 1);
  assert.equal(h.overlay(), null); assert.equal(h.document.app.hasAttribute('inert'), false);
});

test('load failure prevents play even when the error object is absent', async () => {
  for (const instance of [
    {loadFailed: true, lastLoadError: {code: 'SAVE_LOAD_FAILED', name: 'SyntaxError', message: 'bad JSON'}},
    {loadFailed: true},
  ]) {
    const h = await harness621({instance});
    assert.equal(await h.api.prepareSaveStartup621(), false);
    assert.equal(h.calls.construct, 1);
    assert.match(h.overlay().textContent, /セーブを読み込めませんでした/);
    assert.match(h.overlay().textContent, /初期状態でのプレイは開始していません/);
    assert.equal(h.api.getStartupSave621().state.sentinel, 'existing', 'UI does not replace the failed service state');
  }
});

test('load-failure rescue downloads the exact original bytes instead of current storage or a reserialized state', async () => {
  const raw = '\ufeff  { "damaged": "<img src=x>",\n  "unterminated": 日本語';
  const h = await harness621({instance: {loadFailed: true}, original: {ok: true, raw, exists: true}, stored: {ok: true, raw: '{"newer":"do not substitute"}'}});
  assert.equal(await h.api.prepareSaveStartup621(), false);
  h.buttons().find(button => button.textContent === '元データを保存').click();
  assert.equal(h.calls.readOriginal, 1); assert.equal(h.calls.readStored, 0);
  assert.equal(h.document.downloads.length, 1);
  const download = h.document.downloads[0], blob = h.blobs.get(download.href);
  assert.equal(download.filename, 'ABYSS_saved_data_recovery.json');
  assert.deepEqual(Buffer.from(await blob.arrayBuffer()), Buffer.from(raw, 'utf8'));
  assert.match(h.status().textContent, /ダウンロードを開始/);
  assert.equal(h.document.body.querySelectorAll('a').length, 0);
  assert.equal(h.timers.length, 1); assert.equal(h.timers[0].delay, 30000);
  h.timers[0].callback(); assert.deepEqual(h.revoked, [download.href]);
});

test('an initial save write failure blocks startup and rescues only the already persisted value', async () => {
  const raw = ' {"persisted":"before failed write"} \n';
  const h = await harness621({instance: {lastSaveError: {name: 'QuotaExceededError', message: 'quota', quota: true}}, stored: {ok: true, raw}});
  assert.equal(await h.api.prepareSaveStartup621(), false);
  assert.match(h.overlay().textContent, /SAVE_INITIAL_WRITE_FAILED/);
  assert.match(h.overlay().textContent, /起動時の保存が完了しませんでした/);
  assert.match(h.overlay().textContent, /保存されているデータは維持/);
  h.buttons().find(button => button.textContent === '保存済みデータを保存').click();
  const blob = h.blobs.get(h.document.downloads[0].href);
  assert.deepEqual(Buffer.from(await blob.arrayBuffer()), Buffer.from(raw));
  assert.equal(h.calls.readOriginal, 0);
});

test('runtime conflict makes the game inert and notifies a registered stop handler once', async () => {
  const h = await harness621(); assert.equal(await h.api.prepareSaveStartup621(), true);
  const saved = h.api.getStartupSave621(), reasons = [];
  h.api.setSaveProtectionHandler621(reason => reasons.push(reason.code));
  h.signal({code: 'SAVE_CONFLICT'}); const first = h.overlay();
  h.signal({code: 'SAVE_CONFLICT'});
  assert.equal(h.overlay(), first);
  h.signal({code: 'SAVE_WRITER_LOST'});
  assert.notEqual(h.overlay(), first);
  assert.equal(h.document.body.querySelectorAll('#save-protection621').length, 1);
  assert.deepEqual(reasons, ['SAVE_CONFLICT']);
  assert.equal(h.document.app.getAttribute('inert'), '');
  assert.equal(h.document.app.getAttribute('aria-hidden'), 'true');
  assert.equal(h.document.gameControl.isConnected, true);
  assert.equal(h.api.getStartupSave621(), saved);
});

test('late handler registration is deduplicated and a throwing stop handler cannot break the protection UI', async () => {
  const h = await harness621(), calls = [];
  h.api.showSaveProtection621({code: 'SAVE_CONFLICT'});
  const handler = reason => { calls.push(reason.code); throw new Error('stop hook failed'); };
  assert.doesNotThrow(() => h.api.setSaveProtectionHandler621(handler));
  assert.doesNotThrow(() => h.api.setSaveProtectionHandler621(handler));
  h.api.showSaveProtection621({code: 'SAVE_WRITER_LOST'});
  assert.deepEqual(calls, ['SAVE_CONFLICT']);
  assert.equal(h.calls.warnings, 1);
  assert.equal(h.document.body.querySelectorAll('#save-protection621').length, 1);
});

test('synchronous protection events from the stop handler cannot create duplicate overlays', async () => {
  for (const nestedCode of ['SAVE_CONFLICT', 'SAVE_WRITER_LOST']) {
    const h = await harness621(); await h.api.prepareSaveStartup621();
    let calls = 0;
    h.api.setSaveProtectionHandler621(() => { calls++; h.signal({code: nestedCode}); });
    h.signal({code: 'SAVE_CONFLICT'});
    assert.equal(calls, 1);
    assert.equal(h.document.body.querySelectorAll('#save-protection621').length, 1);
    assert.ok(h.overlay().querySelectorAll('button').includes(h.document.activeElement), 'Focus stays in the surviving overlay');
  }
});

test('unreadable or missing stored data explains the failure without producing a misleading backup', async () => {
  for (const [stored, expected] of [[{ok: false, raw: null}, /保存領域からデータを読み出せません/], [{ok: true, raw: null}, /取り出せる保存データがありません/]]) {
    const h = await harness621({stored});
    h.api.showSaveProtection621({code: 'SAVE_STORAGE_UNAVAILABLE'});
    assert.match(h.overlay().textContent, /保存領域を安全に利用できない/);
    h.buttons().find(button => button.textContent === '保存済みデータを保存').click();
    assert.match(h.status().textContent, expected);
    assert.equal(h.blobs.size, 0); assert.equal(h.document.downloads.length, 0);
  }
  const denied = await harness621({downloadError: new Error('downloads denied')});
  denied.api.showSaveProtection621({code: 'SAVE_CONFLICT'});
  denied.buttons().find(button => button.textContent === '保存済みデータを保存').click();
  assert.match(denied.status().textContent, /ファイルを保存できませんでした/);
  assert.equal(denied.document.downloads.length, 0);
});

test('error details are text, and keyboard focus stays inside the accessible protection dialog', async () => {
  const h = await harness621();
  const message = '<img src=x onerror=alert(1)><script>bad()</script>' + 'X'.repeat(900);
  h.api.showSaveProtection621({code: 'SAVE_CONFLICT', name: 'Bad<Data>', message});
  const overlay = h.overlay(), controls = overlay.querySelectorAll('button,summary'), first = controls[0], last = controls.at(-1);
  assert.equal(overlay.getAttribute('role'), 'alertdialog');
  assert.equal(overlay.getAttribute('aria-modal'), 'true');
  assert.ok(h.document.getElementById(overlay.getAttribute('aria-labelledby')));
  assert.ok(h.document.getElementById(overlay.getAttribute('aria-describedby')));
  assert.equal(overlay.querySelectorAll('img,script').length, 0);
  const details = overlay.querySelectorAll('details')[0];
  assert.match(details.textContent, /<img src=x onerror=alert\(1\)>/);
  assert.ok(details.querySelectorAll('p')[0].textContent.length <= 800);
  assert.equal(h.document.activeElement, first);
  last.focus(); const forward = {type: 'keydown', key: 'Tab'}; overlay.dispatchEvent(forward);
  assert.equal(forward.defaultPrevented, true); assert.equal(h.document.activeElement, first);
  const back = {type: 'keydown', key: 'Tab', shiftKey: true}; overlay.dispatchEvent(back);
  assert.equal(back.defaultPrevented, true); assert.equal(h.document.activeElement, last);
  const escape = {type: 'keydown', key: 'Escape'}; overlay.dispatchEvent(escape);
  assert.equal(escape.defaultPrevented, true); assert.equal(h.overlay(), overlay);
  first.click(); assert.equal(h.calls.reload, 1);
});

test('import, constructor and initialization failures become SAVE_STARTUP_FAILED without retrying construction', async () => {
  for (const options of [
    {importError: new TypeError('module network failure')},
    {constructorError: new Error('constructor failure')},
    {initializationError: new Error('initialization failure')},
  ]) {
    const h = await harness621(options), promise = h.api.prepareSaveStartup621();
    assert.equal(await promise, false);
    assert.equal(h.api.prepareSaveStartup621(), promise);
    assert.match(h.overlay().textContent, /SAVE_STARTUP_FAILED/);
    assert.match(h.overlay().textContent, /ゲームを起動できませんでした/);
    assert.ok(h.calls.construct <= 1);
    assert.equal(h.document.app.getAttribute('inert'), '');
  }
});
