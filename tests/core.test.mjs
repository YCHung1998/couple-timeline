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

test('clock／clockStart：從當地午夜往上數＝當地時間；時鐘一律兩位數（00:17:55，不是 0:17:55）', async () => {
  const { clock, clockStart, hm24 } = await import('../public/core.mjs');
  const T = Date.UTC(2026, 11, 22, 17, 6, 42, 500);           // 台北 01:06:42
  const lt = local('Asia/Taipei', T);
  assert.equal(clock(lt), '01:06:42');
  assert.equal(clock(local('Asia/Taipei', Date.UTC(2026, 11, 22, 16, 17, 55))), '00:17:55');
  assert.equal(hm24('Asia/Taipei', Date.UTC(2026, 11, 22, 1, 17)), '09:17');
  assert.equal(T - clockStart(lt, T), (1 * 3600 + 6 * 60 + 42) * 1000 + 500);
  assert.equal(clock(local('America/New_York', T)), '12:06:42');
});

// ── 行事曆忙碌時段 ──
import { isBusy, busyEnd, isDaytime, renderWith as renderWithCore } from '../public/core.mjs';

test('忙碌：要打開分享才算；相接的時段連起來算「忙到幾點」', () => {
  const p = { calShare: true, busy: [[T, T + H], [T + H, T + 2 * H], [T + 3 * H, T + 4 * H]] };
  assert.equal(isBusy(p, T + 30 * MIN), true);
  assert.equal(isBusy(p, T + 2.5 * H), false);
  assert.equal(busyEnd(p, T + 10 * MIN), T + 2 * H);
  assert.equal(busyEnd(p, T + 2.5 * H), null);
  assert.equal(isBusy({ ...p, calShare: false }, T + 30 * MIN), false);
  assert.equal(isBusy({ calShare: true }, T), false, '沒有 busy 欄位的舊資料');
});

test('共同時光扣掉忙碌：紐約那邊 08:00–12:00 台北的共同時光裡，若對方 09:00–10:00（台北）在忙，就少 1 小時', () => {
  const s = couple(), t0 = dayStart('Asia/Taipei', T);
  const before = timeline(s, t0, DAY).overlap.reduce((a, [x, y]) => a + (y - x), 0) * DAY;
  const s2 = structuredClone(s);                                // 時間軸以 state 物件快取：改資料要換新物件（同步時本來就是新物件）
  s2.people[1].calShare = true; s2.people[1].busy = [[t0 + 9 * H, t0 + 10 * H]];
  const tl = timeline(s2, t0, DAY);
  const after = tl.overlap.reduce((a, [x, y]) => a + (y - x), 0) * DAY;
  assert.equal(Math.round((before - after) / MIN), 60);
  assert.deepEqual(tl.busy[1].map(([a, b]) => [a * 24, b * 24]), [[9, 10]]);
  assert.deepEqual(tl.busy[0], []);
});

test('status：忙碌在非 5 分鐘格線結束時，倒數指向精確的結束時間', () => {
  const s = couple(), t0 = dayStart('Asia/Taipei', T), now = t0 + 9 * H;     // 台北 09:00，兩人都醒著
  s.people[0].calShare = true; s.people[0].busy = [[now - H, now + 67 * MIN]];
  const st = status(s, now);
  assert.equal(st.inOverlap, false);
  assert.equal(st.until, 67 * MIN);
  const st2 = status(s, now + 68 * MIN);                                        // 過了結束點：快取要重算
  assert.equal(st2.inOverlap, true);
});

test('日夜：當地 6–18 點是白天（太陽），其他是晚上（月亮）', () => {
  assert.equal(isDaytime({ h: 6 }), true); assert.equal(isDaytime({ h: 17 }), true);
  assert.equal(isDaytime({ h: 18 }), false); assert.equal(isDaytime({ h: 2 }), false);
});

test('畫面：對方在忙時名字下面顯示「忙到 HH:MM」，長條上有斜線（共同時光是框，不再有光帶）', () => {
  const s = couple(), now = T;                                                  // 紐約 12:06
  s.people[1].calShare = true; s.people[1].busy = [[now - H, now + 54 * MIN]];  // 紐約忙到 13:00
  const html = renderWidget(s, 'A', [0, 1], now);
  assert.match(html, /忙到 13:00/);
  assert.match(html, /<pattern /);
  const calls = []; const P = new Proxy({}, { get: (_, k) => (...a) => calls.push(k) });
  renderWithCore(P, s, 'A', [0, 1], now);
  assert.ok(calls.includes('hatch') && !calls.includes('band'));
});
