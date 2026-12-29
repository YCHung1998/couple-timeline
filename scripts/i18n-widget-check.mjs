// 小工具在某個語言下會不會被截字：三種樣式 × 幾種狀態畫成 SVG，列出結尾是「…」（放不下被截）的字。
// node scripts/i18n-widget-check.mjs en [輸出資料夾]   → 有截字就列出來（exit 1）；給了資料夾就存 SVG 看
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { setLocale, renderWidget, previewFamily, textW } from '../public/core.mjs';
import { defaultState } from '../src/state.js';

const [lang = 'en', outDir] = process.argv.slice(2);
const dict = lang === 'zh-TW' ? null : JSON.parse(readFileSync(new URL(`../public/locales/${lang}.json`, import.meta.url), 'utf8'));
const H = 3600e3, t = Date.UTC(2026, 11, 28, 14, 0);
const base = () => {
  const s = defaultState('Asia/Taipei');
  s.people[0] = { ...s.people[0], name: 'Blaire', tz: 'Asia/Taipei', sleepStart: '00:30', sleepEnd: '08:00' };
  s.people[1] = { ...s.people[1], name: 'Ming', tz: 'America/Los_Angeles', sleepStart: '23:30', sleepEnd: '07:00' };
  return s;
};
const CASES = {
  normal: s => s,
  notJoined: s => { s.people[1] = { ...s.people[1], tz: '' }; return s; },
  busy: s => { Object.assign(s.people[1], { calShare: true, busyAt: t, busy: [[t - H, t + 3 * H]], sleepStart: '03:00', sleepEnd: '05:00' }); return s; },
  overlapNow: s => { Object.assign(s.people[0], { sleepStart: '02:00', sleepEnd: '09:00' }); Object.assign(s.people[1], { sleepStart: '01:00', sleepEnd: '05:00' }); return s; },
  hushOverlap: s => { Object.assign(s.people[0], { sleepStart: '02:00', sleepEnd: '09:00' }); Object.assign(s.people[1], { sleepStart: '01:00', sleepEnd: '05:00', focus: { on: true, at: Date.now() - 60e3 } }); return s; },   // 共同時光中、對方開勿擾（D8）
  noOverlap: s => { Object.assign(s.people[0], { sleepStart: '12:00', sleepEnd: '23:59' }); Object.assign(s.people[1], { sleepStart: '20:00', sleepEnd: '11:00' }); return s; },
  ping: s => { Object.assign(s.people[1], { pingAt: t - 5 * 60e3, pingN: 2, pingH: 22 }); return s; },
  focus: s => { s.people[1].focus = { on: true, at: t - 60e3 }; return s; },
};
// 繁中本身在同一格也截字的（極端的假資料）不算：只列「繁中放得下、這個語言放不下」的
const cutsOf = (l, d, save) => {
  setLocale(l, d);
  const out = new Map();
  for (const [name, f] of Object.entries(CASES)) for (const v of ['A', 'B', 'C']) {
    const svg = renderWidget(f(base()), v, [0, 1], t, { me: 0 });
    if (save) writeFileSync(`${outDir}/${l}-${v}-${name}.svg`, svg);
    out.set(`${v} ${name}`, [...svg.matchAll(/<text[^>]*>([^<]*…)<\/text>/g)].map(m => m[1]));
  }
  for (const [name,f] of Object.entries(CASES)) for (const family of ['accessoryCircular','accessoryRectangular','small','large']) {
    const svg = previewFamily(f(base()), [0,1], t, family);
    const issues = [];
    for (const [,x,size,anchor,txt] of svg.matchAll(/<text x="([\d.]+)" y="[^"]+" font-size="([\d.]+)"[^>]*text-anchor="(\w+)"[^>]*>([^<]*)<\/text>/g)) {
      const limit = family === 'small' ? 142 : family === 'accessoryRectangular' ? 160 : 322;
      if (anchor === 'start' && +x + textW(txt, +size, 'semibold') > limit + 1) issues.push(txt);
    }
    out.set(family + ' ' + name, issues);
    if (save) writeFileSync(outDir + '/' + l + '-' + family + '-' + name + '.svg', svg);
  }
  setLocale('zh-TW');
  return out;
};
if (outDir) mkdirSync(outDir, { recursive: true });
const zh = cutsOf('zh-TW', null, false), mine = cutsOf(lang, dict, !!outDir);
const cut = [...mine].filter(([k, v]) => v.length > (zh.get(k) || []).length).map(([k, v]) => `${k}: ${v.join(' ／ ')}`);
if (cut.length) { console.log(`${lang}：${cut.length} 處被截字（譯文太長，改短一點）：\n` + [...new Set(cut)].join('\n')); process.exit(1); }
console.log(`${lang}：沒有截字`);
