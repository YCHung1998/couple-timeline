// 伺服器端欄位驗證：node --test tests/state.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultState, applyPersonPatch, applySharedPatch, validTz, ROOM_ID } from '../src/state.js';

test('defaultState：建立者時區合法才採用', () => {
  assert.equal(defaultState('Asia/Taipei').people[0].tz, 'Asia/Taipei');
  assert.equal(defaultState('Mars/Base').people[0].tz, null);
  assert.equal(defaultState(undefined).people[1].tz, null);
});

test('validTz', () => {
  assert.equal(validTz('America/New_York'), true);
  assert.equal(validTz('Nope/Nowhere'), false);
  assert.equal(validTz(''), false);
  assert.equal(validTz(42), false);
});

test('applyPersonPatch：合法欄位會寫入、版本 +1、原物件不變', () => {
  const s = defaultState('Asia/Taipei');
  const r = applyPersonPatch(s, 1, { name: '  Blaire ', tz: 'Europe/London', sleepStart: '22:30', awake: '#AABBCC' });
  assert.equal(r.ok, true);
  assert.equal(r.state.people[1].name, 'Blaire');
  assert.equal(r.state.people[1].tz, 'Europe/London');
  assert.equal(r.state.version, 2);
  assert.equal(s.version, 1);
  assert.equal(s.people[1].name, '對方');
});

test('applyPersonPatch：訊息會記錄時間；空字串可清除訊息', () => {
  const s = defaultState('Asia/Taipei');
  const r = applyPersonPatch(s, 0, { msg: '晚安' }, 1234);
  assert.equal(r.state.people[0].msg, '晚安');
  assert.equal(r.state.people[0].msgAt, 1234);
  assert.equal(applyPersonPatch(r.state, 0, { msg: '' }, 99).state.people[0].msg, '');
});

test('applyPersonPatch：擋掉壞資料', () => {
  const s = defaultState('Asia/Taipei');
  const bad = [
    [0, { tz: 'Mars/Base' }], [0, { sleepStart: '24:00' }], [0, { sleepEnd: '7:00' }],
    [0, { awake: 'red' }], [0, { awake: '#12345' }], [0, { msg: 'x'.repeat(61) }],
    [0, { name: '' }], [0, { name: '一'.repeat(21) }], [0, { msgAt: 5 }], [0, { version: 99 }],
    [0, {}], [0, null], [0, [1, 2]], [2, { name: 'x' }],
  ];
  for (const [i, p] of bad) assert.equal(applyPersonPatch(s, i, p).ok, false, JSON.stringify(p));
});

test('applySharedPatch：只接受兩個共用顏色', () => {
  const s = defaultState('Asia/Taipei');
  assert.equal(applySharedPatch(s, { lineColor: '#ff0000' }).state.lineColor, '#ff0000');
  assert.equal(applySharedPatch(s, { lineColor: 'white' }).ok, false);
  assert.equal(applySharedPatch(s, { people: [] }).ok, false);
});

test('ROOM_ID：只允許 URL-safe 的長 id', () => {
  assert.equal(ROOM_ID.test('abcdefghijklmnopqrstuvwx'), true);
  assert.equal(ROOM_ID.test('short'), false);
  assert.equal(ROOM_ID.test('../../etc/passwd/aaaaaaaaaaa'), false);
});

test('msgFx：只接受六種特效', () => {
  const s = defaultState('Asia/Taipei');
  for (const fx of ['glow', 'bloom', 'ripple', 'bounce', 'type', 'hearts']) assert.equal(applyPersonPatch(s, 0, { msg: 'hi', msgFx: fx }).state.people[0].msgFx, fx);
  assert.equal(applyPersonPatch(s, 0, { msgFx: 'explode' }).ok, false);
});

test('行事曆忙碌時段：只收數字、排序合併、記錄更新時間；關掉分享會清掉', () => {
  const s = defaultState('Asia/Taipei'), now = Date.UTC(2026, 11, 24, 2), h = 3600e3;
  assert.equal(s.people[0].calShare, false);
  assert.deepEqual(s.people[0].busy, []);
  const r = applyPersonPatch(s, 0, { calShare: true, busy: [[now + 3 * h, now + 4 * h], [now, now + h], [now + h / 2, now + 2 * h], [now + 2 * h, now + 2.5 * h]] }, now);
  assert.equal(r.ok, true);
  assert.deepEqual(r.state.people[0].busy, [[now, now + 2.5 * h], [now + 3 * h, now + 4 * h]]);
  assert.equal(r.state.people[0].busyAt, now);
  const off = applyPersonPatch(r.state, 0, { calShare: false }, now + 1);
  assert.deepEqual(off.state.people[0].busy, []);
  assert.equal(off.state.people[0].calShare, false);
});

test('行事曆忙碌時段：擋掉標題、壞格式、太多段、超出時間窗', () => {
  const s = defaultState('Asia/Taipei'), now = Date.UTC(2026, 11, 24, 2), h = 3600e3;
  const bad = [
    { busy: [{ start: now, end: now + h, title: '面試' }] }, { busy: [[now, now + h, '面試']] }, { busy: [['a', 'b']] },
    { busy: [[now + h, now]] }, { busy: [[now, now + 25 * h]] }, { busy: [[now - 30 * h, now - 29 * h]] },
    { busy: [[now + 47 * h, now + 49 * h]] }, { busy: Array.from({ length: 49 }, (_, i) => [now + i * 60e3, now + i * 60e3 + 1000]) },
    { busy: 'busy' }, { calShare: 'yes' }, { busyAt: 5 },
  ];
  for (const p of bad) assert.equal(applyPersonPatch(s, 0, p, now).ok, false, JSON.stringify(p).slice(0, 80));
});

test('忙碌時段往外取整到 15 分鐘（對方只看得到大概）；重新打開分享會回到「等 iPhone 第一次上傳」', () => {
  const s = defaultState('Asia/Taipei'), now = Date.UTC(2026, 11, 24, 2), m = 60e3;
  const r = applyPersonPatch(s, 0, { calShare: true, busy: [[now + 7 * m, now + 52 * m], [now + 70 * m, now + 80 * m]] }, now);
  assert.deepEqual(r.state.people[0].busy, [[now, now + 90 * m]], '10:07–10:52 → 10:00–11:00、11:10–11:20 → 11:00–11:30，相接就合併');
  assert.equal(r.state.people[0].busyAt, now);
  const off = applyPersonPatch(r.state, 0, { calShare: false }, now + m).state;
  assert.equal(off.people[0].busyAt, 0);
  const on = applyPersonPatch(off, 0, { calShare: true }, now + 2 * m).state;
  assert.deepEqual([on.people[0].busy, on.people[0].busyAt], [[], 0], '重新打開：清空，等小工具上傳');
  const again = applyPersonPatch(r.state, 0, { calShare: true }, now + 3 * m).state;
  assert.equal(again.people[0].busyAt, now, '本來就開著，再送一次 calShare:true 不影響');
});
