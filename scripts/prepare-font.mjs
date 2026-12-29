// Android PNG 實驗用字型。授權與字型一起放在測試環境，不加入 git。
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const dir = new URL('../node_modules/.cache/renderer/',import.meta.url);
mkdirSync(dir,{recursive:true});
for (const [name,file,hash] of [
  ['NotoSansTC.ttf','NotoSansTC%5Bwght%5D.ttf','864727d210d54f2537bbe23b3a839436c3992af72de9322af5270897246bd44f'],
  ['OFL.txt','OFL.txt','1c05c68c34f9708415aada51f17e1b0092d2cea709bf4a94cd38114f9e73d7d9'],
]) {
  const path = new URL(name,dir);
  const valid = data => createHash('sha256').update(data).digest('hex') === hash;
  try { if (valid(readFileSync(path))) continue; } catch {}
  const response = await fetch('https://raw.githubusercontent.com/google/fonts/main/ofl/notosanstc/'+file);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (!response.ok || !valid(bytes)) throw Error('Unexpected font file: '+name);
  writeFileSync(path,bytes);
}
