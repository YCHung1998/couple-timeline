// 時間軸光效（Eason 2026-12-28：流動感、光劍進度條、像選 effort 強度那樣一段比一段花）：node --test tests/barfx.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderWidget, renderWith, BAR_FX, barFxOf, hueShift } from '../public/core.mjs';
import { defaultState, applyPersonPatch, BAR_FX_IDS } from '../src/state.js';

const s = defaultState('Asia/Taipei');
Object.assign(s.people[0], { name: 'Eason' }); Object.assign(s.people[1], { name: 'Blaire', tz: 'America/New_York' });
const T = Date.UTC(2026, 11, 28, 8, 0);
const svg = fx => renderWidget(s, 'A', [0, 1], T, { me: 0, barFx: fx });
const rects = fx => { const out = []; const P = { rect: (x, y, w, h, o) => out.push({ x, y, w, h, ...o }), line() {}, circle() {}, bar() {}, hatch() {}, text() {} }; renderWith(P, s, 'A', [0, 1], T, { barFx: fx }); return out; };

test('四段：關、流動、光劍、極光；沒設定＝流動；伺服器只收這四個', () => {
  assert.deepEqual(Object.keys(BAR_FX), ['off', 'flow', 'saber', 'aurora']);
  assert.deepEqual(BAR_FX_IDS, Object.keys(BAR_FX));
  assert.equal(barFxOf({}), 'flow'); assert.equal(barFxOf({ barFx: 'aurora' }), 'aurora'); assert.equal(barFxOf({ barFx: 'x' }), 'flow');
  assert.equal(applyPersonPatch(s, 0, { barFx: 'saber' }, T).ok, true);
  assert.equal(applyPersonPatch(s, 0, { barFx: 'rainbow' }, T).ok, false);
});
test('網頁：關＝沒有光效；流動＝會滑的光帶；光劍＝光暈（會呼吸）＋亮芯；極光＝色相漸變＋光暈', () => {
  assert.doesNotMatch(svg('off'), /fx-sheen|fx-glow|fx-aurora/);
  assert.match(svg('flow'), /class="fx-sheen"/); assert.doesNotMatch(svg('flow'), /fx-glow/);
  assert.match(svg('saber'), /class="fx-glow"/); assert.match(svg('saber'), /class="fx-sheen"/);
  assert.match(svg('aurora'), /class="fx-aurora"/); assert.match(svg('aurora'), /class="fx-glow"/);
  const more = k => rects(k).length;
  assert.ok(more('off') < more('flow') && more('flow') < more('saber') && more('saber') < more('aurora'), '一段比一段多層');
});
test('光效只在醒著的那幾段、不超出長條的圓角；小工具（沒有動畫）也是同一個樣子', () => {
  for (const fx of ['saber', 'aurora']) for (const r of rects(fx).filter(r => r.opacity === .92))   // 極光的細條
    assert.ok(r.y >= 36 - 1e-6 && r.y + r.h <= 48 + 1e-6 || r.y >= 92 - 1e-6 && r.y + r.h <= 104 + 1e-6, `${fx} 細條在長條裡`);
  const css = readFileSync(new URL('../public/style.css', import.meta.url), 'utf8');
  const rm = css.slice(css.lastIndexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(rm, /\.fx-sheen, \.fx-glow, \.fx-aurora, \.fxsw/, '減少動態效果時不動');
  assert.match(css, /animation-delay: var\(--flow/, '每秒重畫時接續相位');
});
test('極光的顏色：從自己的代表色往兩邊轉，亮得起來（飽和度、亮度夠）', () => {
  const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return (r + g + b) / 3; };
  for (const c of ['#0091FF', '#FF375F', '#1B3A5C']) for (const d of [-50, 0, 50]) assert.ok(lum(hueShift(c, d)) > 60, `${c} ${d}`);
  assert.notEqual(hueShift('#0091FF', -50), hueShift('#0091FF', 50));
});
// 小工具不能播動畫（Eason：要動的就跟著時間動）：沒有 sheen／begin 的 painter＝小工具；比較兩個時刻畫出來的東西
const at = (fx, t) => { const out = []; const P = { rect: (x, y, w, h, o) => out.push({ x, y, w, h, ...o }), line() {}, circle() {}, bar() {}, hatch() {}, text() {} }; renderWith(P, s, 'A', [0, 1], t, { barFx: fx }); return out; };
const trail = rs => rs.filter(r => r.fill === '#FFFFFF' && r.r == null && r.w < 5 && r.opacity > 0 && r.opacity < .7);
test('小工具：亮頭跟著「現在」那條線，每次重畫往前走；越靠近現在越亮', () => {
  const nowX = t => 104 + ((t - Date.UTC(2026, 11, 27, 16)) / 864e5) * 218;   // 版型 A：台北當天 00:00 起算
  for (const fx of ['flow', 'saber', 'aurora']) {
    const t1 = Date.UTC(2026, 11, 28, 2), t2 = Date.UTC(2026, 11, 28, 6);  // 台北 10:00、14:00（Eason 醒著）
    const a = trail(at(fx, t1)), b = trail(at(fx, t2));
    assert.ok(a.length >= 10 && b.length >= 10, `${fx} 有彗星尾`);
    const head = rs => rs.reduce((m, r) => r.opacity > m.opacity ? r : m);
    assert.ok(Math.abs(head(a).x + head(a).w - nowX(t1)) < 1, `${fx} 最亮的一片貼著現在（10:00）`);
    assert.ok(head(b).x - head(a).x > 30, `${fx} 4 小時後亮頭往右走（${head(a).x.toFixed(0)} → ${head(b).x.toFixed(0)}）`);
  }
});
test('小工具：極光的顏色跟著時鐘慢慢偏（3 小時一圈）；關＝沒有彗星尾', () => {
  const cols = t => at('aurora', t).filter(r => r.opacity === .92).map(r => r.fill).join();
  assert.notEqual(cols(Date.UTC(2026, 11, 28, 2)), cols(Date.UTC(2026, 11, 28, 2, 45)));
  assert.equal(trail(at('off', Date.UTC(2026, 11, 28, 2))).length, 0);
});
