// 時區選擇器的純函式：UTC±N 標示、國旗、中文國名／城市名、搜尋。瀏覽器與 node --test 共用（不碰 DOM）。
import { ZONES } from './tzdata.mjs';
import { getLang, tr, trHas } from './core.mjs';

// 常見城市的中文名＋搜尋別名（其他城市用英文名；國名一律有中文）
export const ZH = {
  'Asia/Taipei': '台北 臺北 台灣 臺灣', 'Asia/Tokyo': '東京 日本', 'Asia/Seoul': '首爾 韓國', 'Asia/Shanghai': '上海 北京 中國 大陸',
  'Asia/Hong_Kong': '香港', 'Asia/Macau': '澳門', 'Asia/Singapore': '新加坡', 'Asia/Kuala_Lumpur': '吉隆坡 馬來西亞',
  'Asia/Bangkok': '曼谷 泰國', 'Asia/Ho_Chi_Minh': '胡志明市 越南', 'Asia/Manila': '馬尼拉 菲律賓', 'Asia/Jakarta': '雅加達 印尼',
  'Asia/Kolkata': '加爾各答 新德里 孟買 印度', 'Asia/Dubai': '杜拜 阿聯', 'Asia/Jerusalem': '耶路撒冷 以色列', 'Asia/Kathmandu': '加德滿都',
  'Asia/Karachi': '喀拉蚩', 'Asia/Riyadh': '利雅德', 'Asia/Tehran': '德黑蘭',
  'Europe/London': '倫敦 英國', 'Europe/Paris': '巴黎 法國', 'Europe/Berlin': '柏林 德國', 'Europe/Amsterdam': '阿姆斯特丹 荷蘭',
  'Europe/Madrid': '馬德里 西班牙', 'Europe/Rome': '羅馬 義大利', 'Europe/Zurich': '蘇黎世 瑞士', 'Europe/Vienna': '維也納',
  'Europe/Stockholm': '斯德哥爾摩', 'Europe/Moscow': '莫斯科', 'Europe/Istanbul': '伊斯坦堡', 'Europe/Dublin': '都柏林',
  'Europe/Prague': '布拉格', 'Europe/Brussels': '布魯塞爾', 'Europe/Lisbon': '里斯本', 'Europe/Athens': '雅典', 'Europe/Warsaw': '華沙',
  'Europe/Helsinki': '赫爾辛基', 'Europe/Oslo': '奧斯陸', 'Europe/Copenhagen': '哥本哈根',
  'America/New_York': '紐約 波士頓 華盛頓 美東 東部', 'America/Chicago': '芝加哥 德州 休士頓 達拉斯 美中 中部',
  'America/Denver': '丹佛 山區', 'America/Phoenix': '鳳凰城', 'America/Los_Angeles': '洛杉磯 舊金山 西雅圖 加州 美西 太平洋',
  'America/Anchorage': '安克拉治 阿拉斯加', 'Pacific/Honolulu': '檀香山 夏威夷', 'America/Toronto': '多倫多 蒙特婁 渥太華',
  'America/Vancouver': '溫哥華', 'America/Edmonton': '艾德蒙頓 卡加利', 'America/Halifax': '哈利法克斯',
  'America/Mexico_City': '墨西哥城', 'America/Sao_Paulo': '聖保羅 巴西', 'America/Argentina/Buenos_Aires': '布宜諾斯艾利斯 阿根廷',
  'America/Santiago': '聖地牙哥 智利', 'America/Bogota': '波哥大', 'America/Lima': '利馬',
  'Australia/Sydney': '雪梨 坎培拉', 'Australia/Melbourne': '墨爾本', 'Australia/Brisbane': '布里斯本', 'Australia/Perth': '伯斯',
  'Australia/Adelaide': '阿德雷德', 'Pacific/Auckland': '奧克蘭 威靈頓 紐西蘭',
  'Africa/Johannesburg': '約翰尼斯堡 南非', 'Africa/Cairo': '開羅 埃及', 'Africa/Lagos': '拉哥斯', 'Africa/Nairobi': '奈洛比',
};

/** 時區在時間 t 與 UTC 的差（分鐘；會跟著夏令時間變） */
export function offsetMinutes(tz, t = Date.now()) {
  const s = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' }).formatToParts(t)
    .find(p => p.type === 'timeZoneName').value;                     // 「GMT+08:00」「GMT-05:00」「GMT」
  const m = s.match(/([+-])(\d{1,2}):?(\d{2})?/);
  return m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +(m[3] || 0)) : 0;
}
/** 「UTC+8」「UTC-5」「UTC+5:30」「UTC+0」 */
export function utcLabel(tz, t) {
  const o = offsetMinutes(tz, t), a = Math.abs(o), h = Math.floor(a / 60), m = a % 60;
  return `UTC${o < 0 ? '-' : '+'}${h}${m ? ':' + String(m).padStart(2, '0') : ''}`;
}
/** ISO 國家代碼 → 國旗 emoji；沒有國家（UTC）用地球 */
export const flagOf = cc => cc && /^[A-Z]{2}$/.test(cc)
  ? String.fromCodePoint(...[...cc].map(c => 0x1F1E6 + c.charCodeAt(0) - 65)) : '🌐';

const regionZh = new Intl.DisplayNames(['zh-Hant-TW'], { type: 'region' });
const INTL = { 'zh-TW': 'zh-Hant-TW', en: 'en', ja: 'ja', ko: 'ko' };
const regionCache = new Map();
const regionOf = cc => { const l = INTL[getLang()] || 'zh-Hant-TW'; if (!regionCache.has(l)) regionCache.set(l, new Intl.DisplayNames([l], { type: 'region' })); return regionCache.get(l).of(cc); };
const regionEn = new Intl.DisplayNames(['en'], { type: 'region' });
const genericZh = tz => { try { return new Intl.DateTimeFormat('zh-Hant-TW', { timeZone: tz, timeZoneName: 'longGeneric' }).formatToParts(0).find(p => p.type === 'timeZoneName').value; } catch { return ''; } };
const norm = s => String(s).toLowerCase().replace(/[−–]/g, '-').replace(/[\s_/,.·]+/g, '').replace(/^gmt/, 'utc');
const ccOf = new Map(ZONES);

/** 一個時區的顯示資料 */
export function zoneInfo(tz, t = Date.now()) {
  const cc = ccOf.get(tz) || null;
  const cityEn = tz === 'UTC' ? 'UTC' : tz.split('/').pop().replace(/_/g, ' ');
  const zh = ZH[tz] ? ZH[tz].split(' ') : [];
  const city = zh[0] && trHas(zh[0]) ? tr(zh[0]) : cityEn;           // 中文以外：有翻到城市名就用，沒有用英文名
  const country = cc ? regionOf(cc) : tr('世界協調時間');
  const label = utcLabel(tz, t);
  const keys = [tz, cityEn, ...zh, city, country, cc && regionZh.of(cc), cc && regionEn.of(cc), cc, label, label.replace('UTC', 'GMT'), genericZh(tz)];
  return { id: tz, cc, flag: flagOf(cc), city, country, title: country === city ? city : `${country} · ${city}`,
    label, off: offsetMinutes(tz, t), keys: keys.filter(Boolean).map(norm) };
}

/** 全部可選的時區（UTC 在最前，其他依 UTC 偏移、國名排序）；extra＝目前設定值等，不在清單裡也要列出 */
export function zoneList(t = Date.now(), extra = []) {
  const ids = ['UTC', ...ZONES.map(z => z[0])];
  for (const z of extra) if (z && !ids.includes(z)) ids.push(z);
  return ids.map(id => zoneInfo(id, t))
    .sort((a, b) => (b.id === 'UTC') - (a.id === 'UTC') || a.off - b.off
      || !!ZH[b.id] - !!ZH[a.id] || a.title.localeCompare(b.title, INTL[getLang()] || 'zh-Hant'));   // 同一個偏移：常見城市排前面
}

/** 搜尋字裡的 UTC 偏移換成標準寫法：+05:30／UTC+05:30／+0530／utc+08／GMT+8 → utc+5:30、utc+8；不是偏移就回傳 null */
export function offsetWord(w) {
  const m = /^(?:utc|gmt)?([+-])(\d{1,2})(?::?(\d{2}))?$/.exec(w);
  if (!m) return null;
  const h = +m[2], mm = m[3] ? +m[3] : 0;
  if (h > 14 || mm >= 60) return null;
  return `utc${h === 0 && !mm ? '+' : m[1]}${h}${mm ? ':' + String(mm).padStart(2, '0') : ''}`;
}
/** 搜尋：每個關鍵字都要命中（國名、城市中英文、IANA、UTC+8／+8／+05:30、時區中文名）。
 *  「utc 8」「UTC 8」這種中間有空白、沒寫正負號的，當作 +8 */
export function searchZones(list, q) {
  const raw = String(q).trim().replace(/[−–]/g, '-').split(/\s+/).filter(Boolean);
  const words = [];
  for (let i = 0; i < raw.length; i++) {
    const w = raw[i].toLowerCase(), next = raw[i + 1];
    if (/^(utc|gmt)$/.test(w) && next && /^[+-]?\d{1,2}(:?\d{2})?$/.test(next)) {   // 「utc 8」「utc -3」
      words.push(offsetWord('utc' + (/^[+-]/.test(next) ? next : '+' + next)) || 'utc'); i++; continue;
    }
    const off = offsetWord(w.replace(/^gmt/, 'utc')) || (/^(utc|gmt)\d/.test(w) ? offsetWord('utc+' + w.slice(3)) : null);
    words.push(off || norm(w));
  }
  const ws = words.filter(Boolean);
  if (!ws.length) return list;
  return list.filter(z => ws.every(w => z.keys.some(k => /^utc[+-]/.test(w) ? k === w || (!w.includes(':') && k.startsWith(w + ':')) : k.includes(w))));
}
