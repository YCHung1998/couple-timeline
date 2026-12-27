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

test('聯絡網址：LINE 開聊天列表、WhatsApp／FaceTime／電話要有效號碼', () => {
  assert.deepEqual(Object.keys(CONTACT_KINDS), ['line', 'whatsapp', 'facetime', 'tel']);
  assert.equal(contactUrl({ k: 'line' }), 'https://line.me/R/nv/chat');
  assert.equal(contactUrl({ k: 'whatsapp', v: '+886 912-345-678' }), 'https://wa.me/886912345678');
  assert.equal(contactUrl({ k: 'facetime', v: '+886912345678' }), 'facetime:+886912345678');
  assert.equal(contactUrl({ k: 'facetime', v: 'mei@icloud.com' }), 'facetime:mei@icloud.com');
  assert.equal(contactUrl({ k: 'tel', v: '(02) 2345-6789' }), 'tel:0223456789');
  for (const bad of [null, {}, { k: 'sms', v: '0912345678' }, { k: 'tel', v: '' }, { k: 'tel', v: 'abc' }, { k: 'whatsapp', v: 'javascript:alert(1)' }, { k: 'facetime', v: 'a b@c' }])
    assert.equal(contactUrl(bad), '', JSON.stringify(bad));
});

test('按「聯絡」前的提醒：在睡、勿擾、忙、上班中會提醒；醒著、可以打給我不提醒', () => {
  const s = defaultState('Asia/Taipei'), p = s.people[0];
  Object.assign(p, { name: '小美', tz: 'Asia/Taipei', sleepStart: '23:00', sleepEnd: '07:00' });
  const at = (h, m = 0) => Date.UTC(2026, 11, 22, h - 8, m);           // 台北時間（週二）
  assert.equal(contactNudge(p, at(3, 12)), '小美那邊 03:12，通常在睡');
  assert.equal(contactNudge(p, at(20)), null, '醒著：不提醒');
  p.focus = { on: true, at: at(19, 50) };
  assert.equal(contactNudge(p, at(20)), '小美開了勿擾');
  p.focus = null;
  p.work = { start: '09:00', end: '18:00', days: [1, 2, 3, 4, 5] };
  assert.equal(contactNudge(p, at(10)), '小美上班中（那邊 10:00）');
  p.calShare = true; p.busyAt = at(9, 50); p.busy = [[at(9, 30), at(11)]];
  assert.match(contactNudge(p, at(10)), /^小美忙到 11:00$/);
  p.work = null; p.busy = []; p.status = { k: 'call', at: at(19), until: at(21) };
  assert.equal(contactNudge(p, at(20)), null, '「可以打給我」：不提醒');
});

test('首頁只剩時間軸、共同時光、♥ 和「聯絡」：沒有留言、特效、一鍵狀態、加到行事曆', () => {
  for (const id of ['widget', 'today', 'ping', 'contact', 'contactHint']) assert.match(home, new RegExp(`id="${id}"`), id);
  for (const id of ['msg', 'send', 'fxbtn', 'fxpick', 'statusbtn', 'statuspick', 'chips']) assert.doesNotMatch(home, new RegExp(`id="${id}"`), id);
  assert.doesNotMatch(html, /id="reactmenu"/, '沒有長按回應');
  assert.doesNotMatch(app, /class="ics"|downloadIcs/, '沒有「加到行事曆」');
  assert.doesNotMatch(app, /patchMe\(\{ (msg|status|react):/, '網頁不再送留言、一鍵狀態、回應');
});

test('聯絡：只存在這支手機；對方不方便時第一下只提醒，4 秒內再按才打開', () => {
  const dock = app.slice(app.indexOf('const CONTACT_KEY'), app.indexOf('// 設定 → 聯絡'));
  assert.match(dock, /localStorage\.setItem\(CONTACT_KEY/);
  assert.doesNotMatch(dock.slice(dock.indexOf("$('contact').onclick")), /patchMe/, '聯絡方式不上傳');
  assert.match(dock, /if \(nudge && Date\.now\(\) - armed > 4000\) \{ armed = Date\.now\(\); hint\(/);
  assert.match(dock, /if \(!url\) \{ hooks\.openSettings\('contact'\); return; \}/, '還沒設定：直接打開設定頁');
});
