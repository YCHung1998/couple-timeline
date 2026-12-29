// 房間狀態：預設值、欄位驗證、合併 patch。純函式，Worker 與 node --test 共用。

export const ROOM_ID = /^[A-Za-z0-9_-]{20,40}$/;
const HEX = /^#[0-9a-fA-F]{6}$/;
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const MSG_MAX = 60, NAME_MAX = 20;
export const BUSY_MAX = 48;                     // 忙碌時段最多幾段
const HOUR = 3600e3;
export const MSG_FX = ['glow', 'bloom', 'ripple', 'bounce', 'type', 'hearts'];   // 訊息特效：發光、綻放、漣漪、跳動、打字、愛心
export const VARIANT_IDS = ['A', 'B', 'C'];                     // 時間軸樣式：日曆、滾動、倒數
export const THEME_IDS = ['night', 'day', 'dusk', 'forest', 'mono'];   // 風格（與 public/core.mjs THEMES 對應）
export const BAR_FX_IDS = ['off', 'flow', 'saber', 'aurora'];          // 時間軸光效（與 public/core.mjs BAR_FX 對應）；沒有這欄＝flow
// 一鍵狀態：鍵值 → 多久後自動失效（小時）；sleep「要睡了」到這個人的起床時間為止（null）。文字在 public/core.mjs 的 STATUS_TEXT
export const STATUS_HOURS = { call: 1, later: 2, sleep: null, up: 1, home: 3, busy: 1 };
export const FOCUS_MS = 12 * 3600e3;            // 專注模式（勿擾）最多算 12 小時，忘記關也會自動失效
export const NOTIFY_LEADS = [0, 10, 30];          // 共同時光通知可以提前幾分鐘（準時／10 分／30 分）
const NOTIFY_KEYS = ['overlap', 'overlapLead', 'msg', 'ping'];
// 長按對方泡泡的回應（tapback，第 8 輪）：♥ 😂 🥺；文字對照在 public/core.mjs 的 REACT_EMOJI
export const REACTS = ['heart', 'haha', 'aww'];

export function defaultState(creatorTz) {
  return {
    version: 1,
    people: [
      { name: '我', tz: canonTz(creatorTz), sleepStart: '00:30', sleepEnd: '08:00', awake: '#0091FF', sleepColor: '#1B3A5C', msg: '', msgAt: 0, msgFx: 'glow', variant: 'A', theme: 'night', calShare: false, busy: [], busyAt: 0, ...EXTRA() },
      { name: '對方', tz: null, sleepStart: '23:00', sleepEnd: '07:00', awake: '#FF375F', sleepColor: '#5A2433', msg: '', msgAt: 0, msgFx: 'glow', variant: 'A', theme: 'night', calShare: false, busy: [], busyAt: 0, ...EXTRA() },
    ],
    lineColor: '#FFFFFF',
    overlapColor: '#FFD600',
  };
}

// 第 3 輪新增的欄位：一鍵狀態、想你、專注模式、新手引導、已看到；第 5 輪：週末作息、今晚晚睡、上班時間；第 7 輪：小工具通知；
// 第 8 輪：react 長按回應對方的訊息、homeTz 平常住的時區（跟 tz 不一樣＝出差中，對方看得到「· 倫敦」）
// （舊房間沒有這些欄位，讀的地方都要當作預設值）
const EXTRA = () => ({ colors: null, status: null, pingAt: 0, pingN: 0, focus: null, onboarded: false, seenMsgAt: 0, sleepWeekend: null, sleepTonight: null, work: null, notify: null, react: null, homeTz: null, pingH: null });

/** 時區的正規名稱：只收「UTC」或「洲/城市」這種 IANA 名稱（大小寫會被改正，例如 asia/taipei → Asia/Taipei）；
 *  「+05:30」「EST5EDT」這種 iPhone 不一定認得的寫法一律不收。不合法回傳 null */
export function canonTz(tz) {
  if (typeof tz !== 'string' || !tz || tz.length > 64) return null;
  const AREA = /^[A-Z][a-z]+(\/[A-Z0-9][A-Za-z0-9_+-]*)+$/;
  let id;
  try { id = new Intl.DateTimeFormat('en-US', { timeZone: tz }).resolvedOptions().timeZone; } catch { return null; }
  if (tz === 'UTC' || id === 'UTC' || id === 'Etc/UTC') return 'UTC';
  if (AREA.test(tz)) return tz;            // 本來就是正規寫法：照原樣存（Asia/Kolkata 不要被改成舊名 Asia/Calcutta）
  return AREA.test(id) ? id : null;       // 大小寫不對之類：存瀏覽器認得的正規名稱
}
export const validTz = tz => canonTz(tz) !== null;

// 名字、訊息：拿掉控制字元（換行、tab…）、零寬字元、方向控制字元（可以把字串反過來顯示，拿來騙人）；
// 保留 emoji 用的零寬連接字（U+200D，👩‍❤️‍👨 這種組合要靠它）與變體選擇符
const INVISIBLE = /[\u0000-\u001F\u007F-\u009F\u200B\u200C\u200E\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g;
export const cleanText = v => v.replace(INVISIBLE, ' ').replace(/ {2,}/g, ' ').trim();
const len = v => [...v].length;
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const onlyKeys = (v, keys) => isObj(v) && Object.keys(v).every(k => keys.indexOf(k) >= 0) && keys.every(k => Object.prototype.hasOwnProperty.call(v, k));
const hm = v => typeof v === 'string' && HHMM.test(v);
const DATE = /^\d{4}-\d{2}-\d{2}$/;
// 作息、上班時間：{ start, end } 兩個 HH:MM，而且不能一樣（入睡＝起床沒有意義，以前會被當成「不睡」算出假的共同時光）
const window2 = v => onlyKeys(v, ['start', 'end']) && hm(v.start) && hm(v.end) && v.start !== v.end;

// 規則表用沒有原型的物件：「toString」「constructor」「__proto__」這種名字不會被當成合法欄位
const rules = o => Object.assign(Object.create(null), o);
const PERSON_RULES = rules({
  name: v => typeof v === 'string' && len(cleanText(v)) >= 1 && len(cleanText(v)) <= NAME_MAX,
  tz: validTz,
  sleepStart: v => hm(v),
  sleepEnd: v => hm(v),
  awake: v => typeof v === 'string' && HEX.test(v),
  // 自訂色（設計委員會 D3）：只影響自己這支手機；null＝跟著風格。{ mine: null|{awake,sleepColor}, overlap: null|hex }
  colors: v => v === null || (onlyKeys(v, ['mine', 'overlap']) &&
    (v.mine === null || (onlyKeys(v.mine, ['awake', 'sleepColor']) && typeof v.mine.awake === 'string' && HEX.test(v.mine.awake) && typeof v.mine.sleepColor === 'string' && HEX.test(v.mine.sleepColor))) &&
    (v.overlap === null || (typeof v.overlap === 'string' && HEX.test(v.overlap)))),
  sleepColor: v => typeof v === 'string' && HEX.test(v),
  msg: v => typeof v === 'string' && len(cleanText(v)) <= MSG_MAX,
  msgFx: v => MSG_FX.includes(v),
  variant: v => VARIANT_IDS.includes(v),
  theme: v => THEME_IDS.includes(v),
  barFx: v => BAR_FX_IDS.includes(v),
  calShare: v => typeof v === 'boolean',
  // 行事曆忙碌時段：只有 [開始, 結束] 的毫秒時間戳，沒有標題；時間窗另外在 applyPersonPatch 檢查
  busy: v => Array.isArray(v) && v.length <= BUSY_MAX && v.every(r => Array.isArray(r) && r.length === 2 &&
    r.every(Number.isSafeInteger) && r[1] > r[0] && r[1] - r[0] <= 24 * HOUR),
  status: v => v === null || Object.hasOwn(STATUS_HOURS, v),      // 一鍵狀態：送鍵值，伺服器補上 at／until；null＝清除
  ping: v => v === true,                                          // 「想你」：伺服器記時間、算今天第幾次
  onboarded: v => typeof v === 'boolean',
  seenMsgAt: v => Number.isSafeInteger(v) && v >= 0,              // 已看到對方哪一則訊息（對方的 msgAt）
  sleepWeekend: v => v === null || window2(v),                    // 週末作息（週五、週六晚上）；null＝跟平日一樣
  // 只限今晚：{ start, end, date＝夜晚日期 YYYY-MM-DD }；日期在 applyPersonPatch 另外檢查（要在前後兩天內）
  sleepTonight: v => v === null || (onlyKeys(v, ['start', 'end', 'date']) && hm(v.start) && hm(v.end) && v.start !== v.end && typeof v.date === 'string' && DATE.test(v.date)),
  // 上班時間：{ start, end, days＝星期幾（0 週日 … 6 週六）}；算忙碌（斜線），不用開行事曆分享
  work: v => v === null || (onlyKeys(v, ['start', 'end', 'days']) && hm(v.start) && hm(v.end) && v.start !== v.end &&
    Array.isArray(v.days) && v.days.length >= 1 && v.days.length <= 7 && v.days.every(d => Number.isInteger(d) && d >= 0 && d <= 6) &&
    new Set(v.days).size === v.days.length),
  // 小工具通知（第 7 輪）：{ overlap 共同時光開始前、overlapLead 提前幾分鐘（0／10／30）、msg 對方留言、ping 對方想你／狀態 }；null＝都關
  notify: v => v === null || (onlyKeys(v, NOTIFY_KEYS) && typeof v.overlap === 'boolean' && typeof v.msg === 'boolean' &&
    typeof v.ping === 'boolean' && NOTIFY_LEADS.indexOf(v.overlapLead) >= 0),
  // 長按回應（第 8 輪）：{ e＝heart／haha／aww, msgAt＝回應的是對方哪一則（要等於對方現在的 msgAt）}；null＝收回
  react: v => v === null || (onlyKeys(v, ['e', 'msgAt']) && REACTS.indexOf(v.e) >= 0 && Number.isSafeInteger(v.msgAt) && v.msgAt > 0),
  homeTz: v => v === null || validTz(v),                          // 平常住的時區（新手引導、設定改時區時記下；出差提示改 tz 時不動它）
});
// 存進去之前的整理：時區存正規名稱、名字訊息拿掉看不見的字元、上班日排序
const UP = c => c && c.toUpperCase();
const CLEAN = { colors: v => v && { mine: v.mine && { awake: UP(v.mine.awake), sleepColor: UP(v.mine.sleepColor) }, overlap: UP(v.overlap) }, tz: canonTz, homeTz: v => v && canonTz(v), name: cleanText, msg: cleanText, work: v => v && { start: v.start, end: v.end, days: v.days.slice().sort((a, b) => a - b) } };
export const BUSY_ROUND = 15 * 60e3;            // 忙碌時段往外取整到 15 分鐘：對方只看得到大概
/** 往外取整到 15 分鐘、排序並合併重疊或相接的時段 */
export function mergeBusy(list) {
  const out = [], Q = BUSY_ROUND;
  for (const [a, b] of list.map(([a, b]) => [Math.floor(a / Q) * Q, Math.ceil(b / Q) * Q]).sort((x, y) => x[0] - y[0])) {
    const last = out[out.length - 1];
    if (last && a <= last[1]) last[1] = Math.max(last[1], b); else out.push([a, b]);
  }
  return out;
}
const SHARED_RULES = rules({
  lineColor: v => typeof v === 'string' && HEX.test(v),
  overlapColor: v => typeof v === 'string' && HEX.test(v),
});

function check(patch, table) {
  if (!isObj(patch)) return { ok: false, errors: ['body 必須是 JSON 物件'] };
  const errors = [], value = {};
  for (const k of Object.keys(patch)) {
    const v = patch[k];
    if (!Object.prototype.hasOwnProperty.call(table, k)) errors.push(`不認得的欄位：${String(k).slice(0, 40)}`);
    else if (!table[k](v)) errors.push(`欄位格式不對：${k}`);
    else value[k] = CLEAN[k] ? CLEAN[k](v) : v;
  }
  if (!Object.keys(value).length && !errors.length) errors.push('沒有任何欄位');
  return errors.length ? { ok: false, errors } : { ok: true, value };
}

const wallFmt = new Map();
/** 某時區在 t 的牆上時間 { y, mo, d, h, m, wd（0＝週日）} */
function wallAt(tz, t) {
  tz = validTz(tz) ? tz : 'UTC';
  if (!wallFmt.has(tz)) wallFmt.set(tz, new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short' }));
  const o = {};
  for (const p of wallFmt.get(tz).formatToParts(t)) o[p.type] = p.value;
  return { y: +o.year, mo: +o.month, d: +o.day, h: +o.hour % 24, m: +o.minute, wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday) };
}
const ymd = (y, mo, d) => `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const shift = (y, mo, d, n) => { const u = new Date(Date.UTC(y, mo - 1, d + n)); return { y: u.getUTCFullYear(), mo: u.getUTCMonth() + 1, d: u.getUTCDate(), wd: u.getUTCDay() }; };
/** 牆上時間 → 絕對時間（用那一刻的實際時差修正兩次：日光節約時間切換那天也對；跟 public/core.mjs 的 zoned 同一個算法） */
function zonedAt(tz, y, mo, d, h, m) {
  const want = Date.UTC(y, mo - 1, d, h, m);
  let g = want;
  for (let i = 0; i < 2; i++) { const w = wallAt(tz, g); g = want - (Date.UTC(w.y, w.mo - 1, w.d, w.h, w.m) - Math.floor(g / 60e3) * 60e3); }
  return g;
}
/** 某時區在 t 的當地日期（YYYY-MM-DD）：「想你」每天從 1 重新算 */
export function localDate(tz, t) { const w = wallAt(tz, t); return ymd(w.y, w.mo, w.d); }
/** 從 t 起，下一次當地時間 hh:mm 的時間點（要睡了 → 到起床時間）。日光節約時間切換那天也是當地的 hh:mm */
export function nextLocalTime(tz, hm, t) {
  tz = validTz(tz) ? tz : 'UTC';
  const w = wallAt(tz, t), [h, m] = hm.split(':').map(Number);
  for (let n = 0; n <= 2; n++) {
    const D = shift(w.y, w.mo, w.d, n), at = zonedAt(tz, D.y, D.mo, D.d, h, m);
    if (at > t) return at;
  }
  return t + 24 * HOUR;
}
/** 「今晚」的夜晚日期：凌晨 5 點前還算前一晚（跟 public/core.mjs 的 tonightKey 一樣） */
export function tonightDate(tz, t) { const w = wallAt(tz, t), D = shift(w.y, w.mo, w.d, w.h < 5 ? -1 : 0); return ymd(D.y, D.mo, D.d); }
/** 這個人今晚的起床時間：今晚有例外用例外、週五週六晚上有週末作息用週末的、否則平日的 */
function wakeTonight(p, now) {
  const key = tonightDate(p.tz, now);
  if (p.sleepTonight && p.sleepTonight.date === key) return p.sleepTonight.end;
  const [y, mo, d] = key.split('-').map(Number), wd = shift(y, mo, d, 0).wd;
  if (p.sleepWeekend && (wd === 5 || wd === 6)) return p.sleepWeekend.end;
  return p.sleepEnd || '08:00';
}

/** 更新第 i 個人；回傳新的 state（不改動原物件） */
export function applyPersonPatch(state, i, patch, now = Date.now()) {
  if (i !== 0 && i !== 1) return { ok: false, errors: ['只有 0 或 1 兩個人'] };
  const r = check(patch, PERSON_RULES);
  if (!r.ok) return r;
  if ('busy' in r.value) {
    if (r.value.busy.some(([a, b]) => a < now - 24 * HOUR || b > now + 48 * HOUR)) return { ok: false, errors: ['忙碌時段要在前後 24～48 小時內'] };
    r.value.busy = mergeBusy(r.value.busy);
  }
  if (r.value.react && r.value.react.msgAt !== (state.people[1 - i].msgAt || 0)) return { ok: false, errors: ['對方已經換了新的留言'] };
  const next = structuredClone(state), me = next.people[i];
  const { status, ping, ...plain } = r.value;
  if (r.value.sleepTonight) {                                     // 今晚晚睡：日期要是這個人的昨晚、今晚或明晚
    const tz = plain.tz || me.tz, today = tonightDate(tz, now), ok = [-1, 0, 1].some(n => {
      const [y, mo, d] = today.split('-').map(Number), D = shift(y, mo, d, n); return ymd(D.y, D.mo, D.d) === r.value.sleepTonight.date; });
    if (!ok) return { ok: false, errors: ['「今晚」的日期不對'] };
  }
  // 沒開行事曆分享的人不收忙碌時段（例如網頁剛關掉分享，小工具還拿著舊資料上傳）：直接忽略，不存
  const sharing = 'calShare' in plain ? plain.calShare : !!me.calShare;
  if ('busy' in plain && !sharing) delete plain.busy;
  Object.assign(me, plain);
  if (me.sleepStart === me.sleepEnd) return { ok: false, errors: ['入睡和起床時間不能一樣'] };
  if ('msg' in r.value) { me.msgAt = now; next.people[1 - i].react = null; }   // 新的留言：對方對舊留言的回應一起清掉
  if ('status' in r.value) {
    const hrs = status && STATUS_HOURS[status];
    me.status = status === null ? null
      : { k: status, at: now, until: hrs ? now + hrs * HOUR : nextLocalTime(me.tz, wakeTonight(me, now), now) };
  }
  if (ping) {                                                     // 同一個當地日期就累加，過了午夜從 1 開始
    me.pingN = me.pingAt && localDate(me.tz, me.pingAt) === localDate(me.tz, now) ? (me.pingN || 0) + 1 : 1;
    me.pingAt = now;
    me.pingH = wallAt(me.tz, now).h;                              // 按的那一刻傳的人的當地幾點（♥ 早安／晚安；之後出差換時區也不會變）
  }
  if ('busy' in plain) me.busyAt = now;
  // 關掉分享就清掉；重新打開時歸零 busyAt，兩人都看得到「已開啟，等 iPhone 小工具第一次上傳」
  if (r.value.calShare === false || (r.value.calShare === true && !state.people[i].calShare && !('busy' in r.value))) {
    next.people[i].busy = []; next.people[i].busyAt = 0;
  }
  next.version++;
  return { ok: true, state: next };
}

/** 專注模式（iOS 捷徑呼叫 POST …/focus/on、…/focus/off）：記下開或關、什麼時候 */
export function applyFocus(state, i, on, now = Date.now()) {
  if (i !== 0 && i !== 1) return { ok: false, errors: ['只有 0 或 1 兩個人'] };
  const next = structuredClone(state);
  next.people[i].focus = { on: !!on, at: now };
  next.version++;
  return { ok: true, state: next };
}

/** API 路由（純函式，Worker 與測試共用）：回傳 { kind, room, i, on } 或 null
 *  POST /api/rooms → create；GET /api/rooms/:id → get；PATCH …/people/:i → person；PATCH …/shared → shared；
 *  POST …/people/:i/focus/on|off → focus（給 iOS 捷徑用，不需要 body） */
export function route(method, pathname) {
  if (pathname === '/api/rooms') return method === 'POST' ? { kind: 'create' } : null;
  const m = pathname.match(/^\/api\/rooms\/([^/]+)(?:\/people\/([01])(?:\/focus\/(on|off))?|\/(shared))?$/);
  if (!m || !ROOM_ID.test(m[1])) return null;
  const room = m[1];
  if (m[3]) return method === 'POST' ? { kind: 'focus', room, i: +m[2], on: m[3] === 'on' } : { kind: 'bad-method', room };
  if (m[2]) return method === 'PATCH' ? { kind: 'person', room, i: +m[2] } : { kind: 'bad-method', room };
  if (m[4]) return method === 'PATCH' ? { kind: 'shared', room } : { kind: 'bad-method', room };
  return method === 'GET' ? { kind: 'get', room } : { kind: 'bad-method', room };
}

export function applySharedPatch(state, patch) {
  const r = check(patch, SHARED_RULES);
  if (!r.ok) return r;
  const next = structuredClone(state);
  Object.assign(next, r.value);
  next.version++;
  return { ok: true, state: next };
}

// ── 建立房間的次數限制（同一個 IP 一小時最多 10 間），擋掉有人寫程式大量建立 ──
export const CREATE_LIMIT = { max: 10, windowMs: HOUR };
/** 固定視窗計數：hits＝之前記下的時間戳；回傳 { ok, hits（要存回去的）} */
export function rateHit(hits, now, { max, windowMs } = CREATE_LIMIT) {
  const recent = (Array.isArray(hits) ? hits : []).filter(t => Number.isFinite(t) && now - t < windowMs);
  if (recent.length >= max) return { ok: false, hits: recent };
  recent.push(now);
  return { ok: true, hits: recent };
}
/** body 大小上限（位元組，不是字元數） */
export const BODY_MAX = 8192;
