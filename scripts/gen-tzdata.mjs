// 來源 https://data.iana.org/time-zones/tzdb/zone.tab，更新時可替換同目錄的 zone.tab。
// 用法：node scripts/gen-tzdata.mjs [zone.tab 路徑]
import { readFileSync, writeFileSync } from 'node:fs';
const src = process.argv[2] || new URL('./zone.tab', import.meta.url);
const rows = readFileSync(src, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)
  .filter(line => line.trim() && !line.startsWith('#'))
  .map(line => {
    const [cc, , tz] = line.split('\t');
    if (!/^[A-Z]{2}$/.test(cc) || !tz) throw new Error('zone.tab 格式錯誤：' + line);
    return [tz, cc];
  })
  .sort((a, b) => a[0].localeCompare(b[0], 'en'));
if (!rows.length) throw new Error('zone.tab 沒有時區資料');
writeFileSync(new URL('../public/tzdata.mjs', import.meta.url),
  `// 自動產生（scripts/gen-tzdata.mjs，來源 IANA zone.tab）：時區 → ISO 國家代碼。不要手改。\n` +
  `export const ZONES = ${JSON.stringify(rows)};\n`);
console.log(`寫入 ${rows.length} 個時區`);
