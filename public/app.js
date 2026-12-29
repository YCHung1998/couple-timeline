// 前端入口：讀網址上的 room / me，跟 Worker 同步狀態，每秒重畫時間軸。各部分在 public/ui/*.js。
import { inAppBrowser, isAndroid, tr } from './core.mjs';
import { bindDevice, wireManagement, ensureDeviceKey } from './ui/device.js';
import { VERSION } from './version.mjs';
import { $, room, me, deviceTz, POLL_MS, ctx, hooks } from './ui/ctx.js';
import { liveSync } from './ui/live.js';
import { api, pull, accept } from './ui/api.js';
import { onboarding, needsOnboarding, checkNewMessage, checkPartnerEvents, markSeen } from './ui/fx.js';
import { draw, wireTzMove, autoLegend, wireLegend, wireToday } from './ui/home.js';
import { wireDock, fillContact } from './ui/compose.js';
import { wireTonight } from './ui/status.js';
import { fillSettings, wireSettings, wireShare } from './ui/settings.js';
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
  // 安裝入口固定為 /，只在獨立視窗恢復這支手機上次成功打開的房間。
  if (!room && location.search === '?expired=1') { $('setup').hidden = false; $('setupErr').textContent = tr('連結已失效'); }
  // 點通知進來（?open=1）也一樣：Android 的推播在一般瀏覽器分頁也收得到
  if (!room && ((!location.search && (navigator.standalone || matchMedia('(display-mode: standalone)').matches)) || location.search === '?open=1')) {
    let last;
    try { last = localStorage.getItem('ourtime:last'); } catch {}
    if (/^\?room=[A-Za-z0-9_-]{20,40}&me=[01]$/.test(last || '')) { location.replace('/' + last); return; }
  }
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
  $('inapp').hidden = !inAppBrowser(navigator.userAgent) || !$('android').hidden;   // Android 已有平台提示
  initTimePickers();
  wireDock(); wireShare(); wireTonight(); wireHelp(); wireLegend(); wireTzMove();
  const settings = wireSettings();
  hooks.openSettings = page => { settings(true); if (page) settings.go(page); };   // 「聯絡」還沒設定時直接打開那一頁
  wireToday(); wireManagement();
  if (me === 1) $('share').hidden = true;                    // 對方那邊不需要「邀請對方」
  // 新手引導要在第一次「接受」同步資料之前就打開：不然會先播對方的特效、先回報已看到
  let first = null;
  ensureDeviceKey();
  try { first = (await api('GET', `/api/rooms/${room}`)).state; } catch {}
  if (first && needsOnboarding(first.people[me])) { ctx.state = first; fillAll(); onboard(); }
  await pull();
  if (!ctx.state) return;
  if (location.protocol === 'https:' || location.protocol === 'http:') {
    try { localStorage.setItem('ourtime:last', '?room=' + room + '&me=' + me); } catch {}
  }
  if (!onboarding()) { autoLegend(); bindDevice(); }
  setInterval(draw, 1000);
  const stream = /^https?:$/.test(location.protocol) ? location.origin.replace(/^http/, 'ws') + '/api/rooms/' + room : null;
  liveSync(stream, pull, accept, POLL_MS);
}
start();
