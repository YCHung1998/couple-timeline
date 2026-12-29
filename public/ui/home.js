// 首頁：時間軸卡片（renderWidget）、動態（♥、勿擾、出差）、接下來的共同時光、圖例、出差換時區提示、底部 ♥＋聯絡。
// 精簡版（v1.1.0-dev.11）：不在這裡聊天——留言、特效、長按回應、已看到、一鍵狀態、加到行事曆都拿掉了，聊天交給 LINE。
import { renderWidget, themeOf, overlapWindows, durZh, personStatus, tonightInfo, tzMoved, boardEvents, cjkSpace, travelCity, tr, N_ } from '../core.mjs';
import { zoneInfo } from '../tzpick.mjs';
import { $, room, me, ctx, view, escHtml, deviceTz } from './ctx.js';
import { drawDock } from './compose.js';
import { patchMe } from './api.js';
import { toast, crossfade, modals } from './a11y.js';
import { fillTz } from './tzsheet.js';

// ───────────────────────── 主畫面 ─────────────────────────

let boardHtml = '';
// 動態：置中的一兩行（core.boardEvents）——最新一次的 ♥（「Blaire 傳了 ♥ 早安 · 3 分鐘前」）、對方開了勿擾、出差換時區。
// 沒有留言泡泡：要說話請用 LINE（底部的「聯絡」）
const heartify = t => escHtml(t).replace('♥', '<b class="hc">♥</b>');
function drawBoard(now) {
  const html = boardEvents(ctx.state, me, now).filter(e => e.k !== 'status').map(e => `<p class="sysline sys-${e.k}">${heartify(e.text)}</p>`).join('');
  if (html === boardHtml) return;                  // 內容沒變就不重建
  $('board').innerHTML = boardHtml = html;
}

// 風格整頁套用：頁面底色、卡片、格子都跟著風格（不是只換小工具卡片）
function applyTheme(th) {
  const root = document.documentElement;
  root.dataset.page = th.page;
  if (applyTheme.key === th.name) return;
  applyTheme.key = th.name;
  for (const [k, v] of [['--card', th.bg], ['--bg', th.pageBg], ['--bg2', th.surface], ['--bg3', th.surface2], ['--heart', th.heart], ['--go', th.go], ['--focus', th.focus],
    ['--busyc', th.busy], ['--quick', th.quick], ['--freec', th.free]])
    root.style.setProperty(k, v);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', th.pageBg);
}
export function draw() {
  if (!ctx.state) return;
  const now = Date.now();
  applyTheme(themeOf(ctx.state.people[me]));
  { // 背景柔光用兩人的代表色（毛玻璃才透得出顏色）
    const th = themeOf(ctx.state.people[me]), P = ctx.state.people, rs = document.documentElement.style;
    rs.setProperty('--a0', (P[me] && P[me].awake) || th.palette[me].awake);
    rs.setProperty('--a1', (P[1 - me] && P[1 - me].awake) || th.palette[1 - me].awake);
  }
  document.documentElement.style.setProperty('--phase', `${-(now % 2000) / 1000}s`);   // 每秒重畫時，呼吸動畫接著上一次的相位
  document.documentElement.style.setProperty('--flow', `${-(now % 3200) / 1000}s`);   // 時間軸光效：光帶 3.2 秒滑一趟、極光 6.4 秒擺一次，也接著上一次的相位
  document.documentElement.style.setProperty('--flow2', `${-(now % 6400) / 1000}s`);
  // 對方的狀態（勿擾、一鍵狀態、出差）變了：狀態字 .3s 交叉淡化（不再跳全螢幕卡片）
  const them = view().people[1 - me], sk = `${personStatus(them, now).text}|${travelCity(them)}`;
  const render = () => { $('widget').innerHTML = renderWidget(ctx.state, undefined, [me, 1 - me], now); };
  if (draw.sk != null && draw.sk !== sk) crossfade(render); else render();
  draw.sk = sk;
  drawBoard(now);
  drawToday(now);
  drawDock();
  drawTzMove(now);
}
// ───────────────────────── 出差換時區 ─────────────────────────
// 這支手機的時區跟設定裡的時差不一樣（人好像到別的地方了）→ 標題下面一條提示：「更新時區」一鍵改；「不用」這組記 7 天
const TZ_DISMISS = `tzmove:${room}:${me}`, TZ_DISMISS_MS = 7 * 24 * 3600e3;
function tzDismissed(saved) {
  try { const d = JSON.parse(localStorage.getItem(TZ_DISMISS) || 'null'); return !!d && d.pair === `${saved}>${deviceTz}` && Date.now() - d.at < TZ_DISMISS_MS; }
  catch { return false; }
}
function drawTzMove(now) {
  const saved = ctx.state.people[me].tz;
  const show = !!saved && !modals.includes($('onboard')) && tzMoved(saved, deviceTz, now) && !tzDismissed(saved);
  const key = show ? `${saved}>${deviceTz}` : '';
  if (drawTzMove.key === key) return;
  drawTzMove.key = key;
  $('tzmove').hidden = !show;
  if (!show) return;
  const z = zoneInfo(deviceTz);
  $('tzmoveText').textContent = tr('你好像在 {flag} {city}（{utc}）？', { flag: z.flag, city: z.city, utc: z.label });
}
export function wireTzMove() {
  $('tzmoveYes').onclick = async () => {
    const prev = ctx.state.people[me].tz;
    // 出差：只改 tz，不動「平常住的時區」（homeTz）——對方會看到「· 倫敦」；回到家再按一次就恢復。舊房間沒有 homeTz 的，先把原本的記成平常的
    const p = ctx.state.people[me], patch = p.homeTz ? { tz: deviceTz } : { tz: deviceTz, homeTz: prev };
    if (await patchMe(patch)) { const z = zoneInfo(deviceTz); drawTzMove.key = null; draw(); fillTz(); toast(tr('已改成 {flag} {city}（{utc}）', { flag: z.flag, city: z.city, utc: z.label })); }
    else ctx.state.people[me].tz = prev;
  };
  $('tzmoveNo').onclick = () => {
    try { localStorage.setItem(TZ_DISMISS, JSON.stringify({ pair: `${ctx.state.people[me].tz}>${deviceTz}`, at: Date.now() })); } catch {}
    drawTzMove.key = null; draw();
  };
}
// ───────────────────────── 接下來的共同時光 ─────────────────────────
// 預設只列下一段（兩人各自的當地時間），其餘收成「再 N 段」；「明天」是灰色前綴
const DAYW = ['', N_('明天'), N_('後天')];
// 3 小時以上的「多久後」只說大概（「約 17 小時」），近的才精確到分鐘
const aboutZh = ms => ms >= 3 * 3600e3 ? tr('約 {h} 小時', { h: Math.round(ms / 3600e3) }) : durZh(ms);
const dayWord = d => { const w = d < 0 ? tr('昨天') : DAYW[d] ? tr(DAYW[d]) : ''; return w ? `<span class="day">${w}</span>` : ''; };
let todayHtml = '', todayOpen = false;
function drawToday(now) {
  const them = ctx.state.people[1 - me], w = overlapWindows(ctx.state, now);
  const ov = escHtml(ctx.state.overlapColor);
  let note = '', rows = '';
  if (!w.joined) note = escHtml(cjkSpace(tr('等{name}用邀請連結打開後，這裡會列出你們兩個都醒著、都沒排行程的時段。', { name: them.name })));
  else if (!w.list.length) note = tr('近兩天沒有共同時光（兩人醒著的時間沒有重疊）。可以到設定調整作息。');
  else if (w.kind === 'awake') note = tr('這兩天醒著的時間都有行程。下面是兩人都醒著、但有人排了行程的時段：');
  w.list.forEach((win, i) => {
    const [a, b] = [win.local[me], win.local[1 - me]];
    const when = win.now ? `<b class="live">${tr('進行中')}</b>` : `<b>${tr('{d}後', { d: aboutZh(win.start - now) })}</b>`;
    const left = win.now ? tr(' · 還剩 {d}', { d: durZh(win.end - now) }) : '';
    rows += `<li class="${win.now ? 'now' : ''} ${w.kind === 'awake' ? 'awake' : ''}"${i && !todayOpen ? ' hidden' : ''}><i class="bar" style="--ov:${ov}"></i><div>` +
      `<div class="t1"><span><span class="day">${tr('你')}</span>${dayWord(a.day)}${a.from}–${a.to}</span>${when}</div>` +
      `<div class="t2">${escHtml(them.name)} ${dayWord(b.day)}${b.from}–${b.to} · ${tr('共 {d}', { d: durZh(win.dur) })}${left}${w.kind === 'awake' ? tr(' · 有行程') : ''}</div></div></li>`;
  });
  const more = w.list.length > 1 ? (todayOpen ? tr('收起') : tr('再 {n} 段', { n: w.list.length - 1 })) : '';
  const invite = me === 0 && !w.joined;
  // 「今晚晚睡」：兩個人的都列出來（「Blaire 今晚改成 01:30 睡、09:00 起（平常 23:00–07:00）」）
  const tonight = [1 - me, me].map(pi => {
    const p = view().people[pi], ti = tonightInfo(p, now);
    return ti ? escHtml(cjkSpace(tr('{name}今晚改成 {start} 睡、{end} 起（平常 {ns}–{ne}）', { name: pi === me ? tr('你') : p.name, start: ti.start, end: ti.end, ns: ti.normal.start, ne: ti.normal.end }))) : '';
  }).filter(Boolean).join('<br>');
  const html = note + '|' + rows + '|' + more + '|' + invite + '|' + tonight;
  if (html === todayHtml) return;                  // 每秒重畫：內容沒變就不動 DOM
  todayHtml = html;
  $('todayNote').hidden = !note; $('todayNote').innerHTML = note;
  $('todayInvite').hidden = !invite;
  $('todayList').innerHTML = rows;
  $('todayMore').hidden = !more; $('todayMore').textContent = more; $('todayMore').setAttribute('aria-expanded', String(todayOpen));
  $('tonightLine').hidden = !tonight; $('tonightLine').innerHTML = tonight;
}

// ───────────────────────── 圖例 ─────────────────────────
// 點時間軸卡片：在卡片下面浮出三行圖例（小視窗，不把頁面往下推）；點別的地方或按 Esc 收起
// 第一週：做完新手引導後的前 3 次打開首頁，自動顯示圖例——自動的那次排在卡片下面（.inflow，把下面往下推），
// 不蓋住「接下來的共同時光」（issue #1：一打開就蓋死底下的卡片，看起來像破版）
const LEGEND_KEY = `legend:${room}:${me}`;
let setLegend = () => {};
export function autoLegend() {
  const n = +localStorage.getItem(LEGEND_KEY) || 0;
  if (n >= 3 || autoLegend.done) return;
  autoLegend.done = true;
  localStorage.setItem(LEGEND_KEY, String(n + 1));
  setTimeout(() => { setLegend(true, true); setTimeout(() => { if (!$('legend').hidden) setLegend(false); }, 6000); }, 400);   // 自己跳出來的 6 秒後收起（點時間軸可以再看）
}
export function wireLegend() {
  const set = setLegend = (v, inflow = false) => { $('legend').hidden = !v; $('legend').classList.toggle('inflow', !!(v && inflow)); $('widget').setAttribute('aria-expanded', String(v)); };
  $('widget').addEventListener('click', e => { e.stopPropagation(); set($('legend').hidden); });
  $('widget').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set($('legend').hidden); }
    if (e.key === 'Escape') set(false);
  });
  document.addEventListener('click', e => { if (!$('legend').hidden && !e.target.closest('#legend')) set(false); });
}

// 「再 N 段」展開／收起
export function wireToday() {
  $('todayMore').onclick = () => { todayOpen = !todayOpen; todayHtml = ''; drawToday(Date.now()); };
}
