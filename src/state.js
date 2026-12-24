// 房間狀態：預設值、欄位驗證、合併 patch。純函式，Worker 與 node --test 共用。

export const ROOM_ID = /^[A-Za-z0-9_-]{20,40}$/;
const HEX = /^#[0-9a-fA-F]{6}$/;
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const MSG_MAX = 60, NAME_MAX = 20;
export const MSG_FX = ['glow', 'bloom', 'ripple', 'bounce', 'type', 'hearts'];   // 訊息特效：發光、綻放、漣漪、跳動、打字、愛心
export const VARIANT_IDS = ['A', 'B', 'C'];                     // 時間軸樣式：日曆、滾動、倒數
export const THEME_IDS = ['night', 'day', 'dusk', 'forest', 'mono'];   // 風格（與 public/core.mjs THEMES 對應）

export function defaultState(creatorTz) {
  return {
    version: 1,
    people: [
      { name: '我', tz: validTz(creatorTz) ? creatorTz : null, sleepStart: '00:30', sleepEnd: '08:00', awake: '#0091FF', sleepColor: '#1B3A5C', msg: '', msgAt: 0, msgFx: 'glow', variant: 'A', theme: 'night' },
      { name: '對方', tz: null, sleepStart: '23:00', sleepEnd: '07:00', awake: '#FF375F', sleepColor: '#5A2433', msg: '', msgAt: 0, msgFx: 'glow', variant: 'A', theme: 'night' },
    ],
    lineColor: '#FFFFFF',
    overlapColor: '#FFD600',
  };
}

export function validTz(tz) {
  if (typeof tz !== 'string' || !tz || tz.length > 64) return false;
  try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return true; } catch { return false; }
}

const PERSON_RULES = {
  name: v => typeof v === 'string' && v.trim().length >= 1 && [...v.trim()].length <= NAME_MAX,
  tz: validTz,
  sleepStart: v => typeof v === 'string' && HHMM.test(v),
  sleepEnd: v => typeof v === 'string' && HHMM.test(v),
  awake: v => typeof v === 'string' && HEX.test(v),
  sleepColor: v => typeof v === 'string' && HEX.test(v),
  msg: v => typeof v === 'string' && [...v.trim()].length <= MSG_MAX,
  msgFx: v => MSG_FX.includes(v),
  variant: v => VARIANT_IDS.includes(v),
  theme: v => THEME_IDS.includes(v),
};
const SHARED_RULES = {
  lineColor: v => typeof v === 'string' && HEX.test(v),
  overlapColor: v => typeof v === 'string' && HEX.test(v),
};

function check(patch, rules) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return { ok: false, errors: ['body 必須是 JSON 物件'] };
  const errors = [], value = {};
  for (const [k, v] of Object.entries(patch)) {
    if (!(k in rules)) errors.push(`不認得的欄位：${k}`);
    else if (!rules[k](v)) errors.push(`欄位格式不對：${k}`);
    else value[k] = typeof v === 'string' && (k === 'name' || k === 'msg') ? v.trim() : v;
  }
  if (!Object.keys(value).length && !errors.length) errors.push('沒有任何欄位');
  return errors.length ? { ok: false, errors } : { ok: true, value };
}

/** 更新第 i 個人；回傳新的 state（不改動原物件） */
export function applyPersonPatch(state, i, patch, now = Date.now()) {
  if (i !== 0 && i !== 1) return { ok: false, errors: ['只有 0 或 1 兩個人'] };
  const r = check(patch, PERSON_RULES);
  if (!r.ok) return r;
  const next = structuredClone(state);
  Object.assign(next.people[i], r.value);
  if ('msg' in r.value) next.people[i].msgAt = now;
  next.version++;
  return { ok: true, state: next };
}

export function applySharedPatch(state, patch) {
  const r = check(patch, SHARED_RULES);
  if (!r.ok) return r;
  const next = structuredClone(state);
  Object.assign(next, r.value);
  next.version++;
  return { ok: true, state: next };
}
