// 全螢幕頁（設定、時區、說明、新手引導）的開關與焦點、提示（toast）、轉場，以及幾個小元件（分段控制、字數上限、欄位錯誤字）。
import { clampCp, tr, isAndroid } from '../core.mjs';
import { $, reduceMotion, room, me } from './ctx.js';
import { chosenLang } from './i18n.js';

// ───────────────────────── 分段控制 ─────────────────────────
export function segmented(el, options, current, onPick) {
  el.innerHTML = '';
  for (const [k, raw] of Object.entries(options)) {
    const label = tr(raw);
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(k === current));
    b.textContent = label;
    b.onclick = () => { onPick(k); el.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === b))); };
    el.appendChild(b);
  }
}
// 字數上限（跟伺服器一樣算 code point）：打字時超過就截掉，但不切開國旗、組合 emoji；選字（注音）中先不動
export const limitInput = (el, n) => el.addEventListener('input', e => {
  if (e.isComposing) return;
  const c = clampCp(el.value, n);
  if (c !== el.value) el.value = c;
});

// ───────────────────────── 全螢幕頁（設定、時區、說明、新手引導）：一次只有最上面那張能操作 ─────────────────────────
// 背景設 inert（點不到、Tab 也跑不進去）、aria-modal；Esc 關最上面那張（新手引導不能用 Esc 跳過）；關掉後焦點回到原本的按鈕
export const modals = [];
const androidBack = /^https?:$/.test(location.protocol) && isAndroid(navigator.userAgent);
let handlingBack = false, closingModal = false;
if (androidBack) window.addEventListener('popstate', () => {
  if (closingModal) { closingModal = false; return; }
  const top = modals[modals.length - 1];
  if (!top || top.id === 'onboard') return;
  handlingBack = true;
  try {
    (CLOSERS.get(top) || (() => closeModal(top)))();
    if (modals.includes(top)) history.pushState({ modal: top.id }, '');
  } finally { handlingBack = false; }
});
const LAYERS = () => [$('app'), $('sheet'), $('tzsheet'), $('helpsheet'), $('onboard')];
function syncInert() {
  const top = modals[modals.length - 1];
  for (const el of LAYERS()) el.inert = !!top && el !== top;
  document.body.style.overflow = top ? 'hidden' : '';
  if (top && (top.id === 'tzsheet' || top.id === 'onboard')) $('toast').classList.remove('show');
}
export function openModal(el, focusEl) {
  if (androidBack && el.id !== 'onboard' && !modals.includes(el)) history.pushState({ modal: el.id }, '');
  if (!modals.includes(el)) { el._ret = document.activeElement; modals.push(el); }
  el.hidden = false;
  syncInert();
  setTimeout(() => { const f = focusEl || el.querySelector('button:not([hidden]), input'); if (f) f.focus({ preventScroll: true }); }, 30);
}
export function closeModal(el) {
  const i = modals.indexOf(el);
  if (i >= 0) modals.splice(i, 1);
  if (androidBack && !handlingBack && history.state?.modal === el.id) { closingModal = true; history.back(); }
  hideSheet(el);
  syncInert();
  if (el._ret && document.contains(el._ret)) el._ret.focus({ preventScroll: true });
}
export const CLOSERS = new Map();   // 每張頁自己的「關掉」（設定頁、說明頁在子頁時先回上一層）
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const top = modals[modals.length - 1];
  if (!top || top === $('onboard')) return;
  e.preventDefault();
  (CLOSERS.get(top) || (() => closeModal(top)))();
});

// 欄位旁的錯誤字（紅字、role=alert）；空字串＝清掉
export function fieldErr(id, msg) { const el = $(id); el.textContent = msg || ''; el.hidden = !msg; }

// 提示：只有一個位置（輸入列上方 12pt、置中、一行），新的直接取代舊的；有全螢幕頁開著時不顯示
export function toast(text, ms = 2200) {
  if (!text || modals.some(m => m.id === 'tzsheet' || m.id === 'onboard')) return;   // 時區選擇、新手引導開著時不蓋上去
  const el = $('toast');
  el.textContent = text; el.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), ms);
}
// 關掉一張頁（設定、說明、時區）：往下滑＋淡出再藏起來；減少動態效果時直接藏
function hideSheet(el) {
  if (el.hidden) return;
  if (reduceMotion()) { el.hidden = true; return; }
  el.classList.add('closing');
  setTimeout(() => { el.hidden = true; el.classList.remove('closing'); }, 200);
}
// 換風格：整頁交叉淡化（支援 View Transitions 的瀏覽器才有；減少動態效果時不做）。連點時上一個轉場會被跳過，promise 要接住
export function crossfade(fn) {
  if (!document.startViewTransition || reduceMotion()) { fn(); return; }
  const vt = document.startViewTransition(fn);
  for (const p of [vt.ready, vt.finished, vt.updateCallbackDone]) if (p && p.catch) p.catch(() => {});
}
export async function copy(text, done = tr('已複製')) {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch { prompt(tr('複製這段：'), text); }
}

/** 分享邀請連結（iOS 分享表單；不支援就複製）：設定頁、首頁底部膠囊、新手引導最後一步共用 */
export async function shareInvite() {
  // 不是繁中時帶上 &lang=：只給 LINE／iMessage 的爬蟲看（分享預覽的標題換語言）；對方的介面還是跟他自己的手機走
  const lang = chosenLang(), partnerLink = `${location.origin}/?room=${room}&me=${1 - me}${lang && lang !== 'zh-TW' ? `&lang=${lang}` : ''}`;
  if (navigator.share) { try { await navigator.share({ title: tr('我們的時間'), url: partnerLink }); return; } catch { return; } }
  copy(partnerLink, tr('已複製邀請連結'));
}
