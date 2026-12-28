// 網頁的語言：設定頁選的（只存在這支手機）＞手機的語言（navigator.languages）。翻譯表在 /locales/<語言>.json（原文 → 譯文）。
// 靜態的 index.html 不用加標記：載入後把每段文字、placeholder、aria-label…拿去查表；
// 句子中間夾著 <b> 的段落標 data-i18n-html，整段 HTML 一起翻（字序不同的語言才不會拆碎）。
import { setLocale, pickLang, LANGS } from '../core.mjs';

export const LANG_KEY = 'ourtime:lang';
export const savedLang = () => { try { const v = localStorage.getItem(LANG_KEY); return LANGS[v] ? v : ''; } catch { return ''; } };
export const chosenLang = () => savedLang() || pickLang(navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]);
/** 換語言（''＝跟手機）：存起來後重新載入，所有畫面一次換好 */
export function setLang(lang) {
  try { if (lang) localStorage.setItem(LANG_KEY, lang); else localStorage.removeItem(LANG_KEY); } catch {}
  location.reload();
}
export async function initLocale() {
  const lang = chosenLang();
  let dict = null;
  if (lang !== 'zh-TW') {
    dict = (window.__LOCALES && window.__LOCALES[lang]) || null;      // prototype 直接內嵌
    if (!dict) try { const r = await fetch(`/locales/${lang}.json`); if (r.ok) dict = await r.json(); } catch {}
  }
  setLocale(lang, dict);
  document.documentElement.lang = lang === 'zh-TW' ? 'zh-Hant-TW' : lang;
  if (dict) localizeDom(document, dict);
  return lang;
}
/** 跟 scripts/i18n-extract.mjs 同一套規則：空白壓成一個、去頭尾 */
export const normKey = s => String(s).replace(/\s+/g, ' ').trim();
const ATTRS = ['placeholder', 'aria-label', 'title', 'data-title', 'content'];
export function localizeDom(doc, dict) {
  const look = s => dict[normKey(s)];
  if (look(doc.title)) doc.title = look(doc.title);
  for (const el of doc.querySelectorAll('[data-i18n-html]')) { const v = look(el.innerHTML); if (v) el.innerHTML = v; }
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.parentElement.closest('[data-i18n-html], script, style')) continue;
    const raw = n.nodeValue, v = raw.trim() && look(raw);
    if (v) n.nodeValue = raw.replace(raw.trim(), v);
  }
  for (const el of doc.querySelectorAll(ATTRS.map(a => `[${a}]`).join(',')))
    for (const a of ATTRS) { const v = el.getAttribute(a); if (v && look(v)) el.setAttribute(a, look(v)); }
}
