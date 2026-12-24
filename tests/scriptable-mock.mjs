// 在 Node 裡模擬 Scriptable 的 API，讓 loader.js / main.js 可以跑；DrawContext 的指令會轉成 SVG 方便目視檢查。
import { readFileSync } from 'node:fs';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function installScriptable({ files, family = 'medium', parameter, offline = false, screenWidth = 390, scriptPath = '/iCloud/Mobile Documents/iCloud~dk~simonbs~Scriptable/Documents/我們的時間.js', scriptFile }) {
  const out = { widget: null, drawings: [], requests: [] };
  const fsStore = new Map();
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
      const m = this.path.ops.find(o => o.t === 'm'), l = this.path.ops.find(o => o.t === 'l');
      if (m && l) this.svg.push(`<line x1="${m.p.x}" y1="${m.p.y}" x2="${l.p.x}" y2="${l.p.y}" ${paint}/>`);
      this.path = null;
    }
    fillPath() { this.#shape(`fill="${this.fill.hex}" fill-opacity="${this.fill.alpha}"`); }
    strokePath() { this.#shape(`fill="none" stroke="${this.stroke.hex}" stroke-opacity="${this.stroke.alpha}" stroke-width="${this.lw}" stroke-linecap="round"`); }
    fillRect(r) { this.svg.push(`<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" fill="${this.fill.hex}" fill-opacity="${this.fill.alpha}"/>`); }
    fillEllipse(r) { this.svg.push(`<ellipse cx="${r.x + r.width / 2}" cy="${r.y + r.height / 2}" rx="${r.width / 2}" ry="${r.height / 2}" fill="${this.fill.hex}"/>`); }
    drawTextInRect(s, r) {
      const x = this.align === 'middle' ? r.x + r.width / 2 : this.align === 'end' ? r.x + r.width : r.x;
      const wt = { bold: 700, semibold: 600, heavy: 800 }[this.font.w] || 400;
      this.svg.push(`<text x="${x}" y="${r.y + this.font.size * 1.05}" font-size="${this.font.size}" font-weight="${wt}" fill="${this.tc.hex}" fill-opacity="${this.tc.alpha}" text-anchor="${this.align}">${esc(s)}</text>`);
    }
    getImage() { return { svg: () => `<svg xmlns="http://www.w3.org/2000/svg" width="${this.size.width}" height="${this.size.height}" font-family="-apple-system, PingFang TC, sans-serif">${this.svg.join('')}</svg>` }; }
  }
  class WidgetText { constructor(s) { this.text = s; } }
  class WidgetDate { constructor(d) { this.date = d; this.style = null; } applyTimerStyle() { this.style = 'timer'; } leftAlignText() { this.align = 'left'; } rightAlignText() { this.align = 'right'; } }
  // 堆疊：記下子元素（文字、日期、spacer、子堆疊），測試可以檢查計時文字疊在哪
  class WidgetStack {
    constructor() { this.items = []; this.texts = []; this.dates = []; this.spacers = 0; }
    addText(s) { const t = new WidgetText(s); this.items.push(t); this.texts.push(t); return t; }
    addDate(d) { const t = new WidgetDate(d); this.items.push(t); this.dates.push(t); return t; }
    addStack() { const st = new WidgetStack(); this.items.push(st); return st; }
    addSpacer(n) { this.items.push({ spacer: n ?? null }); this.spacers++; }
    layoutHorizontally() { this.horizontal = true; }
    layoutVertically() { this.horizontal = false; }
    topAlignContent() { this.alignTop = true; }
    setPadding() {}
    allDates() { return this.items.flatMap(i => i instanceof WidgetDate ? [i] : i instanceof WidgetStack ? i.allDates() : []); }
    allTexts() { return this.items.flatMap(i => i instanceof WidgetText ? [i] : i instanceof WidgetStack ? i.allTexts() : []); }
  }
  class ListWidget extends WidgetStack {
    async presentMedium() { out.widget = this; }
  }
  class Request {
    constructor(url) { this.url = url; }
    async loadString() {
      out.requests.push(this.url);
      if (offline) throw new Error('The Internet connection appears to be offline.');
      const path = this.url.replace(/^https?:\/\/[^/]+/, '');
      const hit = Object.entries(files).find(([k]) => path === k || path.startsWith(k + '?'));
      if (!hit) { this.response = { statusCode: 404 }; return '{"errors":["找不到"]}'; }
      this.response = { statusCode: 200 };
      return typeof hit[1] === 'function' ? hit[1]() : hit[1];
    }
  }
  const fmObj = () => ({
    cacheDirectory: () => '/cache', joinPath: (a, b) => `${a}/${b}`,
    fileExists: p => fsStore.has(p) || p === '/cache/our-time', createDirectory() {},
    writeString: (p, s) => fsStore.set(p, s), readString: p => fsStore.get(p),
  });
  const FileManager = { local: fmObj, iCloud: fmObj };
  Object.assign(globalThis, {
    Device: { screenSize: () => new Size(screenWidth, 844) },
    Color, Font, Size, Point, Rect, Path, DrawContext, ListWidget, Request, FileManager,
    args: { widgetParameter: parameter },
    module: { filename: scriptPath },
    config: { runsInWidget: true, widgetFamily: family },
    Script: { setWidget: w => { out.widget = w; }, complete() {} },
  });
  return {
    out,
    setOffline(v) { offline = v; },
    setFamily(f) { globalThis.config.widgetFamily = f; },
    readScript: () => fsStore.get(scriptPath),
    async run(src) {
      out.widget = null; out.drawings.length = 0;
      const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
      await new AsyncFunction(src ?? readFileSync(new URL('../public/widget/loader.js', import.meta.url), 'utf8'))();
      return out.widget;
    },
  };
}
