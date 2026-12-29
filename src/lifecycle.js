// 每人綁一支裝置；換手機由對方核可或用恢復碼（#29）。憑證不進共用狀態，伺服器只存雜湊，房間搬移只複製雜湊。
const DAY = 86400000, MIN = 60000;
export const CONFIRM_WAIT = DAY;      // 換連結等對方確認最多 24 小時，之後發起的人可以直接換（Eason 2026-12-29）
const validKey = key => typeof key === 'string' && /^[a-f0-9]{64}$/.test(key);
const sha = async text => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))), b => b.toString(16).padStart(2,'0')).join('');
const digest = async key => validKey(key) ? sha(key) : '';
const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2,'0')).join('');
// 恢復碼：16 個字（80 bits），去掉容易看錯的 0 O 1 I；輸入時不分大小寫、可以有空白或「-」
const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const newRecovery = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => ABC[b % 32]).join('').replace(/(.{4})(?=.)/g, '$1-');
const recoveryHash = code => sha('recovery:' + String(code || '').toUpperCase().replace(/[^0-9A-Z]/g, ''));
// 6 位數核可碼，10 分鐘有效，最多輸錯 5 次
const newCode = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, '0');
const codeHash = code => sha('approve:' + String(code || '').replace(/\D/g, ''));
// 最近打開的、沒有綁定的裝置（#29）：只記時間和裝置種類，不記 IP
export function uaKind(ua = '') {
  if (/Scriptable/i.test(ua)) return 'widget';
  if (/iPhone|iPad|iPod/.test(ua)) return 'iphone';
  if (/Android/.test(ua)) return 'android';
  if (/Macintosh/.test(ua)) return 'mac';
  if (/Windows/.test(ua)) return 'windows';
  return 'other';
}
const allKeys = async db => {
  const keys = (await db.get('keys')) || [null, null], widgets = (await db.get('widgets')) || [[], []];
  return { keys, widgets, every: [...keys.filter(Boolean), ...widgets.flat()] };
};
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

export async function lookup(storage, key, now = Date.now(), ua) {
  const state = await storage.get('state');
  if (state) {
    const left = await touch(storage, now);
    const pending = await storage.get('pending'), pendingAt = await storage.get('pendingAt');
    const hash = await digest(key), { keys, every } = await allKeys(storage);
    const mine = !!hash && keys.includes(hash);
    let seen = (await storage.get('seen')) || [];
    if (ua !== undefined && !(hash && every.includes(hash))) {
      // 同一支裝置 10 分鐘內只記一次，免得每 15 秒的同步都寫一次。by＝這支裝置憑證雜湊的前段：它之後綁定成功就把紀錄拿掉（自己第一次打開不算）
      const kind = uaKind(ua), by = hash.slice(0, 16), same = x => x.kind === kind && (x.by || '') === by;
      if (!seen.some(x => same(x) && now - x.at < 10 * MIN)) {
        seen = [{ at: now, kind, ...(by && { by }) }, ...seen.filter(x => !same(x))].slice(0, 5);
        await storage.put('seen', seen);
      }
    }
    const out = { status: 200, state, pending, renewed: left <= 30 * DAY, soon: left <= 7 * DAY, expires: now + KEEP, bound: keys.map(Boolean) };
    if (pending === 0 || pending === 1) out.pendingAt = pendingAt;
    if (mine) out.seen = seen.map(({ at, kind }) => ({ at, kind }));
    return out;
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

export async function manage(ctx, action, i, key, migrate, now = Date.now(), body = {}) {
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
  const { keys, widgets } = await allKeys(db);
  // 小工具第一次執行：拿一次性的配對碼（或舊版程式裡的裝置憑證）換一把小工具專用的憑證
  if (action === 'widget') {
    const pairs = (await db.get('pairs')) || [];
    const pair = pairs.find(p => p.for === i && p.hash === hash && p.until > now);
    if (!pair && keys[i] !== hash) return denied;
    if (pair) await db.put('pairs', pairs.filter(p => p !== pair));
    const widgetKey = hex(32);
    widgets[i] = [...widgets[i], await sha(widgetKey)].slice(-5);
    await db.put('widgets', widgets);
    await touch(db, now);
    return { status: 200, widgetKey };
  }
  let recovery;
  if (action === 'bind' && keys[i] !== hash) {
    if (!keys[i]) {
      if (!(state.people[i].tz && (state.people[i].onboarded || !['我','對方'].includes(state.people[i].name)))) return denied;
      if (keys[1-i] === hash) return denied;
    } else if (body.code) {
      // 換手機：對方按「允許新裝置」給的 6 位數
      const approval = await db.get('approval');
      if (!approval || approval.for !== i || approval.until <= now) return denied;
      if (approval.code !== await codeHash(body.code)) {
        if (++approval.tries >= 5) await db.delete('approval'); else await db.put('approval', approval);
        return denied;
      }
      await db.delete('approval');
    } else if (body.recovery) {
      // 兩個人都換手機：用綁定時給的恢復碼，用過就換一組新的
      const saved = (await db.get('recovery')) || [null, null];
      if (!saved[i] || saved[i] !== await recoveryHash(body.recovery)) return denied;
    } else return denied;
    if (keys[1-i] === hash) return denied;
    keys[i] = hash;
    await db.put('keys', keys);
    const seen = (await db.get('seen')) || [];
    if (seen.some(x => x.by === hash.slice(0, 16))) await db.put('seen', seen.filter(x => x.by !== hash.slice(0, 16)));
    recovery = newRecovery();
    const saved = (await db.get('recovery')) || [null, null];
    saved[i] = await recoveryHash(recovery);
    await db.put('recovery', saved);
  }
  if (keys[i] !== hash) return denied;
  await touch(db, now);
  if (action === 'bind' || action === 'check') return { status: 200, bound: true, ...(recovery && { recovery }) };
  if (action === 'recovery') {
    recovery = newRecovery();
    const saved = (await db.get('recovery')) || [null, null];
    saved[i] = await recoveryHash(recovery);
    await db.put('recovery', saved);
    return { status: 200, recovery };
  }
  if (action === 'approve') {
    const code = newCode(), until = now + 10 * MIN;
    await db.put('approval', { for: 1-i, code: await codeHash(code), until, tries: 0 });
    return { status: 200, code, until };
  }
  if (action === 'pair') {
    const token = hex(32), until = now + DAY;
    const pairs = ((await db.get('pairs')) || []).filter(p => p.until > now);
    await db.put('pairs', [...pairs, { for: i, hash: await sha(token), until }].slice(-5));
    return { status: 200, pair: token, until };
  }
  if (action === 'revokeWidgets') {
    widgets[i] = [];
    await db.put('widgets', widgets);
    await db.put('pairs', ((await db.get('pairs')) || []).filter(p => p.for !== i));
    return { status: 200, revoked: true };
  }
  if (action === 'delete') {
    await archiveRoom(ctx, now);
    return { status: 200, deleted: true, until: now + 30 * DAY };
  }
  if (action === 'purge') return purge(db);
  if (action !== 'rotate') return { status: 400, errors: ['不支援的動作'] };
  const pending = await db.get('pending'), pendingAt = await db.get('pendingAt');
  // 直接換：對方還沒綁定（舊的邀請連結立刻失效）、對方確認、或等了 24 小時對方都沒確認
  const direct = !keys[1-i] || pending === 1-i || (pending === i && now - pendingAt >= CONFIRM_WAIT);
  if (!direct) {
    if (pending !== i) {
      await db.put('pending', i);
      await db.put('pendingAt', now);
    }
    const at = pending === i ? pendingAt : now;
    for (const ws of ctx.getWebSockets()) {
      try { ws.send(JSON.stringify({ state, pending: i, pendingAt: at })); } catch {}
    }
    return { status: 202, pending: i, pendingAt: at, notify: pending === i ? undefined : 1-i };
  }
  const data = Object.fromEntries(await db.list());
  for (const name of ['pending','pendingAt','approval','pairs','seen']) delete data[name];
  const room = await migrate(data);
  await clearRoom(ctx, { room, keys: [...keys.filter(Boolean), ...widgets.flat()] });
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
