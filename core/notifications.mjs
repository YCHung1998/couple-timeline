// ───────────────────────── 小工具通知（第 7 輪） ─────────────────────────
// iPhone 小工具每次重畫（iOS 決定，通常 5–30 分鐘）時決定要排哪些通知；這裡是「決定」的純函式，
// 真的排程在 public/widget/main.js（Scriptable 的 Notification）；prototype 也用這個函式模擬。
export const NOTIFY_OFF = { overlap: false, overlapLead: 10, msg: false, ping: false };
export const notifyOf = p => Object.assign({}, NOTIFY_OFF, p && p.notify || {});
const NOTIFY_FRESH = 12 * H;                       // 太舊的事件（例如手機關機一整天）就不補通知了
/**
 * 決定這次要排／取消／立刻送出哪些通知。
 * state：伺服器狀態；me：自己是 0 或 1；cache：上次的紀錄（第一次給 null）；prefix：通知 id 前綴（每個房間＋人不同）
 * 回傳 { schedule: [{id, at, title, body}], remove: [id], deliver: [{id, title, body}], cache }
 * 規則：
 *  - 共同時光：下一段的開始時間減提前量；跟上次排的一樣就不重排；沒有了（或關掉）就取消。
 *  - 對方的留言／想你／一鍵狀態：比上次記下的新才送；自己做的事不通知；第一次執行只記下現況、不送（不然一裝好就跳一堆舊通知）。
 */
export function planNotifications(state, me, now, cache, prefix) {
  const out = { schedule: [], remove: [], deliver: [], cache: null };
  const view = liveState(state, now), mine = view.people[me], them = view.people[1 - me];
  const n = notifyOf(state.people[me]), c = Object.assign({ init: false, overlapAt: null, msgAt: 0, pingAt: 0, statusAt: 0 }, cache || {});
  const idOverlap = `${prefix}-overlap`;
  // ── 共同時光 ──
  let at = null, body = '';
  if (n.overlap && joined(view)) {
    const lead = (n.overlapLead || 0) * MIN;
    const w = overlapWindows(view, now, 36 * H, 6);
    const next = w.kind === 'free' ? w.list.filter(x => x.start - lead > now)[0] : null;
    if (next) {
      at = next.start - lead;
      const [a, b] = me === 0 ? [next.local[0], next.local[1]] : [next.local[1], next.local[0]];
      const head = lead ? tr('再 {n} 分鐘就是共同時光', { n: n.overlapLead }) : tr('共同時光開始了');
      body = tr('{head}（你 {me} · {name} {them}），到 {to}', { head, me: a.from, name: them.name, them: b.from, to: a.to });
    }
  }
  if (at !== c.overlapAt) {
    if (at == null) out.remove.push(idOverlap);
    else out.schedule.push({ id: idOverlap, at, title: tr('我們的時間'), body });
    c.overlapAt = at;
  }
  // ── 對方的留言、想你、一鍵狀態 ──
  const st = activeStatus(them, now);
  const ev = { msgAt: them.msg ? them.msgAt || 0 : 0, pingAt: them.pingAt || 0, statusAt: st ? st.at : 0 };
  if (c.init && them.tz) {
    const fresh = t => t > 0 && now - t < NOTIFY_FRESH;
    if (n.msg && ev.msgAt > c.msgAt && fresh(ev.msgAt))
      out.deliver.push({ id: `${prefix}-msg`, title: them.name, body: them.msg });
    if (n.ping && ev.pingAt > c.pingAt && fresh(ev.pingAt))
      out.deliver.push({ id: `${prefix}-ping`, title: tr('我們的時間'), body: tr('{name}：{status}', { name: them.name, status: pingLabel(them) }) });
    if (n.ping && st && ev.statusAt > c.statusAt && fresh(ev.statusAt))
      out.deliver.push({ id: `${prefix}-status`, title: them.name, body: tr('{status}（{time} 前）', { status: tr(STATUS_TEXT[st.k]), time: hhmm(local(tzOf(mine), st.until)) }) });
  }
  // 不管有沒有開通知都記下最新的：之後才打開通知，不會一口氣補送舊的
  c.msgAt = Math.max(c.msgAt, ev.msgAt); c.pingAt = Math.max(c.pingAt, ev.pingAt); c.statusAt = Math.max(c.statusAt, ev.statusAt);
  c.init = true;
  out.cache = c;
  return out;
}
