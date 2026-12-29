// Cloudflare Worker：/api/* 處理同步，其餘交給 public/ 靜態檔。
// 每個房間（一對情侶）是一個 Durable Object，狀態存在它自己的 SQLite 儲存裡。
import { DurableObject } from 'cloudflare:workers';
import { defaultState, applyPersonPatch, applySharedPatch, applyFocus, route, rateHit, BODY_MAX } from './state.js';
export class Room extends DurableObject {
  async read() { return (await this.ctx.storage.get('state')) ?? null; }

  async create(creatorTz) {
    if (await this.read()) return null;
    const s = defaultState(creatorTz);
    await this.ctx.storage.put('state', s);
    return s;
  }

  async patch(kind, i, body) {
    const s = await this.read();
    if (!s) return { status: 404, errors: ['找不到這個房間'] };
    const r = kind === 'person' ? applyPersonPatch(s, i, body) : kind === 'focus' ? applyFocus(s, i, body.on) : applySharedPatch(s, body);
    if (!r.ok) return { status: 400, errors: r.errors };
    await this.ctx.storage.put('state', r.state);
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
    server.send(JSON.stringify({ state }));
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
        const state = await stub.read();
        return state ? json({ state }) : json({ errors: ['找不到這個房間'] }, 404);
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
