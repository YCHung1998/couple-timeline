// 管理憑證只送到同源 API。邀請網址與一般分享網址永遠不帶憑證。
import { $, room, me } from './ctx.js';
import { tr, getLang, isAndroid } from '../core.mjs';
const slot = id => 'device:' + id + ':' + me;
export function deviceKey() {
  try { return localStorage.getItem(slot(room)) || ''; } catch { return ''; }
}
const root = '/api/rooms/' + room;
let bound = false;
export function roomInfo(data) {
  if (data.pending === 0 || data.pending === 1) {
    $('rotation').hidden = false;
    $('rotation').textContent = data.pending === me ? tr('等待對方確認') : tr('對方想換新連結，請到設定確認。');
    $('rotate').textContent = data.pending === me ? tr('等待對方確認') : tr('確認換新連結');
    $('rotation').onclick = () => { $('gear').click(); document.querySelector('[data-go=link]').click(); };
  }
  if (data.renewed) $('managementInfo').textContent = tr('已延長保留期限 180 天');
  if (data.soon) $('renewed').hidden = false;
  if (data.expires) $('keepUntil').textContent = tr('保留到 {date}。你們任何一個人打開網頁、或小工具更新，就會再保留 180 天。', { date: dateText(data.expires) });
}
const dateText = t => new Date(t).toLocaleDateString(getLang(), { year: 'numeric', month: '2-digit', day: '2-digit' });
// 資料已刪除、還在 30 天封存期（#30）：這支綁定過的手機可以恢復或永久刪除
let archivedShown = false;
function showArchived(until) {
  if (archivedShown) return;
  archivedShown = true;
  $('home').hidden = true;
  $('setup').hidden = false;
  for (const el of $('setup').children) if (!/^(H1|SECTION)$/.test(el.tagName) && el.id !== 'archivedBox' && el.id !== 'setupErr') el.hidden = true;
  $('archivedBox').hidden = false;
  $('archivedText').textContent = tr('你們的資料已刪除。{date} 前可以恢復，之後才會真的刪除。', { date: dateText(until) });
  $('restoreRoom').onclick = async () => {
    try { if ((await control('restore')).restored) location.reload(); }
    catch (e) { $('setupErr').textContent = e.message; }
  };
  $('purgeRoom').onclick = purgeNow;
}
async function purgeNow() {
  if (!confirm(tr('立刻永久刪除兩人的資料？不會保留 30 天。')) || !confirm(tr('永久刪除後無法復原，確定刪除？'))) return;
  try { if ((await control('purge')).purged) leaveRoom(); }
  catch (e) { ($('archivedBox').hidden ? $('managementInfo') : $('setupErr')).textContent = e.message; }
}
export function leaveRoom(next, info) {
  if (info?.archived && deviceKey()) { showArchived(info.archived.until); return; }
  if (next && /^[A-Za-z0-9_-]{20,40}$/.test(next) && deviceKey()) {
    for (const prefix of ['device','contact','seen','events','legend','push']) {
      const value = localStorage.getItem(prefix + ':' + room + ':' + me);
      if (value) localStorage.setItem(prefix + ':' + next + ':' + me, value);
    }
    location.replace('/?room=' + next + '&me=' + me);
    return;
  }
  if (localStorage.getItem('ourtime:last') === '?room=' + room + '&me=' + me) localStorage.removeItem('ourtime:last');
  document.body.hidden = true;
  localStorage.removeItem(slot(room));
  location.replace('/?expired=1');
}
async function control(action, extra = {}) {
  const r = await fetch(root + (action ? '/' + action : ''), {
    method: action ? 'POST' : 'DELETE',
    headers: { 'Content-Type': 'application/json', 'X-Device-Key': deviceKey() },
    body: JSON.stringify({ ...extra, me }),
  });
  const data = await r.json();
  if (r.status === 410) { leaveRoom(data.room, data); return; }
  if (!r.ok) throw Error(r.status === 409 ? tr('等待對方綁定裝置') : tr('沒有設定成功'));
  return data;
}
export async function bindDevice() {
  if (!/^https?:$/.test(location.protocol) || bound) return;
  try {
    if (!deviceKey()) {
      const bytes = crypto.getRandomValues(new Uint8Array(32));
      localStorage.setItem(slot(room), Array.from(bytes, n => n.toString(16).padStart(2,'0')).join(''));
    }
    bound = (await control('bind')).bound;
    $('management').hidden = !bound;
    $('managementInfo').textContent ||= tr('這支手機已綁定');
    if (bound) setupPush().catch(() => {});
  } catch { $('managementInfo').textContent = tr('這支裝置沒有管理權限'); }
}
export function wireManagement() {
  $('rotate').onclick = async () => {
    if (!confirm(tr('換新連結？雙方確認後原連結會失效。'))) return;
    try {
      const data = await control('rotate');
      if (data.room) leaveRoom(data.room);
      else roomInfo(data);
    } catch (e) { $('managementInfo').textContent = e.message; }
  };
  $('deleteRoom').onclick = async () => {
    if (!confirm(tr('刪除兩人的資料？30 天內可以用綁定過的手機恢復，之後才會真的刪除。'))) return;
    try { const data = await control(''); if (data?.deleted) showArchived(data.until); }
    catch (e) { $('managementInfo').textContent = e.message; }
  };
  $('purgeRoomNow').onclick = purgeNow;
}
async function setupPush() {
  if (!('serviceWorker' in navigator) || !window.PushManager || !window.Notification ||
      !(isAndroid(navigator.userAgent) || navigator.standalone || matchMedia('(display-mode: standalone)').matches)) return;
  const { key } = await (await fetch('/api/push-key')).json();
  if (!key) return;
  await navigator.serviceWorker.register('/sw.js');
  const reg = await navigator.serviceWorker.ready, button = $('webPush');
  const enabled = 'push:' + room + ':' + me;
  const set = on => { button.dataset.enabled = String(!!on); button.textContent = on ? tr('關閉網頁推播') : tr('開啟網頁推播'); };
  set(localStorage.getItem(enabled) && await reg.pushManager.getSubscription());
  button.hidden = false;
  button.onclick = async () => {
    button.disabled = true;
    try {
      if (localStorage.getItem(enabled) && button.dataset.enabled === 'true') {
        await control('unsubscribe');
        localStorage.removeItem(enabled);
        set(false);
      } else {
        const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
        await control('subscribe', { ...sub.toJSON(), lang: getLang() });
        localStorage.setItem(enabled,'1');
        set(true);
      }
    } catch { $('err-notify').hidden = false; $('err-notify').textContent = tr('沒有設定成功'); }
    finally { button.disabled = false; }
  };
}
