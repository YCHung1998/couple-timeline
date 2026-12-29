// 由 core/ 各片段組成，請改原始檔後執行 npm run core。
// 純函式：時區換算、睡眠判定、時間軸區段、共同時光倒數、widget 版面。  @our-time-core
// 瀏覽器、node --test、iPhone Scriptable 小工具三邊共用：不碰 DOM、不可有 import（Scriptable 端會把 export 拿掉後直接執行）。
// 會在 iPhone 的 Scriptable 裡跑：不要用 iOS 15.4 以後才有的語法（Array.prototype.at、Object.hasOwn、structuredClone…）。

/** 小工具畫面程式（public/widget/main.js）需要的介面版本：main.js 要求的版本比這裡新，小工具就改用上一組快取 */
export const CORE_API = 8; // 8：尺寸預覽與小工具版面   // 7：時間軸光效（BAR_FX、barFxOf、hueShift）； 6：毛玻璃（glassCrop、glassTint、renderWith 的 opts.glass）； 3：planNotifications、tzMoved（第 7 輪）；4：pingWord、widgetMsg、travelCity、cjkSpace（第 8 輪）；5：setLocale、tr（多語言）

// ───────────────────────── 多語言（gettext 式） ─────────────────────────
// 程式裡直接寫繁體中文原文，用 tr(原文, {變數}) 查翻譯表（public/locales/<語言>.json：原文 → 譯文）；沒翻到就用原文。
// 原文裡的 {name} 是變數，譯文要保留同樣的 {…}（tests/i18n.test.mjs 檢查）。翻譯表由 npm run i18n 列出要翻的字（public/locales/messages.json）。
export const LANGS = { 'zh-TW': '繁體中文', en: 'English', ja: '日本語', ko: '한국어' };
let LANG = 'zh-TW', DICT = null;
/** 換語言：dict＝那個語言的翻譯表（zh-TW 不用） */
export function setLocale(lang, dict) { LANG = LANGS[lang] ? lang : 'zh-TW'; DICT = LANG === 'zh-TW' ? null : dict || null; }
export const getLang = () => LANG;
/** 只標記「這是要翻譯的字」（放在模組最上層的常數用：那時還沒載入翻譯表，用的地方再 tr） */
export const N_ = s => s;
/** 這句在目前的語言有沒有譯文（繁中一律有）：城市名沒翻到時改用英文名，不要中英混雜 */
export const trHas = s => LANG === 'zh-TW' || !!(DICT && DICT[s]);
export function tr(s, v) {
  const o = (DICT && DICT[s]) || s;
  return v ? o.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m)) : o;
}
/** 手機的語言偏好（navigator.languages、Scriptable 的 Device.preferredLanguages）→ 我們有的語言；
 *  有偏好但都不是這四種（法文、德文…）→ 英文；完全不知道（空的）→ 繁中 */
export function pickLang(prefs) {
  const list = [].concat(prefs || []).filter(Boolean);
  if (!list.length) return 'zh-TW';
  for (const raw of list) {
    const l = String(raw || '').toLowerCase();
    if (l.startsWith('zh')) return 'zh-TW';
    for (const k of ['en', 'ja', 'ko']) if (l === k || l.startsWith(k + '-') || l.startsWith(k + '_')) return k;
  }
  return 'en';
}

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

// ───────────────────────── 文字：多久前、一鍵狀態、勿擾、♥、出差城市、24 小時制 ─────────────────────────
/** 「剛剛」「5 分鐘前」「3 小時前」「2 天前」 */
export function agoZh(ms) {
  const m = Math.floor(Math.max(0, ms) / MIN);
  if (m < 1) return tr('剛剛');
  if (m < 60) return tr('{n} 分鐘前', { n: m });
  if (m < 24 * 60) return tr('{n} 小時前', { n: Math.floor(m / 60) });
  return tr('{n} 天前', { n: Math.floor(m / 1440) });
}
/** 訊息多久前（1 小時內不標，回傳空字串） */
export const msgAge = (p, now) => p.msg && p.msgAt && now - p.msgAt >= H ? agoZh(now - p.msgAt) : '';
export const MSG_OLD = 6 * H;                            // 超過 6 小時的訊息淡化

// ── 一鍵狀態、專注模式、想你（伺服器欄位見 src/state.js；過期的一律當作沒有） ──
export const STATUS_TEXT = { call: '可以打給我', later: '晚點回', sleep: '要睡了', up: '起床了', home: '到家了', busy: '在忙' };
export const FOCUS_MS = 12 * H;                         // 勿擾最多算 12 小時（忘記關也會失效）
export const PING_MS = 30 * MIN;                        // 「想你」在小工具上顯示 30 分鐘
// 時間戳是伺服器記的，手機時鐘可能差一點：慢 2 分鐘以內都當作「已經發生」（不然對方剛按的想你會看不到）
export const SKEW = 2 * MIN;
const happened = (at, t) => t >= (at || 0) - SKEW;
/** t 時還有效的一鍵狀態（{k, at, until}）；沒有或過期回傳 null */
export const activeStatus = (p, t) => p.status && STATUS_TEXT[p.status.k] && happened(p.status.at, t) && t < p.status.until ? p.status : null;
/** t 時是否開著專注模式（勿擾） */
export const focusOn = (p, t) => !!(p.focus && p.focus.on && t - p.focus.at < FOCUS_MS && happened(p.focus.at, t));
/** ♥ 依「傳的人」當地時間帶一個字（第 8 輪）：21:00–04:59「晚安」、05:00–10:59「早安」，其他時間只有 ♥ */
export function pingWord(p, at = p && p.pingAt) {
  if (!p || !at) return '';
  // 伺服器記下按的那一刻的當地小時（pingH）：之後出差換了時區，「晚安」也不會變成「早安」；舊資料沒有就用現在的時區算
  const h = at === p.pingAt && Number.isInteger(p.pingH) ? p.pingH : local(tzOf(p), at).h;
  return h >= 21 || h < 5 ? tr('晚安') : h < 11 ? tr('早安') : '';
}
/** 「♥ 晚安 ×2」：卡片、提示、留言板共用的那一小段（沒有名字） */
export const pingLabel = p => ['♥', pingWord(p), p && p.pingN > 1 ? `×${p.pingN}` : ''].filter(Boolean).join(' ');
/** 小工具底列的「Blaire：♥ 晚安」：30 分鐘內、而且比最新訊息還新才顯示；否則空字串 */
export function pingLine(p, t) {
  if (!p.pingAt || t - p.pingAt >= PING_MS || !happened(p.pingAt, t)) return '';
  if (p.msg && p.msgAt > p.pingAt) return '';
  return tr('{name}：{status}', { name: p.name, status: pingLabel(p) });
}
/** 小工具上要不要顯示這則留言：6 小時內的才顯示（昨天的「在開會」不會看起來像現在）；回傳留言或空字串 */
export const widgetMsg = (p, t) => p.msg && p.msgAt && t - p.msgAt <= MSG_OLD ? p.msg : '';

// ── 第 8 輪：中英文之間的空格、出差的城市名、「昨天 18:05」、24 小時制時間、回應、加到行事曆 ──
/** 中日韓文字和英文字母／數字之間補一個空格（「留言給Eason」→「留言給 Eason」、「Eason的」→「Eason 的」）；只用在組出來的句子 */
export const cjkSpace = s => String(s)
  .replace(/([\u3400-\u9FFF\uF900-\uFAFF\u3040-\u30FF])([A-Za-z0-9])/g, '$1 $2')
  .replace(/([A-Za-z0-9])([\u3400-\u9FFF\uF900-\uFAFF\u3040-\u30FF])/g, '$1 $2');
// 常見城市的中文名（跟 public/tzpick.mjs 的 ZH 第一個字一致，tests/travel.test.mjs 檢查）；其他城市用英文名
export const CITY_ZH = {
  'Asia/Taipei': '台北', 'Asia/Tokyo': '東京', 'Asia/Seoul': '首爾', 'Asia/Shanghai': '上海', 'Asia/Hong_Kong': '香港', 'Asia/Macau': '澳門', 'Asia/Singapore': '新加坡',
  'Asia/Kuala_Lumpur': '吉隆坡', 'Asia/Bangkok': '曼谷', 'Asia/Ho_Chi_Minh': '胡志明市', 'Asia/Manila': '馬尼拉', 'Asia/Jakarta': '雅加達', 'Asia/Kolkata': '加爾各答',
  'Asia/Dubai': '杜拜', 'Asia/Jerusalem': '耶路撒冷', 'Asia/Kathmandu': '加德滿都', 'Asia/Karachi': '喀拉蚩', 'Asia/Riyadh': '利雅德', 'Asia/Tehran': '德黑蘭',
  'Europe/London': '倫敦', 'Europe/Paris': '巴黎', 'Europe/Berlin': '柏林', 'Europe/Amsterdam': '阿姆斯特丹', 'Europe/Madrid': '馬德里', 'Europe/Rome': '羅馬',
  'Europe/Zurich': '蘇黎世', 'Europe/Vienna': '維也納', 'Europe/Stockholm': '斯德哥爾摩', 'Europe/Moscow': '莫斯科', 'Europe/Istanbul': '伊斯坦堡', 'Europe/Dublin': '都柏林',
  'Europe/Prague': '布拉格', 'Europe/Brussels': '布魯塞爾', 'Europe/Lisbon': '里斯本', 'Europe/Athens': '雅典', 'Europe/Warsaw': '華沙', 'Europe/Helsinki': '赫爾辛基',
  'Europe/Oslo': '奧斯陸', 'Europe/Copenhagen': '哥本哈根', 'America/New_York': '紐約', 'America/Chicago': '芝加哥', 'America/Denver': '丹佛', 'America/Phoenix': '鳳凰城',
  'America/Los_Angeles': '洛杉磯', 'America/Anchorage': '安克拉治', 'Pacific/Honolulu': '檀香山', 'America/Toronto': '多倫多', 'America/Vancouver': '溫哥華',
  'America/Edmonton': '艾德蒙頓', 'America/Halifax': '哈利法克斯', 'America/Mexico_City': '墨西哥城', 'America/Sao_Paulo': '聖保羅',
  'America/Argentina/Buenos_Aires': '布宜諾斯艾利斯', 'America/Santiago': '聖地牙哥', 'America/Bogota': '波哥大', 'America/Lima': '利馬', 'Australia/Sydney': '雪梨',
  'Australia/Melbourne': '墨爾本', 'Australia/Brisbane': '布里斯本', 'Australia/Perth': '伯斯', 'Australia/Adelaide': '阿德雷德', 'Pacific/Auckland': '奧克蘭',
  'Africa/Johannesburg': '約翰尼斯堡', 'Africa/Cairo': '開羅', 'Africa/Lagos': '拉哥斯', 'Africa/Nairobi': '奈洛比',
};
export const cityZh = tz => (CITY_ZH[tz] && trHas(CITY_ZH[tz]) ? tr(CITY_ZH[tz]) : '') || (tz === 'UTC' ? 'UTC' : String(tz || '').split('/').pop().replace(/_/g, ' '));
/** 出差中：現在的時區跟平常住的（homeTz）不一樣 → 回傳現在所在城市（「倫敦」）；沒在出差回傳空字串 */
export const travelCity = p => p && p.tz && p.homeTz && p.homeTz !== p.tz ? cityZh(p.tz) : '';
/** 「9:07」：某時區的 H:MM（小時不補零，24 小時制） */
export const hm24 = (tz, t) => hhmm(local(tz, t));   // 「關了勿擾 · 09:17」：一樣兩位數
/** 留言板的時間：12 小時內「3 小時前」；更久的寫「昨天 18:05」「12/20 18:05」（tz＝看的人自己的時區） */
export function whenZh(tz, now, at) {
  if (now - at < 12 * H) return agoZh(now - at);
  const a = wall(tz, at), d = Math.round((Date.UTC(...ymdOf(wall(tz, now))) - Date.UTC(...ymdOf(a))) / DAY);
  const time = `${String(a.h).padStart(2, '0')}:${String(a.m).padStart(2, '0')}`;
  return d === 0 ? tr('今天 {time}', { time }) : d === 1 ? tr('昨天 {time}', { time }) : `${a.mo}/${a.d} ${time}`;
}
const ymdOf = w => [w.y, w.mo - 1, w.d];
/** 時間選擇器的值：「7:05」「07:05」「0705」都收，回傳「07:05」；不合法回傳 null */
export function parseHm(v) {
  const m = /^\s*([01]?\d|2[0-3]):?([0-5]\d)\s*$/.exec(String(v == null ? '' : v));
  return m ? `${m[1].padStart(2, '0')}:${m[2]}` : null;
}
/** 分鐘選單：預設每 1 分鐘一格（存著的 07:07 原樣顯示、原樣保留，不會被偷偷改成 07:05）；
 *  step 改成 5 時，目前的值不是 5 的倍數也會列進去，選單才選得到它 */
export function minuteOptions(cur, step = 1) {
  const out = [];
  for (let m = 0; m < 60; m += step) out.push(String(m).padStart(2, '0'));
  const c = parseHm(cur);
  if (c && out.indexOf(c.slice(3)) < 0) { out.push(c.slice(3)); out.sort(); }
  return out;
}

// ───────────────────────── 長按回應、加到行事曆（.ics）、留言板系統列 ─────────────────────────
// 長按回應：伺服器存鍵值，畫面顯示 emoji
export const REACT_EMOJI = { heart: '♥', haha: '😂', aww: '🥺' };
/** 這則留言（owner 的）收到的回應（reactor 對它的 react）；不是這一則的回應不算 */
export const reactionTo = (owner, reactor) => owner && reactor && reactor.react && owner.msg && reactor.react.msgAt === owner.msgAt ? REACT_EMOJI[reactor.react.e] || '' : '';

// 匯出的共同時光事件的標題前綴：小工具讀行事曆時看到它就跳過（不然加進自己行事曆的共同時光會被當成「忙」，把共同時光自己扣掉）
export const OVERLAP_PREFIX = '共同時光 · ';
/** 「加到行事曆」的 .ics（RFC 5545）：一個 VEVENT（UTC 時間）＋提前 10 分鐘的提醒；
 *  TRANSP:TRANSPARENT＝「顯示為：有空」，加上 X-OUR-TIME:overlap 標記與「共同時光 · 」標題前綴，小工具讀行事曆時不會把它算成忙；
 *  win＝{start, end}、title、desc；now＝建立時間。換行用 CRLF，超過 75 個位元組的行要折行（UTF-8 不切開一個字） */
export function makeIcs(win, title, desc, now = Date.now()) {
  const z = t => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const summary = String(title).indexOf(OVERLAP_PREFIX) === 0 ? String(title) : OVERLAP_PREFIX + title;
  const esc = v => String(v).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//our-time//couple-timeline//ZH', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${win.start}-${win.end}@our-time`, `DTSTAMP:${z(now)}`, `DTSTART:${z(win.start)}`, `DTEND:${z(win.end)}`,
    `SUMMARY:${esc(summary)}`, `DESCRIPTION:${esc(desc)}`, 'TRANSP:TRANSPARENT', 'X-OUR-TIME:overlap',
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(summary)}`, 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
  return lines.map(foldIcs).join('\r\n') + '\r\n';
}
const utf8Len = ch => { const c = ch.codePointAt(0); return c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4; };
/** 一行超過 75 個位元組：折成多行，後面的行開頭一個空白（RFC 5545 §3.1） */
export function foldIcs(line) {
  const out = []; let cur = '', n = 0, limit = 75;
  for (const ch of line) {
    const k = utf8Len(ch);
    if (n + k > limit) { out.push(cur); cur = ' '; n = 1; limit = 75; }
    cur += ch; n += k;
  }
  out.push(cur);
  return out.join('\r\n');
}

/** 留言板上置中的系統列（第 8 輪；網頁用，最新的在最後）：對方開勿擾、設一鍵狀態、出差換時區，以及最新一次的 ♥。
 *  狀態改變不再跳全螢幕卡片，只在這裡留一行。回傳 [{ k, at, text }]（at＝0 表示沒有時間） */
export function boardEvents(state, me, now, maxAge = 12 * H) {
  const S = liveState(state, now), mine = S.people[me], them = S.people[1 - me], out = [];
  if (!them.tz) return out;
  const tz = tzOf(mine), when = at => hm24(tz, at), recent = at => at && now - at < maxAge && happened(at, now);
  if (them.focus && recent(them.focus.at)) out.push({ k: 'focus', at: them.focus.at, text: cjkSpace(tr(them.focus.on && focusOn(them, now) ? '{name} 開了勿擾 · {time}' : '{name} 關了勿擾 · {time}', { name: them.name, time: when(them.focus.at) })) });
  const q = activeStatus(them, now);
  if (q && recent(q.at)) out.push({ k: 'status', at: q.at, text: cjkSpace(tr('{name} 設成 {status} · {time}', { name: them.name, status: tr(STATUS_TEXT[q.k]), time: when(q.at) })) });
  const city = travelCity(them);
  if (city) out.push({ k: 'travel', at: 0, text: cjkSpace(tr('{name} 換到{city}時間', { name: them.name, city })) });
  // ♥：兩個人裡最新的那一次，只留一行
  const pings = [[mine, true], [them, false]].filter(([p]) => p.pingAt && recent(p.pingAt)).sort((a, b) => b[0].pingAt - a[0].pingAt);
  if (pings.length) {
    const [p, isMe] = pings[0];
    out.push({ k: 'ping', at: p.pingAt, mine: isMe, text: cjkSpace(tr(isMe ? '你傳了 {ping} · {ago}' : '{name} 傳了 {ping} · {ago}', { name: p.name, ping: pingLabel(p), ago: agoZh(now - p.pingAt) })) });
  }
  return out.sort((a, b) => a.at - b.at);
}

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

// ───────────────────────── 版面（透過 painter 畫，網頁用 SVG、小工具用 Scriptable DrawContext） ─────────────────────────
// 依 Apple HIG：widget 邊距 16pt、文字最小 11pt、不用細字重、≤17pt 文字對比 ≥ 4.5:1、深色模式系統色。
// painter 介面：rect(x,y,w,h,{fill,opacity,r,stroke,strokeWidth,strokeOpacity})、text(x,y,s,{size,fill,weight,anchor,tabular,live＝計時文字的起點／終點})、
//               line(x1,y1,x2,y2,{stroke,width})、circle(cx,cy,r,{fill})、bar(x,y,w,h,baseColor,runs,runColor)、
//               hatch(x,y,w,h,color,{opacity,clip:{x,y,w,h,r}})＝斜線（忙碌）
// 只用實心圖形、線、文字加透明度：Scriptable 的 DrawContext 沒有漸層、裁切、模糊，兩邊才畫得一樣。
// 顏色一律 6 碼 hex。

// 風格：每個人各自選，只影響自己的手機與小工具。文字色都通過 ≥ 4.5:1（見 tests/layout.test.mjs）。
// palette＝這個風格建議的 [甲, 乙] 顏色；overlap／line＝建議的共同時光色與掃描線色。
// 狀態色（網頁與小工具共用同一張表，第 6 輪）：一個顏色只代表一件事——
//   free＝「醒著」（灰：只是照作息醒著，不是「有空找你」）；go＝綠，只給「可以打給我」「現在就能聊」；
//   busy＝橘「忙到／上班中／晚點回」；focus＝indigo「勿擾」（iOS 勿擾月亮的顏色；深色用較亮的 #7D7AFF 才有 4.5:1）；
//   quick＝藍「起床了／到家了」；heart＝♥ 一律粉紅（是誰傳的交給前面的圓點）。
// page／surface／surface2＝網頁的頁面底色、卡片、卡片裡的格子（風格整頁套用，不只小工具卡片）。
// tint＝可以點的字（例如「分享邀請連結」）；mono＝極簡風格畫的時候不用兩人存的顏色：自己灰、對方白，畫面上只剩狀態字有顏色。
const DARK_STATUS = { free: '#8E8E93', go: '#30D158', busy: '#FF9F0A', focus: '#7D7AFF', quick: '#5AC8FA', heart: '#FF375F' };
export const THEMES = {
  night:  { name: '夜色', page: 'dark',  bg: '#1C1C1E', label: '#FFFFFF', secondary: '#98989F', tick: '#AEAEB2', dim: '#8E8E93', ...DARK_STATUS, tint: '#0A84FF',
            pageBg: '#000000', surface: '#1C1C1E', surface2: '#2C2C2E',
            palette: [{ awake: '#0091FF', sleepColor: '#1B3A5C' }, { awake: '#FF375F', sleepColor: '#5A2433' }], overlap: '#FFD600', line: '#FFFFFF' },
  day:    { name: '日光', page: 'light', bg: '#FFFFFF', label: '#000000', secondary: '#6C6C70', tick: '#636366', dim: '#6C6C70',
            free: '#6C6C70', go: '#208038', busy: '#C93400', focus: '#5856D6', quick: '#0071A4', heart: '#FF2D55', tint: '#0066CC',
            pageBg: '#F2F2F7', surface: '#FFFFFF', surface2: '#E5E5EA',
            palette: [{ awake: '#0088FF', sleepColor: '#C4DFFF' }, { awake: '#FF2D55', sleepColor: '#FFCCD6' }], overlap: '#FFCC00', line: '#1C1C1E' },
  dusk:   { name: '暮光', page: 'dark',  bg: '#1E1A2E', label: '#FFFFFF', secondary: '#A39FBD', tick: '#B8B4D4', dim: '#9A95B6', ...DARK_STATUS, free: '#9A95B6', tint: '#0A84FF',
            pageBg: '#0E0C16', surface: '#1E1A2E', surface2: '#2C2742',
            palette: [{ awake: '#6D7CFF', sleepColor: '#2D3166' }, { awake: '#FF9230', sleepColor: '#5C3A1C' }], overlap: '#00DAC3', line: '#FFFFFF' },
  forest: { name: '森林', page: 'dark',  bg: '#13201A', label: '#FFFFFF', secondary: '#9BAFA2', tick: '#B1C3B7', dim: '#93A89B', ...DARK_STATUS, free: '#93A89B', tint: '#0A84FF',
            pageBg: '#08100C', surface: '#13201A', surface2: '#1F3028',
            palette: [{ awake: '#66D4CF', sleepColor: '#1E4744' }, { awake: '#FFD600', sleepColor: '#4F4512' }], overlap: '#64D2FF', line: '#FFFFFF' },
  mono:   { name: '極簡', page: 'dark',  bg: '#000000', label: '#FFFFFF', secondary: '#98989F', tick: '#AEAEB2', dim: '#8E8E93', ...DARK_STATUS, tint: '#FFFFFF',
            pageBg: '#000000', surface: '#1C1C1E', surface2: '#2C2C2E',
            palette: [{ awake: '#8E8E93', sleepColor: '#2C2C2E' }, { awake: '#FFFFFF', sleepColor: '#3A3A3C' }], overlap: '#FFFFFF', line: '#FFFFFF',
            mono: { mine: { awake: '#8E8E93', sleepColor: '#2C2C2E' }, them: { awake: '#FFFFFF', sleepColor: '#3A3A3C' } } },
};
export const THEME = THEMES.night;
export const themeOf = p => THEMES[p && p.theme] || THEMES.night;
export const HATCH = { width: 2, pitch: 5 };       // 忙碌斜線：線寬、間距（垂直距離），網頁與小工具共用
export const SIZE = { w: 338, h: 158, m: 16 };   // 中型 widget；內容區 16..322 × 16..142
export const FRESH_MS = 30 * MIN;                // 30 分鐘內的訊息算「新的」：名字前面多一顆身分色小圓點
const M = SIZE.m, R = SIZE.w - SIZE.m, B = SIZE.h - SIZE.m;
const WD = { Sun: '週日', Mon: '週一', Tue: '週二', Wed: '週三', Thu: '週四', Fri: '週五', Sat: '週六' };

const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
/** WCAG 對比度 */
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** 混色：a 混進 t 比例的 b（hex） */
export const mixHex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
  .toString(16).padStart(2, '0')).join('').toUpperCase();
/** 淺色底上的共同時光外框色：先混 35% 黑（#FFD600 → #A68B00），還不到 3:1 就再加深；使用者自己選的顏色也適用 */
export function frameColorOn(color, bg) {
  let t = .35, c = mixHex(color, '#000000', t);
  while (contrast(c, bg) < 3 && t < .9) { t += .05; c = mixHex(color, '#000000', t); }
  return c;
}

/** 把字串切成「看起來的一個字」（grapheme）：國旗（兩個區域指示符）、ZWJ 組合 emoji、膚色、變體選擇符、組合記號不會被拆開。
 *  有 Intl.Segmenter 就用它；Scriptable（JSC）舊版沒有時，用下面的簡易規則。 */
const SEG = typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh-Hant', { granularity: 'grapheme' }) : null;
const isRI = c => c >= 0x1F1E6 && c <= 0x1F1FF;
const isExt = c => c === 0x200D || (c >= 0xFE00 && c <= 0xFE0F) || (c >= 0x1F3FB && c <= 0x1F3FF) || (c >= 0x0300 && c <= 0x036F) || (c >= 0xE0020 && c <= 0xE007F) || c === 0x20E3;
const SIMPLE = /[\u0300-\u036F\u200D\u20E3\uFE00-\uFE0F\uD800-\uDFFF]/;   // 沒有這些字元時，一個 code point 就是一個字（快路徑）
export function graphemes(s) {
  s = String(s);
  if (!SIMPLE.test(s)) return [...s];
  if (SEG) { const out = []; for (const g of SEG.segment(s)) out.push(g.segment); return out; }
  return basicGraphemes(s);
}
/** 沒有 Intl.Segmenter 時的簡易切法（也拿來測試） */
export function basicGraphemes(s) {
  const out = [];
  let prevZwj = false;
  for (const ch of String(s)) {
    const c = ch.codePointAt(0), last = out.length - 1;
    if (last >= 0 && (isExt(c) || prevZwj)) out[last] += ch;
    else if (last >= 0 && isRI(c) && [...out[last]].length === 1 && isRI(out[last].codePointAt(0))) out[last] += ch;
    else out.push(ch);
    prevZwj = c === 0x200D;
  }
  return out;
}
/** 字數（以看起來的字算）；60 字上限、名字 20 字上限都用這個 */
export const glen = s => graphemes(s).length;

/** 估算文字寬度（系統字型）：中日韓與 emoji 約 1em、數字 0.6em、其他拉丁字 0.55em（一個 grapheme 算一個字） */
export function textW(s, size, weight) {
  let w = 0;
  for (const g of graphemes(s)) {
    const ch = g, c = ch.codePointAt(0);
    w += c >= 0x2E80 ? 1 : /^[0-9]/.test(ch) ? 0.6 : /^[:.,·]/.test(ch) ? 0.3 : ch === ' ' ? 0.28 : 0.56;
  }
  return w * size * (weight === 'bold' || weight === 'heavy' ? 1.05 : weight === 'semibold' ? 1.02 : 1);
}
/** 超過寬度就截斷加「…」（以 grapheme 為單位，國旗、組合 emoji 不會被切成半個） */
export function fit(s, maxW, size, weight) {
  s = String(s);
  if (textW(s, size, weight) <= maxW) return s;
  const cs = graphemes(s);
  while (cs.length && textW(cs.join('') + '…', size, weight) > maxW) cs.pop();
  return cs.join('') + '…';
}
/** 「6 小時 21 分」／「21 分鐘」 */
export function durZh(ms) {
  if (ms == null) return '—';
  const m = Math.max(0, Math.round(ms / MIN)), h = Math.floor(m / 60), r = m % 60;
  if (!h) return tr('{m} 分鐘', { m: r });
  return r ? tr('{h} 小時 {m} 分', { h, m: r }) : tr('{h} 小時', { h });
}
/** 倒數計時字串，格式跟 iOS 計時文字一樣：1 小時以上 H:MM:SS，以下 M:SS */
export const durTimer = ms => {
  if (ms == null) return '—';
  const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
};

// 一鍵狀態的顏色：可以打給我＝綠（go，唯一跟「現在就能聊」共用綠色的）、晚點回／在忙＝忙碌的橘、要睡了＝灰、起床了／到家了＝藍
export const QUICK_COLOR = { call: 'go', later: 'busy', busy: 'busy', sleep: 'secondary', up: 'quick', home: 'quick' };
/** 一個人現在的狀態字，優先順序：勿擾（專注模式）＞一鍵狀態＞忙到 HH:MM（行事曆，當地時間）＞通常在睡＞醒著
 *  用字要誠實：「醒著」只代表照作息醒著、行事曆上沒排事，不是「有空找你」；「通常在睡」是照設定的作息算的，不是真的在睡 */
export function personStatus(p, t, th = THEME) {
  if (!p.tz) return { k: 'none', text: tr('尚未加入'), color: th.secondary };
  if (focusOn(p, t)) return { k: 'focus', text: tr('勿擾'), color: th.focus };
  const q = activeStatus(p, t);
  if (q) return { k: 'quick', key: q.k, text: tr(STATUS_TEXT[q.k]), color: th[QUICK_COLOR[q.k]], until: q.until };
  const be = busyEnd(p, t);
  if (be != null) return { k: 'busy', text: tr('忙到 {time}', { time: hhmm(local(tzOf(p), be)) }), color: th.busy, until: be };
  if (workingAt(p, t)) return { k: 'work', text: tr('上班中'), color: th.busy };
  if (sleepingAt(p, t)) return { k: 'sleep', text: tr('通常在睡'), color: th.secondary };
  return { k: 'free', text: tr('醒著'), color: th.free };
}

// ───────────── 精簡版：聯絡對方（聊天交給 LINE／WhatsApp／FaceTime／電話） ─────────────
// 方式與號碼只存在這支手機（不上傳）。line：打開 LINE 的聊天列表（LINE 不能用網址直接指定某個聊天室）
export const CONTACT_KINDS = { line: 'LINE', whatsapp: 'WhatsApp', facetime: 'FaceTime', tel: '電話' };
// 小工具右下「今天共…」：長到短三種說法，放得下哪個用哪個（core 的 footer 會挑）
const totalNote = ms => { const d = durZh(ms), h = Math.round(ms / 1800e3) / 2; return tr('今天共 {d}｜今天 {d}｜今天 {h} 小時', { d, h }); };   // 一定留「今天」：跟「下一段共 1 小時」才分得出來
// LINE 不開放用網址打開某個好友的聊天室（官方只給官方帳號用）：
//   有填他的個人連結（https://line.me/ti/p/…）→ 打開他的個人頁，再按一下「聊天」
//   沒填 → 打開「分享給…」並先打好訊息（msg），他通常排在最近聯絡的第一個
export const LINE_LINK = /^https:\/\/line\.me\/(R\/)?ti\/p\/[\w~@%.-]{2,80}$/;
export function contactUrl(c, msg = '') {
  if (!c || !CONTACT_KINDS[c.k]) return '';
  if (c.k === 'line') { const v = String(c.v || '').trim(); return LINE_LINK.test(v) ? v : 'https://line.me/R/share?text=' + encodeURIComponent(msg || tr('在嗎？')); }
  const v = String(c.v || '').trim().replace(/[\s()-]/g, '');
  if (c.k === 'facetime') return /^(\+?\d{6,15}|[^@\s]+@[^@\s]+\.[^@\s]+)$/.test(v) ? 'facetime:' + v : '';
  if (!/^\+?\d{6,15}$/.test(v)) return '';
  return c.k === 'whatsapp' ? 'https://wa.me/' + v.replace(/^\+/, '') : 'tel:' + v;
}
/** 「聯絡」先打好的那句話：「在嗎？看到你那邊 21:24」（對方還沒加入就只寫「在嗎？」） */
export function contactMsg(p, t) { return p && p.tz ? tr('在嗎？看到你那邊 {time}', { time: hhmm(local(tzOf(p), t)) }) : tr('在嗎？'); }
// 按「聯絡」前提醒一下：對方在睡／勿擾／忙／上班時回一句話（null＝現在找他沒問題）
export function contactNudge(p, t) {
  const st = personStatus(p, t), at = hhmm(local(tzOf(p), t));
  if (st.k === 'sleep') return cjkSpace(tr('{name}那邊 {time}，通常在睡', { name: p.name, time: at }));
  if (st.k === 'focus') return cjkSpace(tr('{name}開了勿擾', { name: p.name }));
  if (st.k === 'busy') return cjkSpace(tr('{name}忙到 {time}', { name: p.name, time: hhmm(local(tzOf(p), st.until)) }));
  if (st.k === 'work') return cjkSpace(tr('{name}上班中（那邊 {time}）', { name: p.name, time: at }));
  if (st.k === 'quick' && st.key !== 'call') return cjkSpace(tr('{name}：{status}', { name: p.name, status: st.text }));
  return null;
}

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

// A「一整天」：視窗＝自己當地 00:00–24:00，掃描線從左走到右。
// 左欄：名字 T+11、時鐘 T+32（對方 18pt、自己 15pt 次要色）、狀態 T+46；右欄長條 T+20..32、刻度 T+46。
function variantA(P, state, order, t, opts) {
  const { TH } = opts, k = kit(P, state, t, opts), me = state.people[order[0]];
  const t0 = dayStart(tzOf(me), t), tl = timeline(state, t0, DAY), st = status(state, t);
  const X = 104, W = R - X, T = [16, 72], BH = 12, BY = 20, nowX = X + (t - t0) / DAY * W;
  // 共同時光框：從上面長條頂端 −4 到下面長條底端 +4（只在右欄，不會框到名字）
  const edges = !st.joined ? [] : st.until == null && st.fallback
    ? k.overlapFrame(tl.awake, X, W, T[0] + BY - 4, T[1] + BY + BH + 4, true, null, 4, BH)
    : k.overlapFrame(tl.overlap, X, W, T[0] + BY - 4, T[1] + BY + BH + 4, false, st.inOverlap ? nowX : null, 4, BH);
  order.forEach((pi, r) => {
    const y = T[r], { st: ps, name, awake } = k.person(pi), mine = r === 0;
    const { cityLeft: city } = k.nameTag(M, y + 11, awake, name, X - M - 6, pi);
    k.clockText(M, y + 32, pi, 18);                                   // 兩個時鐘一樣大（Eason：大小不一要統一）；主角靠顏色分：自己的是次要灰
    const sx = k.statusTag(M, y + 46, ps, X - M - 6);
    if (city) { const c = `· ${city}`; if (sx + 4 + textW(c, 11) <= X - 6) P.text(sx + 4, y + 46, c, { size: 11, fill: TH.secondary }); }
    k.personBar(pi, X, y + BY, W, BH, tl, nowX);
    k.ticks(tl, pi, X, W, y + 46, 6, true, nowX, r === 0 ? edges : []);
  });
  // 對方還沒加入：現在線只畫到自己那條，不穿過「等 Blaire 加入」那行字
  k.playhead(nowX, T[0] + BY - 4, st.joined ? T[1] + BY + BH + 4 : T[0] + BY + BH + 4);
  order.forEach((pi, r) => k.skyMark(nowX, T[r] + BY + BH / 2, pi, X, W));
  k.footer(order, st, tl, totalNote(k.todayTotal(tl)));
}

// B「以現在為中心」：視窗＝現在前後 12 小時，掃描線固定在正中央（中線本身就是「現在」）。
// 每列：名字＋狀態（左）、時鐘（右）T+12；長條 T+19..31；刻度 T+45。共同時光框各自框住自己那條長條，不會框到第二列的名字。
function variantB(P, state, order, t, opts) {
  const { TH } = opts, k = kit(P, state, t, opts);
  // 取樣對齊 5 分鐘，多取一格再換算回「現在 ±12h」的比例，長條才會平順地每秒捲動
  const t0 = t - DAY / 2, ta = Math.floor(t0 / STEP) * STEP, span = DAY + STEP, off = t0 - ta;
  const tl = timeline(state, ta, span), st = status(state, t);
  const X = M, W = R - M, T = [16, 70], BH = 12, BY = 19, cx = X + W / 2;
  const fx = f => (f * span - off) / DAY;
  const sh = runs => runs.map(([a, b]) => [Math.max(0, fx(a)), Math.min(1, fx(b))]).filter(([a, b]) => b > a);
  const tlS = { sleep: tl.sleep.map(sh), busy: tl.busy.map(sh), work: tl.work.map(sh), overlap: sh(tl.overlap), awake: sh(tl.awake), ticks: tl.ticks.map(r => r.map(o => ({ ...o, x: fx(o.x) }))) };
  const dim = st.until == null && !!st.fallback;
  order.forEach((pi, r) => {
    const y = T[r], { st: ps, name, awake } = k.person(pi);
    const edges = st.joined ? k.overlapFrame(dim ? tlS.awake : tlS.overlap, X, W, y + BY - 3, y + BY + BH + 3, dim, st.inOverlap ? cx : null, 3, BH) : [];
    const tw = textW('00:00:00', 15, 'semibold');                     // 預留最寬的寬度，跳秒時不會撞到旁邊
    k.clockText(R, y + 12, pi, 15, { anchor: 'end' });
    const room = cx - 8 - X;                                          // 名字＋狀態不越過中間的掃描線
    const { right: nx } = k.nameTag(X, y + 12, awake, name, Math.max(40, room - k.statusW(ps) - 8), pi);
    k.statusTag(nx + 8, y + 12, ps, Math.min(room - (nx + 8 - X), R - tw - 8 - nx - 8));
    k.personBar(pi, X, y + BY, W, BH, tlS, cx);
    k.ticks(tlS, pi, X, W, y + 45, 6, false, cx, edges);
  });
  k.playhead(cx, T[0] + BY - 3, st.joined ? T[1] + BY + BH + 3 : T[0] + BY + BH + 3);
  order.forEach((pi, r) => k.skyMark(cx, T[r] + BY + BH / 2, pi, X, W));
  k.footer(order, st, timeline(state, dayStart(tzOf(state.people[order[0]]), t), DAY), totalNote(k.todayTotal(timeline(state, dayStart(tzOf(state.people[order[0]]), t), DAY))));
}

// C「大字倒數」：左邊大字倒數卡，右邊兩條長條（現在−4h～+20h），每列：名字＋狀態／時鐘、長條、共同時光細膠囊、訊息。
function variantC(P, state, order, t, opts) {
  const { TH } = opts, k = kit(P, state, t, opts);
  const t0 = Math.floor((t - 4 * H) / STEP) * STEP, tl = timeline(state, t0, DAY), st = status(state, t);
  const TW = 112, X = M + TW + 12, W = R - X, T = [16, 80], BH = 12, light = k.light;
  const now = st.joined && st.until != null && st.inOverlap;
  // 左：倒數卡（中性底；正在共同時光時加 1.5pt 外框）
  P.rect(M, M, TW, B - M, { r: 12, fill: TH.label, opacity: light ? .05 : .08,
    ...(now ? { stroke: k.frame, strokeWidth: 1.5, strokeOpacity: 1 } : {}) });
  P.circle(M + 16, M + 16, 4, { fill: now ? TH.go : k.ov });
  P.text(M + 24, M + 20, now ? tr('現在就能聊') : tr('共同時光'), { size: 12, fill: now ? TH.go : TH.label, weight: 'semibold' });
  const dayTl = timeline(state, dayStart(tzOf(state.people[order[0]]), t), DAY);
  let foot = (opts.note || '').split('｜')[0];
  if (!st.joined) {
    P.text(M + 12, M + 58, tr('等對方'), { size: 22, fill: TH.label, weight: 'bold' });
    P.text(M + 12, M + 80, tr('加入後開始倒數'), { size: 12, fill: TH.tick });
  } else if (st.until == null && st.fallback) {                      // 醒著的時間都有行程：寫清楚「醒著幾小時、但都有事」
    const hrs = Math.round(dayTl.awake.reduce((a, [p, q]) => a + (q - p), 0) * 24 * 2) / 2;
    P.text(M + 12, M + 58, hrs ? `${hrs}h` : '—', { size: 26, fill: TH.label, weight: 'bold', tabular: true });
    P.text(M + 12, M + 80, tr('兩人都醒著'), { size: 12, fill: TH.tick });
    P.text(M + 12, M + 96, tr('但都排了行程'), { size: 12, fill: TH.tick });
  } else if (st.until == null) {
    P.text(M + 12, M + 58, '—', { size: 26, fill: TH.label, weight: 'bold' });
    P.text(M + 12, M + 80, tr('近兩天沒有'), { size: 12, fill: TH.tick });
  } else {
    const hero = durTimer(st.until), hs = [30, 26, 22, 20].find(z => textW(hero, z, 'bold') <= TW - 24) || 20;
    P.text(M + 12, M + 60, hero, { size: hs, fill: now ? TH.go : TH.label, weight: 'bold', tabular: true, live: t + st.until });
    // 「後開始 · 19:30」：絕對時間（自己的當地時間），小工具很久沒重畫時也看得懂
    P.text(M + 12, M + 80, tr(now ? '後結束 · {time}' : '後開始 · {time}', { time: hhmm(local(tzOf(state.people[order[0]]), t + st.until)) }), { size: 12, fill: TH.tick, tabular: true });
    if (!foot) foot = tr('今天 {h} 小時', { h: Math.round(k.todayTotal(dayTl) / H * 10) / 10 });
  }
  if (foot) P.text(M + 12, B - 10, fit(foot, TW - 24, 11), { size: 11, fill: TH.tick });
  // 右：兩列
  const nowX = X + (t - t0) / DAY * W, dim = st.until == null && !!st.fallback;
  const tw = textW('00:00:00', 13, 'semibold');
  order.forEach((pi, r) => {
    const y = T[r], { p, st: ps, name, awake } = k.person(pi);
    k.clockText(R, y + 11, pi, 13, { anchor: 'end' });
    const room = W - tw - 8;
    const nameRoom = room - k.statusW(ps, true) - 6;
    // 名字和狀態擠不下時，借用空著的訊息列。
    const below = nameRoom < 12 + textW(name, 12, 'semibold') && !widgetMsg(p, t) && !pingLine(p, t);
    const { right: nx } = k.nameTag(X, y + 11, awake, name, below ? room : Math.max(36, nameRoom), pi);
    if (below) k.statusTag(X, y + 51, ps, W);
    else k.statusTag(nx + 6, y + 11, ps, X + room - nx - 6);
    k.personBar(pi, X, y + 17, W, BH, tl, nowX);
    if (st.joined) for (const [a, b] of dim ? tl.awake : tl.overlap) {   // 共同時光：長條正下方一條 3pt 細膠囊（都有行程時是虛線）
      const x1 = X + a * W, x2 = X + b * W;
      if (x2 - x1 < 2) continue;
      if (dim) k.dashedLine(x1, y + 32, x2 - x1, k.frame, light ? 1 : .8);
      else P.rect(x1, y + 32, x2 - x1, 3, { r: 1.5, fill: k.frame });
    }
    if (k.person(pi).joined) { k.playhead(nowX, y + 14, y + 37); k.skyMark(nowX, y + 17 + BH / 2, pi, X, W); }
    const msg = widgetMsg(p, t);
    if (pingLine(p, t)) k.pingTag(X, y + 51, p, W, 12, 'start');     // ♥ 比訊息新：先顯示「Blaire：♥ 晚安」
    else if (msg) {                                                   // 6 小時內的訊息靠左、「3 小時前」靠右；只截訊息，時間不截
      const age = msgAge(p, t), aw = age ? textW(age, 11) + 8 : 0;
      if (age) P.text(R, y + 51, age, { size: 11, fill: TH.secondary, anchor: 'end' });
      P.text(X, y + 51, fit(msg, W - aw, 12), { size: 12, fill: TH.label });
    }
  });
}

// name＝設定頁上的名字（id 不變：A／B／C 存在伺服器、小工具的 &v= 也用它）
export const VARIANTS = {
  A: { name: '一整天', render: variantA },
  B: { name: '以現在為中心', render: variantB },
  C: { name: '大字倒數', render: variantC },
};

/** 一句話描述整張卡（給 VoiceOver 唸）：「Blaire 2 點 05 分，通常在睡；你 15 點 05 分，忙到 16:00；距離共同時光 4 小時 54 分」 */
export function describe(state, order, t) {
  state = liveState(state, t);
  const st = status(state, t);
  const say = (p, who) => {
    if (!p.tz) return tr('{name}還沒加入', { name: p.name });
    const lt = local(tzOf(p), t);
    return tr('{name} {h} 點 {m} 分，{status}', { name: who || p.name, h: lt.h, m: String(lt.m).padStart(2, '0'), status: personStatus(p, t).text });
  };
  return [say(state.people[order[1]]), say(state.people[order[0]], tr('你')),
    !st.joined ? tr('等對方加入') : st.until == null ? (st.fallback ? tr('醒著的時間都有行程') : tr('近兩天沒有共同時光'))
      : st.inOverlap ? tr('現在就能聊，共同時光還剩 {d}', { d: durZh(st.until) }) : tr('距離共同時光 {d}', { d: durZh(st.until) })].join(tr('；'));
}

/** 是不是在 LINE、Facebook、Instagram、Messenger、微信裡開的網頁（這些 App 內建的瀏覽器不能「加入主畫面」） */
/** Android 手機（目前不支援，首頁上方說清楚）；iPad 的「要求桌面版網站」不會被當成 Android */
export const isAndroid = ua => /\bAndroid\b/i.test(String(ua || ''));
export const inAppBrowser = ua => /\bLine\/|FBAN|FBAV|FB_IAB|Instagram|Messenger|MicroMessenger/i.test(String(ua || ''));

/** 用任一 painter 畫出 338×158 的 widget；order＝[自己, 對方]；opts.note＝取代右下文字（例如「離線」） */
// 各尺寸都使用同一套時間與狀態計算。Scriptable 在背景上疊原生計時文字。
export const FAMILY_SIZE = {
  small: [158, 158], medium: [338, 158], large: [338, 354],
  accessoryCircular: [72, 72], accessoryRectangular: [160, 72],
};

function agenda(P, state, order, t, th) {
  const w = overlapWindows(state, t, 48 * H, 3);
  const label = !w.joined ? tr('尚未加入') : !w.list.length ? tr('近兩天沒有共同時光') :
    w.kind === 'awake' ? tr('醒著的時間都有行程') : tr('接下來的共同時光');
  P.rect(16, 158, 306, 1, { fill: th.secondary, opacity: .25 });
  P.text(16, 182, label, { size: 14, weight: 'semibold', fill: th.label });
  w.list.forEach((win, i) => {
    const y = 208 + 54 * i;
    const accent = win.now ? th.go : th.secondary;
    P.rect(16, y - 12, 3, 33, { r: 1.5, fill: accent });
    const when = win.now ? tr('進行中') : tr('{d}後', { d: durZh(win.start - t) });
    P.text(322, y, fit(when, 104, 12), { size: 12, fill: accent, anchor: 'end' });
    order.forEach((pi, row) => {
      const a = win.local[pi], fill = row ? th.tick : th.label;
      P.text(28, y + row * 19, fit(state.people[pi].name, 66, 12), { size: 12, fill });
      P.text(96, y + row * 19, a.from + '–' + a.to + (a.day > 0 ? ' +' + a.day : ''), { size: 13, tabular: true, fill });
    });
  });
}

export function renderCompact(P, state, order, t, family, opts = {}) {
  const me = order[0], th = themeOf(state.people[me]), other = state.people[order[1]];
  const st = status(state, t), white = '#FFFFFF';
  const [width, height] = FAMILY_SIZE[family];
  if (family === 'accessoryCircular') {
    const active = st.joined && st.until != null;
    const fraction = active ? Math.max(0, 1 - st.until / DAY) : 0;
    for (let i = 0; i < 64; i++) {
      const a = i * Math.PI / 32;
      P.circle(36 + 30 * Math.sin(a), 36 - 30 * Math.cos(a), st.inOverlap ? 2.7 : 1.8, { fill: white, opacity: i / 64 < fraction ? 1 : .23 });
    }
    const n = !active ? '—' : st.until >= H ? Math.ceil(st.until / H) + 'h' : Math.ceil(st.until / MIN) + 'm';
    P.text(36, 42, n, { size: 18, weight: 'bold', anchor: 'middle', fill: white });
    return P;
  }
  const small = family === 'small';
  if (small && !opts.glass) P.rect(0, 0, width, height, { fill: th.bg });
  const start = Math.floor(t / STEP) * STEP - 6 * H;
  const tl = timeline(state, start, 12 * H), nowX = (t - start) / (12 * H);
  const kitOpts = { me, TH: th, FX: 'off' };
  const k = kit(P, state, t, kitOpts);
  if (small && opts.rings) {
    const day = timeline(state, start - 6 * H, DAY);
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30, f = (i / 60 + .5) % 1;
      order.forEach((pi, j) => {
        const c = k.person(pi), r = 19 - j * 6;
        const asleep = day.sleep[pi].some(([a,b]) => f >= a && f < b);
        P.circle(119 + r * Math.sin(a), 39 - r * Math.cos(a), 1.7, { fill: c.joined && !asleep ? c.awake : c.sleepColor });
      });
      if (st.joined && day.overlap.some(([x,y]) => f >= x && f < y))
        P.circle(119 + 23 * Math.sin(a), 39 - 23 * Math.cos(a), 1, { fill: k.frame });
    }
    P.circle(119, 20, 3, { fill: th.label });
  } else {
    const x = small ? 16 : 2, y = small ? 77 : 57, w = width - 2 * x, h = small ? 6 : 4;
    order.forEach((pi, j) => {
      const top = y + j * (h + 4);
      const c = k.person(pi);
      P.rect(x, top, w, h, { fill: small ? c.awake : white, r: h / 2, opacity: c.joined ? 1 : .2 });
      if (!c.joined) return;
      for (const [a,b] of tl.sleep[pi]) P.rect(x + a*w, top, (b-a)*w, h, { fill: small ? c.sleepColor : '#555555', r: 1 });
    });
    if (st.joined) for (const [a,b] of tl.overlap)
      P.rect(x + a*w, y - 2, (b-a)*w, h*2 + 8, { stroke: small ? k.frame : white, r: 3 });
    P.rect(x + w*nowX - 1, y - 3, 2, h*2 + 10, { fill: small ? th.label : white, r: 1 });
  }
  if (opts.backgroundOnly) return P;
  const color = small ? th.label : white, muted = small ? th.tick : white;
  const text = (x,y,s,size,fill=color) => P.text(x,y,s,{ size, fill, weight: 'semibold' });
  const count = st.until == null ? '—' : durTimer(st.until);
  const label = !st.joined ? tr('等對方') : st.inOverlap ? tr('共同時光中') : tr('共同時光');
  if (small) {
    text(16, 27, fit(label, opts.rings ? 74 : 126, 12), 12);
    text(16, 55, count, opts.rings ? 17 : 26);
    if (st.until != null) text(16, 70, tr(st.inOverlap ? '後結束 · {time}' : '後開始 · {time}', { time: hhmm(local(tzOf(state.people[me]), t + st.until)) }), 11, muted);
  } else {
    text(2, 14, fit(label, 82, 12), 12);
    text(90, 14, count, 13);
  }
  const ps = personStatus(other, t, th);
  text(small ? 16 : 2, small ? 110 : 31, fit(other.name, 60, 12) + ' · ' + (other.tz ? hhmm(local(tzOf(other),t)) : '—'), 12);
  text(small ? 16 : 2, small ? 127 : 47, (ps.k === 'focus' ? '☾ ' : '') + ps.text, 11, small ? ps.color : white);
  const msg = pingLine(other,t) || widgetMsg(other,t);
  if (small && msg) text(16, 142, fit(msg,126,11),11,msg.includes('♥') ? th.heart : muted);
  return P;
}

export function previewFamily(state, order, t, family, opts = {}) {
  const [w,h] = FAMILY_SIZE[family], p = svgPainter();
  if (family === 'large' || family === 'medium') renderWith(p,state,undefined,order,t,{ ...opts, family });
  else renderCompact(p,liveState(state,t),order,t,family,opts);
  return p.svg(describe(state,order,t),w,h);
}

export function renderWith(P, state, variant, order, t, opts = {}) {
  const me = state.people[order[0]];
  let TH = opts.theme ? (THEMES[opts.theme] || THEME) : themeOf(me);
  if (opts.glass) TH = { ...TH, bg: opts.glass.bg, ...GLASS_TEXT[TH.page === 'light' ? 'light' : 'dark'] };
  const FX = BAR_FX[opts.barFx] ? opts.barFx : barFxOf(me);              // 看的人選的光效（兩條長條一起）                // 毛玻璃：底圖由小工具自己先畫；墊底色的小區塊用玻璃的平均色
  state = liveState(state, t);                                      // 超過一天沒更新的行事曆不算
  if (!opts.glass) P.rect(0, 0, SIZE.w, opts.family === 'large' ? 354 : SIZE.h, { fill: TH.bg });   // 底色由風格決定
  (VARIANTS[variant || me.variant] ?? VARIANTS.A).render(P, state, order, t, { ...opts, me: order[0], TH, FX });
  if (opts.family === 'large') agenda(P, state, order, t, TH);
  return P;
}

// ───────────────────────── 毛玻璃背景（透明小工具，v1.2.0-dev.6） ─────────────────────────
// 小工具本身做不出「真的」模糊（iOS 不給第三方小工具看到桌布）。做法：使用者截一張空白主畫面 → 裁出小工具背後那一塊 →
// 模糊（Scriptable 的 WebView canvas）→ 存起來；每次畫小工具時：模糊桌布 → 依亮度調整濃淡的玻璃色 → 亮邊 → 內容。
// 每款 iPhone 主畫面上小工具的位置（截圖像素，依截圖高度查）：出自 Maxwell Zeryck 的 mz_invisible_widget.js
// （https://gist.github.com/mzeryck/3a97ccd1e059b3afa3c6666d27a496c9，MIT License，Copyright (c) 2024 Maxwell Zeryck）。
// small＝小型的邊長；medium＝中型的寬；large＝大型的高；left/right＝左右欄的 x；top/middle/bottom＝上中下列的 y。
// text／notext＝主畫面圖示「小（有名字）」／「大（沒有名字）」；2436 的 x／mini＝iPhone X、XS、11 Pro／12 mini、13 mini
const PZ = (small, medium, large, left, right, top, middle, bottom) => ({ small, medium, large, left, right, top, middle, bottom });
export const PHONE_SIZES = {
  2868: { name: '16 Pro Max', text: PZ(510, 1092, 1146, 114, 696, 276, 912, 1548), notext: PZ(530, 1138, 1136, 91, 699, 276, 882, 1488) },
  2796: { name: '16 Plus、15 Plus、15 Pro Max、14 Pro Max', text: PZ(510, 1092, 1146, 98, 681, 252, 888, 1524), notext: PZ(530, 1139, 1136, 75, 684, 252, 858, 1464) },
  2622: { name: '16 Pro', text: PZ(486, 1032, 1098, 87, 633, 261, 872, 1485), notext: PZ(495, 1037, 1035, 84, 626, 270, 810, 1350) },
  2556: { name: '16、15、15 Pro、14 Pro', text: PZ(474, 1017, 1062, 81, 624, 240, 828, 1416), notext: PZ(495, 1047, 1047, 66, 618, 243, 795, 1347) },
  1334: { name: 'SE（第 2、3 代）', text: PZ(296, 642, 648, 54, 400, 60, 412, 764), notext: PZ(309, 667, 667, 41, 399, 67, 425, 783) },
  2778: { name: '14 Plus、13 Pro Max、12 Pro Max', all: PZ(510, 1092, 1146, 96, 678, 246, 882, 1518) },
  2688: { name: '11 Pro Max、XS Max', all: PZ(507, 1080, 1137, 81, 654, 228, 858, 1488) },
  2532: { name: '14、13、13 Pro、12、12 Pro', all: PZ(474, 1014, 1062, 78, 618, 231, 819, 1407) },
  2436: { name: 'X、XS、11 Pro／12 mini、13 mini', x: PZ(465, 987, 1035, 69, 591, 213, 783, 1353), mini: PZ(465, 987, 1035, 69, 591, 231, 801, 1371) },
  1792: { name: '11、XR', all: PZ(338, 720, 758, 55, 437, 159, 579, 999) },
  1624: { name: '11、XR（放大顯示）', all: PZ(310, 658, 690, 46, 394, 142, 522, 902) },
  2208: { name: '6s Plus、7 Plus、8 Plus', all: PZ(471, 1044, 1071, 99, 672, 114, 696, 1278) },
  2001: { name: '6s Plus、7 Plus、8 Plus（放大顯示）', all: PZ(444, 963, 972, 81, 600, 90, 618, 1146) },
  1136: { name: 'SE（第 1 代）', all: PZ(282, 584, 622, 30, 332, 59, 399, 399) },
};
/** 這個截圖高度要再問哪一種（'text'/'notext' 圖示大小、'x'/'mini' 機型）；不用問回傳 null；不支援的高度回傳 undefined */
export const glassVariants = h => { const e = PHONE_SIZES[h]; return !e ? undefined : e.all ? null : Object.keys(e).filter(k => k !== 'name'); };
/** 小工具在截圖上的位置：family＝small/medium/large；pos＝medium、large：top/middle/bottom，small：'top left'…'bottom right' */
export function glassCrop(h, family, pos, variant) {
  const e = PHONE_SIZES[h];
  if (!e) return null;
  const p = e.all || e[variant] || e[Object.keys(e).find(k => k !== 'name')];
  const [row, col] = String(pos).toLowerCase().split(' ');
  const y = p[family === 'large' && row === 'bottom' ? 'middle' : row];
  if (y == null) return null;
  return { x: family === 'small' ? p[col === 'right' ? 'right' : 'left'] : p.left, y, w: family === 'small' ? p.small : p.medium, h: family === 'large' ? p.large : p.small };
}
/** 玻璃上的字：比實心底色時亮一點／深一點（像 iOS 材質上的 vibrancy），玻璃才能疊淺一點、多透出桌布的顏色 */
export const GLASS_TEXT = {
  dark: { secondary: '#C7C7CC', tick: '#D1D1D6', dim: '#AEAEB2' },
  light: { secondary: '#3C3C43', tick: '#48484A', dim: '#636366' },
};
/** 玻璃要多深：桌布模糊後的平均色 avg，深色風格疊黑、淺色風格疊白，疊到玻璃上的次要字（GLASS_TEXT）對比至少 3:1、主要字 4.5:1。
 *  回傳 { tint: 疊的顏色, alpha, bg: 疊完的平均色（小工具裡「墊底色」的小區塊用這個，跟玻璃融在一起）} */
export function glassTint(avg, light) {
  const tint = light ? '#ffffff' : '#000000', min = light ? .22 : .18;
  const ok = c => light ? lum(c) >= .35 : lum(c) <= .15;
  let a = min;
  while (a < .92 && !ok(mixHex(avg, tint, a))) a = Math.round((a + .02) * 100) / 100;
  return { tint, alpha: a, bg: mixHex(avg, tint, a) };
}

// ───────────────────────── SVG painter（網頁用） ─────────────────────────
/** 四個角各自圓角的矩形（r＝[左上, 右上, 右下, 左下]），用直線＋二次曲線組成；網頁與小工具（DrawContext Path）共用同一組點 */
export function cornerPath(x, y, w, h, r) {
  const [a, b, c, d] = r.map(v => Math.min(v || 0, w / 2, h / 2));
  return [['M', x + a, y], ['L', x + w - b, y], ['Q', x + w, y, x + w, y + b], ['L', x + w, y + h - c], ['Q', x + w, y + h, x + w - c, y + h],
    ['L', x + d, y + h], ['Q', x, y + h, x, y + h - d], ['L', x, y + a], ['Q', x, y, x + a, y], ['Z']];
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const WEIGHT = { semibold: 600, bold: 700, heavy: 800 };

export function svgPainter() {
  const pre = 'p' + Math.random().toString(36).slice(2, 7);
  let out = '', defs = '', uid = 0;
  return {
    rect(x, y, w, h, o = {}) {
      const stroke = o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.strokeWidth ?? 1}" stroke-opacity="${o.strokeOpacity ?? 1}"` : '';
      const paint = ` fill="${o.fill || 'none'}" fill-opacity="${o.opacity ?? 1}"${stroke}`;
      if (Array.isArray(o.r)) out += `<path d="${cornerPath(x, y, w, h, o.r).map(([c, ...v]) => c + v.join(' ')).join('')}"${paint}/>`;
      else out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r || 0}"${paint}/>`;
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
    circle(cx, cy, r, o) { out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${o.fill}"${o.opacity == null ? '' : ` fill-opacity="${o.opacity}"`}/>`; },
    begin(cls) { out += `<g class="${cls}">`; },
    end() { out += '</g>'; },
    // 光帶：裁在這一段醒著的長條裡（含兩端圓角），CSS 讓它從左滑到右（.fx-sheen，相位由 --flow 接續，每秒重畫也不會跳）
    sheen(x, y, w, h, x1, x2, fx) {
      const id = `${pre}s${uid++}`, gid = `${pre}g${uid++}`, bw = Math.min(60, Math.max(24, (x2 - x1) * .35));
      defs += `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/></clipPath>` +
        `<linearGradient id="${gid}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="${fx === 'flow' ? .45 : .7}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
      out += `<g clip-path="url(#${id})"><svg x="${x1}" y="${y}" width="${x2 - x1}" height="${h}" overflow="hidden"><rect class="fx-sheen" style="--fx-w:${(x2 - x1 + bw).toFixed(1)}px" x="${-bw}" y="0" width="${bw}" height="${h}" fill="url(#${gid})"/></svg></g>`;
    },
    bar(x, y, w, h, base, runs, runColor) {
      const id = `${pre}c${uid++}`;
      defs += `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/></clipPath>`;
      out += `<g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${base}"/>` +
        runs.map(([a, b]) => `<rect x="${x + a * w}" y="${y}" width="${(b - a) * w}" height="${h}" fill="${runColor}"/>`).join('') + '</g>';
    },
    // 斜線（忙碌）：45° 條紋（線寬 2、間距 5），裁在 o.clip（長條的圓角形狀）裡
    hatch(x, y, w, h, color, o = {}) {
      const c = o.clip || { x, y, w, h, r: 0 }, cid = `${pre}c${uid++}`, pid = `${pre}p${uid++}`;
      defs += `<clipPath id="${cid}"><rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="${c.r || 0}"/></clipPath>` +
        `<pattern id="${pid}" patternUnits="userSpaceOnUse" width="${HATCH.pitch}" height="${HATCH.pitch}" patternTransform="rotate(45)"><rect width="${HATCH.width}" height="${HATCH.pitch}" fill="${color}"/></pattern>`;
      out += `<g clip-path="url(#${cid})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${pid})" fill-opacity="${o.opacity ?? 1}"/></g>`;
    },
    svg(label = tr('雙時區時間軸'), width = SIZE.w, height = SIZE.h) {
      return `<svg viewBox="0 0 ${width} ${height}" width="100%" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang TC', sans-serif" role="img" aria-label="${esc(label)}"><defs>${defs}</defs>${out}</svg>`;
    },
  };
}

/** 網頁用：整個 widget 的 SVG 字串 */
export function renderWidget(state, variant, order, t, opts) {
  return renderWith(svgPainter(), state, variant, order, t, opts).svg(describe(state, order, t));
}

// ───────────────────────── 網頁用的小工具函式（第 6 輪；純函式，node --test 測得到） ─────────────────────────
/** 字數上限（伺服器算 code point）：一個一個「看起來的字」加進去，超過 n 個 code point 就停——國旗、組合 emoji 不會剩半個 */
export function clampCp(s, n) {
  let out = '', used = 0;
  for (const g of graphemes(s)) { const k = [...g].length; if (used + k > n) break; out += g; used += k; }
  return out;
}
/** 去掉結尾落單的半個國旗（只有一個區域指示符）：送出前用 */
export function dropDangling(s) {
  const g = graphemes(s), last = g[g.length - 1];
  return last && [...last].length === 1 && isRI(last.codePointAt(0)) ? g.slice(0, -1).join('') : String(s);
}
/** 伺服器回的錯誤 → 給人看的一句話（找不到對應的就原樣顯示） */
export function friendlyError(msg) {
  const m = String(msg || '');
  if (/name/.test(m)) return tr('名字不能空白，最多 20 個字');
  if (/入睡和起床時間不能一樣/.test(m)) return tr('入睡和起床時間不能一樣');
  if (/sleepStart|sleepEnd|sleepWeekend|sleepTonight/.test(m)) return tr('時間格式不對（入睡和起床不能一樣）');
  if (/work/.test(m)) return tr('上班時間格式不對（開始和結束不能一樣，至少選一天）');
  if (/msg/.test(m)) return tr('留言最多 60 個字');
  if (/tz/.test(m)) return tr('這個時區不能用，請從清單選');
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return tr('連不上網路，稍後再試');
  return m;
}
/** 對方加入後才能用的東西（想你、特效、一鍵狀態）：對方還沒加入時，送了他也收不到 */
export const partnerJoined = (state, me) => !!(state && state.people[1 - me] && state.people[1 - me].tz);

// ───────────────────────── 出差換時區（第 7 輪） ─────────────────────────
/** 某時區在 t 時跟 UTC 差幾分鐘（台北 +480） */
export function tzOffset(tz, t) {
  const w = wall(tz, t);
  return Math.round((Date.UTC(w.y, w.mo - 1, w.d, w.h, w.m) - Math.floor(t / MIN) * MIN) / MIN);
}
/** 這支手機現在的時區（device）跟設定裡存的（saved）時差不一樣嗎？——人好像換地方了（出差、旅行）。
 *  同一個時差的不同城市（台北／上海）不算；任一邊認不得也不算（寧可不提醒，也不要亂提醒） */
export function tzMoved(saved, device, t) {
  if (!saved || !device || saved === device) return false;
  try { new Intl.DateTimeFormat('en-US', { timeZone: saved }); new Intl.DateTimeFormat('en-US', { timeZone: device }); } catch (e) { return false; }
  return tzOffset(saved, t) !== tzOffset(device, t);
}

// ───────────────────────── 小工具通知（第 7 輪） ─────────────────────────
// iPhone 小工具每次重畫（iOS 決定，通常 5–30 分鐘）時決定要排哪些通知；這裡是「決定」的純函式，
// 真的排程在 public/widget/main.js（Scriptable 的 Notification）；prototype 也用這個函式模擬。
export const NOTIFY_OFF = { overlap: false, overlapLead: 10, msg: false, ping: false };
export const notifyOf = p => Object.assign({}, NOTIFY_OFF, p && p.notify || {});
const NOTIFY_FRESH = 12 * H;                       // 太舊的事件（例如手機關機一整天）就不補通知了
/**
 * 決定這次要排／取消／立刻送出哪些通知。
 * state：伺服器狀態；me：自己是 0 或 1；cache：上次的紀錄（第一次給 null）；prefix：通知 id 前綴（每個房間＋人不同）
 * 回傳 { schedule: [{id, at, title, body}], remove: [id], deliver: [{id, title, body}], cache }
 * 規則：
 *  - 共同時光：下一段的開始時間減提前量；跟上次排的一樣就不重排；沒有了（或關掉）就取消。
 *  - 對方的留言／想你／一鍵狀態：比上次記下的新才送；自己做的事不通知；第一次執行只記下現況、不送（不然一裝好就跳一堆舊通知）。
 */
export function planNotifications(state, me, now, cache, prefix) {
  const out = { schedule: [], remove: [], deliver: [], cache: null };
  const view = liveState(state, now), mine = view.people[me], them = view.people[1 - me];
  const n = notifyOf(state.people[me]), c = Object.assign({ init: false, overlapAt: null, msgAt: 0, pingAt: 0, statusAt: 0 }, cache || {});
  const idOverlap = `${prefix}-overlap`;
  // ── 共同時光 ──
  let at = null, body = '';
  if (n.overlap && joined(view)) {
    const lead = (n.overlapLead || 0) * MIN;
    const w = overlapWindows(view, now, 36 * H, 6);
    const next = w.kind === 'free' ? w.list.filter(x => x.start - lead > now)[0] : null;
    if (next) {
      at = next.start - lead;
      const [a, b] = me === 0 ? [next.local[0], next.local[1]] : [next.local[1], next.local[0]];
      const head = lead ? tr('再 {n} 分鐘就是共同時光', { n: n.overlapLead }) : tr('共同時光開始了');
      body = tr('{head}（你 {me} · {name} {them}），到 {to}', { head, me: a.from, name: them.name, them: b.from, to: a.to });
    }
  }
  if (at !== c.overlapAt) {
    if (at == null) out.remove.push(idOverlap);
    else out.schedule.push({ id: idOverlap, at, title: tr('我們的時間'), body });
    c.overlapAt = at;
  }
  // ── 對方的留言、想你、一鍵狀態 ──
  const st = activeStatus(them, now);
  const ev = { msgAt: them.msg ? them.msgAt || 0 : 0, pingAt: them.pingAt || 0, statusAt: st ? st.at : 0 };
  if (c.init && them.tz) {
    const fresh = t => t > 0 && now - t < NOTIFY_FRESH;
    if (n.msg && ev.msgAt > c.msgAt && fresh(ev.msgAt))
      out.deliver.push({ id: `${prefix}-msg`, title: them.name, body: them.msg });
    if (n.ping && ev.pingAt > c.pingAt && fresh(ev.pingAt))
      out.deliver.push({ id: `${prefix}-ping`, title: tr('我們的時間'), body: tr('{name}：{status}', { name: them.name, status: pingLabel(them) }) });
    if (n.ping && st && ev.statusAt > c.statusAt && fresh(ev.statusAt))
      out.deliver.push({ id: `${prefix}-status`, title: them.name, body: tr('{status}（{time} 前）', { status: tr(STATUS_TEXT[st.k]), time: hhmm(local(tzOf(mine), st.until)) }) });
  }
  // 不管有沒有開通知都記下最新的：之後才打開通知，不會一口氣補送舊的
  c.msgAt = Math.max(c.msgAt, ev.msgAt); c.pingAt = Math.max(c.pingAt, ev.pingAt); c.statusAt = Math.max(c.statusAt, ev.statusAt);
  c.init = true;
  out.cache = c;
  return out;
}
