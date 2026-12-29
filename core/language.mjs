// 純函式：時區換算、睡眠判定、時間軸區段、共同時光倒數、widget 版面。  @our-time-core
// 瀏覽器、node --test、iPhone Scriptable 小工具三邊共用：不碰 DOM、不可有 import（Scriptable 端會把 export 拿掉後直接執行）。
// 會在 iPhone 的 Scriptable 裡跑：不要用 iOS 15.4 以後才有的語法（Array.prototype.at、Object.hasOwn、structuredClone…）。

/** 小工具畫面程式（public/widget/main.js）需要的介面版本：main.js 要求的版本比這裡新，小工具就改用上一組快取 */
export const CORE_API = 15;   // 15：FAMILY_SIZE、previewFamily（設定頁尺寸預覽 #24、Android 伺服器產圖 #25）；繪製的風格與光效改由 opts 傳（#12）； 14：LOCK、arcPath、lockRing、lockBars、lockInline（#18）； 13：renderLarge、renderLargeSvg、opts.large（#17）； 12：renderSmall、renderSmallSvg、svg(label,w,h)、row 的 size、skyMark 半徑、pingTag 的 tag（#19）； 11：upcomingRows、demoPartner、dayWord、aboutZh、renderWith 的 opts.demo、bar 的 opacity（#15）； 10：colorsFor、PRESET_AWAKE／PRESET_OVERLAP、THEMES.day.frame／frameFill（D3）； 9：底列 row 的 moon 項目；main.js 用 crescentPath； 8：painter 的 path（彎月、斷開的外框）、crescentPath、frameFillOn； 7：時間軸光效（BAR_FX、barFxOf、hueShift）； 6：毛玻璃（glassCrop、glassTint、renderWith 的 opts.glass）； 3：planNotifications、tzMoved（第 7 輪）；4：pingWord、widgetMsg、travelCity、cjkSpace（第 8 輪）；5：setLocale、tr（多語言）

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
