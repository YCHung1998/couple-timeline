// 邀請連結的分享預覽（設計委員會 D5，#22）：LINE／iMessage 的爬蟲抓首頁時，依網址的 lang 換 og 標題、描述與分享圖。
// 不讀房間、不查任何資料；圖片一律絕對網址（LINE 要絕對網址）。
// 譯文直接寫在這裡（worker 不必載入整份翻譯表，#4 縮小 bundle）；tests/brand.test.mjs 檢查跟 public/locales 一致。
// 分享圖（合夥人的設計，#22）由 npm run icons 產生：繁中 /share.png，英日韓 /share-<語言>.png（圖裡的字跟標題同一句）。
export const OG_TITLE = '我們的時間｜一起看彼此的時間';
export const OG_DESC = '兩個時區、一條時間軸：看對方現在幾點、在不在睡，還有你們下一段都醒著的共同時光。';
export const OG_I18N = {
  en: { title: 'Our Time｜See each other’s time', description: "Two time zones, one timeline: their time, whether they're asleep, and your next together time." },
  ja: { title: 'わたしたちの時間｜おたがいの時間を、いっしょに', description: 'ふたつのタイムゾーンを1本のタイムラインに。相手がいま何時か、寝ているか、次のいっしょの時間がわかります。' },
  ko: { title: '우리의 시간｜서로의 시간을 함께', description: '두 시간대를 하나의 타임라인으로. 상대가 지금 몇 시인지, 자는지, 다음 함께하는 시간을 알려 줘요.' },
};
export function ogMeta(lang, origin) {
  const d = Object.prototype.hasOwnProperty.call(OG_I18N, lang) ? OG_I18N[lang] : null;
  return d ? { lang, title: d.title, description: d.description, image: `${origin}/share-${lang}.png` }
    : { lang: 'zh-TW', title: OG_TITLE, description: OG_DESC, image: origin + '/share.png' };
}
