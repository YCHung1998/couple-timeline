// App icon、分享預覽、manifest（設計委員會 D5，#22）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { ogMeta, OG_TITLE, OG_DESC, OG_I18N } from '../src/og.js';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const D = Object.fromEntries(['en', 'ja', 'ko'].map(l => [l, JSON.parse(read(`public/locales/${l}.json`))]));
const png = p => { const b = readFileSync(new URL('../' + p, import.meta.url)); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), size: b.length }; };

test('分享預覽：og 標題、描述、1200×630 圖（四種語言各一張）；不放 og:url（不能把 ?room= 帶出去）', () => {
  const html = read('public/index.html');
  for (const p of ['og:type', 'og:title', 'og:description', 'og:image', 'og:image:width', 'og:image:height']) assert.match(html, new RegExp(`property="${p}"`), p);
  assert.doesNotMatch(html, /og:url/);
  for (const f of ['share', 'share-en', 'share-ja', 'share-ko']) assert.deepEqual([png(`public/${f}.png`).w, png(`public/${f}.png`).h], [1200, 630], f);
});
test('ogMeta：依 lang 換語言與分享圖、圖片是絕對網址、不認得的語言用繁中；譯文跟 public/locales 一致', () => {
  assert.equal(ogMeta('ja', 'https://x.test').title, 'わたしたちの時間｜おたがいの時間を、いっしょに');
  assert.equal(ogMeta('en', 'https://x.test').image, 'https://x.test/share-en.png');
  assert.equal(ogMeta('xx', 'https://x.test').title, OG_TITLE);
  assert.equal(ogMeta(null, 'https://x.test').image, 'https://x.test/share.png');
  assert.equal(ogMeta(null, 'https://x.test').lang, 'zh-TW');
  for (const [l, d] of Object.entries(OG_I18N)) {
    assert.equal(d.title, D[l][OG_TITLE], l + ' 標題跟翻譯表一致');
    assert.equal(d.description, D[l][OG_DESC], l + ' 描述跟翻譯表一致');
  }
  assert.match(read('wrangler.jsonc'), /"run_worker_first": \["\/", "\/index\.html"\]/, '只有首頁經過 worker');
  assert.match(read('src/worker.js'), /HTMLRewriter\(\)/);
  assert.doesNotMatch(read('src/worker.js'), /locales\/(en|ja|ko)\.json/, 'worker 不載入整份翻譯表（#4）');
});
test('manifest 底色跟夜色頁面一致；icon 用合夥人的設計（#22），含 Android 的 maskable', () => {
  const m = JSON.parse(read('public/manifest.webmanifest'));
  assert.equal(m.background_color, '#000000'); assert.equal(m.theme_color, '#000000');
  assert.ok(m.icons.some(i => i.purpose === 'maskable'));
});
