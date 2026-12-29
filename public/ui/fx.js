// 訊息特效、♥ 特效；對方的新留言／♥ 只播一次；「已看到」回報。
import { graphemes, pingLabel, colorsFor } from '../core.mjs';
import { $, me, SEEN_KEY, EV_KEY, FX, ctx, HEART_C, view, escHtml } from './ctx.js';
import { patchMe } from './api.js';

// ───────────────────────── 新訊息特效 ─────────────────────────
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
// preview＝選特效時的預覽：只在輸入列上方小小播一次，不蓋住畫面、沒有遮罩；真的收到訊息才用全螢幕卡片
// self＝自己剛送出、讓自己看看對方會看到的樣子：2.5 秒、不擋點擊（送完馬上按 ♥ 也按得到）
export const FX_MS = { full: 5200, self: 2600 };
export function playFx(p, preview = false, self = false) {
  if (!p.msg) return;
  const kind = FX[p.msgFx] ? p.msgFx : 'glow';
  // 發光用整句（掃光要連續）；其他特效每個字一個 span，用 --i 錯開（以「看起來的字」切，emoji 不會被拆開）
  const text = kind === 'glow' ? escHtml(p.msg) : graphemes(p.msg).map((c, i) => `<span class="ch" style="--i:${i}">${escHtml(c)}</span>`).join('');
  const card = `<div class="card fx-${kind}" style="--c:${p.awake}"><div class="who">${escHtml(p.name)}</div><div class="text">${text}</div></div>`;
  if (preview) {
    const el = $('fxprev');
    el.innerHTML = card;
    clearTimeout(playFx.pt); playFx.pt = setTimeout(() => { el.innerHTML = ''; }, 1800);
    return;
  }
  if (onboarding()) return;                          // 新手引導還開著：不要蓋在上面
  const layer = $('fx');
  layer.classList.toggle('self', self);
  layer.innerHTML = card;
  if (kind === 'hearts') {
    const heart = HEART_C();
    for (let i = 0; i < 18; i++) {
      const h = document.createElement('span'), a = (i / 18) * Math.PI * 2 + Math.random() * .4, r = 90 + Math.random() * 70;
      h.className = 'heart';
      h.innerHTML = HEART;
      // 愛心一律粉紅（深淺三種），是誰傳的看卡片上的名字
      const tint = i % 3 === 0 ? `color-mix(in srgb, ${heart} 35%, #FFFFFF)` : i % 3 === 1 ? heart : `color-mix(in srgb, ${heart} 70%, #FFFFFF)`;
      h.style.cssText = `--c:${tint};--s:${16 + Math.random() * 16}px;--bx:${Math.cos(a) * r}px;--by:${Math.sin(a) * r * .7}px;` +
        `--dx:${(Math.random() - .5) * 80}px;--r:${(Math.random() - .5) * 50}deg;--d:${2.4 + Math.random()}s;--delay:${.45 + (i % 6) * .12}s`;
      layer.appendChild(h);
    }
  }
  const close = () => { layer.innerHTML = ''; };
  layer.onclick = self ? null : close;              // 自己的預覽不擋點擊（CSS .fx.self 也關掉 pointer-events）
  clearTimeout(playFx.t);
  playFx.t = setTimeout(close, self ? FX_MS.self : FX_MS.full);
}
// 對方的 ♥：愛心噴出來（卡片寫「Blaire／♥ 晚安」——依對方當地時間帶早安、晚安）
function playPing(p) {
  playFx({ name: p.name, awake: HEART_C(), msgFx: 'hearts', msg: pingLabel(p) });
}

export const onboarding = () => !$('onboard').hidden;
// 對方新的 ♥：同一件事只播一次（記在這支手機的 localStorage）；新手引導開著時先不記，做完再播。
// 一鍵狀態、勿擾不再跳全螢幕卡片（容易讓人覺得被拒絕）：只有名字旁的狀態字交叉淡化，留言板多一行小字
export function checkPartnerEvents() {
  if (onboarding()) return;
  const them = view().people[1 - me], now = Date.now();
  let seen = {};
  try { seen = JSON.parse(localStorage.getItem(EV_KEY)) || {}; } catch {}
  const first = !Object.keys(seen).length;                       // 第一次打開：只記下來，不補播以前的
  const next = { ping: them.pingAt || 0, status: them.status ? them.status.at : 0, focus: them.focus && them.focus.on ? them.focus.at : 0 };
  localStorage.setItem(EV_KEY, JSON.stringify(next));
  if (first || document.visibilityState !== 'visible') return;
  if (next.ping > (seen.ping || 0) && now - next.ping < 10 * 60e3) playPing(them);
}
// 已看到：對方最新的訊息顯示在畫面上（頁面看得見、而且自己已經做完新手引導）才回報「看到了哪一則」
let seenPending = 0;
export function markSeen() {
  const mine = ctx.state.people[me], them = ctx.state.people[1 - me];
  if (onboarding() || needsOnboarding(mine)) return;
  if (!them.msg || !them.msgAt || (mine.seenMsgAt || 0) >= them.msgAt || seenPending === them.msgAt) return;
  if (document.visibilityState !== 'visible') return;
  seenPending = them.msgAt;
  patchMe({ seenMsgAt: them.msgAt });
}
export function checkNewMessage() {
  if (onboarding()) return;
  const them = view().people[1 - me];
  const seen = +localStorage.getItem(SEEN_KEY) || 0;
  if (them.msg && them.msgAt > seen) {
    localStorage.setItem(SEEN_KEY, String(them.msgAt));
    if (document.visibilityState === 'visible') playFx({ ...them, awake: colorsFor(ctx.state, me).them.awake });   // 卡片色＝我這邊看到的對方顏色（D3）
  }
}

export const needsOnboarding = p => !p.onboarded && (!p.tz || p.name === '我' || p.name === '對方');
