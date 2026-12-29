// 新手引導（v1.2 邊做邊學，4 步）：名字 → 作息（真的時間軸當場跟著變）→ 聯絡（選好當場試按）→ 送第一顆 ♥／分享邀請連結。
import { dropDangling, cjkSpace, renderWidget, overlapWindows, durZh, CONTACT_KINDS, inAppBrowser, demoPartner, tr } from '../core.mjs';
import { bindDevice } from './device.js';
import { zoneInfo } from '../tzpick.mjs';
import { $, me, deviceTz, ctx, hooks, reduceMotion } from './ctx.js';
import { patchMe } from './api.js';
import { openModal, closeModal, toast, segmented, shareInvite } from './a11y.js';
import { autoLegend } from './home.js';
import { openTzPicker } from './tzsheet.js';
import { contactOf, saveContact, VAL_LABEL, contactError, contactLink, openContact } from './compose.js';

const isDefault = n => !n || n === '我' || n === '對方';

export function onboard() {
  const p = ctx.state.people[me], steps = [...document.querySelectorAll('.ob-step')], last = steps.length - 1;
  let step = 0, tz = p.tz || deviceTz, pinged = false;
  const them = () => ctx.state.people[1 - me], joined = () => !!them().tz;
  const themName = () => isDefault(them().name) ? tr('他') : them().name;
  // 對方幫你取的名字只放在 placeholder（灰字），不當成已經填好的值：直接打字不會變成「BlaireBlaire」；留空就用那個名字
  const given = isDefault(p.name) ? '' : p.name;
  $('ob-name').value = ''; $('ob-name').placeholder = given ? tr('{name}（留空就用這個）', { name: given }) : tr('例如：Blaire');
  $('ob-sleepStart').value = p.sleepStart; $('ob-sleepEnd').value = p.sleepEnd;
  const mine = () => ({ name: dropDangling($('ob-name').value.trim() || given), sleepStart: $('ob-sleepStart').value, sleepEnd: $('ob-sleepEnd').value, tz, homeTz: tz });

  // ── 第 2 步：用真的時間軸預覽（跟首頁同一個 renderWidget），改作息、時區當場重畫，黃框跟著動 ──
  const preview = () => {
    const now = Date.now(), s = structuredClone(ctx.state);
    Object.assign(s.people[me], mine(), { name: mine().name || tr('你') });
    $('ob-preview').innerHTML = renderWidget(s, undefined, [me, 1 - me], now);
    const w = overlapWindows(s, now), win = w.list[0];
    $('ob-overlap').textContent = !w.joined ? cjkSpace(tr('改改看。{name}加入後，黃框會畫出你們都醒著的時間。', { name: themName() }))
      : !win ? tr('你們醒著的時間沒有重疊。改改看，黃框會跟著動。')
      : cjkSpace(tr('改改看，黃框會跟著動。下一段共同時光：你 {from}–{to}，共 {d}。', { from: win.local[me].from, to: win.local[me].to, d: durZh(win.dur) }));
  };
  // ── 第 1 步的插圖：用真的時間軸（以現在為中心）畫自己＋一個示範的另一半；名字一輸入就換（D7，#21） ──
  const hero = animate => {
    const now = Date.now(), s = structuredClone(ctx.state);
    Object.assign(s.people[me], { name: mine().name || tr('你'), tz: s.people[me].tz || tz, sleepStart: s.people[me].sleepStart || '00:30', sleepEnd: s.people[me].sleepEnd || '08:00' });
    // 示範的另一半：挑一個現在 ±12 小時內有共同時光（畫得出框）的時區
    for (const z of [null, 'America/New_York', 'Europe/London', 'Asia/Tokyo']) {
      const d = demoPartner(s, 1 - me, now); s.people[1 - me] = { ...d, ...(z ? { tz: z, homeTz: z } : {}), name: tr('另一半') };
      const w = overlapWindows(s, now, 12 * 3600e3); if (w.list.length) break;
    }
    $('ob-hero').innerHTML = renderWidget(s, 'B', [me, 1 - me], now);
    $('ob-hero').classList.toggle('play', !!animate && !reduceMotion());
  };
  $('ob-name').addEventListener('input', () => hero(false));        // 打字時只換名字、不重播動畫
  const fillObTz = () => { const z = zoneInfo(tz); $('ob-tzflag').textContent = z.flag; $('ob-tzname').textContent = z.city; $('ob-tzutc').textContent = z.label; preview(); };
  $('ob-sleepStart').onchange = $('ob-sleepEnd').onchange = preview;
  $('ob-tz').onclick = () => openTzPicker(id => { tz = id; fillObTz(); }, tz);

  // ── 第 3 步：聯絡方式（跟 設定 → 聯絡 存同一個地方），選好就能「試按一下」 ──
  const fillContactStep = () => {
    const c = contactOf(), k = c ? c.k : '';
    $('ob-contactTitle').textContent = cjkSpace(tr('平常用什麼找{name}？', { name: themName() }));
    $('ob-contactKind').querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.k === k)));
    $('ob-contactValRow').hidden = !VAL_LABEL[k];
    if (VAL_LABEL[k]) {
      $('ob-contactValLabel').textContent = tr(VAL_LABEL[k][0]); $('ob-contactVal').placeholder = tr(VAL_LABEL[k][1]);
      $('ob-contactVal').type = k === 'line' ? 'url' : k === 'facetime' ? 'text' : 'tel';
      if (document.activeElement !== $('ob-contactVal')) $('ob-contactVal').value = c.v || '';
    }
    $('ob-contactFoot').textContent = k === 'line' ? (c.v ? tr('會打開他的 LINE 個人頁，再按「聊天」。') : tr('會打開 LINE 的「分享給…」，訊息先打好，點他、傳送就好。有他的 LINE 個人連結可以貼上，會直接打開他的個人頁。'))
      : k ? tr('首頁的「聯絡」會直接打開它。') : tr('不確定的話可以先跳過，之後在 設定 →「聯絡」選。');
    $('ob-try').hidden = !contactLink();
    if (step === 2) $('ob-next').textContent = k ? tr('下一步') : tr('先跳過');
  };
  segmented($('ob-contactKind'), CONTACT_KINDS, '', k => { const c = contactOf(); saveContact({ k, v: c && c.k === k ? c.v : '' }); fillContactStep(); hooks.draw(); });
  $('ob-contactKind').querySelectorAll('button').forEach((b, i) => { b.dataset.k = Object.keys(CONTACT_KINDS)[i]; });
  $('ob-contactVal').onchange = () => {
    const c = contactOf(); if (!c) return;
    const v = $('ob-contactVal').value.trim(), err = contactError(c.k, v);
    saveContact({ k: c.k, v });
    $('ob-err-contact').hidden = !err; $('ob-err-contact').textContent = err;
    fillContactStep(); hooks.draw();
  };
  $('ob-try').onclick = () => { const url = contactLink(); if (url) openContact(url, t => { $('ob-contactFoot').textContent = t; }); };   // 引導開著時不跳提示（prototype 的說明寫在下面）

  // ── 第 4 步：對方已加入 → 送第一顆 ♥；還沒加入 → 分享邀請連結 ──
  const fillLast = () => {
    const j = joined(), inApp = inAppBrowser(navigator.userAgent);
    $('ob-lastTitle').textContent = j ? cjkSpace(tr('送{name}第一顆 ♥', { name: themName() })) : cjkSpace(tr('把邀請連結傳給{name}', { name: themName() }));
    $('ob-lastLead').textContent = j ? (pinged ? tr('送出了！他的網頁和小工具都看得到。') : tr('一點就送，不用打字。'))
      : me === 0 ? tr('他點開後，你們就看得到彼此的時間。') : tr('等他打開網頁，你們就看得到彼此的時間。');
    $('ob-heart').hidden = !j; $('ob-invite').hidden = j || me !== 0;
    $('ob-heart').classList.toggle('sent', pinged);
    $('ob-key').textContent = inApp ? tr('在 LINE 裡打開的網頁不能加入主畫面：按右下角「⋯」→「用 Safari 開啟」。')
      : navigator.standalone ? '' : tr('下次最快：用 Safari 打開，分享 →「加入主畫面」。');
    $('ob-key').hidden = !$('ob-key').textContent;
  };
  $('ob-heart').onclick = async () => {
    const b = $('ob-heart');
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    if (!(await patchMe({ ping: true }))) { $('ob-err').textContent = ctx.lastError; return; }
    pinged = true; fillLast();
  };
  $('ob-invite').onclick = () => shareInvite();                // 跟首頁「分享邀請連結」同一個（iOS 分享表單／複製）

  const go = (n, back = false) => {
    step = n;
    steps.forEach((el, i) => { el.hidden = i !== n; el.classList.remove('in', 'back'); });
    if (!reduceMotion()) steps[n].classList.add(back ? 'back' : 'in');
    document.querySelectorAll('.ob-dots i').forEach((d, i) => d.classList.toggle('on', i <= n));
    $('onboard').dataset.step = String(n);
    $('ob-prev').hidden = n === 0;
    $('ob-next').textContent = n === last ? tr('完成') : tr('下一步');
    $('ob-err').textContent = '';
    if (n === 0) { hero(true); setTimeout(() => $('ob-name').focus(), 50); }
    if (n === 1) preview();
    if (n === 2) fillContactStep();
    if (n === 3) fillLast();
  };
  // 第一頁：對方先建立的話寫「Eason 邀你一起看彼此的時間」，自己建立的寫「歡迎！先設定你自己」
  const inviter = them();
  $('ob-hello').textContent = me === 1 && !isDefault(inviter.name) ? tr('{name} 邀你一起看彼此的時間', { name: inviter.name }) : tr('歡迎！先設定你自己');
  $('ob-sub').textContent = tr('四步就好，每一步都會當場看到效果。');
  fillObTz();
  $('ob-prev').onclick = () => go(step - 1, true);
  $('ob-name').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('ob-next').click(); } };
  $('ob-next').onclick = async () => {
    if (step === 0 && !$('ob-name').value.trim() && !given) { $('ob-err').textContent = tr('請填一個名字'); return; }
    if (step === 1 && $('ob-sleepStart').value === $('ob-sleepEnd').value) { $('ob-err').textContent = tr('入睡和起床時間不能一樣'); return; }
    // 作息填完就先存（後面兩步是「試用」，中途關掉也不會白填）
    if (step === 1 && !(await patchMe(mine()))) { $('ob-err').textContent = ctx.lastError; return; }
    if (step < last) { go(step + 1); return; }
    if (!(await patchMe({ ...mine(), onboarded: true }))) { $('ob-err').textContent = ctx.lastError; return; }
    bindDevice();
    closeModal($('onboard'));
    window.scrollTo({ top: 0 });
    setTimeout(() => toast(joined() ? cjkSpace(tr('完成！可以看到{name}的時間了', { name: them().name })) : tr('完成！')), 250);
    setTimeout(() => { hooks.checkNewMessage(); hooks.checkPartnerEvents(); hooks.markSeen(); autoLegend(); }, 260);   // 引導期間先忍住的特效、已看到，現在補上
  };
  openModal($('onboard'), $('ob-name'));
  go(0);
}
