// 小工具畫面程式（由 loader.js 每次下載後執行；參數 LINK、getText，回傳 ListWidget）
// 版面與網頁共用 /core.mjs，這裡只負責把 painter 指令翻成 Scriptable 的 DrawContext。
const base = LINK.match(/^https?:\/\/[^/?#]+/)[0];
const room = (LINK.match(/[?&]room=([A-Za-z0-9_-]+)/) || [])[1];
const me = /[?&]me=1(?:&|#|$)/.test(LINK) ? 1 : 0;
const forcedVariant = (LINK.match(/[?&]v=([ABC])/) || [])[1];   // Parameter 加 &v= 可強制；否則跟網站設定

const coreSrc = await getText('core.mjs', base + '/core.mjs');
const core = new Function(coreSrc.text.replace(/^export /gm, '') +
  '\nreturn { renderWith, status, durZh, durTimer, local, hhmm, clockStart, tzOf, asleep, themeOf, textW };')();
const res = await getText(`state-${room}.json`, `${base}/api/rooms/${room}`);
const state = JSON.parse(res.text).state;
if (!state) throw new Error('找不到這個房間');

const now = Date.now();
const fam = config.widgetFamily || 'medium';
const mine = state.people[me], other = state.people[1 - me];
const st = core.status(state, now);
const timeOf = p => core.hhmm(core.local(core.tzOf(p), now));
const zz = p => core.asleep(p, core.local(core.tzOf(p), now)) ? ' · 睡眠中' : '';
const updated = new Date(now).toTimeString().slice(0, 5);

// ── DrawContext painter ──
// 標 live 的文字（倒數數字）不畫進圖裡，記下位置，之後換成 iOS 自己會跳秒的計時文字
function dcPainter(W, Hh, lives) {
  const dc = new DrawContext();
  dc.size = new Size(W, Hh);
  dc.opaque = false;
  dc.respectScreenScale = true;
  const col = (hex, a = 1) => new Color(hex, a);
  const font = (w, s) => w === 'bold' ? Font.boldSystemFont(s) : w === 'semibold' ? Font.semiboldSystemFont(s)
    : w === 'heavy' ? Font.heavySystemFont(s) : Font.systemFont(s);
  const rounded = (x, y, w, h, r) => { const p = new Path(); p.addRoundedRect(new Rect(x, y, w, h), r, r); return p; };
  return {
    rect(x, y, w, h, o = {}) {
      if (o.fill) { dc.addPath(rounded(x, y, w, h, o.r || 0)); dc.setFillColor(col(o.fill, o.opacity ?? 1)); dc.fillPath(); }
      if (o.stroke) { dc.addPath(rounded(x, y, w, h, o.r || 0)); dc.setStrokeColor(col(o.stroke, o.strokeOpacity ?? 1)); dc.setLineWidth(1); dc.strokePath(); }
    },
    text(x, y, s, o) {
      if (!s) return;
      if (o.live && lives) { lives.push({ x, y, s, ...o }); return; }
      dc.setFont(font(o.weight, o.size));
      dc.setTextColor(col(o.fill, o.opacity ?? 1));
      let rx = x;
      if (o.anchor === 'middle') { rx = x - 200; dc.setTextAlignedCenter(); }
      else if (o.anchor === 'end') { rx = x - 400; dc.setTextAlignedRight(); }
      else dc.setTextAlignedLeft();
      dc.drawTextInRect(String(s), new Rect(rx, y - o.size * 1.05, 400, o.size * 1.5));
    },
    line(x1, y1, x2, y2, o) {
      const p = new Path(); p.move(new Point(x1, y1)); p.addLine(new Point(x2, y2));
      dc.addPath(p); dc.setStrokeColor(col(o.stroke)); dc.setLineWidth(o.width); dc.strokePath();
    },
    circle(cx, cy, r, o) { dc.setFillColor(col(o.fill)); dc.fillEllipse(new Rect(cx - r, cy - r, 2 * r, 2 * r)); },
    // DrawContext 沒有裁切：把長條切成清醒／睡眠小段，最左、最右兩段畫圓角
    bar(x, y, w, h, baseColor, runs, runColor) {
      const pieces = []; let pos = 0;
      for (const [a, b] of runs) { if (a > pos) pieces.push([pos, a, baseColor]); pieces.push([a, b, runColor]); pos = b; }
      if (pos < 1) pieces.push([pos, 1, baseColor]);
      for (const [a, b, c] of pieces) {
        const px = x + a * w, pw = (b - a) * w, L = a === 0, R = b === 1, r = Math.min(h / 2, pw / 2);
        dc.setFillColor(col(c));
        if (!L && !R) { dc.fillRect(new Rect(px, y, pw, h)); continue; }
        dc.addPath(rounded(px, y, pw, h, r)); dc.fillPath();
        if (L && !R) dc.fillRect(new Rect(px + r, y, pw - r, h));
        if (R && !L) dc.fillRect(new Rect(px, y, pw - r, h));
      }
    },
    image() { return dc.getImage(); },
  };
}

// ── iOS 計時文字（WidgetDate + timer style）：不必等小工具重畫就會每秒跳動 ──
const timerText = (stack, to, size, color, weight) => {
  const d = stack.addDate(new Date(to));
  d.applyTimerStyle();
  d.font = weight === 'bold' ? Font.boldSystemFont(size) : weight === 'semibold' ? Font.semiboldSystemFont(size) : Font.systemFont(size);
  d.textColor = new Color(color);
  d.lineLimit = 1;
  d.minimumScaleFactor = 0.6;
  d.leftAlignText();
  return d;
};
// 中型小工具實際寬度（pt）依機型不同，背景圖會等比放大；疊上去的計時文字也要跟著換算
const widgetScale = () => {
  const sw = Device.screenSize().width;
  return (sw >= 428 ? 364 : sw >= 414 ? 360 : sw >= 390 ? 338 : sw >= 375 ? 329 : 292) / 338;
};
// 把記下的 live 文字依位置疊在背景圖上。Scriptable 沒有絕對定位，只能用 spacer 推：
// 垂直方向重疊的項目放同一列（例如「倒數」樣式的大字倒數與右邊第二人的時鐘），
// 列裡每個項目是一個直向小堆疊，用頂端 spacer 推到自己的基準線；水平用 spacer 推到 x。
function overlayLives(w, lives) {
  const k = widgetScale(), ASC = 0.952, LINE = 1.19;      // 系統字型：基準線距行頂 0.952em、行高 1.19em
  const items = lives.map(o => {
    const bw = core.textW(o.s, o.size, o.weight) + o.size * 0.6;   // 多留一位數的寬度（9:59:59 → 10:00:00）
    const left = o.anchor === 'end' ? o.x - bw : o.x;
    const top = o.y - o.size * ASC;
    return { ...o, bw, left, top, bottom: top + o.size * LINE };
  }).sort((a, b) => a.top - b.top);
  const rows = [];
  for (const it of items) {
    const r = rows.at(-1);
    if (r && it.top < r.bottom) { r.items.push(it); r.bottom = Math.max(r.bottom, it.bottom); }
    else rows.push({ top: it.top, bottom: it.bottom, items: [it] });
  }
  let cur = 0;
  for (const r of rows) {
    if (r.top > cur) w.addSpacer((r.top - cur) * k);
    const row = w.addStack();
    row.layoutHorizontally();
    row.topAlignContent();
    let x = 0;
    for (const it of r.items.sort((a, b) => a.left - b.left)) {
      if (it.left > x) row.addSpacer((it.left - x) * k);
      const col = row.addStack();
      col.layoutVertically();
      if (it.top > r.top) col.addSpacer((it.top - r.top) * k);
      const box = col.addStack();                          // 計時文字會撐滿可用寬度，用固定寬的框擋住
      box.size = new Size(it.bw * k, it.size * LINE * k);
      const d = timerText(box, it.live, it.size * k, it.fill, it.weight);
      if (it.anchor === 'end') d.rightAlignText();
      x = it.left + it.bw;
    }
    row.addSpacer();
    cur = r.bottom;
  }
  w.addSpacer();
}

// ── 組 widget ──
const w = new ListWidget();
w.url = LINK;
// 請 iOS 5 分鐘後更新（實際頻率由 iOS 決定）；倒數歸零那一刻也請它重畫一次
// 也要在兩人各自的當地午夜重畫：時鐘是從午夜往上數的計時文字，過了午夜要歸零
const toMidnight = p => { const lt = core.local(core.tzOf(p), now); return 86400e3 - ((lt.h * 60 + lt.m) * 60 + lt.s) * 1000; };
w.refreshAfterDate = new Date(now + Math.min(5 * 60e3, st.until == null ? Infinity : st.until + 1000, ...state.people.map(toMidnight)));
const addText = (stack, s, size, color, weight) => {
  const t = stack.addText(s);
  t.font = weight === 'bold' ? Font.boldSystemFont(size) : weight === 'semibold' ? Font.semiboldSystemFont(size) : Font.systemFont(size);
  t.textColor = new Color(color);
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.6;
  return t;
};
const to = st.until == null ? null : now + st.until;
const liveClock = (stack, p, size, color, weight) =>
  timerText(stack, core.clockStart(core.local(core.tzOf(p), now), now), size, color, weight);
const prefix = st.until == null ? '近兩天沒有共同時光' : st.inOverlap ? '共同時光 · 還剩' : '距離共同時光';
const countdown = st.until == null ? prefix : st.inOverlap ? `共同時光 · 還剩 ${core.durZh(st.until)}` : `共同時光 · ${core.durZh(st.until)}後`;
const TH = core.themeOf(mine);
const BG = new Color(TH.bg);
const note = res.cached ? `離線 · 最後更新 ${updated}` : undefined;

if (fam === 'accessoryInline') {
  addText(w, `${other.name} ${timeOf(other)} · ${countdown}`, 12, '#FFFFFF');
} else if (fam === 'accessoryRectangular') {
  const row = w.addStack();
  row.layoutHorizontally();
  addText(row, prefix, 13, '#FFFFFF', 'semibold');
  if (to) { row.addSpacer(4); timerText(row, to, 13, '#FFFFFF', 'semibold'); }
  const r2 = w.addStack();
  r2.layoutHorizontally();
  addText(r2, other.name, 12, '#FFFFFF');
  r2.addSpacer(4);
  liveClock(r2, other, 12, '#FFFFFF');
  if (zz(other)) addText(r2, zz(other), 12, '#FFFFFF');
  if (other.msg) addText(w, other.msg, 12, '#FFFFFF');
} else if (fam === 'small') {
  w.backgroundColor = BG;
  w.setPadding(16, 16, 16, 16);                       // HIG：widget 標準邊距 16pt
  addText(w, st.inOverlap ? '共同時光中' : '共同時光', 12, TH.label, 'semibold');
  if (to) timerText(w, to, 30, TH.label, 'bold'); else addText(w, '—', 30, TH.label, 'bold');
  addText(w, st.until == null ? '近兩天沒有' : st.inOverlap ? '後結束' : '後開始', 12, TH.tick);
  w.addSpacer();
  const r2 = w.addStack();
  r2.layoutHorizontally();
  addText(r2, other.name, 13, TH.label, 'semibold');
  r2.addSpacer(4);
  liveClock(r2, other, 13, TH.label, 'semibold');
  addText(w, note || other.msg || (zz(other) ? '睡眠中' : ''), 12, TH.secondary);
} else {
  // medium / large：跟網頁一模一樣的版面；倒數數字另外疊一層會自己跳秒的計時文字
  w.backgroundColor = BG;
  w.setPadding(0, 0, 0, 0);
  const lives = fam === 'medium' ? [] : null;          // 大型的版面比例不同，數字直接畫在圖裡
  const P = dcPainter(338, 158, lives);
  core.renderWith(P, state, forcedVariant, [me, 1 - me], now, { note });
  w.backgroundImage = P.image();
  if (lives) overlayLives(w, lives);
}
return w;
