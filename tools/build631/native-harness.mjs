// Acceptance fixture, not a player-save sample or a population win-rate model.
// Reuses Build430's AST/VM seam, but executes today's normal encounter, loadout,
// startBattle and action functions. No authored combat multiplier is replaced.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {fileURLToPath, pathToFileURL} from 'node:url';

const repository = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const acorn = {};
vm.runInNewContext(process.binding('natives')['internal/deps/acorn/acorn/dist/acorn'], {exports: acorn, module: {exports: acorn}});
const constants = new Set(['STANDARD_ENCOUNTER_SPECIES', 'ENEMY_EQUIPMENT_SUBSLOTS', 'POSITIVE_ENEMY_EFFECTS', 'RANDOM_SKILL_ELEMENTS', 'INVERTED_BATTLE_EFFECTS']);
const noop = () => {};
const asyncNoop = async () => {};
export const FIXTURE_TIME = '2026-12-09T00:00:00.000Z';
const storage = new Map();
globalThis.localStorage ??= {getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)), removeItem: k => storage.delete(k)};
export const hash = value => createHash('sha256').update(typeof value === 'string' ? value : JSON.stringify(value)).digest('hex');
export function rng(seed = 1) { return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296); }

export async function loadNativeRuntime(sourceRoot = repository) {
  const source = fs.readFileSync(path.join(sourceRoot, 'src/main.js'), 'utf8');
  const ast = acorn.parse(source, {ecmaVersion: 'latest', sourceType: 'module'});
  const imports = {}, parts = [], declared = [], dependencies = {};
  for (const node of ast.body) {
    if (node.type === 'ImportDeclaration') {
      const filename = path.resolve(sourceRoot, 'src', node.source.value.split('?')[0]);
      const module = await import(pathToFileURL(filename).href);
      dependencies[path.relative(sourceRoot, filename)] = hash(fs.readFileSync(filename, 'utf8'));
      for (const entry of node.specifiers) imports[entry.local.name] = entry.type === 'ImportNamespaceSpecifier' ? module : module[entry.imported?.name ?? 'default'];
    }
    if (node.type === 'FunctionDeclaration') { parts.push(source.slice(node.start, node.end)); declared.push(node.id.name); }
    if (node.type === 'VariableDeclaration') for (const declaration of node.declarations) {
      if (constants.has(declaration.id.name)) parts.push(`const ${source.slice(declaration.start, declaration.end)};`);
    }
  }
  for (const name of ['startBattle', 'randomEnemyGroup', 'normalizeEquipmentState', 'continueBattleFlow', 'resumeSavedBattle']) {
    if (!declared.includes(name)) throw new Error(`Native battle entry point disappeared: ${name}`);
  }
  // Boot defaults are loaded outside encounter/action RNG streams. Otherwise
  // the first fixture alone would spend random draws creating the starter.
  const defaultState = structuredClone(new imports.SaveService().state);
  return {imports, sourceRoot, defaultState, identity: {main: hash(source), dependencies}, script: new vm.Script(parts.join('\n'), {filename: 'native-main631.js'})};
}

export function createContext(runtime, state, seed) {
  const timers = [];
  const epoch = Date.parse(FIXTURE_TIME);
  class FixtureDate extends Date {
    constructor(...args) { super(...(args.length ? args : [epoch])); }
    static now() { return epoch; }
  }
  let uuidSequence = 0;
  const fixtureCrypto = {randomUUID: () => `00000631-${(seed >>> 0).toString(16).slice(-4).padStart(4, '0')}-4000-8000-${(++uuidSequence).toString(16).padStart(12, '0')}`};
  const document = {querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, addEventListener: noop};
  const context = {
    ...runtime.imports, console, Math, JSON, Number, String, Object, Array, Map, Set, WeakMap, Date: FixtureDate, Promise, Boolean,
    crypto: fixtureCrypto, structuredClone, localStorage: globalThis.localStorage,
    setTimeout: callback => (timers.push(callback), timers.length), clearTimeout: noop,
    save: {state, save: () => true}, battle: null, snapshot: null, game: null,
    app: {...document, insertAdjacentHTML: noop}, document, window: {}, history: {},
    audio: {music: noop, sfx: noop, stopMusic: noop, setScene: noop}, battleAudio: null,
    screen: 'battle', onlinePartyController: null, battleBiomePanelTimer: null,
    saveProtectionPaused621: false, activeEnemy: null, expeditionSaveTimer: null,
  };
  vm.createContext(context);
  runtime.script.runInContext(context);
  const native = Object.fromEntries(['continueBattleFlow', 'saveBattleCheckpoint', 'resumeSavedBattle'].map(name => [name, context[name]]));
  // Presentation and timing only; preparation, status, skills, equipment,
  // circles, target selection, MP, damage, rounds and checkpoint remain native.
  for (const name of ['wait', 'animateAttack', 'animateHit', 'animateDefeat', 'floatText', 'battleBanner', 'flushBattleRecoveries', 'flushMagicCircleEvents', 'showEquipmentAuthorityActivation', 'magicCircleActivationFx', 'flushSingleCues410', 'battleIntro']) context[name] = asyncNoop;
  for (const name of ['renderBattle', 'render', 'burstParticles', 'battleFlash', 'queueBattleRecovery', 'queueMagicCircleEvent', 'syncBattleHud', 'playBattleSound', 'queueEquipmentAuthorityCue', 'refreshOnlinePresence', 'showToast']) context[name] = noop;
  // Tail calls are driven one action at a time so the fixture can observe them.
  context.continueBattleFlow = asyncNoop;
  // Stop at victory/defeat, before reward settlement and screen navigation.
  context.win = async () => { context.battle.outcome = 'win'; context.battle.resultSettled = true; context.battle.busy = false; };
  context.lose = async () => { context.battle.outcome = 'loss'; context.battle.resultSettled = true; context.battle.busy = false; };
  return {context, native, timers};
}

const compactUnit = (u, i, imports, ally = false) => ({
  index: i, id: u.id, speciesId: u.speciesId, level: u.level,
  hp: ally ? imports.calculatedStats(u).hp : u.maxHp,
  currentHp: ally ? u.currentHp : u.hp,
  atk: ally ? imports.calculatedStats(u).atk : u.atk,
  matk: ally ? imports.calculatedStats(u).matk : u.matk,
  def: ally ? imports.calculatedStats(u).def : u.def,
  mdef: ally ? imports.calculatedStats(u).mdef : u.mdef,
  spd: ally ? imports.calculatedStats(u).spd : u.spd,
  crit: ally ? imports.calculatedStats(u).crit : u.crit,
  element: u.attribute ?? u.trialElement ?? u.element,
  circle: ally ? u.magicCircleId : u.enemyMagicCircle?.id,
  gearLevel: ally ? undefined : u.build631?.gearLevel ?? u.enemyEquipmentLevel,
  role631: u.build631?.role,
  build631: ally ? undefined : u.build631,
  gearEffects: ally ? undefined : {stats: u._equipmentStats, affixes: u._equipmentAffixes, series: u._seriesEffects},
});

export async function runNativeBattle(runtime, {makeState, floor = 60, seed = 631, encounterSeed = seed, actionSeed = seed,
  entries = null, forcedCount = null, roomAttribute = null, maxRounds = 12, resumeAt = 0,
  legacyResume = false, savedState = null, captureOnly = false, afterStart = null, trace = false} = {}) {
  const originalRandom = Math.random;
  Math.random = rng(seed);
  let b;
  try {
    const state = savedState ? {...structuredClone(runtime.defaultState), ...structuredClone(savedState)} : makeState(runtime.imports, runtime.defaultState);
    state.player.currentFloor = floor; state.player.maxFloor = Math.max(floor, state.player.maxFloor ?? 1); state.player.inRun = true;
    state.settings.autoBattle = true; state.settings.exploreAutoMode = 'off'; state.settings.contextualGuide = {disabled: true};
    const {context, native, timers} = createContext(runtime, state, seed);
    if (roomAttribute) context.game = {world: {currentAttribute: roomAttribute}};
    context.normalizeEquipmentState();
    if (savedState) {
      if (!native.resumeSavedBattle()) throw new Error('Existing native checkpoint was rejected');
    } else {
      for (const u of state.monsters) { u.currentHp = runtime.imports.calculatedStats(u).hp; u.currentMp = runtime.imports.maxMp(u); }
      Math.random = rng(encounterSeed);
      const encounter = typeof entries === 'function' ? entries(context) : entries ? structuredClone(entries) : context.randomEnemyGroup({forcedCount});
      context.startBattle(encounter);
    }
    while (timers.length) await timers.shift()();
    b = context.battle;
    if (!b?.party?.length || !b?.enemies?.length) throw new Error('Native startBattle did not create a fight');
    if (captureOnly) {
      native.saveBattleCheckpoint();
      return {fixture: 'native Build630 constructed checkpoint; no user data', source: runtime.identity.main, state: JSON.parse(JSON.stringify(state))};
    }
    const equipmentBudget = context.save.state.equipment.map(({id, slot, rarity, level, plus, affixes}) => ({id, slot, rarity, level, plus, affixes}));
    const initial = {party: b.party.map((u, i) => compactUnit(u, i, runtime.imports, true)), enemies: b.enemies.map((u, i) => compactUnit(u, i, runtime.imports)), combatRules631: b.combatRules631 ?? null, equipmentBudgetFingerprint: hash(equipmentBudget)};
    const initialMaximum = initial.party.reduce((sum, u) => sum + u.hp, 0);
    const metrics = {enemyActions: 0, enemyEffectiveActions: 0, allyActions: 0, firstRoundDeaths: 0, damageTaken: 0, healing: 0, enemyMpSpent: 0};
    const actions = [], rounds = [];
    const originalEnemyTurn = context.enemyTurn;
    context.enemyTurn = async (...args) => {
      const enemy = runtime.imports.currentEnemy(b), before = snapshotBattle(b);
      const mp = enemy?.currentMp ?? 0;
      const turn = b.turn;
      await originalEnemyTurn(...args);
      metrics.enemyActions++;
      metrics.enemyMpSpent += Math.max(0, mp - (enemy?.currentMp ?? 0));
      if (hash(before) !== hash(snapshotBattle(b))) metrics.enemyEffectiveActions++;
      actions.push({turn, enemy: b.enemies.indexOf(enemy), intent: enemy?.intent, mpSpent: Math.max(0, mp - (enemy?.currentMp ?? 0))});
    };
    const snapshot = () => ({party: b.party.map(u => u.currentHp), enemies: b.enemies.map(u => u.hp), log: [...(b.log ?? [])]});
    const resume = async () => {
      native.saveBattleCheckpoint();
      const serialized = JSON.parse(JSON.stringify(state));
      if (legacyResume) {
        delete serialized.activeBattle.combatRules631;
        for (const e of serialized.activeBattle.enemies) { delete e.build631; delete e.ordinaryEncounter631; }
      }
      runtime.imports.cleanupSingles410(b); runtime.imports.cleanupTrial415(b);
      context.save.state = serialized; context.battle = null;
      context.normalizeEquipmentState();
      const result = native.resumeSavedBattle();
      while (timers.length) await timers.shift()();
      b = context.battle;
      if (!result || !b) throw new Error('Native saved battle did not resume');
      return {combatRules631: b.combatRules631 ?? null, versions: b.enemies.map(e => e.build631?.version ?? null), turn: b.turn};
    };
    let resumed = null;
    if (legacyResume) resumed = await resume();
    if (afterStart) await afterStart({context, battle: b, state: context.save.state, imports: runtime.imports});
    Math.random = rng(actionSeed);
    let steps = 0;
    while (b.turn <= maxRounds && !b.outcome && b.party.some(u => u.currentHp > 0) && b.enemies.some(u => u.hp > 0)) {
      const beforeTurn = b.turn, beforeIndex = b.queueIndex, before = b.party.map(u => u.currentHp);
      const entry = runtime.imports.currentTurnEntry(b);
      if (entry?.type === 'ally') metrics.allyActions++;
      await native.continueBattleFlow();
      b.party.forEach((u, i) => {
        metrics.damageTaken += Math.max(0, before[i] - u.currentHp);
        metrics.healing += Math.max(0, u.currentHp - before[i]);
        if (beforeTurn === 1 && before[i] > 0 && u.currentHp <= 0) metrics.firstRoundDeaths++;
      });
      if (++steps > 2000) throw new Error('Native battle action budget exceeded');
      if (b.turn === beforeTurn && b.queueIndex === beforeIndex && !b.outcome) throw new Error(`Native battle made no progress: ${JSON.stringify({turn: b.turn, index: b.queueIndex, busy: b.busy})}`);
      if (b.turn !== beforeTurn || b.outcome) rounds.push({round: beforeTurn, ...snapshot()});
      if (resumeAt === beforeTurn && b.turn !== beforeTurn && !resumed && !b.outcome) resumed = await resume();
    }
    const remainingHp = b.party.reduce((sum, u) => sum + Math.max(0, u.currentHp), 0);
    return {fixture: 'constructed species/equipment/circle state; not a user save', source: runtime.identity.main, seed, encounterSeed, actionSeed, floor,
      outcome: b.outcome ?? (!b.enemies.some(u => u.hp > 0) ? 'win' : !b.party.some(u => u.currentHp > 0) ? 'loss' : 'round-cap'),
      rounds: rounds.at(-1)?.round ?? b.turn, initial, enemyFingerprint: hash(initial.enemies),
      remainingHpRate: remainingHp / Math.max(1, initialMaximum), hpConsumedRate: (initialMaximum - remainingHp) / Math.max(1, initialMaximum),
      metrics, resumed, actions, ...(trace ? {trace: rounds} : {})};
  } finally {
    if (b) { runtime.imports.cleanupSingles410(b); runtime.imports.cleanupTrial415(b); }
    Math.random = originalRandom;
  }
}

function snapshotBattle(b) {
  return {party: b.party.map(u => [u.currentHp, u.currentMp]), enemies: b.enemies.map(u => [u.hp, u.guard, u.charging]),
    allies: b.allyAilments, allyEffects: b.allyEffects, enemyEffects: b.enemyEffects, shields: b.circleShields};
}
