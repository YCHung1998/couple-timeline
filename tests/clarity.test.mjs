// 第 4 輪：用字更誠實、畫面更清楚。node --test tests/clarity.test.mjs
// 狀態字、對方的行事曆狀態、未加入的人、刻度不被吃掉、底列時間不截、淺色框對比、極簡配色、虛線框、被切到的框、進行中、VoiceOver 描述、App 內建瀏覽器
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderWith, renderWidget, personStatus, calStateFor, overlapWindows, liveState, describe, inAppBrowser, frameColorOn, frameFillOn, crescentPath, upcomingRows, contrast,
  textW, THEMES, status, H, MIN } from '../public/core.mjs';
import { defaultState } from '../src/state.js';

// 甲（台北）睡 00:30–08:00，乙（紐約）睡 23:00–07:00 → 每天兩段共同時光：
//   UTC 00:00–04:00（台北 08:00–12:00）、UTC 12:00–16:30（台北 20:00–00:30）
const couple = () => { const s = defaultState('Asia/Taipei'); s.people[0].name = 'Eason'; s.people[1].tz = 'America/New_York'; s.people[1].name = 'Blaire'; return s; };
const T = Date.UTC(2026, 11, 22, 17, 6);              // 台北 01:06（甲在睡）、紐約 12:06（乙醒著）
const U = (d, h, m = 0) => Date.UTC(2026, 11, d, h, m);

function recorder() {
  const items = [];
  return {
    items,
    rect(x, y, w, h, o = {}) { items.push({ k: 'rect', x, y, w, h, o }); },
    text(x, y, s, o) {
      const w = textW(s, o.size, o.weight), left = o.anchor === 'middle' ? x - w / 2 : o.anchor === 'end' ? x - w : x;
      items.push({ k: 'text', s, o, x: left, y, w });
    },
    line(x1, y1, x2, y2, o) { items.push({ k: 'line', x1, y1, x2, y2, o }); },
    circle(cx, cy, r, o) { items.push({ k: 'circle', cx, cy, r, o }); },
    bar(x, y, w, h, base, runs, runColor) { items.push({ k: 'bar', x, y, w, h, base, runColor }); },
    hatch(x, y, w, h, c, o) { items.push({ k: 'hatch', x, y, w, h, o }); },
    path(cmds, o) { items.push({ k: 'path', cmds, o }); },
  };
}
const draw = (state, v, t, order = [0, 1]) => { const P = recorder(); renderWith(P, state, v, order, t); return P.items; };
const texts = items => items.filter(i => i.k === 'text').map(i => i.s);

test('狀態字：「醒著」「通常在睡」（不再寫「有空」「睡眠中」）；三種版型都放得下', () => {
  const s = couple(), th = THEMES.night;
  assert.deepEqual([personStatus(s.people[1], T, th).k, personStatus(s.people[1], T, th).text], ['free', '醒著']);
  assert.deepEqual([personStatus(s.people[0], T, th).k, personStatus(s.people[0], T, th).text], ['sleep', '通常在睡']);
  for (const v of ['A', 'B', 'C']) for (const t of [T, T + 6 * H, T + 12 * H]) {
    const all = texts(draw(s, v, t)).join('|');
    assert.doesNotMatch(all, /有空|睡眠中/, `${v} 不再出現舊用字`);
    assert.ok(/醒著|通常在睡/.test(all), `${v} 有新用字`);
  }
});

test('沒分享行事曆的人：就算伺服器上還有 busy 也不畫斜線，狀態寫「醒著」（不暗示什麼）', () => {
  const s = couple();
  Object.assign(s.people[1], { calShare: false, busy: [[T - H, T + 2 * H]], busyAt: T });
  assert.equal(personStatus(s.people[1], T, THEMES.night).text, '醒著');
  assert.equal(draw(s, 'A', T).filter(i => i.k === 'hatch').length, 0);
});

test('對方看到的行事曆狀態：只說有沒有連，沒有精確分鐘；自己的才有「N 分鐘前更新」', () => {
  const on = { calShare: true, busyAt: T - 8 * MIN };
  assert.match(calStateFor(on, T, true).text, /8 分鐘前/);
  for (const p of [on, { calShare: true, busyAt: T - 30 * H }, { calShare: true, busyAt: 0 }, { calShare: false }]) {
    const c = calStateFor(p, T, false);
    assert.doesNotMatch(c.text + c.short, /\d+ ?(分鐘|小時)前/, JSON.stringify(p));
  }
  assert.equal(calStateFor(on, T, false).short, '已連行事曆');
  assert.equal(calStateFor({ calShare: false }, T, false).short, '沒有連行事曆');
  assert.equal(calStateFor({ calShare: true, busyAt: 0 }, T, false).short, '沒有連行事曆', '開了但還沒上傳過＝還沒連上');
});

test('接下來的共同時光：被計算範圍尾端切掉的那段不列（不會出現 22:05 這種怪結尾）', () => {
  const s = couple(), horizon = U(23, 14) - Math.floor(T / (5 * MIN)) * 5 * MIN;   // 範圍尾端切在 UTC 12:00–16:30 那段中間
  const w = overlapWindows(s, T, horizon, 5);
  assert.deepEqual(w.list.map(x => [x.start, x.end]), [[U(23, 0), U(23, 4)]], '只列完整的那段');
  assert.equal(overlapWindows(s, T, 36 * H, 5).list.every(x => x.end - x.start >= 4 * H), true, '預設範圍內每段都完整');
});

test('對方還沒加入：網頁與小工具都不顯示他的訊息、想你、狀態、勿擾（liveState 統一處理）', () => {
  const s = couple();
  Object.assign(s.people[1], { tz: null, name: '對方', msg: '早安', msgAt: T - MIN, pingAt: T - MIN, pingN: 2,
    status: { k: 'call', at: T - MIN, until: T + H }, focus: { on: true, at: T - MIN } });
  const v = liveState(s, T).people[1];
  assert.deepEqual([v.msg, v.pingAt, v.status, v.focus], ['', 0, null, null]);
  for (const variant of ['A', 'B', 'C']) {
    const svg = renderWidget(s, variant, [0, 1], T);
    assert.doesNotMatch(svg, /早安|想你|可以打給我|勿擾/, variant);
    assert.match(svg, /等對方加入/, variant);
  }
  const items = draw(s, 'A', T);
  assert.ok(items.filter(i => i.k === 'path' && i.o.stroke && !i.o.fill).length === 2 || items.some(i => i.k === 'rect' && i.o.stroke && i.o.r === 6 && !i.o.fill), '空心膠囊（字的地方斷開：左右兩段路徑）');
  assert.ok(!items.some(i => i.k === 'text' && /分享邀請連結/.test(i.s)), '底列不再有「設定 → 分享邀請連結」（邀請改由首頁底部的膠囊，D4）');
  for (const variant of ['A', 'B', 'C']) {                              // 現在線不穿過「等對方加入」那行字
    const it = draw(s, variant, T), label = it.find(i => i.k === 'text' && i.s === '等對方加入');
    for (const l of it.filter(i => i.k === 'line')) assert.ok(Math.max(l.y1, l.y2) < label.y - 11 || Math.min(l.y1, l.y2) > label.y + 3 || l.x1 < label.x || l.x1 > label.x + label.w, `${variant}：現在線壓到字`);
  }
  assert.equal(liveState(couple(), T) === liveState(couple(), T), false, '不同物件');
  const j = couple(); assert.equal(liveState(j, T), j, '兩人都加入、沒有過時資料：回傳原物件（快取有效）');
});

test('刻度：碰到現在線往外移，不跟線疊在一起；不再用底色小方塊蓋框線（issue #1）', () => {
  const s = couple(), t = U(23, 1, 30);                // 台北 09:30：外框在 08:00、12:00，現在線在 09:30
  const items = draw(s, 'A', t), X = 108, W = 322 - 108;
  const row0 = items.filter(i => i.k === 'text' && i.y === 16 + 46);
  assert.ok(row0.some(i => i.s === '12'), '12 點（外框邊上）還在：' + row0.map(i => i.s).join(','));
  assert.ok(row0.some(i => i.s === '週四' || i.s === '週三'), '午夜的星期還在');
  const nowX = X + (t - U(23, 0) + 8 * H) / (24 * H) * W;   // 台北 00:00＝UTC 前一天 16:00
  for (const tk of row0) assert.ok(nowX <= tk.x - 4 || nowX >= tk.x + tk.w + 4, `「${tk.s}」離現在線至少 4pt`);
  assert.ok(!items.some(i => i.k === 'rect' && i.o.fill === THEMES.night.bg && i.w < 20), '沒有用底色挖洞的小方塊');
  for (const tk of row0.filter(i => i.o.tabular)) assert.equal(tk.o.fill, THEMES.night.tick, `「${tk.s}」用刻度色（星期幾也不搶白）`);
});

test('底列訊息：「● 訊息」＋「3 小時前」；擠的時候只截訊息，時間一定完整', () => {
  const s = couple();
  Object.assign(s.people[1], { msg: '今天好冷'.repeat(15), msgAt: T - 3 * H });
  for (const v of ['A', 'B']) {
    const items = draw(s, v, T), age = items.find(i => i.k === 'text' && i.s === '3 小時前');
    assert.ok(age, `${v}：時間完整`);
    assert.equal(age.o.size, 11);
    const msg = items.find(i => i.k === 'text' && /^今天好冷/.test(i.s));
    assert.ok(msg && msg.s.endsWith('…'), `${v}：訊息被截`);
    assert.ok(msg.x + msg.w <= age.x - 5.9, `${v}：訊息和時間不撞`);
    const dot = items.find(i => i.k === 'circle' && i.r === 3 && i.cy === 158 - 16 - 4.5);
    assert.ok(dot && Math.abs((msg.x - dot.cx) - 9) < 1e-6, `${v}：圓點和字固定隔 6pt（圓心在字左邊 9pt）`);
  }
  // 左邊很長（都有行程）時：右邊要嘛整段不放，要嘛時間完整
  Object.assign(s.people[1], { calShare: true, busyAt: T, busy: [[U(22, 12), U(23, 12)], [U(23, 12), U(24, 12)], [U(24, 12), U(25, 12)]] });
  const all = texts(draw(s, 'A', T));
  assert.ok(!all.some(x => /小時前…|小時…/.test(x)), '時間不會被截');
});

test('淺色風格：共同時光外框加深到對比 ≥ 3:1（使用者自己選的亮色也一樣）', () => {
  assert.equal(frameColorOn('#FFD600', '#FFFFFF'), '#E07800', '黃色在白底上變琥珀，不混黑變濁黃褐（issue #1）');
  assert.equal(frameFillOn('#FFD600'), '#FFB700');
  for (const c of ['#FFD600', '#FFCC00', '#FFFF00', '#00FFAA', '#FFFFFF']) assert.ok(contrast(frameColorOn(c, '#FFFFFF'), '#FFFFFF') >= 3, c);
  const s = couple(); s.people[0].theme = 'day';
  const frames = draw(s, 'A', T).filter(i => i.k === 'rect' && i.o.stroke && i.o.fill);
  assert.ok(frames.length >= 1);
  for (const f of frames) { assert.ok(contrast(f.o.stroke, THEMES.day.bg) >= 3, f.o.stroke); assert.equal(f.o.strokeOpacity, 1); }
});

test('極簡風格：自己灰、對方白，共同時光是白色半透明框；畫面上沒有黃色', () => {
  const s = couple(); s.people[0].theme = 'mono';
  const items = draw(s, 'A', T, [0, 1]), bars = items.filter(i => i.k === 'bar');
  assert.deepEqual(bars.map(b => b.base), ['#FFFFFF', '#8E8E93'], '順序：對方在上、自己在下（D1）');
  const frame = items.find(i => i.k === 'rect' && i.o.stroke && i.o.fill);
  assert.equal(frame.o.stroke, '#FFFFFF'); assert.equal(frame.o.strokeOpacity, .5);
  assert.ok(!JSON.stringify(items).includes(s.overlapColor), '不出現共同時光的黃色');
  const fromThem = draw({ ...s, people: [{ ...s.people[0], theme: 'night' }, { ...s.people[1], theme: 'mono' }] }, 'A', T, [1, 0]).filter(i => i.k === 'bar');
  assert.deepEqual(fromThem.map(b => b.base), ['#FFFFFF', '#8E8E93'], '對方用極簡時：上面是他看到的我（白）、下面是他自己（灰）');
});

test('醒著的時間都有行程：虛線框（一段段 3×1.5 的小矩形），文案寫「兩人都醒著 N 小時，但都排了行程」', () => {
  const s = couple();
  Object.assign(s.people[1], { calShare: true, busyAt: T, busy: [[U(22, 12), U(23, 12)], [U(23, 12), U(24, 12)], [U(24, 12), U(25, 12)]] });
  assert.ok(status(s, T).fallback);
  const items = draw(s, 'A', T);
  const dashes = items.filter(i => i.k === 'rect' && !i.o.stroke && ((i.w === 3 && i.h === 1.5) || (i.w === 1.5 && i.h === 3)));
  assert.ok(dashes.length >= 20, `虛線段數 ${dashes.length}`);
  const dots = items.filter(i => i.k === 'rect' && !i.o.stroke && i.w === 1.5 && i.h === 1.5 && i.o.r === .75);
  assert.ok(dots.length >= 8, `轉角圓弧上的小點 ${dots.length}`);
  for (const d of dashes) assert.ok(d.x >= 100 - .01 && d.x + d.w <= 326 + .01 && d.y >= 32 - .01 && d.y + d.h <= 108 + .01, '虛線都在框的範圍裡');
  assert.ok(!items.some(i => i.k === 'rect' && i.o.stroke && i.o.fill), '沒有實線框');
  assert.ok(texts(items).some(x => /^兩人都醒著 [\d.]+ 小時，但都排了行程$/.test(x)));
  const c = texts(draw(s, 'C', T));
  assert.ok(c.includes('兩人都醒著') && c.includes('但都排了行程'));
});

test('共同時光框：四角圓角、跟長條圓頭同心；被時間窗切到的那一側往外包住圓頭；切到又窄於 10pt 的不畫', () => {
  const s = couple();
  const frames = draw(s, 'A', T).filter(i => i.k === 'rect' && i.o.stroke && i.o.fill);   // 台北今天：08:00–12:00、20:00–24:00（被切）
  assert.ok(frames.length >= 2 && frames.every(f => f.o.r === 10), '每個框都是圓角 10（長條半高 6＋間距 4）');
  const cut = frames.find(f => Math.abs(f.x + f.w - 326) < 1e-6);
  assert.ok(cut, '被切的框往右多 4pt（322＋4），包住長條右端的圓頭');
  assert.ok(326 <= 338 - 11, '仍在 11pt 窄邊距內');
  // 只剩一點點（5 分鐘＝約 0.8pt 寬）的被切框不畫
  const s2 = couple(); s2.people[0].sleepStart = '00:05';           // 台北 00:00–00:05 還醒著 → 今天 0 點那邊被切出一小段
  const f2 = draw(s2, 'A', U(23, 2)).filter(i => i.k === 'rect' && i.o.stroke && i.o.fill);
  assert.ok(f2.every(f => f.w >= 10), '被切到的框都 ≥ 10pt');
});

test('共同時光進行中：現在這個框加粗（1.5pt），底列變綠「現在就能聊 · 到 04:00 · 還剩」，倒數照樣每秒跳', () => {
  const s = couple(), t = U(23, 1);                     // UTC 01:00 在 00:00–04:00 裡
  const items = draw(s, 'A', t);
  const thick = items.filter(i => i.k === 'rect' && i.o.stroke && i.o.strokeWidth === 1.5);
  assert.equal(thick.length, 2, '只有現在這段加粗（每列各一個框）');
  const lab = items.find(i => i.k === 'text' && /^現在就能聊 · (到 \d\d:\d\d · )?還剩$/.test(i.s));
  assert.ok(lab && lab.o.fill === THEMES.night.go, '「現在就能聊」用綠（go），不是「醒著」的灰');
  const num = items.find(i => i.k === 'text' && i.o.live > t);    // 時鐘的 live 是過去（午夜），倒數的是未來
  assert.ok(num && num.o.live === U(23, 4), '倒數到 04:00（計時文字）');
  assert.ok(texts(draw(s, 'C', t)).includes('現在就能聊'));
});

test('VoiceOver：卡片有一句完整的描述', () => {
  const d = describe(couple(), [0, 1], T);
  assert.equal(d, 'Blaire 12 點 06 分，醒著；你 1 點 06 分，通常在睡；距離共同時光 6 小時 54 分');
  assert.match(renderWidget(couple(), 'A', [0, 1], T), /aria-label="Blaire 12 點 06 分，醒著；/);
  const s = couple(); s.people[1].tz = null;
  assert.match(describe(s, [0, 1], T), /還沒加入.*等對方加入/);
});

test('App 內建瀏覽器（LINE、Facebook、Instagram、Messenger、微信）要提示改用 Safari；Safari、Chrome 不用', () => {
  for (const ua of ['Mozilla/5.0 (iPhone) AppleWebKit Mobile/15E148 Safari Line/13.20.0', 'Mozilla/5.0 (iPhone) [FBAN/FBIOS;FBAV/400.0]',
    'Mozilla/5.0 (iPhone) Instagram 300.0', 'Mozilla/5.0 (iPhone) MicroMessenger/8.0', 'Mozilla/5.0 (iPhone) Messenger/400'])
    assert.equal(inAppBrowser(ua), true, ua);
  for (const ua of ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1',
    'Mozilla/5.0 (iPhone) CriOS/120 Mobile Safari', ''])
    assert.equal(inAppBrowser(ua), false, ua);
});

// ── issue #1 ──
test('對方勿擾＋共同時光中：底列不寫亮綠「現在就能聊」，改成「☾ 共同時光 · 勿擾 · 還剩」（#1、D8）', () => {
  const s = couple(), t = U(23, 1);
  s.people[1].focus = { on: true, at: t - 5 * 60e3 };
  for (const v of ['A', 'B']) {
    const items = draw(s, v, t), all = texts(items);
    assert.ok(!all.some(x => /現在就能聊/.test(x)), v + '：沒有「現在就能聊」');
    const lab = items.find(i => i.k === 'text' && /^共同時光 · (勿擾 · )?還剩$/.test(i.s));
    assert.ok(lab && lab.o.fill !== THEMES.night.go, v + '：「共同時光 · 勿擾 · 還剩」不是綠色、一定有「共同時光」');
    assert.ok(!items.some(i => i.k === 'text' && i.o.fill === THEMES.night.go), v + '：畫面上沒有亮綠字');
    assert.ok(!items.some(i => i.k === 'circle' && i.cy === 158 - 16 - 4), v + '：底列沒有圓點');
    assert.ok(items.some(i => i.k === 'path' && i.o.fill === THEMES.night.focus), v + '：底列是勿擾色的彎月');
  }
  const c = draw(s, 'C', t);
  assert.ok(texts(c).includes('對方勿擾') && !texts(c).includes('現在就能聊'), 'C：倒數卡標題也改');
  assert.match(describe(s, [0, 1], t), /對方開了勿擾/);
  s.people[1].focus = null;
  assert.ok(texts(draw(s, 'A', t)).some(x => /^現在就能聊/.test(x)), '沒開勿擾照舊');
});
test('issue #1：日夜標記、現在線不用底色挖洞；標記直徑 ≤ 11pt、圓心永遠在現在線上（貼邊也一樣）', () => {
  for (const t of [U(22, 16, 5), U(23, 15, 55), U(23, 2)]) for (const v of ['A', 'B', 'C']) {
    const items = draw(couple(), v, t);
    assert.ok(!items.some(i => (i.k === 'circle' || i.k === 'rect') && i.o.fill === THEMES.night.bg && i.w !== 338), `${v}：沒有底色的圓或方塊`);
    assert.ok(!items.some(i => i.k === 'line' && i.o.stroke === THEMES.night.bg), `${v}：現在線沒有底色描邊`);
    const big = items.filter(i => i.k === 'circle' && i.r > 4.5 && i.o.opacity == null);   // 實心標記（外面那圈 .3 的淡邊不算）
    assert.ok(big.length >= 1 && big.every(c => c.r <= 5.5), `${v}：標記直徑 ≤ 11pt`);
    const lines = items.filter(i => i.k === 'line');
    for (const c of big) assert.ok(lines.some(l => Math.abs(l.x1 - c.cx) < 1e-6), `${v}：標記在現在線上`);
  }
});
test('issue #1：彎月是真的幾何形狀（路徑在外圓裡、不是用底色咬一塊）', () => {
  const p = crescentPath(10, 10, 4);
  assert.equal(p[0][0], 'M'); assert.equal(p[p.length - 1][0], 'Z');
  for (const [c, x, y] of p) if (c !== 'Z') assert.ok(Math.hypot(x - 10, y - 10) <= 4 + 1e-6, '點都在外圓上或裡面');
  const pts = p.filter(q => q[0] !== 'Z'), area = Math.abs(pts.reduce((a, [, x, y], i) => { const [, x2, y2] = pts[(i + 1) % pts.length]; return a + x * y2 - x2 * y; }, 0)) / 2;
  assert.ok(area > Math.PI * 16 * .15 && area < Math.PI * 16 * .6, '是一彎、不是整圓：面積 ' + area.toFixed(1));
});
test('issue #1：版型 C 有刻度、共同時光是框住長條的圓角框（跟 A、B 一樣）', () => {
  const items = draw(couple(), 'C', T);
  assert.ok(items.filter(i => i.k === 'text' && i.o.tabular && i.o.size === 11).length >= 2, '右欄有刻度');
  assert.ok(items.some(i => i.k === 'rect' && i.o.stroke && i.o.fill && i.h > 12), '共同時光是框');
  assert.ok(!items.some(i => i.k === 'rect' && i.h === 3 && i.o.r === 1.5), '不再是 3pt 細線');
});
test('D1：三種版面都是對方在上、自己在下；一整天的時鐘對方 18pt、自己 15pt 次要灰（兩種視角）', () => {
  for (const order of [[0, 1], [1, 0]]) for (const v of ['A', 'B', 'C']) {
    const s = couple(), items = draw(s, v, T, order);
    const y = name => items.find(i => i.k === 'text' && i.s === name).y;
    assert.ok(y(s.people[order[1]].name) < y(s.people[order[0]].name), `${v} order=${order}：對方在上`);
    if (v !== 'A') continue;
    const clocks = items.filter(i => i.k === 'text' && i.o.live && i.o.live <= T);   // 時鐘的 live 是過去（當地午夜）
    const top = clocks.reduce((a, b) => a.y < b.y ? a : b), bottom = clocks.reduce((a, b) => a.y > b.y ? a : b);
    assert.equal(top.o.size, 18, '對方 18pt'); assert.equal(bottom.o.size, 15, '自己 15pt');
    assert.equal(bottom.o.fill, THEMES.night.secondary, '自己用次要灰');
  }
});
test('#15 示範另一半：對方未加入、opts.demo 時用 35% 畫出示範長條＋「示範」標籤；底列照舊「等…加入」；沒有時鐘、沒有 ♥；小工具（沒開 demo）不畫', () => {
  const s = couple(); s.people[1].tz = null;
  for (const v of ['A', 'B', 'C']) {
    const P = recorder(); renderWith(P, s, v, [0, 1], T, { demo: true });
    const bars = P.items.filter(i => i.k === 'bar');
    assert.equal(bars.length, 2, `${v}：兩條長條（含示範）`);
    assert.ok(P.items.some(i => i.k === 'text' && i.s === '示範' && i.o.anchor === 'end'), `${v}：示範標籤`);
    assert.ok(!P.items.some(i => i.k === 'text' && /♥/.test(i.s)), `${v}：沒有假的 ♥`);
    if (v !== 'C') assert.ok(P.items.some(i => i.k === 'text' && /^等.*加入$/.test(i.s)), `${v}：底列照舊「等…加入」`);
    const off = recorder(); renderWith(off, s, v, [0, 1], T, {});
    assert.equal(off.items.filter(i => i.k === 'bar').length, 1, `${v}：沒開 demo（小工具）只有自己那條`);
  }
});
test('#15 upcomingRows：最多 3 段，兩人各自的當地時間、第一段還沒開始時給 rightLive', () => {
  const s = couple(), up = upcomingRows(s, [0, 1], T, 3);
  assert.ok(up.joined && up.rows.length >= 1 && up.rows.length <= 3);
  const r = up.rows[0];
  assert.match(r.line1, /^你 /); assert.match(r.line2, /^Blaire /);
  assert.equal(r.rightLive, r.now ? null : r.start);
  assert.equal(upcomingRows({ ...s, people: [s.people[0], { ...s.people[1], tz: null }] }, [0, 1], T).joined, false);
});
test('#19 小型小工具：158×158 裡兩條短長條（對方在上）、倒數是計時文字、字都在 16pt 邊距內、狀態和 ♥ 不重疊', async () => {
  const { renderSmall } = await import('../public/core.mjs');
  for (const lang of ['zh-TW']) {
    const s = couple(); Object.assign(s.people[1], { pingAt: T - 60e3, pingN: 2 });
    const P = recorder(); renderSmall(P, s, [0, 1], T, {});
    const bars = P.items.filter(i => i.k === 'bar');
    assert.equal(bars.length, 2); assert.ok(bars[0].y < bars[1].y);
    assert.ok(bars.every(b => b.x >= 11 && b.x + b.w <= 158 - 11 && b.h === 10), '長條在 11pt 圖形邊距內、高 10');
    assert.ok(P.items.some(i => i.k === 'text' && i.o.live > T && i.o.size === 28), '28pt 倒數（計時文字）');
    const texts = P.items.filter(i => i.k === 'text' && i.s);
    for (const t of texts) assert.ok(t.x >= 16 - 1e-6 && t.x + t.w <= 158 - 16 + .5, `「${t.s}」在 16pt 邊距內（${t.x.toFixed(1)}–${(t.x + t.w).toFixed(1)}）`);
    const line = texts.filter(t => t.y === 140).sort((a, b) => a.x - b.x);
    for (let i = 1; i < line.length; i++) assert.ok(line[i].x >= line[i - 1].x + line[i - 1].w - .5, `「${line[i - 1].s}」「${line[i].s}」不重疊`);
  }
});

test('#12 #20 交錯繪製不串色，身分色由觀看者決定，保留手動配色', () => {
  const s = couple(), original = structuredClone(s);
  for (const [theme, th] of Object.entries(THEMES)) for (const me of [0, 1]) {
    const order = [me, 1 - me], p = recorder(), rect = p.rect;
    let nested = false;
    p.rect = (...args) => {
      if (!nested) { nested = true; renderWidget(s, 'B', [1, 0], T, { theme: 'dusk', barFx: 'off' }); }
      rect(...args);
    };
    renderWith(p, s, 'A', order, T, { theme });
    const ref = recorder();
    renderWith(ref, s, 'A', order, T, { theme });
    assert.deepEqual(p.items, ref.items);
    if (!th.mono) for (const c of th.palette) assert.ok(JSON.stringify(p.items).includes(c.awake));
  }
  assert.deepEqual(s, original);
});
