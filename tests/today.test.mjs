// 共同時光的計算（未加入、行事曆過時、最短 15 分鐘、都有行程時的退路）與「今天的共同時光」卡：node --test tests/today.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { status, overlapWindows, overlapSpans, calState, msgAge, agoZh, personStatus, liveState, renderWidget, THEMES,
  BUSY_STALE, DAY, H, MIN } from '../public/core.mjs';
import { defaultState } from '../src/state.js';

// 甲（台北）睡 00:30–08:00，乙（紐約）睡 23:00–07:00 → 每天兩段共同時光：
//   UTC 00:00–04:00（台北 08:00–12:00＝紐約 19:00–23:00）、UTC 12:00–16:30（台北 20:00–00:30＝紐約 07:00–11:30）
const couple = () => { const s = defaultState('Asia/Taipei'); s.people[1].tz = 'America/New_York'; s.people[1].name = 'Blaire'; return s; };
const T = Date.UTC(2026, 11, 22, 17, 6);              // 台北 01:06（甲在睡），下一段是 UTC 00:00
const U = (d, h, m = 0) => Date.UTC(2026, 11, d, h, m);

test('對方還沒加入：不倒數、沒有共同時光（以前會用預設睡眠時間算出假的倒數）', () => {
  const s = defaultState('Asia/Taipei');               // 對方 tz＝null
  const st = status(s, T);
  assert.equal(st.joined, false);
  assert.equal(st.until, null);
  assert.equal(st.inOverlap, false);
  assert.deepEqual(overlapWindows(s, T), { kind: 'none', joined: false, list: [] });
  const svg = renderWidget(s, 'A', [0, 1], T);
  assert.match(svg, /等對方加入/);
  assert.doesNotMatch(svg, /距離共同時光|還剩/);
  assert.match(renderWidget(s, 'C', [0, 1], T), /等對方/);
});

test('共同時光短於 15 分鐘不算；剛好 15 分鐘算', () => {
  const s = couple();
  s.people[0].calShare = true; s.people[0].busyAt = T;
  s.people[0].busy = [[U(23, 0), U(23, 3, 50)]];      // 第一段只剩 UTC 03:50–04:00（10 分鐘）→ 不算
  let w = overlapWindows(s, T);
  assert.equal(w.list[0].start, U(23, 12), '跳過 10 分鐘的小空檔，下一段是 UTC 12:00');
  assert.equal(status(s, T).until, U(23, 12) - T);
  const s2 = structuredClone(s); s2.people[0].busy = [[U(23, 0), U(23, 3, 45)]];   // 剩 15 分鐘 → 算
  w = overlapWindows(s2, T);
  assert.deepEqual([w.list[0].start, w.list[0].end], [U(23, 3, 45), U(23, 4)]);
});

test('長時段跨過計算範圍的邊界時，不會被誤判成太短', () => {
  const s = couple(), from = U(23, 3, 55), to = U(23, 12, 5);   // 範圍只切到 UTC 00:00–04:00 那段的最後 5 分鐘
  assert.deepEqual(overlapSpans(s, from, to), [[from, U(23, 4)], [U(23, 12), to]]);
});

test('醒著的時間都有行程：沒有共同時光時，退而顯示「兩人都醒著」的時段（標「有行程」）', () => {
  const s = couple();
  Object.assign(s.people[1], { calShare: true, busyAt: T, busy: [[U(22, 12), U(23, 12)], [U(23, 12), U(24, 12)], [U(24, 12), U(25, 12)]] });   // 乙接下來 48 小時都在忙
  const st = status(s, T);
  assert.equal(st.until, null);
  assert.ok(st.fallback, '有「都醒著」的退路');
  assert.equal(st.fallback.until, U(23, 0) - T);
  const w = overlapWindows(s, T);
  assert.equal(w.kind, 'awake');
  assert.equal(w.list[0].start, U(23, 0));
  assert.match(renderWidget(s, 'A', [0, 1], T), /兩人都醒著 [\d.]+ 小時，但都排了行程|醒著的時間都有行程/);
  const c = renderWidget(s, 'C', [0, 1], T);
  assert.match(c, />兩人都醒著</); assert.match(c, />但都排了行程</);
});

test('行事曆超過 24 小時沒更新：不拿來扣共同時光；3 小時內正常', () => {
  const s = couple();
  Object.assign(s.people[1], { calShare: true, busy: [[U(22, 23), U(23, 5)]] });   // 蓋掉 UTC 00:00–04:00 那段
  s.people[1].busyAt = T - 2 * H;
  assert.equal(overlapWindows(s, T).list[0].start, U(23, 12), '新資料：那段被行程蓋掉');
  const old = structuredClone(s); old.people[1].busyAt = T - BUSY_STALE - MIN;
  assert.equal(overlapWindows(old, T).list[0].start, U(23, 0), '過時資料：不算');
  assert.equal(liveState(old, T).people[1].busy.length, 0);
  assert.equal(liveState(s, T), s, '沒有過時資料時回傳同一個物件（快取才有效）');
});

test('今天的共同時光：每段附上兩人各自的當地時間與「明天」', () => {
  const w = overlapWindows(couple(), T);
  assert.equal(w.kind, 'free');
  assert.equal(w.list.length, 3);
  const [a, b] = w.list;
  assert.deepEqual(a.local, [{ from: '08:00', to: '12:00', day: 0 }, { from: '19:00', to: '23:00', day: 0 }]);   // 台北今天早上＝紐約今天晚上
  assert.deepEqual(b.local, [{ from: '20:00', to: '00:30', day: 0 }, { from: '07:00', to: '11:30', day: 1 }]);   // 紐約那邊已經是明天
  assert.equal(a.dur, 4 * H);
  assert.equal(a.now, false);
  const inside = overlapWindows(couple(), U(23, 1));
  assert.equal(inside.list[0].now, true, '進行中的那段排第一');
});

test('行事曆分享狀態（兩人都看得到）：未分享／等 iPhone 第一次上傳／已分享 · N 分鐘前／超過一天沒更新', () => {
  assert.equal(calState({ calShare: false }, T).k, 'off');
  assert.equal(calState({ calShare: true, busyAt: 0 }, T).k, 'wait');
  const on = calState({ calShare: true, busyAt: T - 5 * MIN }, T);
  assert.equal(on.k, 'on'); assert.match(on.text, /5 分鐘前/);
  assert.equal(calState({ calShare: true, busyAt: T - 25 * H }, T).k, 'stale');
});

test('訊息多久前：1 小時內不標，之後「3 小時前」「2 天前」；狀態字顏色', () => {
  assert.equal(msgAge({ msg: '嗨', msgAt: T - 30 * MIN }, T), '');
  assert.equal(msgAge({ msg: '嗨', msgAt: T - 3 * H }, T), '3 小時前');
  assert.equal(agoZh(2 * DAY + H), '2 天前');
  const s = couple(), th = THEMES.night;
  assert.deepEqual([personStatus(s.people[0], T, th).k, personStatus(s.people[0], T, th).color], ['sleep', th.secondary]);
  assert.equal(personStatus(s.people[1], T, th).color, th.free);
  s.people[1].calShare = true; s.people[1].busy = [[T - H, T + 54 * MIN]];
  assert.deepEqual([personStatus(s.people[1], T, th).text, personStatus(s.people[1], T, th).color], ['忙到 13:00', th.busy]);
  assert.equal(personStatus({ tz: null }, T, th).text, '尚未加入');
});

test('小工具上的訊息：「● 訊息」＋ 11pt 灰色的多久前；超過 6 小時就不顯示（不會看起來像現在）', () => {
  const s = couple(); Object.assign(s.people[1], { msg: '晚安', msgAt: T - 3 * H });
  let svg = renderWidget(s, 'A', [0, 1], T);
  assert.match(svg, />晚安</); assert.match(svg, /font-size="11" fill="#98989F"[^>]*>3 小時前</);
  assert.doesNotMatch(svg, /Blaire · 3 小時前：/, '底列不再重複名字');
  s.people[1].msgAt = T - 8 * H;
  svg = renderWidget(s, 'A', [0, 1], T);
  assert.doesNotMatch(svg, />晚安</, '8 小時前的留言不放在底列');
  const c = renderWidget(s, 'C', [0, 1], T);
  assert.doesNotMatch(c, />晚安</); assert.doesNotMatch(c, />8 小時前</);
});
