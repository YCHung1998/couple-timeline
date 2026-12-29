import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as state from '../src/state.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
// Node 沒有 cloudflare:workers，替換平台基底，保留真正的 fetch 與路由。
const src = read('src/worker.js').replace(/^import .*$/gm, '').replaceAll('export class', 'class').replace('export default', 'return');
const worker = Function('DurableObject', 'INCLUDE_RAG', ...Object.keys(state), src)(class {}, false, ...Object.values(state));
const id = 'private_room_aaaaaaaaaaa';
const url = 'https://example.test/api/rooms/' + id;

test('#7 靜態頁不送來源、不允許內嵌或跨站腳本', () => {
  const headers = read('public/_headers');
  for (const rule of ['/*', 'Referrer-Policy: no-referrer', "script-src 'self';", "frame-ancestors 'none'", 'X-Content-Type-Options: nosniff', 'Permissions-Policy: camera=(), microphone=(), geolocation=()'])
    assert.ok(headers.includes(rule), rule);
});

test('#9 JSON 格式錯誤、過大與儲存服務錯誤分開處理', async t => {
  const log = t.mock.method(console, 'error', () => {});
  const env = { ROOM: { getByName: () => ({ snapshot: async () => { throw Error(id); } }) } };
  for (const [body, status] of [['{', 400], ['null', 400], ['[]', 400], ['字'.repeat(3000), 413]]) {
    const result = await worker.fetch(new Request(url + '/shared', { method: 'PATCH', body }), env);
    assert.equal(result.status, status);
  }
  const result = await worker.fetch(new Request(url), env);
  assert.equal(result.status, 500);
  assert.doesNotMatch(await result.text(), new RegExp(id));
  assert.deepEqual(log.mock.calls.map(c => JSON.parse(c.arguments[0])), [{ event: 'api_error', operation: 'get', status: 500 }]);
});
