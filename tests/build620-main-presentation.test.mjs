// Run: node --experimental-vm-modules --test tests/build620-main-presentation.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as vm from 'node:vm';

// Exact, scoped Build619 functions captured before the UI edit. Keeping these
// fixtures inline makes the old/new comparison runnable without a git checkout.
const baseline = {"floatText":"async function floatText(text,target,type){\n const layer=document.getElementById(\"battleFxLayer\"),el=battleTarget(target);\n if(!layer||!el)return;\n const lr=layer.getBoundingClientRect(),r=el.getBoundingClientRect(),n=document.createElement(\"div\");\n const source=String(text),amount=Math.max(0,...(source.match(/\\d+/g)??[]).map(Number)),formatted=source.replace(/\\d{4,}/g,value=>Number(value).toLocaleString());\n n.className=`floating-number ${type}${amount>=1e6?\" mega\":\"\"}${amount>=1e9?\" colossal\":\"\"}`;n.setAttribute(\"aria-label\",formatted);\n const match=formatted.match(/^(.*?)([\\d,]+)([^\\d]*)$/);\n if(match&&[\"damage\",\"critical\",\"skill\",\"enemy\"].includes(type)){\n  const [,prefix,digits,suffix]=match;n.innerHTML=`<span class=\"damage-prefix\">${prefix}</span><span class=\"damage-slot-digits\">${[...digits].map((digit,index)=>digit===\",\"?'<i class=\"comma\">,</i>':`<i data-final-digit=\"${digit}\" style=\"--digit-index:${index}\">0</i>`).join(\"\")}</span><span class=\"damage-suffix\">${suffix}</span>`;\n  const slots=[...n.querySelectorAll(\"[data-final-digit]\")],started=performance.now(),settle=300;\n  const spin=now=>{const elapsed=now-started;slots.forEach((slot,index)=>{const local=elapsed-index*24;if(local>=settle){slot.textContent=slot.dataset.finalDigit;slot.classList.add(\"settled\")}else slot.textContent=String(Math.floor(Math.random()*10))});if(slots.some(slot=>!slot.classList.contains(\"settled\")))requestAnimationFrame(spin)};requestAnimationFrame(spin);\n }else n.textContent=formatted;\n n.style.left=`${r.left-lr.left+r.width/2}px`;n.style.top=`${r.top-lr.top+r.height*.35}px`;\n const glyphs=[...formatted].length,baseSize=type===\"critical\"?glyphs>20?1.05:glyphs>16?1.22:glyphs>12?1.48:1.9:glyphs>18?.85:glyphs>14?1.02:glyphs>10?1.22:1.5;\n n.style.setProperty(\"font-size\",`${baseSize}rem`,\"important\");n.style.setProperty(\"max-width\",\"94%\",\"important\");\n layer.appendChild(n);requestAnimationFrame(()=>{\n  if(!n.isConnected)return;const available=Math.max(80,lr.width*.68),natural=Math.max(n.scrollWidth,n.getBoundingClientRect().width);\n  if(natural>available){const current=parseFloat(getComputedStyle(n).fontSize)||16;n.style.setProperty(\"font-size\",`${Math.max(9,current*available/natural)}px`,\"important\")}\n  requestAnimationFrame(()=>{if(!n.isConnected)return;const fixedWidth=Math.min(available,Math.max(n.scrollWidth,n.getBoundingClientRect().width)),half=fixedWidth/2,center=Math.max(half+4,Math.min(lr.width-half-4,parseFloat(n.style.left)||lr.width/2));n.style.left=`${center}px`});\n });\n const visible=type===\"critical\"?1800:type===\"skill\"?1650:1450;setTimeout(()=>n.remove(),scaledBattleDelay(visible));await wait(650);\n}","battleIntro":"async function battleIntro(enemies){\n if(trialTier415(battle))await battleBanner(battle.manualEndgameChallenge?'試練適応':'部隊の備え',battleAdaptationDescription415(battle),'synergy',900);\n const elite=enemies.find(e=>e.elite),boss=enemies.find(e=>e.boss);\n if(elite){battleFlash(\"danger\");await battleBanner(\"深淵の強敵\",`${elite.eliteAffixIcon} ${elite.eliteAffixName}・${elite.name}`,\"boss\",1050)}\n else if(battle?.specialBattle){const isEmergency=battle.specialBattleType===\"emergency\",isGauntlet=battle.specialBattleType===\"gauntlet\",isCampaignFinal=battle.specialBattleType===\"campaignFinal\",waveTotal=Math.max(1,Number(battle.specialWaveTotal)||1),waveIndex=Math.max(0,Number(battle.specialWaveIndex)||0),waveTitle=waveTotal>1?(waveIndex===waveTotal-1?\"FINAL WAVE\":`WAVE ${waveIndex+1}/${waveTotal}`):isEmergency?\"世界異変\":isGauntlet?\"深淵の試練\":isCampaignFinal?\"予言の最終決戦\":battle.specialBattleType===\"chapterTwo\"?chapterTwoArea(chapterTwoState(save.state).run).name:\"部隊戦\";battleFlash(isEmergency||isCampaignFinal?\"boss\":\"hit\");await battleBanner(waveTitle,battle.specialTitle??(isGauntlet?\"奈落回廊\":isCampaignFinal?\"勇者軍最終決戦\":\"4対4\"),isEmergency||isCampaignFinal?\"boss\":\"encounter\",1100)}\n else if(boss){battleFlash(\"boss\");await battleBanner(\"ボス戦\",boss.name,\"boss\",900)}\n else if(enemies.length>1)await battleBanner(\"敵部隊\",`${enemies.length}体が立ちはだかった`,\"encounter\",620);\n else await battleBanner(\"遭遇\",enemies[0]?.name??\"敵が現れた\",\"encounter\",520);\n if(battle?.biomeBattle)await battleBanner(battle.biomeBattle.name,`正式相性：有利 ×1.25 / 不利 ×0.80`,`biome ${battle.biomeBattle.theme}`,650);\n if(battle?.allySynergy?.full){battleFlash(\"hit\");await battleBanner(battle.allySynergy.name,\"味方4体の完全共鳴\",\"synergy ally\",720)}\n if(battle?.enemySynergy?.full){battleFlash(\"danger\");await battleBanner(battle.enemySynergy.name,\"敵軍4体の完全共鳴\",\"synergy enemy\",720)}\n}","badge":"function renderBiomeBadge(environment,{collapsed=false}={}){\n if(!environment)return\"\";\n const primary=environment.primary??environment.favorable?.[0]??\"neutral\",effective=attributesEffectiveAgainst(primary),ineffective=attributesIneffectiveAgainst(primary),strong=ATTRIBUTE_MATCHUP_MULTIPLIERS.strong.toFixed(2),weak=ATTRIBUTE_MATCHUP_MULTIPLIERS.weak.toFixed(2),name=htmlText(environment.name),state=collapsed?\"collapsed\":\"expanded\";\n return`<button type=\"button\" class=\"battle-biome-badge compact ${collapsed?\"is-collapsed\":\"is-expanded\"}\" data-battle-biome-toggle data-battle-biome-state=\"${state}\" aria-expanded=\"${!collapsed}\" aria-label=\"${name}。正式な属性相性を${collapsed?\"開く\":\"閉じる\"}\" style=\"--biome-accent:${htmlText(environment.accent??\"#9d89bf\")}\"><b class=\"battle-biome-summary\">${attributeVisual(primary,{className:\"battle-biome-primary\",label:\"階層属性\"})}<span>${name}</span><em class=\"battle-biome-toggle-cue\" aria-hidden=\"true\">${collapsed?\"＋\":\"−\"}</em></b><small data-battle-biome-details aria-hidden=\"${collapsed}\" ${collapsed?\"hidden\":\"\"}><span class=\"favorable\"><em>攻撃有利</em>${effective.length?biomeAttributeMarks(effective,\"この区画へ有利な属性\"):'<b class=\"no-attribute\">—</b>'}<strong>×${strong}</strong></span><i aria-hidden=\"true\"></i><span class=\"adverse\"><em>攻撃不利</em>${ineffective.length?biomeAttributeMarks(ineffective,\"この区画へ不利な属性\"):'<b class=\"no-attribute\">—</b>'}<strong>×${weak}</strong></span></small></button>`;\n}","badge_hash":"66532c50c128b82ed9b7616c3c277074875e6e9acc0a20b743e680219b59bd41"};
const baselineDamage = {"basic":"const attackElement=a.attribute??SPECIES[a.speciesId]?.element??\"neutral\",targetElement=e.trialElement??e.element??SPECIES[e.speciesId]?.element??\"neutral\",critMult=1.7+affixValue(a,\"critDamage\",150)/100,damageStats={...combatStats,_currentHpRatio:a.currentHp/Math.max(1,combatStats.hp)},raw=(critical?Math.floor(base*critMult):base)*formationMultiplier*affixOutgoingDamageMultiplier(damageStats,e,attackElement)*affixExecutionMultiplier(a,e)*signatureBonus.damageMultiplier,d=Math.max(1,Math.floor(raw*attributeDamageMultiplier(attackElement,targetElement)*abyssBattleMultiplier(a,\"partyDamageRate\")*enemyDamageMultiplier(e)*(e.hiddenDamageTaken??1)*endgameIncomingDamageMultiplier(e,attackElement)*weaponMasteryDamageMultiplier(save.state,a,e)*magicCircleDamageMultiplier(a)));","skill":"const converted=convertedAttackStats(s,a.id),critical=Boolean(skill.guaranteedCritical)||hasEffect(battle,a.id,\"guaranteedCritical\")||Math.random()<Math.min(.95,affixCriticalChance(converted,Math.min(.9,.1+(skill.critBonus??0)+(converted.spd??0)*.004+effectValue(battle,a.id,\"critUp\")))+magicCircleCriticalBonus(a,skill.power??1)+signatureBonus.critBonus),ignore=Math.max(0,Math.min(.9,Number(skill.defenseIgnore)||0)),boosted={...converted,atk:converted.atk*allyAttackFactor(a.id),matk:(converted.matk??converted.atk)*allyAttackFactor(a.id),_currentHpRatio:a.currentHp/Math.max(1,converted.hp)},execute=(skill.execute&&e.hp/e.maxHp<=skill.execute)?2:1,statusBonus=skill.bonusVsStatus?.id&&(battle.enemyStatuses?.[e.id]??[]).some(status=>status.id===skill.bonusVsStatus.id)?Math.max(1,Number(skill.bonusVsStatus.multiplier)||1):1,effectBonus=skill.bonusVsEffect?.kind&&hasEffect(battle,e.id,skill.bonusVsEffect.kind,\"enemy\")?Math.max(1,Number(skill.bonusVsEffect.multiplier)||1):1,enemyBuffBonus=skill.bonusVsEnemyBuff&&(battle.enemyEffects?.[e.id]??[]).some(effect=>POSITIVE_ENEMY_EFFECTS.has(effect.kind))?Math.max(1,Number(skill.bonusVsEnemyBuff.multiplier)||1):1,lowHpSkillBonus=Number(skill.lowHpBonus)>0&&a.currentHp/Math.max(1,converted.hp)<=Number(skill.lowHpThreshold??.5)?1+Number(skill.lowHpBonus):1,raw=skillDamage(boosted,{...e,def:e.def*enemyDefenseFactor(e.id)*(1-ignore),mdef:(e.mdef??e.def)*enemyDefenseFactor(e.id)*(1-ignore)},skill,critical)*execute*statusBonus*effectBonus*enemyBuffBonus*lowHpSkillBonus*turnPowerMultiplier(skill)*affixExecutionMultiplier(a,e)*(1+affixValue(a,\"skillPower\",200)/100)*signatureBonus.damageMultiplier,d=Math.max(1,Math.floor(raw*attributeDamageMultiplier(skill.element??a.attribute??SPECIES[a.speciesId]?.element??\"neutral\",e.trialElement??e.element??SPECIES[e.speciesId]?.element??\"neutral\")*abyssBattleMultiplier(a,\"partyDamageRate\")*enemyDamageMultiplier(e)*(e.hiddenDamageTaken??1)*endgameIncomingDamageMultiplier(e,skill.element)*weaponMasteryDamageMultiplier(save.state,a,e)*magicCircleDamageMultiplier(a)));","pair":"const raw=skillDamage(boosted,{...target,def:(pair.damageClass==='hybrid'?Math.min(target.def,target.mdef??target.def):target.def)*defFactor,mdef:(pair.damageClass==='hybrid'?Math.min(target.def,target.mdef??target.def):(target.mdef??target.def))*defFactor},skill,false)*(1+affixValue(partner,'skillPower',200)/100),damage=Math.max(1,Math.floor(raw*attributeDamageMultiplier(element,target.trialElement??target.element??SPECIES[target.speciesId]?.element??'neutral')*abyssBattleMultiplier(partner,'partyDamageRate')*enemyDamageMultiplier(target)*(target.hiddenDamageTaken??1)*endgameIncomingDamageMultiplier(target,element)*weaponMasteryDamageMultiplier(save.state,partner,target)*magicCircleDamageMultiplier(partner)*(pair.damageMultiplier409??1)));","enemy":"let d=Math.max(1,Math.floor(baseDamage*multiplier*debuffPursuit*(1+convergenceBonus)*(1+gravityBonus)*(1+defenseImbalance)*frozenBonus*attributeDamageMultiplier(attackElement,targetElement)*execute*guardMultiplier*(1-guardFx)*(1+vulnerable)*(1-reduction)*(1-resistance)*(1-endgameCircleReduction)*abyssBattleMultiplier(target,\"partyDamageTakenRate\")*protection));if(rules.currentHpDamage)d+=Math.max(1,Math.floor(target.currentHp*Math.min(.25,rules.currentHpDamage))*protection);if(e.duel450)d=Math.max(1,Math.floor(d*duelOffense450(battle,e,target)*affixOutgoingDamageMultiplier({...e,_currentHpRatio:e.hp/Math.max(1,e.maxHp)},target,attackElement)*abyssBattleMultiplier(e,\"partyDamageRate\")*(e.heroSignature348?.damageMultiplier??1)*(rules.id?1+affixValue(e,\"skillPower\",200)/100:1)));if(critical)d=Math.floor(d*(e.duel450?1.65+affixValue(e,\"critDamage\",150)/100:Math.max(1,Number(e.floorBossPassive?.critDamageMultiplier)||1.55)));if(hasCircleEffect(target,\"soleSurvivor\")&&battle.party.filter(member=>member.currentHp>0).length===1)d=Math.max(1,Math.floor(d*(1-circleEffectNumber(target,\"damageReductionRate\",.4))));d=Math.floor(d*relicIncomingMultiplier394(battle,target)*(rules.damageMultiplier409??1));d=consumePairGuard409(battle,target,'ally',d,guardFx);d=absorbSignatureShield(target,d);d=absorbMagicCircleShield(target,d);if(critical&&d>0&&e.floorBossDomain?.effect===\"criticalCharge\")e._floorBossCriticalReady=true;","skillDamage":"function skillDamage(stats,enemy,skill,critical=false){const a=stats._affixes??{},magic=skill?.damageClass===\"magic\",attack=magic?(stats.matk??stats.atk):stats.atk,defense=magic?(enemy.mdef??enemy.def):enemy.def,base=Math.max(1,Math.floor((attack*skill.power-defense*.3)*affixOutgoingDamageMultiplier(stats,enemy,skill?.element??\"neutral\"))),critMult=1.65+(a.critDamage??0)/100;return critical?Math.floor(base*critMult):base}"};
const mainUrl = new URL('../src/main.js', import.meta.url);
const [main, battleScreen, helperSource, attributeSource] = await Promise.all([
  readFile(mainUrl, 'utf8'),
  readFile(new URL('../src/ui/screens/BattleScreen.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/ui/BattleAffinity620.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/data/attributes.js', import.meta.url), 'utf8'),
]);
const clone = value => JSON.parse(JSON.stringify(value));

function functionSource(source, name) {
  // These project functions use a column-zero closing brace. Fail rather than
  // silently evaluate a different block if that source convention changes.
  const matches = [...source.matchAll(new RegExp('^(?:async )?function ' + name + '\\(', 'gm'))];
  assert.equal(matches.length, 1, `Expected exactly one ${name} definition.`);
  const start = matches[0].index, end = source.indexOf('\n}', start);
  assert.notEqual(end, -1, `Missing end of ${name}.`);
  return source.slice(start, end + 2);
}

assert.equal(typeof vm.SourceTextModule, 'function',
  'Run this test with node --experimental-vm-modules --test');
const helperContext = vm.createContext({});
const attributes = new vm.SourceTextModule(attributeSource, {context: helperContext});
const helper = new vm.SourceTextModule(helperSource, {context: helperContext});
await helper.link((specifier, importer) => {
  if (importer === helper && specifier === '../data/attributes.js') return attributes;
  throw new Error(`Unexpected presentation-test import: ${specifier}`);
});
await helper.evaluate();
const {damageAffinityNotice620, effectiveHitAffinity620} = helper.namespace;
const currentFloatText = functionSource(main, 'floatText');
const currentIntro = functionSource(main, 'battleIntro');

function popupHarness(source, options = {}) {
  const events = [], frames = [], timers = [], waiting = [], nodes = [];
  let now = 0, randomCalls = 0, rafCalls = 0;
  const rect = {left: 12, top: 30, width: options.width ?? 320, height: 500};
  const targetRect = {left: options.targetLeft ?? 120, top: 130, width: 90, height: 120};

  class FakeNode {
    constructor(tag) {
      this.tagName = tag.toUpperCase(); this.parentNode = null; this.children = [];
      this.className = ''; this.attributes = {}; this.dataset = {};
      this.primaryHTML = ''; this.primaryText = ''; this.slots = [];
      const values = {}, priorities = {};
      this.styleValues = values; this.stylePriorities = priorities;
      this.style = new Proxy({
        setProperty: (name, value, priority = '') => {
          values[name] = String(value); priorities[name] = priority;
          events.push({kind: 'style', tag: this.tagName, name, value: String(value)});
        },
        getPropertyValue: name => values[name] ?? '',
      }, {
        get: (object, name) => name in object ? object[name] : values[name] ?? '',
        set: (object, name, value) => {
          values[name] = String(value);
          events.push({kind: 'style', tag: this.tagName, name, value: String(value)});
          return true;
        },
      });
      this.classList = {
        contains: name => this.className.split(/\s+/).includes(name),
        add: name => {if (!this.classList.contains(name)) this.className += ` ${name}`;},
      };
      nodes.push(this);
    }
    get isConnected() { return this === layer || Boolean(this.parentNode?.isConnected); }
    set innerHTML(value) {
      this.primaryHTML = String(value); this.primaryText = '';
      this.slots = [...this.primaryHTML.matchAll(/data-final-digit="(\d)"/g)].map(match => {
        const slot = new FakeNode('i'); slot.dataset.finalDigit = match[1];
        slot.textContent = '0'; return slot;
      });
    }
    get innerHTML() { return this.primaryHTML; }
    set textContent(value) { this.primaryText = String(value); this.primaryHTML = ''; }
    get textContent() { return this.primaryText + this.children.map(child => child.textContent).join(''); }
    querySelectorAll(selector) {
      assert.equal(selector, '[data-final-digit]'); return this.slots;
    }
    setAttribute(name, value) { this.attributes[name] = String(value); }
    getAttribute(name) { return this.attributes[name] ?? null; }
    appendChild(child) {
      this.children.push(child); child.parentNode = this;
      events.push({kind: 'append', tag: child.tagName, parent: this.tagName, frame: now});
      return child;
    }
    remove() {
      if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(child => child !== this);
      this.parentNode = null; events.push({kind: 'remove', tag: this.tagName});
    }
    get scrollWidth() {
      events.push({kind: 'measure', source: 'scroll', notes: this.children.length, frame: now});
      return measuredWidth(this);
    }
    getBoundingClientRect() {
      if (this === layer) return rect;
      events.push({kind: 'measure', source: 'rect', notes: this.children.length, frame: now});
      return {left: 0, top: 0, width: measuredWidth(this), height: 32};
    }
  }
  const fontPixels = node => {
    const font = node.styleValues['font-size'] ?? '16px';
    return parseFloat(font) * (font.endsWith('rem') ? 16 : 1);
  };
  const measuredWidth = node => (options.naturalWidth ?? 180) * fontPixels(node) / 24 +
    node.children.length * 160;
  // A child deliberately increases the fake width. Thus the test detects a
  // badge entering either layout measurement, even without a browser engine.
  const layer = new FakeNode('layer');
  const context = {
    document: {
      getElementById(id) {assert.equal(id, 'battleFxLayer'); return options.noLayer ? null : layer;},
      createElement(tag) {assert.ok(['div', 'small'].includes(tag)); return new FakeNode(tag);},
    },
    battleTarget: () => options.noTarget ? null : {getBoundingClientRect: () => targetRect},
    damageAffinityNotice620,
    performance: {now: () => now},
    getComputedStyle: node => ({fontSize: `${fontPixels(node)}px`}),
    requestAnimationFrame: callback => {frames.push(callback); rafCalls++; return rafCalls;},
    setTimeout: (callback, delay) => {timers.push({callback, delay}); return timers.length;},
    scaledBattleDelay: delay => delay * (options.speedScale ?? 1),
    wait: delay => {
      events.push({kind: 'wait', delay}); return new Promise(resolve => waiting.push(resolve));
    },
    Math: Object.assign(Object.create(Math), {random: () => {randomCalls++; return .4;}}),
  };
  const fn = vm.runInNewContext(`(${source})`, context, {filename: 'floatText-extracted.js'});
  const frame = time => {
    now = time; const callbacks = frames.splice(0);
    for (const callback of callbacks) callback(now);
  };
  return {
    fn, events, timers, layer,
    frame,
    popup: () => nodes.find(node => node.tagName === 'DIV'),
    snapshot() {
      const n = this.popup();
      return {
        primaryHTML: n?.primaryHTML, primaryText: n?.primaryText, className: n?.className,
        styles: n ? clone(n.styleValues) : null, priorities: n ? clone(n.stylePriorities) : null,
        slots: n?.slots.map(slot => ({digit: slot.dataset.finalDigit, text: slot.textContent,
          settled: slot.classList.contains('settled')})),
        waitDelays: events.filter(event => event.kind === 'wait').map(event => event.delay),
        timerDelays: timers.map(timer => timer.delay), randomCalls, rafCalls,
        measurements: events.filter(event => event.kind === 'measure'),
      };
    },
    async finish(promise) {
      if (now < 16) this.frame(16);
      if (now < 32) this.frame(32);
      this.frame(1000);
      assert.equal(frames.length, 0, 'The controlled digit animation should settle.');
      waiting.splice(0).forEach(resolve => resolve());
      await promise;
    },
  };
}

async function runPopup(source, text, type, affinity, options) {
  const h = popupHarness(source, options);
  const promise = h.fn(text, 'target', type, affinity);
  await h.finish(promise);
  return h;
}

test('without affinity metadata every existing popup keeps its original HTML, animation and timing', async () => {
  for (const [text, type, options] of [
    ['-1250', 'damage', {}], ['会心 -123456789012', 'critical', {naturalWidth: 600, targetLeft: 280}],
    ['連携 -7654321', 'skill', {width: 280, targetLeft: -20, speedScale: .5}],
    ['強撃 -4321', 'enemy', {naturalWidth: 300, speedScale: 2}],
    ['+9999', 'heal', {}], ['完全ガード', 'guard', {}], ['MISS / 回避', 'miss', {}],
    ['-5432', 'poison', {}], ['強化発動', 'skill', {}],
  ]) {
    const old = await runPopup(baseline.floatText, text, type, undefined, options);
    const current = await runPopup(currentFloatText, text, type, undefined, options);
    assert.deepEqual(current.snapshot(), old.snapshot(), `${type}: ${text}`);
    assert.deepEqual(current.popup().attributes, old.popup().attributes);
    assert.equal(current.popup().children.length, 0);
  }
});

test('advantage/disadvantage adds only a small note after both original layout measurements', async () => {
  for (const [affinity, expected, kind] of [[1.25, '属性有利 ×1.25', 'advantage'], [.8, '属性不利 ×0.80', 'disadvantage']]) {
    for (const type of ['damage', 'critical', 'skill', 'enemy']) {
      const options = {naturalWidth: 570, width: 320, targetLeft: 295, speedScale: .5};
      const text = type === 'critical' ? '会心 -1234567890' : '-1234567890';
      const old = await runPopup(baseline.floatText, text, type, undefined, options);
      const current = popupHarness(currentFloatText, options);
      const promise = current.fn(text, 'target', type, affinity);
      assert.equal(current.popup().children.length, 0, 'No note before initial layout.');
      current.frame(16);
      assert.equal(current.popup().children.length, 0, 'No note after only the first sizing frame.');
      current.frame(32);
      assert.equal(current.popup().children.length, 1, 'The note is added in the final position frame.');
      // Complete the same remaining digit frame used by the baseline harness.
      await current.finish(promise);
      const n = current.popup(), note = n.children[0];
      assert.equal(note.tagName, 'SMALL');
      assert.equal(note.textContent, expected);
      assert.match(note.className, new RegExp(`\\b${kind}\\b`));
      assert.equal(note.getAttribute('aria-hidden'), 'true');
      assert.equal(n.getAttribute('aria-label'), `${old.popup().getAttribute('aria-label')} ${expected}`);
      const measured = current.events.filter(event => event.kind === 'measure');
      assert.ok(measured.length >= 4);
      assert.ok(measured.every(event => event.notes === 0), 'The badge must not affect width fitting.');
      const appended = current.events.findIndex(event => event.kind === 'append' && event.tag === 'SMALL');
      const lastMeasure = current.events.findLastIndex(event => event.kind === 'measure');
      assert.ok(appended > lastMeasure);
      const compare = current.snapshot(), original = old.snapshot();
      // Both runs use the same controlled frames and must consume the same RNG.
      assert.deepEqual(compare, original, `${kind}/${type}: primary damage unchanged`);
      assert.deepEqual(compare.waitDelays, [650]);
      assert.equal(current.timers.length, 1);
      current.timers[0].callback();
      assert.equal(n.isConnected, false);
      assert.equal(note.isConnected, false, 'The note leaves with its existing popup.');
    }
  }
});

test('neutral, invalid, zero damage, guard, healing, status and misses never acquire a note', async () => {
  const cases = [
    ['-1250', 'damage', 1], ['-1250', 'damage', undefined], ['-1250', 'damage', 2],
    ['-0', 'damage', 1.25], ['完全ガード', 'guard', 1.25], ['+1250', 'heal', 1.25],
    ['MISS / 回避', 'miss', 1.25], ['-1250', 'burn', 1.25],
    ['-1250', 'poison', .8], ['強化発動', 'skill', 1.25],
  ];
  for (const [text, type, affinity] of cases) {
    const old = await runPopup(baseline.floatText, text, type);
    const current = await runPopup(currentFloatText, text, type, affinity);
    assert.deepEqual(current.snapshot(), old.snapshot(), `${text}/${type}/${affinity}`);
    assert.deepEqual(current.popup().attributes, old.popup().attributes);
    assert.equal(current.popup().children.length, 0);
  }
});

test('unmounted popups and missing targets do not leave a late note or add waiting', async () => {
  for (const options of [{noLayer: true}, {noTarget: true}]) {
    const old = await runPopup(baseline.floatText, '-1234', 'damage', undefined, options);
    const current = await runPopup(currentFloatText, '-1234', 'damage', 1.25, options);
    assert.deepEqual(current.snapshot(), old.snapshot());
    assert.equal(current.popup(), undefined);
    assert.equal(current.timers.length, 0);
  }
  const h = popupHarness(currentFloatText);
  const pending = h.fn('-1234', 'damage', 'damage', 1.25);
  h.popup().remove();
  await h.finish(pending);
  assert.equal(h.popup().children.length, 0);
  assert.deepEqual(h.snapshot().waitDelays, [650]);
  assert.equal(h.timers.length, 1);
});

async function introCalls(source, battle, enemies) {
  const calls = [];
  const context = {
    battle: clone(battle), save: {state: {}},
    trialTier415: b => b.fixtureTrial ? {hp: 2} : null,
    battleAdaptationDescription415: () => 'fixture existing preparation',
    chapterTwoState: () => ({run: {}}), chapterTwoArea: () => ({name: 'fixture chapter'}),
    battleFlash: type => {calls.push({kind: 'flash', type});},
    battleBanner: async (...args) => {calls.push({kind: 'banner', args: clone(args)});},
  };
  const fn = vm.runInNewContext(`(${source})`, context, {filename: 'battleIntro-extracted.js'});
  await fn(clone(enemies));
  return calls;
}

test('battleIntro removes exactly the central biome banner and preserves every other branch', async () => {
  const biomeBattle = {name: '光属性区画', theme: 'light'};
  const variants = [
    [{}, [{name: 'one'}]], [{}, [{name: 'one'}, {name: 'two'}]],
    [{}, [{name: 'boss', boss: true}]],
    [{}, [{name: 'elite', elite: true, eliteAffixIcon: '!', eliteAffixName: 'elite'}]],
    [{fixtureTrial: true}, [{name: 'one'}]],
    [{fixtureTrial: true, manualEndgameChallenge: true, specialBattle: true,
      specialBattleType: 'emergency', specialTitle: 'Deep'}, [{name: 'Deep', boss: true}]],
    ...['gauntlet', 'campaignFinal', 'chapterTwo', 'team'].map(specialBattleType =>
      [{specialBattle: true, specialBattleType}, [{name: 'boss', boss: true}]]),
    ...[0, 1].map(specialWaveIndex => [{specialBattle: true, specialBattleType: 'gauntlet',
      specialWaveTotal: 2, specialWaveIndex}, [{name: 'wave', boss: true}]]),
    [{fixtureTrial: true, allySynergy: {full: true, name: 'ally resonance'},
      enemySynergy: {full: true, name: 'enemy resonance'}}, [{name: 'one'}, {name: 'two'}]],
  ];
  for (const [properties, enemies] of variants) {
    for (const hasBiome of [false, true]) {
      const battle = {...properties, ...(hasBiome ? {biomeBattle} : {})};
      const old = await introCalls(baseline.battleIntro, battle, enemies);
      const current = await introCalls(currentIntro, battle, enemies);
      const biome = call => call.kind === 'banner' && String(call.args[2]).startsWith('biome ');
      assert.equal(old.filter(biome).length, hasBiome ? 1 : 0);
      assert.deepEqual(current, old.filter(call => !biome(call)));
      assert.equal(current.length, old.length - (hasBiome ? 1 : 0));
    }
  }
});

test('the existing compact biome badge remains rendered and keeps its original toggle behavior', () => {
  assert.equal(functionSource(battleScreen, 'renderBiomeBadge'), baseline.badge);
  assert.match(battleScreen, /const biomeBadge=battle\.biomePanelCollapsed\?renderBiomeBadge\(battle\.biomeBattle,\{collapsed:true\}\):renderBiomeBadge\(battle\.biomeBattle\)/);
  assert.match(battleScreen, /\$\{biomeBadge\}/);
  assert.match(main, /\[data-battle-biome-toggle\][\s\S]*?battle\.biomePanelCollapsed=!battle\.biomePanelCollapsed/);
});

test('the new label is out of flow, small and cannot expand the existing battle FX layer', async () => {
  const css = await readFile(new URL('../src/Styles/build620-battle-affinity.css', import.meta.url), 'utf8');
  assert.match(css, /\.damage-affinity620\s*\{[^}]*position:\s*absolute/s);
  assert.match(css, /\.damage-affinity620\s*\{[^}]*font-size:\s*9px/s);
  assert.match(css, /\.damage-affinity620\s*\{[^}]*pointer-events:\s*none/s);
  assert.doesNotMatch(css, /overflow\s*:\s*(?:visible|auto|scroll)/);
});

function damageKernels(source) {
  const lines = source.split('\n');
  const one = prefix => {
    const matches = lines.map(line => line.trim()).filter(line => line.startsWith(prefix));
    assert.equal(matches.length, 1, `Damage kernel not unique: ${prefix}`);
    return matches[0];
  };
  const beforeApply = line => {
    const stop = line.indexOf(',applied=applyEnemyDamage');
    assert.ok(stop > 0, 'Expected the unchanged damage-application boundary.');
    return line.slice(0, stop) + ';';
  };
  const pair = one('const raw=skillDamage(boosted,{...target,def:(pair.damageClass');
  const pairMeta = one('const affinity620=effectiveHitAffinity620(battle,target,affinityBase620,element),applied=');
  return {
    basic: beforeApply(one('const attackElement=a.attribute')),
    skill: beforeApply(one('const converted=convertedAttackStats(s,a.id),critical=')),
    pair: pair + '\n' + beforeApply(pairMeta),
    enemy: one('const affinityBase620=attributeDamageMultiplier(attackElement,targetElement),affinity620=') +
      '\n' + one('let d=Math.max(1,Math.floor(baseDamage*multiplier'),
  };
}

function calculateKernel(source, kind, fixture) {
  let randomCalls = 0;
  const attack = fixture.attack, defense = fixture.defense;
  const stats = {hp: 10000, atk: 2400, matk: 2200, def: 500, mdef: 450, spd: 30,
    _affixes: {critDamage: 13}};
  const a = {id: 'actor', speciesId: 'actor', attribute: attack, currentHp: 3000};
  const e = {id: 'enemy', speciesId: 'enemy', element: defense, trialElement: defense,
    hp: 3500, maxHp: 10000, atk: 1800, matk: 1700, def: 210, mdef: 180,
    hiddenDamageTaken: 1.08, duel450: fixture.duel, floorBossDomain: {effect: 'criticalCharge'},
    heroSignature348: {damageMultiplier: 1.03}};
  const target = {...e, id: 'target', attribute: defense, currentHp: 6000};
  const battle = {party: [a, target], enemies: [e], turn: 3,
    enemyStatuses: {enemy: [{id: 'burn'}]}, enemyEffects: {enemy: [{kind: 'atkUp'}]},
    _ultimateAction358: {element: attack},
    ...(fixture.reverse ? {ultimates358: {effects: [{kind: 'reverse', until: 4}]}} : {})};
  const values = {critDamage: 13, skillPower: 11};
  const context = {
    a, partner: a, e, target, battle, save: {state: {}}, s: stats, combatStats: stats,
    boosted: {...stats, atk: 2500},
    SPECIES: {actor: {element: attack}, enemy: {element: defense}},
    base: 1743, critical: fixture.critical, formationMultiplier: 1,
    signatureBonus: {damageMultiplier: 1.1, critBonus: .03},
    skill: {element: attack, damageClass: fixture.magic ? 'magic' : 'physical', power: 1.6,
      guaranteedCritical: fixture.guaranteedCritical, critBonus: .04, defenseIgnore: .15,
      execute: .4, bonusVsStatus: {id: 'burn', multiplier: 1.2},
      bonusVsEffect: {kind: 'defDown', multiplier: 1.1},
      bonusVsEnemyBuff: {multiplier: 1.15}, lowHpBonus: .2, lowHpThreshold: .5},
    pair: {damageClass: fixture.magic ? 'hybrid' : 'physical', damageMultiplier409: 1.17},
    defFactor: .85,
    POSITIVE_ENEMY_EFFECTS: new Set(['atkUp']),
    attributeDamageMultiplier: attributes.namespace.attributeDamageMultiplier,
    effectiveHitAffinity620,
    convertedAttackStats: source => ({...source}), allyAttackFactor: () => 1.12,
    enemyDefenseFactor: () => .91,
    hasEffect: (b, id, effect) => effect === 'defDown', effectValue: () => 0,
    affixCriticalChance: (s, value) => value + .02, magicCircleCriticalBonus: () => .03,
    affixValue: (u, key) => values[key] ?? 0,
    affixOutgoingDamageMultiplier: () => 1.12, affixExecutionMultiplier: () => 1.07,
    turnPowerMultiplier: () => 1.13,
    abyssBattleMultiplier: (u, key) => key === 'partyDamageTakenRate' ? .94 : 1.15,
    enemyDamageMultiplier: () => .83, endgameIncomingDamageMultiplier: () => .91,
    weaponMasteryDamageMultiplier: () => 1.09, magicCircleDamageMultiplier: () => 1.06,
    attackElement: attack, targetElement: defense, element: attack,
    baseDamage: 1800, multiplier: 1.4, debuffPursuit: 1.2, convergenceBonus: .12,
    gravityBonus: .04, defenseImbalance: .1, frozenBonus: 1.1, execute: 2,
    guardMultiplier: .65, guardFx: .1, vulnerable: .18, reduction: .2, resistance: .1,
    endgameCircleReduction: .05, protection: .6,
    rules: {id: 'skill', currentHpDamage: fixture.currentHpDamage ?? 0, damageMultiplier409: 1.17},
    duelOffense450: () => 1.08, hasCircleEffect: () => false, circleEffectNumber: () => .4,
    relicIncomingMultiplier394: () => .92,
    consumePairGuard409: (b, t, side, value) => Math.max(0, value - 17),
    absorbSignatureShield: (t, value) => Math.max(0, value - 26),
    absorbMagicCircleShield: (t, value) => Math.max(0, value - 34),
    Math: Object.assign(Object.create(Math), {random: () => {
      randomCalls++; return fixture.random ?? .02;
    }}),
  };
  const result = vm.runInNewContext(baselineDamage.skillDamage + '\n' +
    `(function () { ${source}\nreturn ${kind === 'pair' ? 'damage' : 'd'}; })()`, context,
  {filename: `damage-kernel-${kind}.js`});
  return {damage: result, randomCalls, state: clone({a, e, target, battle})};
}

const currentKernels = damageKernels(main);
for (const kind of ['basic', 'skill', 'pair', 'enemy']) {
  test(`${kind} damage arithmetic and random consumption match the original edited call site`, () => {
    for (const [attack, defense] of [['fire', 'ice'], ['ice', 'fire'], ['neutral', 'fire'],
      ['light', 'dark'], ['thunder', 'water']]) {
      for (const critical of [false, true]) {
        const fixture = {attack, defense, critical, magic: critical, duel: critical,
          guaranteedCritical: critical, random: critical ? .02 : .99,
          currentHpDamage: kind === 'enemy' && critical ? .12 : 0};
        const old = calculateKernel(baselineDamage[kind], kind, fixture);
        const current = calculateKernel(currentKernels[kind], kind, fixture);
        assert.deepEqual(current, old, `${kind}: ${attack} -> ${defense}, crit=${critical}`);
      }
    }
  });
}
