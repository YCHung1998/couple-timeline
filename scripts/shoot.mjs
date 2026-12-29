// 開發用截圖工具（不上線）：用 tests/scriptable-mock.mjs 跑真的 public/widget/main.js，
// 把小工具（背景圖＋疊上去的 iOS 文字 stack）畫成 HTML，再用 puppeteer-core＋本機 Chrome 截 PNG。
// 用法：node scripts/shoot.mjs <輸出資料夾> [--lang zh-TW|en|ja|ko] [--theme night|day|dusk|forest|mono]
// 會產生 families.png（小、小·勿擾、中、中·未加入、大、中·日光、鎖定長方形／一行／圓形）。
// 注意：計時文字畫成固定的「1:23:45」；字型用 Chrome 的蘋方／系統字，跟真機會有幾 pt 誤差。
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { installScriptable } from '../tests/scriptable-mock.mjs';
import { defaultState } from '../src/state.js';
const root = new URL('..', import.meta.url).pathname;
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '/tmp/shoot', LANG = arg('--lang', 'zh-TW'), THEME = arg('--theme', 'night');
mkdirSync(OUT, { recursive: true });
const read = p => readFileSync(root + 'public/' + p, 'utf8');
const ROOM = 'testroom_aaaaaaaaaaaaaaaa', LINK = `https://example.test/?room=${ROOM}&me=0&lang=${LANG}`;
const SZ = { small: [158, 158], medium: [338, 158], large: [338, 354], accessoryRectangular: [160, 72], accessoryInline: [240, 24], accessoryCircular: [72, 72] };
const mk = (o = {}) => { const s = defaultState('Asia/Taipei'), t = Date.now();
  Object.assign(s.people[0], { name: 'Eason', onboarded: true, theme: o.theme || THEME });
  if (!o.notJoined) Object.assign(s.people[1], { name: 'Blaire', tz: 'America/New_York', homeTz: 'America/New_York', onboarded: true, pingAt: t - 120e3, pingN: 2 });
  if (o.focus) s.people[1].focus = { on: true, at: t - 3e5 };
  return s; };
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const font = f => !f ? '' : /^(PingFang|Hiragino|AppleSD)/.test(f.w) ? `font-family:'${f.w.split('-')[0]}';font-size:${f.size}px;font-weight:${/Semi|W6/.test(f.w) ? 600 : 400}` : `font-size:${f.size}px;font-weight:${{ bold: 700, semibold: 600, heavy: 800 }[f.w] || 400}`;
const pad = p => p ? `padding:${p.map(v => v + 'px').join(' ')};` : '';
const node = (it, horiz) => {
  if ('spacer' in it) return it.spacer == null ? '<div style="flex:1"></div>' : `<div style="flex:0 0 ${it.spacer}px"></div>`;
  if (it.image) return `<div style="width:${it.imageSize ? it.imageSize.width : 20}px;height:${it.imageSize ? it.imageSize.height : 20}px;flex:none;background:url('data:image/svg+xml,${encodeURIComponent(it.image.svg ? it.image.svg() : '')}') 0 0/100% 100%"></div>`;
  if (it.text !== undefined) return `<div style="${font(it.font)};color:${it.textColor ? it.textColor.hex : '#fff'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0">${esc(it.text)}</div>`;
  if (it.date) return `<div style="${font(it.font)};color:${it.textColor ? it.textColor.hex : '#fff'};white-space:nowrap;flex:1;text-align:${it.align === 'right' ? 'right' : 'left'}">1:23:45</div>`;   // rightAlignText 也照做
  if (it.items) return stack(it);
  return '';
};
const stack = st => { const h = !!st.horizontal, al = st.alignBottom ? 'flex-end' : st.alignTop ? 'flex-start' : 'center';
  const sz = st.size ? `${st.size.width ? `width:${st.size.width}px;` : ''}${st.size.height ? `height:${st.size.height}px;` : ''}flex:none;` : '';
  return `<div style="display:flex;flex-direction:${h ? 'row' : 'column'};align-items:${h ? al : 'stretch'};${sz}${pad(st.padding)}min-width:0">${st.items.map(i => node(i, h)).join('')}</div>`; };
const CASES = [['small', {}, '小'], ['small', { focus: true }, '小·勿擾'], ['medium', {}, '中'], ['medium', { notJoined: true }, '中·未加入'], ['large', {}, '大'],
  ['medium', { theme: 'day' }, '中·日光'], ['medium', { focus: true }, '中·勿擾'], ['accessoryRectangular', {}, '鎖定·長方形'], ['accessoryInline', {}, '鎖定·一行'], ['accessoryCircular', {}, '鎖定·圓形']];
const html = [];
for (const [fam, o, lab] of CASES) {
  const state = mk(o);
  const files = { '/widget/main.js': read('widget/main.js'), '/core.mjs': read('core.mjs'), [`/api/rooms/${ROOM}`]: () => JSON.stringify({ state }),
    [`/locales/${LANG}.json`]: LANG === 'zh-TW' ? '{}' : read(`locales/${LANG}.json`) };
  let w; try { w = await installScriptable({ files, family: fam, parameter: LINK, screenWidth: 393 }).run(); } catch (e) { html.push(`<div style="color:#f66">${lab}: ${esc(e.message)}</div>`); continue; }
  const [W, H] = SZ[fam], bg = w.backgroundImage && w.backgroundImage.svg ? `background:url('data:image/svg+xml,${encodeURIComponent(w.backgroundImage.svg())}') 0 0/100% 100%;` : `background:${w.backgroundColor ? w.backgroundColor.hex : '#1c1c1e'};`;
  html.push(`<div style="margin:12px;display:inline-block;vertical-align:top"><div style="color:#aaa;font:12px sans-serif">${lab}</div><div style="position:relative;width:${W}px;height:${H}px;border-radius:${fam.startsWith('accessory') ? (fam === 'accessoryCircular' ? 36 : 8) : 22}px;overflow:hidden;${bg}"><div style="position:absolute;inset:0;display:flex;flex-direction:column;${pad(w.padding)}">${w.items.map(i => node(i, false)).join('')}</div></div></div>`);
}
const file = `${OUT}/families.html`;
writeFileSync(file, `<!doctype html><meta charset="utf-8"><body style="background:#3a3a3c;font-family:-apple-system,'PingFang TC',sans-serif;zoom:2;width:900px">${html.join('')}</body>`);
const puppeteer = createRequire(root + 'package.json')('puppeteer-core');
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const p = await b.newPage(); await p.setViewport({ width: 1800, height: 1000 });
await p.goto('file://' + file); await new Promise(r => setTimeout(r, 300));
await p.screenshot({ path: `${OUT}/families.png`, fullPage: true }); await b.close();
console.log(`${OUT}/families.png`);
