// iPhone 小工具（Scriptable）測試：node --test tests/widget.test.mjs
// 設 PREVIEW=<資料夾> 會把各尺寸的畫面輸出成 SVG/文字，方便目視檢查。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { installScriptable, shownText, footerOf } from './scriptable-mock.mjs';
import { defaultState } from '../src/state.js';

const read = p => readFileSync(new URL('../public/' + p, import.meta.url), 'utf8');
const ROOM = 'testroom_aaaaaaaaaaaaaaaa';
const state = defaultState('Asia/Taipei');
Object.assign(state.people[0], { name: 'Eason', msg: '剛下班 🚇', msgAt: Date.now() - 5 * 60e3 });
Object.assign(state.people[1], { name: 'Blaire', tz: 'America/New_York', msg: '早安～今天好冷', msgAt: Date.now() - 2 * 60e3 });
const files = { '/widget/main.js': read('widget/main.js'), '/core.mjs': read('core.mjs'), [`/api/rooms/${ROOM}`]: () => JSON.stringify({ state }) };
const LINK = `https://example.test/?room=${ROOM}&me=0`;
const env = installScriptable({ files, parameter: LINK });
const preview = process.env.PREVIEW;
if (preview) mkdirSync(preview, { recursive: true });
// 看得到的字：背景圖（DrawContext 畫的 <text>）＋疊在上面的 iOS 文字（小型從 #19 起也是畫在背景圖裡）
const svgTexts = w => w.backgroundImage && w.backgroundImage.svg ? [...w.backgroundImage.svg().matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1].replace(/&amp;/g, '&')) : [];
const textsOf = w => [...svgTexts(w), ...w.allTexts().map(t => t.text)].join(' | ');

test('medium：畫出跟網頁相同的版面（名字、時間、訊息、掃描線都在）', async () => {
  env.setFamily('medium');
  const w = await env.run();
  assert.ok(w.backgroundImage, '應該有背景圖');
  const svg = shownText(w);
  for (const s of ['Eason', 'Blaire', '早安']) assert.ok(svg.includes(s), s);
  assert.match(svg, /共同時光|現在就能聊|後開始|後結束/, '共同時光的倒數（字樣依一天中的時段而不同）');   // 底列訊息不再重複名字（圓點顏色＝誰說的）
  assert.ok(w.url.startsWith(LINK + '&'), '點小工具打開自己的連結（後面帶 sn／glass 給網頁）');
  if (preview) writeFileSync(`${preview}/widget-medium.svg`, svg);
});

test('medium：B、C 版型可用 &v= 指定', async () => {
  for (const v of ['B', 'C']) {
    const e2 = installScriptable({ files, parameter: LINK + '&v=' + v });
    const w = await e2.run();
    const svg = w.backgroundImage.svg();
    assert.ok(v === 'B' ? /<rect x="16" y="35"/.test(svg) : /後開始|後結束/.test(svg), v);   // B：長條從左邊距開始、整條寬
    if (preview) writeFileSync(`${preview}/widget-medium-${v}.svg`, svg);
  }
});

test('對方排在上面（兩種視角，D1）', async () => {
  const yOf = (svg, name) => +(svg.match(new RegExp(`<text[^>]* y="([\\d.]+)"[^>]*>${name}<`)) || [])[1];
  for (const [me, top, bottom] of [[0, 'Blaire', 'Eason'], [1, 'Eason', 'Blaire']]) {
    const e = installScriptable({ files, parameter: `https://example.test/?room=${ROOM}&me=${me}` });
    const svg = (await e.run()).backgroundImage.svg();
    assert.ok(yOf(svg, top) < yOf(svg, bottom), `me=${me}：${top} 在 ${bottom} 上面（${yOf(svg, top)} < ${yOf(svg, bottom)}）`);
  }
});

test('small、鎖定畫面：文字版', async () => {
  for (const fam of ['small', 'accessoryRectangular', 'accessoryInline']) {
    const e2 = installScriptable({ files, parameter: LINK, family: fam });
    const w = await e2.run();
    const t = textsOf(w);
    if (fam === 'accessoryInline') assert.match(t, /Blaire \d\d:\d\d/, fam);   // 單行只能放純文字
    else assert.ok(t.includes('Blaire') && w.allDates().length === 2, fam);      // 其他：對方時鐘是會跳秒的計時文字
    if (preview) writeFileSync(`${preview}/widget-${fam}.txt`, t);
  }
});

test('離線：用上次快取的資料，並標示「離線」', async () => {
  const e2 = installScriptable({ files, parameter: LINK });
  await e2.run();                       // 先成功一次，存快取
  e2.setOffline(true);
  const w = await e2.run();
  assert.ok(shownText(w).includes('離線 · 最後更新'));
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
  assert.ok(/<rect x="16" y="35"/.test(svg), '用了 B 版');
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
  const lives = [], P = { rect() {}, line() {}, circle() {}, bar() {}, hatch() {}, text(x, y, s, o) { if (o.live) lives.push({ x, y, s, ...o }); } };
  renderWith(P, state, variant, order, Date.now(), {});
  return lives.map(o => {
    const bw = textW(o.s, o.size, o.weight) + o.size * 0.6;
    return { left: o.anchor === 'end' ? o.x - bw : o.x, top: o.y - o.size * 0.952, size: o.size, live: o.live };
  });
}

test('medium：時鐘與倒數都是 iOS 計時文字，疊在網頁版面一樣的位置（三種樣式 × 兩種機型）', async () => {
  for (const v of ['A', 'B', 'C']) for (const [sw, k] of [[390, 1], [430, 364 / 338]]) {
    const w = await installScriptable({ files, parameter: `${LINK}&v=${v}`, screenWidth: sw }).run();
    // 底列（A、B 的倒數）整排在自己的 stack 裡，由 iOS 排（下一個測試檢查）；這裡比對其他疊上去的計時文字
    const foot = footerOf(w), inFoot = new Set(foot ? foot.allDates() : []);
    const got = placeDates(w).filter(g => !inFoot.has(g.d)).sort((a, b) => a.y - b.y || a.x - b.x);
    const exp = expectedLives(v, [0, 1]).filter(e => v === 'C' || e.top < 120).sort((a, b) => a.top - b.top || a.left - b.left);
    assert.equal(got.length + inFoot.size, 3, `${v}：兩個時鐘＋一個倒數`);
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

// Eason 2026-12-28 回報：iPhone 上「還剩8:39:27」數字比字高、貼在一起——底列的字畫在圖裡、倒數是疊上去的 iOS 文字，兩邊各自估字寬與行高。
// 現在整排都是 iOS 排：同一個橫向 stack、靠底對齊；字和倒數之間的間距照 core 算的（4pt），寬度由 iOS 自己量
test('medium 底列：圓點、字、倒數、時間在同一排 iOS stack 裡，照順序、靠底對齊、間距照設計；底下留到基準線', async () => {
  for (const [sw, k] of [[390, 1], [430, 364 / 338]]) {
    const w = await installScriptable({ files, parameter: LINK, screenWidth: sw }).run();
    const foot = footerOf(w);
    assert.ok(foot, '有底列');
    assert.ok(!/距離共同時光|現在就能聊/.test(w.backgroundImage.svg()), '底列的字不畫在圖裡');
    const seq = foot.items.map(i => 'spacer' in i ? (i.spacer == null ? 'flex' : `sp${Math.round(i.spacer / k * 10) / 10}`) : i.image ? 'dot' : i instanceof Object && i.text !== undefined ? `t:${i.text}` : i.dates && i.dates.length ? 'timer' : 'box');
    const lab = seq.findIndex(x => /^t:(距離共同時光|現在就能聊)/.test(x));
    assert.ok(lab > 0 && seq[0] === 'sp16' && seq[1] === 'dot', seq.join(' '));
    assert.equal(seq[lab + 1], 'sp4', '字和倒數之間 4pt'); assert.equal(seq[lab + 2], 'timer', '倒數緊接在字後面');
    assert.ok(seq.includes('flex') && seq.at(-1) === 'sp16', '右邊留 16pt 邊距');
    assert.equal(foot.alignBottom, true, '靠底對齊（基準線一致）');
    const timer = foot.allDates()[0];
    assert.equal(timer.style, 'timer'); near(timer.font.size, 13 * k, 0.01, '跟字一樣 13pt');
    const label = foot.allTexts().find(t => /距離共同時光|現在就能聊/.test(t.text));
    near(label.font.size, 13 * k, 0.01); assert.equal(label.lineLimit, 1);
    assert.deepEqual(w.items.at(-1), { spacer: (158 - 142 - 13 * (1.19 - 0.952)) * k }, '底列下面留到基準線：整排的底＝基準線＋字的下緣');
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

test('medium C：大字倒數也是計時文字；large 是 338×354 的真圖（#17）：時鐘、倒數也是計時文字，下半列出接下來的共同時光', async () => {
  const c = await installScriptable({ files, parameter: LINK + '&v=C' }).run();
  assert.equal(c.allDates().filter(d => d.font.size >= 20).length, 1, '一個大字倒數');
  const large = await installScriptable({ files, parameter: LINK, family: 'large' }).run();
  const svg = large.backgroundImage.svg();
  assert.match(svg, /height="354"/, '背景圖是 338×354（不再拉伸中型的圖）');
  assert.match(svg, /接下來的共同時光/, '下半段標題');
  assert.ok(large.allDates().length >= 2, '時鐘、倒數是 iOS 計時文字（不畫死）');
  assert.ok(large.allDates().every(d => d.style === 'timer'));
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

// ── 行事曆：小工具讀 iPhone 行事曆，只上傳忙碌的開始／結束時間 ──
import { applyPersonPatch } from '../src/state.js';
function calRoom({ calShare = true, calendar, cachedBusy } = {}) {
  let s = structuredClone(state);
  s.people[0].calShare = calShare;
  const patches = [];
  const f = {
    ...files,
    [`/api/rooms/${ROOM}`]: () => JSON.stringify({ state: s }),
    [`/api/rooms/${ROOM}/people/0`]: req => {                  // 假伺服器：用跟正式站一樣的驗證
      const body = JSON.parse(req.body); patches.push(body);
      const r = applyPersonPatch(s, 0, body);
      if (!r.ok) { req.response = { statusCode: 400 }; return JSON.stringify({ errors: r.errors }); }
      s = r.state; return JSON.stringify({ state: s });
    },
  };
  const e = installScriptable({ files: f, parameter: LINK, calendar });
  return { e, patches, get state() { return s; } };
}
const HR = 3600e3;
const BARS = { A: [[104, 36, 218, 12], [104, 92, 218, 12]], B: [[16, 35, 306, 12], [16, 89, 306, 12]], C: [[140, 33, 182, 12], [140, 97, 182, 12]] };
const meeting = (from, to, extra = {}) => ({ start: Date.now() + from * HR, end: Date.now() + to * HR, title: '跟主管 1:1', location: '3F 會議室', notes: '機密', availability: 'busy', isAllDay: false, ...extra });

test('行事曆：打開分享才讀；上傳內容只有數字（沒有標題、地點、備註）；整天活動與「有空」不算', async () => {
  const cal = [meeting(-0.5, 1), meeting(3, 4, { availability: undefined }), meeting(5, 6, { isAllDay: true }), meeting(7, 8, { availability: 'free' }), meeting(9, 10, { availability: 'tentative' })];
  const off = calRoom({ calShare: false, calendar: cal });
  await off.e.run();
  assert.equal(off.e.out.calendarCalls, 0, '沒打開分享就不讀行事曆');
  assert.equal(off.e.out.sent.length, 0);

  const on = calRoom({ calendar: cal });
  const w = await on.e.run();
  assert.equal(on.e.out.sent.length, 1);
  const sent = on.e.out.sent[0];
  assert.equal(sent.method, 'PATCH');
  assert.match(sent.url, new RegExp(`/api/rooms/${ROOM}/people/0$`));
  assert.doesNotMatch(sent.body, /主管|會議室|機密|title|location|notes/);
  const { busy } = JSON.parse(sent.body);
  assert.deepEqual(Object.keys(JSON.parse(sent.body)), ['busy']);
  assert.equal(busy.length, 3, '忙碌、沒標 availability、暫定都算忙');
  assert.equal(sent.headers['Content-Type'], 'application/json');
  assert.ok(busy.flat().every(Number.isSafeInteger));
  assert.equal(on.state.people[0].busy.length, 3, '伺服器收下了');
  assert.match(w.backgroundImage.svg(), /忙到 \d\d:\d\d/, '畫面用回傳的新資料：顯示忙到幾點');
});

test('行事曆：內容沒變而且 30 分鐘內傳過就不重傳；行事曆讀取失敗時小工具照常', async () => {
  const room = calRoom({ calendar: [meeting(1, 2)] });
  await room.e.run();
  await room.e.run();
  assert.equal(room.e.out.sent.length, 1, '第二次沒變，不重傳');
  const broken = calRoom({ calendar: () => { throw new Error('沒有行事曆權限'); } });
  const w = await broken.e.run();
  assert.ok(w.backgroundImage, '畫面照常');
  assert.equal(broken.e.out.sent.length, 0);
  assert.doesNotMatch(shownText(w), /沒有行事曆權限/);
});

test('行事曆：DrawContext 的斜線都落在長條的圓角形狀裡', async () => {
  // 斜線只畫在「醒著」的那段：以前用固定作息＋「11.5 小時前到 2 小時後」，半夜跑（例如 00:14）忙碌整段落在睡覺時間，只剩 4 條斜線。
  // 改成：作息依現在時間排開（睡覺在 6～12 小時後），忙碌涵蓋現在前後各 5 小時，任何時刻跑都畫得到
  const h = +new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Taipei', hourCycle: 'h23', hour: '2-digit' }).format(Date.now()) % 24;
  const hh = n => String((h + n) % 24).padStart(2, '0') + ':00';
  const awakeNow = () => ({ sleepStart: hh(6), sleepEnd: hh(12), sleepWeekend: null });
  const room = calRoom({ calendar: [meeting(-30 / 60, 2), meeting(-20, -19)] });
  for (const v of ['A', 'B', 'C']) {
    const e = installScriptable({ files: { ...files, [`/api/rooms/${ROOM}`]: () => JSON.stringify({ state: { ...room.state, people: room.state.people.map((p, i) => i ? p : { ...p, calShare: true, busy: [[Date.now() - 5 * HR, Date.now() + 5 * HR]], ...awakeNow() }) } }) }, parameter: `${LINK}&v=${v}` });
    const svg = (await e.run()).backgroundImage.svg();
    const lines = [...svg.matchAll(/<line x1="([\d.e-]+)" y1="([\d.e-]+)" x2="([\d.e-]+)" y2="([\d.e-]+)"[^>]*stroke-width="2"/g)].map(m => m.slice(1, 5).map(Number));
    // 狀態字前面的 10×8 斜線小圖示（圓角 2）也算合法的位置
    const icons = [...svg.matchAll(/<rect x="([\d.e-]+)" y="([\d.e-]+)" width="10" height="8" rx="2"/g)].map(m => [+m[1], +m[2]]);
    assert.ok(lines.length > 5, `${v}：有畫斜線（${lines.length}）`);
    for (const [x1, y1, x2, y2] of lines) {
      assert.ok(Math.abs((x1 + y1) - (x2 + y2)) < 1e-6, '45° 斜線');
      // 端點要在某一條長條的膠囊形狀裡（長條位置跟 core.mjs 各版型一致）
      const inside = BARS[v].some(([bx, by, bw, bh]) => {
        const r = bh / 2, cy = by + r;
        return [[x1, y1], [x2, y2]].every(([px, py]) => {
          const qx = Math.min(Math.max(px, bx + r), bx + bw - r);
          return Math.hypot(px - qx, py - cy) <= r + 1e-6;
        });
      });
      const inIcon = icons.some(([ix, iy]) => [[x1, y1], [x2, y2]].every(([px, py]) => px >= ix - 1e-6 && px <= ix + 10 + 1e-6 && py >= iy - 1e-6 && py <= iy + 8 + 1e-6));
      assert.ok(inside || inIcon, `${v}：斜線 (${x1.toFixed(1)},${y1.toFixed(1)})–(${x2.toFixed(1)},${y2.toFixed(1)}) 超出長條圓角`);
    }
  }
});

// ── 第 2 輪：對方未加入、取整、共同時光框 ──
test('對方還沒加入：每種尺寸都寫「等對方加入」，不出現倒數計時', async () => {
  const s0 = defaultState('Asia/Taipei'); s0.people[0].name = 'Eason';
  const f = { ...files, [`/api/rooms/${ROOM}`]: () => JSON.stringify({ state: s0 }) };
  for (const fam of ['medium', 'small', 'accessoryRectangular', 'accessoryInline']) {
    const w = await installScriptable({ files: f, parameter: LINK, family: fam }).run();
    const all = fam === 'medium' ? shownText(w) : textsOf(w);
    assert.match(all, /等對方/, fam);
    const future = w.allDates().filter(d => d.date.getTime() > Date.now());
    assert.equal(future.length, 0, `${fam}：沒有倒數`);
  }
});

test('行事曆上傳：往外取整到 15 分鐘；剛打開分享（伺服器上還沒有）就算內容沒變也要傳', async () => {
  const Q = 15 * 60e3, at = Math.ceil(Date.now() / Q) * Q + 2 * HR;
  const room = calRoom({ calendar: [{ ...meeting(0, 0), start: at + 7 * 60e3, end: at + 52 * 60e3 }] });
  await room.e.run();
  const { busy } = JSON.parse(room.e.out.sent[0].body);
  assert.deepEqual(busy, [[at, at + 60 * 60e3]]);
  // 關掉再打開：伺服器清空、busyAt 歸零 → 小工具下次一定重傳（不看 30 分鐘快取）
  room.state.people[0].busyAt = 0;
  await room.e.run();
  assert.equal(room.e.out.sent.length, 2);
});

test('DrawContext：共同時光是有外框的框（strokePath，1pt；進行中 1.5pt），不是疊上去的色塊', async () => {
  const w = await installScriptable({ files, parameter: LINK }).run();
  const svg = shownText(w);
  assert.match(svg, /<(rect|path) [^>]*fill="none" stroke="#FFD60A" stroke-opacity="0\.(55|9)" stroke-width="1(\.5)?"/);
});

test('第 3 輪：對方的勿擾／一鍵狀態寫在名字旁；30 分鐘內的「想你」顯示在底列（中型、小型、鎖定畫面）', async () => {
  const now = Date.now(), s = structuredClone(state);
  s.people[1].focus = { on: true, at: now - 5 * 60e3 };
  Object.assign(s.people[1], { pingAt: now - 60e3, pingN: 3 });
  const f2 = { ...files, [`/api/rooms/${ROOM}`]: () => JSON.stringify({ state: s }) };
  const svg = shownText(await installScriptable({ files: f2, parameter: LINK }).run());
  assert.ok(svg.includes('勿擾') && svg.includes('Blaire：') && /♥/.test(svg) && svg.includes('×3'), '中型');
  for (const fam of ['small']) {                                   // 鎖定畫面長方形從 #18 起只有三行，不放 ♥ 行（D7）
    const t = textsOf(await installScriptable({ files: f2, parameter: LINK, family: fam }).run());
    assert.ok(fam === 'small' ? /♥ \| (早安|晚安)? ?×3/.test(t) : /Blaire：♥( 早安| 晚安)? ×3/.test(t), fam + '：' + t);   // 小型的 ♥ 行不寫名字（名字在上一行，D2）
  }
  const rect = textsOf(await installScriptable({ files: f2, parameter: LINK, family: 'accessoryRectangular' }).run());
  assert.ok(rect.includes('勿擾'), rect);
  // 一鍵狀態（勿擾關掉後）
  s.people[1].focus = { on: false, at: now - 60e3 };
  s.people[1].status = { k: 'home', at: now - 60e3, until: now + 3 * 3600e3 };
  assert.ok(shownText(await installScriptable({ files: f2, parameter: LINK }).run()).includes('到家了'));
});

test('第 8 輪：從網頁「加到行事曆」的共同時光（標題「共同時光 · 」開頭）不算忙，不會把共同時光自己扣掉', async () => {
  const cal = [meeting(1, 2, { title: '共同時光 · Blaire', availability: undefined }), meeting(3, 4)];
  const room = calRoom({ calendar: cal });
  await room.e.run();
  const { busy } = JSON.parse(room.e.out.sent[0].body);
  assert.equal(busy.length, 1, '只剩真正的會議');
  assert.ok(busy[0][0] >= Date.now() + 2.5 * HR, '1–2 小時後那段（共同時光）沒有上傳');
});

test('小型、鎖定畫面的狀態字跟中型同一套（上班中、醒著、晚點回…）', async t => {
  t.mock.method(Date, 'now', () => Date.UTC(2026, 11, 29, 17)); // 紐約中午，避開 23:59 的睡眠邊界
  const run = async (patch, fam) => {
    const s = structuredClone(state);
    Object.assign(s.people[1], patch);
    const f2 = { ...files, [`/api/rooms/${ROOM}`]: () => JSON.stringify({ state: s }) };
    return textsOf(await installScriptable({ files: f2, parameter: LINK, family: fam }).run());
  };
  // Blaire 一直在上班（每天 00:00–23:59）：鎖定畫面三種都寫「上班中」
  const work = { work: { start: '00:00', end: '23:59', days: [0, 1, 2, 3, 4, 5, 6] }, sleepStart: '23:59', sleepEnd: '00:00' };
  for (const fam of ['small', 'accessoryRectangular', 'accessoryInline']) assert.match(await run(work, fam), /上班中/, fam);
  // 一鍵狀態優先於上班
  const later = { ...work, status: { k: 'later', at: Date.now(), until: Date.now() + 3600e3 } };
  for (const fam of ['small', 'accessoryRectangular', 'accessoryInline']) {
    const t = await run(later, fam);
    assert.match(t, /晚點回/, fam);
    assert.doesNotMatch(t, /上班中/, fam);
  }
  // 醒著、沒行程：寫「醒著」（以前小型和鎖定畫面不寫）
  const awake = { sleepStart: '23:59', sleepEnd: '00:00' };
  for (const fam of ['small', 'accessoryRectangular']) assert.match(await run(awake, fam), /醒著/, fam);
});

// ── #18 鎖定畫面（設計委員會 D7） ──
test('#18 圓形鎖定畫面：進度環（背景圖）＋中間一個置中的計時文字；不再把中型縮進圓裡', async () => {
  const w = await installScriptable({ files, parameter: LINK, family: 'accessoryCircular' }).run();
  const svg = w.backgroundImage.svg();
  assert.match(svg, /width="72" height="72"/, '72×72 的環');
  assert.doesNotMatch(svg, /Blaire|Eason/, '沒有中型的字');
  const dates = w.allDates();
  assert.equal(dates.length, 1); assert.equal(dates[0].style, 'timer'); assert.equal(dates[0].align, 'center');
});
test('#18 長方形鎖定畫面：三行（倒數、對方時間與狀態、迷你雙長條圖），不寫「· 19:30」、不放 ♥ 行', async () => {
  const w = await installScriptable({ files, parameter: LINK, family: 'accessoryRectangular' }).run();
  const t = textsOf(w);
  assert.doesNotMatch(t, / · \d\d:\d\d/, '沒有絕對時間');
  assert.doesNotMatch(t, /♥/, '沒有 ♥ 行');
  assert.ok(w.items.some(i => i.image && i.imageSize && i.imageSize.width === 160 && i.imageSize.height === 20), '迷你雙長條 160×20');
});
test('#18 一行鎖定畫面與 core 的鎖定小工具函式', async () => {
  const { arcPath, lockRing, lockInline } = await import('../public/core.mjs');
  assert.deepEqual(arcPath(36, 36, 30, 0, 0), []);
  const a = arcPath(36, 36, 30, 0, 360);
  assert.equal(a[0][0], 'M'); assert.equal(a.length, 13, '每 30° 一段');
  assert.ok(Math.abs(a[0][1] - 36) < 1e-9 && Math.abs(a[0][2] - 6) < 1e-9, '從 12 點鐘開始');
  const r = lockRing(state, Date.now());
  assert.ok(r.progress >= 0 && r.progress <= 1 && [6, 8].includes(r.thick));
  const s0 = defaultState('Asia/Taipei');
  assert.equal(lockRing(s0, Date.now()).live, null, '未加入沒有倒數');
  assert.match(lockInline(s0, 0, Date.now()), /^等.*加入$/);
  const w = await installScriptable({ files, parameter: LINK, family: 'accessoryInline' }).run();
  assert.equal(w.allTexts().length, 1, '只有一行');
});
