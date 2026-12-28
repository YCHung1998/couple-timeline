// RAG 評分：用 rag/questions.mjs 的題庫量檢索準不準。用法：npm run rag（寫出 rag/report.json，prototype 的「RAG 研發」分頁讀它）
//
// 量的是「找段落」這一步（不呼叫模型、不花錢、每次結果一樣）：
//   Hit@k   ：正確段落有沒有排進前 k 名（k = 1、3、5）。問問看實際會把前 5 段交給模型，所以 Hit@5 最重要。
//   MRR     ：正確段落排第幾名的倒數平均（第 1 名 = 1、第 2 名 = 0.5…，沒找到 = 0）。越接近 1 越好。
//   範圍外拒答：範圍外的題目，最高分低於門檻（KW_MIN）＝會回「說明書沒寫到」。
//   誤拒    ：正常的題目被當成範圍外。
//   涵蓋率  ：每一段說明書至少有一題問到它的比例（沒人問到的段落＝題庫要補，或那段寫得沒人會問）。
// 向量檢索（Workers AI＋Vectorize）要部署後才量得到；這裡量的是關鍵字檢索，也是 prototype 與備援用的那一個。
import { writeFileSync } from 'node:fs';
import { RAG_VERSION } from '../src/guide-chunks.js';
import { routedScores, kwMin, offlineAnswer, validateAsk, chunksFor } from '../src/rag.js';
import { QUESTIONS as ZH_Q, PERSONAS, TYPES } from './questions.mjs';
import { QUESTIONS as EN_Q } from './questions.en.mjs';
import { QUESTIONS as JA_Q } from './questions.ja.mjs';
import { QUESTIONS as KO_Q } from './questions.ko.mjs';
// 每種語言一份題庫（繁中 questions.mjs；其他 questions.<語言>.mjs），只拿同一種語言的說明書段落來評
const withIds = (list, p) => list.map((x, i) => x.id ? x : { id: `${p}${String(i + 1).padStart(3, '0')}`, ...x });
export const BANKS = { 'zh-TW': ZH_Q, en: withIds(EN_Q, 'en'), ja: withIds(JA_Q, 'ja'), ko: withIds(KO_Q, 'ko') };
const QUESTIONS = ZH_Q;

const K = 5;
/** 'trouble:他打開後' → 這段算不算對 */
export function matcher(pattern) {
  const [guide, sub] = pattern.split(/:(.*)/s);
  return c => c.guide === guide && (sub == null || (sub === '開頭' ? c.heading === '' : c.heading.includes(sub)));
}
/** 每個 expect 都要對得到至少一段（說明書改了小標時，這裡會列出來） */
export function brokenExpects(lang = 'zh-TW') {
  const CHUNKS = chunksFor(lang);
  return BANKS[lang].flatMap(q => q.expect.filter(p => !CHUNKS.some(matcher(p))).map(p => `${q.id} ${p}`));
}
const round = x => Math.round(x * 1000) / 1000;

export function runEval({ lang = 'zh-TW', threshold = kwMin(lang) } = {}) {
  const QUESTIONS = BANKS[lang], CHUNKS = chunksFor(lang);
  const rows = QUESTIONS.map(q => {
    const scored = routedScores(q.q, K, lang), ok = c => q.expect.some(p => matcher(p)(c));
    const rank = q.oos ? null : scored.findIndex(r => ok(r.chunk)) + 1 || null;
    const top = scored[0] ? scored[0].score : 0;
    return {
      id: q.id, persona: q.persona, type: q.type, q: q.q, expect: q.expect, go: q.go || null, oos: !!q.oos,
      rank, top: round(top), rejected: top < threshold,
      retrieved: scored.map(r => ({ id: r.chunk.id, title: r.chunk.title.split('：')[0], heading: r.chunk.heading || '開頭', score: round(r.score), routed: !!r.routed, ok: !q.oos && ok(r.chunk) })),
      answer: offlineAnswer(validateAsk({ question: q.q, context: { lang } })).answer,
    };
  });
  const summarize = list => {
    const ins = list.filter(r => !r.oos), oos = list.filter(r => r.oos);
    const hit = k => ins.length ? round(ins.filter(r => r.rank && r.rank <= k && !r.rejected).length / ins.length) : null;
    return {
      n: list.length, inScope: ins.length, outOfScope: oos.length,
      hit1: hit(1), hit3: hit(3), hit5: hit(5),
      mrr: ins.length ? round(ins.reduce((a, r) => a + (r.rank && !r.rejected ? 1 / r.rank : 0), 0) / ins.length) : null,
      oosRejected: oos.length ? round(oos.filter(r => r.rejected).length / oos.length) : null,
      falseRejected: ins.length ? round(ins.filter(r => r.rejected).length / ins.length) : null,
    };
  };
  const by = (key, names) => Object.fromEntries(Object.keys(names).map(k => [k, { name: names[k], ...summarize(rows.filter(r => r[key] === k)) }]).filter(([, v]) => v.n));
  // 門檻掃描：拒答範圍外 vs 誤拒正常問題（挑 KW_MIN 用）
  const sweep = [0.4, 0.6, 0.8, 1, 1.2, 1.4, 1.6, 1.8, 2, 2.5, 3].map(t => {
    const ins = rows.filter(r => !r.oos), oos = rows.filter(r => r.oos);
    return { threshold: t, oosRejected: oos.length ? round(oos.filter(r => r.top < t).length / oos.length) : null, falseRejected: ins.length ? round(ins.filter(r => r.top < t).length / ins.length) : null };
  });
  // 涵蓋率：每一段有沒有題目問到
  const asked = new Set(QUESTIONS.flatMap(q => CHUNKS.filter(c => q.expect.some(p => matcher(p)(c))).map(c => c.id)));
  const uncovered = CHUNKS.filter(c => !asked.has(c.id)).map(c => ({ id: c.id, title: c.title.split('：')[0], heading: c.heading || '開頭' }));
  return {
    lang, ragVersion: RAG_VERSION, retriever: 'keyword（bigram × IDF ＋ 標題加權 ＋ 同義詞 ＋ Android 意圖路由）', threshold, k: K,
    chunks: CHUNKS.length, questions: QUESTIONS.length,
    overall: summarize(rows), byPersona: by('persona', PERSONAS), byType: by('type', TYPES), sweep,
    coverage: { asked: asked.size, total: CHUNKS.length, rate: CHUNKS.length ? round(asked.size / CHUNKS.length) : 0, uncovered },
    misses: rows.filter(r => !r.oos && (!r.rank || r.rejected)).map(r => r.id),
    rows,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const i = process.argv.indexOf('--lang'), lang = i > 0 ? process.argv[i + 1] : 'zh-TW';
  if (!BANKS[lang]) { console.error('沒有這個語言：' + lang); process.exit(1); }
  const broken = brokenExpects(lang);
  if (broken.length) { console.error('題庫對不到說明書段落：\n' + broken.join('\n')); process.exit(1); }
  const r = runEval({ lang });
  const out = lang === 'zh-TW' ? './report.json' : `./report.${lang}.json`;
  writeFileSync(new URL(out, import.meta.url), JSON.stringify(r, null, 1) + '\n');
  const o = r.overall, pct = x => x == null ? '—' : (x * 100).toFixed(0) + '%';
  console.log(`題庫 ${r.questions} 題（範圍內 ${o.inScope}、範圍外 ${o.outOfScope}），說明書 ${r.chunks} 段，門檻 ${r.threshold}`);
  console.log(`Hit@1 ${pct(o.hit1)}  Hit@3 ${pct(o.hit3)}  Hit@5 ${pct(o.hit5)}  MRR ${o.mrr}  範圍外拒答 ${pct(o.oosRejected)}  誤拒 ${pct(o.falseRejected)}  涵蓋率 ${pct(r.coverage.rate)}`);
  for (const [, v] of Object.entries(r.byPersona)) console.log(`  ${v.name.padEnd(20)} Hit@5 ${pct(v.hit5)}  MRR ${v.mrr ?? '—'}  ${v.outOfScope ? '拒答 ' + pct(v.oosRejected) : ''}`);
  if (r.misses.length) console.log('沒找到：' + r.misses.map(id => `${id} ${r.rows.find(x => x.id === id).q}`).join('；'));
  console.log('門檻掃描：' + r.sweep.map(s => `${s.threshold}→拒答${pct(s.oosRejected)}/誤拒${pct(s.falseRejected)}`).join('  '));
  console.log('已寫入 rag/' + out.slice(2));
}
