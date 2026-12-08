import test from 'node:test';
import assert from 'node:assert/strict';
import {productionModule} from '../build615/vm-loader.mjs';

// Exercise the production controller and its actual WebSocket message handler.
// Browser rendering/persistence are boundary fakes; exit/ACK/timer logic is not.
async function fixture(overrides = {}) {
  const sent = [], events = [], timers = new Map(), storage = new Map();
  let nextTimer = 0, confirms = 0, confirmed = true, clearAllowed = true;
  class FakeWebSocket {}
  Object.assign(FakeWebSocket, {CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3});
  const {OnlinePartyController} = await productionModule('src/online/OnlinePartyClient.js', {
    '../ui/screens/OnlinePartyScreen.js?v=3.1.86-build406': {
      ONLINE_STORAGE_KEYS: {autoConnect: 'auto-connect'},
    },
  }, {
    WebSocket: FakeWebSocket,
    setTimeout(fn, delay) { const id = ++nextTimer; timers.set(id, {fn, delay}); return id; },
    clearTimeout(id) { timers.delete(id); },
    queueMicrotask(fn) { events.push('microtask'); queueMicrotask(fn); },
    confirm() { confirms++; return confirmed; },
    localStorage: {getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, String(value))},
  });
  const socket = {
    readyState: FakeWebSocket.OPEN,
    send(raw) { const message = JSON.parse(raw); sent.push(message); events.push('send:' + message.type); },
    close() { this.readyState = FakeWebSocket.CLOSED; events.push('close'); },
  };
  const c = Object.create(OnlinePartyController.prototype);
  Object.assign(c, {
    mounted: true, backgroundActive: true, connectionReady: true,
    ws: socket, roomId: 'OLD123', roomState: {roomId: 'OLD123', phase: 'lobby', members: [{playerId: 'self'}]},
    pendingLeaveOnReconnect: null, pendingLeaveTimer: null, recoverySettlementTasks: new Set(),
    onBack() { events.push('back'); },
    toast(message) { events.push('toast:' + message); },
    _setStatus(kind) { events.push('status:' + kind); },
    _clearRoom() {
      events.push('clear');
      if (!clearAllowed) return false;
      this.roomState = null; this.roomId = null;
      return true;
    },
    _clearMoveInputs() {}, _stopPowerRankingPresenceLoop() {},
    _clearPowerRankingRequests() {}, _notifyPowerRankingCapability() {},
    _ensurePersonalHub() { events.push('new-hub'); },
    connect() { events.push('reconnect'); },
    ...overrides,
  });
  return {
    c, sent, events, socket, timers,
    setConfirmed(value) { confirmed = value; },
    setClearAllowed(value) { clearAllowed = value; },
    confirms: () => confirms,
    tick(delay) {
      for (const [id, timer] of [...timers]) if (timer.delay === delay) { timers.delete(id); timer.fn(); }
    },
  };
}

test('legacy back waits for leaveRoom ACK before navigating or closing the shared socket', async () => {
  const {c, sent, events, socket, timers} = await fixture();
  assert.equal(c.requestExit(() => events.push('navigate')), true);
  assert.deepEqual(sent.map(m => m.type), ['leaveRoom']);
  assert.equal(socket.readyState, 1);
  assert(!events.includes('navigate'));
  c._handleMessage({type: 'leftRoom'});
  assert.equal(events.filter(e => e === 'navigate').length, 1);
  assert(events.indexOf('close') < events.indexOf('navigate'));
  assert.equal(c.pendingLeaveOnReconnect, null);
  assert.equal(timers.size, 0);
  c._handleMessage({type: 'leftRoom'});
  assert.equal(events.filter(e => e === 'navigate').length, 1, 'duplicate ACK must not navigate twice');
});

test('one-person button exits the legacy screen instead of recreating a private hub', async () => {
  const {c, sent, events} = await fixture();
  c.leaveRoom();
  assert.equal(c.pendingLeaveOnReconnect.exitAfter, true);
  assert.deepEqual(sent.map(m => m.type), ['leaveRoom']);
  assert(!events.includes('back'));
  c._handleMessage({type: 'leftRoom'});
  await Promise.resolve();
  assert.equal(events.filter(e => e === 'back').length, 1);
  assert(!events.includes('new-hub'));
  assert(!events.includes('microtask'), 'exit must not schedule _ensurePersonalHub');
});

test('return waits for outstanding result persistence after the server ACK', async () => {
  const {c, events} = await fixture();
  let saved;
  const result = new Promise(resolve => { saved = resolve; });
  c.recoverySettlementTasks.add(result);
  result.then(() => c.recoverySettlementTasks.delete(result));
  c.requestExit();
  c._handleMessage({type: 'leftRoom'});
  assert.equal(c.pendingLeaveOnReconnect.waitingForSettlement, true);
  assert(!events.includes('close'));
  assert(!events.includes('back'));
  saved();
  await result;
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(events.filter(e => e === 'back').length, 1);
});

test('failed progression restoration blocks navigation after the leave ACK', async () => {
  const {c, events, setClearAllowed} = await fixture();
  setClearAllowed(false);
  c.requestExit();
  c._handleMessage({type: 'leftRoom'});
  assert(c.pendingLeaveOnReconnect);
  assert.equal(c.pendingLeaveOnReconnect.allowOfflineExit, false);
  assert(!events.includes('close'));
  assert(!events.includes('back'));
});

test('cancelling exit keeps an active multiplayer room and socket intact', async () => {
  const {c, sent, events, setConfirmed} = await fixture({
    roomState: {roomId: 'OLD123', phase: 'expedition', members: [{playerId: 'self'}, {playerId: 'friend'}]},
  });
  setConfirmed(false);
  assert.equal(c.requestExit(), false);
  assert.equal(c.roomState.phase, 'expedition');
  assert.equal(c.roomState.members.length, 2);
  assert.deepEqual(sent, []);
  assert(!events.includes('close'));
  assert(!events.includes('back'));
});

test('repeated exit clicks keep the first callback and a single pending leave request', async () => {
  const {c, sent, events, confirms} = await fixture();
  c.requestExit(() => events.push('first'));
  c.requestExit(() => events.push('second'));
  assert.deepEqual(sent.map(m => m.type), ['leaveRoom']);
  assert.equal(confirms(), 1);
  c._handleMessage({type: 'leftRoom'});
  assert.equal(events.filter(e => e === 'first').length, 1);
  assert(!events.includes('second'));
});

test('background ranking, race and raid transport is not disconnected by a legacy exit call', async () => {
  const {c, sent, events, socket} = await fixture({mounted: false, backgroundOnly: true});
  const room = c.roomState;
  c.requestExit(() => events.push('navigate'));
  assert.deepEqual(sent, []);
  assert.equal(c.ws, socket);
  assert.equal(socket.readyState, 1);
  assert.equal(c.roomState, room);
  assert(!events.includes('clear'));
  assert.equal(events.filter(e => e === 'navigate').length, 1);
});

for (const [label, flags] of [
  ['authentication', {helloAckPending: true}],
  ['foreground mode', {connectionModePending: true}],
  ['private room creation', {personalHubPending: true}],
  ['room invitation', {pendingRoomJoinId: 'OLD123'}],
]) test('exit during pending ' + label + ' does not hide an unacknowledged room', async () => {
  const {c, sent, events, socket} = await fixture({roomState: null, roomId: null, ...flags});
  assert.equal(c.requestExit(), false);
  assert.deepEqual(sent, []);
  assert.equal(socket.readyState, 1);
  assert.equal(c.mounted, true);
  assert(!events.includes('back'));
  assert(events.some(e => e.startsWith('toast:')));
  Object.assign(c, Object.fromEntries(Object.keys(flags).map(key => [key, false])));
  c.roomId = 'OLD123'; c.roomState = {roomId: 'OLD123', phase: 'lobby'};
  assert.equal(c.requestExit(), true);
  c._handleMessage({type: 'leftRoom'});
  assert.equal(events.filter(e => e === 'back').length, 1);
});

test('exit while the socket is still connecting keeps the foreground screen for authentication', async () => {
  const {c, sent, events, socket} = await fixture({roomState: null, roomId: null});
  socket.readyState = 0;
  assert.equal(c.requestExit(), false);
  assert.deepEqual(sent, []);
  assert.equal(socket.readyState, 0);
  assert(!events.includes('back'));
});

test('a confirmed empty legacy screen closes without sending a room leave', async () => {
  const {c, sent, events} = await fixture({roomState: null, roomId: null});
  assert.equal(c.requestExit(), true);
  assert.deepEqual(sent, []);
  assert.equal(events.filter(e => e === 'back').length, 1);
});

test('empty-room exit does not navigate when local progression restoration fails', async () => {
  const {c, sent, events, setClearAllowed} = await fixture({roomState: null, roomId: null});
  setClearAllowed(false);
  c.requestExit();
  assert.deepEqual(sent, []);
  assert(!events.includes('back'));
});

test('offline legacy exit retains the existing reconnect and explicit four-second fallback', async () => {
  const {c, sent, events, socket, tick} = await fixture();
  socket.readyState = 3; c.connectionReady = false;
  c.requestExit();
  assert.deepEqual(sent, []);
  assert(events.includes('reconnect'));
  assert(!events.includes('back'));
  tick(4000);
  assert.equal(c.pendingLeaveOnReconnect.allowOfflineExit, true);
  c._forceClosePendingRoomLeave();
  assert.equal(events.filter(e => e === 'back').length, 1);
});
