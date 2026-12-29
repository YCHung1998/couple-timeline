// 配色（設計委員會 D3，#20）：依看的人的風格指派身分色、色盲門檻、舊資料判斷、自訂色只影響自己
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THEMES, colorsFor, contrast, renderWith, PRESET_AWAKE } from '../public/core.mjs';
import { defaultState, applyPersonPatch } from '../src/state.js';
import { dE } from './cvd.mjs';

const couple = () => { const s = defaultState('Asia/Taipei'); Object.assign(s.people[1], { name: 'Blaire', tz: 'America/New_York' }); return s; };
const K3 = ['protan', 'deutan', 'tritan'];

test('色盲門檻（ΔE2000）：每個彩色風格的兩個身分色 ≥ 25、共同時光框對兩人各 ≥ 15', () => {
  for (const [id, th] of Object.entries(THEMES)) {
    if (th.mono) continue;                                             // 極簡：框和對方都是白，改用形狀區分（下一個測試）
    const me = th.palette[0].awake, them = th.palette[1].awake, frame = th.frame || th.overlap;
    for (const k of K3) {
      assert.ok(dE(me, them, k) >= 25, `${id} ${k} 我↔對方 ${dE(me, them, k).toFixed(1)}`);
      assert.ok(dE(frame, me, k) >= 15, `${id} ${k} 框↔我 ${dE(frame, me, k).toFixed(1)}`);
      assert.ok(dE(frame, them, k) >= 15, `${id} ${k} 框↔對方 ${dE(frame, them, k).toFixed(1)}`);
    }
    assert.ok(contrast(me, th.bg) >= 3 && contrast(them, th.bg) >= 3, `${id}：長條對底色 ≥ 3:1`);
  }
});

test('極簡的例外：框只有外框（不填色）、在長條外 ≥ 2pt、線 ≥ 1pt；我和對方亮度對比 ≥ 3:1', () => {
  const th = THEMES.mono;
  assert.ok(contrast(th.mono.mine.awake, th.mono.them.awake) >= 3, '灰↔白');
  const s = couple(); s.people[0].theme = 'mono';
  const items = []; const P = { rect: (x, y, w, h, o = {}) => items.push({ x, y, w, h, o }), text() {}, line() {}, circle() {}, bar: (x, y, w, h) => items.push({ bar: true, x, y, w, h }), hatch() {} };
  renderWith(P, s, 'A', [0, 1], Date.UTC(2026, 11, 23, 1), {});
  const frames = items.filter(i => i.o && i.o.stroke && i.h > 12), bars = items.filter(i => i.bar);
  assert.ok(frames.length, '有框');
  for (const f of frames) {
    assert.ok((f.o.strokeWidth ?? 1) >= 1, '線 ≥ 1pt');
    const b = bars.find(b => b.y > f.y && b.y < f.y + f.h);
    assert.ok(b && b.y - f.y >= 2 && f.y + f.h - (b.y + b.h) >= 2, '框在長條外 ≥ 2pt');
  }
});

test('依看的人的風格指派：自己＝palette[0]、對方＝palette[1]、共同時光＝品牌金（日光是琥珀）；兩種視角對稱', () => {
  for (const [id, th] of Object.entries(THEMES)) {
    if (th.mono) continue;
    for (const viewer of [0, 1]) {
      const s = couple(); s.people[viewer].theme = id;
      const c = colorsFor(s, viewer);
      assert.equal(c.mine.awake, th.palette[0].awake, `${id} viewer=${viewer} 我`);
      assert.equal(c.them.awake, th.palette[1].awake, `${id} viewer=${viewer} 對方`);
      assert.equal(c.frame, th.frame || '#FFD60A', `${id} 框`);
    }
  }
  assert.equal(colorsFor(couple(), 0).frame, '#FFD60A');
  const d = couple(); d.people[0].theme = 'day';
  assert.deepEqual([colorsFor(d, 0).frame, colorsFor(d, 0).ovFill], ['#E07800', '#FFB700']);
});

test('對方存的顏色不影響我的畫面；我的自訂色只影響我自己', () => {
  const s = couple();
  s.people[1].colors = { mine: { awake: '#123456', sleepColor: '#000000' }, overlap: '#00FF00' };
  assert.equal(colorsFor(s, 0).them.awake, THEMES.night.palette[1].awake, '對方的自訂色我看不到');
  assert.equal(colorsFor(s, 0).overlap, '#FFD60A');
  assert.equal(colorsFor(s, 1).mine.awake, '#123456', '他自己看得到');
  assert.equal(colorsFor(s, 1).overlap, '#00FF00');
});

test('舊資料（沒有 colors）：存的是預設值就跟著風格；不是預設值就當作自訂，畫面不變', () => {
  const s = couple(); s.people[0].theme = 'dusk'; s.people[0].awake = '#6D7CFF';      // 舊暮光預設
  assert.equal(colorsFor(s, 0).mine.awake, THEMES.dusk.palette[0].awake, '舊預設 → 新暮光');
  s.people[0].awake = '#AB12CD'; s.people[0].sleepColor = '#220033';                 // 自己挑過的
  assert.deepEqual(colorsFor(s, 0).mine, { awake: '#AB12CD', sleepColor: '#220033' });
  s.overlapColor = '#00FF88';
  assert.equal(colorsFor(s, 0).overlap, '#00FF88', '自訂過的共同時光色保留');
  for (const c of ['#0091FF', '#FF375F', '#6D7CFF', '#66D4CF', '#FFD600']) assert.ok(PRESET_AWAKE.has(c), c);
});

test('伺服器：colors 欄位只收 null 或 { mine, overlap }，hex 轉大寫；新房間是 null', () => {
  const s = couple();
  assert.equal(s.people[0].colors, null);
  const ok = applyPersonPatch(s, 0, { colors: { mine: { awake: '#abcdef', sleepColor: '#123abc' }, overlap: null } });
  assert.ok(ok.ok);
  assert.deepEqual(ok.state.people[0].colors, { mine: { awake: '#ABCDEF', sleepColor: '#123ABC' }, overlap: null });
  for (const bad of [{ mine: null }, { mine: { awake: 'red', sleepColor: '#000000' }, overlap: null }, { mine: null, overlap: '#12345' }, 'x'])
    assert.equal(applyPersonPatch(s, 0, { colors: bad }).ok, false, JSON.stringify(bad));
  assert.ok(applyPersonPatch(s, 0, { colors: null }).ok);
});
