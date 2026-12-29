// 產生說明書裡的動畫示範（public/guides/*.gif）：用 HTML 畫出示意畫面，Chrome 一格一格截圖，ffmpeg 接成 GIF。
// 用法：npm run gifs（要有 Google Chrome 與 ffmpeg；改了下面的步驟才需要重跑，產生的 GIF 會進 git）
// 畫面是「示意圖」：只畫找按鈕需要的部分（位置、字），不是真的截圖，也不放任何 App 的商標。
import puppeteer from 'puppeteer-core';
import { readFileSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const W = 270, H = 480, FPS = 10;
const chrome = process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' };
const out = fileURLToPath(new URL('../public/guides/', import.meta.url));

const arg = process.argv.indexOf('--lang');
const lang = arg < 0 ? 'zh-TW' : process.argv[arg + 1];
const column = ['zh-TW', 'en', 'ja', 'ko'].indexOf(lang);
if (column < 0) throw new Error('--lang zh-TW|en|ja|ko');
const labels = JSON.parse(readFileSync(new URL('./gif-labels.json', import.meta.url), 'utf8')).sort((a,b) => b[0].length - a[0].length);
const translate = s => labels.reduce((text, row) => text.replaceAll(row[0], row[column]), s);

// ── 畫面零件 ──
const bar = '<div class="status"><b>9:41</b><span>▮▮▮ ◔</span></div>';
const site = `<div class="site"><h1>我們的時間</h1><div class="card"><i class="a"></i><i class="b"></i><b class="f"></b></div><div class="card thin"></div><div class="dock"><span>♥</span><em>用 LINE 找他</em></div></div>`;
const shareIcon = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 11v9h14v-9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const safariBar = `<div class="safari"><div class="url">couple-timeline…</div><div class="tools"><span>‹</span><span>›</span><span class="share">${shareIcon}</span><span>▢</span><span>⧉</span></div></div>`;
const sheet = hl => `<div class="sheet"><div class="grab"></div><div class="sheet-head"><span class="appicon">♥</span><div><b>我們的時間</b><small>couple-timeline…</small></div></div>
  <div class="rows">${['拷貝', '加入閱讀列表', '加入書籤', '加入主畫面', '標示…'].map(r => `<div class="row${r === hl ? ' hl' : ''}">${r}<span>${r === '加入主畫面' ? '⊞' : '›'}</span></div>`).join('')}</div></div>`;
const addScreen = `<div class="addpage"><div class="nav"><span>取消</span><b>加入主畫面</b><span class="go">加入</span></div><div class="addrow"><span class="appicon big">♥</span><div><b>我們的時間</b><small>couple-timeline.workers.dev</small></div></div></div>`;
const home = hl => `<div class="home">${Array.from({ length: 16 }, (_, i) => { const mine = i === 13 && hl; return `<div class="cell"><div class="ic${mine ? ' new' : ''}">${mine ? '♥' : ''}</div><small>${mine ? '我們的時間' : ''}</small></div>`; }).join('')}</div>`;
const lineBrowser = menu => `<div class="inapp">${site}<div class="inapp-bar"><span>✕</span><span class="title">我們的時間</span><span class="more">⋯</span></div>${menu ? '<div class="menu"><div class="row">分享</div><div class="row">複製連結</div><div class="row hl">用 Safari 開啟</div><div class="row">重新整理</div></div>' : ''}</div>`;
const settingsWidget = copied => `<div class="settings"><div class="nav"><span>‹ 設定</span><b>主畫面小工具</b><span></span></div><p>把程式貼到 Scriptable，主畫面就看得到他現在幾點。</p><div class="btn${copied ? ' done' : ''}">${copied ? '已複製 ✓' : '複製我的小工具程式'}</div></div>`;
const scriptList = (named, ran) => `<div class="scriptable"><div class="nav"><span></span><b>Scripts</b><span class="go">＋</span></div>${named ? `<div class="script${ran ? ' run' : ''}">我們的時間</div>` : '<p class="empty">還沒有程式</p>'}${ran ? '<div class="preview"><i class="a"></i><i class="b"></i><b class="f"></b><small>預覽：跑成功了</small></div>' : ''}</div>`;
const editor = (state) => `<div class="scriptable editor"><div class="nav"><span class="go">Done</span><b>${state === 'done' ? '我們的時間' : 'Untitled Script'}</b><span></span></div>
  <pre>${state === 'empty' || state === 'menu' ? '' : '// 我們的時間：遠距離時間軸\nconst MY_LINK = "https://…";\nconst SRC = await new Request(…\n…（整段貼上，不要改）'}</pre>${state === 'menu' ? '<div class="bubble">Paste</div>' : ''}</div>`;

// 每個 GIF：一串步驟；tap＝這一步要點哪裡（畫面座標），會先停一下再畫點擊的圈
const GIFS = {
  'add-home': [
    { cap: '1. 用 Safari 打開，按下面的分享鈕', html: site + safariBar, tap: [135, 452] },
    { cap: '2. 往下滑，點「加入主畫面」', html: site + safariBar + sheet('加入主畫面'), tap: [135, 384] },
    { cap: '3. 右上角按「加入」', html: addScreen, tap: [240, 52] },
    { cap: '4. 完成！以後從這個圖示打開', html: home(true) },
  ],
  'line-safari': [
    { cap: '在 LINE 裡打開的網頁不能加入主畫面', html: lineBrowser(false) },
    { cap: '1. 按右下角「⋯」', html: lineBrowser(false), tap: [246, 455] },
    { cap: '2. 點「用 Safari 開啟」', html: lineBrowser(true), tap: [180, 412] },
    { cap: '3. 換到 Safari 了，接著按分享 →「加入主畫面」', html: site + safariBar, tap: [135, 452] },
  ],
  'widget-paste': [
    { cap: '1. 網站：設定 → 主畫面小工具 → 複製', html: settingsWidget(false), tap: [135, 170] },
    { cap: '已複製（整段程式都在剪貼簿裡）', html: settingsWidget(true) },
    { cap: '2. 打開 Scriptable，按右上「＋」', html: scriptList(false, false), tap: [246, 52] },
    { cap: '3. 在空白處長按 →「Paste」', html: editor('menu'), tap: [110, 150] },
    { cap: '4. 改名成「我們的時間」，按「Done」', html: editor('done'), tap: [28, 52] },
    { cap: '5. 點一下「我們的時間」跑一次，看到預覽就成功', html: scriptList(true, true), tap: [135, 96] },
  ],
};

const CSS = `
*{box-sizing:border-box;margin:0;font-family:-apple-system,"PingFang TC","Noto Sans TC",sans-serif}
body{width:${W}px;height:${H}px;overflow:hidden;background:#000;color:#fff}
.screen{position:absolute;inset:0;background:#0b0b10}
.status{position:absolute;top:0;left:0;right:0;height:24px;display:flex;justify-content:space-between;padding:6px 16px 0;font-size:11px;z-index:5}
.site{position:absolute;inset:24px 0 0;padding:14px 14px;background:radial-gradient(60% 40% at 10% 10%,#0a3a7a,transparent 70%),radial-gradient(60% 40% at 95% 40%,#5a1830,transparent 70%),#05060a}
.site h1{font-size:22px;margin:4px 2px 12px}
.card{height:96px;border-radius:16px;background:rgba(40,40,46,.7);position:relative;margin-bottom:10px}
.card.thin{height:70px}
.card i,.preview i{position:absolute;left:14px;right:14px;height:9px;border-radius:5px;background:#0a84ff;top:28px}
.card i.b,.preview i.b{top:58px;background:#ff375f}
.card b.f,.preview b.f{position:absolute;top:22px;left:44%;width:18%;height:52px;border:1.5px solid #ffd60a;border-radius:4px}
.dock{position:absolute;left:14px;right:14px;bottom:70px;display:flex;gap:8px}
.dock span{width:38px;height:38px;border-radius:19px;background:rgba(255,255,255,.12);display:grid;place-items:center;color:#ff375f}
.dock em{flex:1;border-radius:19px;background:#0a84ff;display:grid;place-items:center;font-style:normal;font-weight:600;font-size:13px}
.safari{position:absolute;left:0;right:0;bottom:0;height:78px;background:rgba(28,28,32,.96);border-top:.5px solid #333}
.safari .url{margin:8px 14px 0;height:30px;border-radius:10px;background:#2c2c30;font-size:12px;color:#aaa;display:grid;place-items:center}
.safari .tools{display:flex;justify-content:space-around;align-items:center;height:36px;color:#0a84ff;font-size:18px}
.sheet{position:absolute;left:0;right:0;bottom:0;top:150px;background:#1c1c1e;border-radius:14px 14px 0 0;padding:8px 12px;z-index:3}
.grab{width:36px;height:5px;border-radius:3px;background:#555;margin:0 auto 10px}
.sheet-head{display:flex;gap:10px;align-items:center;margin-bottom:12px}
.sheet-head small,.addrow small{display:block;color:#999;font-size:11px}
.appicon{width:38px;height:38px;border-radius:9px;background:linear-gradient(135deg,#0a84ff,#ff375f);display:grid;place-items:center;font-size:18px}
.appicon.big{width:56px;height:56px;border-radius:13px;font-size:26px}
.rows,.menu{background:#2c2c2e;border-radius:12px;overflow:hidden}
.row{display:flex;justify-content:space-between;padding:0 14px;height:42px;align-items:center;font-size:14px;border-top:.5px solid #3a3a3c}
.row:first-child{border-top:0}
.row.hl{background:#0a84ff33;color:#fff;font-weight:600}
.addpage,.settings,.scriptable{position:absolute;inset:24px 0 0;background:#000;padding:0 12px}
.nav{display:grid;grid-template-columns:54px 1fr 54px;align-items:center;height:48px;font-size:14px}
.nav b{text-align:center;font-size:13px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.nav span{color:#0a84ff}.nav .go{justify-self:end;font-weight:600}
.addrow{display:flex;gap:12px;align-items:center;background:#1c1c1e;border-radius:12px;padding:12px;margin-top:10px}
.home{position:absolute;inset:44px 20px auto;display:grid;grid-template-columns:repeat(4,1fr);gap:14px 16px;background:radial-gradient(80% 60% at 30% 20%,#1d2b55,transparent),transparent}
.cell{display:flex;flex-direction:column;align-items:center;gap:4px}
.ic{width:100%;aspect-ratio:1;border-radius:12px;background:#ffffff1c;display:grid;place-items:center;font-size:20px}
.ic.new{background:linear-gradient(135deg,#0a84ff,#ff375f);box-shadow:0 0 0 3px #ffd60a}
.cell small{font-size:9px;color:#eee;height:11px;white-space:nowrap}
.inapp{position:absolute;inset:0}
.inapp-bar{position:absolute;left:0;right:0;bottom:0;height:56px;background:#f2f2f2;color:#111;display:flex;justify-content:space-between;align-items:center;padding:0 18px;font-size:18px}
.inapp-bar .title{font-size:13px;font-weight:600}
.menu{position:absolute;right:10px;bottom:62px;width:170px;background:#fff;color:#111;z-index:3}
.menu .row{border-color:#ddd}.menu .row.hl{background:#0a84ff22;color:#0a5ad0}
.settings p{color:#aaa;font-size:13px;line-height:1.5;margin:10px 4px 18px}
.btn{height:46px;border-radius:23px;background:#0a84ff;display:grid;place-items:center;font-weight:600;font-size:14px;margin-top:60px}
.btn.done{background:#30d158}
.scriptable{background:#111}
.empty{color:#777;text-align:center;margin-top:120px;font-size:13px}
.script{height:52px;border-radius:12px;background:#4b2a8a;display:flex;align-items:center;padding:0 14px;font-weight:600;margin-top:10px}
.script.run{background:#5e3aa8}
.preview{position:relative;height:120px;border-radius:16px;background:#1c1c1e;margin-top:14px}
.preview small{position:absolute;bottom:10px;left:14px;color:#30d158;font-size:12px}
.editor pre{background:#1a1a1a;border-radius:10px;height:300px;padding:10px;font:11px/1.6 ui-monospace,Menlo,monospace;color:#9fe;white-space:pre-wrap}
.bubble{position:absolute;left:80px;top:160px;background:#333;border-radius:8px;padding:8px 14px;font-size:13px}
.bubble:after{content:"";position:absolute;left:24px;bottom:-6px;border:6px solid transparent;border-top-color:#333;border-bottom:0}
.cap{position:absolute;left:10px;right:10px;top:${H - 128}px;z-index:9;background:rgba(0,0,0,.78);border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:9px 12px;font-size:14px;font-weight:600;line-height:1.4;text-align:center}
.cap.top{top:30px}
.tap{position:absolute;z-index:10;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:3px solid #ffd60a;background:rgba(255,214,10,.28)}
`;

// 每一步：先停 0.9 秒讓人讀字，再畫點擊的圈（放大＋淡出 0.6 秒），沒有要點的就停 1.6 秒
function frames(step) {
  const hold = Math.round(0.9 * FPS), tapN = step.tap ? Math.round(0.7 * FPS) : Math.round(0.7 * FPS);
  return [...Array(hold).fill(null), ...Array.from({ length: tapN }, (_, i) => step.tap ? i / (tapN - 1) : null)];
}
function pageHtml(step, t) {
  const [x, y] = step.tap || [0, 0];
  // 字幕擋到要點的地方時，改放上面
  const capTop = step.tap && y > H - 150;
  const tap = t == null ? '' : `<div class="tap" style="left:${x}px;top:${y}px;transform:scale(${0.6 + t * 0.8});opacity:${1 - t * 0.7}"></div>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS} .nav{font-size:11px}.cap{font-size:13px}.nav b{font-size:12px}</style></head><body><div class="screen">${bar}${translate(step.html)}</div><div class="cap${capTop ? ' top' : ''}">${translate(step.cap)}</div>${tap}</body></html>`;
}

const browser = await puppeteer.launch({ ...chrome, headless: true });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1.5 });
  for (const [name, steps] of Object.entries(GIFS)) {
    const dir = mkdtempSync(join(tmpdir(), 'gif-'));
    try {
      let n = 0;
      for (const step of steps) for (const t of frames(step)) {
        await page.setContent(pageHtml(step, t));
        await page.screenshot({ path: join(dir, `f${String(n++).padStart(4, '0')}.png`) });
      }
      const file = join(out, `${name}${column ? "-" + lang : ""}.gif`);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(dir, 'f%04d.png'),
        '-vf', `scale=${W}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=64:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle`, '-loop', '0', file]);
      console.log(`已產生 ${file}（${n} 格，${Math.round(statSync(file).size / 1024)} KB）`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
} finally {
  await browser.close();
}
