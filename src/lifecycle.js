// 每人只綁定第一支裝置。憑證不進共用狀態，房間搬移只複製雜湊。
const DAY = 86400000;
const validKey = key => typeof key === 'string' && /^[a-f0-9]{64}$/.test(key);
async function digest(key) {
  if (!validKey(key)) return '';
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,'0')).join('');
}
export const denied = { status: 403, errors: ['這支裝置沒有管理權限'] };
export const gone = { status: 410, errors: ['連結已失效'] };

// 清除前提醒：倒數 7 天、倒數 1 天（#31）。warned[k] 記「已經為哪一個到期時間提醒過」，有人使用、到期日往後延就自動重新算
export const KEEP = 180 * DAY;
const WARN = [7 * DAY, DAY];
const warnTimes = timing => WARN.map((d, k) => timing.warned?.[k] === timing.expires ? null : timing.expires - d);
export function expiryDue(timing, now) {
  if (!timing?.expires || now >= timing.expires) return null;
  // 兩則同時到（alarm 晚醒）只推倒數 1 天那則
  for (const k of [1, 0]) if (now >= timing.expires - WARN[k] && timing.warned?.[k] !== timing.expires) return k;
  return null;
}
export function markWarned(timing, k) {
  const warned = [...(timing.warned || [null, null])];
  for (let j = 0; j <= k; j++) warned[j] = timing.expires;
  return { ...timing, warned };
}

export async function schedule(storage) {
  const timing = (await storage.get('timing')) || {};
  const times = [timing.expires, ...(timing.reminders || []), ...(timing.expires ? warnTimes(timing) : [])].filter(Number.isFinite);
  if (times.length) await storage.setAlarm(Math.min(...times));
}

// 「使用」＝任何一方對這個房間的一次成功請求（#31）。回傳這次延長前還剩多久
export async function touch(storage, now = Date.now()) {
  const timing = (await storage.get('timing')) || {};
  const left = timing.expires ? timing.expires - now : Infinity;
  // 只更新到期時間。既有 alarm 先醒來檢查，不必每次存取都重新排程。
  await storage.put('timing', { ...timing, expires: now + KEEP });
  if (!timing.expires) await schedule(storage);
  return left;
}

export async function lookup(storage, key, now = Date.now()) {
  const state = await storage.get('state');
  if (state) {
    const left = await touch(storage, now);
    const pending = await storage.get('pending');
    return { status: 200, state, pending, renewed: left <= 30 * DAY, soon: left <= 7 * DAY, expires: now + KEEP };
  }
  const hash = await digest(key);
  // 刪除或閒置清除後先封存 30 天（#30）：只有綁定過的裝置看得到「可以恢復」
  const archived = await storage.get('archived');
  if (archived) return hash && archived.until > now && archived.keys.includes(hash) ? { ...gone, archived: { until: archived.until } } : gone;
  const moved = await storage.get('moved');
  if (!moved) return { status: 404, errors: ['找不到這個房間'] };
  if (hash && moved.until > now && moved.keys.includes(hash)) return { ...gone, room: moved.room };
  return gone;
}

const closeSockets = ctx => {
  for (const ws of ctx.getWebSockets()) {
    try { ws.close(4001, 'Room closed'); } catch {}
  }
};
// 換連結：舊 id 只留 30 天的轉址
export async function clearRoom(ctx, redirect) {
  const db = ctx.storage;
  const moved = { ...redirect, until: Date.now() + 30 * DAY, keys: redirect?.keys || [] };
  const names = [...(await db.list()).keys()];
  // SQLite DO 的同步交易讓舊資料與轉址一起切換。
  await db.transaction(async tx => {
    await tx.delete(names);
    await tx.put('moved', moved);
    await tx.setAlarm(moved.until);
  });
  closeSockets(ctx);
}
// 刪除、閒置清除（#30）：整份資料原樣收進 archived，30 天後 alarm 才 deleteAll。存在同一個 DO，不用別的服務
export async function archiveRoom(ctx, now = Date.now()) {
  const db = ctx.storage;
  const data = Object.fromEntries(await db.list());
  const keys = (data.keys || []).filter(Boolean);
  const archived = { data, at: now, until: now + 30 * DAY, keys };
  await db.transaction(async tx => {
    await tx.delete(Object.keys(data));
    await tx.put('archived', archived);
    await tx.setAlarm(archived.until);
  });
  closeSockets(ctx);
}
async function restoreRoom(ctx, hash, now) {
  const db = ctx.storage, archived = await db.get('archived');
  if (!archived || archived.until <= now || !archived.keys.includes(hash)) return archived ? gone : { status: 404, errors: ['找不到這個房間'] };
  await db.transaction(async tx => {
    await tx.delete('archived');
    await tx.put(archived.data);
  });
  await touch(db, now);
  await schedule(db);
  return { status: 200, restored: true };
}
const purge = async db => { await db.deleteAll(); return { status: 200, deleted: true, purged: true }; };

export async function manage(ctx, action, i, key, migrate, now = Date.now()) {
  const hash = await digest(key);
  if (!hash || (i !== 0 && i !== 1)) return denied;
  const db = ctx.storage;
  const state = await db.get('state');
  if (!state) {
    if (action === 'restore') return restoreRoom(ctx, hash, now);
    const archived = await db.get('archived');
    // 封存中也能「永久刪除」（不等 30 天）
    if (action === 'purge' && archived?.keys.includes(hash)) return purge(db);
    return lookup(db, key, now);
  }
  const keys = (await db.get('keys')) || [null, null];
  if (action === 'bind' && !keys[i] && state.people[i].tz && (state.people[i].onboarded || !['我','對方'].includes(state.people[i].name))) {
    if (keys[1-i] === hash) return denied;
    keys[i] = hash;
    await db.put('keys', keys);
  }
  if (keys[i] !== hash) return denied;
  await touch(db, now);
  if (action === 'bind' || action === 'check') return { status: 200, bound: true };
  if (action === 'delete') {
    await archiveRoom(ctx, now);
    return { status: 200, deleted: true, until: now + 30 * DAY };
  }
  if (action === 'purge') return purge(db);
  if (action !== 'rotate' || !keys[1-i]) return { status: 409, errors: ['等待對方綁定裝置'] };
  const pending = await db.get('pending');
  if (pending !== 1-i) {
    await db.put('pending', i);
    for (const ws of ctx.getWebSockets()) {
      try { ws.send(JSON.stringify({ state, pending: i })); } catch {}
    }
    return { status: 202, pending: i };
  }
  const room = await migrate(Object.fromEntries(await db.list()));
  await clearRoom(ctx, { room, keys });
  return { status: 200, room };
}

export async function expire(ctx, now = Date.now()) {
  const db = ctx.storage;
  const kept = (await db.get('moved')) || (await db.get('archived'));
  if (kept) {
    if (now >= kept.until) await db.deleteAll();
    else await db.setAlarm(kept.until);
    return true;
  }
  const timing = await db.get('timing');
  if (!timing || timing.expires > now) return false;
  await archiveRoom(ctx, now);
  return true;
}
