// 前端：讀網址上的 room / me，跟 Worker 同步狀態，每秒重畫時間軸；新訊息播特效。
import { renderWidget, VARIANTS, FRESH_MS, THEMES, themeOf } from './core.mjs';
import { zoneInfo, zoneList, searchZones } from './tzpick.mjs';
import { VERSION } from './version.mjs';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const room = params.get('room');
const me = params.get('me') === '1' ? 1 : 0;
const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
const POLL_MS = 15e3;
const SEEN_KEY = `seen:${room}:${me}`;          // 這支手機看過對方哪一則（msgAt）

// 訊息特效（參考 iOS 18「訊息」的文字特效）；鍵值要跟 src/state.js 的 MSG_FX 一致
const FX = { glow: '發光', bloom: '綻放', ripple: '漣漪', bounce: '跳動', type: '打字', hearts: '愛心' };
const WIDGET_HINT = '已同步，小工具稍後跟上';

let state = null;
let lastOk = 0;
let fx = localStorage.getItem('fx') || 'glow';

// ───────────────────────── API ─────────────────────────
async function api(method, path, body) {
  const r = await fetch(path, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((data.errors || [r.statusText]).join('；'));
  return data;
}
function accept(next) {
  if (!state || next.version >= state.version) { state = next; fillSettings(); }   // 慢回來的舊版本不要蓋掉新的
  lastOk = Date.now();
  checkNewMessage();
  draw();
}
const guard = fn => async (...a) => { try { accept(await fn(...a)); } catch (e) { showSyncError(e); } };
const pull = guard(async () => (await api('GET', `/api/rooms/${room}`)).state);
const patchMe = guard(async patch => (await api('PATCH', `/api/rooms/${room}/people/${me}`, patch)).state);
const patchShared = guard(async patch => (await api('PATCH', `/api/rooms/${room}/shared`, patch)).state);
function showSyncError(e) { const el = $('sync'); el.textContent = '無法同步：' + e.message; el.classList.add('bad'); }

// ───────────────────────── 主畫面 ─────────────────────────
const ago = ms => {
  const m = Math.floor(ms / 60e3);
  if (m < 1) return '剛剛';
  if (m < 60) return `${m} 分鐘前`;
  if (m < 24 * 60) return `${Math.floor(m / 60)} 小時前`;
  return `${Math.floor(m / 1440)} 天前`;
};
const escHtml = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let boardHtml = '';
function drawBoard(now) {
  const html = [1 - me, me].map(pi => {
    const p = state.people[pi], fresh = p.msg && now - p.msgAt < FRESH_MS;
    const cls = ['msg', pi === me ? 'mine' : 'them', fresh ? 'fresh' : '', p.msg ? '' : 'empty'].join(' ');
    const body = p.msg ? escHtml(p.msg) : pi === me ? '還沒傳訊息' : '對方還沒傳訊息';
    return `<div class="${cls}" style="--c:${p.awake}" data-pi="${pi}"><div class="who">${escHtml(p.name)}</div>` +
      `<div class="bubble"${p.msg ? ' title="點一下重播特效"' : ''}>${body}</div>${p.msg ? `<div class="when">${ago(now - p.msgAt)}</div>` : ''}</div>`;
  }).join('');
  if (html !== boardHtml) $('board').innerHTML = boardHtml = html;   // 內容沒變就不重建，動畫才不會每秒從頭開始
}

function draw() {
  if (!state) return;
  const now = Date.now();
  const th = themeOf(state.people[me]);
  document.documentElement.dataset.page = th.page;
  document.documentElement.style.setProperty('--card', th.bg);
  document.documentElement.style.setProperty('--phase', `${-(now % 2000) / 1000}s`);   // 每秒重畫時，呼吸動畫接著上一次的相位
  $('widget').innerHTML = renderWidget(state, undefined, [me, 1 - me], now);
  drawBoard(now);
  const el = $('sync');
  if (lastOk && !el.classList.contains('bad')) {
    const s = Math.round((now - lastOk) / 1000);
    el.textContent = s < 20 ? '已同步' : `${s} 秒前同步`;
  }
}

// ───────────────────────── 新訊息特效 ─────────────────────────
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
function playFx(p) {
  if (!p.msg) return;
  const kind = FX[p.msgFx] ? p.msgFx : 'glow';
  const layer = $('fx');
  // 發光用整句（掃光要連續）；其他特效每個字一個 span，用 --i 錯開
  const text = kind === 'glow' ? escHtml(p.msg) : [...p.msg].map((c, i) => `<span class="ch" style="--i:${i}">${escHtml(c)}</span>`).join('');
  layer.innerHTML = `<div class="card fx-${kind}" style="--c:${p.awake}"><div class="who">${escHtml(p.name)}</div><div class="text">${text}</div></div>`;
  if (kind === 'hearts') {
    for (let i = 0; i < 18; i++) {
      const h = document.createElement('span'), a = (i / 18) * Math.PI * 2 + Math.random() * .4, r = 90 + Math.random() * 70;
      h.className = 'heart';
      h.innerHTML = HEART;
      const tint = i % 3 === 0 ? `color-mix(in srgb, ${p.awake} 25%, #FFFFFF)` : i % 3 === 1 ? p.awake : `color-mix(in srgb, ${p.awake} 60%, #FFFFFF)`;
      h.style.cssText = `--c:${tint};--s:${16 + Math.random() * 16}px;--bx:${Math.cos(a) * r}px;--by:${Math.sin(a) * r * .7}px;` +
        `--dx:${(Math.random() - .5) * 80}px;--r:${(Math.random() - .5) * 50}deg;--d:${2.4 + Math.random()}s;--delay:${.45 + (i % 6) * .12}s`;
      layer.appendChild(h);
    }
  }
  const close = () => { layer.innerHTML = ''; };
  layer.onclick = close;
  clearTimeout(playFx.t);
  playFx.t = setTimeout(close, 5200);
}
function checkNewMessage() {
  const them = state.people[1 - me];
  const seen = +localStorage.getItem(SEEN_KEY) || 0;
  if (them.msg && them.msgAt > seen) {
    localStorage.setItem(SEEN_KEY, String(them.msgAt));
    if (document.visibilityState === 'visible') playFx(them);
  }
}

// ───────────────────────── 分段控制 ─────────────────────────
function segmented(el, options, current, onPick) {
  el.innerHTML = '';
  for (const [k, label] of Object.entries(options)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(k === current));
    b.textContent = label;
    b.onclick = () => { onPick(k); el.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === b))); };
    el.appendChild(b);
  }
}

// ───────────────────────── 輸入 ─────────────────────────
function wireCompose() {
  const input = $('msg'), btn = $('send');
  segmented($('fxpick'), FX, fx, k => {          // 選特效時先預覽一次：用正在打的字，沒打就用範例
    fx = k; localStorage.setItem('fx', k);
    const p = state.people[me];
    playFx({ name: p.name, awake: p.awake, msgFx: k, msg: input.value.trim() || '想你了' });
  });
  $('board').addEventListener('click', e => {    // 點泡泡重播那則訊息的特效
    const el = e.target.closest('.msg:not(.empty)');
    if (el && e.target.closest('.bubble')) playFx(state.people[+el.dataset.pi]);
  });
  input.addEventListener('input', () => { btn.disabled = !input.value.trim(); });
  const send = async () => {
    const v = input.value.trim();
    if (!v) return;
    input.value = ''; btn.disabled = true; input.blur();
    await patchMe({ msg: v, msgFx: fx });
    playFx(state.people[me]);                      // 讓自己先看到對方會看到的樣子
  };
  btn.onclick = send;
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) send(); });
}

// ───────────────────────── 設定頁 ─────────────────────────
const PERSON_FIELDS = ['name', 'sleepStart', 'sleepEnd', 'awake', 'sleepColor'];   // 時區另有選擇頁（tzpick）
const SHARED_FIELDS = ['lineColor', 'overlapColor'];
function fillSettings() {   // 正在編輯的欄位不要被同步覆蓋
  const p = state.people[me];
  const v = p.variant || 'A', th = p.theme || 'night';
  $('variants').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-checked', String(Object.keys(VARIANTS)[i] === v)));
  $('themes').querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.id === th)));
  for (const k of PERSON_FIELDS) { const el = $('f-' + k); if (document.activeElement !== el) el.value = p[k] ?? deviceTz; }
  for (const k of SHARED_FIELDS) { const el = $('f-' + k); if (document.activeElement !== el) el.value = state[k]; }
  fillTz();
}
// 設定頁的時區格：國旗＋城市＋UTC±N
function fillTz() {
  const z = zoneInfo(state.people[me].tz || deviceTz);
  $('tzflag').textContent = z.flag;
  $('tzname').textContent = z.city;
  $('tzutc').textContent = z.label;
  $('tzbtn').title = `${z.title}（${z.id}）`;
}
// ───────────────────────── 時區選擇頁（可搜尋） ─────────────────────────
function wireTzPicker() {
  let list = null;
  const render = () => {
    const cur = state.people[me].tz || deviceTz, q = $('tzq').value;
    let hits = searchZones(list, q);
    if (!q.trim()) {                                   // 沒搜尋時：目前的、這支手機的放最上面
      const top = [...new Set([cur, deviceTz])].map(id => list.find(z => z.id === id)).filter(Boolean);
      hits = [...top, ...hits.filter(z => !top.includes(z))];
    }
    $('tzlist').hidden = !hits.length;
    $('tzempty').hidden = !!hits.length;
    $('tzempty').textContent = `找不到「${q.trim()}」。可以試試國家、城市（中英文都可以）或「UTC+8」。`;
    $('tzlist').innerHTML = hits.map(z =>
      `<button type="button" class="cell tzrow" role="option" data-id="${z.id}" aria-selected="${z.id === cur}">` +
      `<span class="flag">${z.flag}</span><span><div class="t1">${escHtml(z.title)}${z.id === deviceTz ? '<span class="hint">這支手機</span>' : ''}</div>` +
      `<div class="t2">${z.id.replace(/_/g, ' ')}</div></span><span class="utc">${z.label}</span><svg class="chk"><use href="#i-check"/></svg></button>`).join('');
  };
  const open = v => {
    $('tzsheet').hidden = !v;
    if (!v) return;
    list = zoneList(Date.now(), [state.people[me].tz, deviceTz]);   // 每次打開重算：UTC 偏移會隨夏令時間變
    $('tzq').value = '';
    render();
    $('tzsheet').scrollTop = 0;
  };
  $('tzbtn').onclick = () => open(true);
  $('tzcancel').onclick = () => open(false);
  $('tzq').addEventListener('input', () => { render(); $('tzsheet').scrollTop = 0; });
  $('tzlist').addEventListener('click', async e => {
    const b = e.target.closest('.tzrow');
    if (!b) return;
    open(false);
    state.people[me].tz = b.dataset.id; fillTz(); draw();
    await patchMe({ tz: b.dataset.id });
    const z = zoneInfo(b.dataset.id);
    toast(`已改成 ${z.flag} ${z.city}（${z.label}）`);
  });
}
function toast(text) {
  const el = $('toast');
  el.textContent = text; el.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 1600);
}
async function copy(text, done = '已複製') {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch { prompt('複製這段：', text); }
}
function wireSettings() {
  segmented($('variants'), Object.fromEntries(Object.entries(VARIANTS).map(([k, v]) => [k, v.name])), 'A',
    async k => { state.people[me].variant = k; draw(); await patchMe({ variant: k }); toast(WIDGET_HINT); });
  $('themes').innerHTML = Object.entries(THEMES).map(([id, T]) =>
    `<button type="button" class="theme" role="radio" aria-checked="false" data-id="${id}">` +
    `<span class="sw" style="background:${T.bg}"><i style="background:${T.palette[0].awake};width:80%"></i>` +
    `<i style="background:${T.palette[1].awake};width:60%;align-self:flex-end"></i></span>${T.name}</button>`).join('');
  $('themes').querySelectorAll('button').forEach(b => b.onclick = async () => {
    const id = b.dataset.id, T = THEMES[id];
    Object.assign(state.people[me], { theme: id, ...T.palette[me] }); fillSettings(); draw();
    await patchMe({ theme: id, ...T.palette[me] });
    toast(`已換成「${T.name}」，小工具稍後跟上`);
  });
  wireTzPicker();
  for (const k of PERSON_FIELDS) {
    const el = $('f-' + k);
    if (el.type === 'color') el.addEventListener('input', () => { state.people[me][k] = el.value; draw(); });   // 拖動時先本地預覽
    el.addEventListener('change', async () => { if (!el.value) return; await patchMe({ [k]: el.type === 'color' ? el.value.toUpperCase() : el.value }); toast(WIDGET_HINT); });
  }
  for (const k of SHARED_FIELDS) {
    const el = $('f-' + k);
    el.addEventListener('input', () => { state[k] = el.value; draw(); });
    el.addEventListener('change', async () => { await patchShared({ [k]: el.value.toUpperCase() }); toast(WIDGET_HINT); });
  }
  $('resetColors').onclick = async () => {
    const T = themeOf(state.people[me]);
    await patchMe(T.palette[me]); await patchShared({ lineColor: T.line, overlapColor: T.overlap });
    toast(`已套用「${T.name}」建議配色`);
  };
  const open = v => { $('sheet').hidden = !v; document.body.style.overflow = v ? 'hidden' : ''; };
  $('gear').onclick = () => open(true);
  $('close').onclick = () => open(false);
  return open;
}
function wireShare() {
  const base = `${location.origin}/?room=${room}`;
  const myLink = `${base}&me=${me}`, partnerLink = `${base}&me=${1 - me}`;
  $('myLink').textContent = myLink;
  $('copyLink').onclick = async () => {
    if (navigator.share) { try { await navigator.share({ title: '我們的時間', url: partnerLink }); return; } catch { return; } }
    copy(partnerLink, '已複製邀請連結');
  };
  $('copyMine').onclick = () => copy(myLink, '已複製我的連結');
  // iOS 剪貼簿必須在點擊當下寫入，所以先把程式抓好
  let loader = '';
  fetch('/widget/loader.js').then(r => r.text()).then(t => { loader = t; });
  // 複製出去的程式已經填好自己的連結，小工具不用再設定 Parameter（格式要跟 loader 自我更新時一致）
  $('copyLoader').onclick = () => loader
    ? copy(personalLoader(loader, myLink), '已複製小工具程式')
    : toast('還在載入，請再按一次');
}

export const personalLoader = (code, link) => code.replace("const MY_LINK = '';", `const MY_LINK = ${JSON.stringify(link)};`);

// ───────────────────────── 啟動 ─────────────────────────
async function start() {
  for (const el of document.querySelectorAll('.ver')) el.textContent = `v${VERSION}`;
  if (!room) {
    $('setup').hidden = false;
    $('create').onclick = async () => {
      try {
        const { room } = await api('POST', '/api/rooms', { tz: deviceTz });
        location.href = `/?room=${room}&me=0`;
      } catch (e) { $('setupErr').textContent = '建立失敗：' + e.message; }
    };
    return;
  }
  $('home').hidden = false;
  wireCompose(); wireShare();
  const openSheet = wireSettings();
  await pull();
  if (!state) return;
  if (!state.people[me].tz) {        // 第一次用這個連結打開：帶入這支手機的時區，並打開設定
    await patchMe({ tz: deviceTz });
    if (me === 1) $('share').hidden = true;
    openSheet(true);
  }
  setInterval(draw, 1000);
  setInterval(() => { if (document.visibilityState === 'visible') pull(); }, POLL_MS);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pull(); });
}
start();
