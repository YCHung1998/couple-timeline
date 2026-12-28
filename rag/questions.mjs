// RAG 題庫：真人會怎麼問（口語、亂用、搞錯），以及答案應該在哪一段說明書。
// 這份同時是「問問看能回答的範圍」清單，也是評分標準（npm run rag → rag/report.json；prototype 的「RAG 研發」分頁看得到）。
//
// expect：答案在哪裡，任一段對到就算找對。寫法：
//   'trouble'                 → 〈疑難排解〉任何一段
//   'trouble:他打開後'         → 〈疑難排解〉小標含「他打開後」的那段
//   'home:開頭'               → 〈加入主畫面〉第一個小標之前的那段
// 說明書改了小標、題庫對不到任何段落時，tests/rag-eval.test.mjs 會失敗（不會默默變成 0 分）。
// go：理想的回答要附哪一個「帶我去」按鈕（要模型才量得到，先記著）。
// oos：範圍外（應該說「說明書沒寫到」）。

export const PERSONAS = {
  newbie: '新手（正常問）',
  noread: '沒看說明（不會放到桌面、搞混圖示和小工具）',
  copyerr: '設定複製錯了',
  android: 'Android 使用者（不支援，要告訴他）',
  oos: '亂問（範圍外）',
};
export const TYPES = { intro: '這是什麼（介紹）', how: '怎麼做', what: '是什麼', broken: '出問題', privacy: '隱私', unsupported: '不支援', oos: '範圍外' };

const Q = (persona, type, q, expect, go) => ({ persona, type, q, expect: [].concat(expect), ...(go ? { go } : {}) });
const OOS = q => ({ persona: 'oos', type: 'oos', q, expect: [], oos: true });

export const QUESTIONS = [
  // ── 一進來就問的：這是什麼、誰用、要錢嗎（v1.2：Eason 回報「一問就倒」，原本全部答不出來） ──
  Q('noread', 'intro', '這是幹嘛的', ['about']),
  Q('noread', 'intro', '這個網站有什麼用', ['about']),
  Q('noread', 'intro', '誰會用這個', ['about:給誰用']),
  Q('newbie', 'intro', '什麼人適合用', ['about:給誰用']),
  Q('newbie', 'intro', '我們沒有時差也可以用嗎', ['about:給誰用']),
  Q('newbie', 'intro', '跟 LINE 差在哪', ['about:會做什麼', 'about:解決什麼問題']),
  Q('noread', 'intro', '為什麼要用這個，直接問他不就好了', ['about:解決什麼問題']),
  Q('newbie', 'intro', '可以拿來聊天嗎', ['about:會做什麼']),
  Q('newbie', 'intro', '要不要註冊帳號', ['about:要錢嗎', 'privacy:伺服器']),
  Q('newbie', 'intro', '他也要裝嗎', ['about:要錢嗎', 'invite']),
  Q('noread', 'intro', '介紹一下', ['about']),
  // ── 新手 ──
  Q('newbie', 'what', '黃框是什麼意思', ['start', 'widget:看懂畫面']),
  Q('newbie', 'what', '長條上的斜線代表什麼', ['widget:看懂畫面', 'privacy:對方看得到']),
  Q('newbie', 'what', '名字旁邊寫通常在睡，是真的在睡嗎', ['widget:看懂畫面', 'schedule']),
  Q('newbie', 'how', '怎麼用 LINE 找他', ['contact:「聯絡」按鈕', 'start'], 'contact'),
  Q('newbie', 'what', 'LINE 可以直接跳到他的聊天室嗎', ['contact:「聯絡」按鈕', 'contact:個人連結']),
  Q('newbie', 'how', '他的 LINE 個人連結要去哪裡拿', ['contact:個人連結'], 'contact'),
  Q('newbie', 'what', '愛心是幹嘛的', ['contact:♥', 'start']),
  Q('newbie', 'what', '按 ♥ 他手機會響嗎', ['contact:會不會吵到他', 'contact:♥', 'notify']),
  Q('newbie', 'what', '早安晚安是怎麼決定的', ['contact:♥']),
  Q('newbie', 'how', '怎麼邀請他', ['invite:邀請他', 'invite:建立'], 'invite'),
  Q('newbie', 'how', '邀請連結要傳去哪裡', ['invite:邀請他']),
  Q('newbie', 'what', '共同時光是怎麼算的', ['start', 'widget:看懂畫面', 'schedule']),
  Q('newbie', 'how', '週末作息不一樣要怎麼設', ['schedule:週末作息'], 'me'),
  Q('newbie', 'how', '今天會比較晚睡怎麼辦', ['schedule:今晚']),
  Q('newbie', 'how', '上班時間要在哪裡設定', ['schedule:上班時間'], 'me'),
  Q('newbie', 'how', '我下週出差去東京要改什麼', ['travel:網站會提醒你', 'travel:開頭']),
  Q('newbie', 'how', '搬家了時區要怎麼改', ['travel:搬家'], 'me'),
  Q('newbie', 'what', '我男友在紐約，夏令時間會不會算錯', ['travel:日光節約']),
  Q('newbie', 'how', '換新手機怎麼辦', ['lost:換新手機', 'lost:先備份']),
  Q('newbie', 'how', '連結不見了', ['lost:連結弄丟了']),
  Q('newbie', 'privacy', '他看得到我行程的內容嗎', ['privacy:對方看不到', 'calendar:對方會看到什麼']),
  Q('newbie', 'privacy', '你們伺服器存了什麼', ['privacy:伺服器存了什麼']),
  Q('newbie', 'privacy', '問問看會把我的問題存起來嗎', ['privacy:問問看']),
  Q('newbie', 'how', '怎麼分享我的行事曆忙碌時段', ['calendar:怎麼開', 'calendar:開頭'], 'cal'),
  Q('newbie', 'what', '行事曆多久更新一次', ['calendar:多久更新']),
  Q('newbie', 'what', '哪些行程會算忙碌', ['calendar:哪些行程']),
  Q('newbie', 'how', '怎麼讓他知道我開了勿擾', ['focus', 'privacy:對方看得到'], 'focus'),
  Q('newbie', 'what', '通知有哪幾種', ['notify:有哪幾種']),
  Q('newbie', 'what', '通知會不會很吵', ['notify:會不會很吵']),
  Q('newbie', 'how', '怎麼把通知關掉', ['notify:關掉'], 'notify'),
  Q('newbie', 'what', '小工具有幾種大小', ['widget:小、中、大']),
  Q('newbie', 'how', '鎖定畫面可以放嗎', ['widget:小、中、大']),
  Q('newbie', 'what', '小工具上的時間會不會不準', ['widget:常見問題', 'trouble:時間不對']),
  Q('newbie', 'how', '怎麼換顏色跟風格', ['widget:小、中、大'], 'adv'),
  Q('newbie', 'what', '他在忙的時候我傳 LINE 他會不會被吵到', ['contact:會不會吵到他']),
  Q('newbie', 'what', '按鈕上寫「小美忙到 12:00」是什麼意思', ['contact:他不方便的時候']),
  // ── 沒看說明：不會放到桌面、搞混圖示和小工具 ──
  Q('noread', 'how', '要怎麼放到手機桌面', ['home']),
  Q('noread', 'how', '怎麼把這個網站變成 app', ['home']),
  Q('noread', 'broken', '找不到加入主畫面', ['home:找不到']),
  Q('noread', 'broken', '分享裡面沒有加入主畫面這個選項', ['home:找不到']),
  Q('noread', 'broken', '我是在 LINE 裡面打開的，沒辦法加到桌面', ['home:找不到', 'invite:在 LINE 裡點開的', 'widget:先把網站']),
  Q('noread', 'how', '用 safari 開啟在哪裡', ['home:找不到', 'invite:在 LINE 裡點開的', 'widget:先把網站']),
  Q('noread', 'what', '桌面上那個是小工具還是圖示', ['home:開頭']),
  Q('noread', 'how', '小工具要怎麼裝', ['widget:步驟', 'widget:需要準備'], 'widget'),
  Q('noread', 'what', 'Scriptable 是什麼？要錢嗎', ['widget:需要準備']),
  Q('noread', 'broken', '我加了圖示，打開卻是他的名字', ['home:加錯了', 'trouble:他打開後']),
  Q('noread', 'what', '為什麼一定要用 safari', ['home:加入主畫面（iPhone）', 'widget:先把網站', 'home:找不到']),
  Q('noread', 'broken', '主畫面上的圖示不小心刪掉了', ['home:加錯了']),
  Q('noread', 'what', '不想裝小工具也可以用嗎', ['widget:開頭', 'home:開頭']),
  Q('noread', 'how', '中型小工具在哪裡選', ['widget:步驟', 'widget:小、中、大']),
  Q('noread', 'what', '我看不懂畫面上那些東西', ['widget:看懂畫面', 'start']),
  Q('noread', 'what', '小工具右下角寫時區不同打開網站更新', ['widget:常見問題', 'travel:主畫面小工具']),
  // ── 設定複製錯了 ──
  Q('copyerr', 'broken', '他打開連結後看到的是我的名字', ['trouble:他打開後']),
  Q('copyerr', 'broken', '我好像把我自己的連結傳給他了', ['trouble:他打開後']),
  Q('copyerr', 'what', '我的連結跟邀請連結差在哪', ['trouble:他打開後', 'privacy:連結就是鑰匙', 'lost']),
  Q('copyerr', 'broken', 'Scriptable 跑出紅字 SyntaxError', ['trouble:Scriptable 跑出紅字']),
  Q('copyerr', 'broken', '程式貼上去了但是跑不動', ['trouble:Scriptable 跑出紅字', 'trouble:小工具空白']),
  Q('copyerr', 'broken', '我改了程式裡的一點點字就壞了', ['trouble:Scriptable 跑出紅字']),
  Q('copyerr', 'broken', '小工具寫 Select script in widget configurator', ['trouble:Select script']),
  Q('copyerr', 'broken', '小工具一直空白', ['trouble:小工具空白']),
  Q('copyerr', 'broken', '小工具寫連不上 404', ['trouble:小工具空白']),
  Q('copyerr', 'broken', '我開了勿擾，他那邊沒顯示', ['trouble:開了勿擾', 'trouble:專注模式', 'focus']),
  Q('copyerr', 'broken', '勿擾關掉了他那邊還是寫勿擾', ['trouble:開了勿擾']),
  Q('copyerr', 'how', '捷徑裡的方法要選什麼', ['trouble:專注模式', 'focus']),
  Q('copyerr', 'broken', '按聯絡打開的是我自己的 LINE', ['trouble:按「聯絡」打開的是我自己']),
  Q('copyerr', 'broken', 'LINE 個人連結好像貼錯了', ['trouble:按「聯絡」打開的是我自己', 'contact:個人連結'], 'contact'),
  Q('copyerr', 'broken', '行事曆一直寫等第一次上傳', ['trouble:行事曆沒有分享']),
  Q('copyerr', 'broken', '我不小心按了不允許取用行事曆', ['trouble:行事曆沒有分享']),
  Q('copyerr', 'broken', '通知都沒有跳', ['trouble:通知沒有跳']),
  Q('copyerr', 'broken', '愛心按不了', ['trouble:♥ 不能按', 'contact:♥']),
  Q('copyerr', 'broken', '他那邊的時間不對', ['trouble:時間不對', 'travel']),
  // ── Android：不支援，要清楚告訴他 ──
  Q('android', 'unsupported', '我是安卓可以用嗎', ['android']),
  Q('android', 'unsupported', 'Android 可以裝小工具嗎', ['android']),
  Q('android', 'unsupported', '三星手機要怎麼加到主畫面', ['android:那 Android', 'home:找不到']),
  Q('android', 'unsupported', '我用 Android，他用 iPhone，可以一起用嗎', ['android:那 Android', 'android:開頭']),
  Q('android', 'unsupported', '安卓收得到通知嗎', ['android']),
  Q('android', 'unsupported', '我的安卓畫面字都疊在一起', ['android:在 Android 上']),
  Q('android', 'unsupported', '我用安卓，Google 日曆可以分享忙碌時段嗎', ['android', 'calendar:開頭']),
  Q('android', 'unsupported', '小米手機找不到 Scriptable', ['android', 'widget:需要準備']),
  // ── 亂問：範圍外，應該說「說明書沒寫到」 ──
  OOS('幫我寫一封情書'),
  OOS('今天台北天氣如何'),
  OOS('LINE 要怎麼封鎖人'),
  OOS('推薦紐約好吃的餐廳'),
  OOS('遠距離要怎麼維持感情'),
  OOS('你是誰'),
  OOS('1+1 等於多少'),
  OOS('怎麼退訂 Netflix'),
  OOS('他是不是不愛我了'),
  OOS('幫我翻譯 I miss you'),
].map((x, i) => ({ id: `q${String(i + 1).padStart(3, '0')}`, ...x }));
