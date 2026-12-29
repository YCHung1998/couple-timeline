import { test } from 'node:test';
import assert from 'node:assert/strict';
import { widgetSvg } from '../src/widget-image.js';
import { renderWidget } from '../public/core.mjs';
import { defaultState } from '../src/state.js';

test('#25 產圖沿用網頁的時間軸與視角，暫時指定版型不會修改資料', t => {
  t.mock.method(Math, 'random', () => 0.25);
  const s = defaultState('Asia/Taipei'), now = Date.UTC(2026,11,29,14);
  Object.assign(s.people[1], { name: 'Blaire', tz:'America/New_York' });
  for (const v of ['A','B','C']) {
    const svg = widgetSvg(s,new URLSearchParams({me:'1',v}),now);
    assert.equal(svg,renderWidget(s,v,[1,0],now));
    assert.equal(s.people[1].variant,'A');
  }
});
