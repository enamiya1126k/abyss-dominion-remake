// Explicit, reproducible equipment/skill fixtures. These are not actual saves.
import assert from 'node:assert/strict';

const defaults = new WeakMap();
export const SCREENSHOT_PARTY = ['king_behemoth', 'dream_archon', 'ragnarok_wolf', 'light_sovereign'];
export const PROGRESSION_PARTY = ['goblin_guard', 'goblin_shaman', 'wolf', 'fairy'];

export function fixtureState({floor = 60, level = floor * 10, gearLevel = level, gearPlus = 2, rarity = 'SR',
  partyIds = PROGRESSION_PARTY, skills = 'recommended', weaponPlan = 'role', iceCounter = false, affixes = 'none', circles = floor >= 40,
  circleLevel = 1, configure = null} = {}) {
  return (imports, defaultState) => {
    if (!defaults.has(imports)) defaults.set(imports, structuredClone(defaultState ?? new imports.SaveService().state));
    const state = structuredClone(defaults.get(imports));
    state.equipment = []; state.reserveEquipment = []; state.bossEquipmentVault = [];
    state.inventory = {}; state.activeBattle = null; state.expeditionSnapshot = null;
    state.magicCircles = {instances: [], owned: {}, unlocked: {}};
    state.monsters = partyIds.map((id, i) => {
      const u = imports.createMonster(id, {level, traitId: 'steady', rank: 1, plus: 0, affection: 0});
      u.id = `fixture-ally-${i}`;
      u.equipment = imports.emptyEquipmentLoadout();
      if (skills === 'recommended') u.equippedSkills = imports.recommendedSkillLoadout(u);
      else if (skills === 'basic') u.equippedSkills = [null, null, null, null];
      else if (skills === 'single-target') u.equippedSkills = imports.allLearnedSkills(u).filter(s => s.type === 'attack' && !String(s.target).includes('全体')).slice(0, 4).map(s => s.id);
      else if (typeof skills === 'function') u.equippedSkills = skills(u, imports);
      u.skillLoadoutInitialized = true;
      return u;
    });
    state.party = state.monsters.map(u => u.id);
    state.player.currentFloor = floor; state.player.maxFloor = floor; state.player.inRun = true;
    state.settings.contextualGuide = {disabled: true};
    const circlesBySlot = Array.isArray(circles) ? circles : ['aegis', 'mana_reversal', 'opening_rite', 'last_life'];
    for (const [i, u] of state.monsters.entries()) {
      const magic = weaponPlan === 'role' && ['magic', 'healer', 'support'].includes(imports.SPECIES[u.speciesId].role);
      const equipment = [
        ['weaponRight', 'weapon', magic ? '星詠みの杖' : '白銀の剣'],
        ['weaponLeft', 'weapon', magic ? '深森のワンド' : '魔爪'],
        ['armorBody', 'armor', magic ? '魔布のローブ' : '革鎧'],
        ['armorSupport', 'armor', iceCounter ? '氷竜外套' : '守護者の外套'],
        ['accessoryNeck', 'accessory', '生命の首飾り'],
        ['accessoryFinger', 'accessory', '旅人の指輪'],
      ];
      for (const [subslot, slot, name] of equipment) {
        const base = imports.EQUIPMENT_BASES[slot].find(entry => entry.name === name);
        assert.ok(base, `Equipment base exists: ${name}`);
        const item = imports.createEquipment(slot, {base, rarity, ...(affixes === 'rolled' ? {} : {affixes: []})});
        item.id = `fixture-gear-${i}-${subslot}`; item.level = gearLevel; item.plus = gearPlus;
        state.equipment.push(item);
        assert.equal(imports.assignEquipmentToSubslot(state, item.id, u.id, subslot).ok, true, `Legal equipment: ${name}/${subslot}`);
      }
      if (circles && circlesBySlot[i]) {
        const id = circlesBySlot[i];
        const instance = imports.createMagicCircleInstance(state, id, {level: circleLevel, instanceId: `fixture-circle-${i}`, source: 'fixture631'});
        assert.ok(instance, `Circle exists: ${id}`);
        state.magicCircles.unlocked[id] = true;
        assert.equal(imports.equipMagicCircle(state, u, instance.instanceId).ok, true, `Legal circle: ${id}`);
      }
    }
    configure?.(state, imports);
    return state;
  };
}
