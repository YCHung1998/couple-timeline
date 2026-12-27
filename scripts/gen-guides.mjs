// 把 docs/*.md 的使用說明轉成 public/guides.mjs（網頁「使用說明」頁用）。
// 用法：node scripts/gen-guides.mjs（改了 docs/ 要跑；npm test 會檢查有沒有跟上）
// 只處理說明書用到的 Markdown：# 標題、## / ### 小標、- 清單、1. 編號清單、表格、> 引言、**粗體**、`code`、段落。
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
// 順序＝說明頁清單的順序；id 給「怎麼設定？」連結用
// 排列＝使用的順序：先開始使用，疑難排解放最後
export const DOCS = [
  ['start', '開始使用.md'],
  ['widget', '小工具安裝.md'],
  ['schedule', '作息與上班時間.md'],
  ['travel', '出差與時區.md'],
  ['lost', '換手機或連結弄丟.md'],
  ['privacy', '隱私總覽.md'],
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
  .replace(/\[([^\]]+)\]\(guide:([^)\s]+)\)/g, (_, text, ref) => {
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
    while (i < lines.length && lines[i].trim() && !/^(#|\||- |\d+\. |>( |$))/.test(lines[i])) para.push(lines[i++]);
    out.push(`<p>${inline(para.join(''))}</p>`);
  }
  return { title, html: out.join('\n') };
}

export function buildGuides() {
  // short＝檔名（導覽列、清單用的短標題）；title＝說明書第一行的完整標題
  const list = DOCS.map(([id, file, adv]) => ({ id, short: file.replace(/\.md$/, ''), adv: !!adv, ...mdToHtml(readFileSync(new URL('docs/' + file, root), 'utf8')) }));
  return '// 自動產生（node scripts/gen-guides.mjs），不要手改：內容來自 docs/*.md\n' +
    `export const GUIDES = ${JSON.stringify(list, null, 1)};\n`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  writeFileSync(new URL('public/guides.mjs', root), buildGuides());
  console.log('已產生 public/guides.mjs');
}
