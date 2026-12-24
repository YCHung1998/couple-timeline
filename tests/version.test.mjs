// 版本號：node --test tests/version.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VERSION } from '../public/version.mjs';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('public/version.mjs 跟 package.json 的 version 一致', () => {
  assert.equal(VERSION, JSON.parse(read('package.json')).version);
  assert.match(VERSION, /^\d+\.\d+\.\d+$/);
});
test('網頁會顯示版本號（首頁與設定頁都有 .ver）', () => {
  assert.equal(read('public/index.html').match(/class="ver"/g).length, 2);
  assert.match(read('public/app.js'), /\.ver'.*VERSION/s);
});
test('iPhone 小工具不顯示版本號', () => {
  for (const f of ['public/widget/main.js', 'public/widget/loader.js', 'public/core.mjs'])
    assert.doesNotMatch(read(f), /VERSION|version\.mjs/, f);
});
