// 版面品質檢查（依 Apple HIG）：node --test tests/layout.test.mjs
// 用「記錄型 painter」把每個元素的位置記下來，檢查：邊距 16pt、文字 ≥ 11pt、文字互不重疊、文字不壓到長條、對比度。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderCompact, renderWith, textW, THEMES, SIZE, VARIANTS, H } from '../public/core.mjs';
import { THEME_IDS } from '../src/state.js';
import { defaultState } from '../src/state.js';

function recorder() {
  const items = [];
  return {
    items,
    rect(x, y, w, h, o = {}) { items.push({ k: 'rect', x, y, w, h, o }); },
    text(x, y, s, o) {
      const w = textW(s, o.size, o.weight), left = o.anchor === 'middle' ? x - w / 2 : o.anchor === 'end' ? x - w : x;
      items.push({ k: 'text', s, o, x: left, y: y - o.size * 0.78, w, h: o.size });
    },
    line(x1, y1, x2, y2, o) { items.push({ k: 'line', x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), o }); },
    circle(cx, cy, r, o) { items.push({ k: 'circle', x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, o }); },
    bar(x, y, w, h) { items.push({ k: 'bar', x, y, w, h }); },
    hatch(x, y, w, h, c, o) { items.push({ k: 'hatch', x, y, w, h, o }); },
  };
}
const hit = (a, b, pad = 0) => a.x < b.x + b.w - pad && b.x < a.x + a.w - pad && a.y < b.y + b.h - pad && b.y < a.y + a.h - pad;

// 對比度（WCAG 相對亮度）
const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (fg, bg, a) => '#' + [1, 3, 5].map(i => Math.round(parseInt(fg.slice(i, i + 2), 16) * a + parseInt(bg.slice(i, i + 2), 16) * (1 - a)).toString(16).padStart(2, '0')).join('');

// 壓力測試情境
const T0 = Date.UTC(2026, 11, 22, 17, 6);
function scenarios() {
  const base = () => { const s = defaultState('Asia/Taipei'); Object.assign(s.people[0], { name: 'Eason' }); Object.assign(s.people[1], { name: 'Blaire', tz: 'America/New_York' }); return s; };
  const out = [];
  out.push(['預設', base()]);
  { const s = base(); s.people[0].name = '一二三四五六七八九十一二三四五六七八九十'; s.people[1].name = 'Alexandria-Maximilian'; out.push(['超長名字', s]); }
  { const s = base(); const m = '今天好冷'.repeat(15); Object.assign(s.people[0], { msg: m, msgAt: T0 - 60e3 }); Object.assign(s.people[1], { msg: 'W'.repeat(60), msgAt: T0 - 60e3 }); out.push(['60 字訊息（新）', s]); }
  { const s = base(); Object.assign(s.people[1], { msg: '早安～想你 💗', msgAt: T0 - 5 * H }); out.push(['舊訊息', s]); }
  { const s = base(); s.people[1].tz = null; out.push(['對方未加入', s]); }
  { const s = base(); s.people[1].tz = 'Asia/Kolkata'; out.push(['半小時時區', s]); }
  { const s = base(); s.people[1].tz = 'Pacific/Chatham'; out.push(['45 分時區', s]); }
  { const s = base(); s.people.forEach(p => { p.sleepStart = '00:00'; p.sleepEnd = '23:55'; }); out.push(['幾乎沒有共同時光', s]); }
  { const s = base(); s.people.forEach(p => { p.sleepStart = '03:00'; p.sleepEnd = '03:00'; }); out.push(['完全不睡', s]); }
  { const s = base(); const busy = (...r) => r.map(([a, b]) => [T0 + a * H, T0 + b * H]);   // 行事曆忙碌（含跨過視窗邊緣的）
    Object.assign(s.people[0], { calShare: true, busy: busy([-13, -11], [1, 3], [10, 11.5], [21, 27]) });
    Object.assign(s.people[1], { calShare: true, busy: busy([-1, 5], [8, 9], [20, 22]), msg: '開會中，晚點回你', msgAt: T0 - 60e3 });
    out.push(['行事曆忙碌', s]); }
  { const s = base(); s.people[0].name = '一二三四五六七八九十一二三四五六七八九十'; s.people[1].name = 'Alexandria-Maximilian';
    s.people.forEach(p => Object.assign(p, { calShare: true, busy: [[T0 - 2 * H, T0 + 23 * H]] })); out.push(['長名字＋一直在忙', s]); }
  { const s = base(); s.people[0].name = '一二三四五六七八九十一二三四五六七八九十'; s.people[1].name = 'Alexandria-Maximilian';   // 第 3 輪：勿擾、一鍵狀態、想你
    s.people[0].focus = { on: true, at: T0 - H }; s.people[1].status = { k: 'call', at: T0 - H, until: T0 + 30 * H };
    Object.assign(s.people[1], { pingAt: T0 + 22 * H - 60e3, pingN: 12, msg: '早安', msgAt: T0 - 2 * H }); Object.assign(s.people[0], { pingAt: T0 - 60e3, pingN: 3 });
    out.push(['長名字＋勿擾＋一鍵狀態＋想你', s]); }
  { const s = base(); s.people[1].status = { k: 'later', at: T0 - H, until: T0 + 30 * H }; s.people[0].status = { k: 'home', at: T0 - H, until: T0 + 30 * H };
    Object.assign(s.people[1], { pingAt: T0 - 60e3, pingN: 2 }); out.push(['一鍵狀態＋想你', s]); }
  return out;
}
const TIMES = Array.from({ length: 12 }, (_, i) => T0 + i * 2 * H);   // 一天每 2 小時

for (const v of Object.keys(VARIANTS)) {
  test(`版型 ${v}：邊距、字級、不重疊（${scenarios().length} 情境 × ${TIMES.length} 時刻）`, () => {
    for (const [name, state] of scenarios()) for (const t of TIMES) for (const order of [[0, 1], [1, 0]]) {
      const P = recorder(); renderWith(P, state, v, order, t);
      const where = `${v}/${name}/${new Date(t).toISOString().slice(11, 16)}Z/order${order}`;
      const texts = P.items.filter(i => i.k === 'text'), bars = P.items.filter(i => i.k === 'bar');
      for (const it of P.items) {
        if (it.k === 'line') continue;                                   // 掃描線可以穿過
        if (it.k === 'rect' && it.w === SIZE.w && it.h === SIZE.h) continue;   // 底色
        // 文字守 16pt；圖形（共同時光框包住長條圓頭）可用 Apple 的窄邊距 11pt
        const m = it.k === 'text' ? SIZE.m : 11;
        assert.ok(it.x >= m - 0.5 && it.x + it.w <= SIZE.w - m + 0.5, `${where}：${it.k}「${it.s ?? ''}」超出左右邊距 x=${it.x.toFixed(1)} w=${it.w.toFixed(1)}`);
        assert.ok(it.y >= SIZE.m - 1 && it.y + it.h <= SIZE.h - 11, `${where}：${it.k}「${it.s ?? ''}」超出上下邊距 y=${it.y.toFixed(1)}`);
      }
      for (const a of texts) assert.ok(a.o.size >= 11, `${where}：「${a.s}」字級 ${a.o.size} < 11`);
      for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++)
        assert.ok(!hit(texts[i], texts[j], 0.5), `${where}：「${texts[i].s}」與「${texts[j].s}」重疊`);
      for (const a of texts) for (const b of bars) assert.ok(!hit(a, b, 0.5), `${where}：「${a.s}」壓到長條`);
    }
  });
}

test('對比度（每個風格）：文字色對底色 ≥ 4.5:1；刻度字疊在共同時光色塊、倒數卡上也 ≥ 4.5:1；掃描線看得見', () => {
  assert.deepEqual(Object.keys(THEMES).sort(), [...THEME_IDS].sort(), '伺服器允許的風格與 core 一致');
  for (const [id, T] of Object.entries(THEMES)) {
    for (const k of ['label', 'secondary', 'tick', 'dim', 'free', 'go', 'busy', 'focus', 'quick', 'tint']) assert.ok(contrast(T[k], T.bg) >= 4.5, `${id}.${k} 對比 ${contrast(T[k], T.bg).toFixed(2)}`);
    for (const [alpha, what] of [[0.16, '共同時光柱'], [0.18, '倒數卡']]) {
      const under = mix(T.overlap, T.bg, alpha);
      assert.ok(contrast(T.tick, under) >= 4.5, `${id} 刻度字在${what}上對比 ${contrast(T.tick, under).toFixed(2)}`);
      assert.ok(contrast(T.label, under) >= 4.5, `${id} 主要字在${what}上對比 ${contrast(T.label, under).toFixed(2)}`);
    }
    assert.ok(contrast(T.line, T.bg) >= 3, `${id} 掃描線對比`);
  }
});

test('每個風格 × 每個版型都通過版面檢查，底色跟著風格走', () => {
  for (const id of Object.keys(THEMES)) for (const v of Object.keys(VARIANTS)) for (const [name, state] of scenarios()) {
    state.people[0].theme = id;
    const P = recorder(); renderWith(P, state, v, [0, 1], T0);
    assert.equal(P.items[0].o.fill, THEMES[id].bg, `${id}/${v} 底色`);
    const texts = P.items.filter(i => i.k === 'text');
    for (let a = 0; a < texts.length; a++) for (let b = a + 1; b < texts.length; b++)
      assert.ok(!hit(texts[a], texts[b], 0.5), `${id}/${v}/${name}：「${texts[a].s}」與「${texts[b].s}」重疊`);
  }
});

test('#17 #18 #19 各尺寸文字留白與上下界', () => {
  const s = defaultState('Asia/Taipei'), now = Date.UTC(2026, 11, 29, 6);
  Object.assign(s.people[1], { name: 'Blaire', tz: 'America/New_York' });
  for (const [family,width,height,pad] of [['large',338,354,16],['small',158,158,16],['accessoryCircular',72,72,3],['accessoryRectangular',160,72,2]]) {
    const p = recorder();
    if (family === 'large') renderWith(p,s,'A',[0,1],now,{family});
    else renderCompact(p,s,[0,1],now,family);
    const items = p.items.filter(i=>i.k==='text' && (family!=='large' || i.y>=158));
    assert.ok(items.length);
    items.forEach((a,i)=>{
      assert.ok(a.x >= pad - .1 && a.x + a.w <= width - pad + .1 && a.y >= 0 && a.y + a.h <= height, family + ' ' + a.s);
      assert.ok(a.o.size>=11);
      for(const b of items.slice(i+1)) assert.ok(!hit(a,b), family + ' ' + a.s + '/' + b.s);
    });
  }
});
