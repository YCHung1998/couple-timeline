// 時區選擇器：node --test tests/tzpick.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { utcLabel, flagOf, zoneInfo, zoneList, searchZones } from '../public/tzpick.mjs';

const WINTER = Date.UTC(2026, 11, 23, 12), SUMMER = Date.UTC(2026, 6, 1, 12);

test('UTC±N：整點、半小時、45 分、負的、夏令時間會跟著變', () => {
  assert.equal(utcLabel('Asia/Taipei', WINTER), 'UTC+8');
  assert.equal(utcLabel('Asia/Kolkata', WINTER), 'UTC+5:30');
  assert.equal(utcLabel('Asia/Kathmandu', WINTER), 'UTC+5:45');
  assert.equal(utcLabel('America/New_York', WINTER), 'UTC-5');
  assert.equal(utcLabel('America/New_York', SUMMER), 'UTC-4');
  assert.equal(utcLabel('UTC', WINTER), 'UTC+0');
});

test('國旗與中文國名', () => {
  assert.equal(flagOf('TW'), '🇹🇼');
  assert.equal(flagOf(null), '🌐');
  const tw = zoneInfo('Asia/Taipei', WINTER);
  assert.equal(tw.flag, '🇹🇼');
  assert.match(tw.title, /台灣|臺灣/);
  assert.equal(zoneInfo('America/New_York', WINTER).flag, '🇺🇸');
  assert.equal(zoneInfo('America/New_York', WINTER).city, '紐約');
});

test('清單：UTC 在最前，其他依偏移排序；目前設定值不在清單也會補上', () => {
  const list = zoneList(WINTER, ['Asia/Calcutta']);
  assert.equal(list[0].id, 'UTC');
  assert.ok(list.length > 400);
  for (let i = 2; i < list.length; i++) assert.ok(list[i - 1].off <= list[i].off, `${list[i - 1].id} ${list[i].id}`);
  assert.ok(list.some(z => z.id === 'Asia/Calcutta'));
});

test('搜尋：中文國名／城市、英文、UTC+8 與 +8、多個關鍵字', () => {
  const list = zoneList(WINTER);
  const ids = q => searchZones(list, q).map(z => z.id);
  assert.ok(ids('台北').includes('Asia/Taipei'));
  assert.ok(ids('台灣').includes('Asia/Taipei'));
  assert.ok(ids('紐約').includes('America/New_York'));
  assert.ok(ids('加州').includes('America/Los_Angeles'));
  assert.ok(ids('new york').includes('America/New_York'));
  assert.ok(ids('japan').includes('Asia/Tokyo'));
  assert.ok(ids('UTC+8').includes('Asia/Taipei'));
  assert.ok(ids('+8').includes('Asia/Taipei'));
  assert.ok(!ids('UTC+1').includes('Asia/Tokyo'), 'UTC+1 不該配到 UTC+10 以上');
  assert.ok(ids('utc+5').includes('Asia/Kolkata'), 'UTC+5 也列出 +5:30');
  assert.ok(ids('UTC-5').includes('America/New_York'));
  assert.deepEqual(ids('美國 東部').slice(0, 1).length, 1);
  assert.equal(ids('').length, list.length);
  assert.equal(ids('zzzz不存在').length, 0);
});
