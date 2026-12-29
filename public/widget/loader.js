// 我們的時間 · iPhone 主畫面小工具（Scriptable）  @our-time-loader
// 貼一次就好：這支程式每天會檢查網站上的新版本並自動更新自己，畫面程式與資料也都從網站抓。
// 連結已由網站的「複製小工具」填在下面；小工具的 Parameter 若另外貼了連結，會以 Parameter 為準。
const MY_LINK = '';
const PAIR = '';          // 網站填的一次性配對碼（24 小時內有效）；第一次執行換到小工具專用憑證後會清掉
const DEVICE_KEY = '';    // 舊版（v1.2.0-dev.24、25）複製時放的裝置憑證；新版會換成小工具專用憑證後清掉

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const RAW = ((typeof args !== 'undefined' && args.widgetParameter) || '').trim();
const findLink = s => (String(s).match(/https?:\/\/[^\s"'<>]+[?&]room=[A-Za-z0-9_-]+[^\s"'<>]*/) || [''])[0];
let LINK = findLink(RAW) || findLink(MY_LINK);   // 前後有多餘文字、換行都沒關係
const TIMEOUT = 6;                                  // 每個請求最多等 6 秒（小工具一次能跑的時間有限）
const DAY_MS = 86400e3;
let fm, dir;

// 抓一份文字：HTTP 成功而且內容看起來對（ok）才算數。
// 飯店 Wi-Fi 的登入頁也會回 200，所以一定要驗內容，不然會把好好的快取蓋成一頁 HTML。
async function fetchText(url, ok, previous, key) {
  const req = new Request(url);
  req.timeoutInterval = TIMEOUT;
  const asset = previous !== undefined;
  const tag = previous && ok(previous.text) && previous.etag;
  if (tag) req.headers = { 'If-None-Match': tag };
  if (key) req.headers = { 'X-Device-Key': key };
  const text = await req.loadString();
  const code = req.response && req.response.statusCode;
  if (code === 304 && tag) return previous;
  if (code === 410) {
    const error = new Error('HTTP 410');
    error.gone = true;
    try { if (key) error.next = JSON.parse(text).room; } catch (e) {}
    throw error;
  }
  if (code !== 200) throw new Error('HTTP ' + code);
  if (!ok(text)) throw new Error('內容不對');
  if (!asset) return text;
  const headers = req.response.headers || {};
  const tagName = Object.keys(headers).find(k => k.toLowerCase() === 'etag');
  return { text, etag: tagName ? headers[tagName] : null };
}
const isState = t => { try { return !!JSON.parse(t).state; } catch (e) { return false; } };
const read = name => { try { const f = fm.joinPath(dir, name); return fm.fileExists(f) ? fm.readString(f) : null; } catch (e) { return null; } };
const save = (name, text) => { try { fm.writeString(fm.joinPath(dir, name), text); } catch (e) {} };

const scriptFm = () => module.filename.indexOf('/Mobile Documents/') >= 0 ? FileManager.iCloud() : FileManager.local();
// 改寫自己這支程式（轉址、清掉配對碼）：語法檢查通過才寫入
function rewriteSelf(edit) {
  try {
    if (typeof module === 'undefined' || !module.filename) return;
    const sfm = scriptFm(), code = edit(sfm.readString(module.filename));
    new AsyncFunction(code);
    sfm.writeString(module.filename, code);
  } catch (e) {}
}
// 小工具專用憑證（#29）：存在 iPhone 的鑰匙圈，不放在程式文字裡，所以把程式傳給別人也不會交出憑證。
// 只能在換新連結後跟著轉址，不能管理房間；網站設定可以撤銷。
let secretsCleared = false;
const keyName = (room, me) => 'our-time-widget:' + room + ':' + me;
async function widgetKey(base, room, me) {
  if (typeof Keychain === 'undefined' || !room || !me) return DEVICE_KEY;
  if (Keychain.contains(keyName(room, me))) return Keychain.get(keyName(room, me));
  const proof = secretsCleared ? '' : PAIR || DEVICE_KEY;
  if (!proof) return '';
  try {
    const req = new Request(`${base}/api/rooms/${room}/widget`);
    req.method = 'POST';
    req.timeoutInterval = TIMEOUT;
    req.headers = { 'Content-Type': 'application/json', 'X-Device-Key': proof };
    req.body = JSON.stringify({ me: +me });
    const text = await req.loadString();
    const code = req.response && req.response.statusCode;
    let got = '';
    try { got = JSON.parse(text).widgetKey || ''; } catch (e) {}
    if ((code === 200 && /^[a-f0-9]{64}$/.test(got)) || code === 403) {   // 403＝配對碼過期或用過：清掉，免得每次都試
      if (got) Keychain.set(keyName(room, me), got);
      secretsCleared = true;
      rewriteSelf(c => c.replace(/^const PAIR = .*?;/m, "const PAIR = '';").replace(/^const DEVICE_KEY = .*?;/m, "const DEVICE_KEY = '';"));
      return got;
    }
  } catch (e) {}
  return DEVICE_KEY;     // 網路不通：先用舊憑證（若有），下次再換
}

// 自動更新這支程式本身：一天最多檢查一次；填回自己的連結；語法檢查通過且內容不同才覆寫
async function selfUpdate(base) {
  try {
    if (typeof module === 'undefined' || !module.filename) return false;
    const last = +read('loader-checked') || 0;
    if (Date.now() - last < DAY_MS) return false;
    save('loader-checked', String(Date.now()));
    let code = await fetchText(base + '/widget/loader.js', t => t.indexOf('@our-time-loader') >= 0);
    // 用函式替換：連結裡就算有 $& 這種字也不會被當成特殊符號
    code = code.replace("const MY_LINK = '';", () => `const MY_LINK = ${JSON.stringify(MY_LINK)};`);
    if (!secretsCleared && PAIR) code = code.replace("const PAIR = '';", () => `const PAIR = ${JSON.stringify(PAIR)};`);
    if (!secretsCleared && DEVICE_KEY) code = code.replace("const DEVICE_KEY = '';", () => `const DEVICE_KEY = ${JSON.stringify(DEVICE_KEY)};`);
    const sfm = scriptFm();
    if (sfm.fileExists(module.filename) && sfm.readString(module.filename) === code) return false;
    new AsyncFunction(code);                 // 語法錯誤會在這裡丟出，壞掉的版本不會寫入
    sfm.writeString(module.filename, code);
    return true;
  } catch (e) {
    return false;
  }
}

function notice(text) {
  const w = new ListWidget();
  w.backgroundColor = new Color('#1C1C1E');
  w.setPadding(16, 16, 16, 16);
  const t = w.addText(text);
  t.textColor = new Color('#FFFFFF');
  t.font = Font.systemFont(13);
  return w;
}

// 畫面程式（main.js）與共用程式（core.mjs）是一對：網站上的新的一對畫成功了，才存成「上一組好的」；
// 抓不到、內容不對、或畫的時候出錯，就整對改用上一組好的（不會新舊混用），資料抓不到就用上次的資料。
async function build(moved) {
  const base = (LINK.match(/^https?:\/\/[^/?#]+/) || [])[0];
  const room = (LINK.match(/[?&]room=([A-Za-z0-9_-]+)/) || [])[1];
  const stateName = `state-${room}.json`;
  // 兩份程式與各自的 ETag 一起保存，避免更新中斷時把舊內容當成新版。
  const cacheName = 'good-pair-' + encodeURIComponent(base) + '.json';
  let pair = null;
  try {
    const data = JSON.parse(read(cacheName));
    if (data && typeof data.main.text === 'string' && typeof data.core.text === 'string') pair = data;
  } catch (e) {}
  const me = (LINK.match(/[?&]me=([01])/) || [])[1];
  const key = LINK === MY_LINK || moved ? await widgetKey(base, room, me) : '';
  let stateErr = null;
  const [mainNew, coreNew, stateNew] = await Promise.all([      // 三個一起抓，最多等一次逾時
    fetchText(base + '/widget/main.js', t => t.indexOf('@our-time-main') >= 0, pair && pair.main).catch(() => null),
    fetchText(base + '/core.mjs', t => t.indexOf('@our-time-core') >= 0, pair && pair.core).catch(() => null),
    fetchText(`${base}/api/rooms/${room}`, isState, undefined, key).catch(e => { stateErr = e; return null; }),
  ]);
  if (stateErr && (stateErr.gone || stateErr.message === 'HTTP 404')) {
    save(stateName, '');
    if (stateErr.gone) save('expired-' + room, '1');
    if (!moved && key && /^[A-Za-z0-9_-]{20,40}$/.test(stateErr.next || '')) {
      LINK = LINK.replace('room=' + room, 'room=' + stateErr.next);
      try { if (typeof Keychain !== 'undefined' && me && Keychain.contains(keyName(room, me))) Keychain.set(keyName(stateErr.next, me), key); } catch (e) {}
      rewriteSelf(c => c.replace('const MY_LINK = ' + JSON.stringify(MY_LINK) + ';', () => 'const MY_LINK = ' + JSON.stringify(LINK) + ';'));
      return build(true);
    }
    return notice('連不上：' + stateErr.message);
  }
  if (stateNew) save(stateName, stateNew);
  else if (read('expired-' + room)) return notice('HTTP 410');
  const stateText = stateNew || read(stateName);
  if (!stateText) {
    const msg = stateErr ? stateErr.message : '';
    return notice(`連不上：${msg}${/404/.test(msg) ? '（找不到這個房間，連結可能貼錯了）' : '\n連上網路後再試一次。'}`);
  }
  const state = { text: stateText, cached: !stateNew };
  // 舊版畫面程式會自己呼叫 getText 抓 core 與資料：直接給它這次抓到（或快取）的那一份
  let core = null;
  const getText = async (name, url) => {
    if (name === 'core.mjs' && core) return { text: core, cached: false };
    if (name === stateName) return state;
    return { text: await fetchText(url, () => true), cached: false };
  };
  const pairs = [];
  if (mainNew && coreNew && (!pair || mainNew !== pair.main || coreNew !== pair.core))
    pairs.push([mainNew.text, coreNew.text, true]);
  if (pair) pairs.push([pair.main.text, pair.core.text, false]);
  const goodMain = read('good-main.js'), goodCore = read('good-core.mjs');
  if (goodMain && goodCore) pairs.push([goodMain, goodCore, false]);
  const oldMain = read('main.js'), oldCore = read('core.mjs');        // 舊版 loader 留下的快取（只當最後的備案）
  if (oldMain && oldCore && oldMain.indexOf('<') !== 0) pairs.push([oldMain, oldCore, false]);
  let err = null;
  for (const [main, c, fresh] of pairs) {
    try {
      core = c;
      const w = await new AsyncFunction('LINK', 'getText', 'pre', main)(LINK, getText, { core: c, state });
      if (fresh) save(cacheName, JSON.stringify({ main: mainNew, core: coreNew }));
      return w;
    } catch (e) { err = e; }
  }
  return notice('連不上：' + (err ? err.message : '抓不到畫面程式'));
}

let widget;
try {
  fm = FileManager.local();
  dir = fm.joinPath(fm.cacheDirectory(), 'our-time');
  if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
  if (!LINK) {
    // 把收到的內容顯示出來，方便看出是沒貼、貼錯還是格式不對
    const got = RAW ? `目前收到：${RAW.length > 40 ? RAW.slice(0, 40) + '…' : RAW}` : '找不到連結';
    widget = notice(`請到網站設定 →「主畫面小工具」重新複製小工具程式，貼到 Scriptable\n\n${got}`);
  } else {
    widget = await build();
    if (!MY_LINK || LINK === MY_LINK) await selfUpdate((LINK.match(/^https?:\/\/[^/?#]+/) || [])[0]);
  }
} catch (e) {
  widget = notice('出了點問題：' + e.message);
}
if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentMedium();
Script.complete();
