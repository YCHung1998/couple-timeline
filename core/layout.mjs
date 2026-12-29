// ── 時間軸光效（v1.2.0-dev.8，Eason：讓時間軸有流動感、像光劍進度條；像設定 effort 強度那樣一段比一段花）──
// off 關／flow 流動（一道光滑過）／saber 光劍（外圈光暈＋中間亮芯）／aurora 極光（顏色沿著長條漸變＋光暈＋亮芯）。
// 靜態的樣子網頁與小工具一樣（都是 P.rect 疊出來的）；網頁另外讓光帶滑動、光暈呼吸、極光色偏（painter 有 sheen／begin 才有）
export const BAR_FX = { off: N_('關'), flow: N_('流動'), saber: N_('光劍'), aurora: N_('極光') };
export const barFxOf = p => (p && BAR_FX[p.barFx] ? p.barFx : 'flow');

const hexToHsl = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s2 = d / (1 - Math.abs(2 * l - 1)), h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s2, l];
};
const hslToHex = (h, s2, l) => {
  const c = (1 - Math.abs(2 * l - 1)) * s2, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return '#' + [r, g, b].map(v => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
};
/** 色相轉 deg 度（極光的漸層用；飽和度至少 0.75，亮度夾在 0.5–0.65，才亮得起來） */
export const hueShift = (hex, deg) => { const [h, s2, l] = hexToHsl(hex); return hslToHex(((h + deg) % 360 + 360) % 360, Math.max(s2, .75), Math.min(.65, Math.max(.5, l))); };

// 減掉 cut 裡的區段（都是 0..1 比例、已排序）：斜線只畫在醒著的部分
const minus = (runs, cut) => runs.flatMap(([a, b]) => {
  let segs = [[a, b]];
  for (const [c, d] of cut) segs = segs.flatMap(([x, y]) => d <= x || c >= y ? [[x, y]] : [[x, c], [d, y]].filter(([u, v]) => v - u > 1e-6));
  return segs;
});

function kit(P, state, t, opts) {
  const { TH, FX } = opts;
  // 掃描線（現在線）是兩人共用的顏色；若跟自己選的底色太接近（例如白線配「日光」白底），改用風格建議色
  const lineColor = contrast(state.lineColor, TH.bg) >= 3 ? state.lineColor : TH.line;
  const light = TH.page === 'light';
  // 共同時光色：極簡風格只用白（畫面上只留狀態字有顏色）；外框在淺色底上加深到對比 ≥ 3:1
  const ov = TH.mono ? TH.label : state.customOverlap ? state.overlapColor : TH.overlap;
  const frame = light ? frameColorOn(ov, TH.bg) : ov;
  // 兩人的顏色：極簡風格不用存的顏色，自己灰、對方白
  // 淺色風格：兩個人的睡眠色都用「清醒色 22% 疊在白底上」算（不然一個人是很重的深藍、另一個是淡粉，輕重差很多）
  const colorsOf = pi => {
    if (TH.mono) return TH.mono[pi === opts.me ? 'mine' : 'them'];
    const p = state.people[pi].customColors ? state.people[pi] : TH.palette[pi === opts.me ? 0 : 1];
    return light ? { awake: p.awake, sleepColor: mixHex('#FFFFFF', p.awake, .22) } : p;
  };
  // 長條兩端是半圓：x 在長條上的位置 → 那裡上下各要內縮多少，畫在長條裡的東西才不會超出圓角
  const inset = (u, x, w, h) => { const r = h / 2, dx = Math.min(u - x, x + w - u); return dx >= r ? 0 : r - Math.sqrt(Math.max(0, r * r - (r - dx) * (r - dx))); };
  // 跟著時間變動（Eason：小工具不能播動畫，要動的就跟著時間動）：
  // 亮頭固定在「現在」那條線，往回拖一道彗星尾——小工具每次重畫（約 5–30 分鐘）亮頭就往前走一段；
  // 極光的色偏也跟著時鐘轉（3 小時一圈）。網頁另外再加會動的光帶。
  const TRAIL = { flow: 44, saber: 56, aurora: 56 };
  const auroraPhase = 30 * Math.sin(2 * Math.PI * t / (3 * H));
  const barFxBehind = (x, y, w, h, color, lit, nowX = null) => {      // 光暈：三圈越外越淡（光劍、極光）；亮頭附近再亮一圈
    if (FX !== 'saber' && FX !== 'aurora') return;
    if (P.begin) P.begin('fx-glow');
    const c = FX === 'aurora' ? hueShift(color, 40 + auroraPhase) : color;
    for (const [a, b] of lit) {
      const x1 = x + a * w, x2 = x + b * w;
      for (const [i, op] of [[3, light ? .1 : .08], [2, light ? .16 : .14], [1, light ? .26 : .24]])
        P.rect(x1 - i * 1.6, y - i * 1.6, x2 - x1 + i * 3.2, h + i * 3.2, { r: h / 2 + i * 1.6, fill: c, opacity: op });
      if (nowX != null && nowX > x1 + 1 && nowX <= x2 + .01) {
        const hx = Math.max(x1, nowX - TRAIL[FX] * .6);
        P.rect(hx - 3, y - 3, nowX - hx + 6, h + 6, { r: h / 2 + 3, fill: c, opacity: light ? .22 : .2 });
      }
    }
    if (P.end) P.end();
  };
  const barFxOver = (x, y, w, h, color, lit, nowX = null) => {
    if (FX === 'off') return;
    for (const [a, b] of lit) {
      const x1 = x + a * w, x2 = x + b * w;
      if (FX === 'aurora') {                              // 極光：沿著長條每 2pt 一條，色相從 -50° 漸變到 +50°（跟著時間軸的位置），整體再跟著時鐘偏 ±30°
        if (P.begin) P.begin('fx-aurora');
        for (let u = x1; u < x2; u += 2) {
          const m = u + 1, k2 = inset(m, x, w, h), c = hueShift(color, ((m - x) / w) * 100 - 50 + auroraPhase);
          P.rect(u, y + k2, Math.min(2.4, x2 - u), h - 2 * k2, { fill: c, opacity: .92 });
        }
        if (P.end) P.end();
      }
      if (FX === 'flow') P.rect(x1 + 2, y + 1.5, x2 - x1 - 4, h * .3, { r: h * .15, fill: '#FFFFFF', opacity: light ? .35 : .22 });   // 上緣一道反光
      if (FX === 'saber' || FX === 'aurora') P.rect(x1 + 2.5, y + h * .38, x2 - x1 - 5, h * .24, { r: h * .12, fill: '#FFFFFF', opacity: FX === 'saber' ? .75 : .5 });   // 亮芯
      if (P.sheen) P.sheen(x, y, w, h, x1, x2, FX);       // 網頁：一道光沿著長條滑過去（會動）
      // 彗星尾：從現在往回 TRAIL pt，越靠近現在越亮（14 片、平方遞增）；只畫在醒著的這一段裡
      if (nowX != null && nowX > x1 + 1 && nowX <= x2 + .01) {
        const L = TRAIL[FX], N = 14, from = Math.max(x1, nowX - L), sw = (nowX - from) / N;
        const peak = FX === 'flow' ? (light ? .5 : .42) : FX === 'saber' ? .62 : .5;
        for (let i = 0; i < N; i++) {
          const u = from + i * sw, k2 = inset(u + sw / 2, x, w, h);
          P.rect(u, y + k2, sw + .3, h - 2 * k2, { fill: '#FFFFFF', opacity: +(peak * ((i + 1) / N) ** 2).toFixed(3) });
        }
      }
    }
  };
  const person = pi => {
    const p = state.people[pi], lt = local(tzOf(p), t), c = colorsOf(pi);
    return { p, lt, joined: !!p.tz, sleeping: !!p.tz && sleepingAt(p, t), st: personStatus(p, t, TH), name: p.name, awake: c.awake, sleepColor: c.sleepColor };
  };
  // 圓點＋名字：名字一律白字，身分色只用在圓點，避免使用者選的顏色對比不足；回傳名字右緣
  // 出差中（時區跟平常住的不一樣）：名字後面加「· 倫敦」（11pt 次要色）；放不下就不加
  // 名字旁擠不下的出差城市（英文名字較寬，例如「Blaire · 倫敦」）：記下來，一整天版面改接在狀態字後面
  const nameTag = (x, base, color, name, maxW, pi) => {
    const s = fit(name, maxW - 12, 12, 'semibold');
    P.circle(x + 4, base - 4, 4, { fill: color });
    P.text(x + 12, base, s, { size: 12, fill: TH.label, weight: 'semibold' });
    let right = x + 12 + textW(s, 12, 'semibold');
    const city = pi != null ? travelCity(state.people[pi]) : '';
    let cityLeft = city;
    if (city && s === name) {
      const c = `· ${city}`, cw = textW(c, 11) + 4;
      if (right + cw <= x + maxW) { P.text(right + 4, base, c, { size: 11, fill: TH.secondary }); right += cw; cityLeft = ''; }
    }
    return { right, cityLeft };
  };
  // 狀態字（11pt semibold、有顏色）；忙碌時前面放一個 10×8 的斜線小圖示，看得懂長條上的斜線是什麼
  // short＝擠不下時「忙到 HH:MM」縮成「忙碌中」的寬度；勿擾前面放一個小彎月（跟 iOS 專注模式的圖示一樣的意思）
  const ICON = { busy: 14, work: 14, focus: 12 };
  const statusW = (st, short) => textW(st.k === 'busy' && short ? tr('忙碌中') : st.text, 11, 'semibold') + (ICON[st.k] || 0);
  const statusTag = (x, base, st, maxW = Infinity) => {
    let s = st.text;
    if (st.k === 'busy' || st.k === 'work') {                         // 行事曆、上班時間：前面都是斜線小圖示
      if (st.k === 'busy' && maxW < 14 + textW(tr('忙到 {time}', { time: '00:00' }), 11, 'semibold')) s = tr('忙碌中');
      P.rect(x, base - 8, 10, 8, { r: 2, fill: st.color });
      P.hatch(x, base - 8, 10, 8, TH.bg, { opacity: .7, clip: { x, y: base - 8, w: 10, h: 8, r: 2 } });
    } else if (st.k === 'focus') {
      P.circle(x + 4, base - 4, 4, { fill: st.color });
      P.circle(x + 6, base - 5.5, 3.4, { fill: TH.bg });                // 用底色咬掉一塊＝彎月
    }
    x += ICON[st.k] || 0; maxW -= ICON[st.k] || 0;
    // 淺色底上「忙到 16:50」的字用次要灰（橘色只留在斜線小圖示）：紅褐色的字看起來像出錯
    const fill = light && (st.k === 'busy' || st.k === 'work') ? TH.secondary : st.color;
    const f = fit(s, maxW, 11, 'semibold');
    P.text(x, base, f, { size: 11, fill, weight: 'semibold' });
    return x + textW(f, 11, 'semibold');
  };
  // 時鐘（iOS 計時文字）：對方的是主角；自己的用次要色。尚未加入的人沒有時鐘
  const clockText = (x, base, pi, size, extra = {}) => {
    const { lt, joined, sleeping } = person(pi), mine = pi === opts.me;
    if (!joined) { P.text(x, base, '--:--', { size, fill: TH.secondary, weight: 'semibold', tabular: true, ...extra }); return; }
    P.text(x, base, clock(lt), { size, fill: mine || sleeping ? (mine ? TH.secondary : TH.dim) : TH.label, weight: 'semibold', tabular: true, live: clockStart(lt, t), ...extra });
  };
  // 虛線框（DrawContext 畫不出虛線，用一段段 3×1.5 的小矩形排出來）
  // r＞0：四角是圓角，直的部分照排，轉角沿著圓弧放兩個小點
  const dashedRect = (x, y, w, h, color, opacity, r = 0) => {
    const D = 3, G = 6, Tk = 1.5, o = { fill: color, opacity };
    for (let u = x + r; u + D <= x + w - r + .01; u += G) { P.rect(u, y, D, Tk, o); P.rect(u, y + h - Tk, D, Tk, o); }
    for (let v = y + (r || G); v + D <= y + h - Math.max(r, Tk) - .01; v += G) { P.rect(x, v, Tk, D, o); P.rect(x + w - Tk, v, Tk, D, o); }
    if (r > 0) for (const [cx, cy, sx, sy] of [[x + r, y + r, -1, -1], [x + w - r, y + r, 1, -1], [x + w - r, y + h - r, 1, 1], [x + r, y + h - r, -1, 1]])
      for (const deg of [30, 60]) { const q = deg * Math.PI / 180, rr = r - Tk / 2;
        P.rect(cx + sx * rr * Math.cos(q) - Tk / 2, cy + sy * rr * Math.sin(q) - Tk / 2, Tk, Tk, { ...o, r: Tk / 2 }); }
  };
  const dashedLine = (x, y, w, color, opacity) => { for (let u = x; u + 3 <= x + w + .01; u += 6) P.rect(u, y, 3, 1.5, { fill: color, opacity }); };
  // 共同時光：放在長條「下面」的框（填色很淡，顏色靠外框表達，深色底上才不會混成泥色）
  // awake＝退而求其次的「都醒著但有行程」：只畫虛線框；nowX 落在框裡＝共同時光進行中：框加粗加亮
  // 四角都是圓角，半徑＝長條半高＋框和長條的間距（pad），跟長條兩端的圓頭同心；
  // 被時間窗切到的那一側：框往外多 pad，包住長條的圓頭（不在長條端點直直切掉）；被切到又窄於 10pt 的不畫
  const overlapFrame = (runs, x, w, y1, y2, awake = false, nowX = null, pad = 4, bh = 12) => {
    const edges = [], r = Math.min(bh / 2 + pad, (y2 - y1) / 2);
    for (const [a, b] of runs) {
      const cutL = a <= 1e-6, cutR = b >= 1 - 1e-6;
      let x1 = x + a * w, x2 = x + b * w;
      if (x2 - x1 < 2 || ((cutL || cutR) && x2 - x1 < 10)) continue;
      if (cutL) x1 -= pad;
      if (cutR) x2 += pad;
      if (awake) dashedRect(x1, y1, x2 - x1, y2 - y1, frame, light ? 1 : .8, Math.min(r, (x2 - x1) / 2));
      else {
        const cur = nowX != null && nowX >= x1 && nowX <= x2;
        P.rect(x1, y1, x2 - x1, y2 - y1, { r: Math.min(r, (x2 - x1) / 2), fill: ov,
          opacity: cur ? (light ? .26 : .16) : (light ? .18 : .08), stroke: frame, strokeWidth: cur ? 1.5 : 1,
          strokeOpacity: light ? 1 : TH.mono ? .5 : cur ? .9 : .55 });
      }
      if (!cutL) edges.push(x1);
      if (!cutR) edges.push(x2);
    }
    return edges;
  };
  // 長條：清醒色＋睡眠色；忙碌（行事曆）是醒著那段上的斜線；尚未加入的人畫空心膠囊，中間寫「等對方加入」
  const personBar = (pi, x, y, w, h, tl, nowX = null) => {
    const { p, joined, awake, sleepColor } = person(pi);
    if (!joined) {
      const s = cjkSpace(tr('等{name}加入', { name: fit(p.name, 60, 11, 'semibold') })), tw = textW(s, 11, 'semibold');
      P.rect(x, y, w, h, { r: h / 2, stroke: TH.label, strokeWidth: 1, strokeOpacity: .25 });
      P.rect(x + w / 2 - tw / 2 - 5, y - 1, tw + 10, h + 2, { fill: TH.bg });   // 字壓在外框上：字後面墊底色，框線在字的地方斷開
      P.text(x + w / 2, y + h / 2 + 4, s, { size: 11, fill: TH.secondary, weight: 'semibold', anchor: 'middle' });
      return;
    }
    const lit = minus([[0, 1]], tl.sleep[pi]).filter(([a, b]) => (b - a) * w >= 8);   // 醒著的那幾段（光效只在這裡；太短的一小截不加，免得變成一顆色點）
    barFxBehind(x, y, w, h, awake, lit, nowX);
    P.bar(x, y, w, h, awake, tl.sleep[pi], sleepColor);
    barFxOver(x, y, w, h, awake, lit, nowX);
    const age = busyAge(p, t), full = light ? .75 : .65, op = age != null && age > BUSY_FADE ? .3 : full;   // 行事曆太久沒更新：斜線變淡
    const hatchRuns = (runs, o) => { for (const [a, b] of minus(runs, tl.sleep[pi])) {
      const x1 = x + a * w, x2 = x + b * w;
      if (x2 - x1 >= 1) P.hatch(x1, y, x2 - x1, h, TH.bg, { opacity: o, clip: { x, y, w, h, r: h / 2 } });
    } };
    hatchRuns(minus((tl.work && tl.work[pi]) || [], tl.busy[pi]), full);   // 上班時間（跟行事曆重疊的部分只畫一次）
    hatchRuns(tl.busy[pi], op);
  };
  // 日夜標記：掃描線經過長條的地方放一顆圓（外圈掃描線色）：當地白天是太陽、晚上是月亮；靠邊時往內收
  const skyMark = (cx, cy, pi, x, w) => {
    const { lt, joined } = person(pi);
    if (!joined) return;
    const R0 = 6.75;
    cx = Math.min(Math.max(cx, x + R0), x + w - R0);
    P.circle(cx, cy, R0, { fill: lineColor });
    P.circle(cx, cy, R0 - 1.5, { fill: TH.bg });
    const sun = TH.mono ? '#FFFFFF' : light ? '#FF9500' : '#FFD60A', moon = TH.mono ? '#AEAEB2' : light ? '#5E5CE6' : '#E5E5EA';
    if (isDaytime(lt)) P.circle(cx, cy, 3.2, { fill: sun });
    else { P.circle(cx, cy, 3.4, { fill: moon }); P.circle(cx + 1.6, cy - 1.4, 2.8, { fill: TH.bg }); }   // 用底色咬掉一塊＝彎月
  };
  // 掃描線：底色描邊當光暈，壓在亮色長條上也看得清楚
  const playhead = (x, y1, y2) => {
    P.line(x, y1, x, y2, { stroke: TH.bg, width: 4 });
    P.line(x, y1, x, y2, { stroke: lineColor, width: 1.5 });
  };
  // 刻度：每 every 小時一個；午夜那格改寫星期幾（看得出跨日）；clamp＝靠邊時貼齊邊緣，否則直接省略
  // 碰到現在線：往外移開（不刪）；穿過共同時光外框的直線：在字後面把那一小段框線蓋掉（不刪字）
  const ticks = (tl, pi, x, w, base, every, clamp, nowX = null, edges = []) => {
    if (!state.people[pi].tz) return;
    let lastRight = -Infinity;
    for (const tk of tl.ticks[pi]) {
      if (tk.h % every) continue;
      const midnight = tk.h === 0, s = midnight ? (WD[tk.wd] ? tr(WD[tk.wd]) : tk.wd) : String(tk.h);
      const weight = midnight ? 'semibold' : undefined, tw = textW(s, 11, weight);
      let left = x + tk.x * w - tw / 2;
      if (left < x) { if (!clamp) continue; left = x; }
      if (left + tw > x + w) { if (!clamp) continue; left = x + w - tw; }
      if (nowX != null && nowX > left - 4 && nowX < left + tw + 4) {   // 讓開現在線：往字中心那一側移到線外 5pt
        left = left + tw / 2 <= nowX ? nowX - 5 - tw : nowX + 5;
        if (left < x || left + tw > x + w) continue;                 // 靠邊沒地方移，這格才省略
      }
      if (left < lastRight + 6) continue;
      lastRight = left + tw;
      for (const ex of edges) if (ex > left - 2 && ex < left + tw + 2) P.rect(ex - 2, base - 11, 4, 14, { fill: TH.bg });
      P.text(left, base, s, { size: 11, fill: midnight ? TH.label : TH.tick, weight, tabular: true });
    }
  };
  // 「Blaire：♥ 晚安 ×2」：名字＋冒號是標籤色、♥ 一律粉紅、後面的字是標籤色；anchor＝'end' 從右邊往左排，'start' 從左往右
  const pingTag = (x, base, p, maxW, size, anchor, P2 = P) => {
    // ♥ 的字寬比估計的寬（約 0.9em），前後各留 3pt，不黏在冒號和「晚安」上
    const word = pingLabel(p).replace(/^♥ ?/, ''), heartW = size * .9 + 3 + (word ? 4 : 0), ww = word ? textW(word, size, 'semibold') : 0;
    const name = fit(tr('{name}：', { name: p.name }), Math.max(0, maxW - heartW - ww), size, 'semibold'), nw = textW(name, size, 'semibold');
    let left = anchor === 'end' ? x - (nw + heartW + ww) : x;
    P2.text(left, base, name, { size, fill: TH.label, weight: 'semibold' }); left += nw + 3;
    P2.text(left, base, '♥', { size, fill: TH.heart }); left += heartW - 3;
    if (word) P2.text(left, base, word, { size, fill: TH.label, weight: 'semibold' });
  };
  // 小工具（painter 有 row）：底列不畫進圖裡，先記下每一段（字、圓點、會跳秒的倒數），整排交給 iOS 排——
  // 字和計時文字在同一個橫向 stack，寬度由 iOS 量、間距照這裡算的，不會像疊圖那樣錯開或黏在一起（Eason 2026-12-28 回報「還剩8:39:27」）
  const rowRecorder = () => {
    const items = []; let side = 'left';
    return { items, side: v => { side = v; },
      text: (x, y, s, o) => { if (s) items.push({ k: 'text', side, x, y, s: String(s), o }); },
      circle: (cx, cy, r, o) => items.push({ k: 'dot', side, cx, cy, r, o }) };
  };
  // 底列：左＝共同時光倒數（數字標 live：小工具會換成 iOS 自己每秒跳動的計時文字），右＝對方最新訊息（或備用文字）
  // 右邊：「● 訊息」＋ 11pt 灰色的「3 小時前」；擠的時候只截訊息，時間不截（連兩個字都放不下就整段不放）
  const footer = (order, st, tl, fallback) => {
    const them = person(order[1]), lab = { size: 13, fill: TH.secondary, weight: 'semibold' };
    const now = st.joined && st.until != null && st.inOverlap;
    const F = P.row ? rowRecorder() : P;
    F.circle(M + 4, B - 4, 4, { fill: now ? TH.go : ov });
    let x = M + 12, invite = false;
    const say = (s, fill = TH.secondary) => { F.text(x, B, s, { ...lab, fill }); x += textW(s, 13, 'semibold'); };
    if (!st.joined) { say(cjkSpace(tr('等{name}加入', { name: fit(them.name, 70, 13, 'semibold') }))); invite = true; }
    else if (st.until == null) {
      const hrs = Math.round(tl.awake.reduce((a, [p, q]) => a + (q - p), 0) * 24 * 2) / 2;
      say(st.fallback ? (hrs ? tr('兩人都醒著 {h} 小時，但都排了行程', { h: hrs }) : tr('醒著的時間都有行程')) : tr('近兩天沒有共同時光'));
    } else {
      // 倒數一律每秒跳（Eason 選的；小工具上是 iOS 計時文字）。旁邊寫絕對時間（自己的當地時間）：iOS 很久沒重畫時，
      // 倒數歸零後會變成往上數，看絕對時間才不會誤會。
      //   共同時光中：「現在就能聊 · 到 09:00 · 還剩 1:52:35」（擠的話先拿掉「到 09:00」）
      //   還沒開始：「距離共同時光 4:19:47 · 19:30」（右邊有訊息時，只有還留得下 110pt 給訊息才寫）
      const num = durTimer(st.until), numW = Math.max(textW(num, 13, 'semibold'), textW('0:00:00', 13, 'semibold'));
      const at = hhmm(local(tzOf(state.people[order[0]]), t + st.until));
      const busyRight = !!(opts.note || pingLine(them.p, t) || widgetMsg(them.p, t));
      const need = busyRight ? 110 : 0;
      if (now) {
        const full = tr('現在就能聊 · 到 {time} · 還剩', { time: at }), short = tr('現在就能聊 · 還剩');
        say(x + textW(full, 13, 'semibold') + 4 + numW + need + 14 <= R ? full : short, TH.go); x += 4;
        F.text(x, B, num, { size: 13, fill: TH.go, weight: 'semibold', tabular: true, live: t + st.until });
        x += numW;
      } else {
        say(tr('距離共同時光')); x += 4;
        F.text(x, B, num, { size: 13, fill: TH.label, weight: 'semibold', tabular: true, live: t + st.until });
        x += numW;
        const abs = `· ${at}`, aw = textW(abs, 11) + 6;
        if (R - x - 14 - aw >= need) { F.text(x + 6, B, abs, { size: 11, fill: TH.secondary, tabular: true }); x += aw; }
      }
    }
    const avail = R - x - 14;
    if (F !== P) F.side('right');
    const fitR = F === P ? fit : s => s;                               // 小工具：不先截，交給 iOS 依真的寬度截
    const right = () => {
      // note 可以是「長說法｜短說法」：放不下長的就用短的（共同時光中「現在就能聊 · 還剩」佔掉左邊時，不會被截成「打開網…」）
      if (opts.note) { const alts = opts.note.split('｜'), n = alts.find(v => textW(v, 13) <= avail) || alts[alts.length - 1]; F.text(R, B, fitR(n, avail, 13), { size: 13, fill: TH.secondary, anchor: 'end' }); return; }
      if (invite) return;
      if (pingLine(them.p, t)) { pingTag(R, B, them.p, avail, 13, 'end', F); return; }   // 30 分鐘內的 ♥：比訊息新就先顯示「Blaire：♥ 晚安」
      const msg = widgetMsg(them.p, t);                                // 只顯示 6 小時內的留言（昨天的「在開會」不會看起來像現在）
      if (msg) {
        const age = msgAge(them.p, t), aw = age ? textW(age, 11) + 6 : 0, room = avail - aw - 9;
        if (room < 13 * 2) return;                                     // 連兩個字都放不下：不放
        const s = fitR(msg, room, 13), mr = R - aw;
        F.circle(mr - textW(fit(msg, room, 13), 13) - 9, B - 4.5, 3, { fill: them.awake });   // 圓點顏色＝誰說的；跟字固定隔 6pt
        F.text(mr, B, s, { size: 13, fill: TH.label, anchor: 'end' });
        if (age) F.text(R, B, age, { size: 11, fill: TH.secondary, anchor: 'end' });
      } else {
        // 「今天共 1 小時 30 分」放不下就寫短的；最短的也放不下就整段不放（它最不重要，不要截成「今天共 9…」，Eason 2026-12-28）
        const n = fallback.split('｜').find(v => textW(v, 13) <= avail);
        if (n) F.text(R, B, n, { size: 13, fill: TH.secondary, anchor: 'end' });
      }
    };
    right();
    if (F !== P) P.row(F.items, { base: B, left: M, right: R, avail });
  };
  const todayTotal = tl => tl.overlap.reduce((a, [x, y]) => a + (y - x), 0) * DAY;
  return { person, nameTag, pingTag, statusTag, statusW, clockText, overlapFrame, dashedLine, personBar, skyMark, playhead, ticks, footer, todayTotal, lineColor, light, ov, frame };
}
