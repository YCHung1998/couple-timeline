// 24 小時制時間選擇器（兩個選單，外面用 el.value 讀寫「HH:MM」）。
import { parseHm, minuteOptions, tr } from '../core.mjs';

// ───────────────────────── 24 小時制時間選擇器 ─────────────────────────
// 系統的 <input type=time> 會依手機語系顯示「上午／下午」；這裡改成兩個選單（時 00–23、分 00–59），iPhone 上點了是原生滾輪，
// 鍵盤也能操作。外面還是用 el.value 讀寫「HH:MM」、聽 change 事件（選單的 change 會往上傳到外框）。
// 分鐘一分一格：存著的 07:07 原樣顯示、原樣保留，不會被偷偷改成 07:05。
const HOURS = Array.from({ length: 24 }, (_, h) => `<option>${String(h).padStart(2, '0')}</option>`).join('');
export function initTimePickers() {
  for (const el of document.querySelectorAll('.tpick')) {
    if (el._tp) continue;
    const name = el.getAttribute('aria-label') || tr('時間');
    el.setAttribute('role', 'group');
    el.innerHTML = `<select class="tp-h" aria-label="${tr('{name}：時', { name })}">${HOURS}</select><span class="tp-sep" aria-hidden="true">:</span><select class="tp-m" aria-label="${tr('{name}：分', { name })}"></select>`;
    const hs = el.querySelector('.tp-h'), ms = el.querySelector('.tp-m');
    Object.defineProperty(el, 'value', {
      get: () => `${hs.value}:${ms.value}`,
      set: v => { const c = parseHm(v) || '00:00'; ms.innerHTML = minuteOptions(c).map(m => `<option>${m}</option>`).join(''); hs.value = c.slice(0, 2); ms.value = c.slice(3); },
    });
    el.value = '00:00';
    el._tp = true;
  }
}
