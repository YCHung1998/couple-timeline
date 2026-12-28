// 多語言：要翻的字清單跟程式同步、每種語言的譯文齊全且變數一致、語言判斷。node --test tests/i18n.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { extract, placeholders, callStrings, htmlStrings } from '../scripts/i18n-extract.mjs';
import { tr, setLocale, pickLang, getLang, cityZh, durZh, personStatus, LANGS } from '../public/core.mjs';
import { DOCS, DOC_LANGS } from '../scripts/gen-guides.mjs';

const url = p => new URL('../' + p, import.meta.url);
const MSGS = JSON.parse(readFileSync(url('public/locales/messages.json'), 'utf8'));

test('public/locales/messages.json 跟程式同步（改了字要跑 npm run i18n）', async () => {
  assert.deepEqual(await extract(), MSGS);
  assert.ok(Object.keys(MSGS).length > 300);
});
test('抽字規則：tr 的條件式兩邊都算、樣板字串不算；HTML 的 data-i18n-html 整段一起', () => {
  assert.deepEqual(callStrings("tr(on ? '甲 {x}' : '乙', { x: f('丙') })"), ['甲 {x}', '乙']);
  assert.deepEqual(callStrings('tr(`不算${a}`)'), []);
  assert.deepEqual(htmlStrings('<p class="a" data-i18n-html>你好 <b>世界</b></p><span title="提示">字</span>'), ['你好 <b>世界</b>', '提示', '字']);
});
for (const lang of ['en', 'ja', 'ko']) {
  const f = url(`public/locales/${lang}.json`);
  test(`${lang} 譯文：每句都有、變數一樣、「｜」段數一樣、沒有過期的句子`, { skip: !existsSync(f) && '還沒有譯文' }, () => {
    const d = JSON.parse(readFileSync(f, 'utf8'));
    const miss = Object.keys(MSGS).filter(k => typeof d[k] !== 'string' || !d[k].trim());
    assert.deepEqual(miss, [], '缺譯文');
    assert.deepEqual(Object.keys(d).filter(k => !(k in MSGS)), [], '過期的句子（原文已經不用了）');
    for (const [k, v] of Object.entries(d)) {
      assert.deepEqual(placeholders(v), placeholders(k), `變數不一樣：${k} → ${v}`);
      assert.equal(v.split('｜').length, k.split('｜').length, `「｜」段數不一樣：${k}`);
      assert.doesNotMatch(v, /[一-鿿]/.test(k) && lang === 'en' ? /[一-鿿]/ : /$^/, `英文譯文裡還有中文：${k}`);
    }
  });
}
test('語言判斷：手機語言 → 我們有的四種；不認得的用英文、完全不知道用繁中', () => {
  assert.equal(pickLang(['zh-Hant-TW']), 'zh-TW'); assert.equal(pickLang(['zh-CN']), 'zh-TW');
  assert.equal(pickLang(['ja-JP', 'en']), 'ja'); assert.equal(pickLang(['ko-KR']), 'ko'); assert.equal(pickLang(['en-GB']), 'en');
  assert.equal(pickLang(['fr-FR', 'ko']), 'ko', '第二偏好是韓文就用韓文');
  assert.equal(pickLang(['fr-FR']), 'en'); assert.equal(pickLang([]), 'zh-TW');
  assert.deepEqual(Object.keys(LANGS), ['zh-TW', 'en', 'ja', 'ko']);
});
test('tr：查表、帶變數、沒翻到用原文；換回繁中不受影響', () => {
  setLocale('en', { '{h} 小時 {m} 分': '{h} h {m} min', '醒著': 'Awake', '倫敦': 'London' });
  try {
    assert.equal(getLang(), 'en');
    assert.equal(durZh(90 * 60e3), '1 h 30 min');
    assert.equal(tr('沒翻到的句子'), '沒翻到的句子');
    assert.equal(tr('{x} 和 {y}', { x: 1 }), '1 和 {y}', '沒給的變數留著');
    assert.equal(cityZh('Europe/London'), 'London');
    assert.equal(cityZh('Asia/Tokyo'), 'Tokyo', '城市名沒翻到：用英文名，不要中文');
    const p = { name: 'A', tz: 'UTC', sleepStart: '00:00', sleepEnd: '00:05' };
    assert.equal(personStatus(p, Date.UTC(2026, 0, 1, 12)).text, 'Awake');
  } finally { setLocale('zh-TW'); }
  assert.equal(durZh(90 * 60e3), '1 小時 30 分'); assert.equal(cityZh('Asia/Tokyo'), '東京');
});
test('說明書譯文：docs/<語言>/<id>.md 的 id 都在 DOCS 裡（翻譯分支不能自己發明新的一份）', () => {
  const ids = new Set(DOCS.map(d => d[0]));
  for (const lang of DOC_LANGS) {
    const dir = url(`docs/${lang}/`);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir)) assert.ok(ids.has(f.replace(/\.md$/, '')), `docs/${lang}/${f}`);
  }
});
