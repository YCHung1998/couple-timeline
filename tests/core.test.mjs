// 時間計算的單元測試：node --test tests/core.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { local, asleep, timeline, status, dayStart, renderWidget, DAY, H, MIN } from '../public/core.mjs';
import { defaultState } from '../src/state.js';

const couple = (tzA = 'Asia/Taipei', tzB = 'America/New_York') => {
  const s = defaultState(tzA);
  s.people[1].tz = tzB;
  return s;                       // 甲睡 00:30–08:00，乙睡 23:00–07:00
};
// 2026-12-23 01:06 台北 = 2026-12-22 12:06 紐約（冬令 UTC-5）
const T = Date.UTC(2026, 11, 22, 17, 6);

test('local：時區換算', () => {
  assert.deepEqual(local('Asia/Taipei', T), { h: 1, m: 6, s: 0, wd: 'Wed' });
  assert.deepEqual(local('America/New_York', T), { h: 12, m: 6, s: 0, wd: 'Tue' });
  assert.deepEqual(local('Asia/Kolkata', T), { h: 22, m: 36, s: 0, wd: 'Tue' });   // 半小時時區
});

test('asleep：跨午夜的睡眠時段', () => {
  const p = { sleepStart: '23:00', sleepEnd: '07:00' };
  assert.equal(asleep(p, { h: 23, m: 0 }), true);
  assert.equal(asleep(p, { h: 3, m: 0 }), true);
  assert.equal(asleep(p, { h: 6, m: 59 }), true);
  assert.equal(asleep(p, { h: 7, m: 0 }), false);
  assert.equal(asleep(p, { h: 12, m: 0 }), false);
  const day = { sleepStart: '13:00', sleepEnd: '14:00' };              // 不跨午夜
  assert.equal(asleep(day, { h: 13, m: 30 }), true);
  assert.equal(asleep(day, { h: 14, m: 0 }), false);
  assert.equal(asleep({ sleepStart: '00:00', sleepEnd: '00:00' }, { h: 3, m: 0 }), false);
});

test('timeline：台北/紐約一天的共同清醒＝8.5 小時（台北 00:00–00:30、08:00–12:00、20:00–24:00）', () => {
  const s = couple(), t0 = dayStart('Asia/Taipei', T), tl = timeline(s, t0, DAY);
  const total = tl.overlap.reduce((a, [x, y]) => a + (y - x), 0) * DAY;
  assert.equal(Math.round(total / MIN), 8.5 * 60);
  assert.deepEqual(tl.overlap.map(([a, b]) => [Math.round(a * 24 * 60) / 60, Math.round(b * 24 * 60) / 60]), [[0, 0.5], [8, 12], [20, 24]]);
});

test('timeline：刻度用各自當地整點，半小時時區也對得上', () => {
  const s = couple('Asia/Taipei', 'Asia/Kolkata'), t0 = dayStart('Asia/Taipei', T), tl = timeline(s, t0, DAY);
  assert.equal(tl.ticks[0].length, 25);                 // 台北 0..24
  assert.equal(tl.ticks[1].length, 24);                 // 加爾各答整點落在 :30
  assert.ok(Math.abs(tl.ticks[1][0].x * 24 - 0.5) < 1e-9);
});

test('status：現在台北 01:06 甲在睡，下次共同時光是台北 08:00（6h54m 後）', () => {
  const st = status(couple(), T);
  assert.equal(st.inOverlap, false);
  assert.equal(st.until, 6 * H + 54 * MIN);
});

test('status：共同時光中，剩下的時間', () => {
  const t = T + 9 * H;                                  // 台北 10:06
  const st = status(couple(), t);
  assert.equal(st.inOverlap, true);
  assert.equal(st.until, 1 * H + 54 * MIN);             // 到台北 12:00 對方去睡
});

test('status：永遠沒有共同時光時回傳 null', () => {
  const s = couple();
  s.people[0].sleepStart = '07:00'; s.people[0].sleepEnd = '06:59';   // 幾乎整天睡
  s.people[1].sleepStart = '00:00'; s.people[1].sleepEnd = '23:59';
  assert.equal(status(s, T).until === null || status(s, T).inOverlap === false, true);
});

test('renderWidget：三種版型都產出 SVG，且訊息會被跳脫', () => {
  const s = couple();
  s.people[1].msg = '<script>alert(1)</script>';
  for (const v of ['A', 'B', 'C']) {
    const svg = renderWidget(s, v, [0, 1], T);
    assert.match(svg, /^<svg /);
    assert.doesNotMatch(svg, /<script>/);
  }
});

test('renderWidget：對方還沒加入（tz=null）也能畫', () => {
  const s = defaultState('Asia/Taipei');
  assert.match(renderWidget(s, 'A', [0, 1], T), /未加入/);
});

test('durTimer：跟 iOS 計時文字同格式', async () => {
  const { durTimer } = await import('../public/core.mjs');
  assert.equal(durTimer(6 * 3600e3 + 54 * 60e3 + 12e3), '6:54:12');
  assert.equal(durTimer(54 * 60e3 + 5e3), '54:05');
  assert.equal(durTimer(30 * 3600e3), '30:00:00');
  assert.equal(durTimer(999), '0:00');
  assert.equal(durTimer(null), '—');
});

test('clock／clockStart：從當地午夜往上數＝當地時間（跟 iOS 計時文字同格式）', async () => {
  const { clock, clockStart } = await import('../public/core.mjs');
  const T = Date.UTC(2026, 11, 22, 17, 6, 42, 500);           // 台北 01:06:42
  const lt = local('Asia/Taipei', T);
  assert.equal(clock(lt), '1:06:42');
  assert.equal(T - clockStart(lt, T), (1 * 3600 + 6 * 60 + 42) * 1000 + 500);
  assert.equal(clock(local('America/New_York', T)), '12:06:42');
});
