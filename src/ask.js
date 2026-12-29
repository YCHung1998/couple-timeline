import Anthropic from '@anthropic-ai/sdk';
import { ROOM_ID } from './state.js';
import { validateAsk, answer, ASK_LIMIT } from './rag.js';
// 介面翻譯表：問問看用英日韓回答時，按鈕名稱要跟畫面上的一樣（src/rag.js uiTerms）
import EN_DICT from '../public/locales/en.json';
import JA_DICT from '../public/locales/ja.json';
import KO_DICT from '../public/locales/ko.json';

export async function ask(req, env, readBody, json) {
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
