import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const asset = name => readFileSync(new URL('../public/' + name, import.meta.url));
test('#22 #25 分享圖、圖示與安裝入口不含房號', () => {
  const manifest = JSON.parse(asset('manifest.webmanifest'));
  assert.equal(manifest.start_url, '/');
  assert.ok(manifest.icons.some(i => i.purpose === 'maskable'));
  for (const [file,w,h] of [['share.png',1200,630],['icon-180.png',180,180],['icon-512.png',512,512],['icon-maskable.png',512,512]]) {
    const png = asset(file);
    assert.equal(png.readUInt32BE(16), w);
    assert.equal(png.readUInt32BE(20), h);
  }
  const tags = asset('index.html').toString().split('\n').filter(line => line.includes('property="og:')).join('');
  assert.match(tags, /share.png/);
  assert.doesNotMatch(tags + JSON.stringify(manifest), /room=/);
});
