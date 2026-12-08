// Run: node --experimental-vm-modules --test tests/build620-affinity.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as vm from 'node:vm';

assert.equal(typeof vm.SourceTextModule, 'function',
  'Run this test with node --experimental-vm-modules --test');
const helperUrl = new URL('../src/ui/BattleAffinity620.js', import.meta.url);
const attributesUrl = new URL('../src/data/attributes.js', import.meta.url);
const [helperSource, attributesSource] = await Promise.all([
  readFile(helperUrl, 'utf8'), readFile(attributesUrl, 'utf8'),
]);

async function load() {
  const context = vm.createContext({});
  vm.runInContext('Math.random = () => { throw new Error("Presentation helper used randomness"); };', context);
  const attributes = new vm.SourceTextModule(attributesSource,
    {context, identifier: attributesUrl.href});
  const helper = new vm.SourceTextModule(helperSource,
    {context, identifier: helperUrl.href});
  await helper.link((specifier, importer) => {
    if (importer === helper && specifier === '../data/attributes.js') return attributes;
    throw new Error(`Unexpected affinity dependency: ${specifier}`);
  });
  await helper.evaluate();
  return {helper: helper.namespace, attributes: attributes.namespace};
}

const clone = value => JSON.parse(JSON.stringify(value));
const deepFreeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
  return value;
};
function reverseBattle(overrides = {}) {
  return {turn: 3, party: [{id: 'caster', endgameBossId: 'fixture', currentHp: 100}],
    enemies: [], ultimates358: {effects: [{kind: 'reverse', source: 'caster',
      targets: ['some-other-target'], until: 3}]}, ...overrides};
}

test('the existing attribute table remains the only source of matchup values', async () => {
  const {helper, attributes} = await load();
  const rows = [
    ['fire', 'ice', 1.25], ['ice', 'fire', .8],
    ['fire', 'fire', 1], ['fire', 'wind', 1],
    ['neutral', 'ice', 1], ['fire', 'neutral', 1],
    ['light', 'dark', 1.25], ['dark', 'light', 1.25],
    ['thunder', 'water', 1.25], ['water', 'thunder', .8],
    ['unknown', 'fire', 1], ['fire', 'unknown', 1],
  ];
  for (const [attack, defense, expected] of rows) {
    const base = attributes.attributeDamageMultiplier(attack, defense);
    assert.equal(base, expected, `${attack} -> ${defense}`);
    assert.equal(helper.effectiveHitAffinity620({}, {element: defense}, base, attack), expected);
  }
  for (const alias of ['nature', 'poison', 'FIRE']) {
    const canonical = attributes.canonicalAttribute(alias);
    for (const defense of attributes.ATTRIBUTE_ORDER) {
      const base = attributes.attributeDamageMultiplier(alias, defense);
      assert.equal(base, attributes.attributeDamageMultiplier(canonical, defense));
      assert.equal(helper.effectiveHitAffinity620({}, {element: defense}, base, alias), base);
    }
  }
});

test('notices use the exact approved text and suppress neutral or unknown values', async () => {
  const {helper} = await load();
  assert.deepEqual(clone(helper.damageAffinityNotice620(1.25)),
    {text: '属性有利 ×1.25', kind: 'advantage'});
  assert.deepEqual(clone(helper.damageAffinityNotice620(.8)),
    {text: '属性不利 ×0.80', kind: 'disadvantage'});
  for (const value of [1, 0, -1, 2, .64, 1.5625, NaN, Infinity, '1.25', null, undefined]) {
    assert.equal(helper.damageAffinityNotice620(value), null);
  }
});

test('active reversal flips both favorable and unfavorable attacks exactly once', async () => {
  const {helper} = await load(), b = reverseBattle();
  assert.equal(helper.effectiveHitAffinity620(b, {element: 'ice'}, 1.25, 'fire'), .8);
  assert.equal(helper.effectiveHitAffinity620(b, {element: 'fire'}, .8, 'ice'), 1.25);
  assert.equal(helper.effectiveHitAffinity620(b, {element: 'dark'}, 1.25, 'light'), .8);
  assert.equal(helper.effectiveHitAffinity620(b, {element: 'light'}, 1.25, 'dark'), .8);
  b.ultimates358.effects.push({...b.ultimates358.effects[0]});
  assert.equal(helper.effectiveHitAffinity620(b, {element: 'ice'}, 1.25, 'fire'), .8,
    'Multiple reverse effects do not stack; production checks matching(...).length.');
});

test('reverse activation matches inclusive turns, completion and exact round normalization', async () => {
  const {helper} = await load(), target = {element: 'ice'};
  for (const [label, effect, clock, expected] of [
    ['current turn', {until: 3}, {turn: 3}, .8],
    ['expired', {until: 2}, {turn: 3}, 1.25],
    ['future expiry', {until: 4}, {turn: 3}, .8],
    ['no expiry', {}, {turn: 3}, .8],
    ['null expiry', {until: null}, {turn: 3}, .8],
    ['completed', {until: 4, done: true}, {turn: 3}, 1.25],
    ['other effect', {kind: 'rage', until: 4}, {turn: 3}, 1.25],
    ['turn wins over round', {until: 3}, {turn: 3, round: 9}, .8],
    ['round fallback', {until: 3}, {turn: undefined, round: 4}, 1.25],
    ['fractional turn floors', {until: 3}, {turn: 3.9}, .8],
    ['zero turn becomes one', {until: 1}, {turn: 0, round: 9}, .8],
    ['invalid turn becomes one', {until: 1}, {turn: 'invalid'}, .8],
  ]) {
    const b = reverseBattle({...clock, ultimates358: {
      effects: [{kind: 'reverse', source: 'caster', ...effect}],
    }});
    assert.equal(helper.effectiveHitAffinity620(b, target, 1.25, 'fire'), expected, label);
  }
});

test('reverse is global and persists when its source is dead, missing or on another side', async () => {
  const {helper} = await load();
  for (const source of ['caster', 'missing', 'enemy']) {
    const b = reverseBattle({party: [{id: 'caster', endgameBossId: 'fixture', currentHp: 0}],
      enemies: [{id: 'enemy', hp: 0}],
      ultimates358: {effects: [{kind: 'reverse', source, targets: [], until: 3}]}});
    assert.equal(helper.effectiveHitAffinity620(b,
      {id: 'unlisted', side: 'unrelated', element: 'ice'}, 1.25, 'fire'), .8);
  }
});

test('reversal follows the production HP-interception routes and explicit direct-route override', async () => {
  const {helper} = await load(), target = {id: 'target', element: 'ice'};
  const noEndgame = reverseBattle({party: [{id: 'ordinary', currentHp: 100}]});
  assert.equal(helper.effectiveHitAffinity620(noEndgame, target, 1.25, 'fire'), 1.25);
  assert.equal(helper.effectiveHitAffinity620(noEndgame, target, 1.25, 'fire',
    {ultimateRouted: true}), .8);
  assert.equal(helper.effectiveHitAffinity620(reverseBattle(), target, 1.25, 'fire',
    {ultimateRouted: false}), 1.25);
  const online = reverseBattle({onlineMode: true});
  assert.equal(helper.effectiveHitAffinity620(online, target, 1.25, 'fire'), 1.25);
  assert.equal(helper.effectiveHitAffinity620(online, target, 1.25, 'fire',
    {ultimateRouted: true}), .8);
  for (const shape of [
    {party: [], enemies: [{id: 'boss', endgameBossId: 'fixture'}]},
    {party: undefined, players: {a: {id: 'boss', endgameBossId: 'fixture'}}},
    {party: [], boss: {id: 'boss', endgameBossId: 'fixture'}},
    {party: [], boss: {id: 'ordinary'}, minions: [{id: 'endgame', endgameBossId: 'fixture'}]},
  ]) {
    assert.equal(helper.effectiveHitAffinity620(reverseBattle(shape), target, 1.25, 'fire'), .8);
  }
  assert.equal(helper.effectiveHitAffinity620(reverseBattle({party: [], boss: {id: 'ordinary'},
    enemies: [{id: 'ignored', endgameBossId: 'fixture'}]}), target, 1.25, 'fire'), 1.25,
  'When boss exists, production uses boss/minions rather than enemies.');
  assert.equal(helper.effectiveHitAffinity620(reverseBattle({party: [],
    players: {a: {id: 'ignored', endgameBossId: 'fixture'}}}), target, 1.25, 'fire'), 1.25,
  'An explicitly present party takes precedence over players.');
});

test('reverse uses attribute, element and profile precedence; trialElement is not its target input', async () => {
  const {helper} = await load(), b = reverseBattle();
  b.ultimateProfiles358 = {target: {stats: {element: 'ice'}}, player: {stats: {element: 'fire'}}};
  assert.equal(helper.effectiveHitAffinity620(b, {id: 'target'}, 1.25, 'fire'), .8);
  assert.equal(helper.effectiveHitAffinity620(b, {id: 'target', element: 'fire'}, 1.25, 'fire'), 1.25);
  assert.equal(helper.effectiveHitAffinity620(b,
    {id: 'target', element: 'fire', attribute: 'ice'}, 1.25, 'fire'), .8);
  assert.equal(helper.effectiveHitAffinity620(b,
    {id: 'target', playerId: 'player'}, .8, 'ice'), 1.25);
  assert.equal(helper.effectiveHitAffinity620(b, {id: 'absent'}, 1, 'fire'), 1);

  const mismatch = {id: 'target', trialElement: 'ice', element: 'water'};
  assert.equal(helper.effectiveHitAffinity620(b, mismatch, 1.25, 'fire'), 1,
    'The actual combined coefficient is 1.953125, so neither approved label is true.');
  assert.equal(helper.effectiveHitAffinity620(b, {element: 'ice'}, 1, 'fire'), 1,
    'Neutral initial affinity corrected by a different target field becomes .64, not .8.');
  assert.equal(helper.effectiveHitAffinity620(b, {element: 'ice'}, .8, 'fire'), 1,
    'A .512 combined coefficient must not be called ×0.80.');
});

test('aliases and per-target all-enemy hits retain their own effective matchup', async () => {
  const {helper, attributes} = await load(), b = reverseBattle();
  const targets = [{id: 'a', element: 'water'}, {id: 'b', element: 'earth'},
    {id: 'c', element: 'neutral'}];
  const values = targets.map(target => helper.effectiveHitAffinity620(b, target,
    attributes.attributeDamageMultiplier('thunder', target.element), 'thunder'));
  assert.deepEqual(values, [.8, 1.25, 1]);
  assert.deepEqual(values.map(value => helper.damageAffinityNotice620(value)?.kind ?? null),
    ['disadvantage', 'advantage', null]);
});

test('unknown coefficients or missing reversal inputs never invent an approved label', async () => {
  const {helper} = await load(), b = reverseBattle(), target = {element: 'ice'};
  for (const value of [NaN, Infinity, -Infinity, 0, -1, '1.25', undefined, null, 1.953125]) {
    assert.equal(helper.effectiveHitAffinity620(b, target, value, 'fire'), 1);
  }
  assert.equal(helper.effectiveHitAffinity620(b, target, 1.25), 1);
  assert.equal(helper.effectiveHitAffinity620(b, null, 1.25, 'fire'), 1);
  assert.equal(helper.effectiveHitAffinity620(b, target, 1.25 + 1e-12, 'fire'), .8);
  assert.equal(helper.effectiveHitAffinity620(b, target, 1.25 + 1e-6, 'fire'), 1);
});

test('captured metadata is synchronous, read-only and stays valid after hit-side effect mutations', async () => {
  const {helper} = await load();
  const b = reverseBattle(), target = {id: 'target', element: 'ice', hp: 100};
  const before = clone({b, target});
  const captured = helper.effectiveHitAffinity620(deepFreeze(b), deepFreeze(target), 1.25, 'fire');
  assert.equal(captured, .8);
  assert.equal(typeof captured, 'number');
  assert.deepEqual(clone({b, target}), before);
  const changedAfterHit = clone(b);
  changedAfterHit.ultimates358.effects[0].done = true;
  assert.equal(helper.effectiveHitAffinity620(changedAfterHit, target, 1.25, 'fire'), 1.25);
  assert.equal(helper.damageAffinityNotice620(captured).text, '属性不利 ×0.80');
  assert.doesNotMatch(helperSource, /\b(?:async|await)\b|Math\.random\s*\(/);
});
