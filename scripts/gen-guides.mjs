// 把 docs/*.md 的使用說明轉成 public/guides.mjs（網頁「使用說明」頁用）。
// 用法：node scripts/gen-guides.mjs（改了 docs/ 要跑；npm test 會檢查有沒有跟上）
// 同時產生 src/guide-chunks.js：說明書切成一段一段（RAG 資料庫的原文；向量存在 Cloudflare Vectorize，見 src/rag.js）
// 只處理說明書用到的 Markdown：# 標題、## / ### 小標、- 清單、1. 編號清單、表格、> 引言、**粗體**、`code`、段落。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
// 順序＝說明頁清單的順序；id 給「怎麼設定？」連結用
// 排列＝使用的順序：先開始使用，疑難排解放最後
export const DOCS = [
  ['about', '這是什麼.md'],
  ['start', '開始使用.md'],
  ['contact', '聯絡與想你.md'],
  ['invite', '邀請對方.md'],
  ['home', '加入主畫面.md'],
  ['widget', '小工具安裝.md'],
  ['schedule', '作息與上班時間.md'],
  ['travel', '出差與時區.md'],
  ['lost', '換手機或連結弄丟.md'],
  ['privacy', '隱私總覽.md'],
  ['android', 'Android 手機.md'],
  ['trouble', '疑難排解.md'],
  // 進階（第三欄 true）：不設定也能用，說明頁另外一組
  ['calendar', '行事曆分享.md', true],
  ['focus', '專注模式捷徑.md', true],
  ['notify', '通知.md', true],
];
// 說明書之間的連結：[文字](guide:行事曆分享) 或 [文字](guide:calendar)，在說明頁裡點了直接打開那一份
const guideId = ref => (DOCS.find(([id, file]) => id === ref || file === ref + '.md') || [])[0];

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const inline = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\(guide:([^)]+)\)/g, (_, text, ref) => {
    const id = guideId(ref);
    if (!id) throw new Error('找不到說明書連結：' + ref);
    return `<button type="button" class="link guide-link" data-guide="${id}">${text}</button>`;
  });
const cells = line => line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());

export function mdToHtml(md) {
  const lines = md.split('\n'), out = [];
  let title = '', i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^# /.test(line)) { title = line.slice(2).trim(); i++; continue; }
    // 動畫示範：![說明](gif:名稱) → public/guides/名稱.gif（由 scripts/gen-gifs.mjs 產生）
    const gif = line.match(/^!\[([^\]]*)\]\(gif:([\w-]+)\)$/);
    if (gif) { out.push(`<figure class="guide-gif"><img src="/guides/${gif[2]}.gif" alt="${esc(gif[1])}" loading="lazy" width="270" height="480"><figcaption>${esc(gif[1])}</figcaption></figure>`); i++; continue; }
    if (/^### /.test(line)) { out.push(`<h3>${inline(line.slice(4))}</h3>`); i++; continue; }
    if (/^## /.test(line)) { out.push(`<h2>${inline(line.slice(3))}</h2>`); i++; continue; }
    if (/^\|/.test(line)) {                                         // 表格：第一列表頭、第二列分隔線
      const head = cells(line), rows = [];
      i += 2;
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(cells(lines[i++]));
      out.push(`<table><thead><tr>${head.map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>` +
        rows.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('') + '</tbody></table>');
      continue;
    }
    if (/^- /.test(line) || /^\d+\. /.test(line)) {                // 清單（同一種一路收到結束）
      const ordered = /^\d+\. /.test(line), re = ordered ? /^\d+\. / : /^- /, items = [];
      while (i < lines.length && re.test(lines[i])) items.push(lines[i++].replace(re, ''));
      out.push(`<${ordered ? 'ol' : 'ul'}>${items.map(s => `<li>${inline(s)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`);
      continue;
    }
    if (/^>( |$)/.test(line)) {                                    // 引言：每一行各自一段（以前兩行會被併成一句）
      const parts = [];
      while (i < lines.length && /^>( |$)/.test(lines[i])) { const t = lines[i++].slice(2).trim(); if (t) parts.push(t); }
      out.push(`<blockquote>${parts.map(t => parts.length > 1 ? `<p>${inline(t)}</p>` : inline(t)).join('')}</blockquote>`);
      continue;
    }
    if (!line.trim()) { i++; continue; }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#|\||- |\d+\. |>( |$)|!\[)/.test(lines[i])) para.push(lines[i++]);
    out.push(`<p>${inline(para.join(''))}</p>`);
  }
  return { title, html: out.join('\n') };
}

// ── 其他語言：docs/<語言>/<id>.md（id 跟上面 DOCS 一樣，例如 docs/en/about.md）；沒翻的那一份網頁上用繁中 ──
export const DOC_LANGS = ['en', 'ja', 'ko'];
const docPath = (lang, id) => new URL(`docs/${lang}/${id}.md`, root);
export const hasDoc = (lang, id) => existsSync(docPath(lang, id));
const readDoc = (lang, id, file) => readFileSync(lang === 'zh-TW' ? new URL('docs/' + file, root) : docPath(lang, id), 'utf8');
/** 譯文的短標題：第一行「# 短標題：完整標題」冒號前面那段（繁中用檔名） */
const shortOf = title => title.split(/[:：]/)[0].trim();

export function buildGuides() {
  // short＝檔名（導覽列、清單用的短標題）；title＝說明書第一行的完整標題
  const list = DOCS.map(([id, file, adv]) => ({ id, short: file.replace(/\.md$/, ''), adv: !!adv, ...mdToHtml(readDoc('zh-TW', id, file)) }));
  const i18n = Object.fromEntries(DOC_LANGS.map(lang => [lang, DOCS.filter(([id]) => hasDoc(lang, id)).map(([id, file, adv]) => {
    const g = mdToHtml(readDoc(lang, id, file));
    return { id, short: shortOf(g.title), adv: !!adv, ...g };
  })]));
  return '// 自動產生（node scripts/gen-guides.mjs），不要手改：內容來自 docs/*.md（繁中）與 docs/<語言>/*.md\n' +
    `export const GUIDES = ${JSON.stringify(list, null, 1)};\n` +
    `export const GUIDES_I18N = ${JSON.stringify(i18n, null, 1)};\n`;
}

// ── RAG：一份說明書照「## 小標」切段；開頭（第一個小標前）自成一段；太長的段落再依空行切成 ≤ CHUNK_MAX 字 ──
// 每段帶「說明書標題 › 小標」，embedding 和給模型看的都是這個樣子；說明書之間的連結改寫成「（見〈小工具安裝〉）」
export const CHUNK_MAX = 650;
const refTitle = (ref, lang) => {
  const [id, f] = DOCS.find(([id, f]) => id === ref || f === ref + '.md') || [ref, ref + '.md'];
  return lang === 'zh-TW' || !hasDoc(lang, id) ? f.replace(/\.md$/, '') : shortOf((readDoc(lang, id, f).split('\n').find(l => /^# /.test(l)) || '# ' + id).slice(2));
};
const SEE = { 'zh-TW': t => `（見〈${t}〉）`, en: t => ` (see “${t}”)`, ja: t => `（「${t}」を参照）`, ko: t => ` ('${t}' 참고)` };
const plain = (s, lang = 'zh-TW') => s.replace(/\[([^\]]+)\]\(guide:([^)]+)\)/g, (_, t, ref) => t + SEE[lang](refTitle(ref, lang)));
export function chunkGuide(id, md, lang = 'zh-TW') {
  const lines = md.split('\n'), title = (lines.find(l => /^# /.test(l)) || '').slice(2).trim();
  const sections = [{ heading: '', lines: [] }];
  let h2 = '';
  for (const l of lines) {
    if (/^# /.test(l)) continue;
    if (/^## /.test(l)) { h2 = l.slice(3).trim(); sections.push({ heading: h2, lines: [] }); }
    else if (/^### /.test(l)) sections.push({ heading: `${h2} › ${l.slice(4).trim()}`, lines: [] });   // 小小標也自成一段（疑難排解一題一段，檢索才準）
    else if (/^!\[[^\]]*\]\(gif:/.test(l)) sections[sections.length - 1].lines.push({ 'zh-TW': '（有動畫示範）', en: '(animated demo)', ja: '（アニメーションあり）', ko: '(애니메이션 있음)' }[lang]);
    else sections[sections.length - 1].lines.push(l);
  }
  const out = [];
  for (const sec of sections) {
    const paras = plain(sec.lines.join('\n'), lang).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    if (!paras.length) continue;
    let buf = '';
    const flush = () => { if (buf) out.push({ id: `${lang === 'zh-TW' ? '' : lang + ':'}${id}-${out.length + 1}`, guide: id, ...(lang === 'zh-TW' ? {} : { lang }), title, heading: sec.heading, text: buf }); buf = ''; };
    for (const p of paras) { if (buf && buf.length + p.length + 1 > CHUNK_MAX) flush(); buf = buf ? buf + '\n' + p : p; }
    flush();
  }
  return out;
}
export function buildChunks() {
  const chunks = DOCS.flatMap(([id, file]) => chunkGuide(id, readDoc('zh-TW', id, file)));
  const i18n = Object.fromEntries(DOC_LANGS.map(lang => [lang, DOCS.filter(([id]) => hasDoc(lang, id)).flatMap(([id, file]) => chunkGuide(id, readDoc(lang, id, file), lang))]));
  const version = createHash('sha1').update(JSON.stringify([chunks, i18n])).digest('hex').slice(0, 12);
  return '// 自動產生（node scripts/gen-guides.mjs），不要手改：說明書 docs/*.md 切成的段落（RAG 原文）\n' +
    '// RAG_VERSION 變了＝說明書改過：Worker 會自己把向量重算一次再放進 Vectorize（src/rag.js ensureIndex）\n' +
    `export const RAG_VERSION = ${JSON.stringify(version)};\n` +
    `export const CHUNKS = ${JSON.stringify(chunks, null, 1)};\n` +
    `export const CHUNKS_I18N = ${JSON.stringify(i18n, null, 1)};\n`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  writeFileSync(new URL('public/guides.mjs', root), buildGuides());
  writeFileSync(new URL('src/guide-chunks.js', root), buildChunks());
  console.log('已產生 public/guides.mjs、src/guide-chunks.js');
}
