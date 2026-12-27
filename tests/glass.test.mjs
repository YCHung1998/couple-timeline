// 毛玻璃（v1.1.0-dev.12）：照 Apple HIG〈Materials〉。node --test tests/glass.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../public/style.css', import.meta.url), 'utf8');
const glass = css.slice(css.indexOf('/* ───── 毛玻璃'));
// 找「以 start 開頭的那一條規則」的內容（start 是那行的開頭）
const rule = start => { const i = glass.indexOf('\n' + start); if (i < 0) return ''; const a = glass.indexOf('{', i); return glass.slice(a + 1, glass.indexOf('}', a)); };

test('控制層（♥、聯絡、提示、導覽列按鈕）用 Liquid Glass：模糊＋飽和度＋上緣高光', () => {
  const g = rule('.legend, .dock .ping-btn, .dock-hint, .toast');
  assert.match(g, /backdrop-filter: var\(--glass-blur\)/);
  assert.match(g, /inset 0 1px 0 var\(--glass-hi\)/);
  assert.match(glass, /--glass-blur: blur\(\d+px\) saturate\(1[5-9]\d%\)/);
  assert.match(rule('.contact-btn {'), /backdrop-filter/);
});

test('內容層（共同時光卡、設定清單）用標準材質，不用 Liquid Glass', () => {
  const m = rule('.today, .group, .ob-key');
  assert.match(m, /var\(--mat\)/);
  assert.doesNotMatch(m, /--glass/);
});

test('時間軸卡片維持實色（圖裡用底色咬出彎月），只加邊框陰影', () => {
  assert.doesNotMatch(rule('.widget {'), /backdrop-filter|background/);
});

test('降低透明度：全部改回實色、關掉模糊；增加對比：邊框加深', () => {
  const r = glass.slice(glass.indexOf('@media (prefers-reduced-transparency: reduce)'));
  assert.ok(r.length > 0);
  assert.match(r, /backdrop-filter: none !important/);
  assert.match(r, /\.group[^{]*\{ background: var\(--bg2\)/);
  assert.match(glass, /@media \(prefers-contrast: more\)/);
});

test('背景柔光用兩人的代表色', () => {
  const home = readFileSync(new URL('../public/ui/home.js', import.meta.url), 'utf8');
  assert.match(home, /setProperty\('--a0'/);
  assert.match(home, /setProperty\('--a1'/);
  assert.match(glass, /body::before[^{]*\{[^}]*var\(--ambient\)/);
});

test('圖例的小色塊（.lg）不是玻璃按鈕', () => {
  assert.doesNotMatch(glass, /(^|[\s,])\.lg[\s,{]/);
});
