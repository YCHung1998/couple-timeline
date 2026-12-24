// 純函式：時區換算、睡眠判定、時間軸區段、共同時光倒數、widget 版面。
// 瀏覽器、node --test、iPhone Scriptable 小工具三邊共用：不碰 DOM、不可有 import（Scriptable 端會把 export 拿掉後直接執行）。

export const MIN = 60e3, H = 60 * MIN, STEP = 5 * MIN, DAY = 24 * H;

const fmtCache = new Map();
function fmt(tz) {
  if (!fmtCache.has(tz)) {
    fmtCache.set(tz, new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short' }));
  }
  return fmtCache.get(tz);
}
export const tzOf = p => p.tz || 'UTC';

/** 某時區在時間 t 的當地時、分、秒、星期 */
export function local(tz, t) {
  const o = {};
  for (const p of fmt(tz).formatToParts(t)) o[p.type] = p.value;
  return { h: +o.hour % 24, m: +o.minute, s: +o.second || 0, wd: o.weekday };
}
export const toMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
export const hhmm = lt => String(lt.h).padStart(2, '0') + ':' + String(lt.m).padStart(2, '0');
/** 會跳秒的時鐘字串，格式跟 iOS 計時文字一樣（H:MM:SS，小時不補零） */
export const clock = lt => `${lt.h}:${String(lt.m).padStart(2, '0')}:${String(lt.s || 0).padStart(2, '0')}`;
/** 當地午夜的時間點（以牆上時間回推）：iOS 計時文字從這裡往上數，就等於現在的當地時間 */
export const clockStart = (lt, t) => t - (t % 1000) - ((lt.h * 60 + lt.m) * 60 + (lt.s || 0)) * 1000;

/** 當地時間 lt 是否落在 p 的睡眠時段（可跨午夜） */
export function asleep(p, lt) {
  const m = lt.h * 60 + lt.m, s = toMin(p.sleepStart), e = toMin(p.sleepEnd);
  if (s === e) return false;
  return s < e ? (m >= s && m < e) : (m >= s || m < e);
}
export const bothAwake = (state, t) => state.people.every(p => !asleep(p, local(tzOf(p), t)));

// 以 state 物件為 key 的快取；state 一換（同步到新版本）快取自動作廢
const caches = new WeakMap();
const cacheFor = state => { if (!caches.has(state)) caches.set(state, { tl: new Map(), st: null }); return caches.get(state); };

/** 時間窗 [t0, t0+span) 內：每人睡眠區段、共同清醒區段、各自的整點刻度（皆為 0..1 比例） */
export function timeline(state, t0, span) {
  const c = cacheFor(state), key = `${t0}|${span}`;
  if (c.tl.has(key)) return c.tl.get(key);
  const n = Math.round(span / STEP);
  const rows = state.people.map(p => Array.from({ length: n + 1 }, (_, i) => {
    const lt = local(tzOf(p), t0 + i * STEP);
    return { lt, sleep: asleep(p, lt) };
  }));
  const runs = pred => {
    const out = []; let a = null;
    for (let i = 0; i < n; i++) {
      if (pred(i)) { if (a === null) a = i; } else if (a !== null) { out.push([a / n, i / n]); a = null; }
    }
    if (a !== null) out.push([a / n, 1]);
    return out;
  };
  const res = {
    sleep: rows.map(r => runs(i => r[i].sleep)),
    overlap: runs(i => rows.every(r => !r[i].sleep)),
    ticks: rows.map(r => r.map((s, i) => ({ x: i / n, h: s.lt.h, m: s.lt.m, wd: s.lt.wd })).filter(o => o.m === 0)),
  };
  if (c.tl.size > 30) c.tl.clear();
  c.tl.set(key, res);
  return res;
}

/** 現在是否在共同時光、距離切換還有多久（ms；48 小時內都不切換則 null） */
export function status(state, t) {
  const c = cacheFor(state), key = Math.floor(t / STEP);
  if (!c.st || c.st.key !== key) {
    const t5 = key * STEP, cur = bothAwake(state, t);
    let flip = null;
    for (let k = 1; k <= 48 * 12; k++) if (bothAwake(state, t5 + k * STEP) !== cur) { flip = t5 + k * STEP; break; }
    c.st = { key, cur, flip };
  }
  return { inOverlap: c.st.cur, until: c.st.flip == null ? null : c.st.flip - t };
}

export const dur = ms => {
  if (ms == null) return '—';
  const m = Math.max(0, Math.round(ms / MIN));
  return `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}m`;
};
/** 某時區當地當天 00:00 的時間戳 */
export function dayStart(tz, t) { const lt = local(tz, t); return Math.floor((t - (lt.h * 60 + lt.m) * MIN) / MIN) * MIN; }

// ───────────────────────── 版面（透過 painter 畫，網頁用 SVG、小工具用 Scriptable DrawContext） ─────────────────────────
// 依 Apple HIG：widget 邊距 16pt、文字最小 11pt、不用細字重、≤17pt 文字對比 ≥ 4.5:1、深色模式系統色。
// painter 介面：rect(x,y,w,h,{fill,opacity,r})、text(x,y,s,{size,fill,weight,anchor,glow,tabular,live＝倒數到的時間點})、
//               line(x1,y1,x2,y2,{stroke,width})、circle(cx,cy,r,{fill})、bar(x,y,w,h,baseColor,runs,runColor)
// 顏色一律 6 碼 hex。

// 風格：每個人各自選，只影響自己的手機與小工具。文字色都通過 ≥ 4.5:1（見 tests/layout.test.mjs）。
// palette＝這個風格建議的 [甲, 乙] 顏色；overlap／line＝建議的共同時光色與掃描線色。
export const THEMES = {
  night:  { name: '夜色', page: 'dark',  bg: '#1C1C1E', label: '#FFFFFF', secondary: '#98989F', tick: '#AEAEB2', dim: '#8E8E93',
            palette: [{ awake: '#0091FF', sleepColor: '#1B3A5C' }, { awake: '#FF375F', sleepColor: '#5A2433' }], overlap: '#FFD600', line: '#FFFFFF' },
  day:    { name: '日光', page: 'light', bg: '#FFFFFF', label: '#000000', secondary: '#6C6C70', tick: '#636366', dim: '#6C6C70',
            palette: [{ awake: '#0088FF', sleepColor: '#C4DFFF' }, { awake: '#FF2D55', sleepColor: '#FFCCD6' }], overlap: '#FFCC00', line: '#1C1C1E' },
  dusk:   { name: '暮光', page: 'dark',  bg: '#1E1A2E', label: '#FFFFFF', secondary: '#A39FBD', tick: '#B8B4D4', dim: '#9A95B6',
            palette: [{ awake: '#6D7CFF', sleepColor: '#2D3166' }, { awake: '#FF9230', sleepColor: '#5C3A1C' }], overlap: '#00DAC3', line: '#FFFFFF' },
  forest: { name: '森林', page: 'dark',  bg: '#13201A', label: '#FFFFFF', secondary: '#9BAFA2', tick: '#B1C3B7', dim: '#93A89B',
            palette: [{ awake: '#30D158', sleepColor: '#1C4527' }, { awake: '#FFD600', sleepColor: '#4F4512' }], overlap: '#00D2E0', line: '#FFFFFF' },
  mono:   { name: '極簡', page: 'dark',  bg: '#000000', label: '#FFFFFF', secondary: '#98989F', tick: '#AEAEB2', dim: '#8E8E93',
            palette: [{ awake: '#FFFFFF', sleepColor: '#3A3A3C' }, { awake: '#8E8E93', sleepColor: '#2C2C2E' }], overlap: '#FFFFFF', line: '#FFFFFF' },
};
export const THEME = THEMES.night;
export const themeOf = p => THEMES[p && p.theme] || THEMES.night;
let TH = THEME;   // 這次繪製用的風格（renderWith 設定）
export const SIZE = { w: 338, h: 158, m: 16 };   // 中型 widget；內容區 16..322 × 16..142
export const FRESH_MS = 30 * MIN;                // 30 分鐘內的訊息算「新的」，會發光
const M = SIZE.m, R = SIZE.w - SIZE.m, B = SIZE.h - SIZE.m;
const WD = { Sun: '週日', Mon: '週一', Tue: '週二', Wed: '週三', Thu: '週四', Fri: '週五', Sat: '週六' };

const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
/** WCAG 對比度 */
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

/** 估算文字寬度（系統字型）：中日韓與 emoji 約 1em、數字 0.6em、其他拉丁字 0.55em */
export function textW(s, size, weight) {
  let w = 0;
  for (const ch of String(s)) {
    const c = ch.codePointAt(0);
    w += c >= 0x2E80 ? 1 : /[0-9]/.test(ch) ? 0.6 : /[:.,·]/.test(ch) ? 0.3 : ch === ' ' ? 0.28 : 0.56;
  }
  return w * size * (weight === 'bold' || weight === 'heavy' ? 1.05 : weight === 'semibold' ? 1.02 : 1);
}
/** 超過寬度就截斷加「…」 */
export function fit(s, maxW, size, weight) {
  s = String(s);
  if (textW(s, size, weight) <= maxW) return s;
  const cs = [...s];
  while (cs.length && textW(cs.join('') + '…', size, weight) > maxW) cs.pop();
  return cs.join('') + '…';
}
/** 「6 小時 21 分」／「21 分鐘」 */
export function durZh(ms) {
  if (ms == null) return '—';
  const m = Math.max(0, Math.round(ms / MIN)), h = Math.floor(m / 60), r = m % 60;
  if (!h) return `${r} 分鐘`;
  return r ? `${h} 小時 ${r} 分` : `${h} 小時`;
}
/** 「6:21」 */
/** 倒數計時字串，格式跟 iOS 計時文字一樣：1 小時以上 H:MM:SS，以下 M:SS */
export const durTimer = ms => {
  if (ms == null) return '—';
  const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
};
export const durClock = ms => { if (ms == null) return '—'; const m = Math.max(0, Math.round(ms / MIN)); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };

function kit(P, state, t, opts) {
  // 掃描線是兩人共用的顏色；若跟自己選的底色太接近（例如白線配「日光」白底），改用風格建議色
  const lineColor = contrast(state.lineColor, TH.bg) >= 3 ? state.lineColor : TH.line;
  const person = pi => {
    const p = state.people[pi], lt = local(tzOf(p), t);
    const wd = WD[lt.wd] || lt.wd, sleeping = asleep(p, lt);
    // meta：星期／睡眠中／尚未加入（名字欄太窄，狀態放第二行）
    const meta = !p.tz ? '尚未加入' : sleeping ? `${wd} · 睡眠中` : wd;
    return { p, lt, sleeping, wd, meta, name: p.name };
  };
  const fresh = p => !!p.msg && t - (p.msgAt || 0) < FRESH_MS;
  // 圓點＋名字：名字一律白字，身分色只用在圓點，避免使用者選的顏色對比不足
  const nameTag = (x, base, color, name, maxW) => {
    P.circle(x + 4, base - 4, 4, { fill: color });
    P.text(x + 12, base, fit(name, maxW - 12, 12, 'semibold'), { size: 12, fill: TH.label, weight: 'semibold' });
  };
  // 共同時光：兩條長條後面的一整塊淡色柱，不描邊，寬度不超出長條
  const overlapCol = (runs, x, w, y1, y2, alpha = .16) => {
    for (const [a, b] of runs) {
      const x1 = x + a * w, x2 = x + b * w;
      if (x2 - x1 >= 1) P.rect(x1, y1, x2 - x1, y2 - y1, { r: Math.min(5, (x2 - x1) / 2), fill: state.overlapColor, opacity: alpha });
    }
  };
  // 掃描線：底色描邊當光暈，壓在亮色長條上也看得清楚；只在上端放一顆圓點
  const playhead = (x, y1, y2, knob = true) => {
    P.line(x, y1, x, y2, { stroke: TH.bg, width: 5 });
    P.line(x, y1, x, y2, { stroke: lineColor, width: 2 });
    if (knob) { P.circle(x, y1, 5.5, { fill: TH.bg }); P.circle(x, y1, 4, { fill: lineColor }); }
  };
  // 刻度：每 every 小時一個；午夜那格改寫星期幾（看得出跨日）；clamp＝靠邊時貼齊邊緣，否則直接省略
  const ticks = (tl, pi, x, w, base, every, clamp, avoidX) => {
    let lastRight = -Infinity;
    for (const tk of tl.ticks[pi]) {
      if (tk.h % every) continue;
      const midnight = tk.h === 0, s = midnight ? (WD[tk.wd] || tk.wd) : String(tk.h);
      const weight = midnight ? 'semibold' : undefined, tw = textW(s, 11, weight);
      let cx = x + tk.x * w, anchor = 'middle', left = cx - tw / 2;
      if (left < x) { if (!clamp) continue; anchor = 'start'; cx = x; left = x; }
      if (left + tw > x + w) { if (!clamp) continue; anchor = 'end'; cx = x + w; left = x + w - tw; }
      if (left < lastRight + 6) continue;
      if (avoidX != null && avoidX > left - 5 && avoidX < left + tw + 5) continue;   // 標籤不跟掃描線疊在一起
      lastRight = left + tw;
      P.text(cx, base, s, { size: 11, fill: midnight ? TH.label : TH.tick, weight, anchor, tabular: true });
    }
  };
  const statusLine = st => st.until == null ? '近兩天沒有共同時光'
    : st.inOverlap ? `共同時光 · 還剩 ${durZh(st.until)}` : `共同時光 · ${durZh(st.until)}後`;
  // 底列：左＝共同時光倒數（數字標 live：小工具會換成 iOS 自己每秒跳動的計時文字），右＝對方最新訊息（或備用文字）
  const footer = (order, st, fallback) => {
    const them = person(order[1]), lab = { size: 13, fill: TH.label, weight: 'semibold', tabular: true };
    P.circle(M + 4, B - 4, 4, { fill: state.overlapColor });
    let x = M + 12;
    if (st.until == null) { const s = '近兩天沒有共同時光'; P.text(x, B, s, lab); x += textW(s, 13, 'semibold'); }
    else {
      const pre = st.inOverlap ? '共同時光 · 還剩' : '距離共同時光', num = durTimer(st.until);
      P.text(x, B, pre, lab);
      x += textW(pre, 13, 'semibold') + 4;
      P.text(x, B, num, { ...lab, live: t + st.until });
      x += Math.max(textW(num, 13, 'semibold'), textW('0:00:00', 13, 'semibold'));   // 預留跳到 H:MM:SS 的寬度
    }
    const avail = R - x - 14;
    if (opts.note) P.text(R, B, fit(opts.note, avail, 13), { size: 13, fill: TH.secondary, anchor: 'end' });
    else if (them.p.msg) {
      const f = fresh(them.p);
      P.text(R, B, fit(`${them.p.name}：${them.p.msg}`, avail, 13, f ? 'semibold' : undefined),
        { size: 13, fill: f ? TH.label : TH.secondary, weight: f ? 'semibold' : undefined, anchor: 'end', glow: f && them.p.awake });
    } else P.text(R, B, fit(fallback, avail, 13), { size: 13, fill: TH.secondary, anchor: 'end' });
  };
  const todayTotal = tl => tl.overlap.reduce((a, [x, y]) => a + (y - x), 0) * DAY;
  return { person, fresh, nameTag, overlapCol, playhead, ticks, footer, statusLine, todayTotal, lineColor };
}

// A「日曆」：視窗＝自己當地 00:00–24:00，掃描線從左走到右。
// 左欄（名字／時間／星期）與右欄長條共用同一組基準線：名字 T+11、時間 T+35、星期與刻度 T+50。
function variantA(P, state, order, t, opts) {
  const k = kit(P, state, t, opts), me = state.people[order[0]];
  const t0 = dayStart(tzOf(me), t), tl = timeline(state, t0, DAY), st = status(state, t);
  const X = 104, W = R - X, T = [16, 72], BH = 14, nowX = X + (t - t0) / DAY * W;
  k.overlapCol(tl.overlap, X, W, T[0] + 15, T[1] + 37);
  order.forEach((pi, r) => {
    const y = T[r], { p, lt, sleeping, meta, name } = k.person(pi);
    k.nameTag(M, y + 11, p.awake, name, X - M - 6);
    P.text(M, y + 32, clock(lt), { size: 18, fill: sleeping ? TH.dim : TH.label, weight: 'semibold', tabular: true, live: clockStart(lt, t) });
    P.text(M, y + 46, meta, { size: 11, fill: TH.secondary });
    P.bar(X, y + 19, W, BH, p.awake, tl.sleep[pi], p.sleepColor);
    k.ticks(tl, pi, X, W, y + 46, 6, true, nowX);
  });
  k.playhead(nowX, T[0] + 11, T[1] + 37);
  k.footer(order, st, `今天共 ${durZh(k.todayTotal(tl))}`);
}

// B「滾動」：視窗＝現在前後 12 小時，掃描線固定在正中央，頂端標「現在」。
function variantB(P, state, order, t, opts) {
  const k = kit(P, state, t, opts);
  // 取樣對齊 5 分鐘，多取一格再換算回「現在 ±12h」的比例，長條才會平順地每秒捲動
  const t0 = t - DAY / 2, ta = Math.floor(t0 / STEP) * STEP, span = DAY + STEP, off = t0 - ta;
  const tl = timeline(state, ta, span), st = status(state, t);
  const X = M, W = R - M, T = [18, 72], BH = 14, cx = X + W / 2;
  const fx = f => (f * span - off) / DAY;
  const sh = runs => runs.map(([a, b]) => [Math.max(0, fx(a)), Math.min(1, fx(b))]).filter(([a, b]) => b > a);
  const tlS = { sleep: tl.sleep.map(sh), overlap: sh(tl.overlap), ticks: tl.ticks.map(r => r.map(o => ({ ...o, x: fx(o.x) }))) };
  k.overlapCol(tlS.overlap, X, W, T[0] + 14, T[1] + 36);
  order.forEach((pi, r) => {
    const y = T[r], { p, lt, sleeping, meta, name } = k.person(pi);
    k.nameTag(X, y + 11, p.awake, name, cx - 26 - X);
    const time = clock(lt), tw = textW('00:00:00', 15, 'semibold');                  // 預留最寬的寬度，跳秒時不會撞到旁邊
    P.text(R, y + 12, time, { size: 15, fill: sleeping ? TH.dim : TH.label, weight: 'semibold', anchor: 'end', tabular: true, live: clockStart(lt, t) });
    P.text(R - tw - 6, y + 12, meta, { size: 12, fill: TH.secondary, anchor: 'end' });
    P.bar(X, y + 18, W, BH, p.awake, tlS.sleep[pi], p.sleepColor);
    k.ticks(tlS, pi, X, W, y + 47, 6, false, cx);
  });
  k.playhead(cx, T[0] + 14, T[1] + 36, false);
  P.rect(cx - 19, M, 38, 16, { r: 8, fill: k.lineColor });
  P.text(cx, M + 12, '現在', { size: 11, fill: TH.bg, weight: 'semibold', anchor: 'middle' });
  k.footer(order, st, `今天共 ${durZh(k.todayTotal(timeline(state, dayStart(tzOf(state.people[order[0]]), t), DAY)))}`);
}

// C「倒數」：左邊大字倒數，右邊兩條細長條（現在−4h～+20h）各自帶一行訊息。
function variantC(P, state, order, t, opts) {
  const k = kit(P, state, t, opts);
  const t0 = Math.floor((t - 4 * H) / STEP) * STEP, tl = timeline(state, t0, DAY), st = status(state, t);
  const TW = 112, X = M + TW + 12, W = R - X, T = [16, 80], BH = 10;
  // 左：倒數卡（圓角 8，與 widget 外框同心）
  P.rect(M, M, TW, B - M, { r: 8, fill: state.overlapColor, opacity: st.inOverlap ? .18 : .10 });
  P.text(M + 12, M + 20, st.inOverlap ? '共同時光中' : '共同時光', { size: 12, fill: TH.label, weight: 'semibold' });
  const hero = durTimer(st.until), hs = [30, 26, 22, 20].find(z => textW(hero, z, 'bold') <= TW - 24) || 20;
  P.text(M + 12, M + 60, hero, { size: hs, fill: TH.label, weight: 'bold', tabular: true, live: st.until == null ? undefined : t + st.until });
  P.text(M + 12, M + 80, st.until == null ? '近兩天沒有' : st.inOverlap ? '後結束' : '後開始', { size: 12, fill: TH.tick });
  const today = k.todayTotal(timeline(state, dayStart(tzOf(state.people[order[0]]), t), DAY));
  P.text(M + 12, B - 10, fit(opts.note || `今天 ${Math.round(today / H * 10) / 10} 小時`, TW - 24, 11), { size: 11, fill: TH.tick });
  // 右：兩列
  const nowX = X + (t - t0) / DAY * W;
  order.forEach((pi, r) => {
    const y = T[r], { p, lt, sleeping, name } = k.person(pi), f = k.fresh(p);
    const joined = !!p.tz;
    const time = clock(lt), tw = textW('00:00:00', 13, 'semibold');
    k.nameTag(X, y + 11, p.awake, name, W - tw - 8);
    P.text(R, y + 11, time, { size: 13, fill: sleeping ? TH.dim : TH.label, weight: 'semibold', anchor: 'end', tabular: true, live: clockStart(lt, t) });
    P.bar(X, y + 18, W, BH, p.awake, tl.sleep[pi], p.sleepColor);
    for (const [a, b] of tl.overlap) {                               // 共同時光：長條正下方一條 3pt 細線
      const x1 = X + a * W, x2 = X + b * W;
      if (x2 - x1 >= 1) P.rect(x1, y + 31, x2 - x1, 3, { r: 1.5, fill: state.overlapColor });
    }
    k.playhead(nowX, y + 15, y + 36, false);
    const msg = p.msg ? fit(p.msg, W, 12, f ? 'semibold' : undefined) : !joined ? '尚未加入' : sleeping ? '睡眠中' : '';
    if (msg) P.text(X, y + 50, msg, { size: 12, fill: f ? TH.label : TH.secondary, weight: f ? 'semibold' : undefined, glow: f && p.awake });
  });
}

export const VARIANTS = {
  A: { name: '日曆', render: variantA },
  B: { name: '滾動', render: variantB },
  C: { name: '倒數', render: variantC },
};

/** 用任一 painter 畫出 338×158 的 widget；order＝[自己, 對方]；opts.note＝取代右下文字（例如「離線」） */
export function renderWith(P, state, variant, order, t, opts = {}) {
  const me = state.people[order[0]];
  TH = opts.theme ? (THEMES[opts.theme] || THEME) : themeOf(me);
  P.rect(0, 0, SIZE.w, SIZE.h, { fill: TH.bg });                      // 底色由風格決定
  (VARIANTS[variant || me.variant] ?? VARIANTS.A).render(P, state, order, t, opts);
  return P;
}

// ───────────────────────── SVG painter（網頁用） ─────────────────────────
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const WEIGHT = { semibold: 600, bold: 700, heavy: 800 };

export function svgPainter() {
  const pre = 'p' + Math.random().toString(36).slice(2, 7);
  let out = '', defs = '', uid = 0;
  return {
    rect(x, y, w, h, o = {}) {
      out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r || 0}" fill="${o.fill || 'none'}" fill-opacity="${o.opacity ?? 1}"/>`;
    },
    text(x, y, s, o) {
      const style = [o.tabular ? 'font-variant-numeric:tabular-nums' : '', o.glow ? `color:${o.glow === true ? o.fill : o.glow}` : ''].filter(Boolean).join(';');
      out += `<text x="${x}" y="${y}" font-size="${o.size}" fill="${o.fill}" font-weight="${WEIGHT[o.weight] || 400}"` +
        ` text-anchor="${o.anchor === 'middle' ? 'middle' : o.anchor === 'end' ? 'end' : 'start'}"` +
        (style ? ` style="${style}"` : '') + (o.glow ? ' class="glow-text"' : '') + `>${esc(s)}</text>`;
    },
    line(x1, y1, x2, y2, o) {
      out += `<line x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}" stroke="${o.stroke}" stroke-width="${o.width}" stroke-linecap="round"/>`;
    },
    circle(cx, cy, r, o) { out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${o.fill}"/>`; },
    bar(x, y, w, h, base, runs, runColor) {
      const id = `${pre}c${uid++}`;
      defs += `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/></clipPath>`;
      out += `<g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${base}"/>` +
        runs.map(([a, b]) => `<rect x="${x + a * w}" y="${y}" width="${(b - a) * w}" height="${h}" fill="${runColor}"/>`).join('') + '</g>';
    },
    svg() {
      return `<svg viewBox="0 0 ${SIZE.w} ${SIZE.h}" width="100%" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang TC', sans-serif" role="img" aria-label="雙時區時間軸"><defs>${defs}</defs>${out}</svg>`;
    },
  };
}

/** 網頁用：整個 widget 的 SVG 字串 */
export function renderWidget(state, variant, order, t, opts) {
  return renderWith(svgPainter(), state, variant, order, t, opts).svg();
}
