// 時區選擇頁（可搜尋；設定頁用時直接存，新手引導用時交給 callback）。
import { cjkSpace, tr } from '../core.mjs';
import { zoneInfo, zoneList, searchZones } from '../tzpick.mjs';
import { $, me, deviceTz, ctx, hooks, escHtml } from './ctx.js';
import { patchMe } from './api.js';
import { openModal, closeModal, fieldErr, toast } from './a11y.js';

// 設定頁的時區格：國旗＋城市＋UTC±N
export function fillTz() {
  const z = zoneInfo(ctx.state.people[me].tz || deviceTz);
  $('tzflag').textContent = z.flag;
  $('tzname').textContent = z.city;
  $('tzutc').textContent = z.label;
  $('tzbtn').title = `${z.title}（${z.id}）`;
}
// ───────────────────────── 時區選擇頁（可搜尋） ─────────────────────────
// 沒搜尋時：最上面一組「常用」（目前所在地＝這支手機、對方的時區），下面才是全部（照 UTC 偏移排）
// 設定頁用（選了直接存）；新手引導用 openTzPicker(onPick, 目前值)（選了交給 onPick，不存）
let openFn = () => {};
export const openTzPicker = (cb, cur) => openFn(cb, cur);
export function wireTzPicker() {
  let list = null, onPick = null, current = null;
  const row = (z, cur, hint = '') =>
    `<button type="button" class="cell tzrow" role="option" data-id="${z.id}" aria-selected="${z.id === cur}">` +
    `<span class="flag">${z.flag}</span><span><div class="t1">${escHtml(z.title)}${hint ? `<span class="hint">${escHtml(hint)}</span>` : ''}</div>` +
    `<div class="t2">${z.id.replace(/_/g, ' ')}</div></span><span class="utc">${z.label}</span><svg class="chk"><use href="#i-check"/></svg></button>`;
  const render = () => {
    const cur = current || ctx.state.people[me].tz || deviceTz, q = $('tzq').value;
    const hits = searchZones(list, q);
    let html = '';
    if (!q.trim()) {
      const them = ctx.state.people[1 - me];
      // 第一列＝目前設定的（打 ✓），接著是這支手機的所在地、對方的時區（重複的只列一次）
      const top = [[cur, tr('目前設定')], [deviceTz, tr('目前所在地')], [them.tz, cjkSpace(tr('{name}的時區', { name: them.name }))]].filter(([id], i, a) => id && a.findIndex(x => x[0] === id) === i);
      const tops = top.map(([id, h]) => { const z = list.find(x => x.id === id); return z ? row(z, cur, h) : ''; }).join('');
      if (tops) html += `<h3 class="group-header">${tr('常用')}</h3><div class="group">${tops}</div><h3 class="group-header">${tr('全部（依 UTC 時差）')}</h3>`;
    }
    if (hits.length) html += `<div class="group">${hits.map(z => row(z, cur, q.trim() && z.id === deviceTz ? tr('這支手機') : '')).join('')}</div>`;
    $('tzlist').innerHTML = html;
    $('tzempty').hidden = !!hits.length;
    $('tzempty').textContent = tr('找不到「{q}」。可以試試國家、城市（中英文都可以）或「UTC+8」。', { q: q.trim() });
  };
  const open = (cb = null, cur = null) => {
    onPick = cb; current = cur;
    list = zoneList(Date.now(), [cur || ctx.state.people[me].tz, deviceTz, ctx.state.people[1 - me].tz]);   // 每次打開重算：UTC 偏移會隨夏令時間變
    $('tzq').value = '';
    render();
    openModal($('tzsheet'), $('tzq'));
    $('tzsheet').scrollTop = 0;
  };
  $('tzbtn').onclick = () => open();
  openFn = (cb, cur) => open(cb, cur);
  $('tzcancel').onclick = () => closeModal($('tzsheet'));
  $('tzq').addEventListener('input', () => { render(); $('tzsheet').scrollTop = 0; });
  $('tzlist').addEventListener('click', async e => {
    const b = e.target.closest('.tzrow');
    if (!b) return;
    closeModal($('tzsheet'));
    if (onPick) { onPick(b.dataset.id); return; }
    const prev = ctx.state.people[me].tz;
    ctx.state.people[me].tz = b.dataset.id; fillTz(); hooks.draw();
    // 在設定裡改時區＝搬家：平常住的時區（homeTz）一起改（出差請用首頁的「更新時區」提示，只改 tz）
    if (!(await patchMe({ tz: b.dataset.id, homeTz: b.dataset.id }))) { ctx.state.people[me].tz = prev; fillTz(); fieldErr('err-me', ctx.lastError); return; }
    fieldErr('err-me', '');
    const z = zoneInfo(b.dataset.id);
    toast(tr('已改成 {flag} {city}（{utc}）', { flag: z.flag, city: z.city, utc: z.label }));
  });
}
