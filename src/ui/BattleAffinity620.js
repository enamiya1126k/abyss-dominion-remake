import {attributeDamageMultiplier} from '../data/attributes.js';

// Presentation only. The caller supplies the multiplier already used by the
// damage formula and captures this result before applying the hit. Only pass
// it to the damage popup when that hit actually dealt positive HP damage.
const knownMultiplier620 = value => {
  if (!Number.isFinite(value)) return null;
  for (const multiplier of [1.25, .8, 1]) {
    if (Math.abs(value - multiplier) < 1e-9) return multiplier;
  }
  return null;
};

function usesUltimateVitals620(battle) {
  // EndgameUltimateSystem.js?v=3.1.90-build410, attachUltimateVitals:
  // local HP setters are intercepted only with an endgame unit present.
  const units = [
    ...(battle?.party ?? Object.values(battle?.players ?? {})),
    ...(battle?.boss ? [battle.boss, ...(battle.minions ?? [])] : battle?.enemies ?? []),
  ];
  return !battle?.onlineMode && units.some(unit => unit?.endgameBossId);
}

export function effectiveHitAffinity620(battle, target, baseMultiplier, attackElement, options = {}) {
  const base = knownMultiplier620(baseMultiplier);
  if (base === null || !target) return 1;
  const routed = options.ultimateRouted ?? usesUltimateVitals620(battle);
  if (!routed || !battle?.ultimates358) return base;

  // Match active()/matching(b, 'reverse') in the same Ultimate module.
  // Reverse is global and is NOT a source-life-linked effect: neither the
  // caster's HP nor its targets/side restricts it. The ending turn is inclusive.
  const turn = Math.max(1, Math.floor(Number(battle.turn ?? battle.round) || 1));
  const reverse = (battle.ultimates358.effects ?? []).some(effect =>
    effect.kind === 'reverse' && !effect.done && (effect.until == null || effect.until >= turn));
  if (!reverse) return base;
  if (!attackElement) return 1;

  // ultimateIncomingDamage uses this target-element precedence, which can
  // differ from the original formula's trialElement. Mirror its correction,
  // not a guessed reciprocal of base. Separate resistance modifiers are not
  // part of the elemental-matchup label. Unknown combined factors stay quiet.
  const id = String(target.playerId ?? target.id ?? '');
  const targetElement = target.attribute ?? target.element ??
    battle.ultimateProfiles358?.[id]?.stats?.element ?? 'neutral';
  const reverseBase = attributeDamageMultiplier(attackElement, targetElement);
  return knownMultiplier620(base / (reverseBase * reverseBase)) ?? 1;
}

export function damageAffinityNotice620(multiplier) {
  if (multiplier === 1.25) return {text: '属性有利 ×1.25', kind: 'advantage'};
  if (multiplier === .8) return {text: '属性不利 ×0.80', kind: 'disadvantage'};
  return null;
}
