// 從向量圖直接輸出不同尺寸，分享預覽不讀房間或瀏覽器儲存。
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'node:url';
import { OG_TITLE, OG_I18N } from '../src/og.js';
const mark = `<svg width="100%" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="night" x2=".6" y2="1"><stop stop-color="#142b47"/><stop offset="1" stop-color="#090c16"/></linearGradient>
  <linearGradient id="blue"><stop stop-color="#68dfff"/><stop offset="1" stop-color="#1684ff"/></linearGradient>
  <linearGradient id="red"><stop stop-color="#ff3166"/><stop offset="1" stop-color="#ff9180"/></linearGradient>
</defs>
<rect width="512" height="512" fill="url(#night)"/>
<g transform="translate(256,256) scale(SCALE) translate(-256,-256)">
<rect x="60" y="161" width="392" height="62" rx="31" fill="#1c4163"/>
<rect x="60" y="289" width="392" height="62" rx="31" fill="#58223b"/>
<rect x="60" y="161" width="270" height="62" rx="31" fill="url(#blue)"/>
<rect x="182" y="289" width="270" height="62" rx="31" fill="url(#red)"/>
<rect x="158" y="136" width="196" height="240" rx="55" stroke="#ffda55" stroke-width="15" fill="#ffdb55" fill-opacity=".08"/>
<circle cx="256" cy="192" r="22" fill="#ffe574" stroke="#101826" stroke-width="9"/>
<circle cx="256" cy="320" r="27" fill="#101826"/>
<path d="M256 302a18 18 0 1 0 18 18a16 16 0 0 1-18-18" fill="white"/>
</g></svg>`;
const browser = await puppeteer.launch({channel:'chrome',headless:true});
try {
  const page = await browser.newPage();
  const save = async (name,width,height,html) => {
    await page.setViewport({width,height});
    await page.setContent('<style>body{margin:0}svg{display:block}</style>'+html);
    await page.screenshot({path:fileURLToPath(new URL('../public/'+name+'.png',import.meta.url))});
  };
  for (const size of [180,512]) await save('icon-'+size,size,size,mark.replace('SCALE','1'));
  await save('icon-maskable',512,512,mark.replace('SCALE','.84'));
  // 分享圖：繁中 share.png；英日韓 share-<語言>.png，字跟連結預覽的標題同一句（src/og.js，「名稱｜標語」）
  const share = (title, wide) => { const [name, line] = title.split('｜');
    return `<main style="height:100%;display:flex;align-items:center;justify-content:center;gap:70px;background:radial-gradient(ellipse at 0 0,#123657,transparent 62%),radial-gradient(ellipse at bottom right,#441f38,transparent 56%),#070a11;color:white;font:700 ${wide ? 56 : 68}px sans-serif">
    <div style="width:306px;flex:none;overflow:hidden;border-radius:70px">${mark.replace('SCALE','1')}</div>
    <div style="max-width:620px;word-break:keep-all;line-break:strict"><div style="font-size:36px;color:#ffdb69;margin-bottom:24px">${name}</div>${line.replace(/、/g, '、<wbr>')}</div></main>`; };   // 日文只在「、」後換行
  await save('share',1200,630,share(OG_TITLE));
  for (const [lang, d] of Object.entries(OG_I18N)) await save('share-' + lang,1200,630,share(d.title, true));
} finally { await browser.close(); }
