// 首頁底部：♥（想你）與「聯絡」。精簡版不在這裡聊天：「聯絡」直接打開你們平常用的 LINE／WhatsApp／FaceTime／電話。
// 對方在睡、勿擾、忙、上班時，按鈕上直接多一行小字（「小美忙到 12:00」），照樣一按就打開（v1.2：不再要按兩次）。
// LINE：打開「分享給…」並先打好「在嗎？看到你那邊 21:24」；有填他的 LINE 個人連結就打開他的個人頁。
import { pingLabel, CONTACT_KINDS, contactUrl, contactNudge, contactMsg, LINE_LINK, cjkSpace, partnerJoined } from '../core.mjs';
import { $, room, me, ctx, hooks } from './ctx.js';
import { patchMe } from './api.js';
import { segmented, toast } from './a11y.js';

// 聯絡方式只存在這支手機（不上傳）：{ k: 'line' | 'whatsapp' | 'facetime' | 'tel', v: 號碼或 Apple ID }
const CONTACT_KEY = `contact:${room}:${me}`;
export const contactOf = () => { try { return JSON.parse(localStorage.getItem(CONTACT_KEY) || 'null'); } catch { return null; } };
export const saveContact = c => { try { if (c) localStorage.setItem(CONTACT_KEY, JSON.stringify(c)); else localStorage.removeItem(CONTACT_KEY); } catch {} };
const partnerName = () => { const t = ctx.state && ctx.state.people[1 - me]; return t && t.tz && t.name ? t.name : '對方'; };
// 每種方式要填什麼：[標題, 範例, 選填?]
export const VAL_LABEL = { line: ['他的 LINE 個人連結', '可不填', true], whatsapp: ['WhatsApp 號碼', '+886912345678'], facetime: ['電話或 Apple ID', '+886912345678'], tel: ['電話號碼', '+886912345678'] };
export function contactError(k, v) {
  if (!v) return '';
  if (k === 'line') return LINE_LINK.test(v) ? '' : '要貼 LINE 的個人連結（https://line.me/ti/p/ 開頭），或留空';
  return contactUrl({ k, v }) ? '' : k === 'facetime' ? '請填電話（可加 +886）或 Apple ID 的 email' : '請填電話號碼，例如 +886912345678';
}
const them = () => ctx.state && ctx.state.people[1 - me];
export const contactLink = () => contactUrl(contactOf(), contactMsg(them(), Date.now()));
// 由使用者這一下點擊直接導過去：LINE／WhatsApp 是通用連結（裝了 App 就跳 App），FaceTime／電話是 iOS 的網址。
// prototype 在 iframe 裡，不真的離開，只用提示說會打開什麼
export const openContact = (url, say = toast) => { if (window.__SEARCH) { say(`（prototype）會打開 ${decodeURIComponent(url)}`); return; } location.href = url; };

// 每秒重畫時更新按鈕字（「用 LINE 找小美」）
export function drawDock() {
  const c = contactOf(), url = contactUrl(c), name = partnerName();
  const text = url ? cjkSpace(`用 ${CONTACT_KINDS[c.k]} 找${name}`) : cjkSpace(`設定怎麼聯絡${name}`);
  if ($('contactText').textContent !== text) $('contactText').textContent = text;
  const t = them(), nudge = url && t && t.tz ? contactNudge(t, Date.now()) : null, sub = nudge ? cjkSpace(nudge) : '';
  if ($('contactSub').textContent !== sub) { $('contactSub').textContent = sub; $('contactSub').hidden = !sub; }
  const ok = partnerJoined(ctx.state, me);
  if ($('ping').disabled === ok) { $('ping').disabled = !ok; $('ping').title = ok ? '想你' : '等對方加入後才能用'; }
}
export function fillContact() {
  const c = contactOf(), name = partnerName();
  $('contactRowName').textContent = cjkSpace(`聯絡${name}的方式`);
  $('contactSummary').textContent = c && contactUrl(c) ? CONTACT_KINDS[c.k] : '還沒設定';
  const k = c ? c.k : '';
  $('contactKind').querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.k === k)));
  const need = !!VAL_LABEL[k];
  $('contactValRow').hidden = !need;
  if (need) {
    $('contactValLabel').textContent = VAL_LABEL[k][0];
    $('f-contactVal').placeholder = VAL_LABEL[k][1];
    $('f-contactVal').type = k === 'line' ? 'url' : k === 'facetime' ? 'text' : 'tel';
    if (document.activeElement !== $('f-contactVal')) $('f-contactVal').value = c.v || '';
  }
  $('contactFoot').textContent = k === 'line'
    ? (c && c.v ? '按下去會打開他的 LINE 個人頁，再按「聊天」。' : 'LINE 不能直接跳到某個聊天室：按下去會打開「分享給…」，訊息先幫你打好（例如「在嗎？看到你那邊 21:24」），點他、傳送就好。填了他的個人連結，會改成打開他的個人頁。')
    : '首頁底下的按鈕會直接打開這個 App。他在睡或在忙時，按鈕上會先多一行小字。';
}
export function wireDock() {
  // ♥ 想你：一點就送，不用打字；按鈕跳一下，知道送出去了
  $('ping').onclick = async () => {
    const b = $('ping');
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    if (!(await patchMe({ ping: true }))) { toast(ctx.lastError); return; }
    const p = ctx.state.people[me];
    toast(`已傳送 ${pingLabel({ ...p, pingN: 1 })}${p.pingN > 1 ? `（今天第 ${p.pingN} 次）` : ''}`);
  };
  $('contact').onclick = () => {
    const url = contactLink();
    if (!url) { hooks.openSettings('contact'); return; }
    openContact(url);
  };
  // 設定 → 聯絡：選方式；要號碼的（WhatsApp、FaceTime、電話）再填號碼
  segmented($('contactKind'), CONTACT_KINDS, '', k => {
    const c = contactOf();
    saveContact({ k, v: c && c.v || '' });
    fillContact(); drawDock();
    if (VAL_LABEL[k] && !VAL_LABEL[k][2]) setTimeout(() => $('f-contactVal').focus(), 30);
  });
  $('contactKind').querySelectorAll('button').forEach((b, i) => { b.dataset.k = Object.keys(CONTACT_KINDS)[i]; });
  $('f-contactVal').addEventListener('change', () => {
    const c = contactOf(); if (!c) return;
    const next = { k: c.k, v: $('f-contactVal').value.trim() };
    saveContact(next);
    const err = contactError(next.k, next.v), bad = !!err;
    $('err-contact').hidden = !bad;
    $('err-contact').textContent = err;
    fillContact(); drawDock();
    if (!bad && next.v) toast('已存在這支手機');
  });
}
