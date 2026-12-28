// 精簡版（v1.1.0-dev.11）：只做「瞄一眼」，聊天交給 LINE。node --test tests/lite.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { contactUrl, contactNudge, CONTACT_KINDS } from '../public/core.mjs';
import { defaultState } from '../src/state.js';
import { appSource } from './app-source.mjs';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const home = html.slice(html.indexOf('<section id="home"'), html.indexOf('</main>'));
const app = appSource();

test('聯絡網址：LINE 開「分享給…」並先打好訊息、有個人連結就開個人頁；WhatsApp／FaceTime／電話要有效號碼', () => {
  assert.deepEqual(Object.keys(CONTACT_KINDS), ['line', 'whatsapp', 'facetime', 'tel']);
  assert.equal(contactUrl({ k: 'line' }), 'https://line.me/R/share?text=' + encodeURIComponent('在嗎？'));
  assert.equal(contactUrl({ k: 'line' }, '在嗎？看到你那邊 21:24'), 'https://line.me/R/share?text=%E5%9C%A8%E5%97%8E%EF%BC%9F%E7%9C%8B%E5%88%B0%E4%BD%A0%E9%82%A3%E9%82%8A%2021%3A24');
  assert.equal(contactUrl({ k: 'line', v: 'https://line.me/ti/p/AbC-12_xy' }), 'https://line.me/ti/p/AbC-12_xy');
  for (const v of ['javascript:alert(1)', 'https://evil.com/ti/p/x', 'https://line.me/ti/p/x"onload'])   // 不是 LINE 個人連結：退回「分享給…」
    assert.match(contactUrl({ k: 'line', v }), /^https:\/\/line\.me\/R\/share\?text=/, v);
  assert.equal(contactUrl({ k: 'whatsapp', v: '+886 912-345-678' }), 'https://wa.me/886912345678');
  assert.equal(contactUrl({ k: 'facetime', v: '+886912345678' }), 'facetime:+886912345678');
  assert.equal(contactUrl({ k: 'facetime', v: 'mei@icloud.com' }), 'facetime:mei@icloud.com');
  assert.equal(contactUrl({ k: 'tel', v: '(02) 2345-6789' }), 'tel:0223456789');
  for (const bad of [null, {}, { k: 'sms', v: '0912345678' }, { k: 'tel', v: '' }, { k: 'tel', v: 'abc' }, { k: 'whatsapp', v: 'javascript:alert(1)' }, { k: 'facetime', v: 'a b@c' }])
    assert.equal(contactUrl(bad), '', JSON.stringify(bad));
});

test('按「聯絡」前的提醒：在睡、勿擾、忙、上班中會提醒；醒著、可以打給我不提醒', () => {
  const s = defaultState('Asia/Taipei'), p = s.people[0];
  Object.assign(p, { name: 'Blaire', tz: 'Asia/Taipei', sleepStart: '23:00', sleepEnd: '07:00' });
  const at = (h, m = 0) => Date.UTC(2026, 11, 22, h - 8, m);           // 台北時間（週二）
  assert.equal(contactNudge(p, at(3, 12)), 'Blaire 那邊 03:12，通常在睡');
  assert.equal(contactNudge(p, at(20)), null, '醒著：不提醒');
  p.focus = { on: true, at: at(19, 50) };
  assert.equal(contactNudge(p, at(20)), 'Blaire 開了勿擾');
  p.focus = null;
  p.work = { start: '09:00', end: '18:00', days: [1, 2, 3, 4, 5] };
  assert.equal(contactNudge(p, at(10)), 'Blaire 上班中（那邊 10:00）');
  p.calShare = true; p.busyAt = at(9, 50); p.busy = [[at(9, 30), at(11)]];
  assert.match(contactNudge(p, at(10)), /^Blaire 忙到 11:00$/);
  p.work = null; p.busy = []; p.status = { k: 'call', at: at(19), until: at(21) };
  assert.equal(contactNudge(p, at(20)), null, '「可以打給我」：不提醒');
});

test('首頁只剩時間軸、共同時光、♥ 和「聯絡」：沒有留言、特效、一鍵狀態、加到行事曆', () => {
  for (const id of ['widget', 'today', 'ping', 'contact', 'contactSub']) assert.match(home, new RegExp(`id="${id}"`), id);
  for (const id of ['msg', 'send', 'fxbtn', 'fxpick', 'statusbtn', 'statuspick', 'chips']) assert.doesNotMatch(home, new RegExp(`id="${id}"`), id);
  assert.doesNotMatch(html, /id="reactmenu"/, '沒有長按回應');
  assert.doesNotMatch(app, /class="ics"|downloadIcs/, '沒有「加到行事曆」');
  assert.doesNotMatch(app, /patchMe\(\{ (msg|status|react):/, '網頁不再送留言、一鍵狀態、回應');
});

test('聯絡：只存在這支手機；對方不方便時按鈕上多一行小字，照樣一按就打開（v1.2 不再要按兩次）', () => {
  const dock = app.slice(app.indexOf('const CONTACT_KEY'), app.indexOf('// 設定 → 聯絡'));
  assert.match(dock, /localStorage\.setItem\(CONTACT_KEY/);
  assert.doesNotMatch(dock.slice(dock.indexOf("$('contact').onclick")), /patchMe/, '聯絡方式不上傳');
  assert.doesNotMatch(dock, /armed/, '沒有「再按一次」');
  assert.match(dock, /\$\('contactSub'\)\.textContent = sub/, '提醒寫在按鈕上');
  assert.match(dock, /if \(!url\) \{ hooks\.openSettings\('contact'\); return; \}\n\s*openContact\(url\);/, '還沒設定：打開設定頁；設定了：直接打開');
});

// ── v1.2.0-dev.1：使用者 agent 回報的問題 ──
test('新手引導邊做邊學：4 步（名字 → 作息＋真的時間軸 → 聯絡＋試按 → ♥／邀請），沒有「鑰匙」這種嚇人的字', () => {
  const ob = html.slice(html.indexOf('<div id="onboard"'), html.indexOf('<!-- ♥ 的特效 -->'));
  assert.equal((ob.match(/class="ob-step"/g) || []).length, 4);
  assert.equal((ob.match(/<div class="ob-dots"[^>]*>((<i><\/i>)+)/) || [, ''])[1].split('<i>').length - 1, 4, '4 個頁點');
  for (const id of ['ob-preview', 'ob-contactKind', 'ob-try', 'ob-heart', 'ob-invite']) assert.match(ob, new RegExp(`id="${id}"`), id);
  assert.doesNotMatch(ob, /鑰匙/);
  const src = app.slice(app.indexOf('// 新手引導（v1.2'), app.indexOf('openModal($(\'onboard\')'));
  assert.match(src, /\$\('ob-name'\)\.value = ''; \$\('ob-name'\)\.placeholder = given/, '對方取的名字只放 placeholder（不會變成「BlaireBlaire」）');
  assert.match(src, /\$\('ob-name'\)\.value\.trim\(\) \|\| given/, '留空就用對方取的名字');
  assert.match(src, /renderWidget\(s, undefined, \[me, 1 - me\], now\)/, '預覽用真的時間軸');
  assert.match(src, /\$\('ob-sleepStart'\)\.onchange = \$\('ob-sleepEnd'\)\.onchange = preview/, '改作息當場重畫');
  assert.match(src, /inAppBrowser\(navigator\.userAgent\)/, '在 LINE 裡打開的：提醒用 Safari 開啟');
});
test('小工具右下「今天共…」放不下時改短說法，不會被截成「今天共 1 小時 30…」', async () => {
  const { renderWidget } = await import('../public/core.mjs');
  const s = defaultState('Asia/Taipei');
  Object.assign(s.people[0], { name: 'Eason', tz: 'Asia/Taipei', sleepStart: '00:30', sleepEnd: '08:00' });
  Object.assign(s.people[1], { name: 'Blaire', tz: 'America/New_York', sleepStart: '23:00', sleepEnd: '07:00' });
  for (const v of ['A', 'B', 'C']) for (let h = 0; h < 24; h++) {
    const svg = renderWidget(s, v, [0, 1], Date.UTC(2026, 11, 22, h, 7));
    assert.doesNotMatch(svg, />今天共[^<]*…</, `${v} ${h}:07`);
    assert.doesNotMatch(svg, />共 \d[^<]*</, '短說法也要留「今天」，不然會跟「下一段共 1 小時」看起來打架');
  }
});
test('Android：首頁上方說清楚「目前只支援 iPhone」，連到〈Android 手機〉', async () => {
  const { isAndroid } = await import('../public/core.mjs');
  assert.equal(isAndroid('Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36'), true);
  assert.equal(isAndroid('Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 Version/18.2 Mobile/15E148 Safari/604.1'), false);
  assert.match(home, /<div class="inapp android" id="android" role="note" hidden>[\s\S]*目前只支援 iPhone[\s\S]*data-guide="android"/);
  assert.match(app, /\$\('android'\)\.hidden = !isAndroid\(navigator\.userAgent\)/);
});
