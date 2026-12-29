import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

test('工具在含空格、中文與 # 的路徑直接執行，確實產生時區、翻譯與 RAG 檔案', t => {
  const dir = mkdtempSync(join(tmpdir(), '我們的時間 #'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const source = path => new URL('../' + path, import.meta.url);
  const output = path => readFileSync(join(dir, path), 'utf8');
  const run = (script, ...args) => execFileSync(process.execPath, [join(dir, script), ...args]);
  for (const path of ['package.json', 'scripts', 'public', 'src', 'rag']) {
    cpSync(source(path), join(dir, path), {
      recursive: true,
      filter: file => !file.endsWith('.gif') && !['messages.json', 'report.json', 'tzdata.mjs'].includes(basename(file))
    });
  }
  for (const [script, file] of [
    ['scripts/gen-tzdata.mjs', 'public/tzdata.mjs'],
    ['scripts/i18n-extract.mjs', 'public/locales/messages.json'],
    ['rag/eval.mjs', 'rag/report.json']
  ]) {
    run(script);
    assert.ok(output(file) === readFileSync(source(file), 'utf8'), file);
  }
  const custom = join(dir, '自訂 zone.tab');
  writeFileSync(custom, '\uFEFF# IANA\r\nTW\t+2503+12130\tAsia/Taipei\r\n');
  run('scripts/gen-tzdata.mjs', custom);
  assert.ok(output('public/tzdata.mjs').includes('[["Asia/Taipei","TW"]]'));
});
