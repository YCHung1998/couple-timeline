// 小工具的毛玻璃背景（透明小工具）：位置表、玻璃濃淡、在 Scriptable 裡設定、畫的順序。node --test tests/widget-glass.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installScriptable } from './scriptable-mock.mjs';
import { defaultState } from '../src/state.js';
import { glassCrop, glassVariants, glassTint, PHONE_SIZES, GLASS_TEXT } from '../public/core.mjs';

const read = p => readFileSync(new URL('../public/' + p, import.meta.url), 'utf8');
const ROOM = 'testroom_aaaaaaaaaaaaaaaa', LINK = `https://example.test/?room=${ROOM}&me=0`;
const state = defaultState('Asia/Taipei');
Object.assign(state.people[0], { name: 'Eason' });
Object.assign(state.people[1], { name: 'Blaire', tz: 'America/New_York' });
const files = { '/widget/main.js': read('widget/main.js'), '/core.mjs': read('core.mjs'), [`/api/rooms/${ROOM}`]: () => JSON.stringify({ state }) };
const lumOf = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a, b) => { const [x, y] = [lumOf(a), lumOf(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };

test('位置表：iPhone 16 Pro Max 到 SE 都有；裁切位置照 mz_invisible_widget.js 的算法', () => {
  for (const h of [2868, 2796, 2622, 2556, 2532, 2778, 2436, 1334]) assert.ok(PHONE_SIZES[h], h);
  assert.deepEqual(glassCrop(2556, 'medium', 'top', 'text'), { x: 81, y: 240, w: 1017, h: 474 }, 'iPhone 15／16 中型、最上面');
  assert.deepEqual(glassCrop(2556, 'small', 'middle right', 'notext'), { x: 618, y: 795, w: 495, h: 495 });
  assert.deepEqual(glassCrop(2532, 'medium', 'bottom'), { x: 78, y: 1407, w: 1014, h: 474 }, '不用問圖示大小的機型');
  assert.deepEqual(glassVariants(2556), ['text', 'notext']); assert.equal(glassVariants(2532), null); assert.equal(glassVariants(1000), undefined);
  for (const [h, e] of Object.entries(PHONE_SIZES)) for (const [k, p] of Object.entries(e)) if (k !== 'name') {
    const shotW = { 2868: 1320, 2796: 1290, 2622: 1206, 2556: 1179, 2532: 1170, 2778: 1284, 2688: 1242, 2436: 1125, 1792: 828, 1624: 750, 2208: 1242, 2001: 1125, 1334: 750, 1136: 640 }[h];
    assert.ok(p.left + p.medium <= shotW && p.right + p.small <= shotW && p.bottom + p.small <= +h, `${h} ${k} 裁切範圍在截圖裡`);
  }
});
test('玻璃濃淡：依桌布亮度疊黑或疊白，字一定讀得清楚（不管桌布多亮多暗）', () => {
  for (const avg of ['#FFFFFF', '#F2C14E', '#3A6EA5', '#7FB069', '#101820', '#000000', '#E8E8E8']) {
    const d = glassTint(avg, false), l = glassTint(avg, true);
    assert.ok(contrast(d.bg, GLASS_TEXT.dark.secondary) >= 3, `深色 ${avg} 次要字 ${contrast(d.bg, GLASS_TEXT.dark.secondary).toFixed(2)}`);
    assert.ok(contrast(d.bg, '#FFFFFF') >= 4.5, `深色 ${avg} 白字`);
    assert.ok(contrast(l.bg, GLASS_TEXT.light.secondary) >= 3 && contrast(l.bg, '#000000') >= 4.5, `淺色 ${avg} 字`);
    assert.ok(d.alpha >= .18 && d.alpha < .95 && l.alpha >= .22, '至少一點玻璃色、不會全遮住');
  }
  assert.ok(glassTint('#101820', false).alpha < glassTint('#F2C14E', false).alpha, '亮的桌布疊得比較深');
});
test('在 Scriptable App 裡設定：選截圖 → 圖示大小 → 中型 → 最上面；裁比小工具大一圈再模糊，存成中型的玻璃', async () => {
  const store = new Map();
  const env = installScriptable({ files, parameter: LINK, inApp: true, store,
    answers: [1, 0, 0, 1, 0, 0], photo: { src: 'shot', size: { width: 1179, height: 2556 } }, webview: { png: 'BLURRED', avg: '#3A6EA5' } });
  await env.run();
  const titles = env.out.alerts.map(a => a.title);
  assert.deepEqual(titles, ['我們的時間', '設定玻璃背景', '主畫面的圖示大小？', '小工具的大小？', '小工具放在哪裡？', '設定好了']);
  const pad = Math.round(474 * 0.2), crop = env.out.images.find(i => i.src === 'shot');
  assert.deepEqual([crop.x, crop.y, crop.size.width, crop.size.height], [-(81 - pad), -(240 - pad), 1017 + pad * 2, 474 + pad * 2]);
  assert.match(env.out.js[0], /blur\(/); assert.match(env.out.js[0], new RegExp(`pad = ${pad}, w = 1017, h = 474`));
  assert.deepEqual(store.get('/docs/our-time-glass/medium.png'), { image: 'data:BLURRED' });
  assert.equal(JSON.parse(store.get('/docs/our-time-glass/glass.json')).medium.avg, '#3A6EA5');
  // 設定完的預覽（loader 在 App 裡會 presentMedium）就已經是玻璃
  assert.match(env.out.drawings.find(d => d.size.width === 338).getImage().svg(), /data-src="\/docs\/our-time-glass\/medium.png"/);
});
test('有玻璃：中型先畫模糊桌布、再疊玻璃色、亮邊，最後才畫內容；沒有整片實心底色', async () => {
  const store = new Map([['/docs/our-time-glass/medium.png', { image: 'x' }], ['/docs/our-time-glass/glass.json', JSON.stringify({ medium: { avg: '#3A6EA5', at: 1 } })]]);
  const env = installScriptable({ files, parameter: LINK, store });
  await env.run();
  const svg = env.out.drawings.find(d => d.size.width === 338).getImage().svg();
  const img = svg.indexOf('<image'), tint = glassTint('#3A6EA5', false);
  assert.ok(img >= 0 && img < svg.indexOf('<text'), '桌布在最底下');
  assert.match(svg, new RegExp(`width="338" height="158" fill="#000000" fill-opacity="${tint.alpha}"`), '玻璃色');
  assert.doesNotMatch(svg, /<rect x="0" y="0" width="338" height="158" rx="0" fill="#1C1C1E"/, '沒有實心底色');
  assert.match(svg, /stroke="#FFFFFF"/, '亮邊');
  assert.ok(svg.includes('Eason') && svg.includes('Blaire'), '內容照畫');
});
test('沒設定玻璃、或在小工具裡（不是 App）：照舊實心底色，也不會跳選單', async () => {
  const env = installScriptable({ files, parameter: LINK });
  await env.run();
  assert.equal(env.out.alerts.length, 0);
  assert.match(env.out.drawings.find(d => d.size.width === 338).getImage().svg(), /<rect x="0" y="0" width="338" height="158" rx="0" fill="#1C1C1E"/);
});
test('在 App 裡選「關掉玻璃背景」：檔案清掉，回到實心底色', async () => {
  const store = new Map([['/docs/our-time-glass/medium.png', { image: 'x' }], ['/docs/our-time-glass/glass.json', JSON.stringify({ medium: { avg: '#3A6EA5' } })]]);
  const env = installScriptable({ files, parameter: LINK, inApp: true, store, answers: [2] });
  await env.run();
  assert.deepEqual(env.out.alerts[0].actions, ['預覽小工具', '設定玻璃背景', '關掉玻璃背景']);
  assert.equal(store.has('/docs/our-time-glass/glass.json'), false);
  assert.match(env.out.drawings.find(d => d.size.width === 338).getImage().svg(), /fill="#1C1C1E"/);
});
test('網頁按鈕打開 scriptable:///run/…?glass=1：不先問要做什麼，直接進「設定玻璃背景」', async () => {
  const store = new Map();
  const env = installScriptable({ files, parameter: LINK, inApp: true, store, query: { glass: '1' },
    answers: [0, 0, 1, 0, 0], photo: { src: 'shot', size: { width: 1179, height: 2556 } }, webview: { png: 'BLURRED', avg: '#3A6EA5' } });
  await env.run();
  assert.deepEqual(env.out.alerts.map(a => a.title), ['設定玻璃背景', '主畫面的圖示大小？', '小工具的大小？', '小工具放在哪裡？', '設定好了']);
  assert.deepEqual(store.get('/docs/our-time-glass/medium.png'), { image: 'data:BLURRED' });
});
test('點小工具打開的網址帶上程式名稱（sn）和有沒有玻璃（glass），網頁才能放按鈕叫回 Scriptable', async () => {
  const env = installScriptable({ files, parameter: LINK, scriptName: 'Our Time 2' });
  await env.run();
  assert.equal(env.out.widget.url, LINK + '&sn=Our%20Time%202&glass=0');
  const store = new Map([['/docs/our-time-glass/medium.png', { image: 'x' }], ['/docs/our-time-glass/glass.json', JSON.stringify({ medium: { avg: '#3A6EA5' } })]]);
  const env2 = installScriptable({ files, parameter: LINK, store });
  await env2.run();
  assert.match(env2.out.widget.url, /&sn=%E6%88%91%E5%80%91%E7%9A%84%E6%99%82%E9%96%93&glass=1$/);
});
