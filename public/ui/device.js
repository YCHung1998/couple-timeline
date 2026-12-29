// 管理憑證只送到同源 API。邀請網址與一般分享網址永遠不帶憑證。
import { $, room, me, ctx } from './ctx.js';
import { tr, getLang, isAndroid } from '../core.mjs';
const slot = id => 'device:' + id + ':' + me;
export function deviceKey() {
  try { return localStorage.getItem(slot(room)) || ''; } catch { return ''; }
}
const root = '/api/rooms/' + room;
// 第一次打開就先產生裝置憑證（還沒綁定）：伺服器才分得出「自己第一次打開」和「別的裝置」（#29）
export function ensureDeviceKey() {
  if (!/^https?:$/.test(location.protocol) || deviceKey()) return;
  try {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    localStorage.setItem(slot(room), Array.from(bytes, n => n.toString(16).padStart(2,'0')).join(''));
  } catch {}
}
let bound = false;
const timeText = t => new Date(t).toLocaleString(getLang(), { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
const WAIT = 24 * 3600000;        // 等對方確認 24 小時（跟 src/lifecycle.js 的 CONFIRM_WAIT 一樣）
let info = {};
const goLink = () => { $('gear').click(); document.querySelector('[data-go=link]').click(); };
export function roomInfo(data) {
  info = { ...info, ...data };
  const partnerBound = data.bound ? data.bound[1 - me] : true;
  if (data.pending === 0 || data.pending === 1) {
    const mine = data.pending === me, late = mine && Date.now() - data.pendingAt >= WAIT;
    $('rotation').hidden = false;
    $('rotation').textContent = mine ? (late ? tr('對方 24 小時都沒確認，可以到設定直接換新連結') : tr('等待對方確認')) : tr('對方想換新連結，請到設定確認。');
    $('rotate').textContent = mine ? (late ? tr('直接換新連結') : tr('等待對方確認（{time} 後可以直接換）', { time: timeText(data.pendingAt + WAIT) })) : tr('確認換新連結');
    $('rotation').onclick = goLink;
  } else if (data.bound) $('rotate').textContent = partnerBound ? tr('換新連結') : tr('重新產生邀請連結');
  if (data.renewed) $('managementInfo').textContent = tr('已延長保留期限 180 天');
  if (data.soon) $('renewed').hidden = false;
  if (data.expires) $('keepUntil').textContent = tr('保留到 {date}。你們任何一個人打開網頁、或小工具更新，就會再保留 180 天。', { date: dateText(data.expires) });
  if (data.seen) {
    const kinds = { widget: tr('小工具'), iphone: 'iPhone', android: 'Android', mac: 'Mac', windows: 'Windows', other: tr('其他裝置') };
    $('seenInfo').hidden = !data.seen.length;
    $('seenInfo').textContent = tr('沒有綁定的裝置最近打開過：{list}。如果不是你們自己（例如還沒重貼程式的舊小工具、還沒綁定的新手機），請換新連結。', { list: data.seen.map(x => timeText(x.at) + ' ' + kinds[x.kind]).join(tr('、')) });
  }
}
const dateText = t => new Date(t).toLocaleDateString(getLang(), { year: 'numeric', month: '2-digit', day: '2-digit' });
// 資料已刪除、還在 30 天封存期（#30）：這支綁定過的手機可以恢復或永久刪除
let archivedShown = false;
function showArchived(until) {
  if (archivedShown) return;
  archivedShown = true;
  if (!$('sheet')?.hidden) $('close')?.click();      // 設定頁開著的話先關掉，不然會擋住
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
    for (const prefix of ['device','contact','seen','events','legend','push','recovery']) {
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
  if (!r.ok) throw Error(r.status === 409 ? tr('等待對方綁定裝置') : r.status === 403 ? tr('這支裝置沒有管理權限') : tr('沒有設定成功'));
  return data;
}
const recoverySlot = () => 'recovery:' + room + ':' + me;
function showRecovery(code) {
  if (code) try { localStorage.setItem(recoverySlot(), code); } catch {}
  let saved = '';
  try { saved = localStorage.getItem(recoverySlot()) || ''; } catch {}
  $('recoveryBox').hidden = !saved;
  $('recoveryCode').textContent = saved;
}
// 小工具的一次性配對碼：iOS 剪貼簿要在點擊當下寫入，所以先拿好（#29）
let pair = null;
export const pairToken = () => pair;
export async function refreshPair() {
  pair = null;
  try { pair = (await control('pair')).pair || ''; } catch { pair = ''; }
}
function afterBind(data) {
  bound = true;
  $('management').hidden = false;
  $('rebindBox').hidden = true;
  $('unbound').hidden = true;
  $('managementInfo').textContent ||= tr('這支手機已綁定');
  showRecovery(data.recovery);
  refreshPair();
  setupPush().catch(() => {});
}
export async function bindDevice() {
  if (!/^https?:$/.test(location.protocol) || bound) return;
  try {
    ensureDeviceKey();
    afterBind(await control('bind'));
  } catch {
    // 這一格已經有別支手機綁定：多半是換了手機，請對方核可或用恢復碼
    pair = '';
    const name = ctx.state?.people[1 - me]?.name || tr('對方');
    $('managementInfo').textContent = tr('這支裝置沒有管理權限');
    $('rebindText').textContent = tr('這支手機還沒綁定。請{name}在設定 →「我的連結」按「允許對方的新裝置」，再輸入對方看到的 6 位數；兩個人都換了手機的話，輸入恢復碼。', { name });
    $('rebindBox').hidden = false;
    $('unbound').hidden = false;
    $('unbound').onclick = goLink;
  }
}
export function wireManagement() {
  $('rebindGo').onclick = async () => {
    const value = $('rebindCode').value.trim();
    if (!value) return;
    try { afterBind(await control('bind', /^\d{6}$/.test(value.replace(/\s/g, '')) ? { code: value.replace(/\s/g, '') } : { recovery: value })); $('rebindCode').value = ''; $('managementInfo').textContent = tr('這支手機已綁定'); }
    catch { $('managementInfo').textContent = tr('碼不對或已經過期，請對方再按一次「允許對方的新裝置」'); }
  };
  $('approveDevice').onclick = async () => {
    if (!confirm(tr('對方換了手機嗎？按「確定」會產生一組 6 位數，10 分鐘內有效。只給對方本人，對方輸入後，舊手機就不能再管理。'))) return;
    try { const { code } = await control('approve'); $('managementInfo').textContent = tr('請對方在新手機輸入 {code}（10 分鐘內有效）', { code }); }
    catch (e) { $('managementInfo').textContent = e.message; }
  };
  $('newRecovery').onclick = async () => {
    if (!confirm(tr('產生新的恢復碼？舊的恢復碼會失效。'))) return;
    try { showRecovery((await control('recovery')).recovery); }
    catch (e) { $('managementInfo').textContent = e.message; }
  };
  $('copyRecovery').onclick = () => navigator.clipboard?.writeText($('recoveryCode').textContent).then(() => { $('managementInfo').textContent = tr('已複製恢復碼'); }, () => {});
  $('recoverySaved').onclick = () => {
    if (!confirm(tr('確定存好了嗎？這支手機之後不會再顯示這組恢復碼。'))) return;
    try { localStorage.removeItem(recoverySlot()); } catch {}
    showRecovery();
  };
  $('revokeWidgets').onclick = async () => {
    if (!confirm(tr('撤銷你的小工具憑證？小工具照樣能顯示，但換新連結後不會自己轉過去，要重新複製程式貼上。'))) return;
    try { await control('revokeWidgets'); $('managementInfo').textContent = tr('已撤銷，要的話請重新複製小工具程式'); refreshPair(); }
    catch (e) { $('managementInfo').textContent = e.message; }
  };
  $('rotate').onclick = async () => {
    const partnerBound = info.bound ? info.bound[1 - me] : true;
    const late = info.pending === me && Date.now() - info.pendingAt >= WAIT;
    const question = !partnerBound ? tr('重新產生邀請連結？舊的邀請連結會立刻失效，你的連結也會換新。')
      : late ? tr('對方 24 小時都沒確認。直接換新連結？對方下次打開會自動轉到新連結。')
      : tr('換新連結？對方確認後原連結就會失效；對方 24 小時都沒確認的話，你可以直接換。');
    if (!confirm(question)) return;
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
