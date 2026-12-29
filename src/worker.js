// Cloudflare Worker：/api/* 處理同步，其餘交給 public/ 靜態檔。
// 每個房間（一對情侶）是一個 Durable Object，狀態存在它自己的 SQLite 儲存裡。
import { DurableObject } from 'cloudflare:workers';
import Anthropic from '@anthropic-ai/sdk';
import { defaultState, applyPersonPatch, applySharedPatch, applyFocus, route, rateHit, BODY_MAX, ROOM_ID } from './state.js';
import { validateAsk, answer, ASK_LIMIT } from './rag.js';
import { ogMeta } from './og.js';
// 介面翻譯表：問問看用英日韓回答時，按鈕名稱要跟畫面上的一樣（src/rag.js uiTerms）
import EN_DICT from '../public/locales/en.json';
import JA_DICT from '../public/locales/ja.json';
import KO_DICT from '../public/locales/ko.json';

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
  async hit(now, limit) {
    const r = rateHit(await this.ctx.storage.get('hits'), now, limit);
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

async function ask(req, env) {
  if (req.method !== 'POST') return json({ errors: ['不支援的方法'] }, 405);
  if (!/^application\/json\b/i.test(req.headers.get('content-type') || '')) return json({ errors: ['需要 JSON'] }, 415);
  if (!env.ANTHROPIC_API_KEY) return json({ errors: ['問問看還沒開通（伺服器沒有設定 ANTHROPIC_API_KEY）'] }, 503);
  const body = await readBody(req);
  if (typeof body.room !== 'string' || !ROOM_ID.test(body.room) || !(await env.ROOM.getByName(body.room).read())) return json({ errors: ['找不到這個房間'] }, 404);
  const v = validateAsk(body);
  if (!v.ok) return json({ errors: v.errors }, 400);
  const ip = req.headers.get('cf-connecting-ip') || 'unknown';
  if (env.LIMITER && !(await env.LIMITER.getByName('ask:' + ip).hit(Date.now(), ASK_LIMIT))) return json({ errors: ['問太多次了，請一小時後再試'] }, 429);
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  try {
    return json(await answer(env, v, params => client.beta.messages.create(params), { en: EN_DICT, ja: JA_DICT, ko: KO_DICT }));
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return json({ errors: ['助理現在太忙，等一下再問'] }, 503);
    if (e instanceof Anthropic.AuthenticationError) return json({ errors: ['問問看的設定有問題（API key）'] }, 503);
    if (e instanceof Anthropic.APIError) return json({ errors: ['助理暫時連不上，等一下再問'] }, 502);
    throw e;
  }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    // 首頁（只有這兩條路徑會先經過 worker，見 wrangler.jsonc 的 run_worker_first）：換掉分享預覽的語言與圖片網址
    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      const m = ogMeta(url.searchParams.get('lang'), url.origin, { en: EN_DICT, ja: JA_DICT, ko: KO_DICT }), res = await env.ASSETS.fetch(req);
      if (!(res.headers.get('content-type') || '').includes('text/html')) return res;
      return new HTMLRewriter()
        .on('meta[property="og:title"]', { element: e => e.setAttribute('content', m.title) })
        .on('meta[property="og:description"]', { element: e => e.setAttribute('content', m.description) })
        .on('meta[property="og:image"]', { element: e => e.setAttribute('content', m.image) })
        .transform(res);
    }
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);

    try {
      // POST /api/ask → 指引助理（說明書 RAG ＋ Claude）。要帶一個存在的房間 id，免得 API 被陌生人拿去用
      // 問問看還沒上線（Eason 2026-12-28：題庫與回答還沒盤點清楚前不推出）：要開時在 wrangler.jsonc 加回 ai／vectorize 綁定並設 ASK_ENABLED="true"
      if (url.pathname === '/api/ask' && env.ASK_ENABLED === 'true') return await ask(req, env);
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
