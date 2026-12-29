// 第 8 輪：狀態不打擾、24 小時制、出差看得到、♥ 早安晚安、長按回應、加到行事曆：node --test tests/loop8.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { defaultState, applyPersonPatch } from '../src/state.js';
import { pingWord, pingLabel, pingLine, widgetMsg, whenZh, cjkSpace, parseHm, minuteOptions, makeIcs, foldIcs, OVERLAP_PREFIX,
  travelCity, cityZh, CITY_ZH, boardEvents, reactionTo, renderWith, renderWidget, THEMES, mixHex, MIN, H } from '../public/core.mjs';
import { zoneInfo } from '../public/tzpick.mjs';
import { appSource } from './app-source.mjs';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const T = Date.UTC(2026, 11, 24, 6, 0);              // 台北 14:00、紐約 01:00
function couple() {
  const s = defaultState('Asia/Taipei');
  Object.assign(s.people[0], { name: 'Eason', homeTz: 'Asia/Taipei', onboarded: true });
  Object.assign(s.people[1], { name: 'Blaire', tz: 'America/New_York', homeTz: 'America/New_York', onboarded: true });
  return s;
}
function recorder() {
  const items = [];
  return { items, rect: (x, y, w, h, o = {}) => items.push({ k: 'rect', x, y, w, h, o }), text: (x, y, s, o) => items.push({ k: 'text', x, y, s, o }),
    line: () => {}, circle: (cx, cy, r, o) => items.push({ k: 'circle', o }), bar: (x, y, w, h, base, runs, rc) => items.push({ k: 'bar', base, rc }), hatch: () => {} };
}

test('中英文之間補空格：「留言給 Eason」「Eason 的時區」；本來有空格、純中文不動', () => {
  assert.equal(cjkSpace('留言給Eason'), '留言給 Eason');
  assert.equal(cjkSpace('Eason的時區'), 'Eason 的時區');
  assert.equal(cjkSpace('留言給 Eason'), '留言給 Eason');
  assert.equal(cjkSpace('留言給 Blaire'), '留言給 Blaire');
  assert.equal(cjkSpace('等Alex加入'), '等 Alex 加入');
});

test('♥ 依「傳的人」當地時間帶一句：21:00–04:59 晚安、05:00–10:59 早安、其他只有 ♥', () => {
  const at = (h, tz = 'Asia/Taipei') => ({ name: 'Eason', tz, pingAt: Date.UTC(2026, 11, 24, (h - 8 + 24) % 24, 30), pingN: 1 });
  assert.equal(pingWord(at(22)), '晚安'); assert.equal(pingWord(at(3)), '晚安');
  assert.equal(pingWord(at(7)), '早安'); assert.equal(pingWord(at(14)), '');
  assert.equal(pingLabel({ ...at(22), pingN: 2 }), '♥ 晚安 ×2');
  assert.equal(pingLabel(at(14)), '♥');
  // 同一個時間點，紐約的人按是早上（UTC 13:30＝紐約 08:30）、台北的人按是晚上 21:30
  const u = Date.UTC(2026, 11, 24, 13, 30);
  assert.equal(pingWord({ tz: 'America/New_York', pingAt: u }), '早安');
  assert.equal(pingWord({ tz: 'Asia/Taipei', pingAt: u }), '晚安');
  assert.match(pingLine({ ...at(22), pingAt: T - MIN }, T), /^Eason：♥/);
});

test('小工具只顯示 6 小時內的留言；留言板超過 12 小時寫「昨天 18:05」', () => {
  assert.equal(widgetMsg({ msg: '剛下班', msgAt: T - 5 * H }, T), '剛下班');
  assert.equal(widgetMsg({ msg: '剛下班', msgAt: T - 7 * H }, T), '');
  const s = couple(); Object.assign(s.people[1], { msg: '剛下班，搭捷運中', msgAt: T - 17 * H });
  const svg = renderWidget(s, 'A', [0, 1], T);
  assert.doesNotMatch(svg, /剛下班/, '17 小時前的留言不在底列');
  assert.equal(whenZh('Asia/Taipei', T, T - 3 * H), '3 小時前');
  assert.equal(whenZh('Asia/Taipei', T, Date.UTC(2026, 11, 23, 10, 5)), '昨天 18:05');
  assert.equal(whenZh('Asia/Taipei', T, Date.UTC(2026, 11, 20, 10, 5)), '12/20 18:05');
});

test('共同時光中：底列「現在就能聊 · 到 HH:MM · 還剩」＋每秒跳的倒數；擠的時候先拿掉「到 HH:MM」', () => {
  const s = couple(); s.people[1].sleepStart = '02:00'; s.people[1].sleepEnd = '06:00'; s.people[0].sleepStart = '00:30'; s.people[0].sleepEnd = '08:00';
  const P = recorder(); renderWith(P, s, 'A', [0, 1], T, {});
  const lab = P.items.find(i => i.k === 'text' && /^現在就能聊/.test(i.s));
  assert.ok(lab, '在共同時光中');
  assert.match(lab.s, /^現在就能聊 · 到 \d\d:\d\d · 還剩$/);
  assert.ok(P.items.some(i => i.k === 'text' && i.o.live > T), '倒數還是 iOS 計時文字（每秒跳）');
  s.people[1].msg = '這是一則很長很長很長的留言要佔掉底列右邊'; s.people[1].msgAt = T - MIN;
  const P2 = recorder(); renderWith(P2, s, 'A', [0, 1], T, {});
  assert.equal(P2.items.find(i => i.k === 'text' && /^現在就能聊/.test(i.s)).s, '現在就能聊 · 還剩', '右邊有留言：先拿掉「到 HH:MM」');
});

test('出差：時區跟平常住的不一樣 → 名字後「· 倫敦」、留言板「Blaire 換到倫敦時間」；首頁「更新時區」只改 tz', () => {
  const s = couple();
  assert.equal(travelCity(s.people[1]), '');
  const r = applyPersonPatch(s, 1, { tz: 'Europe/London' }, T);
  assert.ok(r.ok);
  assert.equal(r.state.people[1].homeTz, 'America/New_York', '只改 tz，平常住的不動');
  assert.equal(travelCity(r.state.people[1]), '倫敦');
  const P = recorder(); renderWith(P, r.state, 'A', [0, 1], T, {});
  assert.ok(P.items.some(i => i.k === 'text' && i.s === '· 倫敦'), '名字後面加「· 倫敦」');
  assert.ok(boardEvents(r.state, 0, T).some(e => e.k === 'travel' && e.text === 'Blaire 換到倫敦時間'));
  assert.equal(applyPersonPatch(s, 1, { homeTz: 'nowhere/zone' }, T).ok, false);
  assert.equal(applyPersonPatch(s, 1, { homeTz: 'europe/london' }, T).state.people[1].homeTz, 'Europe/London', '存正規名稱');
});

test('城市中文名跟時區選擇器一致（core 的 CITY_ZH ＝ tzpick 的第一個名字）', () => {
  for (const id of Object.keys(CITY_ZH)) assert.equal(cityZh(id), zoneInfo(id).city, id);
  assert.equal(cityZh('America/Argentina/Buenos_Aires'), '布宜諾斯艾利斯');
  assert.equal(cityZh('Africa/Accra'), 'Accra', '沒有中文名的用英文');
});

test('留言板系統列：對方勿擾／一鍵狀態一行小字（不跳卡片）；♥ 只留最新那個人：「你傳了 ♥ ×2」「Eason 傳了 ♥ 晚安」', () => {
  const s = couple();
  s.people[1].focus = { on: true, at: T - 5 * MIN };
  s.people[1].status = { k: 'later', at: T - 10 * MIN, until: T + H };
  let ev = boardEvents(s, 0, T);
  assert.deepEqual(ev.map(e => e.text), ['Blaire 設成 晚點回 · 13:50', 'Blaire 開了勿擾 · 13:55']);
  Object.assign(s.people[0], { pingAt: T - 3 * MIN, pingN: 2 });
  Object.assign(s.people[1], { pingAt: T - 10 * MIN, pingN: 1 });
  ev = boardEvents(s, 0, T).filter(e => e.k === 'ping');
  assert.equal(ev.length, 1);
  assert.equal(ev[0].text, '你傳了 ♥ ×2 · 3 分鐘前');
  const late = Date.UTC(2026, 11, 24, 14, 0);                    // 台北 22:00 按的
  Object.assign(s.people[0], { pingAt: late - 60e3, pingN: 1 });
  assert.equal(boardEvents(s, 1, late).find(e => e.k === 'ping').text, 'Eason 傳了 ♥ 晚安 · 1 分鐘前');
  // 網頁不再為狀態、勿擾播全螢幕卡片
  assert.doesNotMatch(appSource(), /playStatus\(/);
});

test('長按回應：只能回應對方「現在這一則」；對方換新留言就清掉；可以收回', () => {
  let s = couple();
  s = applyPersonPatch(s, 0, { msg: '剛下班' }, T).state;
  const msgAt = s.people[0].msgAt;
  assert.equal(applyPersonPatch(s, 1, { react: { e: 'heart', msgAt: msgAt - 1 } }, T).ok, false, '不是現在這則：拒收');
  assert.equal(applyPersonPatch(s, 1, { react: { e: 'kiss', msgAt } }, T).ok, false, '只收 ♥ 😂 🥺');
  assert.equal(applyPersonPatch(s, 1, { react: { e: 'heart', msgAt, x: 1 } }, T).ok, false, '多的欄位不收');
  s = applyPersonPatch(s, 1, { react: { e: 'haha', msgAt } }, T).state;
  assert.equal(reactionTo(s.people[0], s.people[1]), '😂');
  s = applyPersonPatch(s, 0, { msg: '到家了' }, T + MIN).state;
  assert.equal(s.people[1].react, null, '新留言：舊回應清掉');
  assert.equal(reactionTo(s.people[0], s.people[1]), '');
  s = applyPersonPatch(s, 1, { react: { e: 'heart', msgAt: s.people[0].msgAt } }, T + 2 * MIN).state;
  assert.equal(applyPersonPatch(s, 1, { react: null }, T).state.people[1].react, null, '收回');
});

test('加到行事曆（.ics）：CRLF、UTC 時間、特殊字元跳脫、提前 10 分鐘提醒、顯示為「有空」、長行折行', () => {
  const win = { start: Date.UTC(2026, 11, 24, 12, 0), end: Date.UTC(2026, 11, 24, 14, 0) };
  const ics = makeIcs(win, 'Blaire', '你 20:00–22:00, Blaire 07:00–09:00; 備註\\測試\n第二行', Date.UTC(2026, 11, 24, 6, 0));
  assert.ok(ics.endsWith('\r\n'));
  assert.doesNotMatch(ics.replace(/\r\n/g, ''), /\n/, '只用 CRLF 換行');
  for (const l of ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', 'DTSTART:20261224T120000Z', 'DTEND:20261224T140000Z', 'DTSTAMP:20261224T060000Z',
    'TRANSP:TRANSPARENT', 'X-OUR-TIME:overlap', 'TRIGGER:-PT10M', 'END:VCALENDAR']) assert.ok(ics.split('\r\n').includes(l), l);
  const unfolded = ics.replace(/\r\n /g, '');
  assert.match(unfolded, new RegExp(`SUMMARY:${OVERLAP_PREFIX}Blaire\r\n`), '標題自動加上「共同時光 · 」（小工具讀行事曆時認得它）');
  assert.match(unfolded, /DESCRIPTION:你 20:00–22:00\\, Blaire 07:00–09:00\\; 備註\\\\測試\\n第二行\r\n/);
  for (const l of ics.split('\r\n')) assert.ok(Buffer.byteLength(l, 'utf8') <= 75, '每行 ≤ 75 位元組：' + l);
  const long = foldIcs('DESCRIPTION:' + '共同時光'.repeat(20));
  assert.equal(long.replace(/\r\n /g, ''), 'DESCRIPTION:' + '共同時光'.repeat(20), '折行後接回來一字不差（不切開中文字）');
  assert.equal(makeIcs(win, `${OVERLAP_PREFIX}Blaire`, '', 0).match(/共同時光 · /g).length, 2, '標題已有前綴就不重複加（SUMMARY＋提醒各一次）');
});

test('24 小時制時間選擇器：值的格式、分鐘一分一格（07:07 原樣保留）；網頁不再用 type=time', () => {
  assert.equal(parseHm('7:05'), '07:05'); assert.equal(parseHm('0705'), '07:05'); assert.equal(parseHm('23:59'), '23:59');
  assert.equal(parseHm('24:00'), null); assert.equal(parseHm('7:5'), null); assert.equal(parseHm(''), null);
  const m = minuteOptions('07:07');
  assert.equal(m.length, 60); assert.ok(m.includes('07'));
  assert.deepEqual(minuteOptions('07:07', 5).slice(0, 3), ['00', '05', '07'], '5 分一格時也把目前的值列進去');
  const html = read('public/index.html');
  assert.doesNotMatch(html, /type="time"/);
  assert.equal(html.match(/class="tpick"/g).length, 10, '入睡、起床、週末、今晚、上班、新手引導都換掉');
});

test('字級：只用整數 px（rem 一律寫成 N/17，根字級 17px）', () => {
  const css = read('public/style.css');
  assert.match(css, /html \{ font-size: 17px; \}/);
  assert.doesNotMatch(css, /[0-9]\.[0-9]+rem/, '沒有 0.8824rem 這種會變小數的寫法');
  for (const [, n] of css.matchAll(/calc\((\d+(?:\.\d+)?)rem \/ 17\)/g)) assert.ok(Number.isInteger(+n), n);
  for (const [, v] of css.matchAll(/font-size:\s*([\d.]+)px/g)) assert.ok(Number.isInteger(+v), v);
});

test('淺色風格：兩人的睡眠色都是清醒色 22% 疊白；「忙到」的字用灰（橘色只留在小圖示）', () => {
  const s = couple(); s.people[0].theme = 'day';
  s.people[0].calShare = true; s.people[0].busy = [[T - H, T + H]]; s.people[0].busyAt = T;
  const P = recorder(); renderWith(P, s, 'A', [0, 1], T, {});
  const bars = P.items.filter(i => i.k === 'bar');
  assert.deepEqual(bars.map(b => b.rc), [mixHex('#FFFFFF', s.people[1].awake, .22), mixHex('#FFFFFF', s.people[0].awake, .22)]);   // 對方在上（D1）
  const busy = P.items.find(i => i.k === 'text' && /^忙到/.test(i.s));
  assert.equal(busy.o.fill, THEMES.day.secondary);
});

test('♥ 的早安／晚安記在按的那一刻（伺服器存 pingH）：之後出差換時區也不會變', () => {
  let s = couple();
  const night = Date.UTC(2026, 11, 24, 3, 0);                    // 紐約 22:00 按
  s = applyPersonPatch(s, 1, { ping: true }, night).state;
  assert.equal(s.people[1].pingH, 22);
  assert.equal(pingWord(s.people[1]), '晚安');
  s = applyPersonPatch(s, 1, { tz: 'Asia/Tokyo' }, night + MIN).state;   // 換到東京（那一刻東京是中午）
  assert.equal(pingWord(s.people[1]), '晚安');
});
