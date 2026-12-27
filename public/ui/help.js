// 使用說明頁（docs/*.md → public/guides.mjs）。
import { GUIDES } from '../guides.mjs';
import { $, escHtml } from './ctx.js';
import { openModal, closeModal, CLOSERS } from './a11y.js';

// ───────────────────────── 使用說明 ─────────────────────────
// 說明書原文在 docs/*.md，由 scripts/gen-guides.mjs 轉成 public/guides.mjs；任何 data-guide 按鈕都能打開（空字串＝清單）
// 清單每列前面一個彩色圓角圖示（像「設定」App）
const GUIDE_ICON = {
  start: ['#34C759', 'i-spark'], widget: ['#0A84FF', 'i-widget'], msg: ['#30B0C7', 'i-bubble'], status: ['#FF375F', 'i-heart'],
  schedule: ['#FF9F0A', 'i-bed'], calendar: ['#FF453A', 'i-cal'], focus: ['#5E5CE6', 'i-moon'], notify: ['#FF3B30', 'i-bell'],
  travel: ['#32ADE6', 'i-sun'], lost: ['#8E8E93', 'i-link'], privacy: ['#636366', 'i-book'], trouble: ['#AC8E68', 'i-gear'],
};
export function wireHelp() {
  const show = id => {
    const g = GUIDES.find(x => x.id === id);
    $('helplist').hidden = !!g; $('helpdoc').hidden = !g; $('helpback').hidden = !g;
    $('helptitle').textContent = g ? g.short : '使用說明';
    if (g) $('helpdoc').innerHTML = `<h1>${escHtml(g.title)}</h1>${g.html}`;
    $('helpsheet').scrollTop = 0;
  };
  const open = (v, id = '') => { if (v) { show(id); openModal($('helpsheet'), $('helpclose')); } else closeModal($('helpsheet')); };
  // 兩組：先是每個人都會用到的，再是「進階」（行事曆、勿擾捷徑、通知——不設定也能用）
  const cell = g => {
    const [c, icon] = GUIDE_ICON[g.id] || ['#8E8E93', 'i-book'];
    return `<button type="button" class="cell" data-open="${g.id}"><span class="ico" style="--ic:${c}"><svg><use href="#${icon}"/></svg></span><span class="grow">${escHtml(g.short)}</span><svg class="chev"><use href="#i-chev"/></svg></button>`;
  };
  $('helplist').innerHTML = `<div class="group first">${GUIDES.filter(g => !g.adv).map(cell).join('')}</div>` +
    `<h3 class="group-header">進階（不設定也能用）</h3><div class="group">${GUIDES.filter(g => g.adv).map(cell).join('')}</div>` +
    '<p class="group-footer">有問題也可以直接問對方——你們兩個看到的是同一份。</p>';
  $('helplist').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) show(b.dataset.open); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-guide]'); if (b) open(true, b.dataset.guide); });
  $('helpback').onclick = () => show('');
  $('helpclose').onclick = () => open(false);
  CLOSERS.set($('helpsheet'), () => { if (!$('helpback').hidden) show(''); else open(false); });
}
