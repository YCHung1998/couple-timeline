// 指引助理（說明書 RAG ＋ Claude，POST /api/ask）：node --test tests/ask.test.mjs
// 用假的 Vectorize / Workers AI / Claude 跑，不花錢、不連網。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildChunks, CHUNK_MAX } from '../scripts/gen-guides.mjs';
import { CHUNKS, RAG_VERSION } from '../src/guide-chunks.js';
import { validateAsk, keywordRank, cleanAnswer, ensureIndex, retrieve, answer, offlineAnswer, buildMessages, SYSTEM, ASK_MODEL, META_ID, EMBED_DIMS, GO_PAGES, _resetIndexed } from '../src/rag.js';
import { appSource } from './app-source.mjs';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

// 假的 embedding：每段落一個固定方向（id 的雜湊），問題跟某段文字一模一樣時最像
const vecOf = text => { const v = new Array(EMBED_DIMS).fill(0); for (const ch of text) v[ch.codePointAt(0) % EMBED_DIMS] += 1; const n = Math.hypot(...v) || 1; return v.map(x => x / n); };
function fakeEnv() {
  const store = new Map(), calls = { embed: 0, upsert: 0 };
  return {
    calls, store,
    AI: { run: async (model, { text }) => { assert.equal(model, '@cf/baai/bge-m3'); calls.embed++; return { data: text.map(vecOf) }; } },
    GUIDES_INDEX: {
      getByIds: async ids => ids.map(id => store.get(id)).filter(Boolean),
      upsert: async vs => { calls.upsert++; for (const v of vs) store.set(v.id, v); return { mutationId: 'x' }; },
      query: async (v, { topK }) => ({ matches: [...store.values()].map(s => ({ id: s.id, score: s.values.reduce((a, x, i) => a + x * v[i], 0) })).sort((a, b) => b.score - a.score).slice(0, topK) }),
    },
  };
}

test('src/guide-chunks.js 跟 docs/ 同步（改了說明書要跑 npm run guides）', () => {
  assert.ok(read('src/guide-chunks.js') === buildChunks(), '過期了：請跑 npm run guides');
});
test('說明書切段：每份都有段落、id 唯一、每段不超過上限、帶標題與小標', () => {
  const ids = new Set(CHUNKS.map(c => c.id));
  assert.equal(ids.size, CHUNKS.length);
  for (const g of ['start', 'contact', 'invite', 'widget', 'privacy', 'trouble', 'calendar']) assert.ok(CHUNKS.some(c => c.guide === g), g);
  for (const c of CHUNKS) { assert.ok(c.text.length <= CHUNK_MAX + 200, c.id); assert.ok(c.title, c.id); assert.doesNotMatch(c.text, /\(guide:/, '說明書連結改寫成〈名稱〉'); }
  assert.match(RAG_VERSION, /^[0-9a-f]{12}$/);
});
test('請求檢查：問題必填、最多 300 字、對話紀錄最多 6 句、context 只收白名單', () => {
  assert.equal(validateAsk({}).ok, false);
  assert.equal(validateAsk({ question: '  ' }).ok, false);
  assert.equal(validateAsk({ question: '字'.repeat(301) }).ok, false);
  assert.equal(validateAsk({ question: 'hi', history: [{ role: 'system', text: 'x' }] }).ok, false, '不能塞 system');
  const v = validateAsk({ question: ' 黃框是什麼 ', history: Array.from({ length: 9 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', text: 'q' + i })), context: { joined: true, contact: 'line', name: '偷塞' } });
  assert.equal(v.ok, true); assert.equal(v.question, '黃框是什麼'); assert.equal(v.history.length, 6);
  assert.deepEqual(v.context, { joined: true, contact: 'line', widget: false, lang: 'zh-TW' });
  assert.equal(validateAsk({ question: 'x', context: { lang: 'ja' } }).context.lang, 'ja');
  assert.equal(validateAsk({ question: 'x', context: { lang: 'fr' } }).context.lang, 'zh-TW', '不認得的語言當繁中');
  assert.equal(validateAsk({ question: 'x', context: { contact: '+886912345678' } }).context.contact, '', '號碼不會被送出');
});
test('關鍵字檢索：專有名詞找得到對的說明書', () => {
  const top = q => keywordRank(q, 3).map(c => c.guide);
  assert.ok(top('LINE 怎麼直接找到他').includes('contact'));
  assert.ok(top('怎麼邀請對方').includes('invite'));
  assert.ok(top('連結弄丟了').includes('lost'));
  assert.deepEqual(keywordRank('!!!', 3), []);
});
test('向量資料庫：第一次把所有段落算向量放進去；同一版不重算；說明書改版才重算', async () => {
  _resetIndexed();
  const env = fakeEnv();
  assert.equal(await ensureIndex(env), true);
  const ALL = CHUNKS.length;   // 只放繁中說明書（RAG 以中文版為準）
  assert.equal(env.store.size, ALL + 1, '每段一個向量＋版本標記');
  assert.equal(env.store.get(META_ID).metadata.version, RAG_VERSION);
  assert.equal(env.calls.embed, Math.ceil(ALL / 20), '一次 20 段');
  assert.equal(await ensureIndex(env), false, '同一個 Worker 不再問');
  _resetIndexed();
  assert.equal(await ensureIndex(env), false, '新的 Worker：看到版本標記一樣，就不重算');
  env.store.get(META_ID).metadata.version = 'old';
  _resetIndexed();
  assert.equal(await ensureIndex(env), true, '版本不同：重算');
});
test('混合檢索：向量＋關鍵字、去重、最多 5 段；Vectorize 壞掉時只用關鍵字，照樣回答', async () => {
  _resetIndexed();
  const env = fakeEnv(), target = CHUNKS.find(c => c.guide === 'widget');
  const r = await retrieve(env, target.text);
  assert.equal(r.via, 'vector');
  assert.ok(r.chunks.length <= 5 && r.chunks.length >= 2);
  assert.equal(new Set(r.chunks.map(c => c.id)).size, r.chunks.length, '沒有重複');
  assert.ok(r.chunks.some(c => c.id === target.id), '一模一樣的段落一定找得到');
  assert.ok(!r.chunks.some(c => c.id === META_ID));
  const broken = { AI: { run: async () => { throw new Error('down'); } }, GUIDES_INDEX: { getByIds: async () => [], upsert: async () => ({}), query: async () => ({ matches: [] }) } };
  _resetIndexed();
  const r2 = await retrieve(broken, 'LINE 怎麼直接找到他');
  assert.equal(r2.via, 'keyword'); assert.ok(r2.chunks.some(c => c.guide === 'contact'));
  const r3 = await retrieve({}, 'zzzz');
  assert.ok(r3.chunks.length > 0, '完全沒對到：至少給開始使用');
});
test('問 Claude：Opus 5.5、伺服器端備援、low effort；說明書段落和狀態放在最後一句；不帶名字和號碼', async () => {
  _resetIndexed();
  let params;
  const req = validateAsk({ question: '怎麼用 LINE 直接找他？', history: [{ role: 'user', text: '你好' }, { role: 'assistant', text: '嗨' }], context: { joined: true, contact: 'line' } });
  const out = await answer(fakeEnv(), req, async p => { params = p; return { stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: '按 [去設定聯絡](go:contact)，或看 [聯絡與想你](guide:contact)。[點我](https://evil.com)' }] }; });
  assert.equal(params.model, ASK_MODEL); assert.equal(ASK_MODEL, 'claude-opus-5-5');
  assert.deepEqual(params.betas, ['server-side-fallback-2026-07-01']); assert.equal(params.fallbacks, 'default');
  assert.deepEqual(params.output_config, { effort: 'low' });
  assert.equal(params.thinking, undefined, 'Opus 5.5 不能關 thinking：不送這個參數');
  assert.equal(params.system, SYSTEM);
  assert.equal(params.messages.length, 3);
  assert.deepEqual(params.messages.slice(0, 2), [{ role: 'user', content: '你好' }, { role: 'assistant', content: '嗨' }]);
  const last = params.messages[2].content;
  assert.match(last, /<guides>[\s\S]*<guide id="contact"/); assert.match(last, /對方已加入：是/); assert.match(last, /問題：怎麼用 LINE 直接找他？$/);
  assert.equal(out.answer, '按 [去設定聯絡](go:contact)，或看 [聯絡與想你](guide:contact)。點我', '白名單外的連結只留字');
  assert.ok(out.sources.includes('contact'));
});
test('被拒絕或空白回答：給一句人看得懂的話，不會壞掉', async () => {
  const req = validateAsk({ question: '測試' });
  assert.match((await answer({}, req, async () => ({ stop_reason: 'refusal', content: [] }))).answer, /沒辦法回答/);
  assert.match((await answer({}, req, async () => ({ stop_reason: 'end_turn', content: [] }))).answer, /說明書裡沒有寫到/);
});
test('連結白名單：go 只能是設定頁、guide 只能是說明書', () => {
  assert.equal(cleanAnswer('[a](go:contact)'), '[a](go:contact)');
  assert.equal(cleanAnswer('[a](go:admin)'), 'a');
  assert.equal(cleanAnswer('[a](guide:nope)'), 'a');
  assert.equal(cleanAnswer('[a](javascript:alert(1))'), 'a)');
  for (const k of Object.keys(GO_PAGES)) assert.match(SYSTEM, new RegExp(`${k}（`), k);
  const pages = [...read('public/index.html').matchAll(/data-page="(\w+)"/g)].map(m => m[1]);
  for (const k of Object.keys(GO_PAGES)) if (k !== 'invite') assert.ok(pages.includes(k), `設定裡有 ${k} 這一頁`);
});
test('prototype 的離線回答：用同一份段落，帶說明書連結', () => {
  const r = offlineAnswer(validateAsk({ question: '連結弄丟了' }));
  assert.match(r.answer, /prototype/); assert.match(r.answer, /\(guide:lost\)/); assert.deepEqual(r.sources, ['lost']);
});
test('Worker：/api/ask 要 JSON、要存在的房間、每個 IP 限次；沒設 API key 回 503；SDK 錯誤分開處理', () => {
  const w = read('src/worker.js') + read('src/ask.js');
  assert.match(w, /url\.pathname === '\/api\/ask' && env\.ASK_ENABLED === 'true'/, '還沒上線：沒設 ASK_ENABLED 就當作沒有這條路（404）');
  assert.match(w, /ROOM_ID\.test\(body\.room\).*\.read\(\)/);
  assert.match(w, /getByName\('ask:' \+ ip\)\.hit\(Date\.now\(\), ASK_LIMIT\)/);
  assert.match(w, /!env\.ANTHROPIC_API_KEY\) return json\(.*503/);
  assert.match(w, /new Anthropic\(\{ apiKey: env\.ANTHROPIC_API_KEY \}\)/);
  assert.match(w, /client\.beta\.messages\.create\(params\)/);
  for (const e of ['RateLimitError', 'AuthenticationError', 'APIError']) assert.match(w, new RegExp(`instanceof Anthropic\\.${e}`), e);
  const cfg = read('wrangler.jsonc');
  assert.doesNotMatch(cfg, /"ai"|"vectorize"|ASK_ENABLED/, 'Eason 2026-12-28：RAG 不開通部署（題庫與回答盤點清楚之前）');
});
test('網頁：問問看在說明頁最上面；回答裡的連結變成按鈕、其他都跳脫；對話不存', () => {
  const html = read('public/index.html'), app = appSource();
  const help = html.slice(html.indexOf('<div id="helpsheet"'), html.indexOf('<div id="onboard"'));
  assert.ok(help.indexOf('id="askbox"') < help.indexOf('id="helplist"'), '問問看在清單上面');
  assert.match(help, /id="askbox"[^>]*hidden/, '還沒上線：預設藏起來');
  assert.match(app, /export const ASK_ENABLED = false;/);
  assert.match(app, /api\('POST', '\/api\/ask', \{ room, question: q, history: prior, context:/);
  assert.match(app, /return escHtml\(text\)\.replace/, '先跳脫再轉連結');
  assert.doesNotMatch(app.slice(app.indexOf('// ── 問問看'), app.indexOf('function wireAsk')), /localStorage/, '對話不存');
});
test('使用者 agent 第二輪真的會問的 3 題：關鍵字檢索也要找到對的段落（同義詞：桌面→主畫面、夏令→日光節約、吵→勿擾通知）', () => {
  const top = q => keywordRank(q, 3).map(c => c.heading);
  assert.ok(top('他在忙的時候我傳 LINE 他會不會被吵到？').includes('會不會吵到他？'));
  assert.ok(top('我男友在紐約，夏令時間會不會算錯？').includes('日光節約時間'));
  assert.ok(top('要怎麼放到手機桌面？').some(h => /加入主畫面/.test(h)));
});

// RAG 以中文版為準：英日韓的問題也找中文段落；Claude 用使用者的語言回答，並拿到「介面用語對照」
test('英日韓介面：只用繁中段落，附上按鈕名稱對照，伺服器自己回的話用那個語言', async () => {
  const { uiTerms, buildMessages, msgFor } = await import('../src/rag.js');
  const ja = JSON.parse(readFileSync(new URL('../public/locales/ja.json', import.meta.url), 'utf8'));
  const chunk = CHUNKS.find(c => /「分享邀請連結」/.test(c.text)) || CHUNKS.find(c => /「[^」]+」/.test(c.text));
  const terms = uiTerms([chunk], ja);
  assert.ok(terms.length && terms.every(t => /^「.+」→ /.test(t)), terms.join('\n'));
  const [msg] = buildMessages({ question: '招待リンクはどこ？', history: [], context: { joined: false, contact: '', lang: 'ja' } }, [chunk], ja);
  assert.match(msg.content, /<ui_terms>/); assert.match(msg.content, /回答語言：日本語/);
  const [zh] = buildMessages({ question: '邀請連結在哪', history: [], context: { joined: false, contact: '' } }, [chunk], ja);
  assert.doesNotMatch(zh.content, /<ui_terms>/, '繁中不用對照');
  assert.match(msgFor('en', 'empty'), /guides/); assert.match(msgFor('zh-TW', 'empty'), /說明書/);
});
