// 第 5 輪：週末作息、今晚晚睡、上班時間（core 的作息引擎＋伺服器驗證）：node --test tests/schedule.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sleepIntervals, workIntervals, sleepingAt, workingAt, personStatus, status, timeline, overlapWindows, tonightInfo, tonightKey,
  overlapSpans, zoned, THEMES, H, MIN, DAY, local } from '../public/core.mjs';
import { defaultState, applyPersonPatch, tonightDate } from '../src/state.js';

const iso = t => new Date(t).toISOString().slice(0, 16);
const NY = 'America/New_York', TPE = 'Asia/Taipei';

test('zoned：牆上時間 → 絕對時間（日光節約時間前後、半小時時區）', () => {
  assert.equal(iso(zoned(NY, 2027, 3, 14, 8, 0)), '2027-03-14T12:00');   // 切換當天早上：EDT
  assert.equal(iso(zoned(NY, 2027, 3, 13, 23, 0)), '2027-03-14T04:00');  // 前一晚：EST
  assert.equal(iso(zoned(NY, 2027, 11, 7, 8, 0)), '2027-11-07T13:00');   // 秋天退回 EST
  assert.equal(iso(zoned('Asia/Kolkata', 2026, 12, 24, 7, 7)), '2026-12-24T01:37');
});

test('共同時光：起點在跨夜睡眠內，行事曆起訖不在五分鐘刻度', () => {
  const at = (h, m) => zoned(TPE, 2026, 12, 24, h, m);
  const s = defaultState(TPE);
  for (const p of s.people) Object.assign(p, { tz: TPE, sleepStart: '23:17', sleepEnd: '07:03' });
  Object.assign(s.people[0], { calShare: true, busy: [[at(8, 11), at(8, 29)]] });
  assert.deepEqual(overlapSpans(s, at(6, 0), at(9, 0)), [
    [at(7, 3), at(8, 11)], [at(8, 29), at(9, 0)]
  ]);
});

test('睡眠區段：跨午夜、日光節約時間那晚只睡 7 小時', () => {
  const p = { tz: NY, sleepStart: '23:00', sleepEnd: '07:00' };
  const w = sleepIntervals(p, Date.UTC(2027, 2, 13, 12), Date.UTC(2027, 2, 15, 12));
  assert.deepEqual(w.map(([a, b]) => [iso(a), iso(b)]), [['2027-03-14T04:00', '2027-03-14T11:00'], ['2027-03-15T03:00', '2027-03-15T11:00']]);
  assert.equal((w[0][1] - w[0][0]) / H, 7, '春天那晚少一小時');
});

test('週末作息：套用在週五、週六晚上那兩覺（凌晨才睡也算前一晚）', () => {
  // 台北：平日 00:30–08:00，週末 02:00–10:30。2026-12-25 是週五
  const p = { tz: TPE, sleepStart: '00:30', sleepEnd: '08:00', sleepWeekend: { start: '02:00', end: '10:30' } };
  const w = sleepIntervals(p, Date.UTC(2026, 11, 24, 8), Date.UTC(2026, 11, 28, 8)).map(([a, b]) => [local(TPE, a), local(TPE, b)].map(l => `${l.wd} ${l.h}:${String(l.m).padStart(2, '0')}`));
  assert.deepEqual(w, [
    ['Fri 0:30', 'Fri 8:00'],    // 週四晚上 → 平日
    ['Sat 2:00', 'Sat 10:30'],   // 週五晚上 → 週末
    ['Sun 2:00', 'Sun 10:30'],   // 週六晚上 → 週末
    ['Mon 0:30', 'Mon 8:00'],    // 週日晚上 → 平日
  ]);
  // 晚上入睡的人（23:00）：週五 23:00 就用週末的
  const q = { tz: TPE, sleepStart: '23:00', sleepEnd: '07:00', sleepWeekend: { start: '23:30', end: '09:00' } };
  const fri = sleepIntervals(q, Date.UTC(2026, 11, 25, 8), Date.UTC(2026, 11, 26, 8))[0];
  assert.deepEqual([local(TPE, fri[0]).h, local(TPE, fri[0]).m, local(TPE, fri[1]).h], [23, 30, 9]);
});

test('今晚晚睡：只改那一晚，隔天恢復；凌晨 5 點前說的「今晚」是正在過的這一晚', () => {
  const t = Date.UTC(2026, 11, 24, 13);                    // 台北 21:00 週四
  assert.equal(tonightKey(TPE, t), '2026-12-24');
  assert.equal(tonightKey(TPE, Date.UTC(2026, 11, 24, 18)), '2026-12-24', '台北凌晨 2 點還算 24 號那晚');
  assert.equal(tonightDate(TPE, Date.UTC(2026, 11, 24, 18)), '2026-12-24', '伺服器同一個規則');
  const p = { tz: TPE, sleepStart: '00:30', sleepEnd: '08:00', sleepTonight: { start: '02:00', end: '09:30', date: '2026-12-24' } };
  const w = sleepIntervals(p, t, t + 2 * DAY).map(([a, b]) => [local(TPE, a), local(TPE, b)].map(l => `${l.h}:${String(l.m).padStart(2, '0')}`));
  assert.deepEqual(w, [['2:00', '9:30'], ['0:30', '8:00']]);
  assert.equal(sleepingAt(p, Date.UTC(2026, 11, 24, 17)), false, '台北 01:00：平常已經睡了，今晚還醒著');
  const ti = tonightInfo(p, t);
  assert.deepEqual(ti && [ti.start, ti.end, ti.normal.start, ti.normal.end], ['02:00', '09:30', '00:30', '08:00']);
  assert.equal(tonightInfo(p, Date.UTC(2026, 11, 25, 2)), null, '那一晚結束後就不顯示');
});

test('上班時間：週一到週五 09:00–18:00 算忙；夜班隔天下班；狀態寫「上班中」', () => {
  const p = { name: 'A', tz: TPE, sleepStart: '00:30', sleepEnd: '08:00', work: { start: '09:00', end: '18:00', days: [1, 2, 3, 4, 5] } };
  const thu10 = Date.UTC(2026, 11, 24, 2), sat10 = Date.UTC(2026, 11, 26, 2);
  assert.equal(workingAt(p, thu10), true);
  assert.equal(workingAt(p, sat10), false, '週六不上班');
  assert.equal(personStatus(p, thu10, THEMES.night).text, '上班中');
  assert.equal(personStatus(p, sat10, THEMES.night).text, '醒著');
  const night = { tz: TPE, work: { start: '22:00', end: '06:00', days: [4] } };   // 週四夜班
  const w = workIntervals(night, Date.UTC(2026, 11, 24, 0), Date.UTC(2026, 11, 26, 0));
  assert.deepEqual(w.map(([a, b]) => [local(TPE, a).wd + ' ' + local(TPE, a).h, local(TPE, b).wd + ' ' + local(TPE, b).h]), [['Thu 22', 'Fri 6']]);
});

test('狀態優先順序：勿擾 ＞ 一鍵狀態 ＞ 忙到（行事曆）＞ 上班中 ＞ 通常在睡 ＞ 醒著', () => {
  const t = Date.UTC(2026, 11, 24, 2);                     // 台北週四 10:00
  const base = { name: 'A', tz: TPE, sleepStart: '00:30', sleepEnd: '08:00', work: { start: '09:00', end: '18:00', days: [1, 2, 3, 4, 5] } };
  const st = p => personStatus(p, t, THEMES.night).k;
  assert.equal(st(base), 'work');
  assert.equal(st({ ...base, calShare: true, busy: [[t - H, t + H]] }), 'busy');
  assert.equal(st({ ...base, calShare: true, busy: [[t - H, t + H]], status: { k: 'later', at: t, until: t + H } }), 'quick');
  assert.equal(st({ ...base, status: { k: 'later', at: t, until: t + H }, focus: { on: true, at: t } }), 'focus');
  assert.equal(st({ ...base, work: null }), 'free');
  assert.equal(personStatus({ ...base, work: null }, Date.UTC(2026, 11, 23, 18), THEMES.night).k, 'sleep');
});

test('共同時光扣掉上班時間、用週末作息；時間軸有上班的斜線段', () => {
  const s = defaultState(TPE);
  Object.assign(s.people[0], { name: 'A', tz: TPE, sleepStart: '23:00', sleepEnd: '07:00', work: { start: '09:00', end: '18:00', days: [1, 2, 3, 4, 5] } });
  Object.assign(s.people[1], { name: 'B', tz: TPE, sleepStart: '23:00', sleepEnd: '07:00' });
  const thu = Date.UTC(2026, 11, 23, 23);                  // 台北週四 07:00
  const w = overlapWindows(s, thu).list.map(x => `${x.local[0].from}-${x.local[0].to}`);
  assert.deepEqual(w.slice(0, 2), ['07:00-09:00', '18:00-23:00'], '上班時間不算共同時光');
  const st = status(s, Date.UTC(2026, 11, 24, 2));         // 10:00 上班中
  assert.equal(st.inOverlap, false);
  assert.equal(local(TPE, Date.UTC(2026, 11, 24, 2) + st.until).h, 18);
  const tl = timeline(s, Date.UTC(2026, 11, 23, 16), DAY);  // 台北週四 00:00 起一天
  assert.equal(tl.work[0].length, 1);
  assert.ok(Math.abs(tl.work[0][0][0] - 9 / 24) < 1e-9 && Math.abs(tl.work[0][0][1] - 18 / 24) < 1e-9);
  assert.equal(tl.work[1].length, 0);
});

test('伺服器驗證：週末作息、今晚晚睡、上班時間', () => {
  const now = Date.UTC(2026, 11, 24, 13), s = defaultState(TPE);
  const ok = (patch, msg) => assert.equal(applyPersonPatch(s, 0, patch, now).ok, true, msg || JSON.stringify(patch));
  const bad = (patch, msg) => assert.equal(applyPersonPatch(s, 0, patch, now).ok, false, msg || JSON.stringify(patch));
  ok({ sleepWeekend: { start: '01:30', end: '10:00' } }); ok({ sleepWeekend: null });
  bad({ sleepWeekend: { start: '01:30', end: '01:30' } }); bad({ sleepWeekend: { start: '1:30', end: '10:00' } });
  bad({ sleepWeekend: { start: '01:30', end: '10:00', x: 1 } }, '多餘的鍵'); bad({ sleepWeekend: '01:30' });
  ok({ sleepTonight: { start: '02:00', end: '09:00', date: '2026-12-24' } });
  ok({ sleepTonight: { start: '02:00', end: '09:00', date: '2026-12-25' } }, '明晚也可以先設');
  bad({ sleepTonight: { start: '02:00', end: '09:00', date: '2027-01-30' } }, '太遠的日期');
  bad({ sleepTonight: { start: '02:00', end: '09:00' } }, '沒有日期');
  ok({ sleepTonight: null });
  ok({ work: { start: '09:00', end: '18:00', days: [5, 1, 3] } });
  assert.deepEqual(applyPersonPatch(s, 0, { work: { start: '09:00', end: '18:00', days: [5, 1, 3] } }, now).state.people[0].work.days, [1, 3, 5], '上班日排序');
  bad({ work: { start: '09:00', end: '18:00', days: [] } }); bad({ work: { start: '09:00', end: '18:00', days: [7] } });
  bad({ work: { start: '09:00', end: '18:00', days: [1, 1] } }); bad({ work: { start: '09:00', end: '09:00', days: [1] } });
  ok({ work: null });
});

test('「要睡了」到起床時間：週五晚上用週末的起床時間、今晚有例外用例外的', () => {
  const s = defaultState(TPE);
  Object.assign(s.people[0], { sleepStart: '00:30', sleepEnd: '08:00', sleepWeekend: { start: '02:00', end: '10:30' } });
  const fri23 = Date.UTC(2026, 11, 25, 15);                // 台北週五 23:00
  const until = applyPersonPatch(s, 0, { status: 'sleep' }, fri23).state.people[0].status.until;
  assert.deepEqual([local(TPE, until).wd, local(TPE, until).h, local(TPE, until).m], ['Sat', 10, 30]);
  const s2 = applyPersonPatch(s, 0, { sleepTonight: { start: '03:00', end: '11:00', date: '2026-12-25' } }, fri23).state;
  const u2 = applyPersonPatch(s2, 0, { status: 'sleep' }, fri23).state.people[0].status.until;
  assert.equal(local(TPE, u2).h, 11);
});

test('效能：72 小時的共同時光計算，在 node 裡每次 < 15ms（小工具每次只算一次）', () => {
  const s = defaultState(TPE);
  Object.assign(s.people[0], { name: 'A', work: { start: '09:00', end: '18:00', days: [1, 2, 3, 4, 5] }, sleepWeekend: { start: '01:30', end: '10:00' } });
  Object.assign(s.people[1], { name: 'B', tz: NY, sleepStart: '23:00', sleepEnd: '07:00' });
  const t0 = performance.now(), N = 20;
  for (let i = 0; i < N; i++) status(structuredClone(s), Date.UTC(2026, 11, 24) + i * 7 * MIN);
  assert.ok((performance.now() - t0) / N < 15, `${((performance.now() - t0) / N).toFixed(1)}ms`);
});
