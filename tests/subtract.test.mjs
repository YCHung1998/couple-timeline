// 第 6 輪：做減法、整頁套風格、設定頁分層、QA 修正。node --test tests/subtract.test.mjs
// 狀態色表、♥ 一律粉紅、emoji 不被切開、時區搜尋、錯誤訊息、對方未加入的限制、設定頁結構、全螢幕頁的無障礙屬性
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderWith, personStatus, THEMES, contrast, textW, fit, graphemes, basicGraphemes, glen, clampCp, dropDangling, friendlyError, partnerJoined, pingLine, MIN, H } from '../public/core.mjs';
import { zoneList, searchZones, offsetWord } from '../public/tzpick.mjs';
import { defaultState } from '../src/state.js';
import { appSource } from './app-source.mjs';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const couple = () => { const s = defaultState('Asia/Taipei'); s.people[0].name = 'Eason'; s.people[1].tz = 'America/New_York'; s.people[1].name = 'Blaire'; return s; };
const T = Date.UTC(2026, 11, 22, 17, 6);              // 台北 01:06、紐約 12:06（Blaire 醒著）
function recorder() {
  const items = [];
  return { items,
    rect(x, y, w, h, o = {}) { items.push({ k: 'rect', o }); }, line() {}, circle(cx, cy, r, o) { items.push({ k: 'circle', o }); },
    text(x, y, s, o) { items.push({ k: 'text', s, o }); }, bar() {}, hatch() {} };
}

test('狀態色表：一個顏色只代表一件事（醒著＝灰、綠只給「可以打給我」「現在就能聊」、勿擾＝indigo），每個風格對比都夠', () => {
  for (const [id, th] of Object.entries(THEMES)) {
    for (const k of ['free', 'go', 'busy', 'focus', 'quick', 'heart', 'pageBg', 'surface', 'surface2']) assert.match(th[k], /^#[0-9A-F]{6}$/i, `${id}.${k}`);
    assert.notEqual(th.free, th.go, `${id}：醒著不能是綠色`);
    for (const k of ['free', 'go', 'busy', 'focus', 'quick']) assert.ok(contrast(th[k], th.bg) >= 4.5, `${id}.${k} 對比 ${contrast(th[k], th.bg).toFixed(2)}`);
    assert.ok(contrast(th.heart, th.bg) >= 3, `${id}.heart 是圖示（≥3:1）`);
    // 整頁套用風格：頁面、卡片上的主要字都看得清楚
    assert.ok(contrast(th.label, th.pageBg) >= 7 && contrast(th.label, th.surface) >= 7, `${id} 頁面字對比`);
  }
  const th = THEMES.night;
  assert.equal(th.focus, '#7D7AFF', '勿擾：indigo（深色用較亮的，才有 4.5:1）');
  assert.equal(THEMES.day.focus, '#5856D6');
  assert.equal(THEMES.forest.palette[0].awake, '#5ED3C9', '森林的「我」薄荷綠（D3 定案），不跟狀態綠撞色');
  const s = couple();
  assert.equal(personStatus(s.people[1], T, th).color, th.free, '醒著＝灰');
  s.people[1].status = { k: 'call', at: T - MIN, until: T + H };
  assert.equal(personStatus(s.people[1], T, th).color, th.go, '可以打給我＝綠');
  s.people[1].status = null; s.people[1].focus = { on: true, at: T - MIN };
  assert.equal(personStatus(s.people[1], T, th).color, th.focus);
});

test('♥ 一律粉紅（不是傳的人的顏色）；「Blaire：♥ ×2」', () => {
  const s = couple();
  Object.assign(s.people[1], { pingAt: T - MIN, pingN: 2, awake: '#0091FF' });
  assert.match(pingLine(s.people[1], T), /^Blaire：♥( 早安| 晚安)? ×2$/);
  for (const v of ['A', 'C']) {
    const P = recorder(); renderWith(P, s, v, [0, 1], T);
    const heart = P.items.find(i => i.k === 'text' && i.s === '♥');
    assert.ok(heart, v); assert.equal(heart.o.fill, THEMES.night.heart, v);
  }
});

test('emoji 不會被切成半個：國旗、ZWJ 家庭、膚色、keycap（有 Intl.Segmenter 與沒有時的簡易規則都一樣）', () => {
  const s = 'a🇹🇼🇯🇵👨‍👩‍👧x👍🏽1️⃣';
  const want = ['a', '🇹🇼', '🇯🇵', '👨‍👩‍👧', 'x', '👍🏽', '1️⃣'];
  assert.deepEqual(graphemes(s), want);
  assert.deepEqual(basicGraphemes(s), want, 'Scriptable 舊版沒有 Intl.Segmenter 時');
  assert.equal(glen('早安～想你 💗'), 7);
  const flags = '🇹🇼'.repeat(12), cut = fit(flags, 60, 13);
  assert.ok(cut.endsWith('…'));
  for (const g of graphemes(cut.slice(0, -1))) assert.equal(g, '🇹🇼', '截斷後每個都是完整的國旗');
  assert.equal(textW('🇹🇼', 10), 10, '國旗算一個字寬');
  // 60 字上限（伺服器算 code point）：超過就停在完整的字
  assert.equal(clampCp('a' + '🇹🇼'.repeat(30), 60), 'a' + '🇹🇼'.repeat(29), '第 30 個國旗放不下就整個不放，不會剩半個');
  assert.equal(clampCp('早安', 60), '早安');
  assert.equal(dropDangling('hi🇹🇼' + '\u{1F1F9}'), 'hi🇹🇼', '結尾落單的半個國旗送出前拿掉');
  assert.equal(dropDangling('hi🇹🇼'), 'hi🇹🇼');
});

test('時區搜尋：+05:30、UTC+05:30、+0530、utc+08、「utc 8」（沒寫正負號當 +8）、GMT+8', () => {
  const L = zoneList(Date.UTC(2026, 11, 24));
  const ids = q => searchZones(L, q).map(z => z.id);
  for (const q of ['+05:30', 'UTC+05:30', '+0530', 'utc+5:30']) assert.ok(ids(q).includes('Asia/Kolkata'), q);
  for (const q of ['utc+08', 'utc 8', 'UTC 8', 'GMT+8', '+8', 'utc8']) {
    const r = searchZones(L, q);
    assert.ok(r.some(z => z.id === 'Asia/Taipei'), q);
    assert.ok(r.every(z => /^UTC\+8(:|$)/.test(z.label)), `${q}：不會混進 UTC−8（UTC+8:45 這種同小時的可以）`);
  }
  assert.ok(searchZones(L, 'utc -3').every(z => /^UTC-3/.test(z.label)));
  assert.deepEqual(ids('+5:45'), ['Asia/Kathmandu']);
  assert.equal(offsetWord('+0530'), 'utc+5:30'); assert.equal(offsetWord('utc+00'), 'utc+0'); assert.equal(offsetWord('台北'), null);
  assert.equal(ids('xyz').length, 0);
});

test('錯誤訊息講人話；對方還沒加入時 ♥ 不能按', () => {
  assert.equal(friendlyError('欄位格式不對：name'), '名字不能空白，最多 20 個字');
  assert.equal(friendlyError('入睡和起床時間不能一樣'), '入睡和起床時間不能一樣');
  assert.equal(friendlyError('Failed to fetch'), '連不上網路，稍後再試');
  const s = couple();
  assert.equal(partnerJoined(s, 0), true);
  s.people[1].tz = null;
  assert.equal(partnerJoined(s, 0), false);
  const app = appSource();
  assert.match(app, /\$\('ping'\)\.hidden = !ok; \$\('contact'\)\.hidden = !ok;/, '未加入：♥、聯絡都隱藏（D4）');
  assert.match(app, /\$\('inviteDock'\)\.hidden = ok \|\| me !== 0/, '未加入：只留「分享邀請連結」（只有建立的人）');
  assert.match(app, /if \(onboarding\(\) \|\| needsOnboarding\(mine\)\) return;/, '還在新手引導：不回報「已看到」');
  assert.match(app, /if \(onboarding\(\)\) return;\s+\/\/ 新手引導還開著：不要蓋在上面/, '特效不蓋在新手引導上');
});

test('提示（toast）一行、不擋點擊；精簡版沒有輸入框', () => {
  const css = read('public/style.css');
  assert.match(css, /\.toast \{[^}]*height: 36px[^}]*white-space: nowrap/, '提示一行、高 36');
  assert.match(css, /\.toast \{[^}]*pointer-events: none/, '提示不會擋到點擊');
  assert.doesNotMatch(read('public/index.html'), /id="msg"/, '首頁沒有留言輸入框');
});

test('設定頁：首層短清單＋子頁；每個欄位都還在；全螢幕頁是 aria-modal 對話框', () => {
  const html = read('public/index.html');
  const sheet = html.slice(html.indexOf('<div id="sheet"'), html.indexOf('<!-- 時區選擇'));
  const pages = [...sheet.matchAll(/class="spage" data-page="(\w+)"/g)].map(m => m[1]);
  assert.deepEqual(pages, ['main', 'adv', 'contact', 'me', 'cal', 'focus', 'notify', 'colors', 'widget', 'link']);
  const main = sheet.slice(sheet.indexOf('data-page="main"'), sheet.indexOf('data-page="adv"'));
  for (const go of ['me', 'contact', 'widget', 'link', 'adv']) assert.match(main, new RegExp(`data-go="${go}"`), go);
  // 精簡版：行事曆、專注模式、通知、外觀收進「進階」，那幾頁左上回「‹ 進階」
  const adv = sheet.slice(sheet.indexOf('data-page="adv"'), sheet.indexOf('data-page="contact"'));
  for (const go of ['cal', 'focus', 'notify', 'colors']) { assert.doesNotMatch(main, new RegExp(`data-go="${go}"`), go); assert.match(adv, new RegExp(`data-go="${go}"`), go); }
  for (const pg of ['cal', 'focus', 'notify', 'colors']) assert.match(sheet, new RegExp(`data-page="${pg}"[^>]*data-parent="adv"`), pg);
  assert.doesNotMatch(main, /class="group-footer"/, '首層不放註腳（都搬進子頁）');
  assert.ok((main.match(/class="cell/g) || []).length <= 12, '首層大約一個螢幕');
  const me = sheet.slice(sheet.indexOf('data-page="me"'), sheet.indexOf('data-page="cal"'));
  for (const id of ['f-name', 'tzbtn', 'f-sleepStart', 'f-sleepEnd', 'f-weekendOn', 'f-workOn', 'workDays', 'tonightBtn', 'f-tnStart']) assert.match(me, new RegExp(`id="${id}"`), id);
  for (const id of ['f-calShare', 'copyFocusOn', 'f-nOverlap', 'f-nPing', 'nLead', 'f-awake', 'copyLoader', 'copyMine']) assert.match(sheet, new RegExp(`id="${id}"`), id);
  for (const id of ['sheet', 'tzsheet', 'helpsheet', 'onboard'])
    assert.match(html, new RegExp(`<div id="${id}"[^>]*role="dialog" aria-modal="true"`), `${id} 是對話框`);
  const app = appSource();
  assert.match(app, /el\.inert = !!top && el !== top/, '背景設 inert（Tab 跑不出去）');
  assert.match(app, /e\.key !== 'Escape'/, 'Esc 關最上面那張');
  assert.match(app, /vt\.ready, vt\.finished, vt\.updateCallbackDone/, '換風格連點時 view transition 的 promise 有接住');
  const css = read('public/style.css');
  const rm = css.slice(css.lastIndexOf('@media (prefers-reduced-motion: reduce)'));
  for (const sel of ['.statuspick', '.ping-btn.pop svg', '.spage.in', '.ob-step.in']) assert.ok(rm.includes(sel), `減少動態效果：${sel}`);
});
