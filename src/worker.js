// Cloudflare Worker：/api/* 處理同步，其餘交給 public/ 靜態檔。
// 每個房間（一對情侶）是一個 Durable Object，狀態存在它自己的 SQLite 儲存裡。
import { widgetSvg } from './widget-image.js';
import { manage, lookup, expire, schedule, touch } from './lifecycle.js';
import { deliver, reminders, pushReady, validSubscription } from './push.js';
import { DurableObject } from 'cloudflare:workers';
import { defaultState, applyPersonPatch, applySharedPatch, applyFocus, route, rateHit, BODY_MAX } from './state.js';
import { ogMeta } from './og.js';
export class Room extends DurableObject {
  async read() { return (await this.ctx.storage.get('state')) ?? null; }

  async snapshot(key) { return lookup(this.ctx.storage, key); }

  async receive(data) {
    if ((await this.ctx.storage.list()).size) return false;
    delete data.pending;
    await this.ctx.storage.put(data);
    await schedule(this.ctx.storage);
    return true;
  }

  async control(action, i, key, body) {
    return this.ctx.blockConcurrencyWhile(async () => {
      if (action === 'subscribe' || action === 'unsubscribe') {
        const auth = await manage(this.ctx, 'check', i, key);
        if (!auth.bound) return auth;
        const db = this.ctx.storage;
        if (action === 'unsubscribe') await db.delete('push' + i);
        else {
          if (!pushReady(this.env)) return { status: 503 };
          if (!validSubscription(body)) return { status: 400 };
          const { endpoint, keys, lang } = body;
          await db.put('push' + i, { endpoint, keys, lang });
        }
        await reminders(db, await this.read());
        return { status: 200, ok: true };
      }
      return manage(this.ctx, action, i, key, async data => {
        const id = newRoomId();
        if (!await this.env.ROOM.getByName(id).receive(data)) throw Error('migration');
        return id;
      });
    });
  }

  async alarm() {
    if (await expire(this.ctx)) return;
    const db = this.ctx.storage, timing = await db.get('timing');
    const now = Date.now();
    for (const i of [0,1]) {
      const at = timing?.reminders?.[i];
      if (at && at <= now && now - at < 300000) this.ctx.waitUntil(deliver(db, this.env, i, 'overlap'));
    }
    const state = await this.read();
    if (state) await reminders(db, state, now);
  }

  async create(creatorTz) {
    if (await this.read()) return null;
    const s = defaultState(creatorTz);
    await this.ctx.storage.put('state', s);
    await touch(this.ctx.storage);
    return s;
  }

  async patch(kind, i, body) {
    const s = await this.read();
    if (!s) return { status: 404, errors: ['找不到這個房間'] };
    const r = kind === 'person' ? applyPersonPatch(s, i, body) : kind === 'focus' ? applyFocus(s, i, body.on) : applySharedPatch(s, body);
    if (!r.ok) return { status: 400, errors: r.errors };
    await this.ctx.storage.put('state', r.state);
    await touch(this.ctx.storage);
    if (pushReady(this.env)) {
      await reminders(this.ctx.storage, r.state);
      if (kind === 'person' && body.ping === true && r.state.people[1-i].notify?.ping)
        this.ctx.waitUntil(deliver(this.ctx.storage, this.env, 1-i, 'heart'));
    }
    const update = JSON.stringify({ state: r.state });
    for (const socket of this.ctx.getWebSockets()) {
      try { socket.send(update); } catch { /* 已斷線的訂閱者不影響寫入 */ }
    }
    return { status: 200, state: r.state };
  }

  async fetch() {
    const state = await this.read();
    if (!state) return json({ errors: ['找不到這個房間'] }, 404);
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    await touch(this.ctx.storage);
    server.send(JSON.stringify({ state, pending: await this.ctx.storage.get('pending') }));
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(socket) { socket.close(1008, 'Read only'); }
  webSocketClose(socket) { socket.close(1000); }
  webSocketError(socket) {
    try { socket.close(1011); } catch {}
  }
}

// 建立房間的次數限制：每個 IP 一個小小的 Durable Object，記最近一小時建立的時間（SQLite 儲存，免費方案可用）
export class Limiter extends DurableObject {
  async hit(now, limit) {
    const r = rateHit(await this.ctx.storage.get('hits'), now, limit);
    await this.ctx.storage.put('hits', r.hits);
    return r.ok;
  }
}

const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });

class InputError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

// body 上限算位元組（中文一個字 3 bytes）；有 Content-Length 就先看，太大不用讀完
async function readBody(req) {
  const declared = +req.headers.get('content-length');
  if (declared > BODY_MAX) throw new InputError(413, 'body 太大');
  const text = await req.text();
  if (new TextEncoder().encode(text).length > BODY_MAX) throw new InputError(413, 'body 太大');
  let value;
  try { value = JSON.parse(text); }
  catch { throw new InputError(400, '需要 JSON'); }
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new InputError(400, '需要 JSON');
  return value;
}

function newRoomId() {
  const b = crypto.getRandomValues(new Uint8Array(18));   // 144 bits
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    // 首頁（只有這兩條路徑會先經過 worker，見 wrangler.jsonc 的 run_worker_first）：換掉分享預覽的語言與圖片網址
    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      const m = ogMeta(url.searchParams.get('lang'), url.origin), res = await env.ASSETS.fetch(req);
      if (!(res.headers.get('content-type') || '').includes('text/html')) return res;
      return new HTMLRewriter()
        .on('meta[property="og:title"]', { element: e => e.setAttribute('content', m.title) })
        .on('meta[property="og:description"]', { element: e => e.setAttribute('content', m.description) })
        .on('meta[property="og:image"]', { element: e => e.setAttribute('content', m.image) })
        .transform(res);
    }
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);

    let operation = 'unknown';
    try {
      // POST /api/ask → 指引助理（說明書 RAG ＋ Claude）。要帶一個存在的房間 id，免得 API 被陌生人拿去用
      // 問問看還沒上線（Eason 2026-12-28：題庫與回答還沒盤點清楚前不推出）：要開時在 wrangler.jsonc 將 INCLUDE_RAG 改成 true，加回 ai／vectorize 綁定並設 ASK_ENABLED="true"
      if (INCLUDE_RAG && url.pathname === '/api/ask' && env.ASK_ENABLED === 'true') {
        operation = 'ask';
        const { ask } = await import('./ask.js');
        return await ask(req, env, readBody, json);
      }
      if (url.pathname === '/api/push-key' && req.method === 'GET')
        return json({ key: pushReady(env) ? env.VAPID_PUBLIC_KEY : null });
      const control = url.pathname.match(/^\/api\/rooms\/([a-zA-Z0-9_-]{20,40})(?:\/(bind|rotate|subscribe|unsubscribe))?$/);
      const key = req.headers.get('X-Device-Key');
      if (control && (control[2] ? req.method === 'POST' : req.method === 'DELETE')) {
        operation = control[2] || 'delete';
        const data = await readBody(req);
        const result = await env.ROOM.getByName(control[1]).control(operation, data.me, key, data);
        return json(result, result.status);
      }
      const img = url.pathname.match(/^\/api\/rooms\/([a-zA-Z0-9_-]{20,40})\/widget\.(svg|png)$/);
      if (img && req.method === 'GET') {
        operation = 'widget';
        if (img[2] === 'png' && !INCLUDE_PNG) return json({ errors: ['PNG unavailable'] }, 503);
        const result = await env.ROOM.getByName(img[1]).snapshot(null);
        if (!result.state) return json(result, result.status);
        const svg = widgetSvg(result.state, url.searchParams, Date.now());
        const headers = { 'Content-Type': img[2] === 'svg' ? 'image/svg+xml' : 'image/png', 'Cache-Control': 'private, no-store',
          'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox", 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff' };
        if (INCLUDE_PNG && img[2] === 'png') {
          const { toPng } = await import('./widget-png.js');
          return new Response(await toPng(svg, env), { headers });
        }
        return new Response(svg, { headers });
      }
      const r = route(req.method, url.pathname);
      if (!r) return json({ errors: ['找不到'] }, 404);
      operation = r.kind;
      // POST /api/rooms → 建立新房間
      if (r.kind === 'create') {
        // 一定要 JSON：別的網站用表單（text/plain）偷偷送不出這種請求（瀏覽器會先問，我們沒有開放跨站）
        if (!/^application\/json\b/i.test(req.headers.get('content-type') || '')) return json({ errors: ['需要 JSON'] }, 415);
        const ip = req.headers.get('cf-connecting-ip') || 'unknown';
        if (env.LIMITER && !(await env.LIMITER.getByName('create:' + ip).hit(Date.now()))) return json({ errors: ['建立太多次了，請一小時後再試'] }, 429);
        const body = await readBody(req);
        const room = newRoomId();
        const state = await env.ROOM.getByName(room).create(body.tz);
        return json({ room, state }, 201);
      }
      const stub = env.ROOM.getByName(r.room);
      // GET /api/rooms/:id → 目前狀態
      if (r.kind === 'get') {
        if (req.headers.get('Upgrade')?.toLowerCase() === 'websocket') {
          if (req.headers.get('Origin') !== url.origin) return new Response(null, { status: 403 });
          return await stub.fetch(req);
        }
        const result = await stub.snapshot(key);
        return json(result, result.status);
      }
      // PATCH /api/rooms/:id/people/:i、PATCH /api/rooms/:id/shared
      if (r.kind === 'person' || r.kind === 'shared') {
        const p = await stub.patch(r.kind, r.kind === 'person' ? r.i : null, await readBody(req));
        return p.state ? json({ state: p.state }) : json({ errors: p.errors }, p.status);
      }
      // POST /api/rooms/:id/people/:i/focus/on|off（iOS 捷徑「專注模式」自動化；不看 body）
      if (r.kind === 'focus') {
        const p = await stub.patch('focus', r.i, { on: r.on });
        return p.state ? json({ ok: true, focus: p.state.people[r.i].focus }) : json({ errors: p.errors }, p.status);
      }
      return json({ errors: ['不支援的方法'] }, 405);
    } catch (e) {
      if (e instanceof InputError) return json({ errors: [e.message] }, e.status);
      console.error(JSON.stringify({ event: 'api_error', operation, status: 500 }));
      return json({ errors: ['伺服器出錯，等一下再試'] }, 500);
    }
  },
};
