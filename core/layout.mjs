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

/** 彎月：半徑 r 的圓，被往右上（dx,dy）偏移、半徑 r2 的圓咬掉一塊；回傳 path 指令（M/L/Z，各 14 段折線）。
 *  issue #1：以前用底色畫一個圓「咬」出彎月，在毛玻璃／清透背景上會留下一塊單色補丁 */
export function crescentPath(cx, cy, r, dx = r * .5, dy = -r * .42, r2 = r * .82) {
  const d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
  // 兩圓交點：沿著連心線 a、垂直方向 ±hh
  const a = (r * r - r2 * r2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, r * r - a * a));
  const px = cx + ux * a, py = cy + uy * a, P1 = [px - uy * hh, py + ux * hh], P2 = [px + uy * hh, py - ux * hh];
  const ang = (ox, oy, [qx, qy]) => Math.atan2(qy - oy, qx - ox), N = 14, out = [];
  // 外圓：從 P1 繞遠的那一側（背對內圓）到 P2
  let a1 = ang(cx, cy, P1), a2 = ang(cx, cy, P2), far = Math.atan2(-uy, -ux);
  const norm = v => ((v % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  let sweep = norm(a2 - a1); if (Math.abs(norm(far - a1)) > sweep) sweep -= 2 * Math.PI;
  for (let i = 0; i <= N; i++) { const q = a1 + sweep * i / N; out.push([i ? 'L' : 'M', cx + r * Math.cos(q), cy + r * Math.sin(q)]); }
  // 內圓：從 P2 沿著靠近外圓中心的那一側回到 P1
  const ix = cx + dx, iy = cy + dy, near = Math.atan2(-uy, -ux);
  let b1 = ang(ix, iy, P2), b2 = ang(ix, iy, P1), sw2 = norm(b2 - b1);
  if (Math.abs(norm(near - b1)) > sw2) sw2 -= 2 * Math.PI;
  for (let i = 1; i <= N; i++) { const q = b1 + sw2 * i / N; out.push(['L', ix + r2 * Math.cos(q), iy + r2 * Math.sin(q)]); }
  out.push(['Z']);
  return out;
}
// 舊的小工具程式（還沒有 P.path）：退回用圓點代替
const crescent = (P, cx, cy, r, fill) => { if (P.path) P.path(crescentPath(cx, cy, r), { fill }); else P.circle(cx, cy, r * .7, { fill }); };

function kit(P, state, t, opts) {
  const { TH, FX } = opts;                                         // 這次繪製的風格與光效由呼叫端傳入（#12：不再用模組層的可變狀態）
  // 掃描線（現在線）是兩人共用的顏色；若跟自己選的底色太接近（例如白線配「日光」白底），改用風格建議色
  const lineColor = contrast(state.lineColor, TH.bg) >= 3 ? state.lineColor : TH.line;
  const light = TH.page === 'light';
  // 顏色依看的人的風格（D3）：自己＝palette[0]、對方＝palette[1]、共同時光＝品牌金（日光是琥珀框）；極簡自己灰、對方白、框白
  // 淺色風格：兩個人的睡眠色都用「清醒色 22% 疊在白底上」算（輕重才一致）
  const CF = colorsFor(state, opts.me ?? 0, TH), ov = CF.overlap, frame = CF.frame, ovFill = CF.ovFill;
  const colorsOf = pi => pi === (opts.me ?? 0) ? CF.mine : CF.them;
  // 長條兩端是半圓：x 在長條上的位置 → 那裡上下各要內縮多少，畫在長條裡的東西才不會超出圓角
  const inset = (u, x, w, h) => { const r = h / 2, dx = Math.min(u - x, x + w - u); return dx >= r ? 0 : r - Math.sqrt(Math.max(0, r * r - (r - dx) * (r - dx))); };
  // 一片從 u 到 u+sw 的切片：取兩邊比較深的內縮，整片都在圓角裡（不會在圓頭露出鋸齒）
  const insetSpan = (u, sw, x, w, h) => Math.max(inset(u, x, w, h), inset(u + sw, x, w, h));
  // 跟著時間變動（Eason：小工具不能播動畫，要動的就跟著時間動）：
  // 亮頭固定在「現在」那條線，往回拖一道彗星尾——小工具每次重畫（約 5–30 分鐘）亮頭就往前走一段；
  // 極光的色偏也跟著時鐘轉（3 小時一圈）。網頁另外再加會動的光帶。
  // issue #1 減法：12pt 的長條上疊太多層會過曝、把忙碌斜線洗糊——彗星尾縮短變淡、只畫在沒有斜線的清醒段；
  // 光暈只剩一層很淡的（DrawContext 沒有模糊，多層會變成階梯硬邊）；亮芯不蓋斜線；極光只在代表色附近 ±22° 轉（不變彩虹）
  const TRAIL = { flow: 22, saber: 24, aurora: 24 };
  const AURORA = { spread: 16, drift: 6 };                // 沿著長條 ±16°、跟著時鐘再偏 ±6°：加起來最多 ±22°
  const auroraPhase = AURORA.drift * Math.sin(2 * Math.PI * t / (3 * H));
  const barFxBehind = (x, y, w, h, color, lit, nowX = null) => {      // 光暈：一圈很淡的（光劍、極光）；亮頭附近再淡淡亮一點
    if (FX !== 'saber' && FX !== 'aurora') return;
    if (P.begin) P.begin('fx-glow');
    const c = FX === 'aurora' ? hueShift(color, auroraPhase) : color;
    for (const [a, b] of lit) {
      const x1 = x + a * w, x2 = x + b * w;
      P.rect(x1 - 1.5, y - 1.5, x2 - x1 + 3, h + 3, { r: h / 2 + 1.5, fill: c, opacity: light ? .14 : .12 });
      if (nowX != null && nowX > x1 + 1 && nowX <= x2 + .01) {
        const hx = Math.max(x1, nowX - TRAIL[FX]);
        P.rect(hx - 1.5, y - 1.5, nowX - hx + 3, h + 3, { r: h / 2 + 1.5, fill: c, opacity: light ? .12 : .1 });
      }
    }
    if (P.end) P.end();
  };
  // clear＝清醒段裡沒有忙碌斜線的部分（亮芯、彗星尾只畫在這裡）
  const barFxOver = (x, y, w, h, color, lit, nowX = null, clear = lit) => {
    if (FX === 'off') return;
    for (const [a, b] of lit) {
      const x1 = x + a * w, x2 = x + b * w;
      if (FX === 'aurora') {                              // 極光：沿著長條每 2pt 一片，色相 −16° → +16°（跟著時間軸的位置），整體再跟著時鐘偏 ±6°
        if (P.begin) P.begin('fx-aurora');
        for (let u = x1; u < x2 - .01; u += 2) {
          const sw = Math.min(2, x2 - u), k2 = insetSpan(u, sw, x, w, h), c = hueShift(color, ((u + sw / 2 - x) / w) * 2 * AURORA.spread - AURORA.spread + auroraPhase);
          P.rect(u, y + k2, sw + (u + sw < x2 - .01 ? .3 : 0), h - 2 * k2, { fill: c, opacity: .9 });
        }
        if (P.end) P.end();
      }
      if (FX === 'flow') P.rect(x1 + 2, y + 1.5, x2 - x1 - 4, h * .3, { r: h * .15, fill: '#FFFFFF', opacity: light ? .16 : .12 });   // 上緣一道反光
      if (P.sheen) P.sheen(x, y, w, h, x1, x2, FX);       // 網頁：一道光沿著長條滑過去（會動）
    }
    for (const [a, b] of clear) {
      const x1 = x + a * w, x2 = x + b * w;
      if ((FX === 'saber' || FX === 'aurora') && x2 - x1 > 8) P.rect(x1 + 2.5, y + h * .38, x2 - x1 - 5, h * .24, { r: h * .12, fill: '#FFFFFF', opacity: FX === 'saber' ? .55 : .35 });   // 亮芯
      // 彗星尾：從現在往回 TRAIL pt，越靠近現在越亮（12 片、平方遞增）；只畫在醒著、沒有斜線的這一段裡
      if (nowX != null && nowX > x1 + 1 && nowX <= x2 + .01) {
        const L = TRAIL[FX], N = 12, from = Math.max(x1, nowX - L), sw = (nowX - from) / N;
        const peak = FX === 'flow' ? (light ? .28 : .24) : FX === 'saber' ? .28 : .24;
        for (let i = 0; i < N; i++) {
          const u = from + i * sw, k2 = insetSpan(u, sw, x, w, h);
          P.rect(u, y + k2, sw + (i < N - 1 ? .3 : 0), h - 2 * k2, { fill: '#FFFFFF', opacity: +(peak * ((i + 1) / N) ** 2).toFixed(3) });
        }
      }
    }
  };
  const person = pi => {
    const p = state.people[pi], lt = local(tzOf(p), t), c = colorsOf(pi);
    const demo = pi === opts.demoPi;                                  // 示範另一半：長條照畫（35%），狀態寫「尚未加入」、沒有時鐘
    return { p, lt, demo, joined: !!p.tz, sleeping: !!p.tz && sleepingAt(p, t), st: demo ? { k: 'none', text: tr('尚未加入'), color: TH.secondary } : personStatus(p, t), name: p.name, awake: c.awake, sleepColor: c.sleepColor };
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
  // 擠不下時的短說法：「忙到 HH:MM」→「忙碌中」；「通常在睡」→「睡覺時間」（日文、韓文的「通常在睡」比較長）
  const SHORT = { busy: N_('忙碌中'), sleep: N_('睡覺時間') };
  const shortOf = st => SHORT[st.k] ? tr(SHORT[st.k]) : st.text;
  const statusW = (st, short) => Math.min(textW(st.text, 11, 'semibold'), short ? textW(shortOf(st), 11, 'semibold') : Infinity) + (ICON[st.k] || 0);
  const statusTag = (x, base, st, maxW = Infinity) => {
    let s = st.text;
    if (st.k === 'busy' || st.k === 'work') {                         // 行事曆、上班時間：前面都是斜線小圖示
      if (st.k === 'busy' && maxW < 14 + textW(tr('忙到 {time}', { time: '00:00' }), 11, 'semibold')) s = shortOf(st);
      P.rect(x, base - 8, 10, 8, { r: 2, fill: st.color });
      P.hatch(x, base - 8, 10, 8, TH.bg, { opacity: .7, clip: { x, y: base - 8, w: 10, h: 8, r: 2 } });
    } else if (st.k === 'focus') crescent(P, x + 4, base - 4, 4.2, st.color);   // 勿擾：真正的彎月形狀（不用底色咬）
    x += ICON[st.k] || 0; maxW -= ICON[st.k] || 0;
    if (st.k === 'sleep' && textW(s, 11, 'semibold') > maxW) s = shortOf(st);
    // 淺色底上「忙到 16:50」的字用次要灰（橘色只留在斜線小圖示）：紅褐色的字看起來像出錯
    const fill = light && (st.k === 'busy' || st.k === 'work') ? TH.secondary : st.color;
    const f = fit(s, maxW, 11, 'semibold');
    P.text(x, base, f, { size: 11, fill, weight: 'semibold' });
    return x + textW(f, 11, 'semibold');
  };
  // 時鐘（iOS 計時文字）：對方的是主角；自己的用次要色。尚未加入的人沒有時鐘
  const clockText = (x, base, pi, size, extra = {}) => {
    const { lt, joined, sleeping, demo } = person(pi), mine = pi === opts.me;
    if (demo) return;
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
      const dm = opts.demoPi != null ? .5 : 1;                       // 示範另一半：框照算、淡一半
      if (awake) dashedRect(x1, y1, x2 - x1, y2 - y1, frame, (light ? 1 : .8) * dm, Math.min(r, (x2 - x1) / 2));
      else {
        const cur = nowX != null && nowX >= x1 && nowX <= x2;
        P.rect(x1, y1, x2 - x1, y2 - y1, { r: Math.min(r, (x2 - x1) / 2), fill: ovFill,
          opacity: (cur ? (light ? .2 : .16) : (light ? .12 : .08)) * dm, stroke: frame, strokeWidth: cur ? 1.5 : 1,
          strokeOpacity: (light ? 1 : TH.mono ? .5 : cur ? .9 : .55) * dm });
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
      const ring = { stroke: TH.label, strokeWidth: 1, strokeOpacity: .25 }, r = h / 2, gl = x + w / 2 - tw / 2 - 5, gr = x + w / 2 + tw / 2 + 5;
      if (P.path && gl > x + r && gr < x + w - r) {                   // 字壓在外框上：上下兩條框線在字的地方斷開（不墊底色）
        P.path([['M', gl, y], ['L', x + r, y], ['Q', x, y, x, y + r], ['Q', x, y + h, x + r, y + h], ['L', gl, y + h]], ring);
        P.path([['M', gr, y], ['L', x + w - r, y], ['Q', x + w, y, x + w, y + r], ['Q', x + w, y + h, x + w - r, y + h], ['L', gr, y + h]], ring);
      } else P.rect(x, y, w, h, { r, ...ring });
      P.text(x + w / 2, y + h / 2 + 4, s, { size: 11, fill: TH.secondary, weight: 'semibold', anchor: 'middle' });
      return;
    }
    const demoOp = pi === opts.demoPi ? .35 : 1;                     // 示範另一半：35% 透明、沒有光效
    const lit = demoOp < 1 ? [] : minus([[0, 1]], tl.sleep[pi]).filter(([a, b]) => (b - a) * w >= 8);   // 醒著的那幾段（光效只在這裡；太短的一小截不加，免得變成一顆色點）
    const hatched = [...(tl.busy[pi] || []), ...((tl.work && tl.work[pi]) || [])].sort((p, q) => p[0] - q[0]);
    const clear = minus(lit, hatched).filter(([a, b]) => (b - a) * w >= 2);
    barFxBehind(x, y, w, h, awake, lit, nowX);
    P.bar(x, y, w, h, awake, tl.sleep[pi], sleepColor, demoOp < 1 ? { opacity: demoOp } : undefined);
    barFxOver(x, y, w, h, awake, lit, nowX, clear);
    const age = busyAge(p, t), full = (light ? .75 : .65) * demoOp, op = (age != null && age > BUSY_FADE ? .3 : light ? .75 : .65) * demoOp;   // 行事曆太久沒更新：斜線變淡
    const hatchRuns = (runs, o) => { for (const [a, b] of minus(runs, tl.sleep[pi])) {
      const x1 = x + a * w, x2 = x + b * w;
      if (x2 - x1 >= 1) P.hatch(x1, y, x2 - x1, h, TH.bg, { opacity: o, clip: { x, y, w, h, r: h / 2 } });
    } };
    hatchRuns(minus((tl.work && tl.work[pi]) || [], tl.busy[pi]), full);   // 上班時間（跟行事曆重疊的部分只畫一次）
    hatchRuns(tl.busy[pi], op);
  };
  // 日夜標記：掃描線經過長條的地方放一顆實心圓（掃描線色，直徑 11pt，比 12pt 長條小一點），裡面當地白天是太陽、晚上是彎月。
  // issue #1：不再用底色挖洞（毛玻璃上會變補丁）；也不再靠邊往內收——圓心永遠在掃描線上，貼邊時不會歪
  const skyMark = (cx, cy, pi, R0 = 5.5) => {                         // R0：中型 5.5、小型 4.5（太陽、彎月等比縮）
    const { lt, joined, demo } = person(pi);
    if (!joined || demo) return;
    const sc = R0 / 5.5, disk = lineColor, pale = lum(disk) > .4;          // 白圓（深色風格）配橘太陽／靛藍月；深圓（日光）配黃太陽／淺灰月
    P.circle(cx, cy, R0 + 1, { fill: pale ? '#000000' : '#FFFFFF', opacity: .3 });   // 一圈淡淡的邊：壓在同色長條上（極簡的白長條）也分得出來
    P.circle(cx, cy, R0, { fill: disk });
    const sun = TH.mono ? '#636366' : pale ? '#FF9500' : '#FFD60A', moon = TH.mono ? '#636366' : pale ? '#5E5CE6' : '#E5E5EA';
    if (isDaytime(lt)) P.circle(cx, cy, 2.6 * sc, { fill: sun });
    else crescent(P, cx, cy, 3.1 * sc, moon);
  };
  // 掃描線：1.5pt 實線（不再用 4pt 底色描邊硬砍長條和框線）；壓在長條上的那一段由日夜標記蓋住
  const playhead = (x, y1, y2) => {
    P.line(x, y1, x, y2, { stroke: lineColor, width: 1.5 });
  };
  // 刻度：每 every 小時一個；午夜那格改寫星期幾（看得出跨日，semibold 但跟一般刻度同色，不跟時鐘搶白）；clamp＝靠邊時貼齊邊緣，否則直接省略
  // 碰到現在線或共同時光框的直線：整個字往旁邊移開（不用底色蓋）；移了還是撞到就省略這格——
  // dropNear＝現在線在正中間的版型（以現在為中心）：一般刻度撞到中線就直接省略，不往旁邊擠（兩邊間距才對稱），只有星期幾會移
  const ticks = (tl, pi, x, w, base, every, clamp, nowX = null, edges = [], dropNear = false) => {
    if (!state.people[pi].tz || pi === opts.demoPi) return;
    let lastRight = -Infinity;
    const obs = [...(nowX != null ? [nowX] : []), ...edges];
    const hits = (l, tw) => obs.some(o => o > l - 4 && o < l + tw + 4);
    for (const tk of tl.ticks[pi]) {
      if (tk.h % every) continue;
      const midnight = tk.h === 0, s = midnight ? (WD[tk.wd] ? tr(WD[tk.wd]) : tk.wd) : String(tk.h);
      const weight = midnight ? 'semibold' : undefined, tw = textW(s, 11, weight);
      let left = x + tk.x * w - tw / 2;
      if (left < x) { if (!clamp) continue; left = x; }
      if (left + tw > x + w) { if (!clamp) continue; left = x + w - tw; }
      if (hits(left, tw)) {
        if (dropNear && !midnight) continue;
        const c = left + tw / 2, cands = obs.flatMap(o => [o - 5 - tw, o + 5]).filter(l => l >= x && l + tw <= x + w && !hits(l, tw))
          .sort((p, q) => Math.abs(p + tw / 2 - c) - Math.abs(q + tw / 2 - c));
        if (!cands.length) continue;                                  // 靠邊、兩邊都沒地方移，這格才省略
        left = cands[0];
      }
      if (left < lastRight + 6) continue;
      lastRight = left + tw;
      P.text(left, base, s, { size: 11, fill: TH.tick, weight, tabular: true });
    }
  };
  // 「Blaire：♥ 晚安 ×2」：名字＋冒號是標籤色、♥ 一律粉紅、後面的字是標籤色；anchor＝'end' 從右邊往左排，'start' 從左往右
  // tag.name＝false：不寫「Blaire：」（小型的 ♥ 行，名字已經在上一行）；tag.wordFill：「晚安」的顏色
  const pingTag = (x, base, p, maxW, size, anchor, P2 = P, tag = {}) => {
    // ♥ 的字寬比估計的寬（約 0.9em），前後各留 3pt，不黏在冒號和「晚安」上
    const word = tag.word != null ? tag.word : pingLabel(p).replace(/^♥ ?/, ''), heartW = size * .9 + 3 + (word ? 4 : 0), ww = word ? textW(word, size, 'semibold') : 0;
    const name = tag.name === false ? '' : fit(tr('{name}：', { name: p.name }), Math.max(0, maxW - heartW - ww), size, 'semibold'), nw = textW(name, size, 'semibold');
    const gap = /：$/.test(name) ? 0 : 3;                           // 全形「：」右半格本來就是空的：♥ 不再多推 3pt（issue #1：冒號跟 ♥ 隔太開）
    let left = anchor === 'end' ? x - (nw + gap + heartW - 3 + ww) : x;
    if (name) { P2.text(left, base, name, { size, fill: TH.label, weight: 'semibold' }); left += nw + gap; }
    P2.text(left, base, '♥', { size, fill: TH.heart }); left += heartW - 3;
    if (word) P2.text(left, base, word, { size, fill: tag.wordFill || TH.label, weight: 'semibold' });
  };
  // 小工具（painter 有 row）：底列不畫進圖裡，先記下每一段（字、圓點、會跳秒的倒數），整排交給 iOS 排——
  // 字和計時文字在同一個橫向 stack，寬度由 iOS 量、間距照這裡算的，不會像疊圖那樣錯開或黏在一起（Eason 2026-12-28 回報「還剩8:39:27」）
  const rowRecorder = () => {
    const items = []; let side = 'left';
    return { items, side: v => { side = v; },
      text: (x, y, s, o) => { if (s) items.push({ k: 'text', side, x, y, s: String(s), o }); },
      circle: (cx, cy, r, o) => items.push({ k: 'dot', side, cx, cy, r, o }),
      moon: (cx, cy, r, o) => items.push({ k: 'moon', side, cx, cy, r, o }) };
  };
  // 底列：左＝共同時光倒數（數字標 live：小工具會換成 iOS 自己每秒跳動的計時文字），右＝對方最新訊息（或備用文字）
  // 右邊：「● 訊息」＋ 11pt 灰色的「3 小時前」；擠的時候只截訊息，時間不截（連兩個字都放不下就整段不放）
  const footer = (order, st, tl, fallback) => {
    const them = person(order[1]), lab = { size: 13, fill: TH.secondary, weight: 'semibold' };
    const now = st.joined && st.until != null && st.inOverlap;
    const hush = now && them.st.k === 'focus';                        // 共同時光中、但對方開了勿擾：不寫亮綠「現在就能聊」（issue #1）
    const F = P.row ? rowRecorder() : P;
    // 對方勿擾：圓點換成彎月（設計委員會 D8：勿擾交給圖示，字只寫「共同時光 · 勿擾 · 還剩」）
    if (hush) { if (F.moon) F.moon(M + 4, B - 4, 4.2, { fill: TH.focus }); else crescent(F, M + 4, B - 4, 4.2, TH.focus); }
    else F.circle(M + 4, B - 4, 4, { fill: now ? TH.go : ov });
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
      if (hush) {
        //   「☾ 共同時光 · 勿擾 · 還剩 1:52:35」（擠的話「☾ 共同時光 · 還剩」：倒數的是共同時光結束，不能只寫勿擾）；字用次要灰、數字用標籤色
        const [full, short] = tr('共同時光 · 勿擾 · 還剩｜共同時光 · 還剩').split('｜');
        say(x + textW(full, 13, 'semibold') + 4 + numW + need + 14 <= R ? full : short); x += 4;
        F.text(x, B, num, { size: 13, fill: TH.label, weight: 'semibold', tabular: true, live: t + st.until });
        x += numW;
      } else if (now) {
        const full = tr('現在就能聊 · 到 {time} · 還剩', { time: at }), short = tr('現在就能聊 · 還剩');
        say(x + textW(full, 13, 'semibold') + 4 + numW + need + 14 <= R ? full : short, TH.go); x += 4;
        F.text(x, B, num, { size: 13, fill: TH.go, weight: 'semibold', tabular: true, live: t + st.until });
        x += numW;
      } else {
        const [lng, sht] = tr('距離共同時光｜距離共同時光').split('｜');   // 日文：「いっしょの時間まで」放不下才用「いっしょまで」
        say(x + textW(lng, 13, 'semibold') + 4 + numW + need + 14 <= R ? lng : sht); x += 4;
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
      if (invite) return;                                              // 對方未加入：右邊留空（邀請改由首頁底部的膠囊，D4；小工具本來就沒辦法分享）
      if (!opts.large && pingLine(them.p, t)) { pingTag(R, B, them.p, avail, 13, 'end', F); return; }   // 30 分鐘內的 ♥：比訊息新就先顯示「Blaire：♥ 晚安」（大型改放最底一行）
      const msg = opts.large ? '' : widgetMsg(them.p, t);                                // 只顯示 6 小時內的留言（昨天的「在開會」不會看起來像現在）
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
  // 「示範」標籤：那一列刻度的位置、靠右（D6）
  const demoTag = (pi, base) => { if (pi === opts.demoPi) P.text(R, base, tr('示範'), { size: 11, fill: TH.secondary, weight: 'semibold', anchor: 'end' }); };
  return { rowRecorder, demoTag, person, nameTag, pingTag, statusTag, statusW, clockText, overlapFrame, dashedLine, personBar, skyMark, playhead, ticks, footer, todayTotal, lineColor, light, ov, frame };
}
