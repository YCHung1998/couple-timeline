// ───────────────────────── 時間單位、時區換算、睡眠判定 ─────────────────────────
export const MIN = 60e3, H = 60 * MIN, STEP = 5 * MIN, DAY = 24 * H;

const fmtCache = new Map();
// iPhone 上的時區資料庫可能比較舊，不認得的時區就當作 UTC（不要讓整個小工具丟錯）
const makeFmt = (tz, o) => { try { return new Intl.DateTimeFormat('en-US', { ...o, timeZone: tz }); } catch (e) { return new Intl.DateTimeFormat('en-US', { ...o, timeZone: 'UTC' }); } };
function fmt(tz) {
  if (!fmtCache.has(tz)) {
    fmtCache.set(tz, makeFmt(tz, { hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short' }));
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
// 時鐘一律兩位數（00:17:55、09:05:12、11:17:55），跟其他地方的 09:30 一致（以前 0 點會寫成 0:17:55，跟 11:17:55 長得不一樣）
export const clock = lt => `${String(lt.h).padStart(2, '0')}:${String(lt.m).padStart(2, '0')}:${String(lt.s || 0).padStart(2, '0')}`;
/** 當地午夜的時間點（以牆上時間回推）：iOS 計時文字從這裡往上數，就等於現在的當地時間 */
export const clockStart = (lt, t) => t - (t % 1000) - ((lt.h * 60 + lt.m) * 60 + (lt.s || 0)) * 1000;

/** 當地時間 lt 是否落在 p 的平日睡眠時段（可跨午夜；只看牆上時間，不管週末、今晚的例外）。
 *  畫面與共同時光請用 sleepingAt(p, t)：它會算週末作息、「今晚晚睡」，邊界精確到分鐘、日光節約時間也對。 */
export function asleep(p, lt) {
  const m = lt.h * 60 + lt.m, s = toMin(p.sleepStart), e = toMin(p.sleepEnd);
  if (s === e) return false;
  return s < e ? (m >= s && m < e) : (m >= s || m < e);
}


// ───────────────────────── 牆上時間（日期、跨日、日光節約） ─────────────────────────
// ── 作息：平日／週末／只限今晚、上班時間 ──
// 全部換成絕對時間的區段（[開始, 結束] 毫秒），邊界精確到分鐘（起床 07:07 就是 07:07），日光節約時間切換那天也對。
// 「一晚」用傍晚的日期當名字（夜晚日期 N）：入睡時間在中午以後（例如 23:00）＝N 當天入睡；
// 在中午以前（例如 00:30、02:00）＝N 的隔天凌晨入睡。所以「週五晚上」不管幾點睡，都是夜晚日期＝週五。
// 週末作息（sleepWeekend）套用在夜晚日期是週五、週六的那兩晚；「今晚晚睡」（sleepTonight）只套用在它記的那一個夜晚日期。
const wallCache = new Map();
const WDI = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
/** 某時區在 t 的牆上時間：年、月、日、時、分、星期（0＝週日） */
export function wall(tz, t) {
  if (!wallCache.has(tz)) wallCache.set(tz, makeFmt(tz, { hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short' }));
  const o = {};
  for (const x of wallCache.get(tz).formatToParts(t)) o[x.type] = x.value;
  return { y: +o.year, mo: +o.month, d: +o.day, h: +o.hour % 24, m: +o.minute, wd: WDI[o.weekday] };
}
/** 日期加減 n 天（純日曆運算）：回傳 { y, mo, d, wd, key: 'YYYY-MM-DD' } */
export function addDays(y, mo, d, n) {
  const u = new Date(Date.UTC(y, mo - 1, d + n));
  const Y = u.getUTCFullYear(), M = u.getUTCMonth() + 1, D = u.getUTCDate();
  return { y: Y, mo: M, d: D, wd: u.getUTCDay(), key: `${Y}-${String(M).padStart(2, '0')}-${String(D).padStart(2, '0')}` };
}
/** 某時區的牆上時間 → 絕對時間（先猜，再用那一刻的實際時差修正兩次：日光節約時間也對） */
export function zoned(tz, y, mo, d, h, m) {
  const want = Date.UTC(y, mo - 1, d, h, m);
  let g = want;
  for (let i = 0; i < 2; i++) {
    const w = wall(tz, g);
    g = want - (Date.UTC(w.y, w.mo - 1, w.d, w.h, w.m) - Math.floor(g / MIN) * MIN);
  }
  return g;
}
/** 「今晚」的夜晚日期鍵：凌晨 5 點前還算前一晚（半夜一點說「今晚晚睡」指的是正在過的這一晚） */
export const tonightKey = (tz, t) => { const w = wall(tz, t); return addDays(w.y, w.mo, w.d, w.h < 5 ? -1 : 0).key; };


// ───────────────────────── 作息：睡眠（平日／週末／今晚）與上班時間 ─────────────────────────
const schedCache = new WeakMap();
const schedFor = p => { if (!schedCache.has(p)) schedCache.set(p, new Map()); return schedCache.get(p); };
const validWin = w => !!w && typeof w.start === 'string' && typeof w.end === 'string' && w.start !== w.end;
/** 某一晚（夜晚日期 N＝{y,mo,d,wd,key}）用哪一組作息：今晚的例外 ＞ 週末作息（週五、週六晚）＞ 平日 */
export function sleepPlan(p, N) {
  if (p.sleepTonight && p.sleepTonight.date === N.key && validWin(p.sleepTonight)) return { start: p.sleepTonight.start, end: p.sleepTonight.end, kind: 'tonight' };
  if (validWin(p.sleepWeekend) && (N.wd === 5 || N.wd === 6)) return { start: p.sleepWeekend.start, end: p.sleepWeekend.end, kind: 'weekend' };
  return { start: p.sleepStart, end: p.sleepEnd, kind: 'normal' };
}
/** 夜晚日期 N 那一晚的睡眠區段 [開始, 結束]；入睡＝起床（沒設定）回傳 null */
function nightWindow(p, N) {
  const c = schedFor(p), key = 's' + N.key;
  if (c.has(key)) return c.get(key);
  const pl = sleepPlan(p, N), s = toMin(pl.start), e = toMin(pl.end), tz = tzOf(p);
  let win = null;
  if (s !== e) {
    const sd = addDays(N.y, N.mo, N.d, s < 12 * 60 ? 1 : 0), ed = e > s ? sd : addDays(sd.y, sd.mo, sd.d, 1);
    win = [zoned(tz, sd.y, sd.mo, sd.d, Math.floor(s / 60), s % 60), zoned(tz, ed.y, ed.mo, ed.d, Math.floor(e / 60), e % 60)];
    if (!(win[1] > win[0])) win = null;
  }
  c.set(key, win);
  return win;
}
/** 上班時間：某個當地日期 D 的上班區段；D 不是上班日、或沒設上班時間回傳 null */
function workWindow(p, D) {
  const w = p.work;
  if (!w || !validWin(w) || !Array.isArray(w.days) || w.days.indexOf(D.wd) < 0) return null;
  const c = schedFor(p), key = 'w' + D.key;
  if (c.has(key)) return c.get(key);
  const s = toMin(w.start), e = toMin(w.end), tz = tzOf(p), ed = e > s ? D : addDays(D.y, D.mo, D.d, 1);   // 下班時間比上班早＝夜班，隔天下班
  const win = [zoned(tz, D.y, D.mo, D.d, Math.floor(s / 60), s % 60), zoned(tz, ed.y, ed.mo, ed.d, Math.floor(e / 60), e % 60)];
  c.set(key, win[1] > win[0] ? win : null);
  return c.get(key);
}
// [from, to) 會碰到的每個當地日期（前後多一天：跨夜的區段才算得到）
function daysAround(tz, from, to, before = 2, after = 1) {
  const a = wall(tz, from), out = [];
  const n = Math.ceil((to - from) / DAY) + before + after + 1;
  for (let i = -before; i < n - before; i++) out.push(addDays(a.y, a.mo, a.d, i));
  return out;
}
const clip = (list, from, to) => list.filter(w => w && w[1] > from && w[0] < to).sort((x, y) => x[0] - y[0]);
/** [from, to) 內 p 的睡眠區段（絕對時間） */
export const sleepIntervals = (p, from, to) => clip(daysAround(tzOf(p), from, to).map(N => nightWindow(p, N)), from, to);
/** [from, to) 內 p 的上班區段（絕對時間） */
export const workIntervals = (p, from, to) => p.work ? clip(daysAround(tzOf(p), from, to, 1, 1).map(D => workWindow(p, D)), from, to) : [];
/** 「今晚晚睡」還有效的話（那一晚還沒結束、而且在 36 小時內）回傳 { start, end, normal: { start, end }, date }；否則 null。
 *  normal＝沒有例外時那一晚本來的作息（週末作息或平日），網頁拿來寫「今晚改成 01:30 睡（平常 23:00）」 */
export function tonightInfo(p, now) {
  const tn = p.sleepTonight;
  if (!p.tz || !tn || !validWin(tn)) return null;
  const [y, mo, d] = tn.date.split('-').map(Number);
  if (!y || !mo || !d) return null;
  const N = addDays(y, mo, d, 0), win = nightWindow(p, N);
  if (!win || win[1] <= now || win[0] - now > 36 * H) return null;
  const normal = sleepPlan({ ...p, sleepTonight: null }, N);
  return { start: tn.start, end: tn.end, date: tn.date, normal: { start: normal.start, end: normal.end } };
}
/** t 時 p 是不是在睡（照作息；含週末、今晚的例外） */
export const sleepingAt = (p, t) => sleepIntervals(p, t, t + 1).length > 0;
/** t 時 p 是不是在上班時間 */
export const workingAt = (p, t) => workIntervals(p, t, t + 1).length > 0;
export const bothAwake = (state, t) => state.people.every(p => !sleepingAt(p, t));


// ───────────────────────── 行事曆忙碌時段與分享狀態 ─────────────────────────
// ── 行事曆忙碌時段（p.busy＝[[開始, 結束], …] 毫秒；只有開了 calShare 才算） ──
export const BUSY_FADE = 3 * H, BUSY_STALE = 24 * H;   // 行事曆超過 3 小時沒更新：斜線變淡；超過 24 小時：不再拿來扣共同時光
export const MIN_OVERLAP = 15 * MIN;                     // 短於 15 分鐘的空檔不算共同時光
const busyList = p => (p.calShare && Array.isArray(p.busy)) ? p.busy : [];
/** t 時 p 是否在忙（行事曆或上班時間） */
export const isBusy = (p, t) => busyList(p).some(([a, b]) => t >= a && t < b) || workingAt(p, t);
/** t 時正在忙的話，忙到什麼時候（相接的時段連起來算）；沒在忙回傳 null */
export function busyEnd(p, t) {
  const list = [...busyList(p)].sort((x, y) => x[0] - y[0]);
  let end = null;
  for (const [a, b] of list) {
    if (end == null) { if (t >= a && t < b) end = b; }
    else if (a <= end) end = Math.max(end, b);
  }
  return end;
}
/** 行事曆資料多久沒更新（ms）；沒開分享或還沒上傳過回傳 null */
export const busyAge = (p, now) => p.calShare && p.busyAt ? now - p.busyAt : null;
/** 行事曆分享狀態（兩人都看得到）：off 未分享／wait 開了但手機還沒上傳過／on 已分享／stale 超過一天沒更新（不計入） */
export function calState(p, now) {
  if (!p.calShare) return { k: 'off', text: tr('未分享'), short: tr('未分享') };
  const age = busyAge(p, now);
  if (age == null) return { k: 'wait', text: tr('已開啟，等 iPhone 小工具第一次上傳'), short: tr('等 iPhone 第一次上傳') };
  if (age > BUSY_STALE) return { k: 'stale', text: tr('超過一天沒更新（{ago}），先不算進共同時光', { ago: agoZh(age) }), short: tr('超過一天沒更新') };
  return { k: 'on', text: tr('已分享 · {ago}更新', { ago: agoZh(age) }), short: tr('{ago}更新', { ago: agoZh(age) }) };
}
/** 對方看到的行事曆狀態：只說有沒有連，不寫精確分鐘（不然會被讀成「他手機多久沒動」，有被監視的感覺）；
 *  自己看自己的才有「N 分鐘前更新」 */
export function calStateFor(p, now, mine) {
  const c = calState(p, now);
  if (mine) return c;
  if (c.k === 'on') return { k: 'on', text: tr('已連行事曆'), short: tr('已連行事曆') };
  if (c.k === 'stale') return { k: 'stale', text: tr('已連行事曆（超過一天沒更新，先不算）'), short: tr('已連行事曆') };
  return { k: c.k, text: tr('沒有連行事曆'), short: tr('沒有連行事曆') };
}
