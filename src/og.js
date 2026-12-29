// 邀請連結的分享預覽（設計委員會 D5，#22）：LINE／iMessage 的爬蟲抓首頁時，依網址的 lang 換 og 標題與描述。
// 不讀房間、不查任何資料；圖片一律絕對網址（LINE 要絕對網址）。dicts＝{ en, ja, ko } 翻譯表（worker 已經載入的那三份）
export const OG_TITLE = '我們的時間｜一起看彼此的時間';
export const OG_DESC = '兩個時區、一條時間軸：看對方現在幾點、在不在睡，還有你們下一段都醒著的共同時光。';
export function ogMeta(lang, origin, dicts = {}) {
  const d = Object.prototype.hasOwnProperty.call(dicts, lang) ? dicts[lang] : null, tr = s => (d && d[s]) || s;
  return { lang: d ? lang : 'zh-TW', title: tr(OG_TITLE), description: tr(OG_DESC), image: origin + '/og.png' };
}
