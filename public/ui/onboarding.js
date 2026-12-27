// 新手引導：名字 → 作息 → 時區，完成才寫入。
import { dropDangling, cjkSpace } from '../core.mjs';
import { zoneInfo } from '../tzpick.mjs';
import { $, me, deviceTz, ctx, hooks, reduceMotion } from './ctx.js';
import { patchMe } from './api.js';
import { openModal, closeModal, toast } from './a11y.js';
import { autoLegend } from './home.js';
import { openTzPicker } from './tzsheet.js';

// ───────────────────────── 新手引導 ─────────────────────────
// 第一次用自己的連結打開（還沒設時區，或名字還是預設的「我」「對方」）：名字 → 作息 → 時區，完成才寫入。
// 每一頁同一個版型（頁點固定、標題靠左、全寬按鈕），換頁 .3s 滑入；做完回到首頁，對方還沒加入就讓「分享邀請連結」亮一下

export function onboard() {
  const p = ctx.state.people[me], steps = [...document.querySelectorAll('.ob-step')];
  let step = 0, tz = p.tz || deviceTz;
  $('ob-name').value = p.name === '我' || p.name === '對方' ? '' : p.name;
  $('ob-sleepStart').value = p.sleepStart; $('ob-sleepEnd').value = p.sleepEnd;
  const fillObTz = () => { const z = zoneInfo(tz); $('ob-tzflag').textContent = z.flag; $('ob-tzname').textContent = z.city; $('ob-tzutc').textContent = z.label; };
  const go = (n, back = false) => {
    step = n;
    steps.forEach((el, i) => { el.hidden = i !== n; el.classList.remove('in', 'back'); });
    if (!reduceMotion()) steps[n].classList.add(back ? 'back' : 'in');
    document.querySelectorAll('.ob-dots i').forEach((d, i) => d.classList.toggle('on', i <= n));
    $('onboard').dataset.step = String(n);          // 插圖跟著頁：第 2 頁只亮共同時光的框、第 3 頁標出兩條長條的時差
    $('ob-prev').hidden = n === 0;
    $('ob-next').textContent = n === steps.length - 1 ? '完成' : '下一步';
    $('ob-err').textContent = '';
    if (n === 0) setTimeout(() => $('ob-name').focus(), 50);
  };
  // 第一頁的標題：對方先建立的話寫「Eason 邀你一起看彼此的時間」，自己建立的寫「歡迎！先設定你自己」
  const inviter = ctx.state.people[1 - me], named = inviter.name && inviter.name !== '我' && inviter.name !== '對方';
  $('ob-hello').textContent = me === 1 && named ? `${inviter.name} 邀你一起看彼此的時間` : '歡迎！先設定你自己';
  $('ob-sub').textContent = me === 1 ? '三步就好：名字、作息、時區。之後打開這個網址，就看得到對方現在幾點、方不方便。'
    : '三步就好：名字、作息、時區。完成後把邀請連結傳給對方。';
  fillObTz();
  $('ob-tz').onclick = () => openTzPicker(id => { tz = id; fillObTz(); }, tz);
  $('ob-prev').onclick = () => go(step - 1, true);
  $('ob-name').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('ob-next').click(); } };
  $('ob-next').onclick = async () => {
    if (step === 0 && !$('ob-name').value.trim()) { $('ob-err').textContent = '請填一個名字'; return; }
    if (step === 1 && (!$('ob-sleepStart').value || !$('ob-sleepEnd').value)) { $('ob-err').textContent = '請選入睡和起床時間'; return; }
    if (step === 1 && $('ob-sleepStart').value === $('ob-sleepEnd').value) { $('ob-err').textContent = '入睡和起床時間不能一樣'; return; }
    if (step < steps.length - 1) { go(step + 1); return; }
    const ok = await patchMe({ name: dropDangling($('ob-name').value.trim()), sleepStart: $('ob-sleepStart').value, sleepEnd: $('ob-sleepEnd').value, tz, homeTz: tz, onboarded: true });
    if (!ok) { $('ob-err').textContent = ctx.lastError; return; }
    closeModal($('onboard'));
    const them = ctx.state.people[1 - me];
    window.scrollTo({ top: 0 });
    if (me === 0 && !them.tz) {                    // 回到首頁，讓卡片上的「分享邀請連結」亮一下
      const b = $('todayInvite');
      b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash');
      setTimeout(() => toast('完成！接著把邀請連結傳給對方'), 250);
    } else setTimeout(() => toast(them.tz ? cjkSpace(`完成！可以看到${them.name}的時間了`) : '完成！'), 250);
    setTimeout(() => { hooks.checkNewMessage(); hooks.checkPartnerEvents(); hooks.markSeen(); autoLegend(); }, 260);   // 引導期間先忍住的特效、已看到，現在補上
  };
  openModal($('onboard'), $('ob-name'));
  go(0);
}
