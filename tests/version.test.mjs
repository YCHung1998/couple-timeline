// 版本號：node --test tests/version.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VERSION } from '../public/version.mjs';
import { appSource } from './app-source.mjs';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('public/version.mjs 跟 package.json 的 version 一致', () => {
  assert.equal(VERSION, JSON.parse(read('package.json')).version);
  assert.match(VERSION, /^\d+\.\d+\.\d+(-dev\.\d+)?$/);   // 開發中的版本帶 -dev.N
});
test('網頁只在設定頁最下面顯示版本號（首頁不放，免得佔掉訊息的位置）', () => {
  const html = read('public/index.html');
  assert.equal(html.match(/class="ver"/g).length, 1);
  const home = html.slice(html.indexOf('<section id="home"'), html.indexOf('</section>', html.indexOf('<section id="home"')));
  assert.doesNotMatch(home, /class="ver"/, '首頁沒有版本號');
  const sheet = html.slice(html.indexOf('<div id="sheet"'), html.indexOf('<!-- 時區選擇'));
  assert.match(sheet, /class="ver"/, '設定頁有版本號');
  assert.match(appSource(), /\.ver'.*VERSION/s);
});
test('iPhone 小工具不顯示版本號', () => {
  for (const f of ['public/widget/main.js', 'public/widget/loader.js', 'public/core.mjs'])
    assert.doesNotMatch(read(f), /\bVERSION\b(?!:2\.0)|version\.mjs/, f);   // .ics 的「VERSION:2.0」不是版本號
});
