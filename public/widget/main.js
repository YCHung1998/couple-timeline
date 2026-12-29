// 小工具畫面程式（由 loader.js 每次下載後執行；參數 LINK、getText、pre，回傳 ListWidget）  @our-time-main
// 版面與網頁共用 /core.mjs，這裡只負責把 painter 指令翻成 Scriptable 的 DrawContext。
// pre＝新版 loader 已經抓好（而且驗過）的 { core, state }；舊版 loader 沒有 pre，就自己用 getText 抓。
// 會在 iPhone 的 Scriptable 裡跑：不要用 iOS 15.4 以後才有的語法（Array.prototype.at、Object.hasOwn、structuredClone…）。
const NEED_CORE = 15;                                   // 需要的 core.mjs 介面版本（core 的 CORE_API）；太舊就丟錯，loader 會改用上一組好的
const PRE = typeof pre !== 'undefined' && pre ? pre : null;
const base = LINK.match(/^https?:\/\/[^/?#]+/)[0];
const room = (LINK.match(/[?&]room=([A-Za-z0-9_-]+)/) || [])[1];
const me = /[?&]me=1(?:&|#|$)/.test(LINK) ? 1 : 0;
const forcedVariant = (LINK.match(/[?&]v=([ABC])/) || [])[1];   // Parameter 加 &v= 可強制；否則跟網站設定
const forcedLang = (LINK.match(/[?&]lang=(zh-TW|en|ja|ko)(?:&|#|$)/) || [])[1];   // 網站「複製小工具」會帶網站選的語言；沒有就跟 iPhone 的語言

const coreText = PRE && PRE.core ? PRE.core : (await getText('core.mjs', base + '/core.mjs')).text;
const core = new Function(coreText.replace(/^export /gm, '') +
  "\nreturn { CORE_API: typeof CORE_API === 'undefined' ? 0 : CORE_API, setLocale, tr, pickLang, renderWith, status, durZh, durTimer, local, hhmm, clockStart, tzOf, busyEnd, themeOf, textW, personStatus, msgAge, pingLine, widgetMsg, cjkSpace, liveState, cornerPath, crescentPath, renderSmall, renderLarge, arcPath, lockRing, lockBars, lockInline, LOCK, HATCH, planNotifications, tzMoved, glassCrop, glassVariants, glassTint, PHONE_SIZES };")();
if (!(core.CORE_API >= NEED_CORE)) throw new Error('共用程式版本太舊');
// 語言：翻譯表從網站抓，存一份在手機上（沒網路時用上一份；都沒有就用繁中原文）
const lang = forcedLang || core.pickLang(typeof Device !== 'undefined' && Device.preferredLanguages ? Device.preferredLanguages() : []);
if (lang !== 'zh-TW') {
  let dict = null;
  const lfm = FileManager.local(), lpath = lfm.joinPath(lfm.documentsDirectory(), `our-time-locale-${lang}.json`);
  try { const r = await getText(`locale-${lang}.json`, `${base}/locales/${lang}.json`); dict = JSON.parse(r.text); lfm.writeString(lpath, r.text); }
  catch (e) { try { if (lfm.fileExists(lpath)) dict = JSON.parse(lfm.readString(lpath)); } catch (e2) {} }
  core.setLocale(lang, dict);
}
const tr = core.tr;
const res = PRE && PRE.state ? PRE.state : await getText(`state-${room}.json`, `${base}/api/rooms/${room}`);
let state = JSON.parse(res.text).state;
if (!state) throw new Error(tr('找不到這個房間'));

const now = Date.now();
function diagnostics(step) {
  try {
    const fm = FileManager.local();
    const path = fm.joinPath(fm.joinPath(fm.cacheDirectory(), 'our-time'), 'error-' + room + '-' + me + '.json');
    if (step) fm.writeString(path, JSON.stringify({ step, at: now }));
    else if (fm.fileExists(path)) {
      const last = JSON.parse(fm.readString(path));
      return '\n\n⚠ ' + (last.step === 'calendar' ? tr('行事曆') : tr('通知')) + ' · ' + new Date(last.at).toLocaleString();
    }
  } catch (e) {}
  return '';
}

// ── 行事曆：只上傳「什麼時候忙」的開始／結束時間，標題、地點、備註都不會離開手機 ──
// 網站設定裡打開「分享忙碌時段」才會讀；第一次要在 Scriptable 裡按 ▶︎ 執行一次，允許讀取行事曆。
const HR = 3600e3;
async function syncBusy() {
  if (!state.people[me].calShare || typeof CalendarEvent === 'undefined' || res.cached) return;
  const events = await CalendarEvent.between(new Date(now - 2 * HR), new Date(now + 36 * HR));   // 不給第三個參數＝所有行事曆
  const raw = [];
  for (const e of events || []) {
    if (e.isAllDay || e.availability === 'free') continue;            // 整天的活動、標成「有空」的不算忙（沒有 availability 的行事曆當作忙）
    // 從這裡「加到行事曆」的共同時光（標題「共同時光 · Blaire」）不算忙：不然它會把共同時光自己扣掉。
    // 標題只在手機上看這一眼，不會上傳
    if (typeof e.title === 'string' && (e.title.indexOf('共同時光 · ') === 0 || e.title.indexOf(tr('共同時光 · ')) === 0)) continue;
    let a = Math.max(+e.startDate, now - 23 * HR), b = Math.min(+e.endDate, now + 47 * HR);   // 伺服器只收前後 24～48 小時
    for (; b - a > 12 * HR; a += 12 * HR) raw.push([a, a + 12 * HR]);   // 很長的拆成 12 小時一段（伺服器每段最多 24 小時，取整後也不會超過）
    if (b > a) raw.push([a, b]);
  }
  // 往外取整到 15 分鐘（10:07–10:52 → 10:00–11:00）：對方只看得到大概，不會從精確分鐘猜出是什麼行程
  const Q = 15 * 60e3, busy = [];
  for (let [a, b] of raw.sort((x, y) => x[0] - y[0])) {
    a = Math.max(Math.floor(a / Q) * Q, now - 23.75 * HR); b = Math.min(Math.ceil(b / Q) * Q, now + 47.75 * HR);
    const last = busy[busy.length - 1];
    if (last && a <= last[1] && b - last[0] <= 24 * HR) last[1] = Math.max(last[1], b); else busy.push([a, b]);
  }
  busy.splice(48);
  // 跟上次上傳的一樣、而且 30 分鐘內上傳過，就不用再傳
  const fm = FileManager.local(), file = fm.joinPath(fm.joinPath(fm.cacheDirectory(), 'our-time'), `busy-${room}-${me}.json`);
  const key = JSON.stringify(busy);
  let last = null;
  try { last = fm.fileExists(file) ? JSON.parse(fm.readString(file)) : null; } catch (e) {}
  if (state.people[me].busyAt && last && last.key === key && now - last.at < 30 * 60e3) return;   // 伺服器上還沒有（剛打開分享）就一定要傳
  const req = new Request(`${base}/api/rooms/${room}/people/${me}`);
  req.method = 'PATCH';
  req.headers = { 'Content-Type': 'application/json' };
  req.body = JSON.stringify({ busy });
  req.timeoutInterval = 6;
  const res2 = await req.loadJSON();
  if (!req.response || req.response.statusCode >= 300) return diagnostics('calendar');
  const next = res2 && res2.state;
  if (next) state = next;
  fm.writeString(file, JSON.stringify({ key, at: now }));
}
try { await syncBusy(); } catch (e) { diagnostics('calendar'); }

// ── 通知（網站設定 → 通知 打開才會有）：共同時光開始前提醒；對方的留言、想你、一鍵狀態 ──
// 要排什麼由 core.planNotifications 決定（純函式，prototype 也用它模擬）；這裡只負責交給 iOS。
// 只有小工具重畫時才會檢查（iOS 決定，通常 5–30 分鐘），所以留言通知會晚幾分鐘到；共同時光的提醒是事先排好的，會準時。
// iPhone 沒允許 Scriptable 發通知時，schedule() 不會跳出錯誤也不會顯示——一律包在 try 裡，絕不影響小工具。
async function syncNotify() {
  if (typeof Notification === 'undefined') return;
  const fm = FileManager.local(), file = fm.joinPath(fm.joinPath(fm.cacheDirectory(), 'our-time'), `notify-${room}-${me}.json`);
  let cache = null;
  try { cache = fm.fileExists(file) ? JSON.parse(fm.readString(file)) : null; } catch (e) {}
  const plan = core.planNotifications(state, me, now, cache, `our-time-${room}-${me}`);
  const make = (o, at) => {
    const n = new Notification();
    n.identifier = o.id; n.title = o.title; n.body = o.body;
    n.threadIdentifier = `our-time-${room}`;
    n.openURL = LINK;
    n.setTriggerDate(new Date(at));
    return n.schedule();
  };
  if (plan.remove.length) await Notification.removePending(plan.remove);
  for (const o of plan.schedule) await make(o, o.at);                  // 同一個 id 再排一次＝改期（取代上一個）
  for (const o of plan.deliver) await make(o, now + 1000);             // 立刻送：一秒後
  fm.writeString(file, JSON.stringify(plan.cache));
}
try { await syncNotify(); } catch (e) { diagnostics('notification'); }

// 出差：這支手機的時區跟設定裡的時差不一樣 → 右下角提醒「時區不同？打開網站更新」（不自動改，交給本人決定）
// （測試用 __TEST_DEVICE_TZ 指定手機時區；iPhone 上沒有這個變數，就問系統）
let deviceTz = '';
try { deviceTz = typeof __TEST_DEVICE_TZ !== 'undefined' ? __TEST_DEVICE_TZ : new Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
const moved = core.tzMoved(state.people[me].tz, deviceTz, now);
const fam = config.widgetFamily || 'medium';
// 畫面用的狀態：還沒加入的人不顯示訊息、想你、狀態（跟網頁一致）；超過一天沒更新的行事曆不算
const view = core.liveState(state, now);
const mine = view.people[me], other = view.people[1 - me];
const st = core.status(state, now);
const timeOf = p => core.hhmm(core.local(core.tzOf(p), now));
// 狀態字：跟中型、網頁同一套優先順序（core.personStatus）：勿擾 ＞ 一鍵狀態 ＞ 忙到 HH:MM ＞ 上班中 ＞ 通常在睡 ＞ 醒著；
// 還沒加入的人不寫（時鐘那格已經寫「尚未加入」）
const statusOf = p => { const s = core.personStatus(p, now, core.themeOf(mine)); return s.k === 'none' ? null : s; };
const zz = p => { const s = statusOf(p); return s ? ` · ${s.text}` : ''; };
// 訊息：只顯示 6 小時內的（昨天的「在開會」不會看起來像現在），超過 1 小時加上「· 3 小時前」；
// 30 分鐘內的 ♥ 比訊息新就先顯示「Blaire：♥ 晚安」
const msgLine = p => { const ping = core.pingLine(p, now); if (ping) return ping; const m = core.widgetMsg(p, now); return m ? m + (core.msgAge(p, now) ? ` · ${core.msgAge(p, now)}` : '') : ''; };
const updated = new Date(now).toTimeString().slice(0, 5);

// ── DrawContext painter ──
// 標 live 的文字（倒數數字）不畫進圖裡，記下位置，之後換成 iOS 自己會跳秒的計時文字
function dcPainter(W, Hh, lives) {
  const dc = new DrawContext();
  dc.size = new Size(W, Hh);
  dc.opaque = false;
  dc.respectScreenScale = true;
  const col = (hex, a = 1) => new Color(hex, a);
  const font = (w, s) => w === 'bold' ? Font.boldSystemFont(s) : w === 'semibold' ? Font.semiboldSystemFont(s)
    : w === 'heavy' ? Font.heavySystemFont(s) : Font.systemFont(s);
  // r 是數字：一般圓角；r 是陣列 [左上, 右上, 右下, 左下]：四角各自（例如被時間窗切到的那一側畫直角），用直線＋二次曲線組
  const toPath = cmds => {
    const p = new Path();
    for (const [c, ...v] of cmds) {
      if (c === 'M') p.move(new Point(v[0], v[1]));
      else if (c === 'L') p.addLine(new Point(v[0], v[1]));
      else if (c === 'Q') p.addQuadCurve(new Point(v[2], v[3]), new Point(v[0], v[1]));
      else p.closeSubpath();
    }
    return p;
  };
  const rounded = (x, y, w, h, r) => {
    if (Array.isArray(r)) return toPath(core.cornerPath(x, y, w, h, r));
    const p = new Path(); p.addRoundedRect(new Rect(x, y, w, h), r, r); return p;
  };
  return {
    rect(x, y, w, h, o = {}) {
      if (o.fill) { dc.addPath(rounded(x, y, w, h, o.r || 0)); dc.setFillColor(col(o.fill, o.opacity ?? 1)); dc.fillPath(); }
      if (o.stroke) { dc.addPath(rounded(x, y, w, h, o.r || 0)); dc.setStrokeColor(col(o.stroke, o.strokeOpacity ?? 1)); dc.setLineWidth(o.strokeWidth ?? 1); dc.strokePath(); }
    },
    text(x, y, s, o) {
      if (!s) return;
      if (o.live && lives) { lives.push({ x, y, s, ...o }); return; }
      dc.setFont(font(o.weight, o.size));
      dc.setTextColor(col(o.fill, o.opacity ?? 1));
      let rx = x;
      if (o.anchor === 'middle') { rx = x - 200; dc.setTextAlignedCenter(); }
      else if (o.anchor === 'end') { rx = x - 400; dc.setTextAlignedRight(); }
      else dc.setTextAlignedLeft();
      dc.drawTextInRect(String(s), new Rect(rx, y - o.size * 1.05, 400, o.size * 1.5));
    },
    line(x1, y1, x2, y2, o) {
      const p = new Path(); p.move(new Point(x1, y1)); p.addLine(new Point(x2, y2));
      dc.addPath(p); dc.setStrokeColor(col(o.stroke, o.opacity ?? 1)); dc.setLineWidth(o.width); dc.strokePath();
    },
    // 任意路徑（M/L/Q/Z）：彎月、斷開的外框；填色與描邊跟 rect 一樣
    path(cmds, o = {}) {
      if (o.fill) { dc.addPath(toPath(cmds)); dc.setFillColor(col(o.fill, o.opacity ?? 1)); dc.fillPath(); }
      if (o.stroke) { dc.addPath(toPath(cmds)); dc.setStrokeColor(col(o.stroke, o.strokeOpacity ?? 1)); dc.setLineWidth(o.strokeWidth ?? 1); dc.strokePath(); }
    },
    circle(cx, cy, r, o) { dc.setFillColor(col(o.fill, o.opacity ?? 1)); dc.fillEllipse(new Rect(cx - r, cy - r, 2 * r, 2 * r)); },
    // DrawContext 沒有裁切：把長條切成清醒／睡眠小段，最左、最右兩段畫圓角
    bar(x, y, w, h, baseColor, runs, runColor, o = {}) {
      const pieces = []; let pos = 0;
      for (const [a, b] of runs) { if (a > pos) pieces.push([pos, a, baseColor]); pieces.push([a, b, runColor]); pos = b; }
      if (pos < 1) pieces.push([pos, 1, baseColor]);
      for (const [a, b, c] of pieces) {
        const px = x + a * w, pw = (b - a) * w, L = a === 0, R = b === 1, r = Math.min(h / 2, pw / 2);
        dc.setFillColor(col(c, o.opacity ?? 1));
        if (!L && !R) { dc.fillRect(new Rect(px, y, pw, h)); continue; }
        dc.addPath(rounded(px, y, pw, h, r)); dc.fillPath();
        if (L && !R) dc.fillRect(new Rect(px + r, y, pw - r, h));
        if (R && !L) dc.fillRect(new Rect(px, y, pw - r, h));
      }
    },
    // 斜線（忙碌）：DrawContext 沒有裁切，每條斜線自己算出落在長條圓角形狀（膠囊）裡的那一段
    hatch(x, y, w, h, color, o = {}) {
      const c = o.clip || { x, y, w, h, r: 0 }, r = c.r || 0, cy = c.y + c.h / 2, xl = c.x + r, xr = c.x + c.w - r;
      dc.setStrokeColor(col(color, o.opacity ?? 1));
      dc.setLineWidth(core.HATCH.width);
      const gap = core.HATCH.pitch * Math.SQRT2;                      // 與網頁版條紋同間距（垂直距離 5pt）
      for (let k = Math.floor((x + y) / gap) * gap; k <= x + w + y + h; k += gap) {
        const seg = hatchSpan(k, x, y, w, h, c, r, cy, xl, xr);      // 線 x + y = k 上的 Y 範圍
        if (!seg) continue;
        const p = new Path(); p.move(new Point(k - seg[0], seg[0])); p.addLine(new Point(k - seg[1], seg[1]));
        dc.addPath(p); dc.strokePath();
      }
    },
    // 毛玻璃底：模糊過的桌布 → 玻璃色（深色風格疊黑、淺色疊白，濃淡由 core.glassTint 依亮度算）→ 上緣反光 → 1pt 亮邊
    glass(g, light) {
      dc.drawImageInRect(g.img, new Rect(0, 0, W, Hh));
      const t = core.glassTint(g.avg, light);
      dc.setFillColor(new Color(t.tint, t.alpha)); dc.fillRect(new Rect(0, 0, W, Hh));
      // 上緣反光：一層層很淡的白疊出漸層（DrawContext 沒有漸層），越往下越淡，只到 45% 高
      for (let i = 0; i < 12; i++) { dc.setFillColor(new Color('#FFFFFF', light ? .018 : .012)); dc.fillRect(new Rect(0, 0, W, Hh * .45 * (1 - i / 12))); }
      const rim = (a, inset) => { const p = new Path(); p.addRoundedRect(new Rect(inset, inset, W - inset * 2, Hh - inset * 2), 22 - inset, 22 - inset); dc.addPath(p); dc.setStrokeColor(new Color('#FFFFFF', a)); dc.setLineWidth(1); dc.strokePath(); };
      rim(light ? .5 : .18, .5);                         // 邊緣一圈亮線（iOS 會把小工具切成圓角，線在裡面一點）
      dc.setFillColor(new Color('#FFFFFF', light ? .55 : .28)); dc.fillRect(new Rect(22, .5, W - 44, 1));   // 上緣多一道（光從上面來）
      return t;
    },
    image() { return dc.getImage(); },
    // 底列：core 記下的每一段，交給 overlayLives 排成 iOS 的橫向 stack（只有中型會疊計時文字）
    ...(lives ? { row(items, geo) { lives.push({ row: items, ...geo }); } } : {}),
  };
}

// ───────────── 毛玻璃背景（透明小工具）：在 Scriptable App 裡打開這支程式 → 選「設定玻璃背景」 ─────────────
// 小工具看不到桌布，只能用使用者截的空白主畫面：裁出小工具背後那一塊（位置表在 core.PHONE_SIZES）→ 用 WebView 的 canvas 模糊 → 存在手機上。
// 每種大小（小型／中型／大型）各存一張；換桌布、換位置時重新設定一次。
const GLASS = (() => {
  try {
    const f = FileManager.local(), root = f.documentsDirectory ? f.documentsDirectory() : f.cacheDirectory();
    const dir = f.joinPath(root, 'our-time-glass');
    const meta = () => { try { const p = f.joinPath(dir, 'glass.json'); return f.fileExists(p) ? JSON.parse(f.readString(p)) : {}; } catch (e) { return {}; } };
    return {
      load(family) {
        const m = meta()[family], p = f.joinPath(dir, `${family}.png`);
        if (!m || !f.fileExists(p)) return null;
        const img = Image.fromFile(p);
        return img ? { img, avg: m.avg } : null;
      },
      save(family, img, avg) {
        if (!f.fileExists(dir)) f.createDirectory(dir, true);
        f.writeImage(f.joinPath(dir, `${family}.png`), img);
        const m = meta(); m[family] = { avg, at: Date.now() };
        f.writeString(f.joinPath(dir, 'glass.json'), JSON.stringify(m));
      },
      clear() { for (const n of ['glass.json', 'small.png', 'medium.png']) try { const p = f.joinPath(dir, n); if (f.fileExists(p)) f.remove(p); } catch (e) {} },
      any: () => Object.keys(meta()).length > 0,
    };
  } catch (e) { return { load: () => null, save() {}, clear() {}, any: () => false }; }
})();
// 選單：回傳選到第幾個（取消＝-1）
async function ask(title, message, options, cancel = tr('取消')) {
  const a = new Alert(); a.title = title; a.message = message || '';
  for (const o of options) a.addAction(o);
  a.addCancelAction(cancel);
  return a.presentSheet ? await a.presentSheet() : await a.present();
}
// 用 WebView 的 canvas 模糊：先裁一塊比小工具大一圈的（邊緣才有真的桌布可以糊），糊完再切回小工具的大小；順便算平均色
async function blurInWebView(padded, pad, w, h) {
  const b64 = Data.fromPNG(padded).toBase64String();
  const wv = new WebView();
  await wv.loadHTML('<canvas id="a"></canvas><canvas id="b"></canvas>');
  const js = `(() => { const im = new Image(); im.onload = () => {
    const pad = ${pad}, w = ${w}, h = ${h}, r = Math.round(h * 0.09);
    const s = document.createElement('canvas'); s.width = 24; s.height = 24; const sx = s.getContext('2d');
    sx.drawImage(im, pad, pad, w, h, 0, 0, 24, 24); const d = sx.getImageData(0, 0, 24, 24).data; let R = 0, G = 0, B = 0;
    for (let i = 0; i < d.length; i += 4) { R += d[i]; G += d[i + 1]; B += d[i + 2]; }
    const n = d.length / 4, hex = '#' + [R, G, B].map(v => Math.round(v / n).toString(16).padStart(2, '0')).join('');
    const c = document.getElementById('b'); c.width = w; c.height = h; const x = c.getContext('2d');
    x.fillStyle = hex; x.fillRect(0, 0, w, h);
    x.filter = 'blur(' + r + 'px) saturate(1.6)'; x.drawImage(im, -pad, -pad);
    completion(JSON.stringify({ png: c.toDataURL('image/png').split(',')[1], avg: hex.toUpperCase() }));
  }; im.src = 'data:image/png;base64,${b64}'; })()`;
  const out = JSON.parse(await wv.evaluateJavaScript(js, true));
  return { img: Image.fromData(Data.fromBase64String(out.png)), avg: out.avg };
}
async function setupGlass() {
  const ok = await ask(tr('設定玻璃背景'), tr('先到主畫面：長按空白處進入編輯模式，滑到最後面的空白頁，截一張圖（畫面上不要有小工具）。截好再回來按「選截圖」。'), [tr('選截圖')]);
  if (ok !== 0) return false;
  const shot = await Photos.fromLibrary();
  const H = Math.round(shot.size.height), variants = core.glassVariants(H);
  if (variants === undefined) { await ask(tr('這支 iPhone 的尺寸還不支援'), tr('截圖高度 {h} 像素不在位置表裡。', { h: H }), [], tr('好')); return false; }
  let variant = null;
  if (variants) {
    const labels = { text: tr('小圖示（有 App 名稱）'), notext: tr('大圖示（沒有 App 名稱）'), x: 'iPhone X／XS／11 Pro', mini: 'iPhone 12 mini／13 mini' };
    const i = await ask(variants[0] === 'text' ? tr('主畫面的圖示大小？') : tr('哪一支 iPhone？'), '', variants.map(v => labels[v]));
    if (i < 0) return false;
    variant = variants[i];
  }
  // 大型的畫面是中型那張圖放大，比例不同，玻璃對不準：只做小型、中型
  const fams = ['small', 'medium'], fi = await ask(tr('小工具的大小？'), '', [tr('小型'), tr('中型')]);
  if (fi < 0) return false;
  const family = fams[fi];
  const POS = family === 'small'
    ? [['top left', tr('左上')], ['top right', tr('右上')], ['middle left', tr('左中')], ['middle right', tr('右中')], ['bottom left', tr('左下')], ['bottom right', tr('右下')]]
    : [['top', tr('上')], ['middle', tr('中')], ['bottom', tr('下')]];
  const pi = await ask(tr('小工具放在哪裡？'), tr('照主畫面上的位置選（從上面數）'), POS.map(p => p[1]));
  if (pi < 0) return false;
  const c = core.glassCrop(H, family, POS[pi][0], variant), pad = Math.round(c.h * 0.2);
  const dc = new DrawContext(); dc.size = new Size(c.w + pad * 2, c.h + pad * 2); dc.opaque = false; dc.respectScreenScale = false;
  dc.drawImageAtPoint(shot, new Point(-(c.x - pad), -(c.y - pad)));
  const g = await blurInWebView(dc.getImage(), pad, c.w, c.h);
  GLASS.save(family, g.img, g.avg);
  return true;
}
// 在 App 裡打開（不是小工具在跑）：先問要做什麼。測試與舊版 loader 不會進來（config.runsInApp 為 true 才問）
// 網頁「設定玻璃背景」按鈕打開的是 scriptable:///run/<程式名稱>?glass=1：直接進設定，不先問
const glassNow = typeof args !== 'undefined' && args && args.queryParameters && args.queryParameters.glass === '1';
if (glassNow && typeof config !== 'undefined' && config.runsInApp && typeof Alert !== 'undefined') {
  try { if (await setupGlass()) await ask(tr('設定好了'), tr('回到主畫面看看。換了位置或桌布，再設定一次就好。'), [], tr('好')); } catch (e) { await ask(tr('沒有設定成功'), String(e && e.message || e), [], tr('好')); }
} else if (typeof config !== 'undefined' && config.runsInApp && typeof Alert !== 'undefined') {
  const opts = [tr('預覽小工具'), tr('設定玻璃背景')].concat(GLASS.any() ? [tr('關掉玻璃背景')] : []);
  const i = await ask(tr('我們的時間'), tr('玻璃背景：小工具透出後面的桌布（毛玻璃）。換桌布或換位置時重新設定。') + diagnostics(), opts, tr('取消'));
  if (i === 1) { try { if (await setupGlass()) await ask(tr('設定好了'), tr('回到主畫面看看。換了位置或桌布，再設定一次就好。'), [], tr('好')); } catch (e) { await ask(tr('沒有設定成功'), String(e && e.message || e), [], tr('好')); } }
  if (i === 2) GLASS.clear();
}

// 斜線 x + y = k 與「斜線區塊 ∩ 長條膠囊」的交集，回傳 [Y1, Y2] 或 null。
// 膠囊＝左圓＋中間矩形＋右圓，三塊的聯集是凸的，所以交集是一段：取三段的最小起點、最大終點。
function hatchSpan(k, x, y, w, h, c, r, cy, xl, xr) {
  let lo = Math.max(y, k - x - w), hi = Math.min(y + h, k - x);   // 斜線區塊本身（Y 範圍；x＝k−Y）
  if (lo >= hi) return null;
  const parts = [[Math.max(c.y, k - xr), Math.min(c.y + c.h, k - xl)]];   // 中間矩形
  for (const cx of r > 0 ? [xl, xr] : []) {                       // 左右半圓：(k−Y−cx)² + (Y−cy)² ≤ r²
    const d = k - cx, disc = (d + cy) ** 2 - 2 * (d * d + cy * cy - r * r);
    if (disc > 0) parts.push([((d + cy) - Math.sqrt(disc)) / 2, ((d + cy) + Math.sqrt(disc)) / 2]);
  }
  const ok = parts.filter(([a, b]) => b > a);
  if (!ok.length) return null;
  lo = Math.max(lo, Math.min(...ok.map(p => p[0]))); hi = Math.min(hi, Math.max(...ok.map(p => p[1])));
  return hi - lo > 0.2 ? [lo, hi] : null;
}

// ── iOS 計時文字（WidgetDate + timer style）：不必等小工具重畫就會每秒跳動 ──
const timerText = (stack, to, size, color, weight) => {
  const d = stack.addDate(new Date(to));
  d.applyTimerStyle();
  d.font = weight === 'bold' ? Font.boldSystemFont(size) : weight === 'semibold' ? Font.semiboldSystemFont(size) : Font.systemFont(size);
  d.textColor = new Color(color);
  d.lineLimit = 1;
  d.minimumScaleFactor = 0.6;
  d.leftAlignText();
  return d;
};
// 中型小工具實際寬度（pt）依機型不同，背景圖會等比放大；疊上去的計時文字也要跟著換算
const widgetScale = () => {
  const sw = Device.screenSize().width;
  return (sw >= 428 ? 364 : sw >= 414 ? 360 : sw >= 390 ? 338 : sw >= 375 ? 329 : 292) / 338;
};
// 把記下的 live 文字依位置疊在背景圖上。Scriptable 沒有絕對定位，只能用 spacer 推：
// 垂直方向重疊的項目放同一列（例如「倒數」樣式的大字倒數與右邊第二人的時鐘），
// 列裡每個項目是一個直向小堆疊，用頂端 spacer 推到自己的基準線；水平用 spacer 推到 x。
// 底列整排（core footer 記下來的）：左邊一組（圓點、字、倒數、「· 20:00」）照順序排、間距照 core 算的；
// 右邊一組（「今天共…」、♥、訊息）放在固定寬度的框裡靠右，太長由 iOS 依真的寬度截。整排靠底對齊，基準線就是 iOS 自己的。
// 底列的字型：整排用同一個字型（數字也是），每段的行高一樣，靠底對齊＝基準線對齊。
// 系統字（SF）沒有中日韓字，中文會換成蘋方，行高比 SF 的數字高，兩個靠底對齊時數字會低一截（Chrome 模擬看得到）。
const ROW_FONT = { 'zh-TW': ['PingFangTC-Regular', 'PingFangTC-Semibold'], ja: ['HiraginoSans-W3', 'HiraginoSans-W6'], ko: ['AppleSDGothicNeo-Regular', 'AppleSDGothicNeo-SemiBold'] };
const rowFont = (weight, size) => {
  const f = ROW_FONT[lang];
  if (!f) return weight === 'bold' || weight === 'semibold' ? Font.semiboldSystemFont(size) : Font.systemFont(size);
  return new Font(f[weight === 'bold' || weight === 'semibold' ? 1 : 0], size);
};
function footerRow(w, row, k, ASC, LINE, W = 338, Hh = 158, last = true) {   // last＝false：這一排不在最底下（大型的中型底列、共同時光列），不留底   // W、Hh：小工具的寬高（中型 338×158、小型 158×158）
  const SZ = row.size || 13;                                // 這一排的字級（中型底列 13、小型狀態行 12）
  const est = i => i.k === 'dot' || i.k === 'moon' ? i.r * 2 : i.o.live ? core.textW(i.s, i.o.size, i.o.weight) + i.o.size * 0.6 : core.textW(i.s, i.o.size, i.o.weight);
  const startX = i => i.k === 'dot' || i.k === 'moon' ? i.cx - i.r : i.o.anchor === 'end' ? i.x - est(i) : i.x;
  const addItem = (st, i, shrink) => {
    if (i.k === 'dot') {                                  // 圓點：畫成一張跟一行字一樣高的小圖，圓心在基準線上方原本的位置
      const H = SZ * LINE, desc = SZ * (LINE - ASC), d = new DrawContext();
      d.size = new Size(i.r * 2, H); d.opaque = false; d.respectScreenScale = true;
      d.setFillColor(new Color(i.o.fill)); d.fillEllipse(new Rect(0, H - desc - (row.base - i.cy) - i.r, i.r * 2, i.r * 2));
      const im = st.addImage(d.getImage()); im.imageSize = new Size(i.r * 2 * k, H * k);
      return;
    }
    if (i.k === 'moon') {                                 // 彎月（對方勿擾）：跟圓點一樣大的小圖，用 core 的彎月路徑填色
      const H = SZ * LINE, desc = SZ * (LINE - ASC), d = new DrawContext(), cy = H - desc - (row.base - i.cy);
      d.size = new Size(i.r * 2, H); d.opaque = false; d.respectScreenScale = true;
      const p = new Path();
      for (const [c, ...v] of core.crescentPath(i.r, cy, i.r)) { if (c === 'M') p.move(new Point(v[0], v[1])); else if (c === 'L') p.addLine(new Point(v[0], v[1])); else p.closeSubpath(); }
      d.addPath(p); d.setFillColor(new Color(i.o.fill)); d.fillPath();
      const im = st.addImage(d.getImage()); im.imageSize = new Size(i.r * 2 * k, H * k);
      return;
    }
    if (i.o.live) {                                       // 會跳秒的倒數：固定寬的框（數字變寬變窄時旁邊的字不會跟著動）
      const box = st.addStack(); box.size = new Size(est(i) * k, 0); box.bottomAlignContent();   // 高度 0＝跟內容一樣高
      const d = timerText(box, i.o.live, i.o.size * k, i.o.fill, i.o.weight);
      d.font = rowFont(i.o.weight, i.o.size * k);
      if (i.o.alignEnd) d.rightAlignText();                  // 後面還有字（中文「1:23:45 後」）：數字靠右，空位留在前面
      return;
    }
    const t = st.addText(i.s);
    t.font = rowFont(i.o.weight, i.o.size * k);
    t.textColor = new Color(i.o.fill, i.o.opacity ?? 1); t.lineLimit = 1; t.minimumScaleFactor = shrink;
  };
  const group = (st, list, shrink) => list.forEach((it, j) => {
    if (j) { const prev = list[j - 1], gap = startX(it) - (startX(prev) + est(prev)); if (gap > 0.5) st.addSpacer(gap * k); }
    addItem(st, it, shrink);
  });
  const left = row.row.filter(i => i.side === 'left'), right = row.row.filter(i => i.side === 'right');
  const r = w.addStack(); r.layoutHorizontally(); r.bottomAlignContent();
  if (left.length) { r.addSpacer(startX(left[0]) * k); group(r, left, 0.9); }
  r.addSpacer();
  if (right.length) {
    const box = r.addStack(); box.layoutHorizontally(); box.bottomAlignContent(); box.size = new Size(Math.max(0, row.avail) * k, 0);
    box.addSpacer(); group(box, right, 0.85);
  }
  r.addSpacer((W - row.right) * k);
  if (last) w.addSpacer((Hh - row.base - SZ * (LINE - ASC)) * k);   // 底下留到基準線：整排的底＝基準線＋字的下緣
}
function overlayLives(w, lives, W = 338, Hh = 158) {
  const k = widgetScale(), ASC = 0.952, LINE = 1.19;      // 系統字型：基準線距行頂 0.952em、行高 1.19em
  const rowList = lives.filter(o => o.row);
  const rowTop = r => r.base - (r.size || 13) * ASC;
  // 不只一排、或那一排不在最下面（大型：中型底列在 142、共同時光第一列在 200）：計時文字和整排照位置由上往下排
  if (rowList.length > 1 || (rowList.length && lives.some(o => !o.row && o.y - o.size * ASC > rowTop(rowList[0])))) return stackLives(w, lives, k, ASC, LINE, W, Hh);
  const rowItem = rowList[0];
  lives = lives.filter(o => !o.row);
  const items = lives.map(o => {
    const bw = core.textW(o.s, o.size, o.weight) + o.size * 0.6;   // 多留一位數的寬度（9:59:59 → 10:00:00）
    const left = o.anchor === 'end' ? o.x - bw : o.x;
    const top = o.y - o.size * ASC;
    return { ...o, bw, left, top, bottom: top + o.size * LINE };
  }).sort((a, b) => a.top - b.top);
  const rows = [];
  for (const it of items) {
    const r = rows[rows.length - 1];
    if (r && it.top < r.bottom) { r.items.push(it); r.bottom = Math.max(r.bottom, it.bottom); }
    else rows.push({ top: it.top, bottom: it.bottom, items: [it] });
  }
  let cur = 0;
  for (const r of rows) {
    if (r.top > cur) w.addSpacer((r.top - cur) * k);
    const row = w.addStack();
    row.layoutHorizontally();
    row.topAlignContent();
    let x = 0;
    for (const it of r.items.sort((a, b) => a.left - b.left)) {
      if (it.left > x) row.addSpacer((it.left - x) * k);
      const col = row.addStack();
      col.layoutVertically();
      if (it.top > r.top) col.addSpacer((it.top - r.top) * k);
      const box = col.addStack();                          // 計時文字會撐滿可用寬度，用固定寬的框擋住
      box.size = new Size(it.bw * k, it.size * LINE * k);
      const d = timerText(box, it.live, it.size * k, it.fill, it.weight);
      if (it.anchor === 'end') d.rightAlignText();
      x = it.left + it.bw;
    }
    row.addSpacer();
    cur = r.bottom;
  }
  w.addSpacer();
  if (rowItem) footerRow(w, rowItem, k, ASC, LINE, W, Hh);
}
// 一般情況：計時文字一列一列、整排（row）照 top 排序，用固定 spacer 推到位置；最後一個是 row 才留到基準線
function stackLives(w, lives, k, ASC, LINE, W, Hh) {
  const ents = lives.map(o => {
    if (o.row) { const sz = o.size || 13; return { row: o, top: o.base - sz * ASC, bottom: o.base + sz * (LINE - ASC) }; }
    const bw = core.textW(o.s, o.size, o.weight) + o.size * 0.6, top = o.y - o.size * ASC;
    return { ...o, bw, left: o.anchor === 'end' ? o.x - bw : o.x, top, bottom: top + o.size * LINE };
  }).sort((a, b) => a.top - b.top);
  const lines = [];
  for (const e of ents) {
    const l = lines[lines.length - 1];
    if (!e.row && l && !l.row && e.top < l.bottom) { l.items.push(e); l.bottom = Math.max(l.bottom, e.bottom); }
    else lines.push(e.row ? e : { top: e.top, bottom: e.bottom, items: [e] });
  }
  let cur = 0;
  lines.forEach((l, i) => {
    if (l.top > cur) w.addSpacer((l.top - cur) * k);
    if (l.row) { footerRow(w, l.row, k, ASC, LINE, W, Hh, i === lines.length - 1); cur = l.bottom; return; }
    const row = w.addStack(); row.layoutHorizontally(); row.topAlignContent();
    let x = 0;
    for (const it of l.items.sort((a, b) => a.left - b.left)) {
      if (it.left > x) row.addSpacer((it.left - x) * k);
      const col = row.addStack(); col.layoutVertically();
      if (it.top > l.top) col.addSpacer((it.top - l.top) * k);
      const box = col.addStack(); box.size = new Size(it.bw * k, it.size * LINE * k);
      const d = timerText(box, it.live, it.size * k, it.fill, it.weight);
      if (it.anchor === 'end') d.rightAlignText();
      x = it.left + it.bw;
    }
    row.addSpacer();
    cur = l.bottom;
  });
  if (!lines.length || !lines[lines.length - 1].row) w.addSpacer();
}

// ── 組 widget ──
const w = new ListWidget();
// 點小工具打開網頁時順便告訴網頁：這支程式在 Scriptable 叫什麼、有沒有設定玻璃背景（網頁才能放「設定玻璃背景」按鈕直接叫回來）
const scriptName = typeof Script !== 'undefined' && typeof Script.name === 'function' ? Script.name() : '';
w.url = LINK + (scriptName ? '&sn=' + encodeURIComponent(scriptName) : '') + '&glass=' + (GLASS.any() ? 1 : 0);
// 請 iOS 5 分鐘後更新（實際頻率由 iOS 決定）；倒數歸零那一刻也請它重畫一次
// 也要在兩人各自的當地午夜重畫：時鐘是從午夜往上數的計時文字，過了午夜要歸零
const toMidnight = p => { const lt = core.local(core.tzOf(p), now); return 86400e3 - ((lt.h * 60 + lt.m) * 60 + lt.s) * 1000; };
w.refreshAfterDate = new Date(now + Math.min(5 * 60e3, st.until == null ? Infinity : st.until + 1000, ...state.people.map(toMidnight)));
const addText = (stack, s, size, color, weight) => {
  const t = stack.addText(s);
  t.font = weight === 'bold' ? Font.boldSystemFont(size) : weight === 'semibold' ? Font.semiboldSystemFont(size) : Font.systemFont(size);
  t.textColor = new Color(color);
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.6;
  return t;
};
const to = st.until == null ? null : now + st.until;
const liveClock = (stack, p, size, color, weight) =>
  timerText(stack, core.clockStart(core.local(core.tzOf(p), now), now), size, color, weight);
// 對方還沒加入：不倒數（不然會用預設的睡眠時間算出假的共同時光）
const noneText = !st.joined ? core.cjkSpace(tr('等{name}加入', { name: other.name })) : st.fallback ? tr('醒著的時間都有行程') : tr('近兩天沒有共同時光');
const prefix = st.until == null ? noneText : st.inOverlap ? tr('共同時光 · 還剩') : tr('距離共同時光｜距離共同時光').split('｜')[1];   // 鎖定畫面窄：用短的
const countdown = st.until == null ? prefix : st.inOverlap ? tr('共同時光 · 還剩 {d}', { d: core.durZh(st.until) }) : tr('共同時光 · {d}後', { d: core.durZh(st.until) });
// 對方的時鐘：還沒加入就寫「尚未加入」，不畫時鐘
const otherClock = (stack, size, color, weight) => other.tz ? liveClock(stack, other, size, color, weight) : addText(stack, tr('尚未加入'), size, color, weight);
const TH = core.themeOf(mine);
const BG = new Color(TH.bg);
const note = res.cached ? tr('離線 · 最後更新 {time}', { time: updated }) : moved ? tr('時區不同？打開網站更新｜時區不同？') : undefined;   // 放不下就用短的

// 鎖定畫面（設計委員會 D7，#18）：iOS 用單色畫，只用白色的三階亮度（core.LOCK）分層
if (fam === 'accessoryInline') {
  addText(w, core.lockInline(state, me, now), 12, '#FFFFFF');      // 依序只寫一種：等對方加入／共同時光中／對方不方便／倒數
} else if (fam === 'accessoryCircular') {
  // 圓形：到下一段共同時光的進度環（共同時光中＝還剩多少、環變粗），中間是會跳的倒數
  const ring = core.lockRing(state, now), d = new DrawContext();
  d.size = new Size(72, 72); d.opaque = false; d.respectScreenScale = true;
  const stroke = (cmds, a) => { const p = new Path(); for (const [c, ...v] of cmds) { if (c === 'M') p.move(new Point(v[0], v[1])); else p.addQuadCurve(new Point(v[2], v[3]), new Point(v[0], v[1])); }
    d.addPath(p); d.setStrokeColor(new Color('#FFFFFF', a)); d.setLineWidth(ring.thick); d.strokePath(); };
  stroke(core.arcPath(36, 36, 30, 0, 360), core.LOCK.low);
  if (ring.progress > 0) {
    stroke(core.arcPath(36, 36, 30, 0, 360 * ring.progress), core.LOCK.full);
    for (const deg of [0, 360 * ring.progress]) {                     // DrawContext 沒有線帽：兩端各補一顆圓當圓頭
      const q = (deg - 90) * Math.PI / 180, x = 36 + 30 * Math.cos(q), y = 36 + 30 * Math.sin(q);
      d.setFillColor(new Color('#FFFFFF', 1)); d.fillEllipse(new Rect(x - ring.thick / 2, y - ring.thick / 2, ring.thick, ring.thick));
    }
  }
  w.backgroundImage = d.getImage();
  w.addSpacer();
  const c = w.addStack(); c.layoutHorizontally(); c.addSpacer();
  if (ring.live) { const t = timerText(c, ring.live, 15, '#FFFFFF', 'bold'); t.centerAlignText(); }
  else addText(c, '—', 15, '#FFFFFF', 'bold');
  c.addSpacer(); w.addSpacer();
} else if (fam === 'accessoryRectangular') {
  // 長方形：三行——倒數、對方的時間與狀態、迷你雙長條（不放「· 19:30」，會被截；不放 ♥ 行）
  const row = w.addStack();
  row.layoutHorizontally();
  const [lng, sht] = tr('距離共同時光｜距離共同時光').split('｜');
  const pre = st.until == null ? noneText : st.inOverlap ? tr('共同時光 · 還剩') : core.textW(lng, 13, 'semibold') + 4 + 60 <= 156 ? lng : sht;
  addText(row, pre, 13, '#FFFFFF', 'semibold');
  if (to) { row.addSpacer(4); timerText(row, to, 13, '#FFFFFF', 'semibold'); }
  const r2 = w.addStack();
  r2.layoutHorizontally();
  addText(r2, other.name, 12, '#FFFFFF');
  r2.addSpacer(4);
  otherClock(r2, 12, '#FFFFFF');
  if (zz(other)) addText(r2, zz(other), 12, '#FFFFFF');
  w.addSpacer(2);
  const P = dcPainter(160, 20, null); core.lockBars(P, state, [me, 1 - me], now);
  const im = w.addImage(P.image()); im.imageSize = new Size(160, 20);
} else if (fam === 'small') {
  // 小型（設計委員會 D2，#19）：跟中型同一套 renderer——大字倒數、現在 ±6 小時的兩條短長條、對方的時鐘與狀態、♥；
  // 倒數和對方時鐘是 iOS 計時文字（疊在背景圖上），狀態行整排交給 iOS 排
  w.setPadding(0, 0, 0, 0);
  const lives = [], P = dcPainter(158, 158, lives);
  const sg = GLASS.load('small'), tint = sg ? P.glass(sg, TH.page === 'light') : null;
  core.renderSmall(P, state, [me, 1 - me], now, { note, ...(tint ? { glass: { bg: tint.bg } } : {}) });
  w.backgroundImage = P.image();
  if (!sg) w.backgroundColor = BG;
  overlayLives(w, lives, 158, 158);
} else {
  // medium：跟網頁一模一樣的版面；倒數數字另外疊一層會自己跳秒的計時文字
  // large（設計委員會 D7，#17）：338×354 的真圖——上半跟中型 1:1、下半 3 列共同時光、最底 ♥；不支援玻璃
  w.backgroundColor = BG;
  w.setPadding(0, 0, 0, 0);
  if (fam === 'large') {
    const lives = [], P = dcPainter(338, 354, lives);
    core.renderLarge(P, state, forcedVariant, [me, 1 - me], now, { note });
    w.backgroundImage = P.image();
    overlayLives(w, lives, 338, 354);
    return w;
  }
  const lives = [];
  const P = dcPainter(338, 158, lives);
  const g = fam === 'medium' ? GLASS.load('medium') : null;   // 有設定玻璃背景：先畫玻璃，內容疊在上面
  const tint = g ? P.glass(g, TH.page === 'light') : null;
  core.renderWith(P, state, forcedVariant, [me, 1 - me], now, { note, family: fam, ...(tint ? { glass: { bg: tint.bg } } : {}) });
  w.backgroundImage = P.image();
  if (lives) overlayLives(w, lives);
}
return w;
