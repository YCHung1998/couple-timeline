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
  const r = applyPersonPatch(s, 1, { name: '  小美 ', tz: 'Europe/London', sleepStart: '22:30', awake: '#AABBCC' });
  assert.equal(r.ok, true);
  assert.equal(r.state.people[1].name, '小美');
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
