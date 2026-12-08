import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';

const root = new URL('../../', import.meta.url);
const read = path => fs.readFileSync(new URL(path, root), 'utf8');
const html = read('index.html');
const imports = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
const changed = JSON.parse(read('tools/build617/changed-modules.json'));

test('updated modules and historical aliases resolve to the same current module', () => {
  for (const path of changed) {
    const key = './' + path, current = key + '?v=3.1.296-build617';
    assert.equal(imports[key], current, path);
    for (const [alias, target] of Object.entries(imports)) {
      if (alias.split('?')[0] === key) assert.equal(target, current, alias);
    }
  }
  const assets = new Set(JSON.parse(read('world-raid-offline617-assets.json')).map(path => path.replace(/^\.\//, '').split('?')[0]));
  for (const path of changed) assert(assets.has(path), path + ' must remain available offline');
  assert(read('src/worldRaid/WorldRaidOfflineCache430.js').includes('world-raid-offline617-assets.json'));
  assert(read('world-raid-offline617-sw.js').includes("const CACHE='abyss-world-offline-build617'"));
});

test('game configuration differs from Build616 only in the displayed app version', () => {
  const base = JSON.parse(read('BUILD616_MANIFEST.json')).files.find(file => file.path === 'src/core/config.js');
  const restored = read('src/core/config.js').replace('APP_VERSION="3.1.296"', 'APP_VERSION="3.1.295"');
  assert.equal(createHash('sha256').update(restored).digest('hex'), base.sha256);
  assert(read('src/runners587/Rules587.js').includes('rules587:24'));
  assert(read('online-server/src/ArcadeCoordinator580.js').includes('version:24,build:616'));
  assert(read('src/race/RaceClient451.js').includes('mountAbort610(this)'));
});

async function boot(previous) {
  const events = {deleted: [], imported: [], prepared: 0, unregistered: 0};
  const base = 'https://example.test/abyss-dominion-remake/';
  const stored = new Map([['abyss-dominion-asset-version', previous]]);
  const caches = {
    async keys() { return ['abyss-world-offline-build616', 'unrelated-app']; },
    async delete(name) { events.deleted.push(name); return true; }
  };
  const serviceWorker = {
    controller: {scriptURL: base + 'world-raid-offline617-sw.js'},
    async getRegistrations() {
      return [{scope: base, async unregister() { events.unregistered++; return true; }}];
    },
    async register(url) { events.registered = url; return {}; },
    addEventListener() {}, removeEventListener() {}
  };
  const window = {caches};
  const context = vm.createContext({
    URL, console, setTimeout, clearTimeout, window, caches,
    document: {baseURI: base}, location: {href: base},
    navigator: {serviceWorker},
    localStorage: {getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value)}
  });
  const source = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)]
    .map(match => match[1]).find(script => script.includes('const ASSET_VERSION'));
  assert(source, 'run the real entry script');
  const module = new vm.SourceTextModule(source, {
    context,
    async importModuleDynamically(specifier) {
      events.imported.push(specifier);
      const offline = specifier.includes('WorldRaidOfflineCache430');
      const dependency = new vm.SyntheticModule(offline ? ['prepareOfflineCache430'] : [], function () {
        if (offline) this.setExport('prepareOfflineCache430', async () => { events.prepared++; });
      }, {context});
      await dependency.link(() => {});
      await dependency.evaluate();
      return dependency;
    }
  });
  await module.link(() => {});
  await module.evaluate();
  for (let i = 0; i < 20; i++) await new Promise(resolve => setImmediate(resolve));
  assert.equal(window.__abyssBootComplete, true);
  return {events, stored};
}

test('an installed Build603-era cache updates before loading the corrected entry', async () => {
  const {events, stored} = await boot('3.1.282-build603');
  assert.deepEqual(events.deleted, ['abyss-world-offline-build616']);
  assert.equal(events.unregistered, 1);
  assert.equal(events.registered, './world-raid-offline617-sw.js');
  assert.equal(events.imported[0], 'https://example.test/abyss-dominion-remake/src/main.js?v=3.1.296-build617');
  assert.equal(events.prepared, 1);
  assert.equal(stored.get('abyss-dominion-asset-version'), '3.1.296-build617');
});

test('opening the same release again keeps its existing offline cache', async () => {
  const {events} = await boot('3.1.296-build617');
  assert.deepEqual(events.deleted, []);
  assert.equal(events.unregistered, 0);
  assert.equal(events.prepared, 0);
});
