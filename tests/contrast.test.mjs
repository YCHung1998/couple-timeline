// 網頁的對比（設計委員會 D4，#27）：實心主按鈕白字 ≥ 4.5:1、卡片裡的次要字 ≥ 4.5:1
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { contrast, THEMES } from '../public/core.mjs';

const css = readFileSync(new URL('../public/style.css', import.meta.url), 'utf8');
const rule = sel => { const re = new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{([^}]*)\\}', 'g'); return [...css.matchAll(re)].map(m => m[1]); };

test('主按鈕：兩個 root 都有 --btn #0071E3，白字 ≥ 4.5:1', () => {
  assert.equal((css.match(/--btn: #0071E3;/g) || []).length, 2);
  assert.ok(contrast('#FFFFFF', '#0071E3') >= 4.5);
  assert.ok(contrast('#FFFFFF', '#0091FF') < 4.5, '舊的 --tint 確實不夠（才需要改）');
});

test('實心按鈕都用 var(--btn)，不再用 var(--tint) 當底色', () => {
  for (const sel of ['.btn-filled', '.send', '.chip[aria-pressed="true"]', '.days button[aria-pressed="true"]', '.ask-msg.user', '.fx-btn[aria-expanded="true"]']) {
    const rs = rule(sel);
    assert.ok(rs.length, `找得到 ${sel}`);
    assert.ok(rs.some(r => /background: var\(--btn\)/.test(r)), `${sel} 用 --btn`);
    assert.ok(!rs.some(r => /background: var\(--tint\)/.test(r)), `${sel} 不用 --tint`);
  }
  assert.ok(rule('.contact-btn').some(r => /background: var\(--btn\)/.test(r)), '「聯絡」膠囊不透明 --btn');
  assert.doesNotMatch(css, /var\(--tint\) 82%/, '不再用 82% 半透明的藍（疊在日光底上只剩 3.63:1）');
});

test('卡片裡的次要字：深色 --card2 #AEAEB2，每個深色風格的卡片底上 ≥ 4.5:1；不再寫死 #8E8E93 字色', () => {
  assert.match(css, /--card2: #AEAEB2;/);
  assert.doesNotMatch(css, /[^-]color: #8E8E93/);
  for (const [id, T] of Object.entries(THEMES)) {
    if (T.page !== 'dark') continue;
    assert.ok(contrast('#AEAEB2', T.surface) >= 4.5, `${id} surface`);
    assert.ok(contrast('#AEAEB2', T.surface2) >= 4.5, `${id} surface2`);
  }
  for (const sel of ['.today-note', '.wins .t2', '.cal-line', '.tzval', '.utc', '.tzrow .t2', '.me-t small', '.lg-foot', '.board-title'])
    assert.ok(rule(sel).some(r => /color: var\(--card2\)/.test(r)), `${sel} 用 --card2`);
});
