// iPhone 小工具（Scriptable）測試：node --test tests/widget.test.mjs
// 設 PREVIEW=<資料夾> 會把各尺寸的畫面輸出成 SVG/文字，方便目視檢查。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { installScriptable } from './scriptable-mock.mjs';
import { defaultState } from '../src/state.js';

const read = p => readFileSync(new URL('../public/' + p, import.meta.url), 'utf8');
const ROOM = 'testroom_aaaaaaaaaaaaaaaa';
const state = defaultState('Asia/Taipei');
Object.assign(state.people[0], { name: 'Eason', msg: '剛下班 🚇', msgAt: Date.now() - 5 * 60e3 });
Object.assign(state.people[1], { name: '小美', tz: 'America/New_York', msg: '早安～今天好冷', msgAt: Date.now() - 2 * 60e3 });
const files = { '/widget/main.js': read('widget/main.js'), '/core.mjs': read('core.mjs'), [`/api/rooms/${ROOM}`]: () => JSON.stringify({ state }) };
const LINK = `https://example.test/?room=${ROOM}&me=0`;
const env = installScriptable({ files, parameter: LINK });
const preview = process.env.PREVIEW;
if (preview) mkdirSync(preview, { recursive: true });
const textsOf = w => w.allTexts().map(t => t.text).join(' | ');

test('medium：畫出跟網頁相同的版面（名字、時間、訊息、掃描線都在）', async () => {
  env.setFamily('medium');
  const w = await env.run();
  assert.ok(w.backgroundImage, '應該有背景圖');
  const svg = w.backgroundImage.svg();
  for (const s of ['Eason', '小美', '小美：早安', '共同時光']) assert.ok(svg.includes(s), s);
  assert.equal(w.url, LINK);
  if (preview) writeFileSync(`${preview}/widget-medium.svg`, svg);
});

test('medium：B、C 版型可用 &v= 指定', async () => {
  for (const v of ['B', 'C']) {
    const e2 = installScriptable({ files, parameter: LINK + '&v=' + v });
    const w = await e2.run();
    const svg = w.backgroundImage.svg();
    assert.ok(v === 'B' ? svg.includes('現在') : /後開始|後結束/.test(svg), v);
    if (preview) writeFileSync(`${preview}/widget-medium-${v}.svg`, svg);
  }
});

test('乙方視角：自己排在上面', async () => {
  const e2 = installScriptable({ files, parameter: `https://example.test/?room=${ROOM}&me=1` });
  const svg = (await e2.run()).backgroundImage.svg();
  assert.ok(svg.indexOf('小美') < svg.indexOf('Eason'));
});

test('small、鎖定畫面：文字版', async () => {
  for (const fam of ['small', 'accessoryRectangular', 'accessoryInline']) {
    const e2 = installScriptable({ files, parameter: LINK, family: fam });
    const w = await e2.run();
    const t = textsOf(w);
    if (fam === 'accessoryInline') assert.match(t, /小美 \d\d:\d\d/, fam);   // 單行只能放純文字
    else assert.ok(t.includes('小美') && w.allDates().length === 2, fam);      // 其他：對方時鐘是會跳秒的計時文字
    if (preview) writeFileSync(`${preview}/widget-${fam}.txt`, t);
  }
});

test('離線：用上次快取的資料，並標示「離線」', async () => {
  const e2 = installScriptable({ files, parameter: LINK });
  await e2.run();                       // 先成功一次，存快取
  e2.setOffline(true);
  const w = await e2.run();
  assert.ok(w.backgroundImage.svg().includes('離線 · 最後更新'));
});

test('沒有快取又沒網路、沒填 Parameter、房間不存在：顯示提示而不是當掉', async () => {
  const off = installScriptable({ files, parameter: LINK, offline: true });
  assert.match(textsOf(await off.run()), /連不上/);
  const none = installScriptable({ files, parameter: '' });
  assert.match(textsOf(await none.run()), /找不到連結/);
  const bad = installScriptable({ files, parameter: 'https://example.test/?room=nosuchroom_aaaaaaaaaaaa&me=0' });
  assert.match(textsOf(await bad.run()), /連不上：HTTP 404/);
});

test('Parameter 容錯：前面多了標題、後面有換行也能用；收不到連結時顯示收到什麼', async () => {
  for (const param of [`我們的時間 ${LINK}`, `  ${LINK}\n`, `${LINK}&v=B`]) {
    const e2 = installScriptable({ files, parameter: param });
    assert.ok((await e2.run()).backgroundImage, JSON.stringify(param));
  }
  assert.match(textsOf(await installScriptable({ files, parameter: '' }).run()), /找不到連結/);
  assert.match(textsOf(await installScriptable({ files, parameter: 'https://example.test/' }).run()), /目前收到：https:\/\/example\.test\//);
});

// ── 免設定 Parameter ＋ 自動更新 ──
const loaderSrc = read('widget/loader.js');
const personal = loaderSrc.replace("const MY_LINK = '';", `const MY_LINK = ${JSON.stringify(LINK)};`);   // 與 app.js personalLoader 相同
const withLoader = extra => ({ ...files, '/widget/loader.js': extra ?? loaderSrc });

test('網站複製的程式已內含連結：Parameter 空白也能畫', async () => {
  const e2 = installScriptable({ files: withLoader(), parameter: '' });
  assert.ok((await e2.run(personal)).backgroundImage);
});

test('自動更新：舊版程式會被換成網站上的新版，且保留自己的連結', async () => {
  const old = personal.replace('@our-time-loader', '@our-time-loader (old version)');
  const e2 = installScriptable({ files: withLoader(), parameter: '', scriptFile: old });
  await e2.run(old);
  assert.equal(e2.readScript(), personal);
  const again = e2.readScript();
  await e2.run(again);                                  // 已是最新版：內容不變
  assert.equal(e2.readScript(), again);
});

test('自動更新的安全閥：網站上的程式語法壞掉、或不是我們的程式，都不會覆寫', async () => {
  for (const bad of [loaderSrc + '\n}}} 語法錯誤', '<html>Cloudflare error</html>']) {
    const e2 = installScriptable({ files: withLoader(bad), parameter: '', scriptFile: personal });
    assert.ok((await e2.run(personal)).backgroundImage, '畫面照常');
    assert.equal(e2.readScript(), personal, '程式沒被覆寫');
  }
});

test('網站上改的樣式與風格會跟到小工具（不用 &v=）', async () => {
  const s2 = structuredClone(state);
  Object.assign(s2.people[0], { variant: 'B', theme: 'day' });
  const e2 = installScriptable({ files: { ...files, [`/api/rooms/${ROOM}`]: () => JSON.stringify({ state: s2 }) }, parameter: LINK });
  const w = await e2.run();
  const svg = w.backgroundImage.svg();
  assert.ok(svg.includes('現在'), '用了 B 版');
  assert.ok(svg.includes('fill="#FFFFFF"') && w.backgroundColor.hex === '#FFFFFF', '用了日光底色');
});

// ── 倒數自己跳秒：數字不畫進圖，改疊 iOS 計時文字（WidgetDate + timer style） ──
import { status, textW, renderWith, local } from '../public/core.mjs';
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b}`);

// 依 spacer／固定寬的框，算出每個計時文字在小工具上的絕對位置（左上角）
function placeDates(w) {
  const out = [];
  const walk = (st, x0, y0) => {                      // 回傳這個堆疊的 [寬, 高]
    let x = 0, y = 0, W = 0, Hh = 0;
    for (const it of st.items) {
      let iw = 0, ih = 0;
      if ('spacer' in it) { if (it.spacer == null) continue; st.horizontal ? (iw = it.spacer) : (ih = it.spacer); }
      else if (it.dates) {                                // 子堆疊
        const px = x0 + (st.horizontal ? x : 0), py = y0 + (st.horizontal ? 0 : y);
        if (it.size) { for (const d of it.dates) out.push({ d, x: px, y: py, w: it.size.width, h: it.size.height }); [iw, ih] = [it.size.width, it.size.height]; walk(it, px, py); }
        else [iw, ih] = walk(it, px, py);
      }
      if (st.horizontal) { x += iw; Hh = Math.max(Hh, ih); } else { y += ih; W = Math.max(W, iw); }
    }
    return st.horizontal ? [x, Hh] : [W, y];
  };
  walk(w, 0, 0);
  return out;
}
// 用核心版面（跟網頁同一份）記下 live 文字應該在的位置
function expectedLives(variant, order) {
  const lives = [], P = { rect() {}, line() {}, circle() {}, bar() {}, text(x, y, s, o) { if (o.live) lives.push({ x, y, s, ...o }); } };
  renderWith(P, state, variant, order, Date.now(), {});
  return lives.map(o => {
    const bw = textW(o.s, o.size, o.weight) + o.size * 0.6;
    return { left: o.anchor === 'end' ? o.x - bw : o.x, top: o.y - o.size * 0.952, size: o.size, live: o.live };
  });
}

test('medium：時鐘與倒數都是 iOS 計時文字，疊在網頁版面一樣的位置（三種樣式 × 兩種機型）', async () => {
  for (const v of ['A', 'B', 'C']) for (const [sw, k] of [[390, 1], [430, 364 / 338]]) {
    const w = await installScriptable({ files, parameter: `${LINK}&v=${v}`, screenWidth: sw }).run();
    const got = placeDates(w).sort((a, b) => a.y - b.y || a.x - b.x);
    const exp = expectedLives(v, [0, 1]).sort((a, b) => a.top - b.top || a.left - b.left);
    assert.equal(got.length, 3, `${v}：兩個時鐘＋一個倒數`);
    assert.equal(got.length, exp.length, `${v} 跟網頁版面的 live 文字一樣多`);
    exp.forEach((e, i) => {
      near(got[i].x, e.left * k, 0.01, `${v}@${sw} #${i} x`);
      near(got[i].y, e.top * k, 0.01, `${v}@${sw} #${i} y`);
      near(got[i].d.font.size, e.size * k, 0.01, `${v}@${sw} #${i} 字級`);
      assert.equal(got[i].d.style, 'timer');
    });
    assert.ok(!/\d+:\d\d:\d\d/.test(w.backgroundImage.svg()), `${v}：圖裡不該再有會過期的時間`);
  }
});

test('時鐘：從當地午夜往上數，數到的就是現在的當地時間；倒數指向共同時光切換的時間點', async () => {
  const t0 = Date.now(), w = await installScriptable({ files, parameter: LINK }).run(), st = status(state, t0);
  const dates = w.allDates().map(d => d.date.getTime());
  const past = dates.filter(d => d < t0), future = dates.filter(d => d > t0);
  assert.equal(past.length, 2, '兩個時鐘');
  assert.equal(future.length, 1, '一個倒數');
  near(future[0], t0 + st.until, 2000, '倒數');
  const secs = ['Asia/Taipei', 'America/New_York'].map(tz => { const lt = local(tz, Date.now()); return (lt.h * 60 + lt.m) * 60 + lt.s; });
  const shown = past.map(d => Math.floor((Date.now() - d) / 1000)).sort((a, b) => a - b);
  secs.sort((a, b) => a - b).forEach((s, i) => near(shown[i], s, 2, '時鐘＝當地時間'));
});

test('medium C：大字倒數也是計時文字；large 直接畫在圖裡', async () => {
  const c = await installScriptable({ files, parameter: LINK + '&v=C' }).run();
  assert.equal(c.allDates().filter(d => d.font.size >= 20).length, 1, '一個大字倒數');
  const large = await installScriptable({ files, parameter: LINK, family: 'large' }).run();
  assert.equal(large.allDates().length, 0);
  assert.match(large.backgroundImage.svg(), /\d+:\d\d/);
});

test('small、鎖定畫面長方形：倒數與對方時鐘都是計時文字', async () => {
  for (const fam of ['small', 'accessoryRectangular']) {
    const w = await installScriptable({ files, parameter: LINK, family: fam }).run();
    assert.equal(w.allDates().length, 2, fam);
    assert.equal(w.allDates()[0].style, 'timer', fam);
  }
});

test('倒數歸零、當地午夜都會請 iOS 重畫（refreshAfterDate 不晚於這兩個時間點）', async () => {
  const t0 = Date.now(), w = await installScriptable({ files, parameter: LINK }).run(), st = status(state, t0);
  assert.ok(w.refreshAfterDate.getTime() <= t0 + Math.min(5 * 60e3, st.until + 1000) + 2000);
  for (const tz of ['Asia/Taipei', 'America/New_York']) {      // 也不晚於任一人的當地午夜（時鐘要歸零）
    const lt = local(tz, t0);
    assert.ok(w.refreshAfterDate.getTime() <= t0 + 86400e3 - ((lt.h * 60 + lt.m) * 60 + lt.s) * 1000 + 2000, tz);
  }
});
