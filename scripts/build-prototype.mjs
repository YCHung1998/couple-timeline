// 產生 prototype.html：雙擊就能用 file:// 打開的單一檔案，內容跟正式站同一份程式（public/、src/state.js）。
// 兩支「手機」各是一個 iframe（我 / 對方），後端換成這個頁面裡的假伺服器（存在 localStorage），
// 右邊有時間快轉、重設資料，以及 CHANGELOG.md 的修正紀錄。
// 用法：npm run proto（npm test 會檢查 prototype.html 有沒有跟上）
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');

// 把一個 ES module 包成 IIFE：import 換成從前面模組解構，export 收集後回傳
const EXPORTS = {};
function wrap(name, src) {
  const imports = [], exportsList = [];
  src = src.replace(/^import \{([^}]+)\} from '\.\/([\w.]+)';\n/gm, (_, names, file) => {
    for (const n of names.split(',').map(x => x.trim()).filter(Boolean))   // 先包的模組要真的有 export 這個名字
      if (!(EXPORTS[file] || []).includes(n)) throw new Error(`${name} 要 import 的 ${n} 在 ${file} 找不到`);
    imports.push(`const {${names}} = __mod[${JSON.stringify(file)}];`); return '';
  });
  src = src.replace(/^export (const|let|function|class) (\w+)/gm, (_, kw, id) => { exportsList.push(id); return `${kw} ${id}`; });
  EXPORTS[name] = exportsList;
  if (/^\s*(import|export)\b/m.test(src)) throw new Error(`${name}：有無法處理的 import/export`);
  return `__mod[${JSON.stringify(name)}] = (() => {\n${imports.join('\n')}\n${src}\nreturn { ${exportsList.join(', ')} };\n})();\n`;
}
const must = (s, a, b) => { if (!s.includes(a)) throw new Error('找不到要替換的片段：' + a.slice(0, 60)); return s.replace(a, b); };

export function buildPrototype() {
  // ── 手機裡的 App：index.html＋內嵌 CSS 與所有模組 ──
  let app = read('public/app.js');
  app = must(app, 'new URLSearchParams(location.search)', 'new URLSearchParams(window.__SEARCH || location.search)');
  app = must(app, "const pull = guard(async () => (await api('GET', `/api/rooms/${room}`)).state);",
    "const pull = guard(async () => (await api('GET', `/api/rooms/${room}`)).state);\nwindow.__pull = pull;   // prototype：另一支手機改了資料時立刻同步");
  const modules = [['version.mjs', read('public/version.mjs')], ['tzdata.mjs', read('public/tzdata.mjs')], ['core.mjs', read('public/core.mjs')],
    ['tzpick.mjs', read('public/tzpick.mjs')], ['app.js', app]];
  const bundle = 'const __mod = {};\n' + modules.map(([n, s]) => wrap(n, s)).join('\n');
  let html = read('public/index.html');
  html = html.replace(/<link rel="(apple-touch-icon|icon|manifest)"[^>]*>\n/g, '');
  html = must(html, '<link rel="stylesheet" href="/style.css">', `<style>\n${read('public/style.css')}</style>`);
  html = must(html, '<script type="module" src="/app.js"></script>',
    `<script>\n// prototype：網址參數、時間快轉、後端都接到外層頁面\nwindow.__SEARCH = '__SEARCH__';\n` +
    `{ const real = Date.now.bind(Date); Date.now = () => real() + (parent.__off || 0); }\n` +
    `window.fetch = (url, opt) => parent.__fetch(String(url), opt);\n</script>\n<script type="module">\n${bundle}</script>`);

  const state = wrap('state.js', read('src/state.js'));
  const changelog = mdToHtml(read('CHANGELOG.md'));
  const version = read('public/version.mjs').match(/VERSION = '([^']+)'/)[1];
  const hash = createHash('sha256').update(html + state + changelog).digest('hex').slice(0, 8);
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
</style>
</head>
<body>
<div class="banner"><b>PROTOTYPE</b> · 跟正式站同一份程式，雙擊就能開 · 兩支手機的資料互相同步（存在這台電腦的瀏覽器裡）· <b>v${version}</b>（${hash}）</div>
<main>
  <div class="phones">
    <div class="phone"><h3>我的手機（me=0）</h3><iframe id="p0" title="我的手機"></iframe></div>
    <div class="phone"><h3>對方的手機（me=1）</h3><iframe id="p1" title="對方的手機"></iframe></div>
  </div>
  <aside>
    <div class="card">
      <h2>時間快轉</h2>
      <div class="row"><input id="off" type="range" min="-1440" max="1440" step="15" value="0"><span id="offLabel">現在</span><button id="now">回到現在</button></div>
      <p class="hint">拖動看不同時刻的時間軸、共同時光、睡眠。</p>
    </div>
    <div class="card">
      <h2>資料</h2>
      <div class="row"><button id="reset">重設成範例資料</button></div>
      <p class="hint">iPhone 主畫面小工具長得跟手機畫面最上面的卡片一樣；時鐘與倒數在小工具上是 iOS 計時文字，每秒跳。</p>
    </div>
    <div class="card log"><h2>修正紀錄</h2>${changelog}</div>
  </aside>
</main>
<script>
const __mod = {};
${state}
const { defaultState, applyPersonPatch, applySharedPatch } = __mod['state.js'];
const APP = ${json(html)};
const LOADER = ${json(read('public/widget/loader.js'))};
const KEY = 'couple-timeline-prototype';
function sample() {
  const s = defaultState('Asia/Taipei');
  Object.assign(s.people[0], { name: 'Eason', msg: '剛下班，搭捷運中', msgAt: Date.now() - 20 * 60e3 });
  Object.assign(s.people[1], { name: '小美', tz: 'America/New_York', msg: '早安～想你', msgAt: Date.now() - 5 * 60e3, msgFx: 'hearts' });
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
  let m = path.match(/^\\/api\\/rooms\\/proto\\/people\\/([01])$/), r;
  if (method === 'PATCH' && m) r = applyPersonPatch(state, +m[1], body, Date.now() + (window.__off || 0));
  else if (method === 'PATCH' && path === '/api/rooms/proto/shared') r = applySharedPatch(state, body);
  else return reply(404, { errors: ['找不到'] });
  if (!r.ok) return reply(400, { errors: r.errors });
  state = r.state; save(); notify();
  return reply(200, { state });
};
const load = () => frames.forEach((f, i) => { f.srcdoc = APP.replace('__SEARCH__', '?room=proto&me=' + i); });
off.oninput = () => {
  window.__off = off.value * 60e3;
  const m = +off.value, a = Math.abs(m);
  offLabel.textContent = m ? (m > 0 ? '快轉 +' : '倒退 −') + Math.floor(a / 60) + ' 小時' + (a % 60 ? ' ' + (a % 60) + ' 分' : '') : '現在';
};
now.onclick = () => { off.value = 0; off.oninput(); };
reset.onclick = () => { state = sample(); save(); load(); };
load();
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

if (import.meta.url === `file://${process.argv[1]}`) {
  writeFileSync(new URL('prototype.html', root), buildPrototype());
  console.log('已產生 prototype.html');
}
