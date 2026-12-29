// App icon、分享預覽、manifest（設計委員會 D5，#22）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { ogMeta, OG_TITLE } from '../src/og.js';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const D = Object.fromEntries(['en', 'ja', 'ko'].map(l => [l, JSON.parse(read(`public/locales/${l}.json`))]));
const png = p => { const b = readFileSync(new URL('../' + p, import.meta.url)); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), size: b.length }; };

test('分享預覽：og 標題、描述、1200×630 圖；不放 og:url（不能把 ?room= 帶出去）', () => {
  const html = read('public/index.html');
  for (const p of ['og:type', 'og:title', 'og:description', 'og:image', 'og:image:width', 'og:image:height']) assert.match(html, new RegExp(`property="${p}"`), p);
  assert.doesNotMatch(html, /og:url/);
  assert.deepEqual([png('public/og.png').w, png('public/og.png').h], [1200, 630]);
  assert.doesNotMatch(read('public/brand/og.svg'), /<text/, '圖裡沒有文字');
});
test('ogMeta：依 lang 換語言、圖片是絕對網址、不認得的語言用繁中', () => {
  assert.equal(ogMeta('ja', 'https://x.test', D).title, 'わたしたちの時間｜おたがいの時間を、いっしょに');
  assert.equal(ogMeta('en', 'https://x.test', D).image, 'https://x.test/og.png');
  assert.equal(ogMeta('xx', 'https://x.test', D).title, OG_TITLE);
  assert.equal(ogMeta(null, 'https://x.test', D).lang, 'zh-TW');
  assert.match(read('wrangler.jsonc'), /"run_worker_first": \["\/", "\/index\.html"\]/, '只有首頁經過 worker');
  assert.match(read('src/worker.js'), /HTMLRewriter\(\)/);
});
test('icon：1024／512／180 都是新圖（不是以前 494 bytes 的白塊）；manifest 底色跟夜色頁面一致', () => {
  for (const n of [1024, 512, 180]) { const p = png(`public/icon-${n}.png`); assert.deepEqual([p.w, p.h], [n, n]); assert.ok(p.size > 2000, `icon-${n} ${p.size} bytes`); }
  const m = JSON.parse(read('public/manifest.webmanifest'));
  assert.equal(m.background_color, '#000000'); assert.equal(m.theme_color, '#000000');
  assert.ok(m.icons.some(i => i.sizes === '1024x1024'));
  const svg = read('public/brand/icon.svg');
  assert.equal((svg.match(/stroke="#FFD60A"/g) || []).length, 2, '每列各自一個金框');
});
