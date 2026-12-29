// 共用：網址參數（room / me）、這支手機的時區、localStorage 的鍵、同步下來的狀態（ctx.state），以及跨模組的掛鉤（hooks）。
// 其他模組要呼叫「上層」的函式（例如 draw、fillSettings）時走 hooks，避免互相 import 繞圈。
import { themeOf, liveState, tr, N_ } from '../core.mjs';

export const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
export const room = params.get('room');
export const me = params.get('me') === '1' ? 1 : 0;
// 從主畫面小工具點進來時網址會帶 sn（Scriptable 裡的程式名稱）、glass（小工具有沒有設定玻璃背景）：記下來，再從網址拿掉
export const WIDGET_KEY = 'ourtime:widget';
try {
  if (params.has('sn') || params.has('glass')) {
    const prev = JSON.parse(localStorage.getItem(WIDGET_KEY) || '{}');
    localStorage.setItem(WIDGET_KEY, JSON.stringify({ ...prev, sn: params.get('sn') || prev.sn || '', glass: params.get('glass') === '1', at: Date.now() }));
    const u = new URL(location.href); u.searchParams.delete('sn'); u.searchParams.delete('glass'); history.replaceState(null, '', u);
  }
} catch {}
export const widgetInfo = () => { try { return JSON.parse(localStorage.getItem(WIDGET_KEY) || 'null'); } catch { return null; } };
export const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
export const POLL_MS = 15e3;
export const SEEN_KEY = `seen:${room}:${me}`;          // 這支手機看過對方哪一則（msgAt）
export const EV_KEY = `events:${room}:${me}`;          // 這支手機看過對方哪一次狀態／想你／勿擾（只為了不重播特效）
// 專注模式網址要給 iOS 捷徑用：一律是完整網址（prototype 在 srcdoc 裡沒有 origin，就用正式站）
export const ORIGIN = location.origin && location.origin !== 'null' ? location.origin : 'https://couple-timeline.yicheng-self.workers.dev';

// 訊息特效（參考 iOS 18「訊息」的文字特效）；鍵值要跟 src/state.js 的 MSG_FX 一致
export const FX = { glow: N_('發光'), bloom: N_('綻放'), ripple: N_('漣漪'), bounce: N_('跳動'), type: N_('打字'), hearts: N_('愛心') };
export const WIDGET_HINT = N_('已同步，小工具稍後跟上');
export const HINT_KEY = `hint:msg:${room}:${me}`;     // 第一則留言下面註明一次「不會推播」（存那一則的 msgAt）
export const MSG_MAX = 60;
export const NAME_MAX = 20;              // 跟伺服器一樣算 code point；截的時候不切開 emoji
export const ctx = { state: null, lastError: '' };   // 同步下來的狀態、最近一次寫入失敗的原因
export const hooks = {};                       // draw、fillSettings 等由 app.js 掛上
export const HEART_C = () => themeOf(ctx.state && ctx.state.people[me]).heart;
export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// 畫面用的狀態：還沒加入的人不顯示訊息／想你／狀態；超過一天沒更新的行事曆不算（跟小工具同一套，core.liveState）
export const view = () => liveState(ctx.state, Date.now());

export const escHtml = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const addMin = (hm, n) => { const [h, m] = hm.split(':').map(Number), t = ((h * 60 + m + n) % 1440 + 1440) % 1440; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };

// 首頁位置（#15）：靠上（預設）／置中（合夥人的版面節奏）。只存在這支手機（localStorage），不影響小工具
export const HOME_ALIGN = { top: N_('靠上'), center: N_('置中') };
const HOME_KEY = 'homeAlign';
export const homeAlign = () => { try { return localStorage.getItem(HOME_KEY) === 'center' ? 'center' : 'top'; } catch { return 'top'; } };
export const setHomeAlign = k => { try { if (k === 'center') localStorage.setItem(HOME_KEY, k); else localStorage.removeItem(HOME_KEY); } catch {} };
