// Cloudflare Worker：/api/* 處理同步，其餘交給 public/ 靜態檔。
// 每個房間（一對情侶）是一個 Durable Object，狀態存在它自己的 SQLite 儲存裡。
import { DurableObject } from 'cloudflare:workers';
import { ROOM_ID, defaultState, applyPersonPatch, applySharedPatch } from './state.js';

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
    const r = kind === 'person' ? applyPersonPatch(s, i, body) : applySharedPatch(s, body);
    if (!r.ok) return { status: 400, errors: r.errors };
    await this.ctx.storage.put('state', r.state);
    return { status: 200, state: r.state };
  }
}

const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });

async function readBody(req) {
  const text = await req.text();
  if (text.length > 2048) throw new Error('body 太大');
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
      // POST /api/rooms → 建立新房間
      if (url.pathname === '/api/rooms' && req.method === 'POST') {
        const body = await readBody(req);
        const room = newRoomId();
        const state = await env.ROOM.getByName(room).create(body.tz);
        return json({ room, state }, 201);
      }

      const m = url.pathname.match(/^\/api\/rooms\/([^/]+)(?:\/(people)\/([01])|\/(shared))?$/);
      if (!m || !ROOM_ID.test(m[1])) return json({ errors: ['找不到'] }, 404);
      const stub = env.ROOM.getByName(m[1]);

      // GET /api/rooms/:id → 目前狀態
      if (!m[2] && !m[4] && req.method === 'GET') {
        const state = await stub.read();
        return state ? json({ state }) : json({ errors: ['找不到這個房間'] }, 404);
      }
      // PATCH /api/rooms/:id/people/:i、PATCH /api/rooms/:id/shared
      if ((m[2] || m[4]) && req.method === 'PATCH') {
        const r = await stub.patch(m[2] ? 'person' : 'shared', m[3] === undefined ? null : +m[3], await readBody(req));
        return r.state ? json({ state: r.state }) : json({ errors: r.errors }, r.status);
      }
      return json({ errors: ['不支援的方法'] }, 405);
    } catch (e) {
      return json({ errors: [String(e.message || e)] }, 400);
    }
  },
};
