// 各片段依賴相同的模組作用域，產物不能有 import，方便 Scriptable 直接執行。
import { readFileSync, writeFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const pieces = ["language","time","status","overlap","theme","layout","variants","families","glass","svg","utilities","notifications"];
export function buildCore() {
  return '// 由 core/ 各片段組成，請改原始檔後執行 npm run core。\n' +
    pieces.map(name => readFileSync(new URL('../core/' + name + '.mjs', import.meta.url), 'utf8').trimEnd()).join('\n\n') + '\n';
}
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href)
  writeFileSync(new URL('../public/core.mjs', import.meta.url), buildCore());
