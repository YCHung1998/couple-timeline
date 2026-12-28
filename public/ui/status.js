// 「今晚晚睡…」（設定 → 我 → 作息）。精簡版拿掉了一鍵狀態（＋），要說「晚點回」請直接用 LINE。
import { tonightInfo, tonightKey, tr } from '../core.mjs';
import { $, me, deviceTz, ctx, addMin } from './ctx.js';
import { patchMe } from './api.js';
import { toast } from './a11y.js';

// 「今晚晚睡…」：只改今晚的入睡／起床時間，明天自動恢復（夜晚日期＝凌晨 5 點前算前一晚）

export function wireTonight() {
  const form = $('tonightForm');
  const fill = () => {
    const p = ctx.state.people[me], ti = tonightInfo(p, Date.now());
    $('f-tnStart').value = ti ? ti.start : addMin(p.sleepStart, 60);
    $('f-tnEnd').value = ti ? ti.end : p.sleepEnd;
    $('tonightClear').hidden = !ti;
    $('tonightHint').textContent = ti ? tr('目前：今晚 {start} 睡、{end} 起（平常 {ns}–{ne}）', { start: ti.start, end: ti.end, ns: ti.normal.start, ne: ti.normal.end }) : tr('對方的時間軸和共同時光會跟著改；明天就恢復平常的作息。');
  };
  $('tonightBtn').onclick = () => { const v = form.hidden; form.hidden = !v; $('tonightBtn').setAttribute('aria-expanded', String(v)); if (v) fill(); };
  $('tonightSet').onclick = async () => {
    const start = $('f-tnStart').value, end = $('f-tnEnd').value;
    if (!start || !end) { $('tonightHint').textContent = tr('請選入睡和起床時間'); return; }
    if (start === end) { $('tonightHint').textContent = tr('入睡和起床時間不能一樣'); return; }
    const p = ctx.state.people[me];
    if (!(await patchMe({ sleepTonight: { start, end, date: tonightKey(p.tz || deviceTz, Date.now()) } }))) { $('tonightHint').textContent = ctx.lastError; return; }
    form.hidden = true;
    toast(tr('今晚改成 {start} 睡、{end} 起', { start, end }));
  };
  $('tonightClear').onclick = async () => { if (await patchMe({ sleepTonight: null })) { form.hidden = true; toast(tr('已恢復平常作息')); } };
}
