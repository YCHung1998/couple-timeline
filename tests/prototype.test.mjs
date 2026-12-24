// prototype.html 必須跟正式程式同步：node --test tests/prototype.test.mjs
// 沒跟上就跑 npm run proto 重新產生。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildPrototype } from '../scripts/build-prototype.mjs';

test('prototype.html 是用目前的程式產生的（改了程式要跑 npm run proto）', () => {
  const now = readFileSync(new URL('../prototype.html', import.meta.url), 'utf8');
  assert.ok(now === buildPrototype(), 'prototype.html 過期了：請跑 npm run proto');
});

test('prototype.html 的修正紀錄包含 CHANGELOG.md 的每個標題', () => {
  const html = buildPrototype();
  for (const h of readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8').match(/^## .+$/gm))
    assert.ok(html.includes(h.slice(3).replace(/&/g, '&amp;')), h);
});
