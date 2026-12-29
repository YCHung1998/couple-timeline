// 使用說明：public/guides.mjs 必須由 docs/*.md 產生（改了 docs 要跑 npm run guides）：node --test tests/guides.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildGuides, mdToHtml, DOCS } from '../scripts/gen-guides.mjs';
import { GUIDES } from '../public/guides.mjs';
import { appSource } from './app-source.mjs';

test('public/guides.mjs 跟 docs/ 同步', () => {
  assert.ok(readFileSync(new URL('../public/guides.mjs', import.meta.url), 'utf8') === buildGuides(), '過期了：請跑 npm run guides');
});
test('十五份說明書都有標題與內容（核心在前、進階三份在後）；網頁上的「怎麼設定？」連結都找得到對應的說明', () => {
  assert.deepEqual(GUIDES.map(g => g.id), ['about', 'start', 'contact', 'invite', 'home', 'widget', 'schedule', 'travel', 'lost', 'privacy', 'android', 'trouble', 'calendar', 'focus', 'notify']);
  assert.deepEqual(GUIDES.filter(g => g.adv).map(g => g.id), ['calendar', 'focus', 'notify']);
  for (const g of GUIDES) { assert.ok(g.title.length > 2, g.id); assert.ok(g.html.length > 300, g.id); }
  // v1.2：「開始使用」只留 5 句＋問問看（使用者 agent 回報 1462 字、要滑 3 個螢幕就關掉了）
  const startMd = readFileSync(new URL('../docs/開始使用.md', import.meta.url), 'utf8');
  assert.ok([...startMd.replace(/\s/g, '')].length < 500, '開始使用 < 500 字');
  assert.equal((startMd.match(/^\d\. /gm) || []).length, 5, '開始使用剛好 5 句');
  const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  for (const id of [...html.matchAll(/data-guide="([^"]*)"/g)].map(m => m[1])) assert.ok(id === '' || GUIDES.some(g => g.id === id), id);
  assert.equal(DOCS.length, GUIDES.length);
});
test('說明書寫到關鍵步驟（避免改了功能忘了改說明）', () => {
  const g = Object.fromEntries(GUIDES.map(x => [x.id, x.html]));
  assert.match(g.focus, /POST/); assert.match(g.focus, /取得 URL 內容/); assert.match(g.focus, /12 小時/);
  assert.match(g.calendar, /15 分鐘/); assert.match(g.calendar, /3 小時/); assert.match(g.calendar, /24 小時/); assert.match(g.calendar, /允許完整取用/);
  assert.match(g.widget, /Scriptable/);
  assert.match(g.start, /想你/); assert.doesNotMatch(g.start, /問問看/, '問問看還沒上線'); assert.match(g.start, /加入主畫面/);
  assert.match(g.contact, /分享給…/); assert.match(g.contact, /只存在這支手機/); assert.match(g.contact, /個人連結/); assert.doesNotMatch(g.contact, /再按一次/);   // v1.2：不再要按兩次
  assert.match(g.invite, /用 Safari 開啟/);
  assert.doesNotMatch(g.privacy, /Anthropic/, '問問看還沒上線：隱私總覽不寫它');
  assert.match(g.android, /目前只支援 iPhone/); assert.match(g.home, /<img src="\/guides\/add-home\.gif"/); assert.match(g.widget, /widget-paste\.gif/);
  assert.match(g.trouble, /他打開後，畫面上是我的名字/); assert.match(g.trouble, /SyntaxError/);
  assert.match(g.notify, /允許通知/); assert.match(g.notify, /提前 10 分/); assert.match(g.notify, /12 小時/); assert.match(g.notify, /5–30 分鐘/);
  assert.match(g.widget, /時區不同/);
  assert.match(g.schedule, /週五晚上/); assert.match(g.schedule, /凌晨 5 點/); assert.match(g.schedule, /上班中/); assert.match(g.schedule, /夜班/);
});
test('Markdown 轉換：標題、清單、表格、引言、粗體、code，並且會跳脫 HTML', () => {
  const { title, html } = mdToHtml('# 標題\n\n段落 **粗** `c` <b>\n\n## 小標\n- a\n- b\n\n1. x\n2. y\n\n| h1 | h2 |\n|---|---|\n| 1 | 2 |\n\n> 注意\n');
  assert.equal(title, '標題');
  assert.match(html, /<p>段落 <strong>粗<\/strong> <code>c<\/code> &lt;b&gt;<\/p>/);
  assert.match(html, /<h2>小標<\/h2>/);
  assert.match(html, /<ul><li>a<\/li><li>b<\/li><\/ul>/);
  assert.match(html, /<ol><li>x<\/li><li>y<\/li><\/ol>/);
  assert.match(html, /<th>h1<\/th><th>h2<\/th>.*<td>1<\/td><td>2<\/td>/s);
  assert.match(html, /<blockquote>注意<\/blockquote>/);
});
test('引言：兩行各自一段，不會被併成一句；說明書之間的連結變成可以點的按鈕', () => {
  const { html } = mdToHtml('> 第一行\n>\n> 第二行\n\n看 [通知](guide:通知) 或 [行事曆](guide:calendar)\n');
  assert.match(html, /<blockquote><p>第一行<\/p><p>第二行<\/p><\/blockquote>/);
  assert.match(html, /<button type="button" class="link guide-link" data-guide="notify">通知<\/button>/);
  assert.match(html, /data-guide="calendar">行事曆<\/button>/);
  assert.throws(() => mdToHtml('[x](guide:不存在)'), /找不到說明書連結/);
});
test('說明書之間的連結都指到存在的說明書；寫成「」的設定名稱真的在網頁上', () => {
  const ids = new Set(GUIDES.map(g => g.id));
  for (const g of GUIDES) for (const m of g.html.matchAll(/data-guide="([^"]*)"/g)) assert.ok(ids.has(m[1]), `${g.id} → ${m[1]}`);
  // 網頁上的字（index.html＋前端程式＋core 的狀態字）
  const ui = ['../public/index.html', '../public/core.mjs'].map(f => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n') + appSource();
  // 說明書裡「設定 → … →「X」」這種路徑上的每一段，都要在網頁上找得到
  const labels = new Set();
  for (const g of GUIDES) for (const m of g.html.replace(/<[^>]+>/g, '').matchAll(/設定[^。\n]*?(?=。|\n|$)/g))
    for (const x of m[0].matchAll(/「([^」]{2,14})」/g)) labels.add(x[1]);
  // 不是網頁上的字（iPhone 系統設定、別的 App、例句）
  const OUTSIDE = new Set(['App', '行事曆帳號', 'Scriptable', '允許通知', '完整取用', '帳號', '通知', '行事曆', '專注模式', '自動化', '顯示為', '編輯', '自訂', '加入小工具', '編輯小工具', 'Done', 'Untitled Script', '取得 URL 內容', '方法', '開啟時', '關閉時',
    '選截圖', '關掉玻璃背景',   // Scriptable 裡的選單（public/widget/main.js）
    '已分享 · 剛剛更新', '勿擾中 · 剛剛']);   // 最後兩個是會變的例子（「剛剛」會換成幾分鐘前）
  const missing = [...labels].filter(l => !OUTSIDE.has(l) && !ui.includes(l.replace(/『/g, '「').replace(/』/g, '」')));
  assert.deepEqual(missing, [], '說明書提到但網頁上找不到的名稱');
});

test('#16 各語言使用自己的三張教學動畫', async () => {
  const { GUIDES_I18N } = await import('../public/guides.mjs');
  for (const [lang, guides] of Object.entries(GUIDES_I18N)) {
    const clips = guides.flatMap(g => [...g.html.matchAll(/src="(\/guides\/[^"]+\.gif)"/g)].map(m => m[1]));
    assert.equal(clips.length, 3);
    for (const clip of clips) {
      assert.ok(clip.endsWith('-' + lang + '.gif'));
      assert.equal(readFileSync(new URL('../public' + clip, import.meta.url)).subarray(0, 3).toString(), 'GIF');
    }
  }
});
