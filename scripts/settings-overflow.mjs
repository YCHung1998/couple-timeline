// 開發用（不上線）：用 Chrome 打開設定的每一頁（四種語言），找出文字互相重疊、超出格子的列。
// 用法：先 npx wrangler dev，再 BASE=http://127.0.0.1:8787 node scripts/settings-overflow.mjs [寬度，預設 375]（ROOM=既有房間 可省建房間的限流）
// 四種語言 × 設定的每一頁：找出文字互相重疊或超出格子的列
import { createRequire } from 'node:module';
const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const U = process.env.BASE || 'http://127.0.0.1:8787', width = +(process.argv[2] || 375);
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
const r = process.env.ROOM ? { room: process.env.ROOM } : await (await fetch(U + '/api/rooms', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).json();
const patch = (i, body) => fetch(`${U}/api/rooms/${r.room}/people/${i}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
await patch(0, { name: 'Eason', tz: 'Asia/Taipei', homeTz: 'Asia/Taipei', onboarded: true });
await patch(1, { name: 'Blaire', tz: 'America/New_York', homeTz: 'America/New_York', onboarded: true });
let total = 0;
for (const lang of ['zh-TW', 'en', 'ja', 'ko']) {
  const p = await b.newPage(); await p.setViewport({ width, height: 852 });
  await p.goto(`${U}/?room=${r.room}&me=0`); await p.evaluate(l => localStorage.setItem('ourtime:lang', l), lang); await p.reload(); await wait(2000);
  await p.evaluate(() => document.querySelector('#gear, .nav button')?.click()); await wait(600);
  const bad = await p.evaluate(async () => {
    const out = [], pages = [...document.querySelectorAll('#sheet .spage')];
    // 只在某些情況才出現的區塊（換手機輸入碼、恢復碼、管理按鈕）也一起量
    for (const id of ['rebindBox', 'recoveryBox', 'management', 'seenInfo']) { const el = document.getElementById(id); if (el) el.hidden = false; }
    if (document.getElementById('recoveryCode')) document.getElementById('recoveryCode').textContent = '8MPB-BJJE-7U2K-P6H6';
    for (const pg of pages) {
      pages.forEach(x => x.hidden = x !== pg); await new Promise(r => setTimeout(r, 50));
      for (const cell of pg.querySelectorAll('.cell')) {
        if (!cell.offsetParent) continue;
        const cr = cell.getBoundingClientRect();
        const kids = [...cell.children].filter(k => k.offsetParent && k.getBoundingClientRect().width > 0);
        const why = [];
        for (const k of kids) { const kr = k.getBoundingClientRect();
          if (k.scrollWidth > k.clientWidth + 1 && getComputedStyle(k).textOverflow !== 'ellipsis') why.push(`溢出:${k.className || k.tagName}`);
          if (kr.right > cr.right + 1 || kr.left < cr.left - 1) why.push(`超出格子:${k.className || k.tagName}`); }
        for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) { const a = kids[i].getBoundingClientRect(), c = kids[j].getBoundingClientRect();
          if (a.right > c.left + 1 && c.right > a.left + 1 && a.bottom > c.top + 1 && c.bottom > a.top + 1) why.push(`重疊:${kids[i].className || kids[i].tagName}/${kids[j].className || kids[j].tagName}`); }
        if (cell.scrollWidth > cell.clientWidth + 1) why.push('格子內容比格子寬');
        if (why.length) out.push(`${pg.dataset.page}｜${cell.textContent.trim().replace(/\s+/g, ' ').slice(0, 50)}｜${[...new Set(why)].join(',')}`);
      }
    }
    return out;
  });
  console.log(`== ${lang} (${bad.length})`); bad.forEach(x => console.log('  ' + x)); total += bad.length; await p.close();
}
console.log('TOTAL', total); await b.close();
process.exitCode = total ? 1 : 0;
