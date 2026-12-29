// 第 4 輪：用字更誠實、畫面更清楚。node --test tests/clarity.test.mjs
// 狀態字、對方的行事曆狀態、未加入的人、刻度不被吃掉、底列時間不截、淺色框對比、極簡配色、虛線框、被切到的框、進行中、VoiceOver 描述、App 內建瀏覽器
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderWith, renderWidget, personStatus, calStateFor, overlapWindows, liveState, describe, inAppBrowser, frameColorOn, contrast,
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
  assert.ok(items.some(i => i.k === 'rect' && i.o.stroke && i.o.r === 6 && !i.o.fill), '空心膠囊');
  assert.ok(!items.some(i => i.k === 'text' && i.s.includes('分享邀請連結')), '#23 邀請只留在底部按鈕');
  for (const variant of ['A', 'B', 'C']) {                              // 現在線不穿過「等對方加入」那行字
    const it = draw(s, variant, T), label = it.find(i => i.k === 'text' && i.s === '等對方加入');
    for (const l of it.filter(i => i.k === 'line')) assert.ok(Math.max(l.y1, l.y2) < label.y - 11 || l.x1 < label.x || l.x1 > label.x + label.w, `${variant}：現在線壓到字`);
  }
  assert.equal(liveState(couple(), T) === liveState(couple(), T), false, '不同物件');
  const j = couple(); assert.equal(liveState(j, T), j, '兩人都加入、沒有過時資料：回傳原物件（快取有效）');
});

test('刻度：碰到共同時光外框也不刪（後面蓋一小段框線）；碰到現在線往外移，不跟線疊在一起', () => {
  const s = couple(), t = U(23, 1, 30);                // 台北 09:30：外框在 08:00、12:00，現在線在 09:30
  const items = draw(s, 'A', t), X = 104, W = 322 - 104;
  const row0 = items.filter(i => i.k === 'text' && i.y === 16 + 46);
  assert.ok(row0.some(i => i.s === '12'), '12 點（外框邊上）還在：' + row0.map(i => i.s).join(','));
  assert.ok(row0.some(i => i.s === '週四' || i.s === '週三'), '午夜的星期還在');
  const nowX = X + (t - U(23, 0) + 8 * H) / (24 * H) * W;   // 台北 00:00＝UTC 前一天 16:00
  for (const tk of row0) assert.ok(nowX <= tk.x - 4 || nowX >= tk.x + tk.w + 4, `「${tk.s}」離現在線至少 4pt`);
  const gaps = items.filter(i => i.k === 'rect' && i.w === 4 && i.h === 14);
  assert.ok(gaps.length >= 1 && gaps.every(g => g.o.fill === THEMES.night.bg), '框線上墊一小塊底色');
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
  assert.equal(frameColorOn('#FFD600', '#FFFFFF'), '#A68B00');
  for (const c of ['#FFD600', '#FFCC00', '#FFFF00', '#00FFAA', '#FFFFFF']) assert.ok(contrast(frameColorOn(c, '#FFFFFF'), '#FFFFFF') >= 3, c);
  const s = couple(); s.people[0].theme = 'day';
  const frames = draw(s, 'A', T).filter(i => i.k === 'rect' && i.o.stroke && i.o.fill);
  assert.ok(frames.length >= 1);
  for (const f of frames) { assert.ok(contrast(f.o.stroke, THEMES.day.bg) >= 3, f.o.stroke); assert.equal(f.o.strokeOpacity, 1); }
});

test('極簡風格：自己灰、對方白，共同時光是白色半透明框；畫面上沒有黃色', () => {
  const s = couple(); s.people[0].theme = 'mono';
  const items = draw(s, 'A', T, [0, 1]), bars = items.filter(i => i.k === 'bar');
  assert.deepEqual(bars.map(b => b.base), ['#8E8E93', '#FFFFFF'], '順序：自己、對方');
  const frame = items.find(i => i.k === 'rect' && i.o.stroke && i.o.fill);
  assert.equal(frame.o.stroke, '#FFFFFF'); assert.equal(frame.o.strokeOpacity, .5);
  assert.ok(!JSON.stringify(items).includes(s.overlapColor), '不出現共同時光的黃色');
  const fromThem = draw({ ...s, people: [{ ...s.people[0], theme: 'night' }, { ...s.people[1], theme: 'mono' }] }, 'A', T, [1, 0]).filter(i => i.k === 'bar');
  assert.deepEqual(fromThem.map(b => b.base), ['#8E8E93', '#FFFFFF'], '對方用極簡時，他自己是灰的');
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
  assert.equal(thick.length, 1, '只有現在這個框加粗');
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
  Object.assign(s.people[0], { customColors: true, awake: '#654321' });
  assert.match(renderWidget(s, 'A', [1, 0], T), /#654321/);
});
