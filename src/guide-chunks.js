// 自動產生（node scripts/gen-guides.mjs），不要手改：說明書 docs/*.md 切成的段落（RAG 原文）
// RAG_VERSION 變了＝說明書改過：Worker 會自己把向量重算一次再放進 Vectorize（src/rag.js ensureIndex）
export const RAG_VERSION = "846830d7dcf4";
export const CHUNKS = [
 {
  "id": "about-1",
  "guide": "about",
  "title": "這是什麼：給有時差的兩個人",
  "heading": "",
  "text": "打開就知道**他那邊現在幾點、在睡還是在忙**，以及**下一段你們兩個都醒著、都有空的時間**（叫「共同時光」）。"
 },
 {
  "id": "about-2",
  "guide": "about",
  "title": "這是什麼：給有時差的兩個人",
  "heading": "給誰用",
  "text": "- **遠距離情侶**：一個在台灣、一個在國外念書或工作，中間有時差。這是我們主要照顧的人。\n- **沒有時差、但作息錯開的兩個人**：輪班、上夜班、日夜顛倒，也看得出什麼時候兩個人都醒著。\n- **只給兩個人**：一個空間就是你和他。家人、好朋友也能用，但按鈕和用語是照情侶設計的。"
 },
 {
  "id": "about-3",
  "guide": "about",
  "title": "這是什麼：給有時差的兩個人",
  "heading": "解決什麼問題：一個例子",
  "text": "沒有它：想打給他，先心算「洛杉磯現在幾點？他睡了嗎？在上班嗎？」算錯就吵醒他，或等半天沒回。\n有它：你在台北晚上 10 點打開，畫面寫著：\n- 「小明 · 早上 6:00 · 通常在睡」\n- 黃框卡片：「下一段共同時光：你 23:30–01:00｜他 07:30–09:00」\n看一眼就知道：現在先別打，11 點半再找他。"
 },
 {
  "id": "about-4",
  "guide": "about",
  "title": "這是什麼：給有時差的兩個人",
  "heading": "會做什麼、不做什麼：不是聊天 App",
  "text": "**會**\n- 兩邊的當地時間和狀態：醒著、上班中、通常在睡、忙到 15:00。\n- 算出下一段共同時光（黃框）。\n- 按 ♥ 送想你；按「聯絡」直接開 LINE 找他。\n- iPhone 主畫面小工具：不打開網站也看得到。\n**不會**\n- 不是聊天 App：聊天還是用 LINE。\n- 不知道你在哪裡、不讀你的訊息：他只看得到你填的作息和時區，見 隱私總覽（見〈隱私總覽〉）。\n- 不會自己知道他睡了：「通常在睡」是照他填的睡覺時間算的。"
 },
 {
  "id": "about-5",
  "guide": "about",
  "title": "這是什麼：給有時差的兩個人",
  "heading": "要錢嗎？要準備什麼？",
  "text": "- **免費，不用註冊帳號、不用下載 App**：用 Safari 打開網址就能用。\n- **他也要裝嗎？不用裝 App，但兩個人都要打開**：一個人建立空間，把邀請連結傳給對方，對方點開才會出現在畫面上，見 邀請對方（見〈邀請對方〉）。\n- **iPhone**：想在主畫面放小工具，得另外裝免費的 Scriptable，見 小工具安裝（見〈小工具安裝〉）。Android 打得開網站，但不支援，見 Android 手機（見〈Android 手機〉）。"
 },
 {
  "id": "about-6",
  "guide": "about",
  "title": "這是什麼：給有時差的兩個人",
  "heading": "三分鐘開始",
  "text": "1. 按「建立我們的空間」。\n2. 填名字、睡覺時間（畫面會當場算出共同時光）。\n3. 把邀請連結傳給他。\n接著看 開始使用（見〈開始使用〉）。看不懂就到「使用說明」最上面的 **問問看** 打字問。"
 },
 {
  "id": "start-1",
  "guide": "start",
  "title": "開始使用：一眼看出現在方不方便找他",
  "heading": "",
  "text": "1. **看他現在方不方便**：首頁上面兩條時間軸，名字旁寫著他現在「醒著」「上班中」「通常在睡」或「忙到 15:00」。\n2. **黃框＝你們都醒著、都有空**：下面的卡片寫著下一段共同時光，兩邊的當地時間都有。\n3. **按 ♥ 送想你**：一點就送，不用打字。\n4. **按「聯絡」開 LINE 找他**：訊息先幫你打好；他在睡或在忙時，按鈕上會先寫出來。\n5. **加入主畫面**：用 Safari 打開這個網址 → 分享 →「加入主畫面」，以後一點就開。\n看不懂的地方，到「使用說明」最上面的 **問問看** 直接打字問。\n更多：聯絡與想你（見〈聯絡與想你〉）、邀請對方（見〈邀請對方〉）、小工具安裝（見〈小工具安裝〉）。"
 },
 {
  "id": "contact-1",
  "guide": "contact",
  "title": "聯絡與想你：從這裡直接找到他",
  "heading": "「聯絡」按鈕",
  "text": "首頁底下的大按鈕。第一次按會請你選一種方式；之後想改：右上齒輪「設定」→「聯絡」。聯絡方式**只存在這支手機**，不會上傳。\n| 方式 | 按下去會 |\n|---|---|\n| LINE | 打開 LINE 的「分享給…」，訊息先打好（例如「在嗎？看到你那邊 21:24」），點他、按傳送 |\n| LINE＋他的個人連結 | 直接打開他的 LINE 個人頁，再按「聊天」 |\n| WhatsApp | 直接打開跟這個號碼的聊天（號碼要加國碼，例如 +886912345678） |\n| FaceTime | 打 FaceTime（填電話或 Apple ID 的 email） |\n| 電話 | 直接撥號 |\n> LINE 不開放用網址直接打開某個好友的聊天室，所以最快的是「分享給…」（他通常排在最上面），或填他的個人連結。"
 },
 {
  "id": "contact-2",
  "guide": "contact",
  "title": "聯絡與想你：從這裡直接找到他",
  "heading": "他的 LINE 個人連結（可以不填）",
  "text": "請他在 LINE 打開「加入好友 → 行動條碼 → 我的行動條碼」，選「複製連結」，傳給你；你再貼到 設定 →「聯絡」→「他的 LINE 個人連結」。連結長得像 `https://line.me/ti/p/…`。不同版本的 LINE 按鈕位置可能不太一樣。"
 },
 {
  "id": "contact-3",
  "guide": "contact",
  "title": "聯絡與想你：從這裡直接找到他",
  "heading": "他不方便的時候",
  "text": "他在睡、開勿擾、行事曆上有事或上班中時，按鈕上會多一行小字，例如「小美忙到 12:00」。照樣按就會打開，只是讓你先知道。"
 },
 {
  "id": "contact-4",
  "guide": "contact",
  "title": "聯絡與想你：從這裡直接找到他",
  "heading": "會不會吵到他？",
  "text": "- 「聯絡」只是幫你打開 LINE 等 App，訊息會不會響，照**他手機的通知設定**：他開了勿擾或睡眠模式，就不會響。\n- 他在睡、開勿擾、在忙時，按鈕上會先寫出來（例如「小美那邊 03:12，通常在睡」），你可以決定要不要現在傳。\n- ♥ 不會讓他的手機響：只有他開著網頁時會看到愛心，小工具下次更新時會顯示；他自己開了 通知（見〈通知〉） 才會跳通知。"
 },
 {
  "id": "contact-5",
  "guide": "contact",
  "title": "聯絡與想你：從這裡直接找到他",
  "heading": "♥（想你）",
  "text": "點一下就送出，不用打字。\n- 會依你當地的時間自動帶一句：晚上 9 點到清晨 5 點是「♥ 晚安」，早上 5 點到 11 點是「♥ 早安」，其他時間就是「♥」。\n- 他開著網頁的話會看到愛心噴出來；他的小工具底下會顯示「小美：♥ 晚安」（30 分鐘內）。\n- 首頁中間會有一行「小美 傳了 ♥ 早安 · 3 分鐘前」。\n- 他還沒加入前，♥ 先不能按，因為送了他也收不到。「聯絡」可以照常用。"
 },
 {
  "id": "invite-1",
  "guide": "invite",
  "title": "邀請對方：兩個人都加入才看得到彼此",
  "heading": "建立（其中一個人做就好）",
  "text": "1. 用 Safari 打開網站，按「建立我們的空間」。\n2. 照新手引導做四步：名字、作息（畫面會當場算出你們的共同時光）、聯絡方式、邀請他。"
 },
 {
  "id": "invite-2",
  "guide": "invite",
  "title": "邀請對方：兩個人都加入才看得到彼此",
  "heading": "邀請他",
  "text": "1. 新手引導最後一步，或首頁「接下來的共同時光」卡片裡，按「分享邀請連結」。\n2. 用 LINE、iMessage 傳給他。\n3. 他點開後一樣走新手引導；完成後兩邊就都看得到彼此的時間了。他還沒加入前，他那條時間軸是空心的，寫著「等小美加入」。\n> 邀請連結只傳給他一個人。拿到連結的人就能看和改你們的資料。\n> 兩個人都把自己的連結存到備忘錄：換手機或連結弄丟（見〈換手機或連結弄丟〉） 時用得到。"
 },
 {
  "id": "invite-3",
  "guide": "invite",
  "title": "邀請對方：兩個人都加入才看得到彼此",
  "heading": "在 LINE 裡點開的？",
  "text": "在 LINE 裡打開的網頁不能「加入主畫面」。按右下角「⋯」→「用 Safari 開啟」（或「在預設瀏覽器開啟」），再從 Safari 的「分享 →加入主畫面」。網頁也會在最上面提醒你。"
 },
 {
  "id": "home-1",
  "guide": "home",
  "title": "加入主畫面：把網站變成手機上的一個圖示",
  "heading": "",
  "text": "「放到桌面」有兩種，很多人會搞混：\n| | 圖示（加入主畫面） | 小工具 |\n|---|---|---|\n| 長什麼樣子 | 跟 App 一樣的一個圖示，點了打開網站 | 一塊卡片，不用點就看得到對方幾點 |\n| 要裝什麼 | 不用，Safari 就能做 | 要裝免費 App「Scriptable」 |\n| 多久 | 10 秒 | 5 分鐘 |\n| 說明 | 這一份 | 小工具安裝（見〈小工具安裝〉） |"
 },
 {
  "id": "home-2",
  "guide": "home",
  "title": "加入主畫面：把網站變成手機上的一個圖示",
  "heading": "加入主畫面（iPhone）",
  "text": "（有動畫示範）\n1. 一定要用 **Safari** 打開這個網址（不是 LINE 裡面、不是 Chrome）。\n2. 按下面中間的分享鈕（方框加向上箭頭）。\n3. 往下滑，點「加入主畫面」。\n4. 右上角按「加入」。主畫面多一個「我們的時間」圖示，以後從這裡打開。"
 },
 {
  "id": "home-3",
  "guide": "home",
  "title": "加入主畫面：把網站變成手機上的一個圖示",
  "heading": "找不到「加入主畫面」",
  "text": "- **在 LINE 裡打開的**：LINE 裡的網頁沒有這個選項。按右下角「⋯」→「用 Safari 開啟」，再從第 2 步做。\n（有動畫示範）\n- **分享選單裡沒有**：往下滑到最底，點「編輯動作…」，把「加入主畫面」加進來。\n- **用 Chrome 打開的**：iPhone 的 Chrome 也可以（分享 →「加入主畫面」），但建議用 Safari。\n- **Android 手機**：目前只支援 iPhone，見 Android 手機（見〈Android 手機〉）。"
 },
 {
  "id": "home-4",
  "guide": "home",
  "title": "加入主畫面：把網站變成手機上的一個圖示",
  "heading": "加錯了、想重來",
  "text": "長按主畫面上的圖示 →「移除 App」→「從主畫面移除」，再照上面重新加一次。圖示裡存的是你的連結，所以要用**自己的連結**打開後再加（見 換手機或連結弄丟（見〈換手機或連結弄丟〉））。"
 },
 {
  "id": "widget-1",
  "guide": "widget",
  "title": "主畫面小工具安裝",
  "heading": "",
  "text": "小工具讓你不用打開網站，滑到主畫面就看得到：對方現在幾點、通常在睡還是醒著、行事曆上有沒有事、離共同時光還有多久。\n> 不想裝小工具也沒關係：網站本身就能用，也可以先把網站「加入主畫面」（見下面第一段）。「分享忙碌時段」和「通知」都要先裝小工具。\n>\n> 覺得步驟太多？可以請對方拿你的手機幫你裝，5 分鐘就好。"
 },
 {
  "id": "widget-2",
  "guide": "widget",
  "title": "主畫面小工具安裝",
  "heading": "先把網站加入主畫面（建議）",
  "text": "從 LINE、Messenger、Instagram 點開的連結，是在那個 App 裡面開的，**不能加入主畫面**，要先換到 Safari：\n1. 點右上角（LINE 在右下角）的「⋯」→「用 Safari 開啟」（或「用預設瀏覽器開啟」）。網站上方如果出現藍色提示「用 Safari 打開，才能加入主畫面」，就是還沒換過去。\n2. 在 Safari 裡按下面中間的分享鈕（方框加向上箭頭）。\n3. 往下滑，點「加入主畫面」→ 右上「加入」。\n4. 之後從主畫面的「我們的時間」圖示打開，就是全螢幕、不用再找連結。\n網址也存一份到備忘錄：換手機時用得到，但只給自己，不要轉給別人。動畫示範見 加入主畫面（見〈加入主畫面〉）。"
 },
 {
  "id": "widget-3",
  "guide": "widget",
  "title": "主畫面小工具安裝",
  "heading": "需要準備",
  "text": "- iPhone（iOS 17 以上）。Android 不支援，見 Android 手機（見〈Android 手機〉）。\n- 免費 App「Scriptable」（App Store 搜尋 Scriptable）"
 },
 {
  "id": "widget-4",
  "guide": "widget",
  "title": "主畫面小工具安裝",
  "heading": "步驟",
  "text": "1. 打開網站 → 右上齒輪「設定」。\n2. 「其他」→「主畫面小工具」→ 按「複製我的小工具程式」。\n3. 打開 Scriptable，按右上「＋」。\n4. 在空白處長按 →「Paste」（貼上）。要貼**整段**，不要自己改字；貼錯了見 疑難排解（見〈疑難排解〉） 的「設定複製錯了」。\n（有動畫示範）\n5. 點最上面的「Untitled Script」，改名成「我們的時間」。\n6. 按左上「Done」。\n7. **點一下「我們的時間」，讓它跑一次。** 會出現預覽。\n8. 如果跳出「取用行事曆」或「通知」的詢問 → 選「允許完整取用」／「允許」。\n9. 回主畫面，長按空白處，直到圖示開始抖動。\n10. iOS 17：按左上「＋」；iOS 18：按左上「編輯」→「加入小工具」。\n11. 搜尋「Scriptable」→ 左右滑到中型（橫的那個）→「加入小工具」。\n12. 長按剛加的小工具 →「編輯小工具」→ Script 選「我們的時間」。\n13. 點旁邊空白處，完成。"
 },
 {
  "id": "widget-5",
  "guide": "widget",
  "title": "主畫面小工具安裝",
  "heading": "小、中、大與鎖定畫面",
  "text": "- **中型**：完整時間軸（推薦）。\n- **大型**：跟中型一樣的時間軸，放大顯示。\n- **小型**：大字倒數＋對方的時間與狀態（醒著、上班中、勿擾…）。\n- **鎖定畫面**（長方形／一行文字）：倒數＋對方的時間與狀態。加法：長按鎖定畫面 →「自訂」→ 點時間下面那一排 → 找 Scriptable。\n- 想換樣式（一整天／以現在為中心／大字倒數）或風格：網站 設定 →「進階」→「外觀」，小工具會跟著換。"
 },
 {
  "id": "widget-6",
  "guide": "widget",
  "title": "主畫面小工具安裝",
  "heading": "看懂畫面",
  "text": "| 看到的 | 意思 |\n|---|---|\n| 黃色框（設定 → 進階 →「顏色」→「共同時光」可以換色） | 共同時光：兩個人都醒著、而且行事曆上都沒排事 |\n| 虛線框 | 兩人都醒著，但都排了行程 |\n| 長條上的斜線 | 行事曆上有事、或上班時間 |\n| 橘色「上班中」 | 照你們設定的上班時間，現在在上班 |\n| 名字旁的灰色「醒著」 | 照作息是醒著的、行事曆上沒排事（不代表一定能馬上回你） |\n| 灰色「通常在睡」 | 照設定的作息，這時候通常在睡（不是真的偵測到在睡） |\n| 橘色「忙到 16:00」 | 行事曆上忙到幾點（那個人的當地時間） |\n| 藍紫色「勿擾」 | 對方開著專注模式 |\n| 圈裡的太陽／月亮 | 那個人那邊現在是白天還是晚上 |\n| 綠色「現在就能聊 · 還剩 1:54:09」 | 正在共同時光裡，還剩多久 |\n在網站上點一下時間軸卡片，也會展開這幾個符號的圖例。"
 },
 {
  "id": "widget-7",
  "guide": "widget",
  "title": "主畫面小工具安裝",
  "heading": "常見問題",
  "text": "- **時間會不會不準？** 兩人的時鐘與倒數用的是 iOS 內建的計時文字，每秒都在跳，跟手機一致。時間軸上「現在」那條線、訊息、狀態、忙碌時段要等 iOS 重畫才更新（通常 5–30 分鐘）。\n- **想馬上看到新內容**：點一下小工具會打開網站，網站上是即時的。\n- **要不要重新貼程式？** 不用。畫面會跟著網站改版；小工具程式本身一天檢查一次有沒有新版，有就自己換掉。\n- **沒網路**：會顯示最後一次的資料，右下角寫「離線 · 最後更新 HH:MM」。連到要先登入的 Wi-Fi（飯店、咖啡店）也一樣，不會把小工具弄壞。\n- **想收到通知？** 小工具也能在共同時光開始前提醒你、對方按 ♥ 時通知你，見 通知（見〈通知〉）。\n- **右下角寫「時區不同？打開網站更新」**：你的手機現在的時區跟設定裡的不一樣（出差、旅行）。打開網站，標題下面按「更新時區」就好；小工具不會自己改。見 出差與時區（見〈出差與時區〉）。\n- **小工具出問題**：見 疑難排解（見〈疑難排解〉）。\n- **倒數後面的時間**：例如「後開始 · 19:30」。iOS 很久沒重畫時，倒數數到 0 會變成往上數；看後面的絕對時間（你的當地時間）就不會誤會。"
 },
 {
  "id": "schedule-1",
  "guide": "schedule",
  "title": "作息與上班時間（週末、今晚晚睡、上班）",
  "heading": "",
  "text": "「共同時光」是照你們兩個人的作息算的。作息越貼近真實，「現在能不能找他」就越準。\n這頁說明三種設定：週末作息、只限今晚、上班時間。"
 },
 {
  "id": "schedule-2",
  "guide": "schedule",
  "title": "作息與上班時間（週末、今晚晚睡、上班）",
  "heading": "平日作息",
  "text": "網站 → 右上齒輪「設定」→「我」底下有你名字的那一列 →「作息」的「入睡」「起床」（點時、分兩格選，24 小時制）。\n- 入睡和起床不能設成同一個時間。\n- 時間精確到分鐘：起床設 07:07，共同時光就從 07:07 開始。\n- 遇到日光節約時間切換那天也會照當地時間算（例如紐約 3 月那天 08:00 起床，就是當地的 08:00）。"
 },
 {
  "id": "schedule-3",
  "guide": "schedule",
  "title": "作息與上班時間（週末、今晚晚睡、上班）",
  "heading": "週末作息",
  "text": "設定 →「我」那一列 →「作息」→ 打開「週末作息不同」→ 選「週五、週六晚上入睡」「週末起床」。\n**怎麼算「週末」：** 套用在週五晚上、週六晚上那兩覺。一覺算哪一晚，看的是「那天晚上」：\n- 入睡時間在中午以後（例如 23:30）：當天晚上入睡。\n- 入睡時間在中午以前（例如 01:30）：當成前一天晚上的那一覺，只是過了午夜才睡。\n所以週五晚上不管幾點睡（23:30 或隔天凌晨 01:30），都用週末作息；週日晚上那一覺恢復平日作息（隔天要上班）。\n| 例子（週末 01:30 睡、10:00 起） | 用哪一組 |\n|---|---|\n| 週五晚上 → 週六早上 | 週末 |\n| 週六晚上 → 週日早上 | 週末 |\n| 週日晚上 → 週一早上 | 平日 |"
 },
 {
  "id": "schedule-4",
  "guide": "schedule",
  "title": "作息與上班時間（週末、今晚晚睡、上班）",
  "heading": "只限今晚（今晚晚睡）",
  "text": "今天比較晚睡、或明天要早起，只想改這一次：\n1. 右上齒輪「設定」→「我」那一列 → 作息下面的「今晚晚睡…」。\n2. 選「今晚幾點睡」「明天幾點起」→ 按「只改今晚」。\n3. 對方的時間軸和共同時光會馬上跟著改；「接下來的共同時光」卡片下面會寫一行：你自己看到「你今晚改成 01:30 睡、09:00 起（平常 00:30–08:00）」，對方看到的是「Eason 今晚改成…」。\n- 明天就自動恢復平常的作息，不用記得改回來。想提早取消：同一個地方按「恢復平常作息」。\n- 「今晚」的意思：凌晨 5 點前按，算正在過的這一晚（例如半夜 1 點說「今晚晚睡」）；5 點以後按，算今天晚上。\n- 優先順序：今晚的設定 ＞ 週末作息 ＞ 平日作息。"
 },
 {
  "id": "schedule-5",
  "guide": "schedule",
  "title": "作息與上班時間（週末、今晚晚睡、上班）",
  "heading": "上班時間",
  "text": "設定 →「我」那一列 →「上班時間」→ 打開「有固定上班時間」→ 選「上班」「下班」時間，再選「哪幾天」（預設週一到週五）。\n- 上班時間算「在忙」：時間軸上畫斜線，共同時光會扣掉，對方看到你的名字旁寫「上班中」。\n- 不用開「行事曆分享」也能用；兩個都開的話，行事曆上的會議會顯示「忙到 15:00」，其他上班時間顯示「上班中」。\n- 夜班：下班時間比上班早（例如 22:00 上班、06:00 下班）就是隔天早上下班；「哪幾天」選的是上班的那一天（晚上進去的那天）。\n- 名字旁的狀態優先順序：勿擾 ＞ 忙到幾點（行事曆）＞ 上班中 ＞ 通常在睡 ＞ 醒著。"
 },
 {
  "id": "schedule-6",
  "guide": "schedule",
  "title": "作息與上班時間（週末、今晚晚睡、上班）",
  "heading": "對方看得到什麼",
  "text": "- 看得到：你的入睡／起床時間（就是時間軸上的睡眠段）、上班時段、今晚的例外。\n- 不會傳：你在哪裡、在做什麼。上班時間只是你自己填的時段，跟公司、地點都無關。\n> 小工具（主畫面）也會照這些設定畫，但要等 iOS 下次重畫（通常幾分鐘到半小時）。"
 },
 {
  "id": "travel-1",
  "guide": "travel",
  "title": "出差、旅行與時區",
  "heading": "",
  "text": "時間軸和共同時光是照兩個人「現在所在的時區」算的。人換了地方，時區也要跟著換。"
 },
 {
  "id": "travel-2",
  "guide": "travel",
  "title": "出差、旅行與時區",
  "heading": "網站會提醒你",
  "text": "你的手機時區跟設定裡的不一樣時（例如飛到東京），首頁標題下面會出現：\n「你好像在 🇯🇵 東京（UTC+9）？　更新時區　不用」\n- **更新時區**：一鍵改好。這算「出差」：對方會在你名字後面看到「· 東京」，首頁中間多一行「Eason 換到東京時間」。回家後再按一次「更新時區」就恢復。\n- **不用**：這個提示 7 天內不再出現（例如只是轉機）。\n只是差幾個城市、但時差一樣（例如台北和上海），不會提醒。"
 },
 {
  "id": "travel-3",
  "guide": "travel",
  "title": "出差、旅行與時區",
  "heading": "搬家（不是出差）",
  "text": "到 設定 →「我」那一列 →「時區」，選新的城市。這樣算「平常住的地方」換了，名字後面不會出現城市。"
 },
 {
  "id": "travel-4",
  "guide": "travel",
  "title": "出差、旅行與時區",
  "heading": "主畫面小工具",
  "text": "- 小工具**不會自己改時區**。發現時區不同時，右下角會寫「時區不同？打開網站更新」→ 打開網站按「更新時區」。\n- 改完後要等小工具下次更新（通常幾分鐘到半小時）。"
 },
 {
  "id": "travel-5",
  "guide": "travel",
  "title": "出差、旅行與時區",
  "heading": "日光節約時間",
  "text": "紐約、倫敦這些地方每年換兩次時間，網站會自動照當地時間算，不用改設定。"
 },
 {
  "id": "lost-1",
  "guide": "lost",
  "title": "換手機或連結弄丟",
  "heading": "",
  "text": "這個網站沒有帳號密碼：**你的連結就是鑰匙**。所以連結一定要留一份。"
 },
 {
  "id": "lost-2",
  "guide": "lost",
  "title": "換手機或連結弄丟",
  "heading": "先備份（現在就做）",
  "text": "1. 設定 →「其他」→「我的連結」。\n2. 按「複製我的連結」。\n3. 貼到備忘錄（或傳給自己）。"
 },
 {
  "id": "lost-3",
  "guide": "lost",
  "title": "換手機或連結弄丟",
  "heading": "換新手機",
  "text": "1. 在新手機用 Safari 打開你備份的連結。\n2. 照 小工具安裝（見〈小工具安裝〉） 的「先把網站加入主畫面」再加一次。\n3. 主畫面小工具：在新手機重新裝 Scriptable，回網站「主畫面小工具」重新複製程式、貼上。\n4. 有用 專注模式捷徑（見〈專注模式捷徑〉） 的話，新手機要重新設定自動化（網址一樣可以從設定複製）。"
 },
 {
  "id": "lost-4",
  "guide": "lost",
  "title": "換手機或連結弄丟",
  "heading": "連結弄丟了",
  "text": "- 請對方幫忙：對方的設定 →「對方」→「再分享一次邀請連結」，那就是你的連結。\n- 兩個人的連結都不見了的話，就只能重新建立一個新的空間。\n> 不要把連結貼到公開的地方。拿到連結的人看得到、也改得了你們的資料。"
 },
 {
  "id": "privacy-1",
  "guide": "privacy",
  "title": "隱私總覽：對方看得到什麼",
  "heading": "對方看得到",
  "text": "| 項目 | 對方看到的樣子 |\n|---|---|\n| 名字、時區 | 名字、現在幾點；出差時名字後面多「· 東京」 |\n| 作息、上班時間 | 時間軸上的睡眠段、上班斜線；「通常在睡」「上班中」 |\n| 行事曆（有開才有） | 幾點到幾點在忙（取整到 15 分鐘）、「忙到 16:00」、「已連行事曆」 |\n| 勿擾（有設捷徑才有） | 名字旁的「勿擾」，關掉就消失 |\n| ♥ | 最近一次 ♥ 的時間、今天第幾次 |"
 },
 {
  "id": "privacy-2",
  "guide": "privacy",
  "title": "隱私總覽：對方看得到什麼",
  "heading": "對方看不到",
  "text": "- 行事曆的行程名稱、地點、備註、參加的人、是哪個行事曆。這些**不會離開你的手機**。\n- 你的行事曆多久前更新（只有你自己看得到，免得被讀成「手機多久沒動」）。\n- 你在哪裡（只知道時區）、上線時間、打開幾次。\n- 你設定的「聯絡」方式和號碼：**只存在你這支手機**，不會上傳。\n- 你開了哪些通知。"
 },
 {
  "id": "privacy-3",
  "guide": "privacy",
  "title": "隱私總覽：對方看得到什麼",
  "heading": "伺服器存了什麼",
  "text": "- 只存畫面需要的東西：上面那張表、你的風格與顏色設定。\n- 行事曆只存「開始、結束時間」兩個數字；關掉分享就立刻清掉。\n- 沒有帳號、沒有 email、沒有電話。"
 },
 {
  "id": "privacy-4",
  "guide": "privacy",
  "title": "隱私總覽：對方看得到什麼",
  "heading": "問問看（指引助理）",
  "text": "- 你打的問題會連同幾段相關的說明書，送到 Anthropic 的 Claude 產生回答；另外附兩個狀態：對方加入了沒、「聯絡」選了哪一種（不含號碼或連結）。\n- 不會送出你們的名字、時間、行程或連結。伺服器不存問題和回答；對話只留在這個頁面，關掉就沒了。\n- 每個網路一小時最多問 30 題。"
 },
 {
  "id": "privacy-5",
  "guide": "privacy",
  "title": "隱私總覽：對方看得到什麼",
  "heading": "連結就是鑰匙",
  "text": "拿到你們連結的人，看得到、也改得了資料。只傳給對方；弄丟或不小心外流，見 換手機或連結弄丟（見〈換手機或連結弄丟〉）。"
 },
 {
  "id": "android-1",
  "guide": "android",
  "title": "Android 手機：目前只支援 iPhone",
  "heading": "",
  "text": "「我們的時間」**目前只支援 iPhone**。Android 手機打得開網站，但沒有測試過，有些地方可能怪怪的；下面這些功能在 Android 上**完全不能用**：\n| 功能 | 為什麼不能用 |\n|---|---|\n| 主畫面小工具 | 要用 iPhone 的 App「Scriptable」 |\n| 分享忙碌時段（行事曆） | 靠 iPhone 小工具讀行事曆 |\n| 通知 | 靠 iPhone 小工具 |\n| 專注模式（勿擾）捷徑 | 要用 iPhone 的「捷徑」App |"
 },
 {
  "id": "android-2",
  "guide": "android",
  "title": "Android 手機：目前只支援 iPhone",
  "heading": "那 Android 還能做什麼",
  "text": "- 用 Chrome 打開網址：看他現在幾點、方不方便、下一段共同時光，按 ♥ 和「聯絡」。這些大多能用，但不保證。\n- 想放到主畫面：Chrome 右上「⋮」→「加到主畫面」。不同手機選單長得不一樣，找不到就算了，存成書籤也可以。\n- 他用 iPhone 的話，他那邊的功能照常；只是你這邊沒有小工具，他也看不到你的行事曆忙碌時段。"
 },
 {
  "id": "android-3",
  "guide": "android",
  "title": "Android 手機：目前只支援 iPhone",
  "heading": "在 Android 上看到怪怪的",
  "text": "例如字重疊、按鈕按不到：先換成 Chrome 最新版試試。還是不行的話，就先用 iPhone（或請他用他的 iPhone 看）。"
 },
 {
  "id": "trouble-1",
  "guide": "trouble",
  "title": "疑難排解",
  "heading": "小工具空白、或寫「連不上」",
  "text": "- **「連不上：HTTP 404（找不到這個房間…）」**：小工具裡的連結貼錯了或是舊的。回網站 設定 →「主畫面小工具」→「複製我的小工具程式」，到 Scriptable 把整段換掉。\n- **「離線 · 最後更新 HH:MM」**：手機沒網路，或連到要先登入的 Wi-Fi。連上網後等下次更新就好。\n- **想馬上更新**：長按小工具 →「編輯小工具」→ 點旁邊空白處。"
 },
 {
  "id": "trouble-2",
  "guide": "trouble",
  "title": "疑難排解",
  "heading": "設定複製錯了 › 他打開後，畫面上是我的名字",
  "text": "你傳成「我的連結」了（那是你自己的鑰匙）。要傳的是**邀請連結**：設定 →「對方」→「分享邀請連結」。兩個連結只差最後的 `me=0` 和 `me=1`。"
 },
 {
  "id": "trouble-3",
  "guide": "trouble",
  "title": "疑難排解",
  "heading": "設定複製錯了 › Scriptable 跑出紅字（SyntaxError、Unexpected…）",
  "text": "程式沒有貼完整，或貼的時候多了別的字。打開 Scriptable 的「我們的時間」→ 全選、刪掉 → 回網站重新「複製我的小工具程式」→ 整段貼上。"
 },
 {
  "id": "trouble-4",
  "guide": "trouble",
  "title": "疑難排解",
  "heading": "設定複製錯了 › 小工具寫「Select script in widget configurator」",
  "text": "小工具還沒選程式：長按小工具 →「編輯小工具」→ Script 選「我們的時間」。"
 },
 {
  "id": "trouble-5",
  "guide": "trouble",
  "title": "疑難排解",
  "heading": "設定複製錯了 › 開了勿擾，他那邊卻沒顯示（或關了還顯示）",
  "text": "「開啟時」和「關閉時」的網址貼反了：開啟要貼結尾是 `/focus/on` 的，關閉貼 `/focus/off` 的。見 專注模式捷徑（見〈專注模式捷徑〉）。"
 },
 {
  "id": "trouble-6",
  "guide": "trouble",
  "title": "疑難排解",
  "heading": "設定複製錯了 › 按「聯絡」打開的是我自己的 LINE 個人頁",
  "text": "「他的 LINE 個人連結」貼成你自己的了。到 設定 →「聯絡」清掉，或換成他傳給你的連結。"
 },
 {
  "id": "trouble-7",
  "guide": "trouble",
  "title": "疑難排解",
  "heading": "行事曆沒有分享出去",
  "text": "設定 →「進階」→「行事曆」→「我的」一直寫「已開啟，等 iPhone 小工具第一次上傳」：\n1. 打開 Scriptable，點「我們的時間」跑一次。\n2. 跳出詢問時選「允許完整取用」。\n3. 之前按了「不允許」：iPhone「設定」→（iOS 18：「App」→）「Scriptable」→「行事曆」→ 改成「完整取用」。"
 },
 {
  "id": "trouble-8",
  "guide": "trouble",
  "title": "疑難排解",
  "heading": "通知沒有跳",
  "text": "1. iPhone「設定」→「通知」→「Scriptable」→ 打開「允許通知」。清單裡沒有 Scriptable 的話，先到 Scriptable 點「我們的時間」跑一次。\n2. 網站 設定 →「進階」→「通知」的開關要打開。\n3. ♥ 的通知要等小工具更新，晚幾分鐘到半小時是正常的。詳見 通知（見〈通知〉）。"
 },
 {
  "id": "trouble-9",
  "guide": "trouble",
  "title": "疑難排解",
  "heading": "專注模式（勿擾）沒反應",
  "text": "- 網址是舊的（換過連結或手機）：回 設定 →「進階」→「專注模式」重新複製，貼回捷徑的自動化。\n- 自動化裡「取得 URL 內容」的「方法」要是 **POST**。\n- 詳見 專注模式捷徑（見〈專注模式捷徑〉）。"
 },
 {
  "id": "trouble-10",
  "guide": "trouble",
  "title": "疑難排解",
  "heading": "♥ 不能按",
  "text": "對方還沒用邀請連結加入。對方加入後就會出現。見 邀請對方（見〈邀請對方〉）。"
 },
 {
  "id": "trouble-11",
  "guide": "trouble",
  "title": "疑難排解",
  "heading": "時間不對",
  "text": "- 先看 設定 →「我」的時區對不對；出差時見 出差與時區（見〈出差與時區〉）。\n- 小工具上「現在」那條線、♥、狀態要等 iOS 重畫才更新；兩人的時鐘和倒數則是每秒跳、跟手機一致。"
 },
 {
  "id": "calendar-1",
  "guide": "calendar",
  "title": "分享忙碌時段（行事曆）",
  "heading": "",
  "text": "醒著不代表有空。打開這個功能後，你行事曆上「幾點到幾點在忙」會變成對方時間軸上的**斜線**，\n「共同時光」也會改成**兩個人都醒著、而且都沒在忙**的時間。"
 },
 {
  "id": "calendar-2",
  "guide": "calendar",
  "title": "分享忙碌時段（行事曆）",
  "heading": "對方會看到什麼、不會看到什麼",
  "text": "| 會看到 | 不會看到 |\n|---|---|\n| 幾點到幾點在忙（前後取整到 15 分鐘，例如 10:07–10:52 會變成 10:00–11:00） | 行程名稱、地點、備註、參加的人 |\n| 名字旁的「忙到 16:00」（你的當地時間） | 是哪個行事曆、是什麼行程 |\n| 「已連行事曆」或「沒有連行事曆」 | 你的行事曆幾分鐘前更新（只有你自己看得到，免得被讀成「手機多久沒動」） |\n| | 你標成「有空」的行程、整天的活動 |\n只有「幾點到幾點」這兩個數字會離開你的手機。"
 },
 {
  "id": "calendar-3",
  "guide": "calendar",
  "title": "分享忙碌時段（行事曆）",
  "heading": "怎麼開",
  "text": "1. 網站 → 設定 →「進階」→「行事曆」→ 打開「分享忙碌時段」。\n2. **要先裝好主畫面小工具，才會開始分享**：照 小工具安裝（見〈小工具安裝〉） 把小工具裝好。\n3. **一定要在 Scriptable 裡點「我們的時間」手動跑一次**，iPhone 才會問能不能取用行事曆 → 選「允許完整取用」。（小工具在背景執行時沒辦法跳出詢問。之前按了不允許，見 疑難排解（見〈疑難排解〉）。）\n4. 回到網站設定，「行事曆」裡「我的」那格會從「已開啟，等 iPhone 小工具第一次上傳」變成「已分享 · 剛剛更新」。\nGoogle、Outlook 的行事曆只要有加到 iPhone（iOS 17：「設定」→「行事曆」→「帳號」；iOS 18：「設定」→「App」→「行事曆」→「行事曆帳號」），就會一起算進去。\n**注意：會讀 iPhone 上所有的行事曆**，包括家人共享的、訂閱的（例如國定假日、球賽）。別人共享給你的行程也會變成你的斜線；不想算進去的話，到 iPhone「行事曆」App 下面的「行事曆」把那個行事曆取消勾選。"
 },
 {
  "id": "calendar-4",
  "guide": "calendar",
  "title": "分享忙碌時段（行事曆）",
  "heading": "四種狀態",
  "text": "你自己看到的（設定 →「進階」→「行事曆」→「我的」）：\n| 狀態 | 意思 |\n|---|---|\n| 未分享 | 沒打開，時間軸上不會有斜線 |\n| 已開啟，等 iPhone 小工具第一次上傳 | 開了，但小工具還沒讀到行事曆（通常是還沒在 Scriptable 裡手動跑一次） |\n| 已分享 · N 分鐘前更新 | 正常運作中 |\n| 超過一天沒更新（N 天前），先不算進共同時光 | 小工具很久沒跑了（手機關機、小工具被移除） |\n對方看到的你：只有「已連行事曆」或「沒有連行事曆」，不會有幾分鐘前。\n沒連行事曆的人，名字旁只會寫「醒著」或「通常在睡」，不會因為關掉分享就變成看起來「有空」。"
 },
 {
  "id": "calendar-5",
  "guide": "calendar",
  "title": "分享忙碌時段（行事曆）",
  "heading": "哪些行程算「忙碌」",
  "text": "- 有開始、結束時間的行程，「顯示為」是「忙碌」「暫定」「不在辦公室」或沒設定 → 算。\n- 「顯示為」設成「有空」→ 不算。**不想讓對方看到的私人行程，把它改成「有空」就好**（iPhone 行事曆 App 打開那個行程 →「編輯」→「顯示為」）。iCloud、Google 有些行程沒有「顯示為」可改：可以把私人行程放到另一個行事曆，再用上面的方法取消勾選。\n- 整天的活動（生日、假日）→ 不算。\n- 用「加到行事曆」加進去的「共同時光 · 」行程 → 不算。"
 },
 {
  "id": "calendar-6",
  "guide": "calendar",
  "title": "分享忙碌時段（行事曆）",
  "heading": "多久更新一次",
  "text": "小工具每次重畫時（iOS 決定，通常 5–30 分鐘）會讀未來 36 小時的行事曆；有變、或離上次上傳超過 30 分鐘，才上傳。\n臨時加的會議可能晚一點才出現在對方那邊。\n- 超過 3 小時沒更新：斜線會變淡（兩邊都看得到）。\n- 超過 24 小時沒更新：先不拿來算共同時光，狀態會寫「超過一天沒更新」。"
 },
 {
  "id": "calendar-7",
  "guide": "calendar",
  "title": "分享忙碌時段（行事曆）",
  "heading": "關掉",
  "text": "設定裡把開關關掉，已經上傳的忙碌時段會立刻清掉。"
 },
 {
  "id": "calendar-8",
  "guide": "calendar",
  "title": "分享忙碌時段（行事曆）",
  "heading": "隱私提醒",
  "text": "房間連結就是鑰匙：拿到連結的人看得到你們兩個的時間軸。只把連結傳給對方，不要貼到公開的地方。完整說明見 隱私總覽（見〈隱私總覽〉）。"
 },
 {
  "id": "focus-1",
  "guide": "focus",
  "title": "用 iPhone「專注模式」自動告訴對方「勿擾」",
  "heading": "",
  "text": "開會、上課、開車時開「勿擾」或「工作」專注模式，對方的畫面會**馬上**在你的名字旁顯示藍紫色的「勿擾」；關掉後自動恢復。\n這是用 iPhone 內建的「捷徑」App 做的，只要設定一次，之後全自動。\n> 為什麼需要它：小工具要等 iOS 重畫才會更新（幾分鐘到半小時），捷徑則是切換專注模式的那一刻就送出，最即時。"
 },
 {
  "id": "focus-2",
  "guide": "focus",
  "title": "用 iPhone「專注模式」自動告訴對方「勿擾」",
  "heading": "先拿到兩個網址",
  "text": "網站 → 設定 →「進階」→「專注模式」→ 按「複製『開啟』網址」，等一下第 4 步貼上；「關閉」網址在設定第二組時再回來複製。"
 },
 {
  "id": "focus-3",
  "guide": "focus",
  "title": "用 iPhone「專注模式」自動告訴對方「勿擾」",
  "heading": "設定「開啟時」",
  "text": "1. 打開「捷徑」App → 下方「自動化」。\n2. 第一次用：點畫面中間的「新增自動化」（或「建立個人自動化」）；之前建過：點右上「＋」。\n3. 選「專注模式」。\n4. 選你要的模式（例如「勿擾模式」或「工作」）。\n5. 勾「開啟時」。\n6. 選「立即執行」。\n7. 關掉「執行時通知」（不然每次切換都會跳一條橫幅）→「下一步」。\n8. 選「新增空白自動化」。\n9. 搜尋動作「取得 URL 內容」，點它加入。\n10. 把「URL」換成剛剛複製的「開啟」網址。\n11. 點動作右邊的箭頭（＞）展開 →「方法」改成 **POST**。標頭、要求內文都不用動。\n12. 右上「完成」。"
 },
 {
  "id": "focus-4",
  "guide": "focus",
  "title": "用 iPhone「專注模式」自動告訴對方「勿擾」",
  "heading": "設定「關閉時」",
  "text": "回網站按「複製『關閉』網址」，再重複上面步驟：第 5 步改勾「關閉時」，第 10 步貼「關閉」網址。"
 },
 {
  "id": "focus-5",
  "guide": "focus",
  "title": "用 iPhone「專注模式」自動告訴對方「勿擾」",
  "heading": "確認有沒有成功",
  "text": "開一下勿擾模式，看網站設定裡「專注模式」的「目前」那格變成「勿擾中 · 剛剛」；對方的時間軸上你的名字旁會出現「勿擾」。"
 },
 {
  "id": "focus-6",
  "guide": "focus",
  "title": "用 iPhone「專注模式」自動告訴對方「勿擾」",
  "heading": "注意",
  "text": "- 只會送出「開／關」，不會送出是哪個專注模式、在哪裡。\n- 勿擾最多算 12 小時，忘記關也會自動失效。\n- 不同專注模式要各自設一組自動化（想讓「睡眠」也算的話，就再設一組）。\n- 網址裡含有你們房間的鑰匙，不要分享給別人。換了連結或手機，要重新複製網址、更新自動化。\n- 沒反應？見 疑難排解（見〈疑難排解〉）。\n> 各版本 iOS 的按鈕名稱可能略有不同（例如「立即執行」在 iOS 17 以後才有；更舊的版本是關掉「執行前先詢問」）。"
 },
 {
  "id": "notify-1",
  "guide": "notify",
  "title": "通知：共同時光快到了、對方傳 ♥",
  "heading": "",
  "text": "沒有 App 也能收到通知：iPhone 主畫面小工具（Scriptable）會幫你排 iPhone 通知。"
 },
 {
  "id": "notify-2",
  "guide": "notify",
  "title": "通知：共同時光快到了、對方傳 ♥",
  "heading": "有哪幾種",
  "text": "| 通知 | 什麼時候跳 | 準不準時 |\n|---|---|---|\n| 共同時光開始前 | 下一段共同時光開始前（準時、提前 10 分、提前 30 分，自己選） | **準時**：事先排好的 |\n| 對方傳 ♥（開關上寫的是對方的名字，例如「小美傳 ♥」） | 對方按了 ♥ | 晚一點：要等小工具下次更新 |\n「晚一點」是多久：iPhone 自己決定小工具多久更新一次，通常 5–30 分鐘。想馬上知道，打開網站就是即時的。"
 },
 {
  "id": "notify-3",
  "guide": "notify",
  "title": "通知：共同時光快到了、對方傳 ♥",
  "heading": "怎麼開",
  "text": "1. 先照 小工具安裝（見〈小工具安裝〉） 把小工具裝好。\n2. 打開 Scriptable，點「我們的時間」跑一次；問要不要允許通知時選「允許」。\n3. 網站 → 右上齒輪「設定」→「進階」→「通知」→ 打開想要的開關；共同時光可以選「準時／提前 10 分／提前 30 分」。\n4. **確認 Scriptable 可以發通知**：iPhone「設定」→「通知」→「Scriptable」→ 打開「允許通知」。（沒打開的話，小工具照常顯示，只是不會跳通知。）\n5. 等小工具下次更新（或長按小工具 →「編輯小工具」→ 點旁邊空白處，通常會馬上更新），就開始了。"
 },
 {
  "id": "notify-4",
  "guide": "notify",
  "title": "通知：共同時光快到了、對方傳 ♥",
  "heading": "會不會很吵",
  "text": "- 只通知**對方**做的事，你自己傳的不會通知你。\n- 剛打開時不會把以前的 ♥ 一口氣補送；超過 12 小時的舊事件也不送。\n- 共同時光一次只排「下一段」；你們改了作息、行程，下次小工具更新時會自動改期，不會響錯時間。\n- 只有虛線框的時段（兩人都醒著、但都排了行程）不會發共同時光提醒。\n- 沒跳通知？見 疑難排解（見〈疑難排解〉）。\n- 點通知會打開網站。"
 },
 {
  "id": "notify-5",
  "guide": "notify",
  "title": "通知：共同時光快到了、對方傳 ♥",
  "heading": "關掉",
  "text": "設定 → 進階 → 通知，把開關關掉；已經排好的共同時光提醒，會在小工具下次更新時取消。\n> 通知是在**你自己的** iPhone 上排的，對方看不到你開了哪些通知。"
 }
];
export const CHUNKS_I18N = {
 "en": [
  {
   "id": "en:about-1",
   "guide": "about",
   "lang": "en",
   "title": "What is this: for two people in different time zones",
   "heading": "",
   "text": "Open it and you instantly see **what time it is for them, and whether they're asleep or busy**, plus **the next time you're both awake and free** (we call it \"together time\")."
  },
  {
   "id": "en:about-2",
   "guide": "about",
   "lang": "en",
   "title": "What is this: for two people in different time zones",
   "heading": "Who it's for",
   "text": "- **Long-distance couples**: one of you at home, the other studying or working abroad, with a time difference in between. This is who we mainly build for.\n- **Two people on different schedules, same time zone**: shift work, night shifts, flipped sleep schedules. You can still see when you're both awake.\n- **Just the two of you**: one space is you and them. Family or close friends can use it too, but the buttons and wording are made for couples."
  },
  {
   "id": "en:about-3",
   "guide": "about",
   "lang": "en",
   "title": "What is this: for two people in different time zones",
   "heading": "The problem it solves: an example",
   "text": "Without it: you want to call, so first you do the math. \"What time is it in Los Angeles? Are they asleep? At work?\" Get it wrong and you wake them up, or wait ages for a reply.\nWith it: you open it at 10 PM in Taipei and the screen says:\n- \"Ming · 6:00 AM · Sleep time\"\n- Yellow frame card: \"Next together time: you 23:30–01:00｜them 07:30–09:00\"\nOne glance tells you: don't call now, try again at 11:30."
  },
  {
   "id": "en:about-4",
   "guide": "about",
   "lang": "en",
   "title": "What is this: for two people in different time zones",
   "heading": "What it does and doesn't do: not a chat app",
   "text": "**It does**\n- Shows both local times and statuses: Awake, At work, Sleep time, Busy until 15:00.\n- Works out your next together time (the yellow frame).\n- Tap ♥ to send a Miss you; tap \"Contact\" to open LINE and reach them.\n- iPhone home screen widget: see it all without opening the site.\n**It doesn't**\n- It's not a chat app: keep chatting in LINE.\n- It doesn't know where you are or read your messages: they only see the schedule and time zone you enter. See Privacy (see “Privacy”).\n- It can't tell when they actually fall asleep: \"Sleep time\" comes from the bedtime they entered."
  },
  {
   "id": "en:about-5",
   "guide": "about",
   "lang": "en",
   "title": "What is this: for two people in different time zones",
   "heading": "Does it cost anything? What do I need?",
   "text": "- **Free, no account, no app to download**: open the link in Safari and you're in.\n- **Do they need to install anything? No app, but you both need to open it**: one of you creates the space and sends the invite link; they show up once they open it. See Inviting your partner (see “Inviting your partner”).\n- **iPhone**: for the home screen widget you also need the free Scriptable app. See Widget setup (see “Widget setup”). Android can open the site but isn't supported. See Android (see “Android”)."
  },
  {
   "id": "en:about-6",
   "guide": "about",
   "lang": "en",
   "title": "What is this: for two people in different time zones",
   "heading": "Get started in three minutes",
   "text": "1. Tap \"Create our space\".\n2. Enter your name and sleep times (together time is worked out right on the screen).\n3. Send them the invite link.\nNext, read Getting started (see “Getting started”). Stuck? Type your question in **Ask** at the top of \"Help\"."
  },
  {
   "id": "en:start-1",
   "guide": "start",
   "lang": "en",
   "title": "Getting started: see if now's a good time to reach them",
   "heading": "",
   "text": "1. **See if now's a good time**: the two timelines at the top of the home page show their status next to their name: \"Awake\", \"At work\", \"Sleep time\" or \"Busy until 15:00\".\n2. **Yellow frame = you're both awake and free**: the card below shows your next together time, in both local times.\n3. **Tap ♥ to send a Miss you**: one tap sends it. No typing.\n4. **Tap \"Contact\" to reach them on LINE**: the message is typed out for you, and if they're asleep or busy, the button tells you first.\n5. **Add to Home Screen**: open this link in Safari → Share → \"Add to Home Screen\", and it's one tap away from then on."
  },
  {
   "id": "en:start-2",
   "guide": "start",
   "lang": "en",
   "title": "Getting started: see if now's a good time to reach them",
   "heading": "",
   "text": "Anything unclear? Type your question in **Ask** at the top of \"Help\".\nMore: Contact & Miss you (see “Contact & Miss you”), Inviting your partner (see “Inviting your partner”), Widget setup (see “Widget setup”)."
  },
  {
   "id": "en:contact-1",
   "guide": "contact",
   "lang": "en",
   "title": "Contact & Miss you: reach them right from here",
   "heading": "The \"Contact\" button",
   "text": "The big button at the bottom of the home page. The first time you tap it, you pick a method; to change it later: gear icon at the top right \"Settings\" → \"Contact\". Your contact method is **saved only on this phone** and never uploaded."
  },
  {
   "id": "en:contact-2",
   "guide": "contact",
   "lang": "en",
   "title": "Contact & Miss you: reach them right from here",
   "heading": "The \"Contact\" button",
   "text": "| Method | Tapping it |\n|---|---|\n| LINE | Opens LINE's \"Share to…\" with the message typed out (like \"You there? I see it's 21:24 for you\"). Tap them, then Send |\n| LINE + their profile link | Opens their LINE profile directly. Then tap \"Chat\" |\n| WhatsApp | Opens a chat with that number directly (include the country code, e.g. +886912345678) |\n| FaceTime | Starts a FaceTime call (enter a phone number or Apple ID email) |\n| Phone | Dials the number directly |\n> LINE doesn't let a link open a specific friend's chat, so the fastest options are \"Share to…\" (they're usually at the top of the list) or adding their profile link."
  },
  {
   "id": "en:contact-3",
   "guide": "contact",
   "lang": "en",
   "title": "Contact & Miss you: reach them right from here",
   "heading": "Their LINE profile link (optional)",
   "text": "Ask them to open LINE → \"Add friends\" → \"QR code\" → \"My QR code\", tap \"Copy link\" and send it to you. Then paste it in Settings → \"Contact\" → \"Their LINE profile link\". It looks like `https://line.me/ti/p/…`. Button names may differ a bit between LINE versions."
  },
  {
   "id": "en:contact-4",
   "guide": "contact",
   "lang": "en",
   "title": "Contact & Miss you: reach them right from here",
   "heading": "When it's not a good time",
   "text": "When they're asleep, have Do Not Disturb on, have a calendar event, or are at work, the button shows a small extra line, like \"It's 03:12 for Mei, usually asleep\". Tap it anyway and it still opens; it just gives you a heads-up."
  },
  {
   "id": "en:contact-5",
   "guide": "contact",
   "lang": "en",
   "title": "Contact & Miss you: reach them right from here",
   "heading": "Will it bother them?",
   "text": "- \"Contact\" only opens LINE or another app for you. Whether your message makes a sound depends on **their phone's notification settings**: if they have Do Not Disturb or Sleep on, it stays silent.\n- When they're asleep, on Do Not Disturb or busy, the button tells you first (like \"It's 03:12 for Mei, usually asleep\"), so you can decide whether to send now.\n- ♥ never makes their phone ring: they see hearts only if the site is open, and the widget shows it at its next update. They get a notification only if they turned on Notifications (see “Notifications”) themselves."
  },
  {
   "id": "en:contact-6",
   "guide": "contact",
   "lang": "en",
   "title": "Contact & Miss you: reach them right from here",
   "heading": "♥ (Miss you)",
   "text": "One tap sends it. No typing.\n- It adds a word based on your local time: 9 PM to 5 AM is \"♥ Night\", 5 AM to 11 AM is \"♥ Morning\", and any other time it's just \"♥\".\n- If they have the site open, they see hearts burst on screen; the bottom of their widget shows \"Mei: ♥ Night\" (for 30 minutes).\n- The middle of the home page shows a line like \"Mei sent ♥ Morning · 3 min ago\".\n- Until they join, ♥ is disabled, since they couldn't receive it anyway. \"Contact\" works as usual."
  },
  {
   "id": "en:invite-1",
   "guide": "invite",
   "lang": "en",
   "title": "Inviting your partner: you both need to join",
   "heading": "Create (only one of you does this)",
   "text": "1. Open the site in Safari and tap \"Create our space\".\n2. Follow the four setup steps: name, sleep schedule (your together time is worked out right on the screen), contact method, invite them."
  },
  {
   "id": "en:invite-2",
   "guide": "invite",
   "lang": "en",
   "title": "Inviting your partner: you both need to join",
   "heading": "Invite them",
   "text": "1. On the last setup step, or in the \"Upcoming together time\" card on the home page, tap \"Share invite link\".\n2. Send it to them via LINE or iMessage.\n3. They open it and go through the same setup; once done, you can both see each other's time. Until they join, their timeline is hollow and says \"Waiting for Mei\".\n> Send the invite link to them and no one else. Anyone with the link can view and change your data.\n> You should both save your own link in Notes: you'll need it if you change phones or lose your link (see “Lost link”)."
  },
  {
   "id": "en:invite-3",
   "guide": "invite",
   "lang": "en",
   "title": "Inviting your partner: you both need to join",
   "heading": "Opened it in LINE?",
   "text": "Pages opened inside LINE can't use \"Add to Home Screen\". Tap \"⋯\" at the bottom right → \"Open in Safari\" (or \"Open in default browser\"), then in Safari use Share → \"Add to Home Screen\". The site also reminds you at the top."
  },
  {
   "id": "en:home-1",
   "guide": "home",
   "lang": "en",
   "title": "Home Screen icon: turn the site into an icon on your phone",
   "heading": "",
   "text": "There are two ways to \"put it on your home screen\", and lots of people mix them up:\n| | Icon (Add to Home Screen) | Widget |\n|---|---|---|\n| What it looks like | An icon just like an app; tap it to open the site | A card that shows their time without tapping anything |\n| What you need | Nothing, Safari can do it | The free app \"Scriptable\" |\n| How long | 10 seconds | 5 minutes |\n| Guide | This one | Widget setup (see “Widget setup”) |"
  },
  {
   "id": "en:home-2",
   "guide": "home",
   "lang": "en",
   "title": "Home Screen icon: turn the site into an icon on your phone",
   "heading": "Add to Home Screen (iPhone)",
   "text": "(animated demo)\n1. Open this link in **Safari** (not inside LINE, not Chrome).\n2. Tap the Share button at the bottom center (a square with an arrow pointing up).\n3. Scroll down and tap \"Add to Home Screen\".\n4. Tap \"Add\" at the top right. An \"Our Time\" icon appears on your Home Screen; open it from there from now on."
  },
  {
   "id": "en:home-3",
   "guide": "home",
   "lang": "en",
   "title": "Home Screen icon: turn the site into an icon on your phone",
   "heading": "Can't find \"Add to Home Screen\"",
   "text": "- **Opened inside LINE**: pages in LINE don't have this option. Tap \"⋯\" at the bottom right → \"Open in Safari\", then start again from step 2.\n(animated demo)\n- **Not in the Share menu**: scroll all the way down, tap \"Edit Actions…\" and add \"Add to Home Screen\".\n- **Opened in Chrome**: Chrome on iPhone works too (Share → \"Add to Home Screen\"), but Safari is recommended.\n- **Android phone**: only iPhone is supported for now. See Android (see “Android”)."
  },
  {
   "id": "en:home-4",
   "guide": "home",
   "lang": "en",
   "title": "Home Screen icon: turn the site into an icon on your phone",
   "heading": "Added the wrong one? Start over",
   "text": "Touch and hold the icon on your Home Screen → \"Remove App\" → \"Remove from Home Screen\", then add it again as above. The icon stores your link, so open **your own link** before adding it (see Lost link (see “Lost link”))."
  },
  {
   "id": "en:widget-1",
   "guide": "widget",
   "lang": "en",
   "title": "Widget setup: the home screen widget",
   "heading": "",
   "text": "The widget lets you see it all from your Home Screen without opening the site: what time it is for them, whether they're awake or in their sleep time, whether their calendar is busy, and how long until together time.\n> Don't want the widget? No problem: the site works on its own, and you can still add the site to your Home Screen (see the first section below). \"Share busy times\" and \"Notifications\" both need the widget.\n>\n> Too many steps? Ask your partner to set it up on your phone. It only takes 5 minutes."
  },
  {
   "id": "en:widget-2",
   "guide": "widget",
   "lang": "en",
   "title": "Widget setup: the home screen widget",
   "heading": "Add the site to your Home Screen first (recommended)",
   "text": "Links opened from LINE, Messenger or Instagram open inside that app, and **can't be added to the Home Screen**. Switch to Safari first:\n1. Tap \"⋯\" at the top right (bottom right in LINE) → \"Open in Safari\" (or \"Open in default browser\"). If a blue banner at the top says \"Open in Safari to add to Home Screen\", you haven't switched yet.\n2. In Safari, tap the Share button at the bottom center (a square with an arrow pointing up).\n3. Scroll down, tap \"Add to Home Screen\" → \"Add\" at the top right.\n4. From now on, open it from the \"Our Time\" icon on your Home Screen: full screen, no hunting for the link."
  },
  {
   "id": "en:widget-3",
   "guide": "widget",
   "lang": "en",
   "title": "Widget setup: the home screen widget",
   "heading": "Add the site to your Home Screen first (recommended)",
   "text": "Also save the link in Notes: you'll need it when you change phones. Keep it to yourself and don't pass it on. For an animated demo, see Home Screen icon (see “Home Screen icon”)."
  },
  {
   "id": "en:widget-4",
   "guide": "widget",
   "lang": "en",
   "title": "Widget setup: the home screen widget",
   "heading": "What you need",
   "text": "- An iPhone (iOS 17 or later). Android isn't supported, see Android (see “Android”).\n- The free app \"Scriptable\" (search for Scriptable in the App Store)"
  },
  {
   "id": "en:widget-5",
   "guide": "widget",
   "lang": "en",
   "title": "Widget setup: the home screen widget",
   "heading": "Steps",
   "text": "1. Open the site → gear icon at the top right, \"Settings\".\n2. \"More\" → \"Home screen widget\" → tap \"Copy my widget script\".\n3. Open Scriptable and tap \"+\" at the top right.\n4. Touch and hold the empty area → \"Paste\". Paste the **whole thing** and don't edit it; if you pasted the wrong thing, see \"Copied a setting wrong\" in Troubleshooting (see “Troubleshooting”).\n(animated demo)\n5. Tap \"Untitled Script\" at the top and rename it \"Our Time\".\n6. Tap \"Done\" at the top left.\n7. **Tap \"Our Time\" once to run it.** A preview appears.\n8. If you're asked about access to \"Calendars\" or \"Notifications\" → choose \"Allow Full Access\" / \"Allow\".\n9. Go back to the Home Screen and touch and hold an empty spot until the icons start to jiggle.\n10. iOS 17: tap \"+\" at the top left. iOS 18: tap \"Edit\" at the top left → \"Add Widget\".\n11. Search for \"Scriptable\" → swipe to Medium (the wide one) → \"Add Widget\".\n12. Touch and hold the new widget → \"Edit Widget\" → for Script, choose \"Our Time\".\n13. Tap an empty spot next to it. Done."
  },
  {
   "id": "en:widget-6",
   "guide": "widget",
   "lang": "en",
   "title": "Widget setup: the home screen widget",
   "heading": "Small, medium, large and Lock Screen",
   "text": "- **Medium**: the full timeline (recommended).\n- **Large**: the same timeline as medium, bigger.\n- **Small**: a big countdown plus their time and status (Awake, At work, DND…).\n- **Lock Screen** (rectangular / one line of text): the countdown plus their time and status. To add one: touch and hold the Lock Screen → \"Customize\" → tap the row below the time → find Scriptable.\n- To change the layout (Full day / Centered on now / Big countdown) or the style: on the site, Settings → \"Advanced\" → \"Appearance\". The widget follows."
  },
  {
   "id": "en:widget-7",
   "guide": "widget",
   "lang": "en",
   "title": "Widget setup: the home screen widget",
   "heading": "Reading the widget",
   "text": "| What you see | What it means |\n|---|---|\n| Yellow frame (change the color in Settings → Advanced → \"Colors\" → \"Together time\") | Together time: you're both awake and neither of you has anything on your calendar |\n| Dashed frame | You're both awake, but both have plans |\n| Stripes on the bar | A calendar event, or work hours |\n| Orange \"At work\" | According to the work hours you set, they're at work now |\n| Gray \"Awake\" next to the name | Awake according to their schedule, nothing on their calendar (doesn't guarantee they can reply right away) |\n| Gray \"Sleep time\" | According to their schedule, they're usually asleep now (it's not actually detecting sleep) |\n| Orange \"Busy until 16:00\" | Busy on their calendar until then (in that person's local time) |\n| Purple \"DND\" | They have a Focus (Do Not Disturb) on |\n| Sun / moon in the circle | Whether it's day or night for that person |\n| Green \"Free to talk · ends in 1:54:09\" | You're in together time now, and this is how long is left |"
  },
  {
   "id": "en:widget-8",
   "guide": "widget",
   "lang": "en",
   "title": "Widget setup: the home screen widget",
   "heading": "Reading the widget",
   "text": "On the site, tap the timeline card to open a legend of these symbols too."
  },
  {
   "id": "en:widget-9",
   "guide": "widget",
   "lang": "en",
   "title": "Widget setup: the home screen widget",
   "heading": "Common questions",
   "text": "- **Can the time be off?** Both clocks and the countdown use iOS's built-in timer text, which ticks every second in sync with your phone. The \"now\" line on the timeline, messages, statuses and busy times update only when iOS redraws the widget (usually every 5–30 minutes).\n- **Want to see the latest right away?** Tap the widget to open the site, which is always live.\n- **Do I need to paste the script again?** No. The layout follows updates to the site, and the widget script checks for a new version once a day and updates itself.\n- **No internet**: it shows the last data it got, with \"Offline · updated HH:MM\" at the bottom right. Wi-Fi that needs a login first (hotels, cafés) is handled the same way and won't break the widget.\n- **Want notifications?** The widget can also remind you before together time starts and tell you when they tap ♥. See Notifications (see “Notifications”).\n- **Bottom right says \"New time zone? Open the site to update\"**: your phone's current time zone is different from the one in your settings (business trip, travel). Open the site and tap \"Update time zone\" under the title; the widget won't change it by itself. See Travel & time zones (see “Travel & time zones”).\n- **Widget problems**: see Troubleshooting (see “Troubleshooting”).\n- **The time after the countdown**: e.g. \"to go · starts 19:30\". If iOS hasn't redrawn the widget for a long time, the countdown counts up after reaching 0; the clock time after it (your local time) keeps things clear."
  },
  {
   "id": "en:schedule-1",
   "guide": "schedule",
   "lang": "en",
   "title": "Schedule & work hours: weekends, late nights, work",
   "heading": "",
   "text": "Together time is worked out from both of your schedules. The closer your schedule is to real life, the more accurate \"can I reach them now?\" gets.\nThis page covers three settings: weekend schedule, just tonight, and work hours."
  },
  {
   "id": "en:schedule-2",
   "guide": "schedule",
   "lang": "en",
   "title": "Schedule & work hours: weekends, late nights, work",
   "heading": "Weekday schedule",
   "text": "Site → gear icon at the top right, \"Settings\" → the row with your name under \"Me\" → \"Bedtime\" and \"Wake-up\" under \"Sleep schedule\" (pick the hour and minute, 24-hour clock).\n- Bedtime and wake-up can't be the same time.\n- Times are exact to the minute: set wake-up to 07:07 and together time starts at 07:07.\n- On the day daylight saving time switches, it still follows local time (e.g. 08:00 wake-up in New York on that March day means 08:00 local)."
  },
  {
   "id": "en:schedule-3",
   "guide": "schedule",
   "lang": "en",
   "title": "Schedule & work hours: weekends, late nights, work",
   "heading": "Weekend schedule",
   "text": "Settings → your row under \"Me\" → \"Sleep schedule\" → turn on \"Different on weekends\" → set \"Fri & Sat bedtime\" and \"Weekend wake-up\".\n**What counts as the weekend:** it applies to Friday night and Saturday night. Which night a sleep belongs to depends on \"that evening\":\n- Bedtime after noon (e.g. 23:30): you go to bed that same evening.\n- Bedtime before noon (e.g. 01:30): it counts as the previous evening's sleep, you just go to bed after midnight.\nSo on Friday night, whenever you go to bed (23:30, or 01:30 the next morning), the weekend schedule applies; Sunday night goes back to the weekday schedule (work the next day)."
  },
  {
   "id": "en:schedule-4",
   "guide": "schedule",
   "lang": "en",
   "title": "Schedule & work hours: weekends, late nights, work",
   "heading": "Weekend schedule",
   "text": "| Example (weekend: sleep 01:30, up 10:00) | Which schedule |\n|---|---|\n| Friday night → Saturday morning | Weekend |\n| Saturday night → Sunday morning | Weekend |\n| Sunday night → Monday morning | Weekday |"
  },
  {
   "id": "en:schedule-5",
   "guide": "schedule",
   "lang": "en",
   "title": "Schedule & work hours: weekends, late nights, work",
   "heading": "Just tonight (staying up late)",
   "text": "Going to bed late today, or getting up early tomorrow, and only want to change it once:\n1. Gear icon at the top right, \"Settings\" → your row under \"Me\" → \"Staying up late tonight…\" below your sleep schedule.\n2. Set \"Bedtime tonight\" and \"Wake-up tomorrow\" → tap \"Just tonight\".\n3. Your partner's timeline and together time update right away. A line appears below the \"Upcoming together time\" card: you see \"You: tonight asleep 01:30–09:00 (usually 00:30–08:00)\", and your partner sees \"Eason: tonight asleep…\"."
  },
  {
   "id": "en:schedule-6",
   "guide": "schedule",
   "lang": "en",
   "title": "Schedule & work hours: weekends, late nights, work",
   "heading": "Just tonight (staying up late)",
   "text": "- Tomorrow it goes back to your usual schedule by itself, so you don't have to remember to change it back. To cancel early: tap \"Back to usual schedule\" in the same place.\n- What \"tonight\" means: before 5 AM, it's the night you're in right now (e.g. saying \"staying up late\" at 1 AM); after 5 AM, it's this coming evening.\n- Priority: tonight's setting > weekend schedule > weekday schedule."
  },
  {
   "id": "en:schedule-7",
   "guide": "schedule",
   "lang": "en",
   "title": "Schedule & work hours: weekends, late nights, work",
   "heading": "Work hours",
   "text": "Settings → your row under \"Me\" → \"Work hours\" → turn on \"Regular work hours\" → set \"Start\" and \"End\", then choose the \"Days\" (Monday to Friday by default).\n- Work hours count as busy: they're striped on the timeline, left out of together time, and your partner sees \"At work\" next to your name.\n- Works without \"Calendar sharing\"; if you turn on both, meetings on your calendar show as \"Busy until 15:00\" and the rest of your work hours as \"At work\".\n- Night shifts: if the end time is earlier than the start time (e.g. start 22:00, end 06:00), you finish the next morning; the \"Days\" you pick are the days your shift starts (the evening you go in).\n- Status priority next to your name: DND > Busy until… (calendar) > At work > Sleep time > Awake."
  },
  {
   "id": "en:schedule-8",
   "guide": "schedule",
   "lang": "en",
   "title": "Schedule & work hours: weekends, late nights, work",
   "heading": "What your partner can see",
   "text": "- They can see: your bedtime and wake-up time (the sleep part of the timeline), your work hours, and tonight's exception.\n- Never sent: where you are or what you're doing. Work hours are just times you entered, with nothing about your company or location.\n> The home screen widget follows these settings too, but only after iOS redraws it (usually a few minutes to half an hour)."
  },
  {
   "id": "en:travel-1",
   "guide": "travel",
   "lang": "en",
   "title": "Travel & time zones: business trips, travel and time zones",
   "heading": "",
   "text": "The timelines and together time are based on where each of you is \"right now\". When one of you moves, the time zone has to move too."
  },
  {
   "id": "en:travel-2",
   "guide": "travel",
   "lang": "en",
   "title": "Travel & time zones: business trips, travel and time zones",
   "heading": "The site will remind you",
   "text": "When your phone's time zone differs from your settings (say you flew to Tokyo), this shows up below the title on the home page:\n\"Looks like you're in 🇯🇵 Tokyo (UTC+9)?　Update time zone　Not now\"\n- **Update time zone**: fixes it in one tap. This counts as a \"trip\": your partner sees \"· Tokyo\" after your name, and the middle of the home page shows \"Eason is on Tokyo time\". When you get home, tap \"Update time zone\" again to switch back.\n- **Not now**: the reminder won't show again for 7 days (e.g. you're just on a layover).\nIf you're in a different city with the same time difference (e.g. Taipei and Shanghai), there's no reminder."
  },
  {
   "id": "en:travel-3",
   "guide": "travel",
   "lang": "en",
   "title": "Travel & time zones: business trips, travel and time zones",
   "heading": "Moving (not a trip)",
   "text": "Go to Settings → your row under \"Me\" → \"Time zone\" and choose your new city. This changes where you \"usually live\", so no city appears after your name."
  },
  {
   "id": "en:travel-4",
   "guide": "travel",
   "lang": "en",
   "title": "Travel & time zones: business trips, travel and time zones",
   "heading": "Home screen widget",
   "text": "- The widget **doesn't change the time zone by itself**. When it notices a different time zone, the bottom right says \"New time zone? Open the site to update\" → open the site and tap \"Update time zone\".\n- After that, wait for the widget's next update (usually a few minutes to half an hour)."
  },
  {
   "id": "en:travel-5",
   "guide": "travel",
   "lang": "en",
   "title": "Travel & time zones: business trips, travel and time zones",
   "heading": "Daylight saving time",
   "text": "Places like New York and London change their clocks twice a year. The site follows local time automatically, so there's nothing to change."
  },
  {
   "id": "en:lost-1",
   "guide": "lost",
   "lang": "en",
   "title": "Lost link: changing phones or losing your link",
   "heading": "",
   "text": "This site has no account or password: **your link is your key**. So always keep a copy of it."
  },
  {
   "id": "en:lost-2",
   "guide": "lost",
   "lang": "en",
   "title": "Lost link: changing phones or losing your link",
   "heading": "Back it up first (do it now)",
   "text": "1. Settings → \"More\" → \"My link\".\n2. Tap \"Copy my link\".\n3. Paste it into Notes (or send it to yourself)."
  },
  {
   "id": "en:lost-3",
   "guide": "lost",
   "lang": "en",
   "title": "Lost link: changing phones or losing your link",
   "heading": "Getting a new phone",
   "text": "1. On the new phone, open the link you backed up in Safari.\n2. Add it to the Home Screen again, following \"Add the site to your Home Screen first\" in Widget setup (see “Widget setup”).\n3. Home screen widget: install Scriptable again on the new phone, go back to \"Home screen widget\" on the site, copy the script again and paste it.\n4. If you use the Focus shortcut (see “Focus shortcut”), set up the automations again on the new phone (you can copy the URLs from Settings again)."
  },
  {
   "id": "en:lost-4",
   "guide": "lost",
   "lang": "en",
   "title": "Lost link: changing phones or losing your link",
   "heading": "Lost your link",
   "text": "- Ask your partner: in their Settings → \"Your partner\" → \"Share invite link again\". That's your link.\n- If you've both lost your links, the only option is to create a new space.\n> Don't post your link anywhere public. Anyone who has it can see and change your data."
  },
  {
   "id": "en:privacy-1",
   "guide": "privacy",
   "lang": "en",
   "title": "Privacy: what your partner can see",
   "heading": "What your partner can see",
   "text": "| Item | What they see |\n|---|---|\n| Name, time zone | Your name and what time it is for you; on a trip, \"· Tokyo\" after your name |\n| Sleep schedule, work hours | The sleep part and work stripes on the timeline; \"Sleep time\", \"At work\" |\n| Calendar (only if turned on) | When you're busy (rounded to 15 minutes), \"Busy until 16:00\", \"Calendar connected\" |\n| Do Not Disturb (only if you set up the shortcut) | \"DND\" next to your name, gone when you turn it off |\n| ♥ | When you last sent ♥, and how many times today |"
  },
  {
   "id": "en:privacy-2",
   "guide": "privacy",
   "lang": "en",
   "title": "Privacy: what your partner can see",
   "heading": "What your partner can't see",
   "text": "- Event titles, locations, notes, attendees, or which calendar it's on. These **never leave your phone**.\n- How long ago your calendar last updated (only you see that, so it can't be read as \"how long since they touched their phone\").\n- Where you are (only your time zone), when you're online, or how often you open it.\n- The \"Contact\" method and number you set: **saved only on your phone**, never uploaded.\n- Which notifications you turned on."
  },
  {
   "id": "en:privacy-3",
   "guide": "privacy",
   "lang": "en",
   "title": "Privacy: what your partner can see",
   "heading": "What the server stores",
   "text": "- Only what the screens need: the table above, plus your style and color settings.\n- For your calendar, just two numbers per event: start and end time. Turn off sharing and they're deleted right away.\n- No account, no email, no phone number."
  },
  {
   "id": "en:privacy-4",
   "guide": "privacy",
   "lang": "en",
   "title": "Privacy: what your partner can see",
   "heading": "Ask (the help assistant)",
   "text": "- Your question is sent, along with a few related parts of the guides, to Anthropic's Claude to write an answer, plus two bits of status: whether your partner has joined, and which \"Contact\" method you picked (no number or link).\n- Your names, times, plans and links are never sent. The server doesn't store questions or answers; the conversation stays on this page and is gone when you close it.\n- Up to 30 questions per hour per network."
  },
  {
   "id": "en:privacy-5",
   "guide": "privacy",
   "lang": "en",
   "title": "Privacy: what your partner can see",
   "heading": "Your link is the key",
   "text": "Anyone who has your link can see and change your data. Only send it to your partner; if you lose it or it leaks, see Lost link (see “Lost link”)."
  },
  {
   "id": "en:android-1",
   "guide": "android",
   "lang": "en",
   "title": "Android: iPhone only for now",
   "heading": "",
   "text": "\"Our Time\" **only supports iPhone for now**. Android phones can open the site, but it hasn't been tested, so some things may look off. These features **don't work at all** on Android:\n| Feature | Why it doesn't work |\n|---|---|\n| Home screen widget | Needs the iPhone app \"Scriptable\" |\n| Share busy times (calendar) | Relies on the iPhone widget reading your calendar |\n| Notifications | Rely on the iPhone widget |\n| Focus (Do Not Disturb) shortcut | Needs the iPhone \"Shortcuts\" app |"
  },
  {
   "id": "en:android-2",
   "guide": "android",
   "lang": "en",
   "title": "Android: iPhone only for now",
   "heading": "So what works on Android",
   "text": "- Open the link in Chrome: see what time it is for them, whether it's a good time, the next together time, and tap ♥ and \"Contact\". Most of this works, but no promises.\n- To put it on your home screen: in Chrome, tap \"⋮\" at the top right → \"Add to Home screen\". Menus look different on different phones; if you can't find it, a bookmark works too.\n- If they use an iPhone, everything on their side works as usual; you just won't have a widget, and they won't see your calendar busy times."
  },
  {
   "id": "en:android-3",
   "guide": "android",
   "lang": "en",
   "title": "Android: iPhone only for now",
   "heading": "Something looks off on Android",
   "text": "For example overlapping text or buttons you can't tap: try updating to the latest Chrome first. If that doesn't help, use an iPhone for now (or check it on their iPhone)."
  },
  {
   "id": "en:trouble-1",
   "guide": "trouble",
   "lang": "en",
   "title": "Troubleshooting",
   "heading": "Widget is blank or says \"Can't connect\"",
   "text": "- **\"Can't connect: HTTP 404 (Room not found…)\"**: the link in the widget was pasted wrong or is out of date. On the site go to Settings → \"Home screen widget\" → \"Copy my widget script\", then replace the whole thing in Scriptable.\n- **\"Offline · updated HH:MM\"**: your phone has no internet, or is on Wi-Fi that needs a login first. Once you're back online, wait for the next update.\n- **Want it to update now**: touch and hold the widget → \"Edit Widget\" → tap an empty spot next to it."
  },
  {
   "id": "en:trouble-2",
   "guide": "trouble",
   "lang": "en",
   "title": "Troubleshooting",
   "heading": "Copied a setting wrong › They opened it and see my name",
   "text": "You sent \"My link\" by mistake (that's your own key). What you should send is the **invite link**: Settings → \"Your partner\" → \"Share invite link\". The two links only differ at the end: `me=0` vs `me=1`."
  },
  {
   "id": "en:trouble-3",
   "guide": "trouble",
   "lang": "en",
   "title": "Troubleshooting",
   "heading": "Copied a setting wrong › Scriptable shows red text (SyntaxError, Unexpected…)",
   "text": "The script wasn't pasted completely, or something extra got pasted in. Open \"Our Time\" in Scriptable → select all, delete → on the site tap \"Copy my widget script\" again → paste the whole thing."
  },
  {
   "id": "en:trouble-4",
   "guide": "trouble",
   "lang": "en",
   "title": "Troubleshooting",
   "heading": "Copied a setting wrong › Widget says \"Select script in widget configurator\"",
   "text": "The widget doesn't have a script chosen yet: touch and hold the widget → \"Edit Widget\" → for Script, choose \"Our Time\"."
  },
  {
   "id": "en:trouble-5",
   "guide": "trouble",
   "lang": "en",
   "title": "Troubleshooting",
   "heading": "Copied a setting wrong › Do Not Disturb is on, but they don't see it (or it stays after turning it off)",
   "text": "The \"When Turning On\" and \"When Turning Off\" URLs are swapped: turning on should use the one ending in `/focus/on`, turning off the one ending in `/focus/off`. See Focus shortcut (see “Focus shortcut”)."
  },
  {
   "id": "en:trouble-6",
   "guide": "trouble",
   "lang": "en",
   "title": "Troubleshooting",
   "heading": "Copied a setting wrong › \"Contact\" opens my own LINE profile",
   "text": "You pasted your own link into \"Their LINE profile link\". Go to Settings → \"Contact\" and clear it, or replace it with the link they sent you."
  },
  {
   "id": "en:trouble-7",
   "guide": "trouble",
   "lang": "en",
   "title": "Troubleshooting",
   "heading": "Calendar isn't being shared",
   "text": "Settings → \"Advanced\" → \"Calendar\" → \"Mine\" keeps saying \"On, waiting for the iPhone widget's first upload\":\n1. Open Scriptable and tap \"Our Time\" to run it once.\n2. When asked, choose \"Allow Full Access\".\n3. If you tapped \"Don't Allow\" before: iPhone \"Settings\" → (iOS 18: \"Apps\" →) \"Scriptable\" → \"Calendars\" → change to \"Full Access\"."
  },
  {
   "id": "en:trouble-8",
   "guide": "trouble",
   "lang": "en",
   "title": "Troubleshooting",
   "heading": "Notifications don't show up",
   "text": "1. iPhone \"Settings\" → \"Notifications\" → \"Scriptable\" → turn on \"Allow Notifications\". If Scriptable isn't in the list, first tap \"Our Time\" in Scriptable to run it once.\n2. On the site, the switches in Settings → \"Advanced\" → \"Notifications\" need to be on.\n3. ♥ notifications wait for the widget to update, so a delay of a few minutes to half an hour is normal. See Notifications (see “Notifications”)."
  },
  {
   "id": "en:trouble-9",
   "guide": "trouble",
   "lang": "en",
   "title": "Troubleshooting",
   "heading": "Focus (Do Not Disturb) does nothing",
   "text": "- The URL is old (you changed your link or phone): go to Settings → \"Advanced\" → \"Focus\", copy it again and paste it back into the Shortcuts automation.\n- In the automation, the \"Method\" of \"Get Contents of URL\" must be **POST**.\n- See Focus shortcut (see “Focus shortcut”)."
  },
  {
   "id": "en:trouble-10",
   "guide": "trouble",
   "lang": "en",
   "title": "Troubleshooting",
   "heading": "Can't tap ♥",
   "text": "Your partner hasn't joined with the invite link yet. It appears once they join. See Inviting your partner (see “Inviting your partner”)."
  },
  {
   "id": "en:trouble-11",
   "guide": "trouble",
   "lang": "en",
   "title": "Troubleshooting",
   "heading": "The time is wrong",
   "text": "- First check that the time zone in Settings → \"Me\" is right; for trips, see Travel & time zones (see “Travel & time zones”).\n- On the widget, the \"now\" line, ♥ and statuses update only when iOS redraws it; both clocks and the countdown tick every second, in sync with your phone."
  },
  {
   "id": "en:calendar-1",
   "guide": "calendar",
   "lang": "en",
   "title": "Calendar sharing: share your busy times",
   "heading": "",
   "text": "Awake doesn't mean free. With this on, the times your calendar says you're busy show up as **stripes** on your partner's timeline,\nand together time becomes the time when you're **both awake and neither of you is busy**."
  },
  {
   "id": "en:calendar-2",
   "guide": "calendar",
   "lang": "en",
   "title": "Calendar sharing: share your busy times",
   "heading": "What your partner sees and doesn't see",
   "text": "| They see | They don't see |\n|---|---|\n| When you're busy, from–to (rounded out to 15 minutes, e.g. 10:07–10:52 becomes 10:00–11:00) | Event titles, locations, notes, attendees |\n| \"Busy until 16:00\" next to your name (your local time) | Which calendar, or what kind of event |\n| \"Calendar connected\" or \"No calendar connected\" | How many minutes ago your calendar updated (only you see that, so it can't be read as \"how long since they touched their phone\") |\n| | Events you marked as \"Free\", all-day events |\nOnly those two numbers, start and end, ever leave your phone."
  },
  {
   "id": "en:calendar-3",
   "guide": "calendar",
   "lang": "en",
   "title": "Calendar sharing: share your busy times",
   "heading": "How to turn it on",
   "text": "1. Site → Settings → \"Advanced\" → \"Calendar\" → turn on \"Share busy times\".\n2. **Sharing only starts once the home screen widget is set up**: set it up with Widget setup (see “Widget setup”).\n3. **You must tap \"Our Time\" in Scriptable to run it once by hand**, so your iPhone asks for calendar access → choose \"Allow Full Access\". (The widget can't show that question while running in the background. If you tapped Don't Allow before, see Troubleshooting (see “Troubleshooting”).)\n4. Back in the site's settings, the \"Mine\" cell under \"Calendar\" changes from \"On, waiting for the iPhone widget's first upload\" to \"Shared · updated just now\"."
  },
  {
   "id": "en:calendar-4",
   "guide": "calendar",
   "lang": "en",
   "title": "Calendar sharing: share your busy times",
   "heading": "How to turn it on",
   "text": "Google and Outlook calendars count too, as long as they're added to your iPhone (iOS 17: \"Settings\" → \"Calendar\" → \"Accounts\"; iOS 18: \"Settings\" → \"Apps\" → \"Calendar\" → \"Calendar Accounts\").\n**Note: it reads every calendar on your iPhone**, including family-shared and subscribed ones (like public holidays or sports games). Events other people share with you become your stripes too; to leave a calendar out, open the iPhone Calendar app, tap \"Calendars\" at the bottom and uncheck it."
  },
  {
   "id": "en:calendar-5",
   "guide": "calendar",
   "lang": "en",
   "title": "Calendar sharing: share your busy times",
   "heading": "Four states",
   "text": "What you see (Settings → \"Advanced\" → \"Calendar\" → \"Mine\"):\n| State | Meaning |\n|---|---|\n| Not shared | Off; no stripes on the timeline |\n| On, waiting for the iPhone widget's first upload | On, but the widget hasn't read your calendar yet (usually because you haven't run it once by hand in Scriptable) |\n| Shared · updated N min ago | Working normally |\n| Not updated in over a day (N d ago), left out of together time for now | The widget hasn't run in a long time (phone off, widget removed) |"
  },
  {
   "id": "en:calendar-6",
   "guide": "calendar",
   "lang": "en",
   "title": "Calendar sharing: share your busy times",
   "heading": "Four states",
   "text": "What your partner sees about you: only \"Calendar connected\" or \"No calendar connected\", never how many minutes ago.\nIf someone hasn't connected a calendar, their name only says \"Awake\" or \"Sleep time\"; turning off sharing doesn't make you look \"free\"."
  },
  {
   "id": "en:calendar-7",
   "guide": "calendar",
   "lang": "en",
   "title": "Calendar sharing: share your busy times",
   "heading": "Which events count as busy",
   "text": "- Events with a start and end time whose \"Show As\" is \"Busy\", \"Tentative\", \"Out of Office\" or not set → count.\n- \"Show As\" set to \"Free\" → doesn't count. **For a private event you don't want them to see, just set it to \"Free\"** (in the iPhone Calendar app, open the event → \"Edit\" → \"Show As\"). Some iCloud and Google events don't have \"Show As\": put private events in a separate calendar and uncheck it as described above.\n- All-day events (birthdays, holidays) → don't count.\n- \"Together time · \" events added with \"Add to Calendar\" → don't count."
  },
  {
   "id": "en:calendar-8",
   "guide": "calendar",
   "lang": "en",
   "title": "Calendar sharing: share your busy times",
   "heading": "How often it updates",
   "text": "Each time the widget redraws (iOS decides when, usually every 5–30 minutes), it reads the next 36 hours of your calendar; it uploads only if something changed or it's been more than 30 minutes since the last upload.\nA meeting added at the last minute may show up on their side a little later.\n- Not updated for more than 3 hours: the stripes fade (both of you see this).\n- Not updated for more than 24 hours: it's left out of together time for now, and the state says \"Not updated in over a day\"."
  },
  {
   "id": "en:calendar-9",
   "guide": "calendar",
   "lang": "en",
   "title": "Calendar sharing: share your busy times",
   "heading": "Turning it off",
   "text": "Turn the switch off in Settings, and any busy times already uploaded are deleted right away."
  },
  {
   "id": "en:calendar-10",
   "guide": "calendar",
   "lang": "en",
   "title": "Calendar sharing: share your busy times",
   "heading": "Privacy reminder",
   "text": "Your room link is the key: anyone with it can see both of your timelines. Only send the link to your partner, and never post it anywhere public. For the full picture, see Privacy (see “Privacy”)."
  },
  {
   "id": "en:focus-1",
   "guide": "focus",
   "lang": "en",
   "title": "Focus shortcut: tell your partner \"Do Not Disturb\" automatically with iPhone Focus",
   "heading": "",
   "text": "Turn on the \"Do Not Disturb\" or \"Work\" Focus during a meeting, class or drive, and your partner's screen **instantly** shows a purple \"DND\" next to your name; turn it off and it clears by itself.\nIt's built with the iPhone's built-in \"Shortcuts\" app. Set it up once, and it's automatic from then on.\n> Why you need it: the widget only updates when iOS redraws it (a few minutes to half an hour), while the shortcut sends the change the moment you switch Focus. It's the fastest way."
  },
  {
   "id": "en:focus-2",
   "guide": "focus",
   "lang": "en",
   "title": "Focus shortcut: tell your partner \"Do Not Disturb\" automatically with iPhone Focus",
   "heading": "Get the two URLs first",
   "text": "Site → Settings → \"Advanced\" → \"Focus\" → tap \"Copy “On” URL\" and paste it in step 10 below; come back for the \"Off\" URL when you set up the second automation."
  },
  {
   "id": "en:focus-3",
   "guide": "focus",
   "lang": "en",
   "title": "Focus shortcut: tell your partner \"Do Not Disturb\" automatically with iPhone Focus",
   "heading": "Set up \"When Turning On\"",
   "text": "1. Open the \"Shortcuts\" app → \"Automation\" at the bottom.\n2. First time: tap \"New Automation\" in the middle of the screen (or \"Create Personal Automation\"); if you've made one before: tap \"+\" at the top right.\n3. Choose \"Focus\".\n4. Choose the Focus you want (e.g. \"Do Not Disturb\" or \"Work\").\n5. Check \"When Turning On\".\n6. Choose \"Run Immediately\".\n7. Turn off \"Notify When Run\" (otherwise you get a banner every time you switch) → \"Next\".\n8. Choose \"New Blank Automation\".\n9. Search for the action \"Get Contents of URL\" and tap it to add it.\n10. Replace \"URL\" with the \"On\" URL you just copied.\n11. Tap the arrow (>) on the right of the action to expand it → change \"Method\" to **POST**. Leave Headers and Request Body as they are.\n12. Tap \"Done\" at the top right."
  },
  {
   "id": "en:focus-4",
   "guide": "focus",
   "lang": "en",
   "title": "Focus shortcut: tell your partner \"Do Not Disturb\" automatically with iPhone Focus",
   "heading": "Set up \"When Turning Off\"",
   "text": "Go back to the site, tap \"Copy “Off” URL\", then repeat the steps above: in step 5 check \"When Turning Off\" instead, and in step 10 paste the \"Off\" URL."
  },
  {
   "id": "en:focus-5",
   "guide": "focus",
   "lang": "en",
   "title": "Focus shortcut: tell your partner \"Do Not Disturb\" automatically with iPhone Focus",
   "heading": "Check that it works",
   "text": "Turn on Do Not Disturb for a moment and check that the \"Status\" cell under \"Focus\" in the site's settings changes to \"DND on · just now\"; on your partner's timeline, \"DND\" appears next to your name."
  },
  {
   "id": "en:focus-6",
   "guide": "focus",
   "lang": "en",
   "title": "Focus shortcut: tell your partner \"Do Not Disturb\" automatically with iPhone Focus",
   "heading": "Notes",
   "text": "- It only sends \"on/off\", never which Focus it is or where you are.\n- Do Not Disturb counts for 12 hours at most, so it expires even if you forget to turn it off.\n- Each Focus needs its own automations (if you want \"Sleep\" to count too, set up another pair).\n- The URLs contain your room's key, so don't share them. If you change your link or phone, copy the URLs again and update the automations.\n- Nothing happens? See Troubleshooting (see “Troubleshooting”).\n> Button names may differ slightly between iOS versions (e.g. \"Run Immediately\" only exists from iOS 17; on older versions, turn off \"Ask Before Running\" instead)."
  },
  {
   "id": "en:notify-1",
   "guide": "notify",
   "lang": "en",
   "title": "Notifications: together time is coming, they sent ♥",
   "heading": "",
   "text": "You can get notifications without an app: the iPhone home screen widget (Scriptable) schedules iPhone notifications for you."
  },
  {
   "id": "en:notify-2",
   "guide": "notify",
   "lang": "en",
   "title": "Notifications: together time is coming, they sent ♥",
   "heading": "What kinds there are",
   "text": "| Notification | When it shows up | On time? |\n|---|---|---|\n| Before together time | Before your next together time starts (on time, 10 min before or 30 min before, your choice) | **On time**: scheduled in advance |\n| Partner sends ♥ (the switch shows their name, e.g. \"Mei sends ♥\") | When they tap ♥ | A bit late: waits for the widget's next update |\nHow late is \"a bit late\"? Your iPhone decides how often the widget updates, usually every 5–30 minutes. To know right away, open the site, which is always live."
  },
  {
   "id": "en:notify-3",
   "guide": "notify",
   "lang": "en",
   "title": "Notifications: together time is coming, they sent ♥",
   "heading": "How to turn them on",
   "text": "1. First set up the widget with Widget setup (see “Widget setup”).\n2. Open Scriptable and tap \"Our Time\" to run it once; when asked about notifications, choose \"Allow\".\n3. Site → gear icon at the top right, \"Settings\" → \"Advanced\" → \"Notifications\" → turn on the switches you want; for together time you can pick \"On time / 10 min before / 30 min before\".\n4. **Make sure Scriptable can send notifications**: iPhone \"Settings\" → \"Notifications\" → \"Scriptable\" → turn on \"Allow Notifications\". (If it's off, the widget still works; it just won't send notifications.)\n5. Wait for the widget's next update (or touch and hold the widget → \"Edit Widget\" → tap an empty spot next to it, which usually updates it right away), and you're all set."
  },
  {
   "id": "en:notify-4",
   "guide": "notify",
   "lang": "en",
   "title": "Notifications: together time is coming, they sent ♥",
   "heading": "Will it be noisy?",
   "text": "- You only get notified about things **your partner** does, never what you send.\n- When you first turn it on, it won't dump all the old ♥ on you at once; events older than 12 hours aren't sent either.\n- Only the \"next\" together time is scheduled at a time; if your schedules or plans change, it's rescheduled at the widget's next update, so it won't go off at the wrong time.\n- Dashed-frame times (both awake, but both have plans) don't get together time reminders.\n- Not getting notifications? See Troubleshooting (see “Troubleshooting”).\n- Tapping a notification opens the site."
  },
  {
   "id": "en:notify-5",
   "guide": "notify",
   "lang": "en",
   "title": "Notifications: together time is coming, they sent ♥",
   "heading": "Turning them off",
   "text": "Settings → Advanced → Notifications, turn the switches off; together time reminders already scheduled are canceled at the widget's next update.\n> Notifications are scheduled on **your own** iPhone, so your partner can't see which ones you turned on."
  }
 ],
 "ja": [],
 "ko": []
};
