import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadNativeRuntime, runNativeBattle} from '../tools/build631/native-harness.mjs';
import {fixtureState} from '../tools/build631/fixture.mjs';
import {representativeResults, tacticsComparison, trainingComparison} from '../tools/build631/compare.mjs';

const runtime = await loadNativeRuntime();
const oldCheckpoint = JSON.parse(fs.readFileSync(new URL('../tools/build631/fixtures/build630-battle.json', import.meta.url), 'utf8'));
let representative;

test('native ordinary encounters run through equipment, circles, formations and real actions at 5/40/60/80F', async () => {
  representative = await representativeResults(runtime);
  assert.deepEqual(representative.map(r => r.floor), [5, 40, 60, 80]);
  for (const r of representative) {
    assert.equal(r.initial.combatRules631, 631, `${r.name}: new battle rules selected`);
    assert.notEqual(r.outcome, 'round-cap', `${r.name}: bounded acceptance fixture must settle`);
    assert.ok(r.metrics.allyActions > 0);
    assert.ok(Number.isFinite(r.hpConsumedRate));
    for (const u of [...r.initial.party, ...r.initial.enemies]) assert.ok(u.hp > 0 && u.atk > 0 && u.spd > 0);
    for (const e of r.initial.enemies) assert.equal(e.build631?.version, 631);
    if (r.floor >= 40) assert.ok(r.initial.party.every(u => u.circle && u.circle !== 'none'));
  }
});

test('same fixture and seed reproduce the native outcome without identity/time affecting combat', async () => {
  const result = await runNativeBattle(runtime, {floor: 40, seed: 631, makeState: fixtureState({floor: 40}), maxRounds: 20});
  const original = representative.find(r => r.floor === 40);
  for (const key of ['outcome', 'rounds', 'enemyFingerprint', 'hpConsumedRate']) assert.equal(result[key], original[key], key);
  assert.deepEqual(result.metrics, original.metrics);
});

test('counter preparation keeps enemy and growth budget fixed and uses legal native skills/equipment', async () => {
  let reversals = 0;
  let first;
  for (const seed of [631, 632, 633]) {
    const comparison = await tacticsComparison(runtime, seed);
    const {unprepared, prepared, partyLevel, enemyLevel} = comparison;
    first ??= comparison;
    assert.equal(unprepared.enemyFingerprint, prepared.enemyFingerprint, `seed ${seed}: fixed opponent`);
    assert.equal(unprepared.initial.equipmentBudgetFingerprint, prepared.initial.equipmentBudgetFingerprint, `seed ${seed}: equal equipment rarity/level/plus/affix budget`);
    assert.ok(partyLevel < enemyLevel);
    assert.deepEqual(unprepared.initial.party.map(u => [u.speciesId, u.level, u.circle]), prepared.initial.party.map(u => [u.speciesId, u.level, u.circle]));
    assert.notDeepEqual(unprepared.initial.party.map(u => [u.atk, u.matk]), prepared.initial.party.map(u => [u.atk, u.matk]));
    assert.equal(prepared.outcome, 'win', `seed ${seed}: the lower-level prepared fixture must win`);
    if (unprepared.outcome === 'loss') reversals++;
  }
  assert.ok(reversals > 0, 'At least one matched seed changes an actual defeat into victory; round caps are not counted as defeats');
  const repeated = await tacticsComparison(runtime, 631);
  for (const side of ['unprepared', 'prepared']) {
    for (const key of ['enemyFingerprint', 'outcome', 'rounds', 'hpConsumedRate', 'metrics']) assert.deepEqual(repeated[side][key], first[side][key], `Other fixtures must not alter ${side}/${key}`);
  }
});

test('legal equipment training improves native stats without enemy power tracking the party', async () => {
  const {before, after} = await trainingComparison(runtime);
  assert.equal(before.enemyFingerprint, after.enemyFingerprint);
  before.initial.party.forEach((u, i) => {
    assert.ok(after.initial.party[i].hp > u.hp);
    assert.ok(after.initial.party[i].atk > u.atk || after.initial.party[i].matk > u.matk);
  });
  assert.notEqual(after.outcome, 'round-cap');
  assert.ok(after.rounds < before.rounds || after.hpConsumedRate < before.hpConsumedRate, 'Training reduces rounds or HP consumption for this fixed case');
});

test('a captured Build630 checkpoint resumes unchanged under new runtime without receiving 631 gear or rules', async () => {
  assert.equal(oldCheckpoint.source, 'fd183ec5420ca50986de37e859c9dfc65a779fa27cb11f819423682503892da6');
  const result = await runNativeBattle(runtime, {floor: 40, seed: 631, savedState: oldCheckpoint.state, maxRounds: 20});
  assert.equal(result.initial.combatRules631, null);
  assert.ok(result.initial.enemies.every(e => !e.build631));
  for (const [i, e] of result.initial.enemies.entries()) {
    const saved = oldCheckpoint.state.activeBattle.enemies[i];
    for (const key of ['atk', 'matk', 'def', 'mdef', 'spd']) assert.equal(e[key], saved[key], `${i}/${key}`);
    assert.equal(e.hp, saved.maxHp);
    assert.equal(e.currentHp, saved.hp);
  }
  assert.equal(result.outcome, 'win');
  assert.equal(result.rounds, 5);
  assert.equal(result.metrics.enemyEffectiveActions, 7);
  assert.equal(result.hpConsumedRate, 0.4156021332010418);
});

test('new checkpoint carries the rule version and resumes without double applying formation or gear', async () => {
  const continuous = representative.find(r => r.floor === 40);
  const resumed = await runNativeBattle(runtime, {floor: 40, seed: 631, makeState: fixtureState({floor: 40}), maxRounds: 20, resumeAt: 1});
  assert.equal(resumed.resumed?.combatRules631, 631);
  assert.ok(resumed.resumed.versions.every(v => v === 631));
  for (const key of ['outcome', 'rounds', 'enemyFingerprint', 'hpConsumedRate']) assert.equal(resumed[key], continuous[key], key);
});
