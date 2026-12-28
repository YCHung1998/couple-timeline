// 端對端煙霧測試：先 `npm run dev`，再 `npm run smoke`（預設打 http://localhost:8787）
import assert from 'node:assert/strict';
const BASE = process.env.BASE || 'http://localhost:8787';
const call = async (method, path, body) => {
  const r = await fetch(BASE + path, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  return { status: r.status, data: await r.json().catch(() => null), type: r.headers.get('content-type') };
};

const home = await fetch(BASE + '/?room=x&me=0');
assert.equal(home.status, 200); assert.match(await home.text(), /我們的時間/);
console.log('✔ 首頁靜態檔');

const c = await call('POST', '/api/rooms', { tz: 'Asia/Taipei' });
assert.equal(c.status, 201); const room = c.data.room;
assert.equal(c.data.state.people[0].tz, 'Asia/Taipei');
console.log('✔ 建立房間', room);

// 甲送訊息、乙加入並設時區，雙方讀到同一份
await call('PATCH', `/api/rooms/${room}/people/0`, { msg: '剛下班 🚇', name: 'Eason' });
await call('PATCH', `/api/rooms/${room}/people/1`, { tz: 'America/New_York', name: 'Blaire' });
const r1 = await call('GET', `/api/rooms/${room}`);
assert.equal(r1.data.state.people[0].msg, '剛下班 🚇');
assert.equal(r1.data.state.people[1].tz, 'America/New_York');
assert.equal(r1.data.state.version, 3);
console.log('✔ 雙方修改都同步到同一份狀態（version 3）');

const sh = await call('PATCH', `/api/rooms/${room}/shared`, { lineColor: '#ff0000' });
assert.equal(sh.data.state.lineColor, '#ff0000');
console.log('✔ 共用顏色');

// iOS 捷徑：專注模式開／關（POST、不需要 body）
const fo = await call('POST', `/api/rooms/${room}/people/0/focus/on`);
assert.equal(fo.status, 200); assert.equal(fo.data.focus.on, true);
assert.equal((await call('GET', `/api/rooms/${room}/people/0/focus/on`)).status, 405);
assert.equal((await call('POST', `/api/rooms/${room}/people/0/focus/off`)).data.focus.on, false);
console.log('✔ 專注模式（捷徑）路由');

assert.equal((await call('PATCH', `/api/rooms/${room}/people/0`, { tz: 'Mars/Base' })).status, 400);
assert.equal((await call('PATCH', `/api/rooms/${room}/people/2`, { name: 'x' })).status, 404);
assert.equal((await call('GET', '/api/rooms/doesnotexist_aaaaaaaaaaaa')).status, 404);
assert.equal((await call('GET', '/api/rooms/bad')).status, 404);
assert.equal((await call('PATCH', `/api/rooms/${room}/people/0`, { msg: 'x'.repeat(3000) })).status, 400);
console.log('✔ 壞資料、不存在的房間都被擋下');
console.log('全部通過');
