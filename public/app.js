// 前端入口：讀網址上的 room / me，跟 Worker 同步狀態，每秒重畫時間軸。各部分在 public/ui/*.js。
import { inAppBrowser, isAndroid, tr } from './core.mjs';
import { VERSION } from './version.mjs';
import { $, room, me, deviceTz, POLL_MS, ctx, hooks, widgetInfo } from './ui/ctx.js';
import { api, pull } from './ui/api.js';
import { onboarding, needsOnboarding, checkNewMessage, checkPartnerEvents, markSeen } from './ui/fx.js';
import { draw, wireTzMove, autoLegend, wireLegend, wireToday } from './ui/home.js';
import { wireDock, fillContact } from './ui/compose.js';
import { wireTonight } from './ui/status.js';
import { fillSettings, wireSettings, wireShare, openGlassSetup } from './ui/settings.js';
import { wireHelp } from './ui/help.js';
import { onboard } from './ui/onboarding.js';
import { initTimePickers } from './ui/timepick.js';
import { initLocale } from './ui/i18n.js';

// 下層模組要呼叫的上層函式（同步完要重畫、重填設定、補播特效）
const fillAll = () => { fillSettings(); fillContact(); };
Object.assign(hooks, { draw, fillSettings: fillAll, checkNewMessage, checkPartnerEvents, markSeen });

// ───────────────────────── 啟動 ─────────────────────────
async function start() {
  await initLocale();                                         // 先載入語言：之後畫的每個字都用 tr()
  for (const el of document.querySelectorAll('.ver')) el.textContent = `v${VERSION}`;
  if (!room) {
    $('setup').hidden = false;
    $('create').onclick = async () => {
      try {
        const { room } = await api('POST', '/api/rooms', { tz: deviceTz });
        location.href = `/?room=${room}&me=0`;
      } catch (e) { $('setupErr').textContent = tr('建立失敗：') + e.message; }
    };
    return;
  }
  $('home').hidden = false;
  $('android').hidden = !isAndroid(navigator.userAgent);
  $('inapp').hidden = !inAppBrowser(navigator.userAgent) || !$('android').hidden;   // Android 只顯示「只支援 iPhone」那一則
  // 從小工具點進來、小工具還沒設定玻璃背景：提醒一次（按「不用了」或設定過就不再出現）
  const wi = widgetInfo(), TIP_KEY = 'ourtime:glassTip';
  $('glassTip').hidden = !wi || wi.glass || !!localStorage.getItem(TIP_KEY) || !$('inapp').hidden;
  $('glassTipGo').onclick = () => { localStorage.setItem(TIP_KEY, 'go'); $('glassTip').hidden = true; openGlassSetup(); };
  $('glassTipNo').onclick = () => { localStorage.setItem(TIP_KEY, 'no'); $('glassTip').hidden = true; };
  initTimePickers();
  wireDock(); wireShare(); wireTonight(); wireHelp(); wireLegend(); wireTzMove();
  const settings = wireSettings();
  hooks.openSettings = page => { settings(true); if (page) settings.go(page); };   // 「聯絡」還沒設定時直接打開那一頁
  wireToday();
  if (me === 1) $('share').hidden = true;                    // 對方那邊不需要「邀請對方」
  // 新手引導要在第一次「接受」同步資料之前就打開：不然會先播對方的特效、先回報已看到
  let first = null;
  try { first = (await api('GET', `/api/rooms/${room}`)).state; } catch {}
  if (first && needsOnboarding(first.people[me])) { ctx.state = first; fillAll(); onboard(); }
  await pull();
  if (!ctx.state) return;
  if (!onboarding()) autoLegend();
  setInterval(draw, 1000);
  setInterval(() => { if (document.visibilityState === 'visible') pull(); }, POLL_MS);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pull(); });
}
start();
