// Run: node --experimental-vm-modules --test tests/build620-ultimate-affinity.test.mjs
// Evaluate the production Ultimate system unchanged, including its reverse,
// shields and HP interception. Only outside lifecycle/catalog fixtures are stubbed.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as vm from 'node:vm';

assert.equal(typeof vm.SourceTextModule, 'function', 'Use --experimental-vm-modules');
const sourceUrl = new URL('../src/core/EndgameUltimateSystem.js', import.meta.url);
const source = await readFile(process.env.BUILD620_ULTIMATE_BASELINE ?? sourceUrl, 'utf8');
const attributes = await readFile(new URL('../src/data/attributes.js', import.meta.url), 'utf8');
const clone = value => JSON.parse(JSON.stringify(value));

async function loadUltimate() {
  const context = vm.createContext({});
  const module = new vm.SourceTextModule(source, {context, identifier: sourceUrl.href});
  const synthetic = exports => new vm.SyntheticModule(Object.keys(exports), function () {
    for (const [key, value] of Object.entries(exports)) this.setExport(key, value);
  }, {context});
  await module.link(specifier => {
    const path = specifier.split('?')[0];
    if (path === '../data/attributes.js') return new vm.SourceTextModule(attributes, {context});
    if (path === '../worldRaid/WorldRaidDamage428.js')
      return synthetic({worldRaidPercentHp428: (_target, hp) => hp});
    if (path === '../battle/SingleTraits410.js')
      return synthetic({absorbPaperShield410: (_b, _target, n) => n, enforcePaperBody410() {}});
    if (path === './HeroShieldDisplay.js') return synthetic({rememberShieldCapacity() {}});
    if (path === './HeroFortitudeSystem.js') return synthetic({tryHeroFortitude: () => false});
    if (path === '../data/endgameUltimates.js') return synthetic({
      ENDGAME_ULTIMATES: [], ENDGAME_ULTIMATE_BY_ID: {}, isEndgameUltimate: () => false,
    });
    throw new Error('Unexpected Ultimate import: ' + specifier);
  });
  await module.evaluate();
  return module.namespace;
}

function unit(id, element, ally = false) {
  const stats = {hp: 30000, mp: 100, atk: 240, matk: 320, def: 80, mdef: 60,
    evasion: 12, crit: 23, _affixes: {critDamage: 15, skillPower: 9}};
  return {id, name: id, element, attribute: element, stats,
    [ally ? 'currentHp' : 'hp']: stats.hp, maxHp: stats.hp, currentMp: 100, maxMp: 100};
}
async function fixture({seed = 123, reverse = false, reverseUntil = 4, reverseDone = false,
  randomElement = false, attackElement = 'fire', percent = false, furnace = false,
  shield = 0, wall = false, forcedHit = false, attributeOverride = null} = {}) {
  const api = await loadUltimate();
  const actor = unit('actor', 'dark', true);
  actor.endgameBossId = 'fixture_endgame';
  const enemies = ['ice', 'water', 'neutral'].map((element, i) => unit('target-' + i, element));
  for (const target of enemies) {
    target.shield = shield;
    if (attributeOverride) target.attribute = attributeOverride;
  }
  const effects = [];
  if (reverse) effects.push({kind: 'reverse', source: 'missing-source', targets: [],
    until: reverseUntil, done: reverseDone});
  if (furnace) effects.push({kind: 'furnace', source: actor.id, targets: enemies.map(t => t.id),
    until: 4, due: 4, stored: 180});
  if (wall) {
    enemies[0].hp = 1;
    effects.push({kind: 'wall', source: actor.id, targets: [enemies[0].id], until: 4, spent: []});
  }
  const battle = {turn: 4, party: [actor], enemies, allyEffects: {}, enemyEffects: {},
    circleShields: {}, signatureShields: {},
    ultimates358: {version: 1, ready: {}, used: {}, effects, lastSkills: {}, echoRounds: {}, events: []}};
  api.prepareUltimateBattle(battle);
  let state = seed >>> 0, draws = 0;
  const random = () => {draws++; state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296;};
  const skill = {id: 'fixture_skill', name: 'Fixture replay', type: 'attack', mp: 7,
    power: 1.3, hits: 2, allEnemies: true, damageClass: 'magic',
    element: attackElement, randomElement, guaranteedHit: forcedHit,
    currentHpDamage: percent ? .1 : 0, drain: .2,
    effects: [{kind: 'defDown', enemy: true, value: .15, turns: 2}]};
  api.replayUltimateOrdinary(battle, actor, skill, {random, scale: .6, charge: true});
  if (furnace) api.endUltimateRound(battle);
  return clone({battle, events: battle.ultimates358.events, draws});
}
const withoutDisplay = value => JSON.parse(JSON.stringify(value, (key, item) =>
  ['affinityMultiplier', 'affinityElement'].includes(key) ? undefined : item));
const snapshotHash = value => createHash('sha256')
  .update(JSON.stringify(withoutDisplay(value))).digest('hex');
const legacyCases = [
  {seed: 1}, {seed: 7, reverse: true}, {seed: 4096, randomElement: true, percent: true},
  {seed: 33, furnace: true}, {seed: 42, shield: 200, reverse: true},
  {seed: 99, reverse: true, attributeOverride: 'light'},
  {seed: 121, wall: true}, {seed: 91, percent: true, shield: 999999},
];
// Captured from unmodified Build619, Git blob c2baa8f64d0d9ed49102ec3d638b4a4e4623bae7.
const legacyHashes = [
  'a512fc39edb55badb2233e3cfa88db45db32d37046e4fa24d0322cdddb8d6df9',
  'd7b1b9096ecb73488f13d8d41f49d30fa0fe4618d653830ed8732b9487de76bc',
  '9fa630fd33eee20f5d7afc6809f8ca704236b93e257a99f24efd4af7ef2f76a1',
  'ffbfd48a235f7860d2dbc2746cd7e0e2fe8b3e42b21a74407045acc1d22baf64',
  '5e26c2bfe9e2dc8381461618359b5ad96d2472b9863485ab53917731817bd43b',
  '1cbc96960bdadc98587916108749c02691d537d781d4210136ea7ee36ab8d0bd',
  'b6cb9bf1a60a8d439c7a36b0fceef80e0a1989a2e17458551732ca80e6171f26',
  'f140f353ff52db5249ad8b40db2a9bfa95448529e3bea61778e8ce25b704b9ab',
];
if (process.env.BUILD620_ULTIMATE_BASELINE) {
  console.log(JSON.stringify(await Promise.all(legacyCases.map(async options =>
    snapshotHash(await fixture(options))))));
} else {
  test('seeded replay, reverse, percent, shield and wall outcomes match Build619', async () => {
    assert.equal(legacyHashes.length, legacyCases.length);
    for (let i = 0; i < legacyCases.length; i++)
      assert.equal(snapshotHash(await fixture(legacyCases[i])), legacyHashes[i], JSON.stringify(legacyCases[i]));
  });
  test('each replay hit carries its actual target matchup', async () => {
    const {events} = await fixture({forcedHit: true});
    const damage = events.filter(event => event.kind === 'damage');
    assert.equal(damage.length, 6);
    for (const event of damage) {
      assert.equal(event.affinityMultiplier, {'target-0': 1.25, 'target-1': .8, 'target-2': 1}[event.targetId]);
      assert.equal(event.affinityElement, 'fire');
    }
  });
  test('reverse is captured at hit time using the existing correction target precedence', async () => {
    const reversed = await fixture({forcedHit: true, reverse: true});
    for (const event of reversed.events.filter(event => event.kind === 'damage'))
      assert.equal(event.affinityMultiplier, {'target-0': .8, 'target-1': 1.25, 'target-2': 1}[event.targetId]);
    const different = await fixture({forcedHit: true, reverse: true, attributeOverride: 'light'});
    for (const event of different.events.filter(event => event.kind === 'damage'))
      assert.equal(event.affinityMultiplier, {'target-0': 1.25, 'target-1': .8, 'target-2': 1}[event.targetId]);
    for (const options of [{reverseUntil: 3}, {reverseDone: true}]) {
      const inactive = await fixture({forcedHit: true, reverse: true, ...options});
      assert.equal(inactive.events.find(event => event.kind === 'damage').affinityMultiplier, 1.25);
    }
  });
  test('percent and stored furnace damage never acquire replay affinity metadata', async () => {
    const result = await fixture({forcedHit: true, percent: true, furnace: true});
    const damage = result.events.filter(event => event.kind === 'damage');
    const stored = damage.filter(event => event.label === '終末炉・放出');
    assert.equal(stored.length, 3);
    for (const event of stored) assert.equal(Object.hasOwn(event, 'affinityMultiplier'), false);
    const replay = damage.filter(event => event.label === 'Fixture replay');
    assert.equal(replay.length, 12);
    for (let i = 0; i < replay.length; i++) {
      assert.equal(Object.hasOwn(replay[i], 'affinityMultiplier'), i % 2 === 0);
      if (i % 2) assert.equal(Object.hasOwn(replay[i], 'affinityElement'), false);
    }
  });
  test('fully absorbed hits and wall blocks remain zero-damage events', async () => {
    const absorbed = await fixture({forcedHit: true, shield: 999999});
    for (const event of absorbed.events.filter(event => event.kind === 'damage'))
      assert.equal(event.value, 0);
    const wall = await fixture({forcedHit: true, wall: true});
    assert.equal(wall.events.find(event => event.kind === 'damage').value, 0);
  });
}

