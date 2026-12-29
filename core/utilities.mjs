// ───────────────────────── 網頁用的小工具函式（第 6 輪；純函式，node --test 測得到） ─────────────────────────
/** 字數上限（伺服器算 code point）：一個一個「看起來的字」加進去，超過 n 個 code point 就停——國旗、組合 emoji 不會剩半個 */
export function clampCp(s, n) {
  let out = '', used = 0;
  for (const g of graphemes(s)) { const k = [...g].length; if (used + k > n) break; out += g; used += k; }
  return out;
}
/** 去掉結尾落單的半個國旗（只有一個區域指示符）：送出前用 */
export function dropDangling(s) {
  const g = graphemes(s), last = g[g.length - 1];
  return last && [...last].length === 1 && isRI(last.codePointAt(0)) ? g.slice(0, -1).join('') : String(s);
}
/** 伺服器回的錯誤 → 給人看的一句話（找不到對應的就原樣顯示） */
export function friendlyError(msg) {
  const m = String(msg || '');
  if (/name/.test(m)) return tr('名字不能空白，最多 20 個字');
  if (/入睡和起床時間不能一樣/.test(m)) return tr('入睡和起床時間不能一樣');
  if (/sleepStart|sleepEnd|sleepWeekend|sleepTonight/.test(m)) return tr('時間格式不對（入睡和起床不能一樣）');
  if (/work/.test(m)) return tr('上班時間格式不對（開始和結束不能一樣，至少選一天）');
  if (/msg/.test(m)) return tr('留言最多 60 個字');
  if (/tz/.test(m)) return tr('這個時區不能用，請從清單選');
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return tr('連不上網路，稍後再試');
  return m;
}
/** 對方加入後才能用的東西（想你、特效、一鍵狀態）：對方還沒加入時，送了他也收不到 */
export const partnerJoined = (state, me) => !!(state && state.people[1 - me] && state.people[1 - me].tz);

// ───────────────────────── 出差換時區（第 7 輪） ─────────────────────────
/** 某時區在 t 時跟 UTC 差幾分鐘（台北 +480） */
export function tzOffset(tz, t) {
  const w = wall(tz, t);
  return Math.round((Date.UTC(w.y, w.mo - 1, w.d, w.h, w.m) - Math.floor(t / MIN) * MIN) / MIN);
}
/** 這支手機現在的時區（device）跟設定裡存的（saved）時差不一樣嗎？——人好像換地方了（出差、旅行）。
 *  同一個時差的不同城市（台北／上海）不算；任一邊認不得也不算（寧可不提醒，也不要亂提醒） */
export function tzMoved(saved, device, t) {
  if (!saved || !device || saved === device) return false;
  try { new Intl.DateTimeFormat('en-US', { timeZone: saved }); new Intl.DateTimeFormat('en-US', { timeZone: device }); } catch (e) { return false; }
  return tzOffset(saved, t) !== tzOffset(device, t);
}
