// 第 3 輪：一鍵狀態、想你、專注模式、新手引導旗標、已看到、API 路由：node --test tests/status.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { defaultState, applyPersonPatch, applyFocus, route, STATUS_HOURS, FOCUS_MS as FOCUS_MS_S, localDate, nextLocalTime } from '../src/state.js';
import { personStatus, activeStatus, focusOn, pingLine, STATUS_TEXT, FOCUS_MS, THEMES, H, MIN, local } from '../public/core.mjs';
import { appSource } from './app-source.mjs';

const T = Date.UTC(2026, 11, 24, 6);          // 台北 14:00、紐約 01:00
const couple = () => { const s = defaultState('Asia/Taipei'); Object.assign(s.people[0], { name: 'Eason' }); Object.assign(s.people[1], { name: 'Blaire', tz: 'America/New_York' }); return s; };
const TH = THEMES.night;

test('伺服器與畫面的一鍵狀態種類一致、勿擾時效一致', () => {
  assert.deepEqual(Object.keys(STATUS_TEXT).sort(), Object.keys(STATUS_HOURS).sort());
  assert.equal(FOCUS_MS, FOCUS_MS_S);
});

test('一鍵狀態：送鍵值，伺服器補上 at／until；null 清除；不認得的擋掉', () => {
  const s = couple();
  const r = applyPersonPatch(s, 0, { status: 'later' }, T);
  assert.deepEqual(r.state.people[0].status, { k: 'later', at: T, until: T + 2 * H });
  assert.equal(applyPersonPatch(r.state, 0, { status: null }, T + 1).state.people[0].status, null);
  for (const bad of ['nap', '', 3, { k: 'call' }, true]) assert.equal(applyPersonPatch(s, 0, { status: bad }, T).ok, false, JSON.stringify(bad));
  for (const [k, h] of Object.entries(STATUS_HOURS)) if (h) assert.equal(applyPersonPatch(s, 1, { status: k }, T).state.people[1].status.until, T + h * H, k);
});

test('「要睡了」到那個人的當地起床時間為止', () => {
  const s = couple();                                   // Blaire 07:00 起床；紐約 01:00 → 6 小時後
  const st = applyPersonPatch(s, 1, { status: 'sleep' }, T).state.people[1].status;
  assert.equal(st.until, T + 6 * H);
  assert.deepEqual(local('America/New_York', st.until).h, 7);
  assert.equal(nextLocalTime('Asia/Taipei', '08:00', T), T + 18 * H, '台北 14:00 → 明天 08:00');
});

test('想你：同一個當地日期累加，過了「寄件人當地」午夜從 1 開始', () => {
  let s = couple();
  s = applyPersonPatch(s, 0, { ping: true }, T).state;                     // 台北 14:00
  s = applyPersonPatch(s, 0, { ping: true }, T + 2 * H).state;
  assert.deepEqual([s.people[0].pingN, s.people[0].pingAt], [2, T + 2 * H]);
  s = applyPersonPatch(s, 0, { ping: true }, T + 10 * H).state;           // 台北隔天 00:00 → 重算
  assert.equal(s.people[0].pingN, 1);
  // 同一個時間點，對紐約的人來說還是同一天（紐約 01:00 → 11:00）
  let n = couple();
  n = applyPersonPatch(n, 1, { ping: true }, T).state;
  n = applyPersonPatch(n, 1, { ping: true }, T + 10 * H).state;
  assert.equal(n.people[1].pingN, 2);
  assert.notEqual(localDate('Asia/Taipei', T + 10 * H), localDate('Asia/Taipei', T));
  assert.equal(applyPersonPatch(couple(), 0, { ping: false }, T).ok, false);
  assert.equal(applyPersonPatch(couple(), 0, { pingN: 99 }, T).ok, false, 'pingN 只能由伺服器算');
});

test('專注模式：applyFocus 記下開／關與時間；12 小時後自動失效', () => {
  const s = applyFocus(couple(), 0, true, T).state;
  assert.deepEqual(s.people[0].focus, { on: true, at: T });
  assert.equal(s.version, 2);
  assert.equal(focusOn(s.people[0], T + 11 * H), true);
  assert.equal(focusOn(s.people[0], T + 12 * H), false);
  assert.equal(focusOn(applyFocus(s, 0, false, T + MIN).state.people[0], T + 2 * MIN), false);
  assert.equal(applyFocus(s, 2, true, T).ok, false);
});

test('API 路由：捷徑用的 POST …/focus/on|off；其他方法、壞路徑都擋', () => {
  const id = 'abcdefghijklmnopqrstuvwx';
  assert.deepEqual(route('POST', `/api/rooms/${id}/people/1/focus/on`), { kind: 'focus', room: id, i: 1, on: true });
  assert.deepEqual(route('POST', `/api/rooms/${id}/people/0/focus/off`), { kind: 'focus', room: id, i: 0, on: false });
  assert.equal(route('GET', `/api/rooms/${id}/people/0/focus/on`).kind, 'bad-method');
  assert.equal(route('POST', `/api/rooms/${id}/people/2/focus/on`), null);
  assert.equal(route('POST', `/api/rooms/${id}/people/0/focus/maybe`), null);
  assert.equal(route('POST', `/api/rooms/short/people/0/focus/on`), null);
  assert.deepEqual(route('GET', `/api/rooms/${id}`), { kind: 'get', room: id });
  assert.deepEqual(route('PATCH', `/api/rooms/${id}/people/0`), { kind: 'person', room: id, i: 0 });
  assert.deepEqual(route('PATCH', `/api/rooms/${id}/shared`), { kind: 'shared', room: id });
  assert.deepEqual(route('POST', '/api/rooms'), { kind: 'create' });
  assert.equal(route('GET', '/api/rooms'), null);
  assert.equal(route('PATCH', `/api/rooms/${id}`).kind, 'bad-method');
});

test('狀態字優先順序：勿擾 ＞ 一鍵狀態 ＞ 忙到（行事曆）＞ 睡眠中 ＞ 有空', () => {
  const p = { ...couple().people[1] };                  // 紐約 01:00＝睡眠中
  assert.equal(personStatus(p, T, TH).k, 'sleep');
  p.calShare = true; p.busy = [[T - H, T + H]];
  assert.deepEqual([personStatus(p, T, TH).k, personStatus(p, T, TH).text], ['busy', '忙到 02:00']);
  p.status = { k: 'later', at: T - MIN, until: T + H };
  assert.deepEqual([personStatus(p, T, TH).k, personStatus(p, T, TH).text, personStatus(p, T, TH).color], ['quick', '晚點回', TH.busy]);
  p.focus = { on: true, at: T - MIN };
  assert.deepEqual([personStatus(p, T, TH).text, personStatus(p, T, TH).color], ['勿擾', TH.focus]);
  // 過期就退回下一層
  assert.equal(personStatus(p, T + 13 * H, TH).k, 'free', '勿擾過了 12 小時、一鍵狀態也過期、不在忙、紐約 14:00 醒著');
  assert.equal(activeStatus(p, T + H), null);
  assert.equal(personStatus({ ...p, tz: null }, T, TH).k, 'none');
});

test('想你在小工具上：30 分鐘內、比最新訊息新才顯示；×N 只在第 2 次以後', () => {
  const p = { name: 'Blaire', pingAt: T, pingN: 1, msg: '早安', msgAt: T - H };
  assert.match(pingLine(p, T + MIN), /^Blaire：♥( 早安| 晚安)?$/);
  assert.match(pingLine({ ...p, pingN: 3 }, T + MIN), /^Blaire：♥( 早安| 晚安)? ×3$/);
  assert.equal(pingLine(p, T + 31 * MIN), '');
  assert.equal(pingLine({ ...p, msgAt: T + MIN }, T + 2 * MIN), '', '之後傳了訊息就換成訊息');
  assert.equal(pingLine({ name: 'Blaire', pingAt: 0 }, T), '');
});

test('新手引導旗標、已看到：只收對的型別', () => {
  const s = couple();
  assert.equal(s.people[0].onboarded, false);
  assert.equal(applyPersonPatch(s, 0, { onboarded: true }, T).state.people[0].onboarded, true);
  assert.equal(applyPersonPatch(s, 0, { onboarded: 'yes' }, T).ok, false);
  assert.equal(applyPersonPatch(s, 0, { seenMsgAt: T }, T).state.people[0].seenMsgAt, T);
  for (const bad of [-1, 1.5, '1', null]) assert.equal(applyPersonPatch(s, 0, { seenMsgAt: bad }, T).ok, false, String(bad));
  assert.equal(applyPersonPatch(s, 0, { focus: { on: true, at: T } }, T).ok, false, '勿擾只能從捷徑的路由改');
});

test('對方的手機（me=1）一律不顯示「邀請對方」（以前第二次打開會分享到 Eason 自己的連結）', () => {
  const app = appSource();
  const start = app.slice(app.indexOf('async function start()'));
  assert.match(start, /\n  if \(me === 1\) \$\('share'\)\.hidden = true;/, '要在 start() 的最外層，不能包在「第一次打開」的條件裡');
});
