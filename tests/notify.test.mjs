// 小工具通知、出差換時區（第 7 輪）：node --test tests/notify.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { planNotifications, tzMoved, tzOffset, notifyOf, overlapWindows } from '../public/core.mjs';
import { defaultState, applyPersonPatch } from '../src/state.js';
import { installScriptable, shownText, footerOf } from './scriptable-mock.mjs';

const MIN = 60e3, H = 60 * MIN;
const ON = { overlap: true, overlapLead: 10, msg: true, ping: true };
// 固定在台北 2027-01-06（週三）15:00：共同時光（台北 20:00–00:30 ＝ 紐約 07:00–11:30）還沒開始
const T0 = Date.UTC(2027, 0, 6, 7, 0);
function room(notify = ON) {
  const s = defaultState('Asia/Taipei');
  Object.assign(s.people[0], { name: 'Eason', notify });
  Object.assign(s.people[1], { name: 'Blaire', tz: 'America/New_York' });
  return s;
}

test('notify 欄位：只收四個鍵、布林、提前量 0／10／30；null＝關', () => {
  const s = room(null);
  assert.ok(applyPersonPatch(s, 0, { notify: ON }).ok);
  assert.ok(applyPersonPatch(s, 0, { notify: null }).ok);
  for (const bad of [{ ...ON, overlapLead: 15 }, { ...ON, msg: 'yes' }, { overlap: true }, { ...ON, extra: 1 }, [], 'on'])
    assert.equal(applyPersonPatch(s, 0, { notify: bad }).ok, false, JSON.stringify(bad));
  assert.deepEqual(notifyOf(s.people[0]), { overlap: false, overlapLead: 10, msg: false, ping: false }, '沒設定＝全關');
});

test('共同時光：排一則，時間＝開始前 10 分鐘，內文有兩人當地時間；沒變就不重排', () => {
  const s = room();
  const p1 = planNotifications(s, 0, T0, null, 'x');
  assert.equal(p1.schedule.length, 1);
  const w = overlapWindows(s, T0).list[0];
  assert.equal(p1.schedule[0].at, w.start - 10 * MIN);
  assert.equal(p1.schedule[0].id, 'x-overlap');
  assert.equal(p1.schedule[0].body, '再 10 分鐘就是共同時光（你 20:00 · Blaire 07:00），到 00:30');
  const p2 = planNotifications(s, 0, T0 + 5 * MIN, p1.cache, 'x');
  assert.equal(p2.schedule.length + p2.remove.length, 0, '同一個時間不重排');
});

test('共同時光：時間變了就改期；準時（0 分）的文字；關掉或沒有了就取消', () => {
  const s = room({ ...ON, overlapLead: 0 });
  const p1 = planNotifications(s, 0, T0, null, 'x');
  assert.match(p1.schedule[0].body, /^共同時光開始了（你 20:00/);
  const later = applyPersonPatch(s, 0, { sleepStart: '01:00' }, T0).state;   // 結束時間變了但開始沒變：不重排
  assert.equal(planNotifications(later, 0, T0, p1.cache, 'x').schedule.length, 0);
  const shifted = applyPersonPatch(s, 1, { sleepEnd: '08:00' }, T0).state;   // Blaire 晚一小時起：開始改成 21:00
  const p2 = planNotifications(shifted, 0, T0, p1.cache, 'x');
  assert.equal(p2.schedule.length, 1);
  assert.equal(p2.schedule[0].at - p1.schedule[0].at, H);
  const off = applyPersonPatch(s, 0, { notify: { ...ON, overlap: false } }, T0).state;
  const p3 = planNotifications(off, 0, T0, p2.cache, 'x');
  assert.deepEqual(p3.remove, ['x-overlap']);
  assert.equal(p3.cache.overlapAt, null);
  assert.deepEqual(planNotifications(off, 0, T0, p3.cache, 'x').remove, [], '已經取消過就不再取消');
});

test('對方還沒加入：不排共同時光、不送任何通知', () => {
  const s = room(); s.people[1].tz = null;
  Object.assign(s.people[1], { msg: '嗨', msgAt: T0 });
  const p = planNotifications(s, 0, T0, { init: true }, 'x');
  assert.equal(p.schedule.length + p.deliver.length, 0);
});

test('留言、想你、一鍵狀態：第一次只記下來不送；之後比上次新才送；自己的不送', () => {
  let s = room();
  s = applyPersonPatch(s, 1, { msg: '早安' }, T0 - H).state;
  const first = planNotifications(s, 0, T0, null, 'x');
  assert.equal(first.deliver.length, 0, '第一次執行不補送舊的');
  s = applyPersonPatch(s, 1, { msg: '想你了' }, T0 + MIN).state;
  s = applyPersonPatch(s, 1, { ping: true }, T0 + 2 * MIN).state;
  s = applyPersonPatch(s, 1, { status: 'call' }, T0 + 3 * MIN).state;
  s = applyPersonPatch(s, 0, { msg: '我自己的' }, T0 + 4 * MIN).state;
  const p = planNotifications(s, 0, T0 + 5 * MIN, first.cache, 'x');
  assert.deepEqual(p.deliver.map(d => d.id), ['x-msg', 'x-ping', 'x-status']);
  assert.equal(p.deliver[0].title, 'Blaire'); assert.equal(p.deliver[0].body, '想你了');
  assert.match(p.deliver[1].body, /^Blaire：♥( 早安| 晚安)?$/);
  assert.match(p.deliver[2].body, /^可以打給我（\d\d:\d\d 前）$/);
  assert.equal(planNotifications(s, 0, T0 + 6 * MIN, p.cache, 'x').deliver.length, 0, '同一則不送第二次');
});

test('關掉的種類不送；之後才打開也不會補送舊的', () => {
  let s = room({ ...ON, msg: false, ping: false });
  const first = planNotifications(s, 0, T0, null, 'x');
  s = applyPersonPatch(s, 1, { msg: '在嗎' }, T0 + MIN).state;
  const p = planNotifications(s, 0, T0 + 2 * MIN, first.cache, 'x');
  assert.equal(p.deliver.length, 0);
  s = applyPersonPatch(s, 0, { notify: ON }, T0 + 3 * MIN).state;
  assert.equal(planNotifications(s, 0, T0 + 4 * MIN, p.cache, 'x').deliver.length, 0, '打開前的那則不補送');
});

test('超過 12 小時的舊事件不送（手機關機一整天後）', () => {
  let s = room();
  const first = planNotifications(s, 0, T0, null, 'x');
  s = applyPersonPatch(s, 1, { msg: '昨天的' }, T0 + MIN).state;
  assert.equal(planNotifications(s, 0, T0 + 13 * H, first.cache, 'x').deliver.length, 0);
});

test('出差換時區：時差不同才算；同時差的城市、認不得的時區都不算', () => {
  assert.equal(tzMoved('Asia/Taipei', 'Asia/Tokyo', T0), true);
  assert.equal(tzMoved('Asia/Taipei', 'Asia/Shanghai', T0), false, '同樣 UTC+8');
  assert.equal(tzMoved('Asia/Taipei', 'Asia/Taipei', T0), false);
  assert.equal(tzMoved('Asia/Taipei', 'Mars/Base', T0), false);
  assert.equal(tzMoved('Asia/Taipei', '', T0), false);
  assert.equal(tzOffset('Asia/Kolkata', T0), 330);
  assert.equal(tzOffset('America/New_York', T0), -300);
  assert.equal(tzOffset('America/New_York', Date.UTC(2027, 6, 1)), -240, '夏令時間');
});

// ── 小工具：真的交給 Scriptable 的 Notification ──
const read = p => readFileSync(new URL('../public/' + p, import.meta.url), 'utf8');
const ROOM = 'notifyroom_aaaaaaaaaaaaaa', LINK = `https://example.test/?room=${ROOM}&me=0`;
function widget(s, opts = {}) {
  const files = { '/widget/main.js': read('widget/main.js'), '/core.mjs': read('core.mjs'), [`/api/rooms/${ROOM}`]: () => JSON.stringify({ state: s.cur }) };
  return installScriptable({ files, parameter: LINK, ...opts });
}

test('小工具：排共同時光通知（固定 id、點了打開網站）；再跑一次沒變就不重排；有新留言立刻送', async () => {
  const s = { cur: room() };
  const e = widget(s);
  await e.run();
  assert.equal(e.out.scheduled.length, 1);
  const n = e.out.scheduled[0];
  assert.equal(n.id, `our-time-${ROOM}-0-overlap`);
  assert.equal(n.url, LINK);
  assert.equal(n.thread, `our-time-${ROOM}`);
  assert.ok(n.at > Date.now());
  await e.run();
  assert.equal(e.out.scheduled.length, 1, '沒變不重排');
  s.cur = applyPersonPatch(s.cur, 1, { msg: '晚安' }).state;
  await e.run();
  assert.equal(e.out.scheduled.length, 2);
  assert.deepEqual([e.out.scheduled[1].title, e.out.scheduled[1].body], ['Blaire', '晚安']);
  assert.ok(e.out.scheduled[1].at - Date.now() < 5000, '立刻送');
});

test('小工具：通知全關時什麼都不排；關掉共同時光會取消已排的', async () => {
  const s = { cur: room(null) };
  const e = widget(s);
  await e.run();
  assert.equal(e.out.scheduled.length, 0);
  s.cur = applyPersonPatch(s.cur, 0, { notify: ON }).state;
  await e.run();
  assert.equal(e.out.scheduled.length, 1);
  s.cur = applyPersonPatch(s.cur, 0, { notify: { ...ON, overlap: false } }).state;
  await e.run();
  assert.deepEqual(e.out.removed, [`our-time-${ROOM}-0-overlap`]);
});

test('小工具：通知丟錯（沒權限）或沒有 Notification 時照常畫', async () => {
  for (const opts of [{ notifyFail: true }, { notifications: false }]) {
    const e = widget({ cur: room() }, opts);
    const w = await e.run();
    assert.ok(w && w.backgroundImage, JSON.stringify(opts));
  }
});

test('小工具：手機時區跟設定的時差不同 → 右下角「時區不同？打開網站更新」；同時差不提醒', async () => {
  const moved = await widget({ cur: room(null) }, { deviceTz: 'Asia/Tokyo' }).run();
  assert.match(shownText(moved), /^時區不同？(打開網站更新)?$/m, '放得下寫完整，共同時光中放不下就寫短的（不會截成「打開網…」）');
  assert.doesNotMatch(shownText(moved), /打開網…/);
  const same = await widget({ cur: room(null) }, { deviceTz: 'Asia/Shanghai' }).run();
  assert.doesNotMatch(shownText(same), /時區不同/);
});
