import { buildPushPayload } from '@block65/webcrypto-web-push';
import { overlapWindows, notifyOf } from '../public/core.mjs';
import { schedule, expire, expiryDue, markWarned } from './lifecycle.js';

export const pushReady = env => !!(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY && env.VAPID_SUBJECT);
export function validSubscription(sub) {
  try {
    const url = new URL(sub.endpoint);
    return url.protocol === 'https:' && !url.port && !url.username && !url.password &&
      /^(fcm\.googleapis\.com|(?:[a-z0-9-]+\.)*push\.apple\.com|updates\.push\.services\.mozilla\.com)$/.test(url.hostname) &&
      /^[-_a-zA-Z0-9]{87}$/.test(sub.keys.p256dh) && /^[-_a-zA-Z0-9]{22}$/.test(sub.keys.auth);
  } catch { return false; }
}

export async function reminders(db, state, now = Date.now()) {
  const timing = await db.get('timing');
  if (!timing) return;
  const times = [null,null];
  for (const i of [0,1]) {
    const prefs = notifyOf(state.people[i]);
    if (!prefs.overlap || !(await db.get('push' + i))) continue;
    const lead = prefs.overlapLead * 60000;
    const slots = overlapWindows(state, now, 72 * 3600000, 12);
    const next = slots.kind === 'free' && slots.list.find(x => x.start - lead > now);
    if (next) times[i] = next.start - lead;
  }
  await db.put('timing', { ...timing, reminders: times });
  await schedule(db);
}

export async function deliver(db, env, i, kind, send) {
  send ||= async (sub, body) => {
    const payload = await buildPushPayload({ data: JSON.stringify(body), options: { ttl: 300 } }, sub, {
      publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY, subject: env.VAPID_SUBJECT,
    });
    return fetch(sub.endpoint, { ...payload, redirect: 'error' });
  };
  const name = 'push' + i;
  const sub = await db.get(name);
  if (!sub || !pushReady(env)) return;
  try {
    const result = await send(sub, { kind, lang: sub.lang });
    if ([404,410].includes(result.status)) {
      if ((await db.get(name))?.endpoint === sub.endpoint) await db.delete(name);
    } else if (!result.ok) console.error(JSON.stringify({event:'push_error', status:result.status}));
  } catch { console.error(JSON.stringify({ event:'push_error' })); }
}

// DO 的 alarm：到期清除 → 清除前提醒（#31）→ 共同時光提醒，最後排下一次
export async function wake(ctx, env, now = Date.now(), send) {
  if (await expire(ctx, now)) return;
  const db = ctx.storage;
  let timing = await db.get('timing');
  // 清除前提醒只有開了網頁推播的人收得到（不收 email、電話）
  const k = expiryDue(timing, now);
  if (k !== null) {
    timing = markWarned(timing, k);
    await db.put('timing', timing);
    for (const i of [0,1]) ctx.waitUntil(deliver(db, env, i, k ? 'expiry1' : 'expiry7', send));
  }
  for (const i of [0,1]) {
    const at = timing?.reminders?.[i];
    if (at && at <= now && now - at < 300000) ctx.waitUntil(deliver(db, env, i, 'overlap', send));
  }
  const state = await db.get('state');
  if (state) await reminders(db, state, now);
  else await schedule(db);
}
