// 說明書 RAG ＋ 指引助理（POST /api/ask）。
// 資料庫：docs/*.md 切成的段落（src/guide-chunks.js，由 scripts/gen-guides.mjs 產生）→ Workers AI 的多語言 embedding（bge-m3）→ Cloudflare Vectorize。
// 問一題：問題轉成向量 → Vectorize 找最像的段落，再補上關鍵字最像的段落（混合檢索，「LINE」這種專有名詞比較不會漏）→ 交給 Claude 照段落回答。
// 這個檔案不 import 任何 Cloudflare / Anthropic 的東西：env 與「呼叫模型」都由呼叫的地方傳進來，node 測試與 prototype 都能直接用。
import { CHUNKS, CHUNKS_I18N, RAG_VERSION } from './guide-chunks.js';
import { EN } from './rag-lang/en.js';
import { JA } from './rag-lang/ja.js';
import { KO } from './rag-lang/ko.js';

export const EMBED_MODEL = '@cf/baai/bge-m3';     // 多語言（中文可用），1024 維
export const EMBED_DIMS = 1024;
export const ASK_MODEL = 'claude-opus-5-5';
export const META_ID = '__meta__';                // 一個特別的向量：metadata 記著目前資料庫是哪一版說明書
export const ASK_LIMIT = { max: 30, windowMs: 3600e3 };   // 每個 IP 一小時 30 題
export const Q_MAX = 300, TURN_MAX = 800, HISTORY_MAX = 6;

// ── 語言：每種語言一套說明書段落（繁中 CHUNKS；其他 CHUNKS_I18N[語言]，id 前面帶「en:」），檢索只找同一種語言的 ──
export const ASK_LANGS = ['zh-TW', 'en', 'ja', 'ko'];
const ALL_CHUNKS = [...CHUNKS, ...Object.values(CHUNKS_I18N).flat()];
/** 這個語言的段落；還沒翻譯（沒有段落）就用繁中 */
export const chunksFor = lang => (lang && lang !== 'zh-TW' && CHUNKS_I18N[lang] && CHUNKS_I18N[lang].length ? CHUNKS_I18N[lang] : CHUNKS);
const langOf = lang => (chunksFor(lang) === CHUNKS ? 'zh-TW' : lang);
const BY_ID = new Map(ALL_CHUNKS.map(c => [c.id, c]));
const GUIDE_IDS = new Set(CHUNKS.map(c => c.guide));
// 助理可以附「帶我去」按鈕的地方：設定裡的子頁（data-go 的名字），以及首頁的分享邀請連結
export const GO_PAGES = {
  contact: '設定 → 聯絡', me: '設定 → 我', widget: '設定 → 主畫面小工具', link: '設定 → 我的連結', adv: '設定 → 進階',
  cal: '設定 → 進階 → 行事曆', focus: '設定 → 進階 → 專注模式', notify: '設定 → 進階 → 通知', colors: '設定 → 進階 → 顏色', invite: '分享邀請連結',
};

// ── 檢查請求 ──
export function validateAsk(body) {
  const errors = [], b = body && typeof body === 'object' ? body : {};
  const question = typeof b.question === 'string' ? b.question.trim() : '';
  if (!question) errors.push('請輸入問題');
  else if ([...question].length > Q_MAX) errors.push(`問題最多 ${Q_MAX} 個字`);
  const history = Array.isArray(b.history) ? b.history.slice(-HISTORY_MAX) : [];
  for (const t of history)
    if (!t || (t.role !== 'user' && t.role !== 'assistant') || typeof t.text !== 'string' || [...t.text].length > TURN_MAX) { errors.push('對話紀錄格式不對'); break; }
  const c = b.context && typeof b.context === 'object' ? b.context : {};
  const context = {
    joined: c.joined === true,
    contact: typeof c.contact === 'string' && /^(line|whatsapp|facetime|tel)?$/.test(c.contact) ? c.contact : '',
    widget: c.widget === true,
    lang: ASK_LANGS.includes(c.lang) ? c.lang : 'zh-TW',
  };
  return errors.length ? { ok: false, errors } : { ok: true, question, history: history.map(t => ({ role: t.role, text: t.text })), context };
}

// ── 關鍵字檢索：中文用「相鄰兩個字」比對，英數用整個詞（不用 embedding 也能跑：prototype、Vectorize 出錯時的備案） ──
const grams = s => {
  const out = new Set(), t = s.toLowerCase();
  for (const w of t.match(/[a-z0-9]+/g) || []) if (w.length > 1) out.add(w);
  for (const w of t.match(/♥/g) || []) out.add(w);                     // ♥ 也是一個詞（「愛心」會被換成 ♥）
  const han = t.replace(/[^\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]+/gu, ' ');   // 韓文也用相鄰兩個字
  for (const seg of han.split(' ')) for (let i = 0; i + 1 < seg.length; i++) out.add(seg.slice(i, i + 2));
  return out;
};
// 每種語言各自一份索引（第一次用到才建）：越少段落有的詞越重要（IDF）；長段落稍微打折，免得什麼都對到一點的長段落排前面
const INDEX = new Map();
function kwIndex(lang) {
  const L = langOf(lang);
  if (INDEX.has(L)) return INDEX.get(L);
  const chunks = chunksFor(L);
  const GRAMS = new Map(chunks.map(c => [c.id, grams(`${c.title} ${c.heading} ${c.text}`)]));
  const TITLE = new Map(chunks.map(c => [c.id, grams(`${c.title} ${c.heading}`)]));   // 標題、小標裡的詞算兩倍
  const DF = new Map();
  for (const g of GRAMS.values()) for (const x of g) DF.set(x, (DF.get(x) || 0) + 1);
  const idx = { L, chunks, GRAMS, TITLE, DF, idf: x => Math.log((chunks.length + 1) / ((DF.get(x) || 0) + 0.5)), ...LANG_CFG[L] };
  INDEX.set(L, idx);
  return idx;
}
// 使用者常用的說法 → 說明書裡的寫法（關鍵字檢索才對得到；向量檢索本來就懂）
const SYNONYMS = [[/這是(幹嘛|什麼)|幹嘛用|有什麼用|有啥用|用途|為什麼要用|為何要用|介紹一下|好處|差在哪|有什麼不同/, '這是什麼 解決什麼問題'], [/誰會用|誰在用|誰用|什麼人|適合誰|適合什麼/, '給誰用'], [/桌面|首頁圖示|捷徑圖示/, '加入主畫面'], [/夏令|夏天時間|冬令/, '日光節約時間'], [/吵|打擾|響/, '勿擾 通知'], [/男友|女友|另一半|老公|老婆|男朋友|女朋友/, '對方'], [/桌布|外觀|主題/, '風格 顏色'],
  [/安卓|三星|小米|samsung|pixel|oppo|vivo|華為/i, 'Android'], [/愛心|心心|想你/, '♥ 想你'], [/黃框|黃色的框|框框/, '黃色框 共同時光'],
  [/要錢|免費|收費|付費/, '免費 App'], [/小工具.*裝|裝.*小工具/, '小工具安裝 步驟 需要準備'], [/safari ?開/i, '在 LINE 裡點開 用 Safari 開啟'], [/大小|尺寸/, '小型 中型 大型'], [/壞了|跑不動|紅字|錯誤/, '紅字 錯誤 SyntaxError']];
// 問句的功能詞（停用詞）：每個問題都有，不代表在問哪件事；不拿掉的話「LINE 要怎麼封鎖人」會因為「怎麼」對到〈通知〉的小標「怎麼開」
const STOP = new Set(['怎麼', '要怎', '什麼', '如何', '為什', '可以', '是不', '不是', '一下']);
// 各語言的同義詞、停用詞、範圍外門檻、伺服器自己回的話（其他語言在 src/rag-lang/<語言>.js，翻譯分支各自填）
const ZH_MSG = { refusal: '這題我沒辦法回答。可以看看〈疑難排解〉，或直接問對方。', empty: '說明書裡沒有寫到。可以看看〈疑難排解〉，或直接問對方。',
  offline: '（prototype 不會真的問 Claude）說明書裡沒有寫到這個。這裡只能回答「我們的時間」怎麼用；可以看看〈疑難排解〉，或直接問對方。',
  offlineHead: '（prototype 不會真的問 Claude；這是說明書裡最相關的一段）', see: t => `看〈${t}〉` };
const LANG_CFG = {
  'zh-TW': { SYNONYMS, STOP, KW_MIN: 2, MSG: ZH_MSG },
  ...Object.fromEntries([['en', EN], ['ja', JA], ['ko', KO]].map(([l, c]) => [l, { SYNONYMS: c.SYNONYMS || [], STOP: new Set(c.STOP || []), KW_MIN: c.KW_MIN || 2, MSG: { ...ZH_MSG, ...(c.MSG || {}) } }])),
};
export const msgFor = (lang, k) => LANG_CFG[langOf(lang)].MSG[k];
export const kwMin = lang => LANG_CFG[langOf(lang)].KW_MIN;
export const expandQuery = (q, lang) => LANG_CFG[langOf(lang)].SYNONYMS.reduce((s, [re, add]) => re.test(q) ? `${s} ${add}` : s, q);
/** 每段的關鍵字分數（由高到低，只回分數 > 0 的）：RAG 研發頁、評分（rag/eval.mjs）也用這個 */
export function keywordScores(q, k = 5, lang) {
  const I = kwIndex(lang);
  q = expandQuery(q, I.L);
  const g = [...grams(q)].filter(x => I.DF.has(x) && !I.STOP.has(x));
  if (!g.length) return [];
  return I.chunks.map(c => { const cg = I.GRAMS.get(c.id), tg = I.TITLE.get(c.id); let n = 0; for (const x of g) if (cg.has(x)) n += I.idf(x) * (tg.has(x) ? 2 : 1); return { chunk: c, score: n / Math.pow(cg.size, 0.25) }; })
    .filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, k);
}
// 意圖路由：說了自己用 Android（安卓、三星…）就一定帶上〈Android 手機〉的開頭（「目前只支援 iPhone」比什麼都重要），排第一
const ANDROID = /android|安卓|三星|小米|samsung|pixel|oppo|vivo|華為|galaxy|갤럭시|안드로이드|アンドロイド|サムスン|삼성/i;
export function routedScores(q, k = 5, lang) {
  const list = keywordScores(q, k, lang);
  if (!ANDROID.test(q) || list.some(r => r.chunk.guide === 'android')) return list;
  const intro = chunksFor(lang).find(c => c.guide === 'android');
  return [{ chunk: intro, score: list[0] ? list[0].score : kwMin(lang), routed: true }, ...list].slice(0, k);
}
export const keywordRank = (q, k = 3, lang) => routedScores(q, k, lang).map(r => r.chunk);
// 最高分低於這個＝說明書大概沒寫到（範圍外的問題）。這個數字由 npm run rag 的評分挑出來（拒答範圍外 vs 誤拒正常問題）
export const KW_MIN = 2;

// ── 向量資料庫 ──
const embedText = c => `${c.title} › ${c.heading || '開頭'}\n${c.text}`;
async function embed(env, texts) {
  const r = await env.AI.run(EMBED_MODEL, { text: texts });
  if (!r || !Array.isArray(r.data) || r.data.length !== texts.length) throw new Error('embedding 失敗');
  return r.data;
}
let indexed = '';   // 這個 Worker 執行個體已確認過的版本（不用每題都去問 Vectorize）
export const _resetIndexed = () => { indexed = ''; };
/** 說明書改過（RAG_VERSION 不同）就把所有段落重算向量、放進 Vectorize；版本相同什麼都不做。回傳 true＝這次有重建 */
export async function ensureIndex(env) {
  if (indexed === RAG_VERSION) return false;
  const [meta] = await env.GUIDES_INDEX.getByIds([META_ID]);
  if (meta && meta.metadata && meta.metadata.version === RAG_VERSION) { indexed = RAG_VERSION; return false; }
  const vectors = [];
  for (let i = 0; i < ALL_CHUNKS.length; i += 20) {   // 每種語言放在自己的 namespace（查的時候只找同一種語言）
    const batch = ALL_CHUNKS.slice(i, i + 20), vals = await embed(env, batch.map(embedText));
    batch.forEach((c, j) => vectors.push({ id: c.id, values: vals[j], namespace: c.lang || 'zh-TW', metadata: { guide: c.guide, lang: c.lang || 'zh-TW' } }));
  }
  const unit = new Array(EMBED_DIMS).fill(0); unit[0] = 1;    // 版本標記用的向量（餘弦距離不能用全 0）
  vectors.push({ id: META_ID, values: unit, metadata: { version: RAG_VERSION } });
  for (let i = 0; i < vectors.length; i += 100) await env.GUIDES_INDEX.upsert(vectors.slice(i, i + 100));
  indexed = RAG_VERSION;
  return true;
}
/** 找跟問題最相關的段落：向量前 4 名 ＋ 關鍵字前 2 名，去掉重複，最多 5 段。Vectorize 不能用時只用關鍵字。 */
export async function retrieve(env, query, k = 5, lang) {
  const L = langOf(lang);
  const kw = keywordRank(query, 2, L);
  let vec = [], via = 'keyword';
  try {
    if (env && env.AI && env.GUIDES_INDEX) {
      await ensureIndex(env);
      const [v] = await embed(env, [query]);
      const r = await env.GUIDES_INDEX.query(v, { topK: 5, namespace: L });
      vec = (r.matches || []).filter(m => m.id !== META_ID && BY_ID.has(m.id) && (BY_ID.get(m.id).lang || 'zh-TW') === L).slice(0, 4).map(m => BY_ID.get(m.id));
      via = 'vector';
    }
  } catch { vec = []; via = 'keyword'; }
  const seen = new Set(), out = [];
  for (const c of [...vec, ...kw]) if (!seen.has(c.id) && out.length < k) { seen.add(c.id); out.push(c); }
  if (!out.length) out.push(...chunksFor(L).filter(c => c.guide === 'about').slice(0, 2));   // 完全沒對到：至少給「這是什麼」
  return { chunks: out, via };
}

// ── 給模型的話 ──
export const SYSTEM = `你是「我們的時間」網站裡的指引助理。這個網站給遠距離情侶用：看對方現在幾點、方不方便找他，以及下一段兩個人都醒著、都有空的時間（共同時光）。聊天不在這裡，交給 LINE 等 App。

回答規則：
1. 只根據 <guides> 裡的說明書段落回答。段落裡沒有的，就說「說明書裡沒有寫到」，建議看〈疑難排解〉或問對方；不要自己編功能、按鈕名稱或設定路徑。
2. 繁體中文、口語、短：先給答案，最多 4 句；要操作的話用 1. 2. 3. 列步驟，最多 4 步。
3. 要使用者去某個地方時，在最後附一個按鈕連結，格式是 [按鈕上的字](go:頁面)。頁面只能是：${Object.entries(GO_PAGES).map(([k, v]) => `${k}（${v}）`).join('、')}。
4. 想讓他看完整說明時，附 [說明書名稱](guide:id)，id 只能用 <guides> 段落上標的 guide。
5. 你看不到他們的資料，只知道 <context> 裡的幾個狀態；不要叫使用者把連結、號碼或密碼貼給你。
6. 問題跟這個網站無關時，一句話說你只能回答這個網站怎麼用。
7. 用 <context> 裡「回答語言」寫回答（說明書段落也是那個語言）。上面的規則是繁中寫的，換成那個語言照做；按鈕連結的格式不變。`;

export function buildMessages({ question, history, context }, chunks) {
  const ctx = [`對方已加入：${context.joined ? '是' : '還沒'}`, `「聯絡」設定：${context.contact || '還沒設定'}`, `回答語言：${{ 'zh-TW': '繁體中文', en: 'English', ja: '日本語', ko: '한국어' }[context.lang || 'zh-TW']}`];
  const guides = chunks.map(c => `<guide id="${c.guide}" title="${c.title}" section="${c.heading || '開頭'}">\n${c.text}\n</guide>`).join('\n');
  return [
    ...history.map(t => ({ role: t.role, content: t.text })),
    { role: 'user', content: `<guides>\n${guides}\n</guides>\n<context>\n${ctx.join('\n')}\n</context>\n\n問題：${question}` },
  ];
}
/** 模型回答裡的連結只留白名單：(guide:已知的說明書)、(go:GO_PAGES)，其他連結只留字 */
export function cleanAnswer(text) {
  return String(text || '').trim().replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (all, label, href) => {
    const m = href.match(/^(guide|go):([\w-]+)$/);
    if (m && (m[1] === 'guide' ? GUIDE_IDS.has(m[2]) : GO_PAGES[m[2]])) return `[${label}](${href})`;
    return label;
  });
}
/** 回答一題。createMessage(params) → Messages API 的回應（worker 傳 Anthropic SDK；測試傳假的） */
export async function answer(env, req, createMessage) {
  const query = [...req.history.filter(t => t.role === 'user').slice(-1).map(t => t.text), req.question].join('\n');
  const lang = req.context && req.context.lang;
  const { chunks, via } = await retrieve(env, query, 5, lang);
  const res = await createMessage({
    model: ASK_MODEL,
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],   // 被安全機制擋下時，伺服器自動改用別的模型再試一次
    fallbacks: 'default',
    output_config: { effort: 'low' },              // 照說明書回答的問答，不需要想很久
    system: SYSTEM,
    messages: buildMessages(req, chunks),
  });
  const sources = [...new Set(chunks.map(c => c.guide))];
  if (res.stop_reason === 'refusal') return { answer: msgFor(lang, 'refusal'), sources, via };
  const text = (res.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  return { answer: cleanAnswer(text) || msgFor(lang, 'empty'), sources, via };
}
/** prototype 用：不呼叫模型，直接把最相關的一段說明書整理成回答（看得出檢索有沒有找對） */
export function offlineAnswer(req) {
  const lang = req.context && req.context.lang;
  const [top] = routedScores(req.question, 1, lang);
  if (!top || top.score < kwMin(lang)) return { answer: msgFor(lang, 'offline'), sources: [], via: 'keyword' };
  const pick = top.chunk;
  const body = pick.text.replace(/^\|.*\|$/gm, l => l.replace(/^\||\|$/g, '').replace(/\s*\|\s*/g, '：')).replace(/^：?-{3}.*$/gm, '').replace(/^(- |> |\d+\. )/gm, '· ').replace(/`/g, '').replace(/\*\*/g, '').replace(/\n{2,}/g, '\n').trim();
  return { answer: `${msgFor(lang, 'offlineHead')}\n${body.slice(0, 220)}${body.length > 220 ? '…' : ''}\n[${msgFor(lang, 'see')(pick.title.split(/[:：]/)[0])}](guide:${pick.guide})`, sources: [pick.guide], via: 'keyword' };
}
