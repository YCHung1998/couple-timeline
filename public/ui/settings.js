// 設定頁（兩層：首層＋子頁）：個人、對方、作息與上班、行事曆、專注模式、通知、外觀、小工具與連結。
import { deviceKey, pairToken, refreshPair } from './device.js';
import { previewFamily, BAR_FX, barFxOf, VARIANTS, THEMES, themeOf, colorsFor, calState, calStateFor, agoZh, focusOn, FOCUS_MS, graphemes, notifyOf, cjkSpace, tr, N_, LANGS } from '../core.mjs';
import { savedLang, setLang } from './i18n.js';
import { zoneInfo } from '../tzpick.mjs';
import { $, room, me, deviceTz, ORIGIN, WIDGET_HINT, NAME_MAX, ctx, hooks, reduceMotion, addMin, widgetInfo, HOME_ALIGN, homeAlign, setHomeAlign } from './ctx.js';
import { patchMe, patchShared } from './api.js';
import { segmented, openModal, closeModal, fieldErr, toast, crossfade, copy, limitInput, CLOSERS, shareInvite } from './a11y.js';
import { fillTz, wireTzPicker } from './tzsheet.js';

// ───────────────────────── 設定頁 ─────────────────────────
const PERSON_FIELDS = ['name', 'sleepStart', 'sleepEnd'];   // 時區另有選擇頁（tzpick）
const SHARED_FIELDS = ['lineColor'];                     // 現在線兩人共用；身分色、共同時光色只改自己這支手機（D3）
const COLOR_FIELDS = { awake: c => c.mine.awake, sleepColor: c => c.mine.sleepColor, overlapColor: c => c.overlap };
const dirty = new Set();       // 存失敗的欄位：保留使用者打的字，不被下一次同步蓋掉
export function fillSettings() {   // 正在編輯的欄位不要被同步覆蓋
  const p = ctx.state.people[me];
  const v = p.variant || 'A', th = p.theme || 'night';
  $('variants').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-checked', String(Object.keys(VARIANTS)[i] === v)));
  $('barfx').querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.k === barFxOf(ctx.state.people[me]))));
  $('themes').querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.id === th)));
  for (const k of PERSON_FIELDS) { const el = $('f-' + k); if (document.activeElement !== el && !dirty.has(k)) el.value = p[k] ?? deviceTz; }
  for (const k of SHARED_FIELDS) { const el = $('f-' + k); if (document.activeElement !== el) el.value = ctx.state[k]; }
  const cf = colorsFor(ctx.state, me);
  for (const [k, get] of Object.entries(COLOR_FIELDS)) { const el = $('f-' + k); if (document.activeElement !== el) el.value = get(cf); }
  fillTz();
  fillCal();
  fillFocus();
  fillSchedule();
  fillNotify();
  fillMain();
}
// ───────────────────────── 通知（小工具排的 iPhone 通知） ─────────────────────────
const LEADS = { 0: N_('準時'), 10: N_('提前 10 分'), 30: N_('提前 30 分') };
function fillNotify() {
  const n = notifyOf(ctx.state.people[me]), them = ctx.state.people[1 - me];
  for (const [id, k] of [['f-nOverlap', 'overlap'], ['f-nPing', 'ping']]) { const el = $(id); if (document.activeElement !== el) el.checked = !!n[k]; }
  $('nLead').querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.k === n.overlapLead)));
  $('nLeadRow').setAttribute('aria-disabled', String(!n.overlap));
  const who = them.tz && them.name ? them.name : tr('對方');
  $('nPingLabel').textContent = cjkSpace(tr('{name}傳 ♥', { name: who }));
  const on = ['overlap', 'ping'].filter(k => n[k]).length;   // 精簡版沒有留言，「對方留言」那一項不算
  $('notifySummary').textContent = on ? tr('已開 {n} 項', { n: on }) : tr('關閉');
}
function wireNotify() {
  const save = async patch => {
    const next = { ...notifyOf(ctx.state.people[me]), ...patch };
    if (await patchMe({ notify: next })) { fieldErr('err-notify', ''); fillNotify(); toast(tr('小工具下次更新時套用')); }
    else { fieldErr('err-notify', ctx.lastError); fillNotify(); }
  };
  segmented($('nLead'), Object.fromEntries(Object.entries(LEADS).map(([k, v]) => [k, tr(v)])), '10', k => save({ overlapLead: +k }));
  $('nLead').querySelectorAll('button').forEach((b, i) => { b.dataset.k = Object.keys(LEADS)[i]; });
  $('f-nOverlap').onchange = e => save({ overlap: e.target.checked });
  $('f-nPing').onchange = e => save({ ping: e.target.checked });
}
// 首層：個人卡（名字＋國旗城市）、對方（已加入／分享邀請連結）、行事曆與勿擾的一行摘要
function fillMain() {
  const p = ctx.state.people[me], them = ctx.state.people[1 - me], now = Date.now(), z = zoneInfo(p.tz || deviceTz);
  $('meName').textContent = p.name;
  // 每一段（城市、UTC、作息）不拆開，放不下只在「 · 」之間換行（英文「Sleeps 00:30–08:00」比中文長）
  $('meSub').replaceChildren(...[`${z.flag} ${z.city}`, z.label, tr('睡 {start}–{end}', { start: p.sleepStart, end: p.sleepEnd })].flatMap((t, i) => {
    const seg = document.createElement('span'); seg.className = 'nowrap'; seg.textContent = t;
    return i ? [' · ', seg] : [seg];
  }));
  $('meDot').style.background = colorsFor(ctx.state, me).mine.awake;
  $('meDot').textContent = graphemes(p.name || tr('我'))[0] || '';     // 頭像：名字第一個字（白、24pt）
  const joined = !!them.tz;
  $('partnerRow').hidden = !joined;
  $('partnerName').textContent = them.name;
  $('partnerState').textContent = joined ? tr('已加入 ✓') : '';
  $('copyLink').textContent = joined ? tr('再分享一次邀請連結') : tr('分享邀請連結');
  // 對方還沒加入：「分享邀請連結」排第一；加入後移到個人卡下面
  const main = $('share').parentElement;
  if (!joined && main.firstElementChild !== $('share')) main.prepend($('share'));
  else if (joined && $('meRow').closest('.group').nextElementSibling !== $('share')) $('meRow').closest('.group').after($('share'));
  $('shareHeader').textContent = joined ? tr('對方') : tr('對方還沒加入');
  const c = calState(p, now).k;
  $('calSummary').textContent = c === 'off' ? tr('未分享') : c === 'on' ? tr('已分享') : c === 'stale' ? tr('很久沒更新') : tr('等第一次上傳');
  $('focusSummary').textContent = focusOn(p, now) ? tr('勿擾中') : p.focus ? tr('已設定') : tr('未設定');
}
// 週末作息、上班時間：開關＋時間；關著的時候先填好建議值（週末晚 1 小時睡、晚 2 小時起；上班 09:00–18:00 週一到週五）
const WEEKDAYS = [N_('日'), N_('一'), N_('二'), N_('三'), N_('四'), N_('五'), N_('六')];   // 按鈕上的一個字
const WEEKDAY_FULL = [N_('星期日'), N_('星期一'), N_('星期二'), N_('星期三'), N_('星期四'), N_('星期五'), N_('星期六')];   // 讀給螢幕閱讀器（「週一」留給時間軸刻度，可以翻得很短）
const setVal = (id, v) => { const el = $(id); if (document.activeElement !== el) el.value = v; };
function fillSchedule() {
  const p = ctx.state.people[me], wk = p.sleepWeekend, wo = p.work;
  $('f-weekendOn').checked = !!wk; $('wkRows').hidden = !wk;
  setVal('f-wkStart', wk ? wk.start : addMin(p.sleepStart, 60)); setVal('f-wkEnd', wk ? wk.end : addMin(p.sleepEnd, 120));
  $('f-workOn').checked = !!wo; $('workRows').hidden = !wo;
  setVal('f-workStart', wo ? wo.start : '09:00'); setVal('f-workEnd', wo ? wo.end : '18:00');
  const days = wo ? wo.days : [1, 2, 3, 4, 5];
  $('workDays').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(days.indexOf(+b.dataset.d) >= 0)));
}

function wireSchedule() {
  const weekend = () => $('f-weekendOn').checked ? { start: $('f-wkStart').value, end: $('f-wkEnd').value } : null;
  const work = () => $('f-workOn').checked ? { start: $('f-workStart').value, end: $('f-workEnd').value,
    days: [...$('workDays').querySelectorAll('button[aria-pressed="true"]')].map(b => +b.dataset.d) } : null;
  const save = async (key, v, msg, errId) => {
    if (v && (!v.start || !v.end)) { fieldErr(errId, tr('請選開始和結束時間')); return; }
    if (v && v.start === v.end) { fieldErr(errId, key === 'work' ? tr('上班和下班時間不能一樣') : tr('入睡和起床時間不能一樣')); return; }
    if (v && v.days && !v.days.length) { fieldErr(errId, tr('至少選一天')); return; }
    if (await patchMe({ [key]: v })) { fieldErr(errId, ''); toast(msg); } else fieldErr(errId, ctx.lastError);
  };
  $('f-weekendOn').onchange = () => { $('wkRows').hidden = !$('f-weekendOn').checked; save('sleepWeekend', weekend(), weekend() ? tr('週五、週六晚上改用週末作息') : tr('週末跟平日一樣'), 'err-sleep'); };
  for (const id of ['f-wkStart', 'f-wkEnd']) $(id).onchange = () => { if ($('f-weekendOn').checked) save('sleepWeekend', weekend(), tr('已更新週末作息'), 'err-sleep'); };
  $('workDays').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<button type="button" data-d="${d}" aria-pressed="false" aria-label="${tr(WEEKDAY_FULL[d])}">${tr(WEEKDAYS[d])}</button>`).join('');
  $('workDays').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    save('work', work(), tr('已更新上班日'), 'err-work');
  };
  $('f-workOn').onchange = () => { $('workRows').hidden = !$('f-workOn').checked; save('work', work(), work() ? tr('上班時間會算在忙（斜線）') : tr('已關掉上班時間'), 'err-work'); };
  for (const id of ['f-workStart', 'f-workEnd']) $(id).onchange = () => { if ($('f-workOn').checked) save('work', work(), tr('已更新上班時間'), 'err-work'); };
}
// 專注模式：未設定／勿擾中 · N 分鐘前／已關閉 · N 分鐘前（超過 12 小時的「開」當作已自動結束）
function fillFocus() {
  const f = ctx.state.people[me].focus, now = Date.now();
  $('focusState').textContent = !f ? tr('未設定（還沒收到捷徑）')
    : f.on && now - f.at < FOCUS_MS ? tr('勿擾中 · {ago}', { ago: agoZh(now - f.at) })
    : f.on ? tr('超過 12 小時，已自動結束') : tr('已關閉 · {ago}', { ago: agoZh(now - f.at) });
}
// 行事曆：開關＋兩個人的分享狀態（未分享／等 iPhone 第一次上傳／已分享 · N 分鐘前）
function fillCal() {
  const p = ctx.state.people[me], them = ctx.state.people[1 - me], el = $('f-calShare'), now = Date.now();
  if (document.activeElement !== el) el.checked = !!p.calShare;
  $('calMine').textContent = calState(p, now).text;
  $('calPartnerName').textContent = cjkSpace(tr('{name}的', { name: them.name }));
  $('calPartner').textContent = them.tz ? calStateFor(them, now, false).text : tr('還沒加入');
}

export function wireSettings() {
  // 語言：選項用各自的語言寫（看不懂現在的語言也找得到自己的），「自動」跟手機
  $('f-lang').innerHTML = `<option value="">${tr('自動（跟手機）')}</option>` + Object.entries(LANGS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  $('f-lang').value = savedLang();
  $('f-lang').onchange = () => setLang($('f-lang').value);
  // 時間軸光效：像選 effort 強度，四段一段比一段花；每個按鈕下面一小條就是那個樣子
  segmented($('barfx'), BAR_FX, barFxOf(ctx.state && ctx.state.people[me]),
    async k => { ctx.state.people[me].barFx = k; hooks.draw(); if (await patchMe({ barFx: k })) toast(tr(WIDGET_HINT)); });
  $('barfx').querySelectorAll('button').forEach((b, i) => { const k = Object.keys(BAR_FX)[i]; b.dataset.k = k; b.insertAdjacentHTML('beforeend', `<i class="fxsw fx-${k}" aria-hidden="true"></i>`); });
  // 首頁位置（#15）：靠上（預設）／置中；只存在這支手機
  segmented($('homeAlign'), HOME_ALIGN, homeAlign(), k => { setHomeAlign(k); hooks.draw(); });
  segmented($('variants'), Object.fromEntries(Object.entries(VARIANTS).map(([k, v]) => [k, v.name])), 'A',
    async k => { ctx.state.people[me].variant = k; hooks.draw(); if (await patchMe({ variant: k })) toast(tr(WIDGET_HINT)); });
  $('themes').innerHTML = Object.entries(THEMES).map(([id, T]) =>
    `<button type="button" class="theme" role="radio" aria-checked="false" data-id="${id}">` +
    `<span class="sw" style="background:${id === 'day' ? '#F2F2F7' : T.bg}"><i style="background:${T.palette[0].awake};width:80%"></i>` +
    `<i style="background:${T.palette[1].awake};width:60%;align-self:flex-end"></i></span>${tr(T.name)}</button>`).join('');
  $('themes').querySelectorAll('button').forEach(b => b.onclick = async () => {
    const id = b.dataset.id, T = THEMES[id];
    crossfade(() => { Object.assign(ctx.state.people[me], { theme: id }); fillSettings(); hooks.draw(); });   // 只換風格：顏色由風格決定（D3）
    await patchMe({ theme: id });
  });
  wireTzPicker();
  wireSchedule();
  wireNotify();
  $('f-calShare').addEventListener('change', async e => {
    const on = e.target.checked;
    if (!(await patchMe({ calShare: on }))) { e.target.checked = !on; fieldErr('err-cal', ctx.lastError); }
  });
  // 名字、作息：先在這裡擋（空白、入睡＝起床），擋不住的伺服器錯誤寫在欄位下面，打的字保留
  limitInput($('f-name'), NAME_MAX);
  for (const k of PERSON_FIELDS) {
    const el = $('f-' + k), errId = k === 'name' ? 'err-me' : k === 'sleepStart' || k === 'sleepEnd' ? 'err-sleep' : null;
    if (el.type === 'color') el.addEventListener('input', () => { ctx.state.people[me][k] = el.value; hooks.draw(); });   // 拖動時先本地預覽
    el.addEventListener('change', async () => {
      const fail = msg => { dirty.add(k); if (errId) fieldErr(errId, msg); else toast(msg); };
      if (k === 'name' && !el.value.trim()) { fail(tr('名字不能空白')); return; }
      if (!el.value) { fail(tr('請選一個時間')); return; }
      if ((k === 'sleepStart' || k === 'sleepEnd') && $('f-sleepStart').value === $('f-sleepEnd').value) { fail(tr('入睡和起床時間不能一樣')); return; }
      if (await patchMe({ [k]: el.type === 'color' ? el.value.toUpperCase() : el.value.trim() })) {
        dirty.delete(k); if (errId) fieldErr(errId, '');
      } else fail(ctx.lastError);
    });
  }
  for (const k of SHARED_FIELDS) {
    const el = $('f-' + k);
    el.addEventListener('input', () => { ctx.state[k] = el.value; hooks.draw(); });
    el.addEventListener('change', async () => { await patchShared({ [k]: el.value.toUpperCase() }); });
  }
  // 自訂色（D3）：清醒、睡眠、共同時光三個只存在自己這邊（colors）；一個一個改，其他維持目前看到的值
  const colorsNow = () => { const p = ctx.state.people[me], c = p.colors || { mine: null, overlap: null }; return { mine: c.mine, overlap: c.overlap }; };
  const pickColors = () => {
    const c = colorsNow(), cf = colorsFor(ctx.state, me);
    const awake = $('f-awake').value.toUpperCase(), sleep = $('f-sleepColor').value.toUpperCase(), ov = $('f-overlapColor').value.toUpperCase();
    return { mine: awake !== cf.mine.awake || sleep !== cf.mine.sleepColor || c.mine ? { awake, sleepColor: sleep } : null, overlap: ov !== cf.overlap || c.overlap ? ov : null };
  };
  for (const k of Object.keys(COLOR_FIELDS)) {
    const el = $('f-' + k);
    el.addEventListener('input', () => { ctx.state.people[me].colors = pickColors(); hooks.draw(); });   // 拖動時先本地預覽
    el.addEventListener('change', async () => { if (await patchMe({ colors: pickColors() })) fillSettings(); else toast(ctx.lastError); });
  }
  $('resetColors').onclick = async () => {
    const T = themeOf(ctx.state.people[me]);
    if (await patchMe({ colors: null }) && await patchShared({ lineColor: T.line })) fillSettings();
  };
  // 子頁：首層每列點進去（往左推入），左上「‹ 設定」回來；減少動態效果時只換、不滑
  // 「進階」底下的子頁（data-parent="adv"）左上寫「‹ 進階」，回到進階
  const previews = $('familyPreview'), glass = $('glassPreview');
  const refresh = () => {
    if (!ctx.state || previews.closest('.spage').hidden || $('sheet').hidden || document.hidden) return;
    const now = Date.now(), frosted = glass.getAttribute('aria-pressed') === 'true';
    previews.classList.toggle('frosted', frosted);
    const offset = previews.scrollLeft;
    previews.innerHTML = ['small', 'medium', 'large', 'accessoryRectangular', 'accessoryCircular'].map(family => {
      const opts = frosted && ['small','medium'].includes(family) ? { glass: { bg: '#364157' } } : {};
      return '<div class="' + family + '">' + previewFamily(ctx.state, [me, 1 - me], now, family, opts) + '</div>';
    }).join('');
    previews.scrollLeft = offset;
  };
  glass.onclick = () => { glass.setAttribute('aria-pressed', String(glass.getAttribute('aria-pressed') !== 'true')); refresh(); };
  setInterval(refresh, 1000);
  const pages = [...document.querySelectorAll('#sheet .spage')];
  let parent = 'main';
  const go = (id, back = false) => {
    const pg = pages.find(x => x.dataset.page === id) || pages[0];
    pages.forEach(x => { x.hidden = x !== pg; x.classList.remove('in', 'back'); });
    if (id === 'widget') refresh();
    if (!reduceMotion()) pg.classList.add(back ? 'back' : 'in');
    $('sheetTitle').textContent = pg.dataset.title || tr('設定');
    parent = pg.dataset.parent || 'main';
    const up = pages.find(x => x.dataset.page === parent);
    $('setback').lastChild.textContent = (up && up.dataset.title) || tr('設定');
    $('setback').hidden = pg === pages[0];
    $('sheet').scrollTop = 0;
    if (pg !== pages[0]) setTimeout(() => $('setback').focus({ preventScroll: true }), 30);
  };
  $('sheet').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
  $('setback').onclick = () => go(parent, true);
  const open = v => {
    if (v) { go('main'); openModal($('sheet'), $('close')); }
    else closeModal($('sheet'));
  };
  CLOSERS.set($('sheet'), () => { if (!$('setback').hidden) go(parent, true); else open(false); });
  $('gear').onclick = () => open(true);
  $('close').onclick = () => open(false);
  return Object.assign(open, { go });
}
export function wireShare() {
  const base = `${location.origin}/?room=${room}`;
  const myLink = `${base}&me=${me}`, partnerLink = `${base}&me=${1 - me}`;
  $('myLink').textContent = myLink;
  $('copyLink').onclick = shareInvite;
  $('copyMine').onclick = () => copy(myLink, tr('已複製我的連結'));
  const focusUrl = on => `${ORIGIN}/api/rooms/${room}/people/${me}/focus/${on ? 'on' : 'off'}`;
  $('copyFocusOn').onclick = () => copy(focusUrl(true), tr('已複製「開啟」網址'));
  $('copyFocusOff').onclick = () => copy(focusUrl(false), tr('已複製「關閉」網址'));
  // iOS 剪貼簿必須在點擊當下寫入，所以先把程式抓好
  let loader = '';
  fetch('/widget/loader.js').then(r => r.text()).then(t => { loader = t; });
  // 複製出去的程式已經填好自己的連結，小工具不用再設定 Parameter（格式要跟 loader 自我更新時一致）
  // 程式裡只放一次性的配對碼（24 小時、用一次），小工具第一次執行時才換到小工具專用憑證（#29）
  $('copyLoader').onclick = () => {
    const pair = pairToken();
    if (!loader || (deviceKey() && pair === null)) return toast(tr('還在載入，請再按一次'));
    copy(personalLoader(loader.replace("const PAIR = '';", () => `const PAIR = ${JSON.stringify(pair || '')};`), savedLang() ? `${myLink}&lang=${savedLang()}` : myLink), tr('已複製小工具程式'));   // 選了語言：小工具也用同一種
    if (pair) refreshPair();
  };
  $('glassBtn').onclick = openGlassSetup;
}

// 叫 Scriptable 直接跑「設定玻璃背景」：程式名稱用小工具點進來時記下的（沒有就用說明書教的名稱）
export const glassUrl = sn => `scriptable:///run/${encodeURIComponent(sn || tr('我們的時間'))}?glass=1`;
export const openGlassSetup = () => { const w = widgetInfo(); location.href = glassUrl(w && w.sn); };

// 用函式替換：連結裡就算有 $& 這種字也不會被當成特殊符號（跟 loader 自我更新時的寫法一致）
export const personalLoader = (code, link) => code.replace("const MY_LINK = '';", () => `const MY_LINK = ${JSON.stringify(link)};`);
