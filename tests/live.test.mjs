import { test } from 'node:test';
import assert from 'node:assert/strict';
import { liveSync } from '../public/ui/live.js';

test('#5 接收快照後停止輪詢，斷線重連，切回前景重新同步', () => {
  let poll, change, socket, pulls = 0, received = 0;
  const timers = new Map();
  const host = {
    WebSocket: class { constructor() { socket = this; } close() {} },
    setInterval(fn) { poll = fn; },
    setTimeout(fn, ms) { timers.set(ms, fn); return ms; },
    clearTimeout(ms) { timers.delete(ms); },
  };
  const page = { visibilityState: 'visible', addEventListener(_, fn) { change = fn; } };
  liveSync('wss://example.test', () => pulls++, () => received++, 15000, host, page);
  socket.onmessage({ data: '{"state":{"people":[]}}' });
  poll();
  assert.equal(received, 1);
  assert.equal(pulls, 0);
  socket.onclose();
  poll();
  assert.equal(pulls, 1);
  timers.get(1000)();
  socket.onerror();
  assert.ok(timers.has(2000));
  page.visibilityState = 'hidden'; change(); poll();
  assert.equal(pulls, 1);
  page.visibilityState = 'visible'; change();
  assert.equal(pulls, 2);
});
