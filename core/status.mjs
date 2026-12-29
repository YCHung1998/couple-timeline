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
