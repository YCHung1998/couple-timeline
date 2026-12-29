// 開發用（不上線）：用 Chrome 模擬兩個人、三支手機，走一遍 #29–#31 的流程，每一步都截圖。
// 用法：先 npx wrangler dev，再 BASE=http://127.0.0.1:8787 node scripts/lifecycle-e2e.mjs [截圖資料夾，預設 /tmp/lifecycle-e2e]
// 步驟：兩人綁定（拿到恢復碼）→ 沒綁定的新手機打開（被記下、看到「還沒綁定」）→ 對方給 6 位數、新手機換綁 → 換新連結（對方確認）
//       → 刪除（封存 30 天）→ 恢復 → 永久刪除。任何一步不對就結束並回傳 1。
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const U = process.env.BASE || 'http://127.0.0.1:8787', OUT = process.argv[2] || '/tmp/lifecycle-e2e';
mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
let step = 0, failed = 0;
const check = (ok, what) => { console.log((ok ? '✔ ' : '✖ ') + what); if (!ok) failed++; };
const r = await (await fetch(U + '/api/rooms', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).json();
let room = r.room;
const patch = (i, body) => fetch(`${U}/api/rooms/${room}/people/${i}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
await patch(0, { name: 'Eason', tz: 'Asia/Taipei', homeTz: 'Asia/Taipei', onboarded: true });
await patch(1, { name: 'Blaire', tz: 'America/New_York', homeTz: 'America/New_York', onboarded: true });

// 每支手機一個獨立的瀏覽器環境（localStorage 分開）
async function phone(name, me, ua) {
  const c = await b.createBrowserContext(), p = await c.newPage();
  await p.setViewport({ width: 375, height: 852 });
  if (ua) await p.setUserAgent(ua);
  p.on('dialog', d => d.accept());
  p.on('pageerror', e => { console.log(`  [${name}] 頁面錯誤：${e.message}`); failed++; });
  p.me = me; p.label = name;
  return p;
}
const open = async (p, path = `/?room=${room}&me=${p.me}`) => { await p.goto(U + path); await wait(1800); };
const text = (p, id) => p.$eval('#' + id, el => (el.hidden || !el.offsetParent && el.id !== 'managementInfo') ? '' : el.textContent.trim()).catch(() => '');
const shown = (p, id) => p.$eval('#' + id, el => !el.hidden).catch(() => false);
async function linkPage(p) {
  await p.evaluate(() => { document.querySelector('#gear').click(); });
  await wait(300);
  await p.evaluate(() => document.querySelector('[data-go=link]').click());
  await wait(400);
}
const shot = async (p, what) => p.screenshot({ path: `${OUT}/${String(++step).padStart(2, '0')}-${p.label}-${what}.png` });

const A = await phone('A-Eason', 0), B = await phone('B-Blaire', 1);
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const C = await phone('C-Blaire新手機', 1, IPHONE);

// 1. 兩人綁定，各拿到一組恢復碼
await open(A); await open(B);
for (const p of [A, B]) {
  await linkPage(p);
  check(await shown(p, 'management'), `${p.label}：綁定成功，看得到管理按鈕`);
  check(/^[2-9A-HJ-NP-Z]{4}(-[2-9A-HJ-NP-Z]{4}){3}$/.test(await text(p, 'recoveryCode')), `${p.label}：拿到恢復碼`);
  check(/\d{4}/.test(await text(p, 'keepUntil')), `${p.label}：顯示保留到哪一天`);
}
await shot(A, '綁定後我的連結');

// 2. Blaire 換了新手機：還沒綁定 → 首頁提示、被記成「沒綁定的裝置」
await open(C);
check(await shown(C, 'unbound'), 'C：首頁顯示「這支手機還沒綁定」');
await shot(C, '新手機首頁');
await linkPage(C);
check(await shown(C, 'rebindBox'), 'C：我的連結顯示輸入 6 位數的欄位');
check(/Eason/.test(await text(C, 'rebindText')), 'C：說明寫了要請 Eason 按「允許對方的新裝置」');
await shot(C, '新手機我的連結');
await open(A); await linkPage(A);
check(/iPhone/.test(await text(A, 'seenInfo')), 'A：看到「沒有綁定的裝置最近打開過 … iPhone」');
check(!/Mac/.test(await text(A, 'seenInfo')), 'A：自己和 Blaire 第一次打開（綁定前那一下）不算');

// 3. Eason 允許新裝置 → C 輸入 6 位數換綁 → B（舊手機）失去管理權限
await A.click('#approveDevice'); await wait(500);
const code = ((await text(A, 'managementInfo')).match(/\d{6}/) || [])[0];
check(!!code, `A：產生 6 位數（${code}）`);
await shot(A, '允許新裝置');
await C.type('#rebindCode', '000000'); await C.click('#rebindGo'); await wait(500);
check(/碼不對/.test(await text(C, 'managementInfo')), 'C：輸錯碼有清楚的錯誤');
await C.$eval('#rebindCode', el => { el.value = ''; });
await C.type('#rebindCode', code); await C.click('#rebindGo'); await wait(800);
check(await shown(C, 'management') && !(await shown(C, 'rebindBox')), 'C：輸入正確的 6 位數後綁定成功');
check(!(await shown(C, 'unbound')), 'C：首頁的「還沒綁定」提示消失');
await shot(C, '換綁成功');
await open(B); await linkPage(B);
check(!(await shown(B, 'management')) && await shown(B, 'rebindBox'), 'B：舊手機不能再管理');

// 4. 換新連結：Eason 按 → Blaire（新手機）確認 → 兩邊都自動轉到新連結
await open(A); await linkPage(A);
await A.click('#rotate'); await wait(600);
check(/等待對方確認/.test(await text(A, 'rotate')), 'A：等待對方確認（顯示幾點後可以直接換）');
await shot(A, '等待確認');
await open(C);
check(/換新連結/.test(await text(C, 'rotation')), 'C：首頁提示對方想換新連結');
await linkPage(C); await C.click('#rotate'); await wait(1500);
const moved = new URL(C.url()).searchParams.get('room');
check(moved && moved !== room, 'C：確認後轉到新連結');
await open(A, `/?room=${room}&me=0`); await wait(500);
check(new URL(A.url()).searchParams.get('room') === moved, 'A：打開舊連結自動轉到新連結');
await open(B, `/?room=${room}&me=1`);
check(/expired=1/.test(B.url()), 'B：舊手機（沒有憑證）打開舊連結只看到「連結已失效」');
room = moved;

// 5. 刪除 → 封存 30 天、可以恢復 → 恢復後一切照舊
await open(A); await linkPage(A);
await A.click('#deleteRoom'); await wait(1000);
check(await shown(A, 'archivedBox') && !(await shown(A, 'sheet')), 'A：刪除後設定頁關掉，看到「可以恢復」');
await shot(A, '刪除後');
await open(C);
check(await shown(C, 'archivedBox'), 'C：對方綁定過的手機也看得到可以恢復');
const stranger = await (await fetch(`${U}/api/rooms/${room}`)).json();
check(!stranger.archived && !stranger.state, '沒有憑證的請求只拿到「連結已失效」');
await C.click('#restoreRoom'); await wait(2000);
check(await shown(C, 'home') && !(await shown(C, 'archivedBox')), 'C：恢復後回到首頁');
const back = await (await fetch(`${U}/api/rooms/${room}`)).json();
check(back.state?.people[0].name === 'Eason' && back.state?.people[1].name === 'Blaire', '恢復後名字等設定都在');
await shot(C, '恢復後');

// 6. 永久刪除：不保留 30 天
await open(A); await linkPage(A);
await A.click('#purgeRoomNow'); await wait(1200);
check(/expired=1/.test(A.url()), 'A：永久刪除後回到起始頁');
const gone = await fetch(`${U}/api/rooms/${room}`);
check(gone.status === 404, '永久刪除後房間完全不見（404）');

await b.close();
console.log(failed ? `✖ ${failed} 項不對` : '✔ 全部通過', `截圖：${OUT}`);
process.exitCode = failed ? 1 : 0;
