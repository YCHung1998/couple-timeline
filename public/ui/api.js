// 同步：跟 Worker 的 API（讀、寫自己、寫共用），寫入失敗時把錯誤變成一句人看得懂的話（ctx.lastError）。
import { deviceKey, roomInfo, leaveRoom } from './device.js';
import { friendlyError, tr } from '../core.mjs';
import { $, room, me, ctx, hooks } from './ctx.js';

let lastOk = 0;

// ───────────────────────── API ─────────────────────────
export async function api(method, path, body) {
  const r = await fetch(path, { method, headers: body ? { 'content-type': 'application/json' } : (deviceKey() ? { 'X-Device-Key': deviceKey() } : {}), body: body ? JSON.stringify(body) : undefined });
  const data = await r.json().catch(() => ({}));
  if (r.status === 410) leaveRoom(data.room, data);
  if (r.ok) roomInfo(data);
  if (!r.ok) throw new Error((data.errors || [r.statusText]).join(tr('；')));
  return data;
}
export function accept(next, data) {
  if (data) roomInfo(data);
  if (!ctx.state || next.version >= ctx.state.version) { ctx.state = next; hooks.fillSettings(); }   // 慢回來的舊版本不要蓋掉新的
  lastOk = Date.now();
  $('sync').hidden = true;
  hooks.checkNewMessage();
  hooks.checkPartnerEvents();
  hooks.markSeen();
  hooks.draw();
}
// 每個寫入都回傳成功與否：失敗時不顯示「已同步」，由呼叫的地方把錯誤寫在欄位旁邊（ctx.lastError＝給人看的一句話）
const guard = fn => async (...a) => {
  try { accept(await fn(...a)); ctx.lastError = ''; return true; }
  catch (e) { ctx.lastError = friendlyError(e.message); showSyncError(e); return false; }
};
export const pull = guard(async () => (await api('GET', `/api/rooms/${room}`)).state);
export const patchMe = guard(async patch => (await api('PATCH', `/api/rooms/${room}/people/${me}`, patch)).state);
export const patchShared = guard(async patch => (await api('PATCH', `/api/rooms/${room}/shared`, patch)).state);
const offline = m => /Failed to fetch|NetworkError|Load failed|network/i.test(m);
function showSyncError(e) {
  if (lastOk && !offline(e.message)) return;      // 欄位錯誤（400）不是離線：交給欄位旁的錯誤字
  const el = $('sync');
  el.textContent = lastOk ? tr('離線 · 上次 {time}', { time: new Date(lastOk).toTimeString().slice(0, 5) }) : tr('連不上：{err}', { err: e.message });
  el.title = e.message;
  el.hidden = false;
}
