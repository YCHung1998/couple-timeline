import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildCore } from '../scripts/gen-core.mjs';
import * as core from '../public/core.mjs';
import { installScriptable } from './scriptable-mock.mjs';

const read = path => readFileSync(new URL('../public/' + path, import.meta.url), 'utf8');
test('#12 Scriptable、網頁與 Worker 使用同一份 core', () => {
  assert.ok(buildCore() === read('core.mjs'), '請執行 npm run core');
});
test('#12 圓角、直線、圓心與透明度在兩種 painter 一致', () => {
  installScriptable({ files:{} });
  const main = read('widget/main.js');
  const start = main.indexOf('function dcPainter(');
  const end = main.indexOf('\n// ──', start);
  const fn = main.slice(start, end);
  const dc = Function('core', fn + '\nreturn dcPainter(338,158,null);')(core);
  const svg = core.svgPainter();
  for (const p of [dc,svg]) {
    const style = { fill:'#0091FF', stroke:'#0091FF', width:2, opacity:.3 };
    p.rect(16,17,100,12,{fill:style.fill,r:6});
    p.rect(20,40,90,12,{fill:style.fill,r:[2,3,4,5]});
    p.line(17,18,19,20,style);
    p.circle(30,26,4,style);
  }
  const geometry = text => [
    text.match(/<rect (.+?) fill=/)[1],
    text.match(/<path d="([^"]+)"/)[1],
    text.match(/<line (.+?) (?:fill|stroke)=/)[1].split(' ').sort().join(' '),
    text.match(/(?:circle|ellipse) cx="([^"]+)" cy="([^"]+)" (?:rx|r)="([^"]+)".*?fill-opacity="([^"]+)"/).slice(1),
  ];
  assert.deepEqual(geometry(dc.image().svg()),geometry(svg.svg()));
});
