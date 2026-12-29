// 設定頁格子：英日韓的字比較長時不能疊在一起（Eason 2026-12-29 回報：英文設定最下面的「Advanced」跟說明擠在一起）
// 畫面驗證用 scripts/settings-overflow.mjs（真的瀏覽器）；這裡擋住造成重疊的 CSS 規則被改回去
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const css = read('public/style.css'), html = read('public/index.html');
test('格子右邊的值可以縮（最多兩行），標題不縮；.cell > span 的 flex: none 被蓋過', () => {
  assert.match(css, /\.cell \.grow \{ flex: 1 0 auto;/);
  assert.match(css, /\.cell > \.value \{ flex: 0 1 auto;[^}]*-webkit-line-clamp: 2;/);
  assert.match(css, /\.cell > \.me-t \{ flex: 1 1 auto; \}/, '名片列副標可以換行');
});
test('「進階」是標題＋下面一行小字，說明不跟標題搶同一行', () => {
  assert.match(html, /data-go="adv">[^\n]*<span class="grow cell-t"><span>進階<\/span><small>行事曆、勿擾、通知、外觀<\/small><\/span>/);
  assert.match(css, /\.cell > \.cell-t \{ flex: 1 1 auto; display: flex; flex-direction: column;/);
});
