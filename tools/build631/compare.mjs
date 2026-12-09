import fs from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {loadNativeRuntime, runNativeBattle, hash, FIXTURE_TIME} from './native-harness.mjs';
import {fixtureState, SCREENSHOT_PARTY, PROGRESSION_PARTY} from './fixture.mjs';

export const REPRESENTATIVE_CASES = [
  {name: 'early-5', floor: 5, level: 50},
  {name: 'middle-40', floor: 40, level: 400},
  {name: 'screenshot-species-60', floor: 60, level: 600, partyIds: SCREENSHOT_PARTY},
  {name: 'screenshot-species-80', floor: 80, level: 800, partyIds: SCREENSHOT_PARTY},
];

export function authoredNormalEntries(speciesIds, floor) {
  return context => speciesIds.map(speciesId => context.prepareEnemyEntry({speciesId, level: context.enemyLevelForFloor(floor), boss: false, ordinaryEncounter631: true}, floor, {economyFloor: context.campaignFloorToLegacyFloor(floor)}));
}

export async function representativeResults(runtime) {
  const rows = [];
  for (const entry of REPRESENTATIVE_CASES) rows.push({name: entry.name,
    configuration: {partyIds: entry.partyIds ?? PROGRESSION_PARTY, monsterLevel: entry.level, monsterPlus: 0, affection: 0, equipment: {rarity: 'SR', level: entry.level, plus: 2, count: 24, affixes: 'empty to isolate progression'}, skills: 'native recommendedSkillLoadout', circles: entry.floor >= 40 ? {ids: ['aegis', 'mana_reversal', 'opening_rite', 'last_life'], level: 1} : false},
    ...await runNativeBattle(runtime, {floor: entry.floor, seed: 631, makeState: fixtureState(entry), maxRounds: 20})});
  return rows;
}

export async function tacticsComparison(runtime, seed = 631) {
  const floor = 60, level = 540;
  const options = {floor, seed, maxRounds: 20, entries: authoredNormalEntries(['frost_dryad', 'snow_leopard', 'aurora_mantis', 'king_slime'], floor)};
  const common = {floor, level, gearLevel: 600, gearPlus: 2, rarity: 'SSR', affixes: 'rolled', partyIds: ['lava_tortoise', 'flame_lion', 'storm_djinn', 'grave_bishop']};
  const unprepared = await runNativeBattle(runtime, {...options, makeState: fixtureState({...common, skills: 'single-target', weaponPlan: 'physical'})});
  const prepared = await runNativeBattle(runtime, {...options, makeState: fixtureState({...common, skills: 'recommended', weaponPlan: 'role', iceCounter: true})});
  return {seed, enemyLevel: floor * 10, partyLevel: level,
    configuration: {partyIds: common.partyIds, enemySpeciesIds: ['frost_dryad', 'snow_leopard', 'aurora_mantis', 'king_slime'], speciesRarity: 'SR on both sides', equipment: {rarity: 'SSR', level: 600, plus: 2, count: 24, affixes: 'native seeded rolls; exact identity/value/quality equality asserted'}, circles: {ids: ['aegis', 'mana_reversal', 'opening_rite', 'last_life'], level: 1}, before: {weapons: 'physical on every role', armorSupport: '守護者の外套', skills: 'native single-target attacks'}, after: {weapons: 'native physical or magical bases according to role', armorSupport: '氷竜外套', skills: 'native recommendedSkillLoadout'}},
    note: 'Both sides use SR species. Same party species/levels, SSR gear levels/plus, rolled affix identities/values/quality, circles and enemy seed. Preparation changes role-appropriate weapon/armour bases, ice-resistant cloak and equipped native skills.', unprepared, prepared};
}

export async function trainingComparison(runtime, seed = 631) {
  const common = {floor: 40, seed, maxRounds: 20};
  const before = await runNativeBattle(runtime, {...common, makeState: fixtureState({floor: 40, gearLevel: 400, gearPlus: 2})});
  const after = await runNativeBattle(runtime, {...common, makeState: fixtureState({floor: 40, gearLevel: 800, gearPlus: 10})});
  return {seed, note: 'Same party/skills/circles and enemy seed; legally equipable gear Lv400/+2 -> Lv800/+10 at monster Lv400.', before, after};
}

export async function comparisonReport(runtime) {
  const tactics = [];
  for (const seed of [631, 632, 633]) tactics.push(await tacticsComparison(runtime, seed));
  const representative = await representativeResults(runtime);
  const training = await trainingComparison(runtime);
  const isolatedAgain = await tacticsComparison(runtime, 631);
  for (const side of ['unprepared', 'prepared']) {
    for (const key of ['enemyFingerprint', 'outcome', 'rounds', 'hpConsumedRate', 'metrics']) assert.deepEqual(isolatedAgain[side][key], tactics[0][side][key], `Order-independent native comparison: ${side}/${key}`);
  }
  const legacy = JSON.parse(fs.readFileSync(new URL('./fixtures/build630-battle.json', import.meta.url), 'utf8'));
  const initialStress = JSON.parse(fs.readFileSync(new URL('./fixtures/build631-initial-stress.json', import.meta.url), 'utf8'));
  const baseline = JSON.parse(fs.readFileSync(new URL('./fixtures/build630-summary.json', import.meta.url), 'utf8'));
  return {scope: 'Constructed fixtures only; not player-save telemetry or a win-rate estimate. Ordinary 2–4 rounds is a provisional target, not a measured population claim.',
    method: {
      runtime: 'Current main.js top-level functions and required constants are extracted with Acorn at invocation. All native ES module imports use the selected source root. No stored source offsets, artificial enemy HP/power multiplier, or fixed critical chance.',
      deterministicInputs: {clock: FIXTURE_TIME, clockChoice: 'Fixed in advance; not searched or chosen to obtain desired outcomes.', uuid: 'Per-context UUID stream keyed by seed and a monotonically increasing counter.', note: 'Native main enemy IDs include Date.now; fixing that clock is required because AI tie-breaks hash actor/target IDs. Enemy IDs are included in matched fingerprints.'},
      realPaths: ['SaveService default schema', 'createMonster', 'createEquipment and assignEquipmentToSubslot', 'normalizeEquipmentState', 'createMagicCircleInstance and equipMagicCircle', 'randomEnemyGroup / authored species through prepareEnemyEntry', 'startBattle / makeBattleEnemy', 'continueBattleFlow / command / enemyTurn / endRound', 'saveBattleCheckpoint / resumeSavedBattle'],
      boundaries: ['DOM, sound, animations and delays are suppressed.', 'Combat tail calls are driven one action at a time for measurement.', 'State persistence stays in memory. Victory/defeat stop before rewards and navigation.'],
      metrics: {
        rounds: 'Round in which victory/defeat occurs, or the 20-round observation cap. A round cap is not a defeat.',
        hpConsumedRate: 'Net party HP missing at stop divided by initial total maximum HP; zero may include damage followed by healing. Shields are separate.',
        damageTaken: 'Sum of party HP decreases between native action boundaries; same-action healing can offset damage in this measure.',
        enemyActions: 'Number of native enemyTurn executions.',
        enemyEffectiveActions: 'Enemy turns with observed changes in HP, party MP, guard/charge, statuses/effects or circle shields. Includes native reactions/round-end effects within that action boundary; not a count of damaging hits.',
        firstRoundDeaths: 'Number of alive-to-KO transitions observed at action boundaries during round one.'
      },
      limits: ['No actual player save was available; rarity, equipment, skill choices and circles are declared fixtures.', 'Three matched tactic seeds demonstrate these outcomes only; they do not estimate general win rates or guarantee every lower-level party can win.', 'The tactic preparation changes several legal equipment/skill choices together, so this is not an isolated estimate of the ice cloak effect.', 'The old N/R-vs-SSR failures are retained as initialStress rather than discarded.', 'This gate covers normal offline combat and checkpoint continuation. It is not an online/PvP/boss balance or UI acceptance suite.'],
      fixtureSourceHashes: Object.fromEntries(['native-harness.mjs', 'fixture.mjs', 'compare.mjs'].map(name => [name, hash(fs.readFileSync(new URL(name, import.meta.url), 'utf8'))]))
    },
    baseline, initialStress,
    reproducibility: {seed: 631, passed: true, check: 'Tactic case run before and after the other tactic seeds, four floor cases and training. Identical enemy IDs/fingerprints, outcomes, rounds, HP consumption and action metrics asserted.'},
    source: runtime.identity, representative, tactics, training,
    legacy: await runNativeBattle(runtime, {floor: 40, seed: 631, savedState: legacy.state, maxRounds: 20})};
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const index = process.argv.indexOf('--source-root');
  const runtime = await loadNativeRuntime(index < 0 ? undefined : process.argv[index + 1]);
  console.log(JSON.stringify(await comparisonReport(runtime), null, 2));
}
