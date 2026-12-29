/** 用任一 painter 畫出 338×158 的 widget；order＝[自己, 對方]；opts.note＝取代右下文字（例如「離線」） */
// 中型、小型共用的開頭：風格（毛玻璃時底色換成玻璃的平均色）、光效、過時的行事曆
function prep(state, order, t, opts) {
  const me = state.people[order[0]];
  let TH = opts.theme ? (THEMES[opts.theme] || THEME) : themeOf(me);
  if (opts.glass) TH = { ...TH, bg: opts.glass.bg, ...GLASS_TEXT[TH.page === 'light' ? 'light' : 'dark'] };
  const FX = BAR_FX[opts.barFx] ? opts.barFx : barFxOf(me);        // 看的人選的光效（兩條長條一起）
  return { state: liveState(state, t), TH, FX };                    // 超過一天沒更新的行事曆不算
}
export const SMALL = { w: 158, h: 158, m: 16 };
/** 小型小工具（158×158，設計委員會 D2，#19）：大字倒數、現在 ±6 小時的兩條短長條（對方在上）、對方的時鐘與狀態、最新的 ♥ */
export function renderSmall(P, state, order, t, opts = {}) {
  const pr = prep(state, order, t, opts), { TH, FX } = pr; state = pr.state;
  if (!opts.glass) P.rect(0, 0, SMALL.w, SMALL.h, { fill: TH.bg });
  const k = kit(P, state, t, { ...opts, me: order[0], TH, FX }), st = status(state, t), them = k.person(order[1]);
  const now = st.joined && st.until != null && st.inOverlap, hush = now && them.st.k === 'focus';
  // 標題（圓點＋12pt 次要灰）
  if (hush) crescent(P, 19.5, 24, 4.2, TH.focus); else P.circle(19.5, 24, 3.5, { fill: now ? TH.go : k.ov });
  const title = !st.joined ? cjkSpace(tr('等{name}加入', { name: them.name })) : st.until == null ? (st.fallback ? tr('醒著時都有行程') : tr('近兩天沒有')) : now ? tr('共同時光中') : tr('共同時光');
  P.text(27, 28, fit(title, SMALL.w - 16 - 27, 12, 'semibold'), { size: 12, fill: TH.secondary, weight: 'semibold' });
  // 倒數（iOS 計時文字）
  if (!st.joined) P.text(16, 58, tr('等對方'), { size: 22, fill: TH.label, weight: 'bold' });
  else if (st.until == null) P.text(16, 58, '—', { size: 28, fill: TH.label, weight: 'bold' });
  else P.text(16, 58, durTimer(st.until), { size: 28, fill: TH.label, weight: 'bold', tabular: true, live: t + st.until });
  // 兩條短長條：現在 ±6 小時（取樣對齊 5 分鐘，跟「以現在為中心」同一套），對方在上
  const HALF = 6 * H, t0 = t - HALF, ta = Math.floor(t0 / STEP) * STEP, span = 2 * HALF + STEP, off = t0 - ta;
  const tl = timeline(state, ta, span), fx = f => (f * span - off) / (2 * HALF);
  const sh = runs => runs.map(([a, b]) => [Math.max(0, fx(a)), Math.min(1, fx(b))]).filter(([a, b]) => b > a);
  const tlS = { sleep: tl.sleep.map(sh), busy: tl.busy.map(sh), work: tl.work.map(sh), overlap: sh(tl.overlap), awake: sh(tl.awake), ticks: [[], []] };
  const X = 32, W = 110, BH = 10, cx = X + W / 2, dim = st.until == null && !!st.fallback;
  [[order[1], 72], [order[0], 90]].forEach(([pi, y]) => {
    if (st.joined) k.overlapFrame(dim ? tlS.awake : tlS.overlap, X, W, y - 3, y + BH + 3, dim, st.inOverlap ? cx : null, 3, BH);
    const p = k.person(pi);
    P.text(16, y + 9, graphemes(p.name || '')[0] || '', { size: 11, fill: TH.secondary, weight: 'semibold' });   // 名字的第一個字：單色、色盲時也認得出是誰
    k.personBar(pi, X, y, W, BH, tlS, cx);
  });
  for (const x of [X + W / 4, X + W * 3 / 4]) P.rect(x - .5, 84, 1, 4, { fill: TH.tick, opacity: .5 });   // ±3 小時的尺度刻痕
  k.playhead(cx, st.joined ? 68 : 86, 106);
  [[order[1], 77], [order[0], 95]].forEach(([pi, y]) => k.skyMark(cx, y, pi, 4.5));
  // 第一行（基準線 124）：對方名字＋時鐘（計時文字）；小工具整排交給 iOS 排（跟中型底列同一套）
  // 第二行（基準線 140）：狀態（勿擾前面有彎月）靠左、30 分鐘內的 ♥ 靠右；沒有 ♥ 就寫離線、時區不同這類提示
  //   （名字、時鐘、狀態擠一行會超過 126pt，真機會被截成「Bl… · 通…」）
  if (them.joined) {
    const F = P.row ? k.rowRecorder() : P, sz = 12;
    const nm = fit(them.name, 52, sz, 'semibold'); F.text(16, 124, nm, { size: sz, fill: TH.label, weight: 'semibold' });
    const lt = local(tzOf(them.p), t);
    F.text(16 + textW(nm, sz, 'semibold') + 5, 124, clock(lt), { size: sz, fill: TH.label, tabular: true, live: clockStart(lt, t) });
    if (F !== P) P.row(F.items, { base: 124, left: 16, right: SMALL.w - 16, avail: 0, size: sz });
  }
  const ps = them.joined ? them.st : null, ping = pingLine(them.p, t);
  // ♥ 先算寬度，狀態放剩下的；狀態放不完整時，♥ 只寫次數（「♥ ×2」，日文「おやすみ」比較長）
  const fullWord = ping ? pingLabel(them.p).replace(/^♥ ?/, '') : '', pw = w => ping ? 12 * .9 + 3 + (w ? 4 + textW(w, 12, 'semibold') : 0) : 0;
  const stText = ps ? (ps.k === 'busy' ? tr('忙碌中') : ps.text) : '', icon = ps && ps.k === 'focus' ? 12 : 0;
  let word = fullWord;
  if (ping && SMALL.w - 32 - pw(word) - 6 - icon < textW(stText, 12, "semibold")) word = (fullWord.match(/×\d+/) || [''])[0];
  let sx = 16;
  if (ps) {
    if (icon) { crescent(P, sx + 4.2, 136, 4.2, TH.focus); sx += icon; }
    const label = fit(stText, SMALL.w - 32 - (ping ? pw(word) + 6 : 0) - icon, 12, 'semibold');
    P.text(sx, 140, label, { size: 12, fill: ps.color, weight: 'semibold' }); sx += textW(label, 12, 'semibold') + 6;
  }
  if (ping) k.pingTag(SMALL.w - 16, 140, them.p, SMALL.w - 16 - sx, 12, 'end', P, { name: false, wordFill: TH.secondary, word });
  else if (opts.note && !ps) P.text(16, 140, fit(opts.note.split('｜').pop(), SMALL.w - 32, 12), { size: 12, fill: TH.secondary });
  else if (opts.note) P.text(SMALL.w - 16, 140, fit(opts.note.split('｜').pop(), SMALL.w - 16 - sx, 12), { size: 12, fill: TH.secondary, anchor: 'end' });
  return P;
}
export const LARGE = { w: 338, h: 354 };
/** 大型小工具（338×354，設計委員會 D7，#17）：上半跟中型一模一樣（1:1）；下半「接下來的共同時光」3 列（跟網頁共同時光卡同一個 upcomingRows）；最底一行 ♥ 或留言 */
export function renderLarge(P, state, variant, order, t, opts = {}) {
  const me = state.people[order[0]];
  const pr = prep(state, order, t, opts), { TH, FX } = pr; state = pr.state;
  P.rect(0, 0, LARGE.w, LARGE.h, { fill: TH.bg });                  // 大型不支援玻璃
  (VARIANTS[variant || me.variant] ?? VARIANTS.A).render(P, state, order, t, { ...opts, me: order[0], large: true, TH, FX });
  const k = kit(P, state, t, { ...opts, me: order[0], TH, FX }), them = k.person(order[1]), joined = !!state.people[order[1]].tz;
  const cf = colorsFor(state, order[0], TH), hush = them.st.k === 'focus';
  // 對方未加入：用示範另一半算（半透明、標題接「示範」、不放計時）
  const src = joined ? state : { ...state, people: state.people.map((p, i) => i === order[1] ? demoPartner(state, i, t) : p) };
  const up = upcomingRows(src, order, t, 3), op = joined ? undefined : .5;
  P.text(16, 174, joined ? tr('接下來的共同時光') : `${tr('接下來的共同時光')} · ${tr('示範')}`, { size: 13, fill: TH.secondary, weight: 'semibold' });
  if (!up.rows.length) {
    P.text(16, 246, tr('近兩天沒有共同時光'), { size: 15, fill: TH.label, weight: 'semibold' });
    P.text(16, 266, fit(tr('兩人都醒著、都沒排事的時段會出現在這裡'), LARGE.w - 32, 13), { size: 13, fill: TH.secondary });
  }
  up.rows.forEach((r, i) => {
    const top = 180 + 48 * i;
    if (up.kind === 'awake') P.rect(16, top + 11, 8, 8, { r: 4, stroke: cf.frame, strokeWidth: 1, ...(op ? { strokeOpacity: op } : {}) });
    else P.circle(20, top + 15, 4, { fill: cf.frame, ...(op ? { opacity: op } : {}) });
    // 右側：進行中（綠；對方勿擾時用勿擾色＋彎月）、第 0 列還沒開始＝計時文字、其他＝「約 17 小時後」
    let rw;
    if (r.now) {
      const s2 = tr('進行中'), fill = hush ? TH.focus : TH.go; rw = textW(s2, 13, 'semibold');
      P.text(R, top + 20, s2, { size: 13, fill, weight: 'semibold', anchor: 'end', ...(op ? { opacity: op } : {}) });
      if (hush) { crescent(P, R - rw - 8, top + 16, 4.2, TH.focus); rw += 12; }
    } else if (r.rightLive != null && joined) {
      // 「{d}後」從 {d} 切開：中文「1:23:45 後」、英文「in 1:23:45」字序不同；前後字跟計時文字固定隔 4pt（倒數只會越來越短，寬度用現在的）
      const [pre0, post0] = tr('{d}後', { d: '\u0000' }).split('\u0000'), pre = pre0.trim(), post = post0.trim(), num = durTimer(r.start - t), o = { size: 13, fill: TH.label, weight: 'semibold' };
      const nw = textW(num, 13, 'semibold') + 13 * .6, pw = pre ? textW(pre, 13, 'semibold') + 4 : 0, qw = post ? textW(post, 13, 'semibold') + 4 : 0;
      rw = pw + nw + qw; let x = R - rw;
      const F = P.row ? k.rowRecorder() : P;
      if (pre) { F.text(x, top + 20, pre, o); x += pw; }
      F.text(x, top + 20, num, { ...o, tabular: true, live: r.start, alignEnd: !!post && !pre }); x += nw;   // 中文「1:23:45 後」：數字靠右，空位留在前面
      if (post) F.text(x + 4, top + 20, post, o);
      if (F !== P) P.row(F.items, { base: top + 20, left: 16, right: R, avail: 0, size: 13 });
    } else {
      rw = textW(r.right, 13, 'semibold');
      P.text(R, top + 20, r.right, { size: 13, fill: TH.secondary, weight: 'semibold', anchor: 'end', ...(op ? { opacity: op } : {}) });
    }
    const room = R - 30 - rw - 8;
    P.text(30, top + 20, fit(r.line1, room, 15, 'semibold'), { size: 15, fill: TH.label, weight: 'semibold', ...(op ? { opacity: op } : {}) });
    P.text(30, top + 38, fit(r.line2, R - 30, 12), { size: 12, fill: TH.secondary, ...(op ? { opacity: op } : {}) });
  });
  // 最底一行（基準線 338）：30 分鐘內的 ♥；不然 6 小時內的留言（圓點＋訊息＋「3 小時前」）
  if (joined && pingLine(them.p, t)) k.pingTag(16, 338, them.p, LARGE.w - 32, 13, 'start');
  else if (joined && widgetMsg(them.p, t)) {
    const msg = widgetMsg(them.p, t), age = msgAge(them.p, t), aw = age ? textW(age, 11) + 8 : 0;
    P.circle(19, 333.5, 3, { fill: them.awake });
    P.text(28, 338, fit(msg, LARGE.w - 32 - 12 - aw, 13), { size: 13, fill: TH.label });
    if (age) P.text(R, 338, age, { size: 11, fill: TH.secondary, anchor: 'end' });
  }
  return P;
}
// ── 鎖定畫面（設計委員會 D7，#18）：iOS 用單色（vibrant）畫，顏色會被拿掉，只用白色的三階亮度分層 ──
export const LOCK = { color: '#FFFFFF', full: 1, mid: .55, low: .22 };
/** 圓弧（從 12 點鐘方向順時針 a0 → a1 度）：每 30° 一段二次曲線（M／Q 指令；DrawContext 和 SVG 共用） */
export function arcPath(cx, cy, r, a0, a1) {
  if (!(a1 - a0 > 0)) return [];
  const pt = (deg, rr = r) => { const q = (deg - 90) * Math.PI / 180; return [cx + rr * Math.cos(q), cy + rr * Math.sin(q)]; };
  const n = Math.max(1, Math.ceil((a1 - a0) / 30)), step = (a1 - a0) / n, out = [['M', ...pt(a0)]];
  for (let i = 0; i < n; i++) {
    const a = a0 + i * step, b = a + step, c = pt((a + b) / 2, r / Math.cos(step / 2 * Math.PI / 180));
    out.push(['Q', ...c, ...pt(b)]);
  }
  return out;
}
/** 圓形鎖定畫面的進度環：還沒開始＝從上一段結束到下一段開始走了多少；共同時光中＝還剩多少（環變粗） */
export function lockRing(state, t) {
  state = liveState(state, t);
  const none = { progress: 0, thick: 6, live: null, text: '—' };
  if (!joined(state)) return none;
  const w = overlapWindows(state, t, 48 * H, 1), win = w.list[0];
  if (!win || w.kind !== 'free') return none;
  const clamp = v => Math.min(1, Math.max(0, v));
  if (win.now) return { progress: clamp((win.end - t) / (win.end - win.start)), thick: 8, live: win.end, text: '' };
  const tq = Math.floor(t / STEP) * STEP, prev = overlapSpans(state, tq - 36 * H, tq + STEP, 'free').filter(([, b]) => b <= t).pop();
  const prevEnd = prev ? prev[1] : win.start - DAY;
  return { progress: clamp((t - prevEnd) / (win.start - prevEnd)), thick: 6, live: win.start, text: '' };
}
/** 長方形鎖定畫面第三行：160×20 的迷你雙長條（現在 ±6h，對方在上）；共同時光 100%、醒著 55%、睡著 22%、忙碌是 55% 的短塊 */
export function lockBars(P, state, order, t, y0 = 0) {
  state = liveState(state, t);
  const HALF = 6 * H, t0 = t - HALF, ta = Math.floor(t0 / STEP) * STEP, span = 2 * HALF + STEP, off = t0 - ta;
  const tl = timeline(state, ta, span), fx = f => (f * span - off) / (2 * HALF);
  const sh = runs => runs.map(([a, b]) => [Math.max(0, fx(a)), Math.min(1, fx(b))]).filter(([a, b]) => b > a);
  const W = 160, cx = 80, gap = [78.25, 81.75], inRuns = (runs, u) => runs.some(([a, b]) => u >= a && u < b);
  const rows = [[order[1], y0 + 3], [order[0], y0 + 12]].filter(([pi]) => state.people[pi].tz);
  const ov = joined(state) ? sh(tl.overlap) : [];
  for (const [pi, y] of rows) {
    const sl = sh(tl.sleep[pi]), bz = sh([...(tl.busy[pi] || []), ...((tl.work && tl.work[pi]) || [])]);
    const cuts = [...new Set([0, 1, gap[0] / W, gap[1] / W, ...[sl, bz, ov].flat(2)].filter(v => v >= 0 && v <= 1))].sort((a, b) => a - b);
    for (let i = 0; i < cuts.length - 1; i++) {
      const a = cuts[i], b = cuts[i + 1], m = (a + b) / 2;
      if (b - a < 1e-6 || (m * W > gap[0] && m * W < gap[1])) continue;   // 現在線兩側留 1pt 縫，才不會跟 100% 的共同時光段黏在一起
      const x1 = a * W, x2 = b * W, first = a <= 1e-6, last = b >= 1 - 1e-6;
      const op = inRuns(sl, m) ? LOCK.low : inRuns(ov, m) ? LOCK.full : LOCK.mid;
      const r = first && last ? 2.5 : [first ? 2.5 : 0, last ? 2.5 : 0, last ? 2.5 : 0, first ? 2.5 : 0];
      if (!inRuns(sl, m) && inRuns(bz, m)) { for (let u = x1; u < x2 - .01; u += 3) P.rect(u, y, Math.min(2, x2 - u), 5, { fill: LOCK.color, opacity: LOCK.mid }); continue; }
      P.rect(x1, y, x2 - x1, 5, { r, fill: LOCK.color, opacity: op });
    }
  }
  P.rect(cx - .75, y0, 1.5, 20, { fill: LOCK.color, opacity: LOCK.full });
  return P;
}
/** 一行的鎖定畫面：依序只寫一種——等對方加入／共同時光中／對方不方便的狀態／倒數 */
export function lockInline(state, me, t) {
  state = liveState(state, t);
  const them = state.people[1 - me], st = status(state, t);
  if (!them.tz) return cjkSpace(tr('等{name}加入', { name: them.name }));
  const at = hhmm(local(tzOf(them), t));
  if (st.until != null && st.inOverlap) return `${tr('共同時光中')} · ${them.name} ${at}`;
  const ps = personStatus(them, t);
  if (['sleep', 'focus', 'busy', 'work', 'quick'].includes(ps.k)) return cjkSpace(`${them.name} ${at} · ${ps.text}`);
  if (st.until == null) return st.fallback ? tr('醒著的時間都有行程') : tr('近兩天沒有共同時光');
  return tr('共同時光 · {d}後', { d: durZh(st.until) });
}
// 各尺寸的大小（pt）；設定頁預覽（#24）與 Android 伺服器產圖（#25）用 previewFamily 一次畫出任一尺寸
export const FAMILY_SIZE = {
  small: [158, 158], medium: [338, 158], large: [338, 354],
  accessoryCircular: [72, 72], accessoryRectangular: [160, 72],
};
/** 網頁、伺服器用：任一尺寸的 SVG。鎖定畫面是單色：圓形＝進度環、長方形＝三行字＋迷你雙長條（跟 widget/main.js 疊的計時文字同一套） */
export function previewFamily(state, order, t, family, opts = {}) {
  const v = opts.variant;
  if (family === 'small') return renderSmallSvg(state, order, t, opts);
  if (family === 'large') return renderLargeSvg(state, v, order, t, opts);
  if (family === 'medium') return renderWidget(state, v, order, t, opts);
  const [w, h] = FAMILY_SIZE[family], P = svgPainter(), live = liveState(state, t), st = status(live, t), them = live.people[order[1]];
  const sec = s => durTimer(Math.max(0, s));
  if (family === 'accessoryCircular') {
    const ring = lockRing(state, t);
    P.path(arcPath(36, 36, 31, 0, 360), { stroke: LOCK.color, strokeWidth: ring.thick, strokeOpacity: LOCK.low, fill: 'none' });
    if (ring.progress > 0) P.path(arcPath(36, 36, 31, 0, 360 * ring.progress), { stroke: LOCK.color, strokeWidth: ring.thick, fill: 'none', lineCap: 'round' });
    P.text(36, 41, ring.live != null ? sec(ring.live - t) : ring.text || '—', { size: 13, weight: 'bold', anchor: 'middle', fill: LOCK.color, tabular: true });
    return P.svg(describe(state, order, t), w, h);
  }
  const line1 = !them.tz ? cjkSpace(tr('等{name}加入', { name: them.name })) : st.until == null ? lockInline(state, order[0], t)
    : st.inOverlap ? `${tr('共同時光中')} ${sec(st.until)}` : `${tr('距離共同時光')} ${sec(st.until)}`;
  P.text(0, 15, fit(line1, w, 13, 'bold'), { size: 13, weight: 'bold', fill: LOCK.color });
  if (them.tz) {
    const ps = personStatus(them, t);
    P.text(0, 33, fit(`${them.name} ${hhmm(local(tzOf(them), t))} · ${ps.text}`, w, 12), { size: 12, fill: LOCK.color, opacity: LOCK.mid });
  }
  lockBars(P, state, order, t, 46);
  return P.svg(describe(state, order, t), w, h);
}
/** 網頁用：大型的 SVG（prototype、設定頁預覽） */
export function renderLargeSvg(state, variant, order, t, opts) {
  return renderLarge(svgPainter(), state, variant, order, t, opts).svg(describe(state, order, t), LARGE.w, LARGE.h);
}
/** 網頁用：小型的 SVG（設定頁預覽，#24） */
export function renderSmallSvg(state, order, t, opts) {
  return renderSmall(svgPainter(), state, order, t, opts).svg(describe(state, order, t), SMALL.w, SMALL.h);
}
export function renderWith(P, state, variant, order, t, opts = {}) {
  const me = state.people[order[0]];
  const pr = prep(state, order, t, opts), { TH, FX } = pr; state = pr.state;
  if (!opts.glass) P.rect(0, 0, SIZE.w, SIZE.h, { fill: TH.bg });   // 底色由風格決定
  // 示範另一半（只有網頁首頁開，小工具不開）：長條、框、刻度用示範的人算；底列、大字倒數照舊是「未加入」
  if (opts.demo && !state.people[order[1]].tz) {
    const people = state.people.slice(); people[order[1]] = demoPartner(state, order[1], t);
    opts = { ...opts, demoPi: order[1], realState: state }; state = { ...state, people };
  }
  (VARIANTS[variant || me.variant] ?? VARIANTS.A).render(P, state, order, t, { ...opts, me: order[0], TH, FX });
  return P;
}
