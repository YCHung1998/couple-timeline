// 我們的時間 · iPhone 主畫面小工具（Scriptable）  @our-time-loader
// 貼一次就好：這支程式每次更新時會檢查網站上的新版本並自動更新自己，畫面程式與資料也都從網站抓。
// 連結已由網站的「複製小工具」填在下面；小工具的 Parameter 若另外貼了連結，會以 Parameter 為準。
const MY_LINK = '';

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const RAW = ((typeof args !== 'undefined' && args.widgetParameter) || '').trim();
const findLink = s => (String(s).match(/https?:\/\/[^\s"'<>]+[?&]room=[A-Za-z0-9_-]+[^\s"'<>]*/) || [''])[0];
const LINK = findLink(RAW) || findLink(MY_LINK);   // 前後有多餘文字、換行都沒關係
const fm = FileManager.local();
const dir = fm.joinPath(fm.cacheDirectory(), 'our-time');
if (!fm.fileExists(dir)) fm.createDirectory(dir, true);

// 抓網路資料；失敗就用上次存下來的那份（沒網路時小工具仍顯示最後狀態）
async function getText(name, url) {
  const file = fm.joinPath(dir, name);
  try {
    const req = new Request(url);
    req.timeoutInterval = 10;
    const text = await req.loadString();
    if (req.response && req.response.statusCode >= 400) throw new Error('HTTP ' + req.response.statusCode);
    fm.writeString(file, text);
    return { text, cached: false };
  } catch (e) {
    if (fm.fileExists(file)) return { text: fm.readString(file), cached: true };
    throw e;
  }
}

// 自動更新這支程式本身：抓網站上的最新版，填回自己的連結；語法檢查通過且內容不同才覆寫
async function selfUpdate(base) {
  try {
    if (typeof module === 'undefined' || !module.filename) return false;
    const req = new Request(base + '/widget/loader.js');
    req.timeoutInterval = 8;
    let code = await req.loadString();
    if (!req.response || req.response.statusCode !== 200 || !code.includes('@our-time-loader')) return false;
    code = code.replace("const MY_LINK = '';", `const MY_LINK = ${JSON.stringify(MY_LINK)};`);
    const sfm = module.filename.includes('/Mobile Documents/') ? FileManager.iCloud() : FileManager.local();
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

const base = (LINK.match(/^https?:\/\/[^/?#]+/) || [])[0];
let widget;
if (!LINK) {
  // 把收到的內容顯示出來，方便看出是沒貼、貼錯還是格式不對
  const got = RAW ? `目前收到：${RAW.length > 40 ? RAW.slice(0, 40) + '…' : RAW}` : '找不到連結';
  widget = notice(`請到網站設定 →「主畫面小工具」重新複製小工具程式，貼到 Scriptable\n\n${got}`);
} else {
  try {
    const main = await getText('main.js', base + '/widget/main.js');
    widget = await new AsyncFunction('LINK', 'getText', main.text)(LINK, getText);
  } catch (e) {
    widget = notice('連不上：' + e.message);
  }
  await selfUpdate(base);
}
if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentMedium();
Script.complete();
