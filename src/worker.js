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
    return { status: 200, state: r.state };
  }
}

// 建立房間的次數限制：每個 IP 一個小小的 Durable Object，記最近一小時建立的時間（SQLite 儲存，免費方案可用）
export class Limiter extends DurableObject {
  async hit(now) {
    const r = rateHit(await this.ctx.storage.get('hits'), now);
    await this.ctx.storage.put('hits', r.hits);
    return r.ok;
  }
}

const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });

// body 上限算位元組（中文一個字 3 bytes）；有 Content-Length 就先看，太大不用讀完
async function readBody(req) {
  const declared = +req.headers.get('content-length');
  if (declared > BODY_MAX) throw new Error('body 太大');
  const text = await req.text();
  if (new TextEncoder().encode(text).length > BODY_MAX) throw new Error('body 太大');
  return JSON.parse(text || '{}');
}

function newRoomId() {
  const b = crypto.getRandomValues(new Uint8Array(18));   // 144 bits
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);

    try {
      const r = route(req.method, url.pathname);
      if (!r) return json({ errors: ['找不到'] }, 404);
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
      return json({ errors: [String(e.message || e)] }, 400);
    }
  },
};
