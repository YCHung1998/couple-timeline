// 在 Node 裡模擬 Scriptable 的 API，讓 loader.js / main.js 可以跑；DrawContext 的指令會轉成 SVG 方便目視檢查。
import { readFileSync } from 'node:fs';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** 小工具上看得到的所有字：背景圖（SVG）＋疊在上面的 iOS 文字（底列整排在 stack 裡） */
export const shownText = w => (w.backgroundImage && w.backgroundImage.svg ? w.backgroundImage.svg() : '') + '\n' + (w.allTexts ? w.allTexts().map(t => t.text).join('\n') : '');
/** 底列那一排（overlayLives 最後加的橫向、靠底對齊的 stack） */
export const footerOf = w => [...w.items].reverse().find(i => i.horizontal && i.alignBottom);
export function installScriptable({ files, family = 'medium', parameter, offline = false, screenWidth = 390, calendar, deviceTz = '', notifications = true, notifyFail = false, scriptPath = '/iCloud/Mobile Documents/iCloud~dk~simonbs~Scriptable/Documents/我們的時間.js', scriptFile,
  inApp = false, answers = [], photo = null, webview = null, store, query, scriptName = '我們的時間', keychain = new Map() }) {
  // inApp＝在 Scriptable App 裡打開；answers＝每個選單依序選第幾個（-1＝取消）；photo＝相簿選到的圖 { size }；webview＝evaluateJavaScript 的回傳
  const out = { widget: null, drawings: [], requests: [], notModified: [], sent: [], calendarCalls: 0, scheduled: [], removed: [], alerts: [], images: [], js: [] };
  const fsStore = store || new Map();
  if (scriptFile !== undefined) fsStore.set(scriptPath, scriptFile);
  class Color { constructor(hex, a = 1) { if (!/^#?[0-9a-f]{6}$/i.test(hex)) throw new Error('bad color ' + hex); this.hex = hex.replace(/^#?/, '#'); this.alpha = a; } static white() { return new Color('#ffffff'); } }
  class Font { constructor(w, s) { this.w = w; this.size = s; } }
  for (const w of ['system', 'bold', 'semibold', 'heavy']) Font[w + (w === 'system' ? 'Font' : 'SystemFont')] = s => new Font(w, s);
  class Size { constructor(w, h) { this.width = w; this.height = h; } }
  class Point { constructor(x, y) { this.x = x; this.y = y; } }
  class Rect { constructor(x, y, w, h) { Object.assign(this, { x, y, width: w, height: h }); } }
  class Path {
    constructor() { this.ops = []; }
    addRoundedRect(r, rw) { this.ops.push({ t: 'rr', r, rw }); }
    move(p) { this.ops.push({ t: 'm', p }); }
    addLine(p) { this.ops.push({ t: 'l', p }); }
    addQuadCurve(p, c) { this.ops.push({ t: 'q', p, c }); }
    closeSubpath() { this.ops.push({ t: 'z' }); }
  }
  class DrawContext {
    constructor() { this.svg = []; this.path = null; this.align = 'start'; out.drawings.push(this); }
    setFillColor(c) { this.fill = c; } setStrokeColor(c) { this.stroke = c; } setLineWidth(w) { this.lw = w; }
    setFont(f) { this.font = f; } setTextColor(c) { this.tc = c; }
    setTextAlignedLeft() { this.align = 'start'; } setTextAlignedCenter() { this.align = 'middle'; } setTextAlignedRight() { this.align = 'end'; }
    addPath(p) { this.path = p; }
    #shape(paint) {
      for (const o of this.path.ops) {
        if (o.t === 'rr') this.svg.push(`<rect x="${o.r.x}" y="${o.r.y}" width="${o.r.width}" height="${o.r.height}" rx="${o.rw}" ${paint}/>`);
      }
      if (this.path.ops.some(o => o.t === 'q' || o.t === 'z')) {   // 自己組的路徑（四角各自圓角）
        const d = this.path.ops.map(o => o.t === 'm' ? `M${o.p.x} ${o.p.y}` : o.t === 'l' ? `L${o.p.x} ${o.p.y}` : o.t === 'q' ? `Q${o.c.x} ${o.c.y} ${o.p.x} ${o.p.y}` : o.t === 'z' ? 'Z' : '').join('');
        this.svg.push(`<path d="${d}" ${paint}/>`); this.path = null; return;
      }
      const m = this.path.ops.find(o => o.t === 'm'), l = this.path.ops.find(o => o.t === 'l');
      if (m && l) this.svg.push(`<line x1="${m.p.x}" y1="${m.p.y}" x2="${l.p.x}" y2="${l.p.y}" ${paint}/>`);
      this.path = null;
    }
    fillPath() { this.#shape(`fill="${this.fill.hex}" fill-opacity="${this.fill.alpha}"`); }
    strokePath() { this.#shape(`fill="none" stroke="${this.stroke.hex}" stroke-opacity="${this.stroke.alpha}" stroke-width="${this.lw}" stroke-linecap="round"`); }
    fillRect(r) { this.svg.push(`<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" fill="${this.fill.hex}" fill-opacity="${this.fill.alpha}"/>`); }
    fillEllipse(r) { this.svg.push(`<ellipse cx="${r.x + r.width / 2}" cy="${r.y + r.height / 2}" rx="${r.width / 2}" ry="${r.height / 2}" fill="${this.fill.hex}" fill-opacity="${this.fill.alpha}"/>`); }
    drawTextInRect(s, r) {
      const x = this.align === 'middle' ? r.x + r.width / 2 : this.align === 'end' ? r.x + r.width : r.x;
      const wt = { bold: 700, semibold: 600, heavy: 800 }[this.font.w] || 400;
      this.svg.push(`<text x="${x}" y="${r.y + this.font.size * 1.05}" font-size="${this.font.size}" font-weight="${wt}" fill="${this.tc.hex}" fill-opacity="${this.tc.alpha}" text-anchor="${this.align}">${esc(s)}</text>`);
    }
    drawImageInRect(img, r) { this.svg.push(`<image data-src="${esc(img.src || 'img')}" x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}"/>`); }
    drawImageAtPoint(img, p) { this.svg.push(`<image data-src="${esc(img.src || 'img')}" x="${p.x}" y="${p.y}"/>`); out.images.push({ src: img.src, x: p.x, y: p.y, size: this.size }); }
    getImage() { return { src: 'drawing', size: this.size, svg: () => `<svg xmlns="http://www.w3.org/2000/svg" width="${this.size.width}" height="${this.size.height}" font-family="-apple-system, PingFang TC, sans-serif">${this.svg.join('')}</svg>` }; }
  }
  class WidgetText { constructor(s) { this.text = s; } }
  class WidgetDate { constructor(d) { this.date = d; this.style = null; } applyTimerStyle() { this.style = 'timer'; } leftAlignText() { this.align = 'left'; } rightAlignText() { this.align = 'right'; } centerAlignText() { this.align = 'center'; } }
  // 堆疊：記下子元素（文字、日期、spacer、子堆疊），測試可以檢查計時文字疊在哪
  class WidgetStack {
    constructor() { this.items = []; this.texts = []; this.dates = []; this.spacers = 0; }
    addText(s) { const t = new WidgetText(s); this.items.push(t); this.texts.push(t); return t; }
    addDate(d) { const t = new WidgetDate(d); this.items.push(t); this.dates.push(t); return t; }
    addStack() { const st = new WidgetStack(); this.items.push(st); return st; }
    addSpacer(n) { this.items.push({ spacer: n ?? null }); this.spacers++; }
    layoutHorizontally() { this.horizontal = true; }
    layoutVertically() { this.horizontal = false; }
    topAlignContent() { this.alignTop = true; } bottomAlignContent() { this.alignBottom = true; } centerAlignContent() { this.alignCenter = true; }
    addImage(img) { const im = { image: img }; this.items.push(im); return im; }
    setPadding(t = 0, l = 0, b = 0, r = 0) { this.padding = [t, r, b, l]; }   // 記下內距（CSS 順序：上右下左），截圖工具會套上
    allDates() { return this.items.flatMap(i => i instanceof WidgetDate ? [i] : i instanceof WidgetStack ? i.allDates() : []); }
    allTexts() { return this.items.flatMap(i => i instanceof WidgetText ? [i] : i instanceof WidgetStack ? i.allTexts() : []); }
  }
  class ListWidget extends WidgetStack {
    async presentMedium() { out.widget = this; }
  }
  class Request {
    constructor(url) { this.url = url; this.method = 'GET'; }
    async loadString() {
      out.requests.push(this.url);
      if (this.method !== 'GET') out.sent.push({ url: this.url, method: this.method, headers: this.headers, body: this.body });
      if (offline) throw new Error('The Internet connection appears to be offline.');
      const path = this.url.replace(/^https?:\/\/[^/]+/, '');
      const hit = Object.entries(files).find(([k]) => path === k || path.startsWith(k + '?'));
      if (!hit) { this.response = { statusCode: 404 }; return '{"errors":["找不到"]}'; }
      this.response = { statusCode: 200 };
      if (hit[1] && hit[1].etag) {
        const { etag, text } = hit[1];
        this.response.headers = { ETag: etag };
        if (this.headers?.['If-None-Match'] === etag) {
          this.response.statusCode = 304;
          out.notModified.push(path);
          return '';
        }
        return text;
      }
      return typeof hit[1] === 'function' ? hit[1](this) : hit[1];
    }
    async loadJSON() { return JSON.parse(await this.loadString()); }
  }
  const fmObj = () => ({
    cacheDirectory: () => '/cache', joinPath: (a, b) => `${a}/${b}`,
    fileExists: p => fsStore.has(p) || p === '/cache/our-time', createDirectory() {},
    writeString: (p, s) => fsStore.set(p, s), readString: p => fsStore.get(p),
    documentsDirectory: () => '/docs', writeImage: (p, img) => fsStore.set(p, { image: img.src || 'img' }),
    remove: p => { for (const k of [...fsStore.keys()]) if (k === p || k.startsWith(p + '/')) fsStore.delete(k); },
  });
  const Image = { fromFile: p => (fsStore.has(p) ? { src: p } : null), fromData: d => ({ src: 'data:' + d.b64 }) };
  const Data = { fromPNG: img => ({ toBase64String: () => 'PNG(' + (img.src || 'img') + ')' }), fromBase64String: b64 => ({ b64 }) };
  class WebView { async loadHTML() {} async evaluateJavaScript(js) { out.js.push(js); return typeof webview === 'function' ? webview(js) : JSON.stringify(webview); } }
  class Alert {
    constructor() { this.actions = []; }
    addAction(t) { this.actions.push(t); } addCancelAction(t) { this.cancel = t; }
    async present() { out.alerts.push({ title: this.title, message: this.message, actions: this.actions }); const a = answers.shift(); return a === undefined ? -1 : a; }
  }
  const Photos = { fromLibrary: async () => photo };
  const FileManager = { local: fmObj, iCloud: fmObj };
  // 行事曆：calendar 是事件陣列（{start, end, isAllDay, availability, title…}）或丟錯的函式；沒給就當作沒有 CalendarEvent
  const CalendarEvent = calendar === undefined ? undefined : {
    async between(from, to, calendars) {
      out.calendarCalls++;
      if (calendars !== undefined) throw new Error('between() 的 calendars 參數不要傳（省略＝所有行事曆）');
      const list = typeof calendar === 'function' ? calendar() : calendar;
      return list.filter(e => e.end > +from && e.start < +to).map(e => ({ ...e, startDate: new Date(e.start), endDate: new Date(e.end) }));
    },
  };
  // 通知：schedule() 記下 { id, title, body, at }；同一個 id 再排＝取代（跟 iOS 一樣）；notifyFail＝模擬沒權限／丟錯
  class Notification {
    setTriggerDate(d) { this.at = +d; }
    async schedule() {
      if (notifyFail) throw new Error('通知權限被拒');
      out.scheduled.push({ id: this.identifier, title: this.title, body: this.body, at: this.at, thread: this.threadIdentifier, url: this.openURL });
    }
    static async removePending(ids) { out.removed.push(...ids); }
    static async allPending() { return []; }
  }
  Object.assign(globalThis, {
    Notification: notifications ? Notification : undefined,
    __TEST_DEVICE_TZ: deviceTz,
    Device: { screenSize: () => new Size(screenWidth, 844) },
    Color, Font, Size, Point, Rect, Path, DrawContext, ListWidget, Request, FileManager, CalendarEvent, Image, Data, WebView, Alert, Photos,
    Keychain: { contains: k => keychain.has(k), get: k => keychain.get(k), set: (k, v) => { keychain.set(k, v); }, remove: k => { keychain.delete(k); } },
    args: { widgetParameter: parameter, queryParameters: query || {} },
    module: { filename: scriptPath },
    config: { runsInWidget: !inApp, runsInApp: inApp, widgetFamily: inApp ? undefined : family },
    Script: { setWidget: w => { out.widget = w; }, complete() {}, name: () => scriptName },
  });
  return {
    out,
    setOffline(v) { offline = v; },
    setFamily(f) { globalThis.config.widgetFamily = f; },
    readScript: () => fsStore.get(scriptPath),
    keychain,
    async run(src) {
      out.widget = null; out.drawings.length = 0;
      const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
      await new AsyncFunction(src ?? readFileSync(new URL('../public/widget/loader.js', import.meta.url), 'utf8'))();
      return out.widget;
    },
  };
}
