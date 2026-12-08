// Run: node --experimental-vm-modules --test tests/build620-hero-affinity.test.mjs
// The production HeroAlliance module runs unchanged. Catalog/resonance/lifecycle
// dependencies are fixed fixtures; the real attribute module supplies matchups.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as vm from 'node:vm';

assert.equal(typeof vm.SourceTextModule, 'function',
  'Run with node --experimental-vm-modules --test');
const sourceUrl = new URL('../src/core/HeroAllianceSystem.js', import.meta.url);
const source = await readFile(process.env.BUILD620_HERO_BASELINE ?? sourceUrl, 'utf8');
const attributeSource = await readFile(new URL('../src/data/attributes.js', import.meta.url), 'utf8');
const clone = value => JSON.parse(JSON.stringify(value));
const catalog = {
  myth_rion: {name: 'Fixture hero', element: 'dark', soloDamageRate: 1, authoredSkills: []},
};
const heroSpecies = id => id === 'myth_rion';
const profile = units => ({count: units.filter(u => heroSpecies(u.speciesId)).length,
  totalActions: 20, outgoingDamageRate: 1, damageReduction: 0});

async function loadHero() {
  const context = vm.createContext({});
  const module = new vm.SourceTextModule(source, {context, identifier: sourceUrl.href});
  const synthetic = exports => new vm.SyntheticModule(Object.keys(exports), function () {
    for (const [key, value] of Object.entries(exports)) this.setExport(key, value);
  }, {context});
  await module.link(specifier => {
    const path = specifier.split('?')[0];
    if (path === '../data/attributes.js')
      return new vm.SourceTextModule(attributeSource, {context});
    if (path === './HeroShieldDisplay.js') return synthetic({rememberShieldCapacity() {}});
    if (path === './HeroFortitudeSystem.js') return synthetic({tryHeroFortitude: () => false});
    if (path === './EndgameUltimateSystem.js') return synthetic({
      ultimateIsolated: () => false, ultimateExtraBlocked: () => false, afterUltimateOrdinary() {},
    });
    if (path === '../data/mythicSerialSpecies.js') return synthetic({MYTHIC_SERIAL_SPECIES: catalog});
    if (path === './HeroResonanceSystem.js') return synthetic({
      heroResonanceMembers: units => units.filter(u => heroSpecies(u.speciesId)),
      heroResonanceProfile: profile,
      isHeroResonanceSpecies: heroSpecies,
      scaleHeroResonanceSkill: skill => ({...skill, power: (skill.power ?? 1) * .7}),
    });
    throw new Error('Unexpected Hero import: ' + specifier);
  });
  await module.evaluate();
  return module.namespace;
}

function unit(id, element, ally = false) {
  const stats = {hp: 20000, atk: 280, matk: 360, def: 90, mdef: 65,
    spd: 60, crit: 19, evasion: 11};
  return {id, name: id, speciesId: ally ? 'myth_rion' : 'fixture_enemy',
    element, attribute: element, maxHp: stats.hp, maxMp: 100, currentMp: 100,
    [ally ? 'currentHp' : 'hp']: stats.hp, level: 10, stats};
}

async function fixture({seed = 12345, attackElement = 'fire', allEnemies = true,
  hits = 2, counter = false, followup = false, enemySide = false,
  adapter = true, adapt = null, guaranteedHit = false, evasion = null} = {}) {
  const api = await loadHero();
  const actor = unit('actor', 'dark', !enemySide);
  actor.speciesId = 'myth_rion';
  if (enemySide) {delete actor.currentHp; actor.hp = actor.maxHp;}
  const targets = ['ice', 'water', 'neutral'].map((element, i) =>
    unit('target-' + i, element, enemySide));
  // Hero uses element ahead of attribute and ignores trialElement. Do not
  // accidentally change that existing numerical precedence in a display fix.
  for (const target of targets) {
    target.attribute = 'light';
    target.trialElement = 'dark';
    if (evasion !== null) target.stats.evasion = evasion;
  }
  if (counter) targets[2].heroSignature348 =
    {id: 'hide-guardian', lowHpThreshold: 1, damageReduction: .25, counterPower: .45};
  const battle = {turn: 2, party: enemySide ? targets : [actor],
    enemies: enemySide ? [actor] : targets, guards: {}, allyEffects: {}, enemyEffects: {}};
  const events = [], calls = [];
  let state = seed >>> 0, draws = 0;
  const random = () => {draws++; state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296;};
  const env = {events, stats: target => target.stats, random};
  if (adapter) env.damage = (target, side, amount, options) => {
    const field = 'currentHp' in target ? 'currentHp' : 'hp', before = target[field];
    const captured = {targetId: target.id, sourceId: options.source.id, side, amount,
      cause: options.traitCause410, element: options.element,
      affinityMultiplier: options.affinityMultiplier, affinityElement: options.affinityElement,
      before};
    const override = adapt?.(target, options, battle);
    if (override !== undefined) options.affinityMultiplier = override;
    const absorbed = Math.min(target.shield ?? 0, amount);
    if (absorbed) target.shield -= absorbed;
    target[field] = Math.max(0, before - amount + absorbed);
    calls.push(captured);
    return before - target[field];
  };
  const skill = {id: 'fixture_skill', name: 'Fixture skill', type: 'attack',
    power: 1.35, mp: 8, cooldown: 2, element: attackElement, damageClass: 'magic',
    allEnemies, hits, guaranteedHit, effects: [{kind: 'defDown', value: .12, turns: 2, enemy: true}]};
  api.runHeroAllianceAction(battle, enemySide ? 'enemy' : 'ally', actor, skill, env,
    {followup, targetId: targets[0].id});
  return clone({battle, events, calls, draws});
}

function withoutDisplay(value) {
  return JSON.parse(JSON.stringify(value, (key, item) =>
    ['affinityMultiplier', 'affinityElement'].includes(key) ? undefined : item));
}
const snapshotHash = value => createHash('sha256')
  .update(JSON.stringify(withoutDisplay(value))).digest('hex');
const legacyCases = [
  {seed: 1}, {seed: 7, counter: true}, {seed: 4096, counter: true, hits: 4},
  {seed: 123456, followup: true}, {seed: 987654321, enemySide: true, counter: true},
  {seed: 99, adapter: false, counter: true}, {seed: 991, attackElement: 'light'},
  {seed: 711, attackElement: 'water', allEnemies: false, hits: 4},
];
// Captured from the unmodified Build619 HeroAllianceSystem (Git blob 5f7d902...).
const legacyHashes = [
  'f84ab6bb71c0d92e1a585e31ab99c5a2251b264eca06897919b03b97d9d5f510',
  '7e4271dab867c5584c8cd1d4104f328703a420bc8964ed5eaa6bf89f8fb50d74',
  '0333af0fd83817f7e5904c0e6001349f966a0394d909bfdeb0981d657815f3c1',
  '20c990142975b3b97c8d05e449d90260569426fab7166e9b012703d7903d1fd6',
  'af779f5564f2ffb3ee8416cadd9b3eafa4a0e728e9ae3df07d4ca1b82afd4a19',
  'fc0f57725530311ca635fd81e0e43c6d68449b52c8c79ff81ffcbb37e0322c2f',
  'a036fea33c4ae48d0c61a5150f5289bdf330a48f1818528a5d79dbbbd0b3631d',
  '3daddcebd50f0965251c41422e6ff7126458d8e9bf2494d8f0e4760322a029dd',
];

if (process.env.BUILD620_HERO_BASELINE) {
  console.log(JSON.stringify(await Promise.all(legacyCases.map(async options =>
    snapshotHash(await fixture(options))))));
} else {
  test('seeded damage, HP, MP, effects, event order and random draws match Build619', async () => {
    assert.equal(legacyHashes.length, legacyCases.length);
    for (let i = 0; i < legacyCases.length; i++)
      assert.equal(snapshotHash(await fixture(legacyCases[i])), legacyHashes[i], JSON.stringify(legacyCases[i]));
  });

  test('each hero hit uses the actual skill and target matchup, not permanent attributes', async () => {
    const result = await fixture({guaranteedHit: true, hits: 3});
    const expected = {'target-0': 1.25, 'target-1': .8, 'target-2': 1};
    const damage = result.events.filter(event => event.kind === 'damage');
    assert.equal(damage.length, 9);
    for (const event of damage) {
      assert.equal(event.affinityMultiplier, expected[event.targetId]);
      assert.equal(event.affinityElement, 'fire');
    }
  });

  test('adapter resolution is captured on its hit event and fixed guardian counters have no metadata', async () => {
    const result = await fixture({guaranteedHit: true, counter: true, adapt(target, options) {
      if (options.traitCause410 !== 'counter') return options.affinityMultiplier === 1.25 ? .8 : 1;
    }});
    const hits = result.events.filter(event => event.kind === 'damage' && event.label !== '守護反撃');
    assert.ok(hits.length > 0);
    for (const event of hits)
      assert.equal(event.affinityMultiplier, event.targetId === 'target-0' ? .8 : 1);
    const counters = result.events.filter(event => event.label === '守護反撃');
    assert.ok(counters.length > 0);
    for (const event of counters) {
      assert.equal(Object.hasOwn(event, 'affinityMultiplier'), false);
      assert.equal(Object.hasOwn(event, 'affinityElement'), false);
    }
    for (const call of result.calls.filter(call => call.cause === 'counter'))
      assert.equal(Object.hasOwn(call, 'affinityMultiplier'), false);
  });

  test('resonance and enemy-side hero hits retain per-hit metadata', async () => {
    for (const options of [{followup: true}, {enemySide: true}]) {
      const result = await fixture({...options, guaranteedHit: true});
      for (const event of result.events.filter(event => event.kind === 'damage'))
        assert.equal(event.affinityMultiplier, {'target-0': 1.25, 'target-1': .8, 'target-2': 1}[event.targetId]);
    }
  });

  test('miss events never inherit attribute metadata', async () => {
    const result = await fixture({seed: 1, evasion: 100, hits: 4});
    const misses = result.events.filter(event => event.kind === 'miss');
    assert.ok(misses.length > 0);
    for (const event of misses) assert.equal(Object.hasOwn(event, 'affinityMultiplier'), false);
  });
}

