// Run: node --experimental-vm-modules --test tests/build619-manual-trial.test.mjs
// The production Trial module is evaluated unchanged. Only its two catalog
// imports are stubbed; no combat implementation or unknown import is mocked.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as vm from 'node:vm';

assert.equal(typeof vm.SourceTextModule, 'function',
  'Run this test with node --experimental-vm-modules --test');

const sourceUrl = new URL('../src/battle/TrialAdaptation415.js', import.meta.url);
const source = await readFile(sourceUrl, 'utf8');
const catalog = Object.freeze({
  fixture_attack: Object.freeze({role: 'attacker'}),
  fixture_mage: Object.freeze({role: 'mage'}),
  fixture_healer: Object.freeze({role: 'healer'}),
  fixture_tank: Object.freeze({role: 'tank'}),
  fixture_abyss: Object.freeze({role: 'attacker'}),
  fixture_ten_god: Object.freeze({role: 'healer'}),
});
const endgameIds = new Set(['fixture_abyss', 'fixture_ten_god']);
const clone = value => JSON.parse(JSON.stringify(value));
const equalData = (actual, expected, message) =>
  assert.deepEqual(clone(actual), clone(expected), message);

// Build618 save-format fixtures. These are compatibility expectations, not
// balancing targets for new encounters, and do not depend on git history.
const legacyRates = Object.freeze({
  projection50: {hp: 96, atk: 54, matk: 54, def: 48, mdef: 48, spd: 9},
  projection100: {hp: 204, atk: 111, matk: 111, def: 104, mdef: 104, spd: 17},
  manifest50: {hp: 1024, atk: 549, matk: 549, def: 523, mdef: 523, spd: 82},
  manifest100: {hp: 75428, atk: 40506, matk: 40506, def: 38551, mdef: 38551, spd: 5953},
});

async function loadTrial(moduleSource = source) {
  const context = vm.createContext({});
  const module = new vm.SourceTextModule(moduleSource, {
    context,
    identifier: sourceUrl.href,
    importModuleDynamically(specifier) {
      throw new Error(`Unexpected dynamic import: ${specifier}`);
    },
  });
  await module.link(specifier => {
    if (specifier === '../data/species.js') {
      return new vm.SyntheticModule(['SPECIES'], function () {
        this.setExport('SPECIES', catalog);
      }, {context});
    }
    if (specifier === '../data/endgameCharacters.js') {
      return new vm.SyntheticModule(['endgameCharacter'], function () {
        this.setExport('endgameCharacter', id =>
          endgameIds.has(id) ? {id} : null);
      }, {context});
    }
    throw new Error(`Unexpected Trial import: ${specifier}`);
  });
  await module.evaluate();
  return module.namespace;
}

function unit(id, speciesId = 'fixture_attack', level = 300) {
  const scale = level === 10000 ? 30 : 1;
  const baseStats = {
    hp: 10000 * scale, atk: 1000 * scale, matk: 900 * scale,
    def: 500 * scale, mdef: 480 * scale, spd: 300 * scale,
    mp: 180, crit: 14, evasion: 5, accuracy: 98,
  };
  return {id, speciesId, level, baseStats, currentHp: baseStats.hp,
    maxHp: baseStats.hp, _maxHp: baseStats.hp, currentMp: 117};
}

function party(level = 300) {
  return [unit('attack', 'fixture_attack', level),
    unit('mage', 'fixture_mage', level),
    unit('healer', 'fixture_healer', level),
    unit('tank', 'fixture_tank', level)];
}

function manualBattle(tier, members = party()) {
  return {battleId: 'fixture-battle', party: members, enemies: [], turn: 3,
    manualEndgameChallenge: true, specialBattleType: 'emergency',
    preludeChoiceId: tier, balanceFloor415: 100, floor: 100};
}

const statsFor = api => u => api.projectTrialStats415({...u.baseStats}, u);
const projected = (base, rates) => ({...base,
  ...Object.fromEntries(Object.entries(rates).map(([field, factor]) =>
    [field, Math.floor(base[field] * factor)]))});

function legacyBattle(tier, level = 300) {
  const b = manualBattle(tier, party(level));
  const fractions = [0.375, 0.5, 0.125, 1];
  b.trialAdaptation415 = {version: 1, tier, units: {}};
  for (const [i, u] of b.party.entries()) {
    u.currentHp = Math.round(u.baseStats.hp * fractions[i]);
    b.trialAdaptation415.units[u.id] = {
      hp: Math.floor(u.baseStats.hp * legacyRates[tier].hp * fractions[i]),
    };
  }
  return b;
}

function assertUnbound(api, b, stats, message) {
  assert.equal(api.trialTier415(b), null, message);
  assert.equal(api.prepareTrial415(b, stats), false, message);
  assert.equal(api.snapshotTrial415(b), null, message);
  assert.equal(api.battleAdaptationDescription415(b), '', message);
  for (const u of b.party) {
    equalData(stats(u), u.baseStats, message);
    assert.equal(api.appliedTrial419(b, u), null, message);
    assert.equal(Object.hasOwn(u, 'toJSON'), false, message);
  }
}

test('the isolated loader rejects an unexpected production dependency', async () => {
  await assert.rejects(loadTrial("import './unexpected.js';\n" + source),
    /Unexpected Trial import/);
});

for (const tier of Object.keys(legacyRates)) {
  for (const level of [300, 10000]) {
    test(`new ${tier}, Lv${level}: no adaptation or tactical fallback`, async () => {
      const api = await loadTrial(), stats = statsFor(api);
      const b = manualBattle(tier, party(level));
      assert.equal(api.chapterPreparationReady415(b), true,
        'The fixture must satisfy the ordinary role condition to catch fallback.');
      const before = clone(b);
      assertUnbound(api, b, stats, `${tier} / Lv${level}`);
      assertUnbound(api, b, stats, 'Repeated preparation stays disabled.');
      equalData(b, before, 'A new fight must not acquire a legacy marker or lose HP/MP.');

      const saved = clone({...b, trialAdaptation415: api.snapshotTrial415(b)});
      const reloadedApi = await loadTrial();
      assertUnbound(reloadedApi, saved, statsFor(reloadedApi),
        'Saving and reloading a new fight must not re-enable the old system.');
    });
  }

  test(`legacy ${tier}: bind, repeat, serialize, reload and cleanup preserve HP`, async () => {
    const api = await loadTrial(), stats = statsFor(api), b = legacyBattle(tier);
    const naturalHp = b.party.map(u => u.currentHp);
    const battleHp = clone(b.trialAdaptation415.units);
    equalData(api.trialTier415(b), legacyRates[tier]);
    assert.equal(api.prepareTrial415(b, stats), true);
    for (const u of b.party) {
      equalData(stats(u), projected(u.baseStats, legacyRates[tier]));
      assert.equal(u.currentHp, battleHp[u.id].hp);
      equalData(api.appliedTrial419(b, u),
        {naturalHp: u.baseStats.hp, rates: legacyRates[tier]});
    }

    const firstStats = b.party.map(stats), firstHp = b.party.map(u => u.currentHp);
    api.prepareTrial415(b, stats);
    equalData(b.party.map(stats), firstStats, 'Repeated rendering must not multiply twice.');
    assert.deepEqual(b.party.map(u => u.currentHp), firstHp);
    const checkpoint = clone(api.snapshotTrial415(b));
    const savedParty = clone(b.party);
    for (const [i, u] of savedParty.entries()) {
      assert.equal(u.currentHp, naturalHp[i], 'The roster save uses the natural HP scale.');
      assert.equal(u.maxHp, u.baseStats.hp);
      assert.equal(u._maxHp, u.baseStats.hp);
      assert.equal(u.currentMp, 117);
      assert.equal(Object.hasOwn(u, 'toJSON'), false);
    }
    equalData(checkpoint.units, battleHp);
    api.cleanupTrial415(b);
    api.cleanupTrial415(b);
    for (const [i, u] of b.party.entries()) {
      equalData(stats(u), u.baseStats);
      assert.equal(u.currentHp, naturalHp[i]);
      assert.equal(api.appliedTrial419(b, u), null);
      assert.equal(Object.hasOwn(u, 'toJSON'), false);
    }

    const resumedApi = await loadTrial(), resumedStats = statsFor(resumedApi);
    const resumed = {...manualBattle(tier, savedParty), trialAdaptation415: checkpoint};
    assert.equal(resumedApi.prepareTrial415(resumed, resumedStats), true);
    for (const [i, u] of resumed.party.entries()) {
      assert.equal(u.currentHp, firstHp[i]);
      equalData(resumedStats(u), firstStats[i]);
    }
    equalData(resumedApi.snapshotTrial415(resumed), checkpoint,
      'The same old fight remains resumable after another checkpoint.');
    resumedApi.cleanupTrial415(resumed);
    const next = manualBattle(tier, resumed.party);
    assertUnbound(resumedApi, next, resumedStats,
      'Reusing the same monsters in a new battle must not retain a binding.');
    assert.deepEqual(next.party.map(u => u.currentHp), naturalHp);
  });
}

test('invalid, empty, mismatched and unrelated legacy snapshots fail closed', async () => {
  const api = await loadTrial(), stats = statsFor(api);
  const validUnit = {attack: {hp: 1000}};
  const invalid = [
    ['absent', undefined], ['null', null],
    ['empty units', {version: 1, tier: 'manifest100', units: {}}],
    ['missing units', {version: 1, tier: 'manifest100'}],
    ['units array', {version: 1, tier: 'manifest100', units: []}],
    ['units string', {version: 1, tier: 'manifest100', units: 'attack'}],
    ['wrong tier', {version: 1, tier: 'projection50', units: validUnit}],
    ['wrong version', {version: 2, tier: 'manifest100', units: validUnit}],
    ['string version', {version: '1', tier: 'manifest100', units: validUnit}],
    ['missing version', {tier: 'manifest100', units: validUnit}],
    ['not in party', {version: 1, tier: 'manifest100', units: {other: {hp: 1000}}}],
    ['inherited unit', {version: 1, tier: 'manifest100', units: Object.create(validUnit)}],
    ...[NaN, Infinity, -Infinity, -1, '1000', null, undefined].map(hp =>
      [`invalid HP ${String(hp)}`, {version: 1, tier: 'manifest100', units: {attack: {hp}}}]),
    ['missing HP', {version: 1, tier: 'manifest100', units: {attack: {}}}],
  ];
  for (const [label, snapshot] of invalid) {
    const b = {...manualBattle('manifest100'), trialAdaptation415: snapshot};
    assertUnbound(api, b, stats, label);
  }
  for (const tier of ['unknown', 'constructor', 'toString', '__proto__']) {
    const b = {...manualBattle(tier),
      trialAdaptation415: {version: 1, tier, units: validUnit}};
    assertUnbound(api, b, stats, `Unknown or inherited tier: ${tier}`);
  }
});

test('legacy zero HP stays dead, while a living one-HP unit survives cleanup rounding', async () => {
  const api = await loadTrial(), stats = statsFor(api);
  for (const oldHp of [0, 1]) {
    const member = unit('attack'), b = manualBattle('manifest100', [member]);
    member.currentHp = oldHp === 0 ? 0 : 1;
    b.trialAdaptation415 = {version: 1, tier: 'manifest100', units: {attack: {hp: oldHp}}};
    assert.equal(api.prepareTrial415(b, stats), true);
    assert.equal(member.currentHp, oldHp);
    assert.equal(api.snapshotTrial415(b).units.attack.hp, oldHp);
    assert.equal(clone(member).currentHp, oldHp);
    api.cleanupTrial415(b);
    assert.equal(member.currentHp, oldHp);
    equalData(stats(member), member.baseStats);
  }
});

test('legacy compatibility leaves saved Singles, shields and ultimate state intact', async () => {
  const api = await loadTrial(), stats = statsFor(api), b = legacyBattle('manifest100');
  Object.assign(b, {
    singleTraits410: {version: 1, ready: true, entries: {
      '["ally","attack"]': {id: 'attack', speciesId: 'fixture_attack',
        raw: projected(b.party[0].baseStats, legacyRates.manifest100), maxHp: 754280000},
    }, shields: {'["ally","attack"]': {amount: 60000000, expires: 4}}},
    chapterTwoAbilities408: {version: 1, meters: {'death-absorb': 2}},
    heroShields348: {attack: 150000000}, heroShieldMaxima378: {attack: 200000000},
    circleShields: {mage: 100000000}, signatureShields: {healer: 30000000},
    ultimates358: {version: 1, effects: [{kind: 'furnace', source: 'enemy', stored: 50000000}]},
  });
  const keys = ['singleTraits410', 'chapterTwoAbilities408', 'heroShields348',
    'heroShieldMaxima378', 'circleShields', 'signatureShields', 'ultimates358'];
  const before = clone(Object.fromEntries(keys.map(k => [k, b[k]])));
  assert.equal(api.prepareTrial415(b, stats), true);
  api.snapshotTrial415(b);
  api.prepareTrial415(b, stats);
  equalData(Object.fromEntries(keys.map(k => [k, b[k]])), before);
  api.cleanupTrial415(b);
  equalData(Object.fromEntries(keys.map(k => [k, b[k]])), before);
});

const unchangedModes = [
  ['ordinary floor 1', {floor: 1}, {hp: 1, atk: 1, matk: 1, def: 1, mdef: 1, spd: 1}],
  ['ordinary floor 100', {floor: 100}, {hp: 3, atk: 2, matk: 2, def: 1.5, mdef: 1.5, spd: 2}],
  ['automatic emergency', {specialBattleType: 'emergency', floor: 100},
    {hp: 3, atk: 2, matk: 2, def: 1.5, mdef: 1.5, spd: 2}],
  ['team stage 1', {specialBattleType: 'team', specialTeamStage: 1},
    {hp: 12, atk: 8, matk: 8, def: 6, mdef: 6, spd: 16}],
  ['team stage 65', {specialBattleType: 'team', specialTeamStage: 65},
    {hp: 21, atk: 14, matk: 14, def: 8, mdef: 8, spd: 22}],
  ['team stage 90', {specialBattleType: 'team', specialTeamStage: 90},
    {hp: 30, atk: 20, matk: 20, def: 10, mdef: 10, spd: 28}],
  ['royal', {specialBattleType: 'campaignFinal'},
    {hp: 24, atk: 12, matk: 12, def: 8, mdef: 8, spd: 16}],
  ['gauntlet before final group', {specialBattleType: 'gauntlet', specialTrialNumber: 90, floor: 100},
    {hp: 3, atk: 2, matk: 2, def: 1.5, mdef: 1.5, spd: 2}],
  ['gauntlet final group', {specialBattleType: 'gauntlet', specialTrialNumber: 91},
    {hp: 80, atk: 64, matk: 64, def: 24, mdef: 24, spd: 16}],
  ['saved chapter', {specialBattleType: 'chapterTwo',
    trialAdaptation415: {version: 1, tier: 'chapterTwo', units: {}}},
    {hp: 28, atk: 12, matk: 12, def: 8, mdef: 8, spd: 16}],
  ['saved elite chapter', {specialBattleType: 'chapterTwo', chapterPreparationElite415: 3,
    trialAdaptation415: {version: 1, tier: 'chapterTwo', units: {}}},
    {hp: 70, atk: 30, matk: 30, def: 20, mdef: 20, spd: 40}],
  ['saved vault chapter', {specialBattleType: 'chapterTwo', chapterPreparationVault415: true,
    trialAdaptation415: {version: 1, tier: 'chapterTwo', units: {}}},
    {hp: 42, atk: 18, matk: 18, def: 12, mdef: 12, spd: 24}],
];

for (const [label, options, expected] of unchangedModes) {
  test(`${label}: existing preparation is unchanged`, async () => {
    const api = await loadTrial(), stats = statsFor(api);
    const b = {party: party(), ...clone(options)};
    equalData(api.trialTier415(b), expected);
    assert.equal(api.prepareTrial415(b, stats), true);
    for (const u of b.party) equalData(stats(u), projected(u.baseStats, expected));
    api.cleanupTrial415(b);
    for (const u of b.party) equalData(stats(u), u.baseStats);
  });
}

test('ordinary preparation still requires three eligible units and both roles', async () => {
  const api = await loadTrial(), stats = statsFor(api);
  for (const members of [party().slice(0, 2),
    [unit('a'), unit('b'), unit('c')],
    [unit('a', 'fixture_healer'), unit('b', 'fixture_tank'), unit('c', 'fixture_healer')],
    [unit('a'), unit('b', 'fixture_healer'), unit('e', 'fixture_abyss')]]) {
    assertUnbound(api, {party: members, floor: 100}, stats);
  }
  const b = {party: party(), floor: 100, balanceFloor415: 36};
  assert.equal(api.trialTier415(b).hp, 1 + 70 / 99);
  assert.equal(api.trialTier415(b).atk, 1 + 35 / 99);
});

test('fresh chapter, mother and practice battles keep their existing exclusions', async () => {
  const api = await loadTrial(), stats = statsFor(api);
  for (const specialBattleType of ['chapterTwo', 'mother422', 'practice450']) {
    assertUnbound(api, {party: party(), specialBattleType, floor: 100}, stats);
  }
});

test('online, raid and PvP flags override even a valid legacy checkpoint', async () => {
  const api = await loadTrial(), stats = statsFor(api);
  const flags = [{onlineMode: true}, {pvp: true}, {raid: true}, {isPvp: true},
    {mode: 'online'}, {mode: 'raid'}, {mode: 'pvp'}];
  for (const flag of flags) {
    assertUnbound(api, {...legacyBattle('manifest100'), ...flag}, stats);
    assertUnbound(api, {party: party(), floor: 100, ...flag}, stats);
  }
});

test('Deep/Ten-God units are never boosted and cannot validate a legacy marker', async () => {
  const api = await loadTrial(), stats = statsFor(api);
  const excluded = [
    unit('abyss-species', 'fixture_abyss'),
    {...unit('ten-id'), endgameBossId: 'fixture_ten_god'},
    {...unit('abyss-faction'), faction: 'abyss'},
    {...unit('ten-faction'), faction: 'tenGod'},
    {...unit('abyss-endgame-faction'), endgameFaction: 'abyss'},
    {...unit('ten-endgame-faction'), endgameFaction: 'tenGod'},
  ];
  for (const u of excluded) assert.equal(api.trialEligible415(u), false);
  const b = legacyBattle('manifest100');
  b.party.push(...excluded);
  for (const u of excluded) b.trialAdaptation415.units[u.id] = {hp: u.currentHp};
  assert.equal(api.prepareTrial415(b, stats), true);
  for (const u of excluded) {
    equalData(stats(u), u.baseStats);
    assert.equal(api.appliedTrial419(b, u), null);
    assert.equal(api.snapshotTrial415(b).units[u.id], undefined);
  }
  api.cleanupTrial415(b);
  const onlyEndgame = manualBattle('manifest100', excluded);
  onlyEndgame.trialAdaptation415 = {version: 1, tier: 'manifest100',
    units: Object.fromEntries(excluded.map(u => [u.id, {hp: u.currentHp}]))};
  assertUnbound(api, onlyEndgame, stats);
});
