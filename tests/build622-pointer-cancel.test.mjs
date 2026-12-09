// Run: node --test tests/build622-pointer-cancel.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const main = await readFile(new URL('../src/main.js', import.meta.url), 'utf8');

// Execute the production registrations, not a reimplementation of their guards.
// Neighbouring UI setup is omitted only where it needs an unrelated full screen.
function namedFunction(name) {
  const marker = `function ${name}(`, start = main.indexOf(marker);
  assert.ok(start >= 0, `${name} exists in main.js`);
  assert.equal(main.indexOf(marker, start + marker.length), -1, `${name} is unique`);
  const end = main.indexOf('\nfunction ', start + marker.length);
  return main.slice(start, end < 0 ? undefined : end);
}

function registration(kind) {
  if (kind === 'home') return `${namedFunction('bindHomePartyDrag')}\nbindHomePartyDrag();`;
  const source = namedFunction(kind === 'formation' ? 'bindFormation' : 'refreshMonsterWorkshop');
  const marker = kind === 'formation'
    ? 'document.querySelectorAll("[data-formation-member-drag]")'
    : 'modal.querySelectorAll("[data-workshop-drag-target]")';
  const start = source.indexOf(marker);
  const end = kind === 'formation' ? source.indexOf('\n}', start)
    : source.indexOf('modal.querySelector("[data-workshop-combine]")', start);
  assert.ok(start >= 0 && end > start, `${kind} registration boundaries exist`);
  return source.slice(start, end).trim();
}

class ClassList {
  values = new Set();
  add(...names) { names.forEach(name => this.values.add(name)); }
  remove(...names) { names.forEach(name => this.values.delete(name)); }
  contains(name) { return this.values.has(name); }
  toggle(name, value) {
    const next = value ?? !this.values.has(name);
    if (next) this.values.add(name); else this.values.delete(name);
    return next;
  }
}

class EventSurface {
  listeners = new Map();
  addEventListener(type, listener) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(listener);
  }
  removeEventListener(type, listener) { this.listeners.get(type)?.delete(listener); }
  count(type) { return this.listeners.get(type)?.size ?? 0; }
  emit(type, values = {}) {
    const event = {
      type, pointerId: 11, button: 0, clientX: 50, clientY: 50,
      target: this, currentTarget: this, defaultPrevented: false, stopped: false,
      preventDefault() { this.defaultPrevented = true; },
      stopImmediatePropagation() { this.stopped = true; },
      ...values,
    };
    for (const listener of [...(this.listeners.get(type) ?? [])]) {
      if (this.listeners.get(type)?.has(listener)) listener(event);
      if (event.stopped) break;
    }
    return event;
  }
}

class Node extends EventSurface {
  dataset = {};
  style = {};
  classList = new ClassList();
  children = [];
  selectors = new Set();
  parent = null;
  scrollTop = 100;
  captures = new Set();
  capturedIds = [];
  releasedIds = [];
  rect = {left: 10, right: 90, top: 10, bottom: 90, width: 80, height: 80};
  appendChild(node) { node.parent = this; this.children.push(node); return node; }
  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter(node => node !== this);
    this.parent = null;
  }
  getBoundingClientRect() { return {...this.rect}; }
  closest(selector) { return this.selectors.has(selector) ? this : this.parent?.closest(selector) ?? null; }
  cloneNode() {
    const clone = new Node();
    clone.dataset = {...this.dataset};
    clone.rect = {...this.rect};
    clone.classList.add(...this.classList.values);
    return clone;
  }
  removeAttribute(name) {
    const key = name.replace(/^data-/, '').replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    delete this.dataset[key];
  }
  setPointerCapture(id) { this.captures.add(id); this.capturedIds.push(id); }
  releasePointerCapture(id) { this.captures.delete(id); this.releasedIds.push(id); }
}

class Clock {
  next = 0;
  timers = new Map();
  frames = new Map();
  setTimeout = (callback, delay) => {
    const id = ++this.next;
    this.timers.set(id, {callback, delay});
    return id;
  };
  clearTimeout = id => { this.timers.delete(id); };
  requestAnimationFrame = callback => {
    const id = ++this.next;
    this.frames.set(id, callback);
    return id;
  };
  cancelAnimationFrame = id => { this.frames.delete(id); };
  activate() {
    for (const [id, {callback}] of [...this.timers]) {
      if (!this.timers.has(id)) continue;
      this.timers.delete(id);
      callback();
    }
  }
  frame() {
    for (const [id, callback] of [...this.frames]) {
      if (!this.frames.has(id)) continue;
      this.frames.delete(id);
      callback(16);
    }
  }
}

function fixture(kind) {
  const clock = new Clock(), document = new EventSurface();
  document.body = new Node();
  const cards = Array.from({length: 4}, (_, index) => {
    const node = new Node();
    node.dataset = {homePartyDrop: String(index), formationIndex: String(index)};
    node.selectors.add('[data-home-party-drop]');
    node.selectors.add('[data-formation-index]');
    node.rect = {left: index * 100 + 10, right: index * 100 + 90,
      top: 10, bottom: 90, width: 80, height: 80};
    return node;
  });
  const handle = new Node();
  handle.dataset = {homePartyMember: 'a', formationMemberDrag: 'a', workshopMonster: 'a'};
  handle.parent = cards[0];
  document.querySelectorAll = selector => ({
    '[data-home-party-member]': [handle], '[data-home-party-drop]': cards,
    '[data-formation-member-drag]': [handle],
  })[selector] ?? [];
  document.elementFromPoint = (x, y) => cards.find(node =>
    x >= node.rect.left && x <= node.rect.right && y >= node.rect.top && y <= node.rect.bottom) ?? null;
  const workshopBody = new Node();
  workshopBody.rect = {left: 0, right: 400, top: 0, bottom: 400, width: 400, height: 400};
  const modal = {
    querySelectorAll: selector => selector === '[data-workshop-drag-target]' ? [handle] : [],
    querySelector: selector => selector === '.game-modal-body' ? workshopBody
      : selector === '[data-workshop-target-slot]' ? cards[2] : null,
  };
  const calls = {save: 0, render: 0, refresh: 0, toasts: [], vibrate: []};
  const save = {
    state: {party: ['a', 'b', 'c', 'd'], player: {homePartySlots: ['a', 'b', 'c', 'd']},
      monsters: ['a', 'b', 'c', 'd'].map(id => ({id}))},
    save() { calls.save++; return true; },
  };
  const monsterWorkshop = {targetId: 'b', selected: new Set(['c'])};
  runInNewContext(registration(kind), {
    document, modal, save, monsterWorkshop,
    homePartySlots: state => [...(state.player.homePartySlots ?? state.party)],
    workshopProtected: () => false,
    render: () => { calls.render++; },
    refreshMonsterWorkshop: () => { calls.refresh++; },
    showToast: text => { calls.toasts.push(text); },
    navigator: {vibrate: duration => { calls.vibrate.push(duration); }},
    setTimeout: clock.setTimeout, clearTimeout: clock.clearTimeout,
    requestAnimationFrame: clock.requestAnimationFrame, cancelAnimationFrame: clock.cancelAnimationFrame,
  }, {filename: `main-${kind}-pointer-registration.js`});
  const snapshot = () => JSON.stringify({state: save.state, target: monsterWorkshop.targetId,
    selected: [...monsterWorkshop.selected]});
  const before = snapshot();
  return {kind, clock, document, handle, cards, workshopBody, calls, save, monsterWorkshop,
    snapshot, before,
    begin: () => handle.emit('pointerdown'),
    event: (type, values = {}) => document.emit(type, {clientX: 250, clientY: 50, ...values}),
  };
}

function unchanged(f) {
  assert.equal(f.snapshot(), f.before, 'party order, saved home slots and selected workshop target are unchanged');
  assert.equal(f.calls.save, 0, 'an interrupted gesture must not save');
  assert.equal(f.calls.render, 0, 'an interrupted gesture must not redraw the screen');
  assert.equal(f.calls.refresh, 0, 'an interrupted gesture must not refresh the workshop');
  assert.equal(f.calls.toasts.length, 0, 'no success message is shown');
}

function cleaned(f) {
  for (const type of ['pointermove', 'pointerup', 'pointercancel']) {
    assert.equal(f.document.count(type), 0, `${type} listener was removed`);
  }
  assert.equal(f.clock.timers.size, 0, 'the pending long press was cancelled');
  assert.equal(f.clock.frames.size, 0, 'the workshop auto-scroll was cancelled');
  assert.equal(f.document.body.children.length, 0, 'the drag ghost was removed');
  assert.equal(f.handle.captures.size, 0, 'pointer capture was released');
  for (const node of [f.document.body, f.handle, ...f.cards]) {
    for (const className of ['home-party-dragging', 'home-party-drag-active', 'drop-ready',
      'formation-dragging', 'formation-drop-ready', 'dragging']) {
      assert.equal(node.classList.contains(className), false, `${className} was removed`);
    }
  }
}

function committedOnce(f) {
  if (f.kind === 'workshop') {
    assert.equal(f.monsterWorkshop.targetId, 'a');
    assert.equal(f.monsterWorkshop.selected.size, 0);
    assert.equal(f.calls.refresh, 1);
    assert.equal(f.calls.save, 0, 'choosing a workshop target does not persist a game change');
    assert.deepEqual(f.save.state.party, ['a', 'b', 'c', 'd']);
  } else {
    assert.deepEqual(Array.from(f.save.state.party), f.kind === 'home'
      ? ['c', 'b', 'a', 'd'] : ['b', 'c', 'a', 'd']);
    assert.equal(f.calls.save, 1);
    assert.equal(f.calls.render, 1);
    if (f.kind === 'home') assert.deepEqual(Array.from(f.save.state.player.homePartySlots), ['c', 'b', 'a', 'd']);
    else assert.equal(Object.hasOwn(f.save.state.player, 'homePartySlots'), false);
  }
}

for (const kind of ['home', 'formation', 'workshop']) {
  test(`${kind}: cancelling an active drag over a valid target changes nothing and fully cleans up`, () => {
    const f = fixture(kind);
    f.begin(); f.clock.activate(); f.event('pointermove');
    if (kind === 'workshop') f.clock.frame();
    assert.equal(f.document.body.children.length, 1, 'a real drag began');
    f.event('pointercancel');
    unchanged(f); cleaned(f);
    const flag = kind === 'home' ? 'homeDragSuppress' : kind === 'formation' ? 'formationDragged' : 'workshopDragged';
    assert.notEqual(f.handle.dataset[flag], '1', 'cancellation does not swallow the next ordinary tap');
    if (kind === 'home') assert.equal(f.handle.emit('click').defaultPrevented, false);
    f.event('pointerup'); f.event('pointercancel'); f.clock.activate(); f.clock.frame();
    unchanged(f); cleaned(f);
  });

  test(`${kind}: cancelling before the long press fires cancels the timer and later events`, () => {
    const f = fixture(kind);
    f.begin();
    assert.equal(f.clock.timers.size, 1);
    f.event('pointercancel');
    f.clock.activate(); f.event('pointerup');
    unchanged(f); cleaned(f);
    assert.equal(f.calls.vibrate.length, 0);
  });

  test(`${kind}: a second pointer cannot cancel the pending long press`, () => {
    const f = fixture(kind);
    f.begin();
    f.event('pointermove', {pointerId: 22, clientX: 950});
    f.event('pointerup', {pointerId: 22});
    f.event('pointercancel', {pointerId: 22});
    assert.equal(f.clock.timers.size, 1, 'the initiating pointer still owns the timer');
    for (const type of ['pointermove', 'pointerup', 'pointercancel']) assert.equal(f.document.count(type), 1);
    unchanged(f);
    f.clock.activate(); f.event('pointermove'); f.event('pointerup');
    committedOnce(f); cleaned(f);
  });

  test(`${kind}: another pointer cannot move or finish an active drag`, () => {
    const f = fixture(kind);
    f.begin(); f.clock.activate();
    const ghost = f.document.body.children[0], beforePosition = {...ghost.style};
    const event = f.event('pointermove', {pointerId: 22});
    assert.equal(event.defaultPrevented, false, 'unrelated native input is not blocked');
    assert.deepEqual(ghost.style, beforePosition);
    f.event('pointerup', {pointerId: 22}); f.event('pointercancel', {pointerId: 22});
    assert.equal(f.document.body.children[0], ghost);
    for (const type of ['pointermove', 'pointerup', 'pointercancel']) assert.equal(f.document.count(type), 1);
    unchanged(f);
    f.event('pointermove'); f.event('pointerup');
    committedOnce(f); cleaned(f);
  });

  test(`${kind}: the initiating pointer's normal release preserves the existing result and commits once`, () => {
    const f = fixture(kind);
    f.begin(); f.clock.activate();
    assert.equal(f.calls.vibrate.length, 1);
    f.event('pointermove'); f.event('pointerup');
    committedOnce(f); cleaned(f);
    f.event('pointerup'); f.event('pointercancel');
    committedOnce(f); cleaned(f);
  });

  test(`${kind}: an ordinary short tap never becomes a drag`, () => {
    const f = fixture(kind);
    f.begin(); f.event('pointerup'); f.clock.activate();
    unchanged(f); cleaned(f);
    assert.equal(f.calls.vibrate.length, 0);
  });

  test(`${kind}: moving to scroll before activation still cancels the long press`, () => {
    const f = fixture(kind);
    f.begin();
    const move = f.event('pointermove', {clientX: 50, clientY: 100});
    assert.equal(move.defaultPrevented, false, 'scroll remains available before activation');
    f.clock.activate(); f.event('pointerup');
    unchanged(f); cleaned(f);
    assert.equal(f.calls.vibrate.length, 0);
  });

  test(`${kind}: release outside any target cleans up without changing the selection`, () => {
    const f = fixture(kind);
    f.begin(); f.clock.activate();
    f.event('pointermove', {clientX: 1000, clientY: 1000});
    f.event('pointerup', {clientX: 1000, clientY: 1000});
    unchanged(f); cleaned(f);
  });
}
