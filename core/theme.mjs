// ───────────────────────── 版面（透過 painter 畫，網頁用 SVG、小工具用 Scriptable DrawContext） ─────────────────────────
// 依 Apple HIG：widget 邊距 16pt、文字最小 11pt、不用細字重、≤17pt 文字對比 ≥ 4.5:1、深色模式系統色。
// painter 介面：rect(x,y,w,h,{fill,opacity,r,stroke,strokeWidth,strokeOpacity})、text(x,y,s,{size,fill,weight,anchor,tabular,live＝計時文字的起點／終點})、
//               line(x1,y1,x2,y2,{stroke,width})、circle(cx,cy,r,{fill,opacity})、bar(x,y,w,h,baseColor,runs,runColor)、
//               hatch(x,y,w,h,color,{opacity,clip:{x,y,w,h,r}})＝斜線（忙碌）、
//               path(cmds,{fill,opacity,stroke,strokeWidth,strokeOpacity})＝M/L/Q/Z 指令（跟 cornerPath 同格式；彎月、斷開的外框用）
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
            palette: [{ awake: '#0091FF', sleepColor: '#1B3A5C' }, { awake: '#FF375F', sleepColor: '#5A2433' }], overlap: '#FFD60A', line: '#FFFFFF' },
  day:    { name: '日光', page: 'light', bg: '#FFFFFF', label: '#000000', secondary: '#6C6C70', tick: '#636366', dim: '#6C6C70',
            free: '#6C6C70', go: '#208038', busy: '#C93400', focus: '#5856D6', quick: '#0071A4', heart: '#FF2D55', tint: '#0066CC',
            pageBg: '#F2F2F7', surface: '#FFFFFF', surface2: '#E5E5EA',
            palette: [{ awake: '#0088FF', sleepColor: '#C4DFFF' }, { awake: '#B3003C', sleepColor: '#F0C7D3' }], overlap: '#FFCC00', frame: '#E07800', frameFill: '#FFB700', line: '#1C1C1E' },
  dusk:   { name: '暮光', page: 'dark',  bg: '#1E1A2E', label: '#FFFFFF', secondary: '#A39FBD', tick: '#B8B4D4', dim: '#9A95B6', ...DARK_STATUS, free: '#9A95B6', tint: '#0A84FF',
            pageBg: '#0E0C16', surface: '#1E1A2E', surface2: '#2C2742',
            palette: [{ awake: '#C9A0FF', sleepColor: '#5F4D7D' }, { awake: '#FF5C5C', sleepColor: '#622E3C' }], overlap: '#FFD60A', line: '#FFFFFF' },
  forest: { name: '森林', page: 'dark',  bg: '#13201A', label: '#FFFFFF', secondary: '#9BAFA2', tick: '#B1C3B7', dim: '#93A89B', ...DARK_STATUS, free: '#93A89B', tint: '#0A84FF',
            pageBg: '#08100C', surface: '#13201A', surface2: '#1F3028',
            palette: [{ awake: '#5ED3C9', sleepColor: '#316860' }, { awake: '#EF5350', sleepColor: '#4C2D28' }], overlap: '#FFD60A', line: '#FFFFFF' },
  mono:   { name: '極簡', page: 'dark',  bg: '#000000', label: '#FFFFFF', secondary: '#98989F', tick: '#AEAEB2', dim: '#8E8E93', ...DARK_STATUS, tint: '#FFFFFF',
            pageBg: '#000000', surface: '#1C1C1E', surface2: '#2C2C2E',
            palette: [{ awake: '#8E8E93', sleepColor: '#2C2C2E' }, { awake: '#FFFFFF', sleepColor: '#3A3A3C' }], overlap: '#FFFFFF', line: '#FFFFFF',
            mono: { mine: { awake: '#8E8E93', sleepColor: '#2C2C2E' }, them: { awake: '#FFFFFF', sleepColor: '#3A3A3C' } } },
};
export const THEME = THEMES.night;
// 身分色、共同時光色（設計委員會 D3，#20）：依「看的人」的風格指派——自己＝palette[0]、對方＝palette[1]、共同時光＝風格的 overlap（品牌金）。
// 自訂色只存在看的人自己那邊（people[i].colors = { mine, overlap }），對方存的顏色不再影響我的畫面。
// 舊資料沒有 colors：存的顏色是出過貨的預設值（下面兩張表）→ 跟著風格走；不是 → 當作自訂，畫面不變。
export const PRESET_AWAKE = Object.freeze(new Set(['#0091FF', '#FF375F', '#0088FF', '#FF2D55', '#6D7CFF', '#FF9230', '#66D4CF', '#FFD600', '#30D158', '#8E8E93', '#FFFFFF',
  '#B3003C', '#C9A0FF', '#FF5C5C', '#5ED3C9', '#EF5350', '#D08CFF', '#FF8A6E', '#FFB86B']));
export const PRESET_OVERLAP = Object.freeze(new Set(['#FFD600', '#FFCC00', '#00DAC3', '#64D2FF', '#00D2E0', '#FFFFFF', '#FFD60A']));
const up = c => String(c || '').toUpperCase();
/** 看的人（viewer）這支手機上的顏色：{ mine, them, overlap, frame, ovFill }；th＝看的人的風格 */
export function colorsFor(state, viewer, th = themeOf(state.people[viewer])) {
  const v = state.people[viewer] || {}, light = th.page === 'light', c = v.colors;
  const soft = awake => light ? { awake, sleepColor: mixHex('#FFFFFF', awake, .22) } : null;
  let mine, them, overlap, custom = false;
  if (th.mono) { mine = th.mono.mine; them = th.mono.them; overlap = th.label; }
  else {
    const m = c ? c.mine : (v.awake && !PRESET_AWAKE.has(up(v.awake)) ? { awake: up(v.awake), sleepColor: up(v.sleepColor || mixHex(v.awake, '#000000', .6)) } : null);
    mine = m ? (soft(m.awake) || m) : (soft(th.palette[0].awake) || th.palette[0]);
    them = soft(th.palette[1].awake) || th.palette[1];
    const o = c ? c.overlap : (state.overlapColor && !PRESET_OVERLAP.has(up(state.overlapColor)) ? up(state.overlapColor) : null);
    overlap = o || th.overlap; custom = !!o;
  }
  const frame = light ? (!custom && th.frame ? th.frame : frameColorOn(overlap, th.bg)) : overlap;
  const ovFill = light ? (!custom && th.frameFill ? th.frameFill : frameFillOn(overlap)) : overlap;
  return { mine, them, overlap, frame, ovFill };
}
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
/** 淺色底上的共同時光外框色（issue #1：混黑會把黃色變成濁黃褐）：保留色相、拉高飽和度，只降亮度到對比 ≥ 3:1；
 *  黃色系（色相 40–70°）先轉成琥珀（32°），#FFD600 → 約 #D97706。灰階（白、黑）沒有色相，就直接降亮度。使用者自己選的顏色也適用 */
export function frameColorOn(color, bg) {
  let [h, s2, l] = hexToHsl(color);
  if (s2 > .05) { if (h >= 40 && h <= 70) h = 32; s2 = Math.max(s2, .9); }
  l = Math.min(l, .5);
  let c = hslToHex(h, s2, l);
  while (contrast(c, bg) < 3 && l > .05) { l -= .02; c = hslToHex(h, s2, l); }
  return c;
}
/** 淺色底上的共同時光淡填色：同一個色相、飽和、亮度 50%（黃 → #FFB800 一帶），不會在白底上變成髒黃 */
export function frameFillOn(color) {
  let [h, s2] = hexToHsl(color);
  if (s2 <= .05) return color;
  if (h >= 40 && h <= 70) h = 43;
  return hslToHex(h, Math.max(s2, .9), .5);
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
