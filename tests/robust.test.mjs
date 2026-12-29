// 第 5 輪：穩健性（伺服器驗證、日光節約時間、小工具快取與自我更新、時鐘誤差）：node --test tests/robust.test.mjs
// 每一項都先重現審查報告（review3/robustness.md）裡的情境，再確認修好。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { defaultState, applyPersonPatch, applySharedPatch, nextLocalTime, canonTz, validTz, cleanText, rateHit, BODY_MAX } from '../src/state.js';
import { pingLine, activeStatus, focusOn, status, overlapWindows, local, SKEW, MIN, H } from '../public/core.mjs';
import { installScriptable, shownText, footerOf } from './scriptable-mock.mjs';
import { appSource } from './app-source.mjs';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const iso = t => new Date(t).toISOString();

test('欄位驗證：繼承來的鍵（toString、constructor、__proto__…）不能繞過驗證', () => {
  const s = defaultState('Asia/Taipei');
  for (const k of ['toString', 'valueOf', 'constructor', 'hasOwnProperty', 'isPrototypeOf']) {
    assert.equal(applyPersonPatch(s, 0, { [k]: 'x' }).ok, false, k);
    assert.equal(applySharedPatch(s, { [k]: 'x' }).ok, false, 'shared ' + k);
  }
  const proto = JSON.parse('{"__proto__": {"name": "hacked"}}');   // JSON.parse 會做出真正叫 __proto__ 的鍵
  assert.equal(applyPersonPatch(s, 0, proto).ok, false);
  assert.equal(applySharedPatch(s, proto).ok, false);
  assert.equal({}.name, undefined, '沒有污染 Object.prototype');
});

test('「要睡了」到起床時間：日光節約時間切換那天也是當地的起床時間', () => {
  // 紐約 2027-03-14 01:30 EST（凌晨 2 點跳到 3 點），起床 08:00 → 當地 08:00 EDT＝12:00Z（以前算成 13:00Z＝當地 09:00）
  const spring = Date.UTC(2027, 2, 14, 6, 30);
  assert.equal(iso(nextLocalTime('America/New_York', '08:00', spring)), '2027-03-14T12:00:00.000Z');
  // 2027-11-07 01:30 EDT（凌晨 2 點退回 1 點）→ 08:00 EST＝13:00Z
  assert.equal(iso(nextLocalTime('America/New_York', '08:00', Date.UTC(2027, 10, 7, 5, 30))), '2027-11-07T13:00:00.000Z');
  // 倫敦 2027-03-28 00:30 GMT → 08:00 BST＝07:00Z
  assert.equal(iso(nextLocalTime('Europe/London', '08:00', Date.UTC(2027, 2, 28, 0, 30))), '2027-03-28T07:00:00.000Z');
  // 半小時時區、已經過了起床時間 → 隔天
  assert.equal(iso(nextLocalTime('Asia/Kolkata', '07:30', Date.UTC(2026, 11, 24, 3, 0))), '2026-12-25T02:00:00.000Z');
  // 透過一鍵狀態：until 就是這個
  const s = defaultState('America/New_York');
  Object.assign(s.people[0], { sleepEnd: '08:00' });
  assert.equal(iso(applyPersonPatch(s, 0, { status: 'sleep' }, spring).state.people[0].status.until), '2027-03-14T12:00:00.000Z');
});

test('沒開行事曆分享的人，伺服器不收忙碌時段（小工具拿舊資料上傳也一樣）', () => {
  const now = Date.UTC(2026, 11, 24, 6), s = defaultState('Asia/Taipei');
  const on = applyPersonPatch(s, 0, { calShare: true }, now).state;
  const off = applyPersonPatch(on, 0, { calShare: false }, now + 1000).state;   // 網頁剛關掉
  const late = applyPersonPatch(off, 0, { busy: [[now, now + H]] }, now + 2000); // 小工具還以為開著，照樣上傳
  assert.equal(late.ok, true);
  assert.deepEqual(late.state.people[0].busy, [], '不存');
  assert.equal(late.state.people[0].busyAt, 0);
  // 開著的時候照常收
  assert.equal(applyPersonPatch(on, 0, { busy: [[now, now + H]] }, now).state.people[0].busy.length, 1);
});

test('時區：只收正規的 IANA 名稱，存正規寫法', () => {
  assert.equal(canonTz('asia/taipei'), 'Asia/Taipei');
  assert.equal(canonTz('Asia/Kolkata'), 'Asia/Kolkata', '不要被改成舊名 Asia/Calcutta');
  for (const bad of ['+05:30', 'EST5EDT', 'Mars/Base', '', 42, 'x'.repeat(80)]) assert.equal(validTz(bad), false, String(bad));
  const s = defaultState('Asia/Taipei');
  assert.equal(applyPersonPatch(s, 1, { tz: 'america/new_york' }).state.people[1].tz, 'America/New_York');
  assert.equal(applyPersonPatch(s, 1, { tz: '+05:30' }).ok, false);
  assert.equal(defaultState('asia/tokyo').people[0].tz, 'Asia/Tokyo');
});

test('入睡＝起床不收（以前會被當成「不睡」，算出「還剩 48 小時」的假共同時光）', () => {
  const s = defaultState('Asia/Taipei');                     // 平日 00:30–08:00
  assert.equal(applyPersonPatch(s, 0, { sleepStart: '08:00' }).ok, false, '只改一邊也要檢查');
  assert.equal(applyPersonPatch(s, 0, { sleepStart: '07:00', sleepEnd: '07:00' }).ok, false);
  assert.equal(applyPersonPatch(s, 0, { sleepStart: '23:00', sleepEnd: '07:00' }).ok, true);
});

test('睡眠邊界精確到分鐘：起床 07:07 的共同時光就從 07:07 開始（以前取樣成 07:10）', () => {
  const s = defaultState('Asia/Taipei');
  Object.assign(s.people[0], { name: 'A', tz: 'Asia/Taipei', sleepStart: '23:00', sleepEnd: '07:07' });
  Object.assign(s.people[1], { name: 'B', tz: 'Asia/Taipei', sleepStart: '01:00', sleepEnd: '06:00' });
  const t = Date.UTC(2026, 11, 24, 20, 0);                  // 台北 04:00（A 在睡）
  const st = status(s, t);
  assert.equal(st.inOverlap, false);
  const lt = local('Asia/Taipei', t + st.until);
  assert.deepEqual([lt.h, lt.m], [7, 7]);
  const w = overlapWindows(s, t).list[0];
  assert.equal(w.local[0].from, '07:07');
  assert.equal(w.local[0].to, '23:00');
});

test('手機時鐘慢一點（2 分鐘內）：對方剛按的想你、狀態、勿擾照樣看得到', () => {
  const at = Date.UTC(2026, 11, 24, 6), slow = at - 90e3;   // 收方手機慢 90 秒
  const p = { name: 'Blaire', tz: 'UTC', pingAt: at, pingN: 1, status: { k: 'call', at, until: at + H }, focus: { on: true, at } };
  assert.equal(pingLine(p, slow), 'Blaire：♥ 早安');   // UTC 06:00 按的：早安
  assert.ok(activeStatus(p, slow));
  assert.equal(focusOn(p, slow), true);
  assert.equal(pingLine(p, at - SKEW - 60e3), '', '差太多（未來的時間）還是不算');
});

test('名字、訊息：拿掉換行、零寬、方向控制字元；emoji 組合字保留', () => {
  assert.equal(cleanText('a​b‮c\nd'), 'a b c d');
  assert.equal(cleanText('早安 👩‍❤️‍👨'), '早安 👩‍❤️‍👨');
  const s = defaultState('Asia/Taipei');
  assert.equal(applyPersonPatch(s, 0, { name: '‮​Blaire\n' }).state.people[0].name, 'Blaire');
  assert.equal(applyPersonPatch(s, 0, { name: '​​' }).ok, false, '清完是空的就不收');
  assert.equal(applyPersonPatch(s, 0, { msg: '晚安\n\n想你' }).state.people[0].msg, '晚安 想你');
});

test('Worker：body 算位元組、先看 Content-Length；建立房間要 JSON、有次數限制', () => {
  const w = read('src/worker.js');
  assert.match(w, /content-length/);
  assert.match(w, /TextEncoder\(\)\.encode\(text\)\.length > BODY_MAX/);
  assert.match(w, /application\\\/json/);
  assert.equal(BODY_MAX, 8192);
  let hits = [], ok = 0;
  for (let i = 0; i < 12; i++) { const r = rateHit(hits, 1000 + i); hits = r.hits; ok += r.ok; }
  assert.equal(ok, 10, '一小時 10 次');
  assert.equal(rateHit(hits, 1000 + H + 20).ok, true, '一小時後又可以');
  assert.match(read('wrangler.jsonc'), /"Limiter"/);
});

test('會在 iPhone（Scriptable）跑的程式不用 iOS 15.4 以後才有的語法', () => {
  for (const f of ['public/core.mjs', 'public/widget/main.js', 'public/widget/loader.js']) {
    const code = read(f).split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');   // 註解裡提到沒關係
    for (const re of [/\.at\(/, /Object\.hasOwn\(/, /structuredClone\(/, /\.findLast\(/, /\.replaceAll\(/]) assert.doesNotMatch(code, re, `${f} ${re}`);
  }
});

// ── 小工具 loader：快取、版本配對、自我更新 ──
const pub = p => read('public/' + p);
const ROOM = 'robustroom_aaaaaaaaaaaaaa';
const st0 = defaultState('Asia/Taipei');
Object.assign(st0.people[0], { name: 'Eason' });
Object.assign(st0.people[1], { name: 'Blaire', tz: 'America/New_York' });
const LINK = `https://example.test/?room=${ROOM}&me=0`;
const good = { '/widget/main.js': pub('widget/main.js'), '/core.mjs': pub('core.mjs'), [`/api/rooms/${ROOM}`]: () => JSON.stringify({ state: st0 }) };
const PORTAL = '<html><body>請先登入飯店 Wi-Fi</body></html>';

test('#3 程式未變回 304，房間照抓，更新失敗保留原本的 ETag', async t => {
  t.mock.method(Date, 'now', () => Date.UTC(2026, 11, 29, 6));
  const main = '/widget/main.js', core = '/core.mjs';
  const files = { ...good, [main]: { text: good[main], etag: '"m1"' }, [core]: { text: good[core], etag: 'W/"c1"' } };
  const e = installScriptable({ files, parameter: LINK });
  const first = shownText(await e.run());
  assert.match(first, /Blaire/);
  assert.equal(shownText(await e.run()), first);
  assert.deepEqual(e.out.notModified.splice(0), [main, core]);
  const room = '/api/rooms/' + ROOM;
  assert.equal(e.out.requests.filter(url => url.endsWith(room)).length, 2);
  files[room] = good[room]().replace('Blaire', 'May');
  files[main] = { text: '// @our-time-main\nthrow Error("broken")', etag: '"m2"' };
  assert.match(shownText(await e.run()), /May/);
  assert.deepEqual(e.out.notModified.splice(0), [core]);
  files[main] = { text: good[main], etag: '"m1"' };
  assert.match(shownText(await e.run()), /May/);
  assert.deepEqual(e.out.notModified, [main, core]);
});

test('飯店 Wi-Fi 登入頁（HTTP 200 的 HTML）不會蓋掉快取：照樣用上次好的畫面程式與資料畫', async () => {
  const files = { ...good };
  const e = installScriptable({ files, parameter: LINK });
  assert.ok((await e.run()).backgroundImage, '第一次正常');
  for (const k of Object.keys(files)) files[k] = PORTAL;     // 之後每個網址都回登入頁
  const w = await e.run();
  assert.ok(w.backgroundImage, '還是畫得出來');
  assert.match(shownText(w), /離線 · 最後更新/);
});

test('畫面程式與共用程式版本對不上（新 main 配舊 core）：整對改用上一組好的', async () => {
  const files = { ...good };
  const e = installScriptable({ files, parameter: LINK });
  await e.run();                                              // 存下好的一對
  files['/widget/main.js'] = good['/widget/main.js'].replace(/const NEED_CORE = \d+;/, 'const NEED_CORE = 99;');   // 網站上的 main 要求更新的 core
  const w = await e.run();
  assert.ok(w.backgroundImage, '用上一組好的畫');
  files['/widget/main.js'] = good['/widget/main.js'].replace("const PRE =", "throw new Error('壞掉的新版'); const PRE =");   // 新版一跑就丟錯
  assert.ok((await e.run()).backgroundImage, '新版壞掉也照樣畫');
  // 完全沒有好的快取時，才顯示錯誤
  const fresh = installScriptable({ files, parameter: LINK });
  assert.match((await fresh.run()).allTexts().map(t => t.text).join(), /連不上：壞掉的新版/);
});

test('畫面程式、共用程式、資料三個一起抓；自我更新一天最多檢查一次', async () => {
  const loaderSrc = pub('widget/loader.js');
  const personal = loaderSrc.replace("const MY_LINK = '';", () => `const MY_LINK = ${JSON.stringify(LINK)};`);
  const e = installScriptable({ files: { ...good, '/widget/loader.js': loaderSrc }, parameter: '', scriptFile: personal });
  await e.run(personal);
  await e.run(personal);
  assert.equal(e.out.requests.filter(u => u.endsWith('/widget/loader.js')).length, 1, '第二次不再檢查');
  assert.match(loaderSrc, /Promise\.all\(\[/);
  assert.match(loaderSrc, /const TIMEOUT = 6;/);
});

test('連結裡有 $& 之類的字：填進小工具程式時不會被當成特殊符號', async () => {
  // app.js 需要瀏覽器才能載入：這裡驗同一個寫法，再確認兩個檔案都用這個寫法
  const link = 'https://example.test/?room=aaaaaaaaaaaaaaaaaaaaaa&me=0&x=$&';
  const code = "const MY_LINK = '';";
  assert.notEqual(code.replace("const MY_LINK = '';", `const MY_LINK = ${JSON.stringify(link)};`), `const MY_LINK = ${JSON.stringify(link)};`, '字串寫法會出錯（重現）');
  assert.equal(code.replace("const MY_LINK = '';", () => `const MY_LINK = ${JSON.stringify(link)};`), `const MY_LINK = ${JSON.stringify(link)};`);
  assert.match(appSource(), /code\.replace\("const MY_LINK = '';", \(\) =>/);
  assert.match(pub('widget/loader.js'), /code\.replace\("const MY_LINK = '';", \(\) =>/);
});

test('core 與 main 都帶有身分標記與介面版本', () => {
  assert.match(pub('core.mjs'), /@our-time-core/);
  assert.match(pub('core.mjs'), /export const CORE_API = 15;/);
  assert.match(pub('widget/main.js'), /@our-time-main/);
  assert.match(pub('widget/main.js'), /const NEED_CORE = 15;/);
});

test('#8 小工具換房只帶自己的憑證，收到失效通知不再顯示舊快取', async () => {
  const key = '1'.repeat(64), next = 'movedroom_aaaaaaaaaaaaaa';
  const src = pub('widget/loader.js').replace("const MY_LINK = '';", 'const MY_LINK = ' + JSON.stringify(LINK) + ';')
    .replace("const DEVICE_KEY = '';", 'const DEVICE_KEY = ' + JSON.stringify(key) + ';');
  const path = '/api/rooms/' + ROOM, files = { ...good };
  const e = installScriptable({ files, parameter: '', scriptFile: src });
  assert.ok((await e.run(src)).backgroundImage);
  files[path] = req => {
    req.response.statusCode = 410;
    return JSON.stringify(req.headers?.['X-Device-Key'] === key ? {room:next} : {});
  };
  files['/api/rooms/' + next] = good[path];
  assert.ok((await e.run(src)).backgroundImage);
  assert.ok(e.readScript().includes('room=' + next));
  files['/api/rooms/' + next] = req => { req.response.statusCode = 410; return '{}'; };
  assert.match(shownText(await e.run(e.readScript())), /410/);
});

test('#29 小工具用一次性配對碼換小工具專用憑證：程式文字裡不留憑證，換連結後跟著轉址', async () => {
  const pair = 'a'.repeat(64), wkey = 'b'.repeat(64), next = 'movedroom_bbbbbbbbbbbbbb';
  const src = pub('widget/loader.js').replace("const MY_LINK = '';", 'const MY_LINK = ' + JSON.stringify(LINK) + ';')
    .replace("const PAIR = '';", 'const PAIR = ' + JSON.stringify(pair) + ';');
  assert.doesNotMatch(pub('widget/loader.js'), /[a-f0-9]{64}/);
  const path = '/api/rooms/' + ROOM, files = { ...good }, sentKeys = [];
  let exchanges = 0;
  files[path + '/widget'] = req => {
    exchanges++;
    if (req.headers['X-Device-Key'] === pair && JSON.parse(req.body).me === 0) return JSON.stringify({ widgetKey: wkey });
    req.response.statusCode = 403; return '{}';
  };
  files[path] = req => { sentKeys.push(req.headers?.['X-Device-Key']); return good[path](req); };
  const e = installScriptable({ files, parameter: '', scriptFile: src });
  assert.ok((await e.run(src)).backgroundImage);
  assert.equal(e.keychain.get('our-time-widget:' + ROOM + ':0'), wkey);
  assert.ok(!e.readScript().includes(pair), '配對碼用過就從程式裡清掉');
  assert.match(e.readScript(), /^const PAIR = '';/m);
  assert.deepEqual(sentKeys, [wkey]);
  assert.ok((await e.run(e.readScript())).backgroundImage);
  assert.equal(exchanges, 1, '換到之後不再換');
  // 換新連結：只有帶小工具憑證的請求拿得到新房號
  files[path] = req => { req.response.statusCode = 410; return JSON.stringify(req.headers?.['X-Device-Key'] === wkey ? { room: next } : {}); };
  files['/api/rooms/' + next] = good[path];
  assert.ok((await e.run(e.readScript())).backgroundImage);
  assert.ok(e.readScript().includes('room=' + next));
  assert.equal(e.keychain.get('our-time-widget:' + next + ':0'), wkey);
});

test('#29 配對碼過期（403）就清掉不再試；舊版程式裡的裝置憑證會換成小工具憑證後清掉', async () => {
  const pair = 'c'.repeat(64), dkey = 'd'.repeat(64), wkey = 'e'.repeat(64);
  const path = '/api/rooms/' + ROOM, files = { ...good };
  let exchanges = 0;
  files[path + '/widget'] = req => { exchanges++; if (req.headers['X-Device-Key'] === dkey) return JSON.stringify({ widgetKey: wkey }); req.response.statusCode = 403; return '{}'; };
  const base = pub('widget/loader.js').replace("const MY_LINK = '';", 'const MY_LINK = ' + JSON.stringify(LINK) + ';');
  const stale = base.replace("const PAIR = '';", 'const PAIR = ' + JSON.stringify(pair) + ';');
  const e = installScriptable({ files, parameter: '', scriptFile: stale });
  assert.ok((await e.run(stale)).backgroundImage);
  assert.ok(!e.readScript().includes(pair));
  await e.run(e.readScript());
  assert.equal(exchanges, 1);
  const legacy = base.replace("const DEVICE_KEY = '';", 'const DEVICE_KEY = ' + JSON.stringify(dkey) + ';');
  const e2 = installScriptable({ files, parameter: '', scriptFile: legacy });
  assert.ok((await e2.run(legacy)).backgroundImage);
  assert.equal(e2.keychain.get('our-time-widget:' + ROOM + ':0'), wkey);
  assert.ok(!e2.readScript().includes(dkey));
});
