// 使用說明頁（docs/*.md → public/guides.mjs），最上面是「問問看」：指引助理（說明書 RAG ＋ Claude，POST /api/ask）。
let loaded;
const guides = () => loaded || [];
async function loadGuides() {
  if (loaded) return;
  const lang = getLang();
  const response = await fetch('/guides/' + lang + '.json');
  if (!response.ok) throw new Error(String(response.status));
  loaded = await response.json();
}
import { partnerJoined, tr, N_, getLang } from '../core.mjs';
import { $, escHtml, room, me, ctx, hooks } from './ctx.js';
import { api } from './api.js';
import { openModal, closeModal, CLOSERS, shareInvite } from './a11y.js';
import { contactOf } from './compose.js';

// ── 問問看 ──
// 回答裡的 [字](guide:id) 變成說明書按鈕、[字](go:頁面) 變成「帶我去」按鈕；**粗體**、換行照樣顯示；其他一律當純文字
export function askHtml(text) {
  return escHtml(text).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((guide|go):([\w-]+)\)/g, (_, label, kind, id) => kind === 'guide'
      ? (guides().some(g => g.id === id) ? `<button type="button" class="link guide-link" data-guide="${id}">${label}</button>` : label)
      : `<button type="button" class="ask-go" data-askgo="${id}">${label} ›</button>`)
    .replace(/\n/g, '<br>');
}
// 問問看還沒上線（Eason 2026-12-28）：網頁上不顯示；prototype 的「RAG 研發」分頁照樣可以研究
export const ASK_ENABLED = false;
const ASK_CHIPS = [N_('這是幹嘛的？'), N_('怎麼用 LINE 直接找他？'), N_('黃框是什麼意思？'), N_('小工具怎麼裝？'), N_('他那邊時間不對')];
const history = [];      // 只留在這個頁面（不存、不上傳），關掉網頁就沒了
function drawThread(pending) {
  $('askthread').innerHTML = history.map(t => `<div class="ask-msg ${t.role}">${t.role === 'user' ? escHtml(t.text) : askHtml(t.text)}</div>`).join('') +
    (pending ? `<div class="ask-msg assistant pending" aria-label="${tr('想一下')}">${tr('想一下')}<i>…</i></div>` : '');
  $('askchips').hidden = history.length > 0;
}
async function ask(q) {
  q = q.trim(); if (!q || $('asksend').disabled) return;
  const prior = history.slice(-6);
  history.push({ role: 'user', text: q }); $('askq').value = ''; $('asksend').disabled = true; drawThread(true);
  const c = contactOf();
  try {
    const r = await api('POST', '/api/ask', { room, question: q, history: prior, context: { joined: partnerJoined(ctx.state, me), contact: c ? c.k : '', lang: getLang() } });
    history.push({ role: 'assistant', text: r.answer });
  } catch (e) {
    history.pop(); $('askq').value = q;
    history.push({ role: 'assistant', text: tr('沒問成功：{err}', { err: e.message }) });
  }
  $('asksend').disabled = false; drawThread(false);
  const last = $('askthread').lastElementChild; if (last) last.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function wireAsk(close) {
  $('askchips').innerHTML = ASK_CHIPS.map(q => `<button type="button" class="chip">${escHtml(tr(q))}</button>`).join('');
  $('askchips').onclick = e => { const b = e.target.closest('.chip'); if (b) ask(b.textContent); };
  $('askform').onsubmit = e => { e.preventDefault(); ask($('askq').value); };
  // 「帶我去」：關掉說明頁，打開設定的那一頁；invite＝首頁的「分享邀請連結」
  $('askthread').onclick = e => {
    const b = e.target.closest('[data-askgo]'); if (!b) return;
    close();
    if (b.dataset.askgo === 'invite') shareInvite(); else hooks.openSettings(b.dataset.askgo);
  };
  drawThread(false);
}

// ───────────────────────── 使用說明 ─────────────────────────
// 說明書原文在 docs/*.md，由 scripts/gen-guides.mjs 轉成 public/guides.mjs；任何 data-guide 按鈕都能打開（空字串＝清單）
// 清單每列前面一個彩色圓角圖示（像「設定」App）
const GUIDE_ICON = {
  start: ['#34C759', 'i-spark'], contact: ['#30D158', 'i-bubble'], invite: ['#0A84FF', 'i-link'], home: ['#FF9F0A', 'i-plus'], android: ['#8E8E93', 'i-widget'], widget: ['#0A84FF', 'i-widget'], msg: ['#30B0C7', 'i-bubble'], status: ['#FF375F', 'i-heart'],
  schedule: ['#FF9F0A', 'i-bed'], calendar: ['#FF453A', 'i-cal'], focus: ['#5E5CE6', 'i-moon'], notify: ['#FF3B30', 'i-bell'],
  travel: ['#32ADE6', 'i-sun'], lost: ['#8E8E93', 'i-link'], privacy: ['#636366', 'i-book'], trouble: ['#AC8E68', 'i-gear'],
};
export function wireHelp() {
  const show = id => {
    const g = guides().find(x => x.id === id);
    $('helplist').hidden = !!g; $('askbox').hidden = !ASK_ENABLED || !!g; $('helpdoc').hidden = !g; $('helpback').hidden = !g;
    $('helptitle').textContent = g ? g.short : tr('使用說明');
    if (g) $('helpdoc').innerHTML = `<h1>${escHtml(g.title)}</h1>${g.html}`;
    $('helpsheet').scrollTop = 0;
  };
  let ticket = 0;
  const open = async (v, id = '') => {
    const current = ++ticket;
    if (!v) { closeModal($('helpsheet')); return; }
    openModal($('helpsheet'), $('helpclose'));
    if (!loaded) {
      show('');
      $('helplist').textContent = '…';
      try { await loadGuides(); }
      catch (e) {
        if (current === ticket) $('helplist').textContent = tr('連不上：{err}', { err: e.message });
        return;
      }
    }
    if (current !== ticket) return;
    $('helplist').innerHTML = `<div class="group first">${guides().filter(g => !g.adv).map(cell).join('')}</div>` +
      `<h3 class="group-header">${tr('進階（不設定也能用）')}</h3><div class="group">${guides().filter(g => g.adv).map(cell).join('')}</div>` +
      `<p class="group-footer">${tr('也可以直接問對方——你們兩個看到的是同一份。')}</p>`;
    show(id);
  };
  // 兩組：先是每個人都會用到的，再是「進階」（行事曆、勿擾捷徑、通知——不設定也能用）
  const cell = g => {
    const [c, icon] = GUIDE_ICON[g.id] || ['#8E8E93', 'i-book'];
    return `<button type="button" class="cell" data-open="${g.id}"><span class="ico" style="--ic:${c}"><svg><use href="#${icon}"/></svg></span><span class="grow">${escHtml(g.short)}</span><svg class="chev"><use href="#i-chev"/></svg></button>`;
  };
  $('helplist').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) show(b.dataset.open); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-guide]'); if (b) open(true, b.dataset.guide); });
  $('helpback').onclick = () => show('');
  if (ASK_ENABLED) wireAsk(() => open(false));
  $('helpclose').onclick = () => open(false);
  CLOSERS.set($('helpsheet'), () => { if (!$('helpback').hidden) show(''); else open(false); });
}
