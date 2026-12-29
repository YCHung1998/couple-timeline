// ───────────────────────── 共同時光：誰有空、重疊時段、倒數、接下來的時段 ─────────────────────────
/** 有空＝醒著而且沒在忙；共同時光＝兩人同時有空 */
export const isFree = (p, t) => !sleepingAt(p, t) && !isBusy(p, t);
export const bothFree = (state, t) => state.people.every(p => isFree(p, t));
/** 兩人都已加入（都設了時區）才有共同時光可算 */
export const joined = state => state.people.every(p => !!p.tz);

// 以 state 物件為 key 的快取；state 一換（同步到新版本）快取自動作廢
const caches = new WeakMap();
const cacheFor = state => { if (!caches.has(state)) caches.set(state, { tl: new Map(), st: null, win: new Map(), live: null }); return caches.get(state); };

// 還沒加入的人：訊息、想你、狀態、勿擾、行事曆一律當作沒有（網頁與小工具都不會出現「對方想你 ×2」這種不可能的畫面）
const NOT_JOINED = { msg: '', msgAt: 0, pingAt: 0, pingN: 0, status: null, focus: null, calShare: false, busy: [], busyAt: 0, work: null, sleepTonight: null };
/** 畫面用的狀態：拿掉超過 24 小時沒更新的行事曆（過時的資料不拿來扣共同時光），還沒加入的人只留名字和顏色。
 *  沒有要改的時候回傳同一個物件；同一組狀態也回傳同一個物件，快取才有效 */
export function liveState(state, now) {
  const c = cacheFor(state);
  const flags = state.people.map(p => !p.tz ? 2 : (busyAge(p, now) ?? 0) > BUSY_STALE ? 1 : 0), key = flags.join('');
  if (!/[12]/.test(key)) return state;
  if (c.live && c.live.key === key) return c.live.s;
  const s = { ...state, people: state.people.map((p, i) => flags[i] === 2 ? { ...p, ...NOT_JOINED } : flags[i] === 1 ? { ...p, busy: [] } : p) };
  c.live = { key, s };
  return s;
}

/** 睡眠、上班、行事曆只在區段起訖時改變；從查詢起點開始，每段判斷一次即可。 */
function spans(state, from, to, pred) {
  if (from >= to) return [];
  const pts = new Set([from]);
  for (const p of state.people) {
    const edges = [].concat(...busyList(p), ...sleepIntervals(p, from, to), ...workIntervals(p, from, to));
    for (const e of edges) if (e > from && e < to) pts.add(e);
  }
  const xs = [...pts].sort((a, b) => a - b), out = [];
  xs.forEach((t, i) => {
    if (!pred(t)) return;
    const end = i + 1 < xs.length ? xs[i + 1] : to, last = out[out.length - 1];
    if (last && last[1] === t) last[1] = end; else out.push([t, end]);
  });
  return out;
}
/** [from, to) 內的共同時光（kind＝'free' 兩人都有空；'awake' 兩人都醒著，不管行程）；短於 15 分鐘的不算。
 *  兩端各多看 15 分鐘，才不會把跨過邊界的長時段誤判成太短。 */
export function overlapSpans(state, from, to, kind = 'free') {
  if (!joined(state)) return [];
  const c = cacheFor(state), key = `${kind}|${from}|${to}`;
  if (c.win.has(key)) return c.win.get(key);
  const pred = kind === 'free' ? t => bothFree(state, t) : t => bothAwake(state, t);
  const res = spans(state, from - MIN_OVERLAP, to + MIN_OVERLAP, pred)
    .filter(([a, b]) => b - a >= MIN_OVERLAP)
    .map(([a, b]) => [Math.max(a, from), Math.min(b, to)]).filter(([a, b]) => b > a);
  if (c.win.size > 40) c.win.clear();
  c.win.set(key, res);
  return res;
}

/** 時間窗 [t0, t0+span) 內：每人睡眠、忙碌區段，共同時光（有空／都醒著），各自的整點刻度（皆為 0..1 比例） */
export function timeline(state, t0, span) {
  const c = cacheFor(state), key = `${t0}|${span}`;
  if (c.tl.has(key)) return c.tl.get(key);
  const n = Math.round(span / STEP);
  const rows = state.people.map(p => Array.from({ length: n + 1 }, (_, i) => {
    const t = t0 + i * STEP;
    return { lt: local(tzOf(p), t) };
  }));
  const frac = list => list.map(([a, b]) => [Math.max(0, (a - t0) / span), Math.min(1, (b - t0) / span)]).filter(([a, b]) => b > a);
  const res = {
    sleep: state.people.map(p => frac(sleepIntervals(p, t0, t0 + span))),            // 睡眠：精確到分鐘（含週末、今晚的例外）
    busy: state.people.map(p => frac([...busyList(p)].sort((u, v) => u[0] - v[0]))), // 行事曆
    work: state.people.map(p => frac(workIntervals(p, t0, t0 + span))),              // 上班時間（也算忙）
    overlap: frac(overlapSpans(state, t0, t0 + span, 'free')),     // 共同時光＝兩人都醒著且都沒在忙（≥ 15 分鐘）
    awake: frac(overlapSpans(state, t0, t0 + span, 'awake')),      // 兩人都醒著（不管行程）：一整天都有行程時退而顯示這個
    ticks: rows.map(r => r.map((s, i) => ({ x: i / n, h: s.lt.h, m: s.lt.m, wd: s.lt.wd })).filter(o => o.m === 0)),
  };
  if (c.tl.size > 30) c.tl.clear();
  c.tl.set(key, res);
  return res;
}

/** 現在的共同時光狀態：
 *  joined＝兩人都加入了；inOverlap＝正在共同時光；until＝距離切換（開始或結束）多久（ms；48 小時內沒有則 null）；
 *  fallback＝沒有共同時光時，「兩人都醒著」的那一版 {inOverlap, until}（醒著的時間都有行程） */
export function status(state, t) {
  state = liveState(state, t);
  if (!joined(state)) return { joined: false, inOverlap: false, until: null, fallback: null };
  const c = cacheFor(state), key = Math.floor(t / STEP);
  if (!c.st || c.st.key !== key || (c.st.flip != null && t >= c.st.flip)) {
    const from = t - DAY, to = t + 2 * DAY;
    const pick = list => {
      const cur = list.find(([a, b]) => a <= t && t < b);
      if (cur) return { inOverlap: true, flip: cur[1] };
      const next = list.find(([a]) => a > t);
      return { inOverlap: false, flip: next ? next[0] : null };
    };
    const free = pick(overlapSpans(state, from, to, 'free'));
    const fb = free.flip == null ? pick(overlapSpans(state, from, to, 'awake')) : null;
    c.st = { key, cur: free.inOverlap, flip: free.flip, fb: fb && fb.flip != null ? fb : null };
  }
  const fb = c.st.fb;
  return { joined: true, inOverlap: c.st.cur, until: c.st.flip == null ? null : c.st.flip - t,
    fallback: fb ? { inOverlap: fb.inOverlap, until: fb.flip - t } : null };
}

/** 網頁「今天的共同時光」卡：從現在起 horizon 內的共同時光（最多 max 段），每段附上兩人各自的當地時間。
 *  沒有共同時光時改列「兩人都醒著」的時段（kind＝'awake'，代表醒著但有行程）。 */
export function overlapWindows(state, t, horizon = 36 * H, max = 3) {
  state = liveState(state, t);
  if (!joined(state)) return { kind: 'none', joined: false, list: [] };
  const tq = Math.floor(t / STEP) * STEP;                         // 範圍對齊 5 分鐘，每秒重畫時才用得到快取
  let kind = 'free', list = overlapSpans(state, tq - DAY, tq + horizon, 'free').filter(([, b]) => b > t);
  if (!list.length) { kind = 'awake'; list = overlapSpans(state, tq - DAY, tq + horizon, 'awake').filter(([, b]) => b > t); }
  list = list.filter(([, b]) => b < tq + horizon);                 // 被範圍尾端切掉的那段不列（不然會出現 22:05 這種怪結尾）
  return {
    kind, joined: true,
    list: list.slice(0, max).map(([a, b]) => ({
      start: a, end: b, dur: b - a, now: a <= t,
      local: state.people.map(p => ({ from: hhmm(local(tzOf(p), a)), to: hhmm(local(tzOf(p), b)), day: dayDiff(tzOf(p), t, a) })),
    })),
  };
}
// ── 接下來的共同時光（網頁的共同時光卡、大型小工具下半部共用；設計委員會 D6、D7，#15） ──
const DAYW = ['', N_('明天'), N_('後天')];
/** 「明天」「後天」「昨天」或空字串（純文字；網頁自己包 span） */
export const dayWord = d => d < 0 ? tr('昨天') : DAYW[d] ? tr(DAYW[d]) : '';
/** 3 小時以上的「多久後」只說大概（「約 17 小時」），近的才精確到分鐘 */
export const aboutZh = ms => ms >= 3 * 3600e3 ? tr('約 {h} 小時', { h: Math.round(ms / 3600e3) }) : durZh(ms);
/** 最多 max 段：{ kind, joined, rows: [{ start, end, now, dur, mine, them, line1, line2, right, rightLive }] }；order＝[自己, 對方] */
export function upcomingRows(state, order, t, max = 3) {
  const w = overlapWindows(state, t, 36 * H, max), them = state.people[order[1]];
  const sp = (a, b) => a && b ? a + ' ' + b : a || b;
  return { kind: w.list.length ? w.kind : 'none', joined: w.joined, rows: w.list.map((win, i) => {
    const mine = win.local[order[0]], th = win.local[order[1]];
    return { start: win.start, end: win.end, now: win.now, dur: win.dur, mine, them: th,
      line1: sp(tr('你'), sp(dayWord(mine.day), `${mine.from}–${mine.to}`)),
      line2: `${sp(them.name, sp(dayWord(th.day), `${th.from}–${th.to}`))} · ${tr('共 {d}', { d: durZh(win.dur) })}` +
        (win.now ? tr(' · 還剩 {d}', { d: durZh(win.end - t) }) : '') + (w.kind === 'awake' ? tr(' · 有行程') : ''),
      right: win.now ? tr('進行中') : tr('{d}後', { d: aboutZh(win.start - t) }),
      rightLive: i === 0 && !win.now ? win.start : null };
  }) };
}
/** 示範另一半（對方還沒加入時，首頁用 35% 透明畫出「加入後大概長這樣」，D6）：紐約作息；跟自己同時差時改倫敦 */
export function demoPartner(state, pi, t) {
  const me = state.people[1 - pi], same = tz => me && me.tz && local(tzOf(me), t).h === local(tz, t).h;
  const tz = same('America/New_York') ? 'Europe/London' : 'America/New_York';
  return { ...state.people[pi], tz, homeTz: tz, sleepStart: '23:30', sleepEnd: '07:30', sleepWeekend: null, sleepTonight: null,
    work: { start: '09:00', end: '18:00', days: [1, 2, 3, 4, 5] }, msg: '', msgAt: 0, pingAt: 0, pingN: 0, status: null, focus: null,
    calShare: false, busy: [], busyAt: 0, demo: true };
}
/** a 是 t 的當地「今天」(0)／「明天」(1)／… */
function dayDiff(tz, t, a) { return Math.round((dayStart(tz, a) - dayStart(tz, t)) / DAY); }

/** 白天（當地 6:00–18:00）畫太陽，其他畫月亮 */
export const isDaytime = lt => lt.h >= 6 && lt.h < 18;

export const dur = ms => {
  if (ms == null) return '—';
  const m = Math.max(0, Math.round(ms / MIN));
  return `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}m`;
};
/** 某時區當地當天 00:00 的時間戳 */
export function dayStart(tz, t) { const lt = local(tz, t); return Math.floor((t - (lt.h * 60 + lt.m) * MIN) / MIN) * MIN; }
