// public/brand/*.svg → icon PNG（1024／512／180）與 og.png（1200×630）。用 puppeteer-core＋本機 Chrome（同 gen-gifs.mjs）。
// 用法：npm run brand
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const root = new URL('..', import.meta.url).pathname;
const puppeteer = createRequire(root + 'package.json')('puppeteer-core');
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const shot = async (svgFile, w, h, out) => {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  const svg = readFileSync(root + svgFile, 'utf8').replace(/<svg ([^>]*)width="\d+" height="\d+"/, `<svg $1width="${w}" height="${h}"`);
  await p.setContent(`<html><body style="margin:0;background:#121318">${svg}</body></html>`);
  await p.screenshot({ path: root + out, clip: { x: 0, y: 0, width: w, height: h }, omitBackground: false });
  await p.close(); console.log(out);
};
for (const n of [1024, 512, 180]) await shot('public/brand/icon.svg', n, n, `public/icon-${n}.png`);
await shot('public/brand/og.svg', 1200, 630, 'public/og.png');
await b.close();
