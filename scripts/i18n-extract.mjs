// 列出所有要翻譯的字 → public/locales/messages.json（原文 → 出現在哪些檔案）。npm run i18n
// 譯文放 public/locales/<語言>.json：{ "原文": "譯文" }。原文的 {name} 是變數，譯文要保留；「｜」分開的是長短幾種說法，譯文也要一樣多段。
// 來源：
//   1. 程式裡 tr('…')、N_('…') 的第一個參數（tr(條件 ? '甲' : '乙', …) 兩個都算）
//   2. core.mjs、tzpick.mjs 裡放在表格的字（狀態、城市、風格、樣式、星期…），用的地方才 tr(表格[k])
//   3. index.html 的文字、placeholder／aria-label／title／data-title；標 data-i18n-html 的整段 HTML
import { pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync, readdirSync, realpathSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
export const JS_FILES = ['public/core.mjs', 'public/tzpick.mjs', 'public/app.js', 'public/widget/main.js',
  ...readdirSync(new URL('public/ui/', root)).filter(f => f.endsWith('.js')).map(f => 'public/ui/' + f)];
const CJK = /[㐀-鿿！-～　-〿]/;
export const normKey = s => String(s).replace(/\s+/g, ' ').trim();   // 跟 public/ui/i18n.js 一樣

/** tr( 或 N_( 之後、第一個參數裡（括號深度 0、遇到逗號或右括號為止）的所有字串 */
export function callStrings(src) {
  const out = [];
  const re = /\b(?:tr|N_)\(/g;
  for (let m; (m = re.exec(src));) {
    let i = re.lastIndex, depth = 0;
    for (; i < src.length; i++) {
      const c = src[i];
      if (c === "'" || c === '"') {
        let j = i + 1, s = '';
        for (; j < src.length && src[j] !== c; j++) { if (src[j] === '\\') { s += src[j + 1]; j++; } else s += src[j]; }
        if (depth === 0) out.push(s);
        i = j; continue;
      }
      if (c === '`') { const j = src.indexOf('`', i + 1); i = j; continue; }       // 樣板字串不能當原文（裡面有 ${}）
      if (c === '(' || c === '[' || c === '{') depth++;
      else if (c === ')' || c === ']' || c === '}') { if (depth === 0) break; depth--; }
      else if (c === ',' && depth === 0) break;
    }
  }
  return out.filter(s => CJK.test(s));
}
export function htmlStrings(html) {
  html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  const out = [];
  html = html.replace(/<(\w+)([^>]*\sdata-i18n-html[^>]*)>([\s\S]*?)<\/\1>/g, (all, tag, attrs, inner) => { out.push(normKey(inner)); return `<${tag}${attrs}></${tag}>`; });
  for (const m of html.matchAll(/\s(?:placeholder|aria-label|title|data-title|content)="([^"]*)"/g)) out.push(normKey(m[1]));
  for (const m of html.matchAll(/>([^<]+)</g)) out.push(normKey(m[1]));
  return out.filter(s => s && CJK.test(s));
}
export async function tableStrings() {
  const core = await import(new URL('public/core.mjs', root));
  const { ZH } = await import(new URL('public/tzpick.mjs', root));
  const WD = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  return [...Object.values(core.STATUS_TEXT), ...Object.values(core.CITY_ZH), ...Object.values(core.THEMES).map(t => t.name),
    ...Object.values(core.VARIANTS).map(v => v.name), ...Object.values(core.CONTACT_KINDS), ...WD, ...Object.values(ZH).map(s => s.split(' ')[0])].filter(s => CJK.test(s));
}
export async function extract() {
  const where = new Map();
  const add = (s, f) => { if (!where.has(s)) where.set(s, new Set()); where.get(s).add(f); };
  for (const f of JS_FILES) for (const s of callStrings(read(f))) add(s, f);
  for (const s of await tableStrings()) add(s, 'public/core.mjs（表格）');
  for (const s of htmlStrings(read('public/index.html'))) add(s, 'public/index.html');
  return Object.fromEntries([...where].sort((a, b) => a[0].localeCompare(b[0], 'zh-Hant')).map(([s, fs]) => [s, [...fs].sort().join(', ')]));
}
export const placeholders = s => [...String(s).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const msgs = await extract();
  writeFileSync(new URL('public/locales/messages.json', root), JSON.stringify(msgs, null, 1) + '\n');
  console.log(`public/locales/messages.json：${Object.keys(msgs).length} 句要翻`);
  for (const lang of ['en', 'ja', 'ko']) {
    let d = null; try { d = JSON.parse(read(`public/locales/${lang}.json`)); } catch { console.log(`  ${lang}：還沒有譯文`); continue; }
    const miss = Object.keys(msgs).filter(k => !d[k]), extra = Object.keys(d).filter(k => !(k in msgs));
    console.log(`  ${lang}：缺 ${miss.length} 句、多 ${extra.length} 句（原文已經不用了）`);
  }
}
