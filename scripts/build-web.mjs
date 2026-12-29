// 建置正式站。小工具與已有安裝連結仍使用固定網址。
import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, writeFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GUIDES, GUIDES_I18N } from '../public/guides.mjs';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const target = process.argv.includes('--android') ? './dist-android' : './dist';
const out = mkdtempSync('./web-build-');
try {
  for (const name of readdirSync('public')) {
    if (['app.js', 'ui', 'style.css', 'index.html', 'guides.mjs'].includes(name)) continue;
    cpSync('public/' + name, out + '/' + name, { recursive: true });
  }
  if (process.argv.includes('--android')) {
    await import('./prepare-font.mjs');
    cpSync('node_modules/.cache/renderer', out + '/fonts', { recursive: true });
  }
  mkdirSync(out + '/guides', { recursive: true });
  for (const [lang, docs] of Object.entries({ 'zh-TW': GUIDES, ...GUIDES_I18N })) {
    const localized = GUIDES.map(g => docs.find(d => d.id === g.id) || g);
    writeFileSync(out + '/guides/' + lang + '.json', JSON.stringify(localized));
  }
  await build({ entryPoints: ['public/app.js', 'public/style.css'], outdir: out + '/assets',
    entryNames: '[name]-[hash]', bundle: true, minify: true, format: 'esm', target: 'safari15.4' });
  let html = readFileSync('public/index.html', 'utf8');
  for (const name of readdirSync(out + '/assets')) {
    const source = name.endsWith('.css') ? '/style.css' : '/app.js';
    if (!html.includes(source)) throw Error(source);
    html = html.replace(source, '/assets/' + name);
  }
  writeFileSync(out + '/index.html', html);
  // Wrangler dev 和 dry-run 可能同時建置；維持監看的目錄，最後才發佈入口。
  mkdirSync(target, { recursive: true });
  for (const file of readdirSync(out)) {
    if (file !== 'index.html') cpSync(out + '/' + file, target + '/' + file, { recursive: true });
  }
  cpSync(out + '/index.html', target + '/index.html');
  for (const name of readdirSync(target + '/assets')) {
    if (/^(app|style)-[A-Z0-9]+\.(js|css)$/.test(name) && !html.includes('/assets/' + name))
      rmSync(target + '/assets/' + name, { force: true });
  }
} finally {
  rmSync(out, { recursive: true, force: true });
}
