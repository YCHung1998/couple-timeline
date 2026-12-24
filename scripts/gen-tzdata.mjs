// 由系統的 IANA zone.tab 產生 public/tzdata.mjs（時區 → 國家代碼，用來顯示國旗與國名）。
// 用法：node scripts/gen-tzdata.mjs [/usr/share/zoneinfo/zone.tab]
import { readFileSync, writeFileSync } from 'node:fs';
const src = process.argv[2] || '/usr/share/zoneinfo/zone.tab';
const rows = readFileSync(src, 'utf8').split('\n').filter(l => l && !l.startsWith('#')).map(l => l.split('\t'))
  .map(([cc, , tz]) => [tz, cc])
  .filter(([tz]) => { try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true; } catch { return false; } })
  .sort((a, b) => a[0].localeCompare(b[0]));
writeFileSync(new URL('../public/tzdata.mjs', import.meta.url),
  `// 自動產生（scripts/gen-tzdata.mjs，來源 IANA zone.tab）：時區 → ISO 國家代碼。不要手改。\n` +
  `export const ZONES = ${JSON.stringify(rows)};\n`);
console.log(`寫入 ${rows.length} 個時區`);
