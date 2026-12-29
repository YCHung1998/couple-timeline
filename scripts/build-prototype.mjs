// 產生 prototype.html：雙擊就能用 file:// 打開的單一檔案，內容跟正式站同一份程式（public/、src/state.js）。
// 兩支「手機」各是一個 iframe（我 / 對方），後端換成這個頁面裡的假伺服器（存在 localStorage），
// 右邊有時間快轉、重設資料，以及 CHANGELOG.md 的修正紀錄。
// 用法：npm run proto（npm test 會檢查 prototype.html 有沒有跟上）
import { readFileSync, writeFileSync, existsSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { runEval } from '../rag/eval.mjs';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');

// 把一個 ES module 包成 IIFE：import 換成從前面模組解構，export 收集後回傳。
// 模組名稱＝相對 public/ 的路徑（core.mjs、ui/home.js）；import 的相對路徑依所在資料夾解析，可以跨多行
const EXPORTS = {};
const IMPORT_RE = /^import \{([^}]+)\} from '(\.{1,2}\/[\w./-]+)';\n/gm;
const resolve = (from, spec) => {
  const parts = from.split('/').slice(0, -1);
  for (const seg of spec.split('/')) { if (seg === '..') parts.pop(); else if (seg !== '.') parts.push(seg); }
  return parts.join('/');
};
const importsOf = (name, src) => [...src.matchAll(IMPORT_RE)].map(m => resolve(name, m[2]));
function wrap(name, src) {
  const imports = [], exportsList = [];
  src = src.replace(IMPORT_RE, (_, names, spec) => {
    const file = resolve(name, spec), list = names.split(',').map(x => x.trim()).filter(Boolean);
    for (const n of list)   // 先包的模組要真的有 export 這個名字
      if (!(EXPORTS[file] || []).includes(n)) throw new Error(`${name} 要 import 的 ${n} 在 ${file} 找不到`);
    imports.push(`const { ${list.join(', ')} } = __mod[${JSON.stringify(file)}];`); return '';
  });
  src = src.replace(/^export (const|let|function|class|async function) ([\w$]+)/gm, (_, kw, id) => { exportsList.push(id); return `${kw} ${id}`; });
  EXPORTS[name] = exportsList;
  if (/^\s*(import|export)\b/m.test(src)) throw new Error(`${name}：有無法處理的 import/export`);
  return `__mod[${JSON.stringify(name)}] = (() => {\n${imports.join('\n')}\n${src}\nreturn { ${exportsList.join(', ')} };\n})();\n`;
}
// 從入口開始照 import 收集所有模組，被依賴的排前面（不能繞圈）
function collect(entry, patches) {
  const order = [], state = {};
  const visit = name => {
    if (state[name] === 2) return;
    if (state[name] === 1) throw new Error('模組繞圈：' + name);
    state[name] = 1;
    let src = read('public/' + name);
    for (const [a, b] of patches[name] || []) src = must(src, a, b);
    for (const dep of importsOf(name, src)) visit(dep);
    state[name] = 2;
    order.push([name, src]);
  };
  visit(entry);
  for (const f of Object.keys(patches)) if (!state[f]) throw new Error('要替換的模組沒被用到：' + f);
  return order;
}
// 用函式替換：程式碼裡有 $& 這種字（例如註解）也不會被當成特殊替換符號
const must = (s, a, b) => { if (!s.includes(a)) throw new Error('找不到要替換的片段：' + a.slice(0, 60)); return s.replace(a, () => b); };

// 翻譯表（public/locales/<語言>.json）直接內嵌：file:// 打開時抓不到
const locales = () => Object.fromEntries(['en', 'ja', 'ko'].filter(l => existsSync(new URL(`public/locales/${l}.json`, root))).map(l => [l, JSON.parse(read(`public/locales/${l}.json`))]));
export function buildPrototype() {
  // ── 手機裡的 App：index.html＋內嵌 CSS 與所有模組 ──
  // prototype 專用的替換：網址參數、時區、另一支手機改資料時立刻同步
  const modules = collect('app.js', {
    'ui/help.js': [
      ['let loaded;', "import { GUIDES, GUIDES_I18N } from '../guides.mjs';\nlet loaded;"],
      ["const response = await fetch('/guides/' + lang + '.json');", "const response = { ok: true, json: () => GUIDES_I18N[lang] || GUIDES };"],
    ],
    'ui/ctx.js': [
      ['new URLSearchParams(location.search)', 'new URLSearchParams(window.__SEARCH || location.search)'],
      // 手機的時區由外層指定（每支手機各自的「所在地」，可以模擬出差）
      ['export const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;', 'export const deviceTz = window.__DEVICE_TZ || Intl.DateTimeFormat().resolvedOptions().timeZone;'],
    ],
    'ui/api.js': [["export const pull = guard(async () => (await api('GET', `/api/rooms/${room}`)).state);",
      "export const pull = guard(async () => (await api('GET', `/api/rooms/${room}`)).state);\nwindow.__pull = pull;   // prototype：另一支手機改了資料時立刻同步"]],
  });
  // 說明書的動畫示範：file:// 打開時讀不到 /guides/*.gif，改成直接內嵌（data: 網址）
  const gifData = name => 'data:image/gif;base64,' + readFileSync(new URL(`public/guides/${name}.gif`, root)).toString('base64');
  const bundle = 'const __mod = {};\n' + modules.map(([n, s]) => wrap(n, n === 'guides.mjs' ? s.replace(/\/guides\/([\w-]+)\.gif/g, (_, g) => gifData(g)) : s)).join('\n');
  let html = read('public/index.html');
  html = html.replace(/<link rel="(apple-touch-icon|icon|manifest)"[^>]*>\n/g, '');
  html = must(html, '<link rel="stylesheet" href="/style.css">', `<style>\n${read('public/style.css')}</style>`);
  html = must(html, '<script type="module" src="/app.js"></script>',
    `<script>\n// prototype：網址參數、時間快轉、後端都接到外層頁面\nwindow.__SEARCH = '__SEARCH__';\nwindow.__DEVICE_TZ = '__DEVTZ__';\n` +
    `{ const real = Date.now.bind(Date); Date.now = () => real() + (parent.__off || 0); }\n` +
    `window.fetch = (url, opt) => parent.__fetch(String(url), opt);\nwindow.__LOCALES = ${JSON.stringify(locales()).replace(/<\/(script)/gi, '<\\/$1')};\n</script>\n<script type="module">\n${bundle}</script>`);

  const state = wrap('state.js', read('src/state.js'));
  const ragMod = wrap('guide-chunks.js', read('src/guide-chunks.js')) + ['en', 'ja', 'ko'].map(l => wrap(`rag-lang/${l}.js`, read(`src/rag-lang/${l}.js`))).join('') + wrap('rag.js', read('src/rag.js'));   // 問問看：prototype 不呼叫 Claude，用同一份說明書段落做關鍵字檢索
  const coreMod = wrap('core.mjs', read('public/core.mjs'));          // 外層也要 core：模擬小工具通知用同一個 planNotifications
  const changelog = mdToHtml(read('CHANGELOG.md'));
  const version = read('public/version.mjs').match(/VERSION = '([^']+)'/)[1];
  const hash = createHash('sha256').update(html + state + coreMod + changelog).digest('hex').slice(0, 8);
  const json = s => JSON.stringify(s).replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');

  return `<!DOCTYPE html>
<!--
  PROTOTYPE（自動產生，不要手改）— node scripts/build-prototype.mjs
  跟正式站 https://couple-timeline.yicheng-self.workers.dev 同一份程式；後端換成本頁的假伺服器（localStorage）。
  v${version}（${hash}）
-->
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>PROTOTYPE — 我們的時間</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  [hidden] { display: none !important; }   /* main 有 display:grid，hidden 才藏得住（分頁切換） */
  body { margin: 0; font: 14px/1.5 -apple-system, "PingFang TC", sans-serif; background: #111114; color: #E5E5EA; }
  .banner { padding: 10px 20px; background: #2C2C2E; font-size: 13px; color: #AEAEB2; border-bottom: .5px solid #3A3A3C; }
  .banner b { color: #FFF; }
  main { display: grid; grid-template-columns: auto minmax(300px, 1fr); gap: 24px; padding: 20px; align-items: start; }
  @media (max-width: 1180px) { main { grid-template-columns: 1fr; } }
  .phones { display: flex; gap: 24px; flex-wrap: wrap; }
  .phone h3 { margin: 0 0 8px; font-size: 13px; font-weight: 600; color: #AEAEB2; text-align: center; }
  .phone iframe { display: block; width: 393px; height: 852px; border: 0; border-radius: 44px; background: #000; box-shadow: 0 0 0 10px #1C1C1E, 0 0 0 11px #3A3A3C; margin: 11px; }
  aside { position: sticky; top: 20px; }
  .card { background: #1C1C1E; border-radius: 14px; padding: 16px; margin-bottom: 16px; }
  .homemock { position: relative; width: 390px; height: 460px; border-radius: 28px; overflow: hidden; margin: 10px 0; zoom: .78; }
  .homemock canvas#wpCanvas { position: absolute; inset: 0; }
  .homemock .wg { position: absolute; left: 26px; top: 60px; width: 338px; height: 158px; border-radius: 22px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,.25); }
  .homemock .wg canvas, .homemock .wg #wgSvg { position: absolute; inset: 0; }
  .homemock .wg #wgSvg svg { display: block; width: 338px; height: 158px; }
  label.chk { display: inline-flex; gap: 6px; align-items: center; color: #EBEBF5; font-size: 14px; }
  .card h2 { margin: 0 0 10px; font-size: 15px; }
  .row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  input[type=range] { flex: 1; min-width: 160px; }
  button { background: #2C2C2E; color: #0091FF; border: 0; border-radius: 8px; padding: 7px 12px; font: inherit; cursor: pointer; }
  #offLabel { font-variant-numeric: tabular-nums; min-width: 9em; }
  .log h3 { font-size: 14px; margin: 18px 0 6px; color: #FFF; }
  .log h3:first-of-type { margin-top: 4px; }
  .log ul { margin: 0; padding-left: 18px; color: #C7C7CC; }
  .log li { margin: 3px 0; }
  .log p { color: #8E8E93; margin: 0 0 6px; font-size: 13px; }
  code { background: #2C2C2E; padding: 1px 5px; border-radius: 5px; font-size: 12px; }
  .hint { color: #8E8E93; font-size: 12px; margin: 8px 0 0; }
  .nout { margin-top: 10px; display: grid; gap: 8px; }
  .nout .ph { background: #2C2C2E; border-radius: 10px; padding: 10px 12px; font-size: 13px; }
  .nout .ph b { color: #FFF; }
  .nout .ph ul { margin: 6px 0 0; padding-left: 18px; color: #C7C7CC; }
  .nout .ph .none { color: #8E8E93; }
  /* 分頁：App 原型｜RAG 研發 */
  .tabs { display: inline-flex; gap: 4px; margin-left: 14px; vertical-align: middle; }
  .tabs button { padding: 4px 12px; color: #AEAEB2; background: #3A3A3C; }
  .tabs button[aria-pressed="true"] { background: #0A84FF; color: #FFF; font-weight: 600; }
  .ragdev { padding: 20px; max-width: 1400px; }
  .ragdev h2 small { font-weight: 400; color: #8E8E93; font-size: 12px; margin-left: 8px; }
  .metrics { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 10px; }
  .metrics .m { background: #2C2C2E; border-radius: 12px; padding: 12px; display: grid; gap: 2px; }
  .metrics .m b { font-size: 26px; color: #FFF; font-variant-numeric: tabular-nums; }
  .metrics .m.good b { color: #30D158; } .metrics .m.bad b { color: #FF453A; }
  .metrics .m span { font-weight: 600; } .metrics .m small { color: #8E8E93; font-size: 12px; line-height: 1.4; }
  .ragdev table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .ragdev th, .ragdev td { text-align: left; padding: 6px 8px; border-top: .5px solid #3A3A3C; vertical-align: top; }
  .ragdev th { color: #8E8E93; font-weight: 500; border-top: 0; }
  .ragdev .ok { color: #30D158; } .ragdev .mid { color: #FFD60A; } .ragdev .no { color: #FF453A; }
  .ragdev .warn { background: #3A2A10; border-radius: 10px; padding: 8px 12px; color: #FFD60A; }
  .ragdev .how ol { margin: 0 0 8px; padding-left: 20px; } .ragdev .how li { margin: 4px 0; }
  .ragdev .filters { margin-bottom: 8px; } .ragdev select { background: #2C2C2E; color: #E5E5EA; border: 0; border-radius: 8px; padding: 6px 8px; font: inherit; }
  .ragdev input[type=text] { background: #2C2C2E; color: #FFF; border: 0; border-radius: 8px; padding: 8px 10px; font: inherit; }
  .ragout { margin-top: 10px; display: grid; gap: 6px; }
  .hitrow { display: grid; grid-template-columns: minmax(220px, 2fr) 3fr 50px; gap: 10px; align-items: center; }
  .hitrow i { display: block; height: 8px; border-radius: 4px; background: #0A84FF; }
  .ragout .ans { background: #2C2C2E; border-radius: 10px; padding: 10px 12px; margin-top: 6px; }
  .chunks { display: flex; flex-wrap: wrap; gap: 6px; }
  .chunks span { background: #2C2C2E; border-radius: 8px; padding: 3px 8px; font-size: 12px; } .chunks span b { color: #30D158; margin-left: 4px; }
  .chunks span.zero { outline: 1px solid #FF453A; } .chunks span.zero b { color: #FF453A; }
  details summary { cursor: pointer; color: #0A84FF; }
</style>
</head>
<body>
<div class="banner"><b>PROTOTYPE</b> · 跟正式站同一份程式，雙擊就能開 · 兩支手機的資料互相同步（存在這台電腦的瀏覽器裡）· <b>v${version}</b>（${hash}）<nav class="tabs" aria-label="分頁"><button data-tab="app" aria-pressed="true">App 原型</button><button data-tab="rag" aria-pressed="false">RAG 研發</button></nav></div>
<main id="tab-app">
  <div class="phones">
    <div class="phone"><h3>我的手機（me=0）</h3><iframe id="p0" title="我的手機"></iframe></div>
    <div class="phone"><h3>對方的手機（me=1）</h3><iframe id="p1" title="對方的手機"></iframe></div>
  </div>
  <aside>
    <div class="card">
      <h2>iPhone 主畫面：毛玻璃小工具</h2>
      <div class="row"><button data-wp="sunset">夕陽桌布</button><button data-wp="ocean">海</button><button data-wp="city">夜景</button><button data-wp="paper">淺色</button><label class="chk"><input type="checkbox" id="glassOn" checked> 玻璃背景</label></div>
      <div class="homemock" id="homeMock"><canvas id="wpCanvas" width="390" height="460"></canvas><div class="wg" id="wgBox"><canvas id="wgGlass" width="338" height="158"></canvas><div id="wgSvg"></div></div></div>
      <p class="hint">跟 iPhone 上同一套算法：裁出小工具背後那塊桌布 → 模糊（Scriptable 在設定時用 WebView 的 canvas 做一次）→ 依亮度疊黑／疊白到字讀得清楚（core.glassTint）→ 上緣反光、1pt 亮邊 → 內容。iPhone 上要在 Scriptable 裡打開小工具程式，選「設定玻璃背景」，再選一張空白主畫面的截圖。</p>
    </div>
    <div class="card">
      <h2>時間快轉</h2>
      <div class="row"><input id="off" type="range" min="-1440" max="1440" step="15" value="0"><span id="offLabel">現在</span><button id="now">回到現在</button></div>
      <p class="hint">拖動看不同時刻的時間軸、共同時光、睡眠。</p>
    </div>
    <div class="card">
      <h2>資料</h2>
      <div class="row"><button id="reset">重設成範例資料</button><button id="onboardBtn">看新手引導（我的手機）</button><button id="notJoinedBtn">看「對方還沒加入」</button></div>
      <p class="hint">iPhone 主畫面小工具長得跟手機畫面最上面的卡片一樣；時鐘與倒數在小工具上是 iOS 計時文字，每秒跳。</p>
    </div>
    <div class="card">
      <h2>模擬 iPhone 捷徑（專注模式）</h2>
      <div class="row"><button id="focusOn">Eason 開勿擾</button><button id="focusOff">Eason 關勿擾</button></div>
      <p class="hint">等於 iPhone 開／關專注模式時，捷徑自動化送出的 POST。對方手機上 Eason 的名字旁會出現「勿擾」。</p>
    </div>
    <div class="card">
      <h2>模擬小工具通知</h2>
      <div class="row"><button id="nRun">模擬兩支手機的小工具更新</button><button id="travel">模擬：Eason 人在東京</button><button id="trip">模擬：Blaire 出差到倫敦</button></div>
      <div id="nOut" class="nout"></div>
      <p class="hint">iPhone 小工具每次更新（通常 5–30 分鐘）時，用跟這裡一樣的規則決定要排哪些通知。範例資料裡 Eason 開了通知（設定 → 進階 → 通知）。試試：對方手機按 ♥ 後再按「模擬」。「人在東京」＝ Eason 的手機時區變成東京，首頁會出現「更新時區」提示。「Blaire 出差到倫敦」＝ Blaire 的時區改成倫敦（平常住紐約），Eason 那邊名字旁出現「· 倫敦」、首頁中間多一行。「聯絡」：Eason 那支已選 LINE（打開「分享給…」並先打好訊息；Blaire 在忙時按鈕上多一行小字）；Blaire 那支還沒設定，按了會打開設定頁。</p>
    </div>
    <div class="card log"><h2>修正紀錄</h2>${changelog}</div>
  </aside>
</main>
<section id="tab-rag" class="ragdev" hidden aria-label="RAG 研發"></section>
<script>
const __mod = {};
${state}
${coreMod}
${ragMod}
const { defaultState, applyPersonPatch, applySharedPatch, applyFocus } = __mod['state.js'];
const { validateAsk, offlineAnswer } = __mod['rag.js'];
const { planNotifications } = __mod['core.mjs'];
const APP = ${json(html)};
const LOADER = ${json(read('public/widget/loader.js'))};
const KEY = 'couple-timeline-prototype-v${version}';   // 換版本就換一份範例資料（新欄位才會出現）
// 下一次「當地 hour 點整」的時間點（還沒到就是今天的，過了就是明天的）
function nextLocal(tz, hour) {
  const o = {}, now = Date.now();
  for (const p of new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', hour: '2-digit', minute: '2-digit' }).formatToParts(now)) o[p.type] = p.value;
  const diff = ((hour * 60 - (+o.hour % 24) * 60 - +o.minute) % 1440 + 1440) % 1440 || 1440;
  return Math.floor(now / 60e3) * 60e3 + diff * 60e3;
}
function sample() {
  const s = defaultState('Asia/Taipei'), now = Date.now(), M5 = 5 * 60e3;
  const r5 = t => Math.round(t / M5) * M5;
  Object.assign(s.people[0], { name: 'Eason', calShare: true, busyAt: now - 8 * 60e3,
    busy: [[r5(now - 15 * 60e3), r5(now + 45 * 60e3)], [nextLocal('Asia/Taipei', 16) - 2 * 3600e3, nextLocal('Asia/Taipei', 16)]] });   // 開會中＋下午 14–16
  const nyEnd = nextLocal('America/New_York', 12);                    // Blaire：紐約上班 9–12
  Object.assign(s.people[1], { name: 'Blaire', tz: 'America/New_York', calShare: true, busyAt: now - 3 * 60e3,
    busy: [[nyEnd - 3 * 3600e3, nyEnd]] });
  s.people.forEach(p => { p.busy = p.busy.sort((a, b) => a[0] - b[0]).filter(([a, b]) => b > now - 23 * 3600e3); p.onboarded = true; });
  // Blaire 剛傳了兩次「想你」；Eason 的勿擾剛關掉（精簡版：沒有留言、一鍵狀態）
  Object.assign(s.people[1], { pingAt: now - 3 * 60e3, pingN: 2 });
  s.people[0].focus = { on: false, at: now - 2 * 3600e3 };
  // 第 5 輪：Eason 週一到週五 09:00–18:00 上班（算忙）；Blaire 週末晚睡晚起
  s.people[0].work = { start: '09:00', end: '18:00', days: [1, 2, 3, 4, 5] };
  s.people[1].sleepWeekend = { start: '00:30', end: '10:00' };
  // 第 7 輪：Eason 開了小工具通知（共同時光前 10 分鐘、Blaire 傳 ♥）
  s.people[0].notify = { overlap: true, overlapLead: 10, msg: false, ping: true };
  // 第 8 輪：兩人平常住的時區（出差時對方看得到「· 倫敦」）
  s.people[0].homeTz = 'Asia/Taipei'; s.people[1].homeTz = 'America/New_York';
  s.people[1].pingH = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hourCycle: 'h23', hour: '2-digit' }).format(s.people[1].pingAt) % 24;   // 按 ♥ 那一刻紐約幾點（早安／晚安）
  return s;
}
let state;
try { state = JSON.parse(localStorage.getItem(KEY)) || sample(); } catch { state = sample(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };
const frames = [p0, p1];
const notify = () => setTimeout(() => frames.forEach(f => f.contentWindow && f.contentWindow.__pull && f.contentWindow.__pull()), 30);
const reply = (status, body) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
// 假伺服器：跟 src/worker.js 同樣的路由與驗證（驗證邏輯就是 src/state.js）
window.__fetch = async (url, opt = {}) => {
  const path = url.replace(/^[a-z]+:\\/\\/[^/]*/i, '').replace(/^null/, ''), method = (opt.method || 'GET').toUpperCase();
  const body = opt.body ? JSON.parse(opt.body) : null;
  if (path.startsWith('/widget/loader.js')) return reply(200, LOADER);
  if (method === 'GET' && /^\\/api\\/rooms\\/proto$/.test(path)) return reply(200, { state });
  if (method === 'POST' && path === '/api/ask') {          // 問問看：跟 Worker 同一個 validateAsk；回答改用說明書最相關的一段（不呼叫 Claude）
    const v = validateAsk(body);
    if (!v.ok) return reply(400, { errors: v.errors });
    await new Promise(r => setTimeout(r, 500));
    return reply(200, offlineAnswer(v));
  }
  let m = path.match(/^\\/api\\/rooms\\/proto\\/people\\/([01])$/), r;
  const f = path.match(/^\\/api\\/rooms\\/proto\\/people\\/([01])\\/focus\\/(on|off)$/);
  if (method === 'POST' && f) r = applyFocus(state, +f[1], f[2] === 'on', Date.now() + (window.__off || 0));   // iOS 捷徑（專注模式）
  else if (method === 'PATCH' && m) r = applyPersonPatch(state, +m[1], body, Date.now() + (window.__off || 0));
  else if (method === 'PATCH' && path === '/api/rooms/proto/shared') r = applySharedPatch(state, body);
  else return reply(404, { errors: ['找不到'] });
  if (f) { state = r.state; save(); notify(); return reply(200, { ok: true, focus: state.people[+f[1]].focus }); }
  if (!r.ok) return reply(400, { errors: r.errors });
  state = r.state; save(); notify();
  return reply(200, { state });
};
// 每支手機的「所在地」時區（可以模擬 Eason 出差到東京）
const DEVTZ_KEY = KEY + ':devtz';
let devTz = ['Asia/Taipei', 'America/New_York'];
try { devTz = JSON.parse(localStorage.getItem(DEVTZ_KEY)) || devTz; } catch {}
// 精簡版：Eason 這支手機已經選好「聯絡」用 LINE（Blaire 那支還沒設定，按了會打開設定頁）——只存在這支手機
try { if (!localStorage.getItem('contact:proto:0')) localStorage.setItem('contact:proto:0', JSON.stringify({ k: 'line', v: '' })); } catch {}
const load = () => frames.forEach((f, i) => { f.srcdoc = APP.replace('__SEARCH__', () => '?room=proto&me=' + i).replace('__DEVTZ__', () => devTz[i]); });
// 模擬小工具通知：跟 iPhone 小工具同一個 planNotifications；每支手機記自己的 cache（第一次只記下、不送）
const NKEY = KEY + ':notify';
let nCache = [null, null];
try { nCache = JSON.parse(localStorage.getItem(NKEY)) || nCache; } catch {}
const fmtAt = (t, tz) => new Intl.DateTimeFormat('zh-TW', { timeZone: tz, month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(t);
const escH = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function runNotify(show) {
  const t = Date.now() + (window.__off || 0);
  const html = [0, 1].map(i => {
    const p = state.people[i], plan = planNotifications(state, i, t, nCache[i], 'proto-' + i), first = !nCache[i];
    nCache[i] = plan.cache;
    const tz = p.tz || 'UTC', items = [];
    for (const o of plan.schedule) items.push('排定 ' + fmtAt(o.at, tz) + '：' + escH(o.body));
    for (const id of plan.remove) items.push('取消已排的共同時光提醒');
    for (const o of plan.deliver) items.push('立刻送：' + escH(o.title) + '｜' + escH(o.body));
    const pending = plan.cache.overlapAt ? '目前排著：' + fmtAt(plan.cache.overlapAt, tz) + ' 的共同時光提醒' : '目前沒有排共同時光提醒';
    const n = p.notify || {};
    const off = !n.overlap && !n.msg && !n.ping;
    return '<div class="ph"><b>' + escH(p.name) + ' 的小工具</b>' + (off ? '（通知全關）' : '') +
      (items.length ? '<ul>' + items.map(x => '<li>' + x + '</li>').join('') + '</ul>' : '<div class="none">' + (first ? '第一次更新：只記下現況，不補送舊的' : '這次沒有新通知') + '</div>') +
      '<div class="none">' + pending + '</div></div>';
  }).join('');
  try { localStorage.setItem(NKEY, JSON.stringify(nCache)); } catch {}
  if (show) nOut.innerHTML = html;
}
nRun.onclick = () => runNotify(true);
const travelLabel = () => { travel.textContent = devTz[0] === 'Asia/Tokyo' ? '模擬：Eason 回到台北' : '模擬：Eason 人在東京'; };
travel.onclick = () => {
  devTz[0] = devTz[0] === 'Asia/Tokyo' ? 'Asia/Taipei' : 'Asia/Tokyo';
  try { localStorage.setItem(DEVTZ_KEY, JSON.stringify(devTz)); } catch {}
  travelLabel(); load();
};
travelLabel();
// Blaire 出差：她的時區改成倫敦、平常住的（homeTz）還是紐約 → Eason 那邊看到「Blaire · 倫敦」和留言板的「Blaire 換到倫敦時間」
const tripLabel = () => { trip.textContent = state.people[1].tz === 'Europe/London' ? '模擬：Blaire 回到紐約' : '模擬：Blaire 出差到倫敦'; };
trip.onclick = () => {
  const away = state.people[1].tz === 'Europe/London';
  const r = applyPersonPatch(state, 1, { tz: away ? 'America/New_York' : 'Europe/London', ...(state.people[1].homeTz ? {} : { homeTz: 'America/New_York' }) }, Date.now() + (window.__off || 0));
  if (r.ok) { state = r.state; save(); }
  devTz[1] = away ? 'America/New_York' : 'Europe/London';         // 她的手機也跟著到倫敦（不然她那邊會跳「你好像在紐約？」）
  try { localStorage.setItem(DEVTZ_KEY, JSON.stringify(devTz)); } catch {}
  tripLabel(); load();
};
tripLabel();
off.oninput = () => {
  window.__off = off.value * 60e3;
  const m = +off.value, a = Math.abs(m);
  offLabel.textContent = m ? (m > 0 ? '快轉 +' : '倒退 −') + Math.floor(a / 60) + ' 小時' + (a % 60 ? ' ' + (a % 60) + ' 分' : '') : '現在';
};
now.onclick = () => { off.value = 0; off.oninput(); };
reset.onclick = () => { state = sample(); save(); try { localStorage.setItem('contact:proto:0', JSON.stringify({ k: 'line', v: '' })); localStorage.removeItem('contact:proto:1'); } catch {} tripLabel(); nCache = [null, null]; devTz = ['Asia/Taipei', 'America/New_York']; try { localStorage.removeItem(NKEY); localStorage.removeItem(DEVTZ_KEY); } catch {} travelLabel(); runNotify(false); nOut.innerHTML = ''; load(); };
// 看新手引導：把「我的手機」變回第一次打開（名字、時區清空）
onboardBtn.onclick = () => {
  Object.assign(state.people[0], { name: '我', tz: null, onboarded: false });
  state.version++; save(); load();
};
// 看「對方還沒加入」：Blaire 的時區清空（我的手機顯示空心長條「等 Blaire 加入」、邀請按鈕；她的手機回到新手引導）
notJoinedBtn.onclick = () => {
  Object.assign(state.people[1], { tz: null, onboarded: false });
  state.version++; save(); load();
};
// 模擬 iOS 捷徑：Eason 開／關勿擾（打的就是正式的 POST …/focus/on|off 路由）
const focus = on => window.__fetch('/api/rooms/proto/people/0/focus/' + (on ? 'on' : 'off'), { method: 'POST' });
focusOn.onclick = () => focus(true);
focusOff.onclick = () => focus(false);
// ── iPhone 主畫面預覽：毛玻璃小工具（跟 public/widget/main.js 的 P.glass 同一套：模糊桌布 → glassTint → 反光、亮邊 → 內容） ──
{
  const { renderWidget, glassTint, themeOf } = __mod['core.mjs'];
  const WP = {   // 示範桌布（程式畫的）
    sunset: x => { const g = x.createLinearGradient(0, 0, 0, 460); g.addColorStop(0, '#2B1055'); g.addColorStop(.45, '#D53369'); g.addColorStop(1, '#FFB347'); x.fillStyle = g; x.fillRect(0, 0, 390, 460);
      for (const [cx, cy, r, c] of [[300, 120, 90, '#FFD86F'], [80, 260, 120, '#FF6F91'], [220, 400, 140, '#FFC75F']]) { const q = x.createRadialGradient(cx, cy, 0, cx, cy, r); q.addColorStop(0, c); q.addColorStop(1, c + '00'); x.fillStyle = q; x.fillRect(0, 0, 390, 460); } },
    ocean: x => { const g = x.createLinearGradient(0, 0, 390, 460); g.addColorStop(0, '#0F2027'); g.addColorStop(.5, '#2C5364'); g.addColorStop(1, '#00B4DB'); x.fillStyle = g; x.fillRect(0, 0, 390, 460);
      for (let i = 0; i < 9; i++) { x.strokeStyle = 'rgba(255,255,255,' + (.06 + i * .015) + ')'; x.lineWidth = 14; x.beginPath(); for (let px = 0; px <= 390; px += 10) x.lineTo(px, 140 + i * 36 + Math.sin(px / 40 + i) * 12); x.stroke(); } },
    city: x => { x.fillStyle = '#070B1E'; x.fillRect(0, 0, 390, 460);
      const cols = ['#FF5E7E', '#FFD166', '#06D6A0', '#4CC9F0', '#F72585', '#FFFFFF'];
      for (let i = 0; i < 60; i++) { const cx = (i * 97) % 390, cy = (i * 53) % 460, r = 8 + (i * 7) % 26, c = cols[i % cols.length]; const q = x.createRadialGradient(cx, cy, 0, cx, cy, r); q.addColorStop(0, c + 'CC'); q.addColorStop(1, c + '00'); x.fillStyle = q; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } },
    paper: x => { const g = x.createLinearGradient(0, 0, 390, 460); g.addColorStop(0, '#F5F0E8'); g.addColorStop(1, '#D9E4F5'); x.fillStyle = g; x.fillRect(0, 0, 390, 460);
      for (const [cx, cy, r, c] of [[90, 100, 110, '#FFD3B6'], [320, 330, 150, '#A8E6CF']]) { const q = x.createRadialGradient(cx, cy, 0, cx, cy, r); q.addColorStop(0, c); q.addColorStop(1, c + '00'); x.fillStyle = q; x.fillRect(0, 0, 390, 460); } },
  };
  let wp = 'sunset', avg = '#000000';
  const icons = x => { x.fillStyle = 'rgba(255,255,255,.55)'; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { x.beginPath(); x.roundRect(30 + c * 88, 250 + r * 70, 60, 60, 14); x.fill(); } };
  const paint = () => {
    const x = wpCanvas.getContext('2d'); WP[wp](x); icons(x);
    // 跟 Scriptable 一樣：裁出小工具後面那塊（多一圈）→ blur＋saturate；平均色拿去算玻璃濃淡
    const s = document.createElement('canvas'); s.width = 24; s.height = 24; const sx = s.getContext('2d');
    const src = document.createElement('canvas'); src.width = 390; src.height = 460; WP[wp](src.getContext('2d'));
    sx.drawImage(src, 26, 60, 338, 158, 0, 0, 24, 24); const d = sx.getImageData(0, 0, 24, 24).data; let R = 0, G = 0, B = 0;
    for (let i = 0; i < d.length; i += 4) { R += d[i]; G += d[i + 1]; B += d[i + 2]; }
    avg = '#' + [R, G, B].map(v => Math.round(v / (d.length / 4)).toString(16).padStart(2, '0')).join('').toUpperCase();
    const g = wgGlass.getContext('2d'); g.clearRect(0, 0, 338, 158); g.save(); g.filter = 'blur(14px) saturate(1.6)'; g.drawImage(src, -26, -60); g.restore();
    return src;
  };
  const draw = () => {
    if (!state || !state.people) return;
    const light = themeOf(state.people[0]).page === 'light', on = glassOn.checked;
    wgGlass.hidden = !on;
    let opts = { me: 0 };
    if (on) {
      paint();
      const g = wgGlass.getContext('2d'), t = glassTint(avg, light);
      g.fillStyle = (t.tint === '#ffffff' ? 'rgba(255,255,255,' : 'rgba(0,0,0,') + t.alpha + ')'; g.fillRect(0, 0, 338, 158);
      for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(255,255,255,' + (light ? .018 : .012) + ')'; g.fillRect(0, 0, 338, 158 * .45 * (1 - i / 12)); }
      g.strokeStyle = 'rgba(255,255,255,' + (light ? .5 : .18) + ')'; g.lineWidth = 1; g.beginPath(); g.roundRect(.5, .5, 337, 157, 21.5); g.stroke();
      g.fillStyle = 'rgba(255,255,255,' + (light ? .55 : .28) + ')'; g.fillRect(22, .5, 294, 1);
      opts = { me: 0, glass: { bg: t.bg } };
    } else paint();
    wgSvg.innerHTML = renderWidget(state, undefined, [0, 1], Date.now(), opts);
  };
  document.querySelectorAll('[data-wp]').forEach(b => b.onclick = () => { wp = b.dataset.wp; draw(); });
  glassOn.onchange = draw;
  draw(); setInterval(draw, 5000);
}
if (!nCache[0]) runNotify(false);          // 打開時先「更新」一次（只記下現況），之後的留言、想你才會變成通知
load();
</script>
<script>
// RAG 研發分頁：評分結果在建 prototype 時算好（rag/eval.mjs），「試試看」用上面同一份 src/rag.js
const RAG_REPORT = ${json(runEval())};
${read('scripts/proto-rag.js')}
</script>
</body>
</html>
`;
}

// CHANGELOG.md → HTML（只處理用到的語法：## 標題、- 清單、`code`、一般段落）
function mdToHtml(md) {
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/`([^`]+)`/g, '<code>$1</code>');
  let out = '', inList = false;
  for (const line of md.split('\n')) {
    if (/^- /.test(line)) { if (!inList) { out += '<ul>'; inList = true; } out += `<li>${esc(line.slice(2))}</li>`; continue; }
    if (inList) { out += '</ul>'; inList = false; }
    if (/^## /.test(line)) out += `<h3>${esc(line.slice(3))}</h3>`;
    else if (/^# /.test(line) || !line.trim()) continue;
    else out += `<p>${esc(line)}</p>`;
  }
  return out + (inList ? '</ul>' : '');
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  writeFileSync(new URL('prototype.html', root), buildPrototype());
  console.log('已產生 prototype.html');
}
