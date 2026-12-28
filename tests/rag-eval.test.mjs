// RAG 評分（題庫 rag/questions.mjs → rag/report.json）：node --test tests/rag-eval.test.mjs
// 說明書或檢索改了，分數掉到門檻以下就擋下來；report.json 要跟著重產（npm run rag）。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runEval, brokenExpects } from '../rag/eval.mjs';
import { QUESTIONS, PERSONAS } from '../rag/questions.mjs';

const r = runEval();
test('題庫的每個答案位置都對得到說明書段落（改了小標要一起改題庫）', () => {
  assert.deepEqual(brokenExpects(), []);
  assert.equal(new Set(QUESTIONS.map(q => q.q)).size, QUESTIONS.length, '沒有重複的題目');
  for (const p of Object.keys(PERSONAS)) assert.ok(QUESTIONS.filter(q => q.persona === p).length >= 8, `${PERSONAS[p]} 至少 8 題`);
});
test('rag/report.json 是用目前的題庫與說明書產生的（改了要跑 npm run rag）', () => {
  assert.ok(readFileSync(new URL('../rag/report.json', import.meta.url), 'utf8') === JSON.stringify(r, null, 1) + '\n', '過期了：請跑 npm run rag');
});
test('檢索分數不能退步：Hit@5 ≥ 95%、MRR ≥ 0.75、範圍外拒答 ≥ 80%、誤拒 ≤ 5%、涵蓋率 ≥ 90%', () => {
  const o = r.overall;
  assert.ok(o.hit5 >= 0.95, `Hit@5 ${o.hit5}`);
  assert.ok(o.mrr >= 0.75, `MRR ${o.mrr}`);
  assert.ok(o.oosRejected >= 0.8, `範圍外拒答 ${o.oosRejected}`);
  assert.ok(o.falseRejected <= 0.05, `誤拒 ${o.falseRejected}`);
  assert.ok(r.coverage.rate >= 0.9, `涵蓋率 ${r.coverage.rate}`);
});
test('Android 使用者每一題都要找到〈Android 手機〉（不支援也要講清楚）', () => {
  for (const row of r.rows.filter(x => x.persona === 'android'))
    assert.ok(row.retrieved.some(c => c.id.startsWith('android-')), row.q);
});
test('prototype 有「RAG 研發」分頁：評分結果、題庫、試試看都在', () => {
  const html = readFileSync(new URL('../prototype.html', import.meta.url), 'utf8');
  assert.match(html, /<button data-tab="rag"[^>]*>RAG 研發<\/button>/);
  assert.match(html, /<section id="tab-rag" class="ragdev" hidden/);
  assert.match(html, /const RAG_REPORT = \{"lang":"zh-TW","ragVersion":/);
  for (const id of ['ragq', 'ragrows', 'ragpersona']) assert.match(html, new RegExp(`id="${id}"`), id);
  assert.match(html, /\[hidden\] \{ display: none !important; \}/, '分頁切換藏得住 main');
});
test('說明書的動畫示範（GIF）都在，而且不大（每個 < 200 KB）', async () => {
  const { statSync } = await import('node:fs');
  for (const g of ['add-home', 'line-safari', 'widget-paste']) {
    const size = statSync(new URL(`../public/guides/${g}.gif`, import.meta.url)).size;
    assert.ok(size > 10e3 && size < 200e3, `${g}.gif ${size} bytes`);
  }
});

// v1.2.0-dev.2：沒人先看說明書，一進來就問「這是幹嘛的／誰會用」，不能答「說明書沒寫到」
test('介紹題：這是幹嘛的、誰會用、要錢嗎，離線也答得出來；建立頁先講給誰用＋例子', async () => {
  const { offlineAnswer } = await import('../src/rag.js');
  for (const q of ['這是幹嘛的', '誰會用', '什麼人適合用', '介紹一下', '要不要註冊帳號', '他也要裝嗎'])
    assert.deepEqual(offlineAnswer({ question: q }).sources, ['about'], q);
  const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  const setup = html.slice(html.indexOf('<section id="setup"'), html.indexOf('</section>', html.indexOf('<section id="setup"')));
  assert.match(setup, /遠距離/); assert.match(setup, /例子/); assert.match(setup, /免費/); assert.match(setup, /data-guide="about"/);
});

// 多語言：每種語言自己的題庫（rag/questions.<語言>.mjs）只用同一種語言的說明書段落評分
for (const lang of ['en', 'ja', 'ko']) {
  test(`${lang} 題庫：至少 40 題（含範圍外 8、Android 5）、對得到段落、分數不低於門檻`, async t => {
    const { BANKS, brokenExpects, runEval } = await import('../rag/eval.mjs');
    if (!BANKS[lang].length) return t.skip('還沒有題庫');
    const bank = BANKS[lang];
    assert.ok(bank.length >= 40, '題數'); assert.ok(bank.filter(q => q.oos).length >= 8, '範圍外'); assert.ok(bank.filter(q => q.persona === 'android').length >= 5, 'Android');
    assert.deepEqual(brokenExpects(lang), []);
    const r = runEval({ lang }), o = r.overall;
    assert.ok(r.chunks > 50 && r.rows.every(x => x.retrieved.every(c => c.id.startsWith(lang + ':'))), '只找這個語言的段落');
    assert.ok(o.hit5 >= 0.9, `Hit@5 ${o.hit5}`); assert.ok(o.mrr >= 0.7, `MRR ${o.mrr}`);
    assert.ok(o.oosRejected >= 0.8, `範圍外拒答 ${o.oosRejected}`); assert.ok(o.falseRejected <= 0.1, `誤拒 ${o.falseRejected}`);
    assert.ok(r.coverage.rate >= 0.8, `涵蓋率 ${r.coverage.rate}`);
  });
}
