// 自動產生（node scripts/gen-guides.mjs），不要手改：說明書 docs/*.md 切成的段落（RAG 原文）
// RAG_VERSION 變了＝說明書改過：Worker 會自己把向量重算一次再放進 Vectorize（src/rag.js ensureIndex）
export const RAG_VERSION = "10d91ed3ef7f";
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
 "ja": [
  {
   "id": "ja:about-1",
   "guide": "about",
   "lang": "ja",
   "title": "これは何？：時差のあるふたりのために",
   "heading": "",
   "text": "開くだけで、**相手のところはいま何時か、寝てるか忙しいか**、そして**次にふたりとも起きてて手があいている時間**（「いっしょの時間」）がわかります。"
  },
  {
   "id": "ja:about-2",
   "guide": "about",
   "lang": "ja",
   "title": "これは何？：時差のあるふたりのために",
   "heading": "だれ向け？",
   "text": "- **遠距離のカップル**：ひとりは日本、もうひとりは海外で留学や仕事中で、時差があるふたり。いちばん大事にしている使い方です。\n- **時差はないけど、生活リズムがずれているふたり**：シフト勤務、夜勤、昼夜逆転でも、ふたりとも起きている時間がわかります。\n- **ふたり専用**：ひとつのルームはあなたと相手だけ。家族や親友とも使えますが、ボタンや言葉づかいはカップル向けです。"
  },
  {
   "id": "ja:about-3",
   "guide": "about",
   "lang": "ja",
   "title": "これは何？：時差のあるふたりのために",
   "heading": "どんな問題を解決する？：ひとつの例",
   "text": "これがないと：電話したくなるたびに「ロサンゼルスっていま何時？寝てる？仕事中？」と暗算。まちがえると起こしてしまったり、返事をずっと待つことに。\nこれがあると：東京で夜10時に開くと、画面にこう出ます。\n- 「ミン · 朝 6:00 · たぶん寝てる」\n- 黄色い枠のカード：「次のいっしょの時間：自分 23:30–01:00｜相手 07:30–09:00」\nひと目でわかります：いまは連絡せず、23時半に連絡しよう。"
  },
  {
   "id": "ja:about-4",
   "guide": "about",
   "lang": "ja",
   "title": "これは何？：時差のあるふたりのために",
   "heading": "できること・できないこと：チャットアプリではありません",
   "text": "**できること**\n- ふたりの現地時間と状態：起きてる、仕事中、たぶん寝てる、15:00まで予定あり。\n- 次のいっしょの時間（黄色い枠）を計算。\n- ♥ で「会いたい」を送る。「連絡」で LINE を開いて相手に連絡。\n- iPhone のホーム画面ウィジェット：サイトを開かなくても見られます。\n**できないこと**\n- チャットアプリではありません：おしゃべりは LINE で。\n- あなたの居場所は知りません。メッセージも読みません：相手に見えるのは、あなたが入力した生活リズムとタイムゾーンだけ。くわしくは プライバシー（「プライバシー」を参照）。\n- 相手が寝たことを自動で知ることはできません：「たぶん寝てる」は相手が入力した寝る時間から計算しています。"
  },
  {
   "id": "ja:about-5",
   "guide": "about",
   "lang": "ja",
   "title": "これは何？：時差のあるふたりのために",
   "heading": "お金はかかる？何が必要？",
   "text": "- **無料、アカウント登録なし、アプリのダウンロードも不要**：Safari で URL を開けば使えます。\n- **相手もインストールが必要？アプリは不要ですが、ふたりとも開く必要があります**：ひとりがルームを作って招待リンクを相手に送り、相手がそれを開くと画面に現れます。くわしくは 相手を招待（「相手を招待」を参照）。\n- **iPhone**：ホーム画面にウィジェットを置くなら、無料の Scriptable を別に入れます。くわしくは ウィジェット（「ウィジェット」を参照）。Android でもサイトは開けますが非対応です。くわしくは Android（「Android」を参照）。"
  },
  {
   "id": "ja:about-6",
   "guide": "about",
   "lang": "ja",
   "title": "これは何？：時差のあるふたりのために",
   "heading": "3分ではじめる",
   "text": "1. 「ふたりのルームを作る」を押す。\n2. 名前と寝る時間を入力（いっしょの時間がその場で計算されます）。\n3. 招待リンクを相手に送る。\n次は はじめに（「はじめに」を参照） へ。わからないときは「使い方」のいちばん上の **質問する** で聞いてください。"
  },
  {
   "id": "ja:start-1",
   "guide": "start",
   "lang": "ja",
   "title": "はじめに：相手にいま連絡していいか、ひと目でわかる",
   "heading": "",
   "text": "1. **相手がいま大丈夫か見る**：ホームの上にあるふたつのタイムライン。名前の横に、相手がいま「起きてる」「仕事中」「たぶん寝てる」「15:00まで予定あり」かが出ます。\n2. **黄色い枠＝ふたりとも起きてて、手があいている**：下のカードに次のいっしょの時間が、ふたりの現地時間で出ます。\n3. **♥ で「会いたい」を送る**：タップするだけで送れて、文字を打たなくていい。\n4. **「連絡」で LINE を開いて相手に連絡**：メッセージは入力済み。相手が寝てる・忙しいときは、ボタンに先に表示されます。\n5. **ホーム画面に追加**：Safari でこの URL を開く → 共有 →「ホーム画面に追加」。次からはタップひとつで開けます。\nわからないところは、「使い方」のいちばん上の **質問する** でそのまま聞いてください。\nほかにも：連絡と会いたい（「連絡と会いたい」を参照）、相手を招待（「相手を招待」を参照）、ウィジェット（「ウィジェット」を参照）。"
  },
  {
   "id": "ja:contact-1",
   "guide": "contact",
   "lang": "ja",
   "title": "連絡と会いたい：ここから相手に直接連絡",
   "heading": "「連絡」ボタン",
   "text": "ホームのいちばん下にある大きなボタンです。はじめて押すと連絡方法を選ぶ画面が出ます。あとで変えるときは：右上の歯車「設定」→「連絡」。連絡方法は**この iPhone にだけ保存**され、アップロードされません。\n| 方法 | 押すと |\n|---|---|\n| LINE | LINE の送信先を選ぶ画面が開き、メッセージは入力済み（例：「いま大丈夫？そっちは21:24だよね」）。相手を選んで送信 |\n| LINE＋相手のリンク | 相手の LINE のプロフィールが直接開くので、「トーク」をタップ |\n| WhatsApp | この番号とのチャットが直接開く（番号は国番号つき、例：+819012345678） |\n| FaceTime | FaceTime をかける（電話番号か Apple ID のメールアドレスを入力） |\n| 電話 | そのまま発信 |\n> LINE は URL で特定の友だちのトークを直接開けないので、いちばん早いのは送信先を選ぶ画面（相手はたいてい一番上にいます）か、相手のリンクを入れておくことです。"
  },
  {
   "id": "ja:contact-2",
   "guide": "contact",
   "lang": "ja",
   "title": "連絡と会いたい：ここから相手に直接連絡",
   "heading": "相手の LINE のリンク（入れなくてもOK）",
   "text": "相手に LINE で「友だち追加 → QRコード → マイQRコード」を開いて「リンクをコピー」し、あなたに送ってもらいます。それを 設定 →「連絡」→「相手の LINE のリンク」に貼り付けます。リンクは `https://line.me/ti/p/…` のような形です。LINE のバージョンによってボタンの場所が少し違うことがあります。"
  },
  {
   "id": "ja:contact-3",
   "guide": "contact",
   "lang": "ja",
   "title": "連絡と会いたい：ここから相手に直接連絡",
   "heading": "相手の都合が悪いとき",
   "text": "相手が寝てる、おやすみモード中、カレンダーに予定がある、仕事中のときは、ボタンに小さな一言が出ます。例：「メイ 12:00まで予定あり」。そのまま押せば開きます。先に知らせるだけです。"
  },
  {
   "id": "ja:contact-4",
   "guide": "contact",
   "lang": "ja",
   "title": "連絡と会いたい：ここから相手に直接連絡",
   "heading": "相手を起こしちゃわない？",
   "text": "- 「連絡」は LINE などのアプリを開くだけ。メッセージで通知音が鳴るかどうかは、**相手の iPhone の通知設定**しだいです。相手がおやすみモードや睡眠モードにしていれば鳴りません。\n- 相手が寝てる・おやすみモード中・忙しいときは、ボタンに先に出ます（例：「メイのところは03:12、たぶん寝てる」）。いま送るかどうかはあなたが決められます。\n- ♥ で相手の iPhone が鳴ることはありません：相手がサイトを開いているときにハートが見え、ウィジェットは次の更新で表示します。相手が自分で 通知（「通知」を参照） をオンにしているときだけ通知が届きます。"
  },
  {
   "id": "ja:contact-5",
   "guide": "contact",
   "lang": "ja",
   "title": "連絡と会いたい：ここから相手に直接連絡",
   "heading": "♥（会いたい）",
   "text": "タップするだけで送れて、文字を打たなくていい。\n- あなたの現地時間でひと言が自動でつきます：夜9時〜朝5時は「♥ おやすみ」、朝5時〜11時は「♥ おはよう」、それ以外は「♥」だけ。\n- 相手がサイトを開いていれば、ハートがふわっと飛び出します。相手のウィジェットの下には「メイ：♥ おやすみ」と出ます（30分間）。\n- ホームの真ん中に「メイから ♥ おはよう · 3分前」のような一行が出ます。\n- 相手が参加するまでは ♥ は押せません（送っても届かないため）。「連絡」はいつもどおり使えます。"
  },
  {
   "id": "ja:invite-1",
   "guide": "invite",
   "lang": "ja",
   "title": "相手を招待：ふたりとも参加すると、おたがいの時間が見える",
   "heading": "ルームを作る（どちらかひとりでOK）",
   "text": "1. Safari でサイトを開いて、「ふたりのルームを作る」を押す。\n2. はじめてガイドの4ステップに沿って進む：名前、生活リズム（ふたりのいっしょの時間がその場で計算されます）、連絡方法、相手を招待。"
  },
  {
   "id": "ja:invite-2",
   "guide": "invite",
   "lang": "ja",
   "title": "相手を招待：ふたりとも参加すると、おたがいの時間が見える",
   "heading": "相手を招待する",
   "text": "1. はじめてガイドの最後のステップか、ホームの「これからのいっしょの時間」カードで「招待リンクを共有」を押す。\n2. LINE や iMessage で相手に送る。\n3. 相手が開くと、同じようにはじめてガイドが始まります。終わればふたりともおたがいの時間が見えます。相手が参加するまでは、相手のタイムラインは中が空で、「メイの参加待ち」と出ます。\n> 招待リンクは相手ひとりにだけ送ってください。リンクを持っている人は、ふたりのデータを見ることも変えることもできます。\n> ふたりとも自分のリンクをメモに保存しておきましょう：機種変更・リンク紛失（「機種変更・リンク紛失」を参照） のときに使います。"
  },
  {
   "id": "ja:invite-3",
   "guide": "invite",
   "lang": "ja",
   "title": "相手を招待：ふたりとも参加すると、おたがいの時間が見える",
   "heading": "LINE の中で開いた場合",
   "text": "LINE の中で開いたページは「ホーム画面に追加」ができません。右下の「⋯」→「Safariで開く」（または「デフォルトのブラウザで開く」）を押して、Safari の「共有 → ホーム画面に追加」から追加します。ページのいちばん上にもお知らせが出ます。"
  },
  {
   "id": "ja:home-1",
   "guide": "home",
   "lang": "ja",
   "title": "ホーム画面に追加：サイトを iPhone のアイコンにする",
   "heading": "",
   "text": "「ホーム画面に置く」には2種類あって、よくまちがえられます：\n| | アイコン（ホーム画面に追加） | ウィジェット |\n|---|---|---|\n| 見た目 | アプリと同じアイコン。タップでサイトが開く | カード。タップしなくても相手の時間が見える |\n| 必要なもの | なし。Safari だけでできる | 無料アプリ「Scriptable」が必要 |\n| かかる時間 | 10秒 | 5分 |\n| 説明 | このページ | ウィジェット（「ウィジェット」を参照） |"
  },
  {
   "id": "ja:home-2",
   "guide": "home",
   "lang": "ja",
   "title": "ホーム画面に追加：サイトを iPhone のアイコンにする",
   "heading": "ホーム画面に追加する（iPhone）",
   "text": "（アニメーションあり）\n1. 必ず **Safari** でこの URL を開く（LINE の中や Chrome ではなく）。\n2. 下のまん中にある共有ボタン（四角に上向きの矢印）を押す。\n3. 下にスクロールして「ホーム画面に追加」をタップ。\n4. 右上の「追加」を押す。ホーム画面に「わたしたちの時間」のアイコンが増えるので、次からはここから開きます。"
  },
  {
   "id": "ja:home-3",
   "guide": "home",
   "lang": "ja",
   "title": "ホーム画面に追加：サイトを iPhone のアイコンにする",
   "heading": "「ホーム画面に追加」が見つからない",
   "text": "- **LINE の中で開いた**：LINE の中のページにはこの項目がありません。右下の「⋯」→「Safariで開く」を押して、手順2からやり直します。\n（アニメーションあり）\n- **共有メニューにない**：いちばん下までスクロールして「アクションを編集…」をタップし、「ホーム画面に追加」を追加します。\n- **Chrome で開いた**：iPhone の Chrome でもできます（共有 →「ホーム画面に追加」）が、Safari がおすすめです。\n- **Android**：いまは iPhone のみ対応です。くわしくは Android（「Android」を参照）。"
  },
  {
   "id": "ja:home-4",
   "guide": "home",
   "lang": "ja",
   "title": "ホーム画面に追加：サイトを iPhone のアイコンにする",
   "heading": "まちがえた・やり直したい",
   "text": "ホーム画面のアイコンを長押し →「Appを削除」→「ホーム画面から取り除く」。そのあと上の手順でもう一度追加します。アイコンにはあなたのリンクが入っているので、**自分のリンク**で開いてから追加してください（くわしくは 機種変更・リンク紛失（「機種変更・リンク紛失」を参照））。"
  },
  {
   "id": "ja:widget-1",
   "guide": "widget",
   "lang": "ja",
   "title": "ウィジェット：ホーム画面ウィジェットの入れ方",
   "heading": "",
   "text": "ウィジェットがあれば、サイトを開かなくてもホーム画面を見るだけで、相手がいま何時か、たぶん寝てるか起きてるか、カレンダーに予定があるか、いっしょの時間まであとどれくらいかがわかります。\n> ウィジェットを入れなくても大丈夫：サイトだけでも使えますし、先にサイトを「ホーム画面に追加」しておくこともできます（下の最初の段落）。「予定ありの時間を共有」と「通知」は、先にウィジェットを入れる必要があります。\n>\n> 手順が多いと感じたら、相手にあなたの iPhone で入れてもらうのもアリ。5分で終わります。"
  },
  {
   "id": "ja:widget-2",
   "guide": "widget",
   "lang": "ja",
   "title": "ウィジェット：ホーム画面ウィジェットの入れ方",
   "heading": "まずサイトをホーム画面に追加（おすすめ）",
   "text": "LINE、Messenger、Instagram から開いたリンクは、そのアプリの中で開いているので**ホーム画面に追加できません**。先に Safari に切り替えます：\n1. 右上（LINE は右下）の「⋯」→「Safariで開く」（または「デフォルトのブラウザで開く」）。サイトの上に青いお知らせ「Safari で開くとホーム画面に追加できます」が出ていたら、まだ切り替わっていません。\n2. Safari で、下のまん中にある共有ボタン（四角に上向きの矢印）を押す。\n3. 下にスクロールして「ホーム画面に追加」→ 右上の「追加」。\n4. 次からはホーム画面の「わたしたちの時間」アイコンから開けば、全画面で、リンクを探す必要もありません。\nURL もメモに保存しておきましょう：機種変更のときに使います。ただし自分用にだけ、人には送らないでください。アニメーションは ホーム画面に追加（「ホーム画面に追加」を参照） で見られます。"
  },
  {
   "id": "ja:widget-3",
   "guide": "widget",
   "lang": "ja",
   "title": "ウィジェット：ホーム画面ウィジェットの入れ方",
   "heading": "用意するもの",
   "text": "- iPhone（iOS 17 以降）。Android は非対応です。くわしくは Android（「Android」を参照）。\n- 無料アプリ「Scriptable」（App Store で Scriptable を検索）"
  },
  {
   "id": "ja:widget-4",
   "guide": "widget",
   "lang": "ja",
   "title": "ウィジェット：ホーム画面ウィジェットの入れ方",
   "heading": "手順",
   "text": "1. サイトを開く → 右上の歯車「設定」。\n2. 「その他」→「ホーム画面ウィジェット」→「自分のウィジェット用スクリプトをコピー」を押す。\n3. Scriptable を開いて、右上の「＋」を押す。\n4. 何もないところを長押し →「Paste」（貼り付け）。**全部**貼り付けて、自分で文字を変えないでください。まちがえたときは トラブル対処（「トラブル対処」を参照） の「設定のコピーをまちがえた」へ。\n（アニメーションあり）\n5. いちばん上の「Untitled Script」をタップして、名前を「わたしたちの時間」に変える。\n6. 左上の「Done」を押す。\n7. **「わたしたちの時間」を1回タップして実行します。** プレビューが出ます。\n8. 「カレンダーへのアクセス」や「通知」の確認が出たら →「フルアクセスを許可」／「許可」を選ぶ。\n9. ホーム画面に戻って、アイコンが揺れ始めるまで何もないところを長押し。\n10. iOS 17：左上の「＋」を押す。iOS 18：左上の「編集」→「ウィジェットを追加」。\n11. 「Scriptable」を検索 → 左右にスワイプして中サイズ（横長のもの）にする →「ウィジェットを追加」。\n12. 追加したウィジェットを長押し →「ウィジェットを編集」→ Script で「わたしたちの時間」を選ぶ。\n13. まわりの何もないところをタップして完了。"
  },
  {
   "id": "ja:widget-5",
   "guide": "widget",
   "lang": "ja",
   "title": "ウィジェット：ホーム画面ウィジェットの入れ方",
   "heading": "小・中・大とロック画面",
   "text": "- **中サイズ**：タイムラインを全部表示（おすすめ）。\n- **大サイズ**：中サイズと同じタイムラインを大きく表示。\n- **小サイズ**：大きなカウントダウン＋相手の時間と状態（起きてる、仕事中、集中モード…）。\n- **ロック画面**（長方形／1行テキスト）：カウントダウン＋相手の時間と状態。追加のしかた：ロック画面を長押し →「カスタマイズ」→ 時刻の下の列をタップ → Scriptable を探す。\n- 表示（1日ぜんぶ／いまを中心に／大きな数字）やテーマを変えたいとき：サイトの 設定 →「詳細設定」→「見た目」。ウィジェットも合わせて変わります。"
  },
  {
   "id": "ja:widget-6",
   "guide": "widget",
   "lang": "ja",
   "title": "ウィジェット：ホーム画面ウィジェットの入れ方",
   "heading": "画面の見かた",
   "text": "| 見えるもの | 意味 |\n|---|---|\n| 黄色い枠（設定 → 詳細設定 →「色」→「いっしょの時間」で色を変えられます） | いっしょの時間：ふたりとも起きてて、カレンダーにも予定がない |\n| 点線の枠 | ふたりとも起きてるけど、どちらも予定あり |\n| バーの上の斜線 | カレンダーに予定がある、または勤務時間 |\n| オレンジの「仕事中」 | 設定した勤務時間によると、いま仕事中 |\n| 名前の横のグレーの「起きてる」 | 生活リズムでは起きている時間で、カレンダーに予定もない（すぐ返事できるとは限りません） |\n| グレーの「たぶん寝てる」 | 設定した生活リズムでは、この時間はたいてい寝ている（本当に寝ているのを検知したわけではありません） |\n| オレンジの「16:00まで予定あり」 | カレンダーで何時まで予定があるか（その人の現地時間） |\n| 青紫の「集中モード」 | 相手がおやすみモードなどの集中モード中 |\n| 丸の中の太陽／月 | その人のところがいま昼か夜か |\n| 緑の「いま話せる · 残り 1:54:09」 | いまいっしょの時間の中にいて、あとどれくらい続くか |\nサイトでタイムラインのカードを1回タップすると、これらの記号の凡例も開きます。"
  },
  {
   "id": "ja:widget-7",
   "guide": "widget",
   "lang": "ja",
   "title": "ウィジェット：ホーム画面ウィジェットの入れ方",
   "heading": "よくある質問",
   "text": "- **時間がずれない？** ふたりの時計とカウントダウンは iOS の標準のタイマー表示なので、毎秒動いて iPhone の時計と一致します。タイムラインの「いま」の線、メッセージ、状態、予定ありの時間は、iOS が描き直すまで更新されません（ふつう5〜30分）。\n- **最新の内容をすぐ見たい**：ウィジェットをタップするとサイトが開きます。サイトはリアルタイムです。\n- **スクリプトを貼り直す必要は？** ありません。画面はサイトの更新に合わせて変わります。ウィジェットのスクリプト自体も1日1回新しい版がないか確認して、あれば自動で入れ替わります。\n- **ネットにつながらないとき**：最後のデータが表示され、右下に「オフライン · 最終更新 HH:MM」と出ます。ログインが必要な Wi-Fi（ホテル、カフェ）につないだときも同じで、ウィジェットが壊れることはありません。\n- **通知もほしい？** ウィジェットは、いっしょの時間が始まる前や、相手が ♥ を押したときに通知することもできます。くわしくは 通知（「通知」を参照）。\n- **右下に「タイムゾーンが違う？サイトで更新」と出る**：iPhone のいまのタイムゾーンが設定と違います（出張、旅行）。サイトを開いて、タイトルの下の「タイムゾーンを更新」を押せばOK。ウィジェットは自分では変えません。くわしくは 出張とタイムゾーン（「出張とタイムゾーン」を参照）。\n- **ウィジェットの調子が悪い**：トラブル対処（「トラブル対処」を参照） を見てください。\n- **カウントダウンのうしろの時刻**：例「後に開始 · 19:30」。iOS がしばらく描き直さないと、カウントダウンが0を過ぎて数え上がることがあります。うしろの時刻（あなたの現地時間）を見れば誤解しません。"
  },
  {
   "id": "ja:schedule-1",
   "guide": "schedule",
   "lang": "ja",
   "title": "生活リズムと勤務時間：週末・今夜だけ・仕事",
   "heading": "",
   "text": "「いっしょの時間」は、ふたりの生活リズムから計算しています。生活リズムが実際に近いほど、「いま連絡していいか」が正確になります。\nこのページでは3つの設定を説明します：週末の生活リズム、今夜だけ、勤務時間。"
  },
  {
   "id": "ja:schedule-2",
   "guide": "schedule",
   "lang": "ja",
   "title": "生活リズムと勤務時間：週末・今夜だけ・仕事",
   "heading": "平日の生活リズム",
   "text": "サイト → 右上の歯車「設定」→「自分」の下の自分の名前の行 →「生活リズム」の「寝る時間」「起きる時間」（時と分のふたつの欄から選びます。24時間表示）。\n- 寝る時間と起きる時間を同じにはできません。\n- 時間は分単位：起きる時間を 07:07 にすれば、いっしょの時間も 07:07 から始まります。\n- サマータイムが切り替わる日も現地時間で計算します（例：ニューヨークで3月のその日に 08:00 起きなら、現地の 08:00）。"
  },
  {
   "id": "ja:schedule-3",
   "guide": "schedule",
   "lang": "ja",
   "title": "生活リズムと勤務時間：週末・今夜だけ・仕事",
   "heading": "週末の生活リズム",
   "text": "設定 →「自分」の行 →「生活リズム」→「週末は生活リズムが違う」をオン →「金・土の夜に寝る時間」「週末に起きる時間」を選ぶ。\n**「週末」の決め方：** 金曜の夜と土曜の夜のふたつの睡眠に使います。どの夜の睡眠かは「その日の夜」で決まります：\n- 寝る時間が正午より後（例：23:30）：その日の夜に寝る。\n- 寝る時間が正午より前（例：01:30）：前の日の夜の睡眠で、夜中の0時を過ぎてから寝るだけ、と考えます。\nなので金曜の夜は何時に寝ても（23:30 でも翌日の深夜 01:30 でも）週末の生活リズム。日曜の夜の睡眠は平日に戻ります（翌日は仕事なので）。\n| 例（週末は 01:30 に寝て 10:00 に起きる） | 使うのは |\n|---|---|\n| 金曜の夜 → 土曜の朝 | 週末 |\n| 土曜の夜 → 日曜の朝 | 週末 |\n| 日曜の夜 → 月曜の朝 | 平日 |"
  },
  {
   "id": "ja:schedule-4",
   "guide": "schedule",
   "lang": "ja",
   "title": "生活リズムと勤務時間：週末・今夜だけ・仕事",
   "heading": "今夜だけ（今夜は夜ふかし）",
   "text": "今日はいつもより遅く寝る、明日は早起き、など今回だけ変えたいとき：\n1. 右上の歯車「設定」→「自分」の行 → 生活リズムの下の「今夜は夜ふかし…」。\n2. 「今夜寝る時間」「明日起きる時間」を選ぶ →「今夜だけ変更」を押す。\n3. 相手のタイムラインといっしょの時間もすぐ変わります。「これからのいっしょの時間」カードの下に一行出ます：自分には「自分は今夜だけ 01:30 に寝て 09:00 に起きる（ふだんは 00:30–08:00）」、相手には「Eason は今夜だけ…」と見えます。\n- 明日には自動でふだんの生活リズムに戻るので、戻し忘れの心配はありません。早めに取り消したいとき：同じ場所で「ふだんの生活リズムに戻す」。\n- 「今夜」の意味：朝5時より前に押すと、いま過ごしているこの夜（例：夜中の1時に「今夜は夜ふかし」）。5時以降に押すと、今日の夜。\n- 優先順位：今夜だけの設定 ＞ 週末の生活リズム ＞ 平日の生活リズム。"
  },
  {
   "id": "ja:schedule-5",
   "guide": "schedule",
   "lang": "ja",
   "title": "生活リズムと勤務時間：週末・今夜だけ・仕事",
   "heading": "勤務時間",
   "text": "設定 →「自分」の行 →「勤務時間」→「決まった勤務時間がある」をオン →「始業」「終業」の時間を選び、「曜日」を選ぶ（はじめは月〜金）。\n- 勤務時間は「予定あり」扱い：タイムラインに斜線が入り、いっしょの時間から除かれ、相手にはあなたの名前の横に「仕事中」と見えます。\n- 「カレンダー共有」をオンにしなくても使えます。両方オンなら、カレンダーの会議は「15:00まで予定あり」、それ以外の勤務時間は「仕事中」と出ます。\n- 夜勤：終業が始業より早ければ（例：22:00 始業、06:00 終業）、翌朝に終わる扱いです。「曜日」は出勤する日（夜に入る日）を選びます。\n- 名前の横の状態の優先順位：集中モード ＞ 何時まで予定あり（カレンダー）＞ 仕事中 ＞ たぶん寝てる ＞ 起きてる。"
  },
  {
   "id": "ja:schedule-6",
   "guide": "schedule",
   "lang": "ja",
   "title": "生活リズムと勤務時間：週末・今夜だけ・仕事",
   "heading": "相手に見えるもの",
   "text": "- 見える：寝る時間／起きる時間（タイムラインの睡眠の部分）、勤務時間、今夜だけの変更。\n- 送られない：あなたの居場所、何をしているか。勤務時間はあなたが入力した時間帯だけで、会社や場所とは関係ありません。\n> ホーム画面のウィジェットもこれらの設定で描かれますが、iOS が次に描き直すまで待つ必要があります（ふつう数分〜30分）。"
  },
  {
   "id": "ja:travel-1",
   "guide": "travel",
   "lang": "ja",
   "title": "出張とタイムゾーン：出張・旅行・引っ越し",
   "heading": "",
   "text": "タイムラインといっしょの時間は、ふたりの「いまいる場所のタイムゾーン」で計算しています。場所が変わったら、タイムゾーンも変えましょう。"
  },
  {
   "id": "ja:travel-2",
   "guide": "travel",
   "lang": "ja",
   "title": "出張とタイムゾーン：出張・旅行・引っ越し",
   "heading": "サイトがお知らせします",
   "text": "iPhone のタイムゾーンが設定と違うとき（例：シンガポールへ飛んだ）、ホームのタイトルの下にこう出ます：\n「いま 🇸🇬 シンガポール（UTC+8）にいますか？　タイムゾーンを更新　いいえ」\n- **タイムゾーンを更新**：ワンタップで変更。これは「出張」扱いです：相手にはあなたの名前のうしろに「· シンガポール」と見え、ホームの真ん中に「Eason はシンガポール時間に切り替えました」と一行出ます。帰ってきたらもう一度「タイムゾーンを更新」を押せば戻ります。\n- **いいえ**：このお知らせは7日間出なくなります（乗り継ぎだけのときなど）。\n都市が違っても時差が同じなら（例：東京とソウル）、お知らせは出ません。"
  },
  {
   "id": "ja:travel-3",
   "guide": "travel",
   "lang": "ja",
   "title": "出張とタイムゾーン：出張・旅行・引っ越し",
   "heading": "引っ越し（出張ではない）",
   "text": "設定 →「自分」の行 →「タイムゾーン」で新しい都市を選びます。これは「ふだん住んでいる場所」が変わった扱いなので、名前のうしろに都市名は出ません。"
  },
  {
   "id": "ja:travel-4",
   "guide": "travel",
   "lang": "ja",
   "title": "出張とタイムゾーン：出張・旅行・引っ越し",
   "heading": "ホーム画面ウィジェット",
   "text": "- ウィジェットは**自分ではタイムゾーンを変えません**。タイムゾーンが違うと、右下に「タイムゾーンが違う？サイトで更新」と出る → サイトを開いて「タイムゾーンを更新」を押します。\n- 変えたあとは、ウィジェットの次の更新を待ちます（ふつう数分〜30分）。"
  },
  {
   "id": "ja:travel-5",
   "guide": "travel",
   "lang": "ja",
   "title": "出張とタイムゾーン：出張・旅行・引っ越し",
   "heading": "サマータイム",
   "text": "ニューヨークやロンドンなどは毎年2回時間が切り替わりますが、サイトが自動で現地時間に合わせて計算するので、設定を変える必要はありません。"
  },
  {
   "id": "ja:lost-1",
   "guide": "lost",
   "lang": "ja",
   "title": "機種変更・リンク紛失：機種変更やリンクをなくしたとき",
   "heading": "",
   "text": "このサイトにはアカウントもパスワードもありません：**あなたのリンクが鍵です**。だからリンクは必ず控えておきましょう。"
  },
  {
   "id": "ja:lost-2",
   "guide": "lost",
   "lang": "ja",
   "title": "機種変更・リンク紛失：機種変更やリンクをなくしたとき",
   "heading": "まずバックアップ（いますぐ）",
   "text": "1. 設定 →「その他」→「自分のリンク」。\n2. 「自分のリンクをコピー」を押す。\n3. メモに貼り付ける（または自分宛てに送る）。"
  },
  {
   "id": "ja:lost-3",
   "guide": "lost",
   "lang": "ja",
   "title": "機種変更・リンク紛失：機種変更やリンクをなくしたとき",
   "heading": "新しい iPhone に機種変更",
   "text": "1. 新しい iPhone の Safari で、バックアップしたリンクを開く。\n2. ウィジェット（「ウィジェット」を参照） の「まずサイトをホーム画面に追加」の手順で、もう一度追加する。\n3. ホーム画面ウィジェット：新しい iPhone に Scriptable を入れ直し、サイトの「ホーム画面ウィジェット」でスクリプトをもう一度コピーして貼り付ける。\n4. 集中モード（「集中モード」を参照） のショートカットを使っていたら、新しい iPhone でオートメーションを設定し直す（URL は同じく設定からコピーできます）。"
  },
  {
   "id": "ja:lost-4",
   "guide": "lost",
   "lang": "ja",
   "title": "機種変更・リンク紛失：機種変更やリンクをなくしたとき",
   "heading": "リンクをなくした",
   "text": "- 相手に頼む：相手の 設定 →「相手」→「招待リンクをもう一度共有」。それがあなたのリンクです。\n- ふたりともリンクをなくしてしまったら、新しいルームを作り直すしかありません。\n> リンクを公開の場所に貼らないでください。リンクを持っている人は、ふたりのデータを見ることも変えることもできます。"
  },
  {
   "id": "ja:privacy-1",
   "guide": "privacy",
   "lang": "ja",
   "title": "プライバシー：相手に見えるもの",
   "heading": "相手に見えるもの",
   "text": "| 項目 | 相手にはこう見える |\n|---|---|\n| 名前、タイムゾーン | 名前、いま何時か。出張中は名前のうしろに「· シンガポール」 |\n| 生活リズム、勤務時間 | タイムラインの睡眠の部分、勤務時間の斜線。「たぶん寝てる」「仕事中」 |\n| カレンダー（オンにしたときだけ） | 何時から何時まで予定があるか（15分単位に丸め）、「16:00まで予定あり」、「カレンダー連携中」 |\n| おやすみモード（ショートカットを設定したときだけ） | 名前の横の「集中モード」。オフにすると消える |\n| ♥ | 最後に ♥ を送った時刻、今日何回目か |"
  },
  {
   "id": "ja:privacy-2",
   "guide": "privacy",
   "lang": "ja",
   "title": "プライバシー：相手に見えるもの",
   "heading": "相手に見えないもの",
   "text": "- カレンダーの予定のタイトル、場所、メモ、参加者、どのカレンダーか。これらは**あなたの iPhone から出ません**。\n- あなたのカレンダーがいつ更新されたか（自分にだけ見えます。「iPhone をどれくらい触っていないか」と読まれないように）。\n- あなたの居場所（わかるのはタイムゾーンだけ）、オンライン時間、開いた回数。\n- あなたが設定した「連絡」の方法や番号：**あなたの iPhone にだけ保存**され、アップロードされません。\n- あなたがどの通知をオンにしているか。"
  },
  {
   "id": "ja:privacy-3",
   "guide": "privacy",
   "lang": "ja",
   "title": "プライバシー：相手に見えるもの",
   "heading": "サーバーに保存されるもの",
   "text": "- 画面に必要なものだけ：上の表の内容と、あなたのテーマと色の設定。\n- カレンダーは「開始と終了の時刻」のふたつの数字だけ。共有をオフにするとすぐ消えます。\n- アカウントなし、メールアドレスなし、電話番号なし。"
  },
  {
   "id": "ja:privacy-4",
   "guide": "privacy",
   "lang": "ja",
   "title": "プライバシー：相手に見えるもの",
   "heading": "質問する（ガイドアシスタント）",
   "text": "- 入力した質問は、関係する使い方の数か所といっしょに Anthropic の Claude に送られ、回答が作られます。ほかに送るのはふたつの状態だけ：相手が参加済みかどうか、「連絡」でどの方法を選んだか（番号やリンクは含みません）。\n- ふたりの名前、時間、予定、リンクは送りません。サーバーは質問も回答も保存しません。会話はこのページにだけ残り、閉じると消えます。\n- 1つのネットワークから1時間に最大30問まで。"
  },
  {
   "id": "ja:privacy-5",
   "guide": "privacy",
   "lang": "ja",
   "title": "プライバシー：相手に見えるもの",
   "heading": "リンクが鍵",
   "text": "ふたりのリンクを持っている人は、データを見ることも変えることもできます。相手にだけ送ってください。なくしたり、うっかり漏れたりしたときは 機種変更・リンク紛失（「機種変更・リンク紛失」を参照） へ。"
  },
  {
   "id": "ja:android-1",
   "guide": "android",
   "lang": "ja",
   "title": "Android：いまは iPhone のみ対応",
   "heading": "",
   "text": "「わたしたちの時間」は**いまは iPhone のみ対応**です。Android スマホでもサイトは開けますが、動作確認はしていないので、おかしなところがあるかもしれません。次の機能は Android では**まったく使えません**：\n| 機能 | 使えない理由 |\n|---|---|\n| ホーム画面ウィジェット | iPhone のアプリ「Scriptable」が必要 |\n| 予定ありの時間を共有（カレンダー） | iPhone のウィジェットがカレンダーを読んでいる |\n| 通知 | iPhone のウィジェットから届く |\n| 集中モード（おやすみモード）のショートカット | iPhone の「ショートカット」アプリが必要 |"
  },
  {
   "id": "ja:android-2",
   "guide": "android",
   "lang": "ja",
   "title": "Android：いまは iPhone のみ対応",
   "heading": "Android でもできること",
   "text": "- Chrome で URL を開く：相手がいま何時か、連絡していいか、次のいっしょの時間を見て、♥ や「連絡」を押す。だいたい使えますが、保証はできません。\n- ホーム画面に置きたいとき：Chrome の右上「⋮」→「ホーム画面に追加」。機種によってメニューが違うので、見つからなければブックマークに保存するだけでもOK。\n- 相手が iPhone なら、相手側の機能はいつもどおり使えます。ただ、あなたの側にはウィジェットがなく、相手にもあなたのカレンダーの予定ありの時間は見えません。"
  },
  {
   "id": "ja:android-3",
   "guide": "android",
   "lang": "ja",
   "title": "Android：いまは iPhone のみ対応",
   "heading": "Android で表示がおかしい",
   "text": "文字が重なる、ボタンが押せない、など：まず Chrome を最新版にしてみてください。それでもだめなら、ひとまず iPhone を使ってください（または相手の iPhone で見てもらう）。"
  },
  {
   "id": "ja:trouble-1",
   "guide": "trouble",
   "lang": "ja",
   "title": "トラブル対処：うまくいかないとき",
   "heading": "ウィジェットが空白、または「接続できません」と出る",
   "text": "- **「接続できません：HTTP 404（このルームが見つかりません…）」**：ウィジェットに入っているリンクがまちがっているか、古いものです。サイトの 設定 →「ホーム画面ウィジェット」→「自分のウィジェット用スクリプトをコピー」を押し、Scriptable で全部入れ替えます。\n- **「オフライン · 最終更新 HH:MM」**：iPhone がネットにつながっていないか、ログインが必要な Wi-Fi につないでいます。ネットにつながったら、次の更新を待てばOK。\n- **すぐ更新したい**：ウィジェットを長押し →「ウィジェットを編集」→ まわりの何もないところをタップ。"
  },
  {
   "id": "ja:trouble-2",
   "guide": "trouble",
   "lang": "ja",
   "title": "トラブル対処：うまくいかないとき",
   "heading": "設定のコピーをまちがえた › 相手が開いたら、画面に自分の名前が出る",
   "text": "「自分のリンク」を送ってしまっています（それはあなた自身の鍵です）。送るのは**招待リンク**：設定 →「相手」→「招待リンクを共有」。ふたつのリンクの違いは最後の `me=0` と `me=1` だけです。"
  },
  {
   "id": "ja:trouble-3",
   "guide": "trouble",
   "lang": "ja",
   "title": "トラブル対処：うまくいかないとき",
   "heading": "設定のコピーをまちがえた › Scriptable に赤い文字が出る（SyntaxError、Unexpected…）",
   "text": "スクリプトが全部貼り付けられていないか、貼るときに別の文字が入っています。Scriptable の「わたしたちの時間」を開く → 全選択して削除 → サイトでもう一度「自分のウィジェット用スクリプトをコピー」→ 全部貼り付け。"
  },
  {
   "id": "ja:trouble-4",
   "guide": "trouble",
   "lang": "ja",
   "title": "トラブル対処：うまくいかないとき",
   "heading": "設定のコピーをまちがえた › ウィジェットに「Select script in widget configurator」と出る",
   "text": "ウィジェットでスクリプトがまだ選ばれていません：ウィジェットを長押し →「ウィジェットを編集」→ Script で「わたしたちの時間」を選ぶ。"
  },
  {
   "id": "ja:trouble-5",
   "guide": "trouble",
   "lang": "ja",
   "title": "トラブル対処：うまくいかないとき",
   "heading": "設定のコピーをまちがえた › おやすみモードをオンにしたのに相手に出ない（またはオフにしても出たまま）",
   "text": "「オンにしたとき」と「オフにしたとき」の URL が逆になっています：オンには最後が `/focus/on` のもの、オフには `/focus/off` のものを貼ります。くわしくは 集中モード（「集中モード」を参照）。"
  },
  {
   "id": "ja:trouble-6",
   "guide": "trouble",
   "lang": "ja",
   "title": "トラブル対処：うまくいかないとき",
   "heading": "設定のコピーをまちがえた › 「連絡」を押すと自分の LINE のプロフィールが開く",
   "text": "「相手の LINE のリンク」に自分のリンクを貼ってしまっています。設定 →「連絡」で消すか、相手から送ってもらったリンクに替えてください。"
  },
  {
   "id": "ja:trouble-7",
   "guide": "trouble",
   "lang": "ja",
   "title": "トラブル対処：うまくいかないとき",
   "heading": "カレンダーが共有されない",
   "text": "設定 →「詳細設定」→「カレンダー」→「自分」がずっと「オン：iPhoneのウィジェットからの最初のアップロード待ち」のまま：\n1. Scriptable を開いて「わたしたちの時間」をタップして1回実行する。\n2. 確認が出たら「フルアクセスを許可」を選ぶ。\n3. 前に「許可しない」を押してしまった：iPhone の「設定」→（iOS 18：「アプリ」→）「Scriptable」→「カレンダー」→「フルアクセス」に変える。"
  },
  {
   "id": "ja:trouble-8",
   "guide": "trouble",
   "lang": "ja",
   "title": "トラブル対処：うまくいかないとき",
   "heading": "通知が来ない",
   "text": "1. iPhone の「設定」→「通知」→「Scriptable」→「通知を許可」をオン。リストに Scriptable がなければ、先に Scriptable で「わたしたちの時間」をタップして1回実行します。\n2. サイトの 設定 →「詳細設定」→「通知」のスイッチをオンにする。\n3. ♥ の通知はウィジェットの更新待ちなので、数分〜30分遅れるのはふつうです。くわしくは 通知（「通知」を参照）。"
  },
  {
   "id": "ja:trouble-9",
   "guide": "trouble",
   "lang": "ja",
   "title": "トラブル対処：うまくいかないとき",
   "heading": "集中モード（おやすみモード）が反応しない",
   "text": "- URL が古い（リンクや iPhone を変えた）：設定 →「詳細設定」→「集中モード」でもう一度コピーして、ショートカットのオートメーションに貼り直す。\n- オートメーションの「URLの内容を取得」の「方法」は **POST** にする。\n- くわしくは 集中モード（「集中モード」を参照）。"
  },
  {
   "id": "ja:trouble-10",
   "guide": "trouble",
   "lang": "ja",
   "title": "トラブル対処：うまくいかないとき",
   "heading": "♥ が押せない",
   "text": "相手がまだ招待リンクで参加していません。相手が参加すると押せるようになります。くわしくは 相手を招待（「相手を招待」を参照）。"
  },
  {
   "id": "ja:trouble-11",
   "guide": "trouble",
   "lang": "ja",
   "title": "トラブル対処：うまくいかないとき",
   "heading": "時間がずれている",
   "text": "- まず 設定 →「自分」のタイムゾーンが正しいか確認。出張中なら 出張とタイムゾーン（「出張とタイムゾーン」を参照） へ。\n- ウィジェットの「いま」の線、♥、状態は iOS が描き直すまで更新されません。ふたりの時計とカウントダウンは毎秒動いて、iPhone の時計と一致します。"
  },
  {
   "id": "ja:calendar-1",
   "guide": "calendar",
   "lang": "ja",
   "title": "カレンダー共有：予定ありの時間を共有する",
   "heading": "",
   "text": "起きているからといって、手があいているとは限りません。この機能をオンにすると、カレンダーの「何時から何時まで予定があるか」が相手のタイムラインに**斜線**で表示され、\n「いっしょの時間」も**ふたりとも起きてて、どちらも予定がない**時間に変わります。"
  },
  {
   "id": "ja:calendar-2",
   "guide": "calendar",
   "lang": "ja",
   "title": "カレンダー共有：予定ありの時間を共有する",
   "heading": "相手に見えるもの・見えないもの",
   "text": "| 見える | 見えない |\n|---|---|\n| 何時から何時まで予定があるか（前後を15分単位に丸めます。例：10:07–10:52 は 10:00–11:00 に） | 予定のタイトル、場所、メモ、参加者 |\n| 名前の横の「16:00まで予定あり」（あなたの現地時間） | どのカレンダーか、どんな予定か |\n| 「カレンダー連携中」または「カレンダー未連携」 | あなたのカレンダーが何分前に更新されたか（自分にだけ見えます。「iPhone をどれくらい触っていないか」と読まれないように） |\n| | 「空き時間」にした予定、終日の予定 |\nあなたの iPhone から出るのは「何時から何時まで」のふたつの数字だけです。"
  },
  {
   "id": "ja:calendar-3",
   "guide": "calendar",
   "lang": "ja",
   "title": "カレンダー共有：予定ありの時間を共有する",
   "heading": "オンにする方法",
   "text": "1. サイト → 設定 →「詳細設定」→「カレンダー」→「予定ありの時間を共有」をオン。\n2. **ホーム画面ウィジェットを入れてから共有が始まります**：ウィジェット（「ウィジェット」を参照） の手順でウィジェットを入れてください。\n3. **必ず Scriptable で「わたしたちの時間」をタップして1回手動で実行してください**。そうすると iPhone がカレンダーへのアクセスを確認してくるので →「フルアクセスを許可」を選びます。（ウィジェットがバックグラウンドで動いているときは確認を出せません。前に許可しなかった場合は トラブル対処（「トラブル対処」を参照） へ。）\n4. サイトの設定に戻ると、「カレンダー」の「自分」の欄が「オン：iPhoneのウィジェットからの最初のアップロード待ち」から「共有中 · たったいま更新」に変わります。\nGoogle や Outlook のカレンダーも、iPhone に追加してあれば（iOS 17：「設定」→「カレンダー」→「アカウント」、iOS 18：「設定」→「アプリ」→「カレンダー」→「カレンダーアカウント」）いっしょに計算されます。"
  },
  {
   "id": "ja:calendar-4",
   "guide": "calendar",
   "lang": "ja",
   "title": "カレンダー共有：予定ありの時間を共有する",
   "heading": "オンにする方法",
   "text": "**注意：iPhone にあるすべてのカレンダーを読みます**。家族と共有しているものや、照会しているもの（祝日、スポーツの試合など）も含みます。ほかの人から共有された予定もあなたの斜線になります。入れたくないカレンダーは、iPhone の「カレンダー」アプリの下にある「カレンダー」で、そのカレンダーのチェックを外してください。"
  },
  {
   "id": "ja:calendar-5",
   "guide": "calendar",
   "lang": "ja",
   "title": "カレンダー共有：予定ありの時間を共有する",
   "heading": "4つの状態",
   "text": "自分に見えるもの（設定 →「詳細設定」→「カレンダー」→「自分」）：\n| 状態 | 意味 |\n|---|---|\n| 共有していません | オフ。タイムラインに斜線は出ません |\n| オン：iPhoneのウィジェットからの最初のアップロード待ち | オンだけど、ウィジェットがまだカレンダーを読めていない（たいていは Scriptable でまだ手動で実行していない） |\n| 共有中 · N分前更新 | 正常に動いています |\n| 1日以上更新なし（N日前）、いまはいっしょの時間の計算に入れません | ウィジェットがしばらく動いていない（iPhone の電源オフ、ウィジェットを削除した） |\n相手から見たあなた：「カレンダー連携中」か「カレンダー未連携」だけで、何分前かは出ません。\nカレンダーを連携していない人は、名前の横に「起きてる」か「たぶん寝てる」と出るだけです。共有をオフにしたからといって「手があいている」ように見えることはありません。"
  },
  {
   "id": "ja:calendar-6",
   "guide": "calendar",
   "lang": "ja",
   "title": "カレンダー共有：予定ありの時間を共有する",
   "heading": "「予定あり」になる予定",
   "text": "- 開始と終了の時刻がある予定で、「表示方法」が「予定あり」「仮」「不在」または未設定 → 予定ありになる。\n- 「表示方法」を「空き時間」にした → ならない。**相手に見せたくないプライベートな予定は「空き時間」にするだけでOK**（iPhone のカレンダーアプリでその予定を開く →「編集」→「表示方法」）。iCloud や Google の予定には「表示方法」を変えられないものもあります：その場合はプライベートな予定を別のカレンダーに入れて、上の方法でチェックを外してください。\n- 終日の予定（誕生日、祝日）→ ならない。\n- 「カレンダーに追加」で入れた「いっしょの時間 · 」の予定 → ならない。"
  },
  {
   "id": "ja:calendar-7",
   "guide": "calendar",
   "lang": "ja",
   "title": "カレンダー共有：予定ありの時間を共有する",
   "heading": "更新の頻度",
   "text": "ウィジェットが描き直されるたび（iOS が決めます。ふつう5〜30分）に、この先36時間のカレンダーを読みます。変化があったとき、または前回のアップロードから30分以上たったときだけアップロードします。\n急に入った会議は、相手の画面に出るまで少し遅れることがあります。\n- 3時間以上更新なし：斜線が薄くなります（ふたりとも見えます）。\n- 24時間以上更新なし：いっしょの時間の計算にはいったん使わず、状態は「1日以上更新なし」になります。"
  },
  {
   "id": "ja:calendar-8",
   "guide": "calendar",
   "lang": "ja",
   "title": "カレンダー共有：予定ありの時間を共有する",
   "heading": "オフにする",
   "text": "設定でスイッチをオフにすると、アップロード済みの予定ありの時間はすぐに消えます。"
  },
  {
   "id": "ja:calendar-9",
   "guide": "calendar",
   "lang": "ja",
   "title": "カレンダー共有：予定ありの時間を共有する",
   "heading": "プライバシーの注意",
   "text": "ルームのリンクが鍵です：リンクを持っている人は、ふたりのタイムラインを見られます。リンクは相手にだけ送り、公開の場所に貼らないでください。くわしくは プライバシー（「プライバシー」を参照）。"
  },
  {
   "id": "ja:focus-1",
   "guide": "focus",
   "lang": "ja",
   "title": "集中モード：iPhone の集中モードで相手に自動で知らせる",
   "heading": "",
   "text": "会議・授業・運転中に「おやすみモード」や「仕事」の集中モードをオンにすると、相手の画面のあなたの名前の横に、青紫の「集中モード」が**すぐに**表示されます。オフにすると自動で元に戻ります。\niPhone に最初から入っている「ショートカット」アプリを使います。設定は1回だけで、あとは全自動です。\n> なぜ必要？：ウィジェットは iOS が描き直すまで更新されません（数分〜30分）。ショートカットなら集中モードを切り替えたその瞬間に送るので、いちばん早く伝わります。"
  },
  {
   "id": "ja:focus-2",
   "guide": "focus",
   "lang": "ja",
   "title": "集中モード：iPhone の集中モードで相手に自動で知らせる",
   "heading": "まず URL を2つ用意",
   "text": "サイト → 設定 →「詳細設定」→「集中モード」→「「オン」のURLをコピー」を押して、あとの手順10で貼り付けます。「オフ」の URL は、2つ目を設定するときにまたここに戻ってコピーします。"
  },
  {
   "id": "ja:focus-3",
   "guide": "focus",
   "lang": "ja",
   "title": "集中モード：iPhone の集中モードで相手に自動で知らせる",
   "heading": "「オンにしたとき」を設定",
   "text": "1. 「ショートカット」アプリを開く → 下の「オートメーション」。\n2. はじめての場合：画面まん中の「新規オートメーション」（または「個人用オートメーションを作成」）をタップ。前に作ったことがある場合：右上の「＋」をタップ。\n3. 「集中モード」を選ぶ。\n4. 使いたいモードを選ぶ（例：「おやすみモード」や「仕事」）。\n5. 「オンにしたとき」にチェック。\n6. 「すぐに実行」を選ぶ。\n7. 「実行時に通知」をオフにする（オンのままだと切り替えるたびにバナーが出ます）→「次へ」。\n8. 「新規の空白のオートメーション」を選ぶ。\n9. アクション「URLの内容を取得」を検索して、タップして追加。\n10. 「URL」を、さっきコピーした「オン」の URL に置き換える。\n11. アクションの右の矢印（＞）をタップして開く →「方法」を **POST** にする。「ヘッダ」と「本文を要求」はそのままで大丈夫です。\n12. 右上の「完了」。"
  },
  {
   "id": "ja:focus-4",
   "guide": "focus",
   "lang": "ja",
   "title": "集中モード：iPhone の集中モードで相手に自動で知らせる",
   "heading": "「オフにしたとき」を設定",
   "text": "サイトに戻って「「オフ」のURLをコピー」を押し、上の手順をくり返します：手順5で「オフにしたとき」にチェック、手順10で「オフ」の URL を貼ります。"
  },
  {
   "id": "ja:focus-5",
   "guide": "focus",
   "lang": "ja",
   "title": "集中モード：iPhone の集中モードで相手に自動で知らせる",
   "heading": "うまくいったか確認",
   "text": "おやすみモードをちょっとオンにして、サイトの設定の「集中モード」の「現在」の欄が「おやすみモード中 · たったいま」になるか見てください。相手のタイムラインでは、あなたの名前の横に「集中モード」と出ます。"
  },
  {
   "id": "ja:focus-6",
   "guide": "focus",
   "lang": "ja",
   "title": "集中モード：iPhone の集中モードで相手に自動で知らせる",
   "heading": "注意",
   "text": "- 送るのは「オン／オフ」だけ。どの集中モードか、どこにいるかは送りません。\n- 最長12時間で、オフにし忘れても自動で切れます。\n- 集中モードごとに、それぞれオートメーションが必要です（「睡眠」も入れたいなら、もう1組設定します）。\n- URL にはふたりのルームの鍵が入っているので、人に共有しないでください。リンクや iPhone を変えたら、URL をコピーし直してオートメーションを更新してください。\n- 反応しない？：トラブル対処（「トラブル対処」を参照） へ。\n> iOS のバージョンによってボタンの名前が少し違うことがあります（例：「すぐに実行」は iOS 17 以降。それより前のバージョンでは「実行の前に尋ねる」をオフにします）。"
  },
  {
   "id": "ja:notify-1",
   "guide": "notify",
   "lang": "ja",
   "title": "通知：いっしょの時間がもうすぐ、相手から ♥",
   "heading": "",
   "text": "アプリがなくても通知を受け取れます：iPhone のホーム画面ウィジェット（Scriptable）が iPhone の通知を予約してくれます。"
  },
  {
   "id": "ja:notify-2",
   "guide": "notify",
   "lang": "ja",
   "title": "通知：いっしょの時間がもうすぐ、相手から ♥",
   "heading": "通知の種類",
   "text": "| 通知 | いつ届く | 時間どおり？ |\n|---|---|---|\n| いっしょの時間の前 | 次のいっしょの時間が始まる前（ちょうど・10分前・30分前から選べます） | **時間どおり**：前もって予約されます |\n| 相手からの ♥（スイッチには相手の名前が出ます。例：「メイからの ♥」） | 相手が ♥ を押したとき | 少し遅れる：ウィジェットの次の更新を待ちます |\n「少し遅れる」はどれくらい？：ウィジェットをどれくらいの間隔で更新するかは iPhone が決めます。ふつう5〜30分。すぐ知りたいときは、サイトを開けばリアルタイムです。"
  },
  {
   "id": "ja:notify-3",
   "guide": "notify",
   "lang": "ja",
   "title": "通知：いっしょの時間がもうすぐ、相手から ♥",
   "heading": "オンにする方法",
   "text": "1. まず ウィジェット（「ウィジェット」を参照） の手順でウィジェットを入れる。\n2. Scriptable を開いて「わたしたちの時間」をタップして1回実行。通知を許可するか聞かれたら「許可」を選ぶ。\n3. サイト → 右上の歯車「設定」→「詳細設定」→「通知」→ ほしいもののスイッチをオン。いっしょの時間は「ちょうど／10分前／30分前」から選べます。\n4. **Scriptable が通知を出せるか確認**：iPhone の「設定」→「通知」→「Scriptable」→「通知を許可」をオン。（オフのままだと、ウィジェットはいつもどおり表示されますが、通知は来ません。）\n5. ウィジェットの次の更新を待てば（またはウィジェットを長押し →「ウィジェットを編集」→ まわりの何もないところをタップすると、たいていすぐ更新されます）、通知が始まります。"
  },
  {
   "id": "ja:notify-4",
   "guide": "notify",
   "lang": "ja",
   "title": "通知：いっしょの時間がもうすぐ、相手から ♥",
   "heading": "うるさくない？",
   "text": "- 通知するのは**相手**がしたことだけ。自分が送ったものは通知されません。\n- オンにした直後に、以前の ♥ をまとめて送ったりはしません。12時間以上前の出来事も送りません。\n- いっしょの時間の通知は「次の1回」だけを予約します。生活リズムや予定が変わったら、ウィジェットの次の更新で自動的に組み直すので、ずれた時間に鳴ることはありません。\n- 点線の枠だけの時間帯（ふたりとも起きてるけど、どちらも予定あり）では、いっしょの時間の通知は出ません。\n- 通知が来ない？：トラブル対処（「トラブル対処」を参照） へ。\n- 通知をタップするとサイトが開きます。"
  },
  {
   "id": "ja:notify-5",
   "guide": "notify",
   "lang": "ja",
   "title": "通知：いっしょの時間がもうすぐ、相手から ♥",
   "heading": "オフにする",
   "text": "設定 → 詳細設定 → 通知 で、スイッチをオフにします。予約済みのいっしょの時間の通知は、ウィジェットの次の更新で取り消されます。\n> 通知は**あなた自身の** iPhone で予約されます。あなたがどの通知をオンにしているかは相手には見えません。"
  }
 ],
 "ko": [
  {
   "id": "ko:about-1",
   "guide": "about",
   "lang": "ko",
   "title": "이게 뭐예요: 시차가 있는 두 사람을 위한 앱",
   "heading": "",
   "text": "열기만 하면 **상대 쪽이 지금 몇 시인지, 자는지 바쁜지**, 그리고 **다음에 둘 다 깨어 있고 시간이 되는 때**('함께하는 시간')를 알 수 있어요."
  },
  {
   "id": "ko:about-2",
   "guide": "about",
   "lang": "ko",
   "title": "이게 뭐예요: 시차가 있는 두 사람을 위한 앱",
   "heading": "누가 쓰나요",
   "text": "- **장거리 커플**: 한 사람은 한국에, 한 사람은 해외에서 공부하거나 일해서 시차가 있는 경우. 가장 먼저 생각하고 만든 사용자예요.\n- **시차는 없지만 생활 리듬이 엇갈리는 두 사람**: 교대 근무, 야간 근무, 낮밤이 바뀐 생활이라도 언제 둘 다 깨어 있는지 보여요.\n- **딱 두 사람만**: 공간 하나는 나와 상대 두 사람이에요. 가족이나 친한 친구끼리도 쓸 수 있지만, 버튼과 말투는 커플에 맞춰 만들었어요."
  },
  {
   "id": "ko:about-3",
   "guide": "about",
   "lang": "ko",
   "title": "이게 뭐예요: 시차가 있는 두 사람을 위한 앱",
   "heading": "어떤 문제를 해결하나요: 예시",
   "text": "없을 때: 전화하고 싶으면 먼저 머릿속으로 계산해요. \"로스앤젤레스는 지금 몇 시지? 자고 있나? 일하는 중인가?\" 잘못 계산하면 상대를 깨우거나, 한참 기다려도 답이 없어요.\n있을 때: 타이베이에서 밤 10시에 열면 화면에 이렇게 나와요.\n- '민준 · 오전 6:00 · 아마 자는 중'\n- 노란 테두리 카드: '다음 함께하는 시간: 나 23:30–01:00｜민준 07:30–09:00'\n한눈에 알 수 있어요. 지금은 연락하지 말고, 11시 반에 연락하면 돼요."
  },
  {
   "id": "ko:about-4",
   "guide": "about",
   "lang": "ko",
   "title": "이게 뭐예요: 시차가 있는 두 사람을 위한 앱",
   "heading": "하는 것과 안 하는 것: 채팅 앱이 아니에요",
   "text": "**하는 것**\n- 양쪽의 현지 시간과 상태: 깨어 있음, 근무 중, 아마 자는 중, 15:00까지 바쁨.\n- 다음 함께하는 시간(노란 테두리)을 계산해요.\n- ♥를 눌러 '보고 싶어'를 보내고, '연락'을 누르면 LINE이 바로 열려요.\n- iPhone 홈 화면 위젯: 사이트를 열지 않아도 보여요.\n**안 하는 것**\n- 채팅 앱이 아니에요. 대화는 지금처럼 LINE으로 해요.\n- 내 위치를 모르고, 메시지도 읽지 않아요. 상대에게는 내가 입력한 생활 패턴과 시간대만 보여요. 개인정보 ('개인정보' 참고) 참고.\n- 상대가 잠들었는지 스스로 알지 못해요. '아마 자는 중'은 상대가 입력한 수면 시간으로 계산한 거예요."
  },
  {
   "id": "ko:about-5",
   "guide": "about",
   "lang": "ko",
   "title": "이게 뭐예요: 시차가 있는 두 사람을 위한 앱",
   "heading": "돈 들어요? 뭘 준비해야 해요?",
   "text": "- **무료, 가입 없이, 앱 설치 없이**: Safari로 주소만 열면 바로 써요.\n- **상대도 설치해야 해요? 앱은 필요 없지만 두 사람 모두 열어야 해요**: 한 사람이 공간을 만들어 초대 링크를 보내고, 상대가 그 링크를 열어야 화면에 나타나요. 상대 초대하기 ('상대 초대하기' 참고) 참고.\n- **iPhone**: 홈 화면에 위젯을 두려면 무료 앱 Scriptable을 따로 설치해야 해요. 위젯 설치 ('위젯 설치' 참고) 참고. Android에서도 사이트는 열리지만 지원하지 않아요. Android 휴대폰 ('Android 휴대폰' 참고) 참고."
  },
  {
   "id": "ko:about-6",
   "guide": "about",
   "lang": "ko",
   "title": "이게 뭐예요: 시차가 있는 두 사람을 위한 앱",
   "heading": "3분 만에 시작하기",
   "text": "1. '우리의 공간 만들기'를 눌러요.\n2. 이름과 수면 시간을 입력해요(화면에서 바로 함께하는 시간이 계산돼요).\n3. 초대 링크를 상대에게 보내요.\n다음은 시작하기 ('시작하기' 참고)를 보세요. 모르는 게 있으면 '사용법' 맨 위의 **물어보기**에 질문을 입력하면 돼요."
  },
  {
   "id": "ko:start-1",
   "guide": "start",
   "lang": "ko",
   "title": "시작하기: 지금 연락해도 되는지 한눈에",
   "heading": "",
   "text": "1. **상대가 지금 괜찮은지 보기**: 첫 화면 위쪽에 타임라인이 두 줄 있고, 이름 옆에 상대의 지금 상태가 '깨어 있음', '근무 중', '아마 자는 중', '15:00까지 바쁨'처럼 나와요.\n2. **노란 테두리 = 둘 다 깨어 있고 시간이 되는 때**: 아래 카드에 다음 함께하는 시간이 양쪽 현지 시간으로 나와요.\n3. **♥를 눌러 '보고 싶어' 보내기**: 한 번 누르면 보내져요. 입력할 필요 없어요.\n4. **'연락'을 눌러 LINE으로 연락하기**: 메시지가 미리 입력돼 있어요. 상대가 자거나 바쁠 때는 버튼에 먼저 표시돼요.\n5. **홈 화면에 추가**: Safari로 이 주소를 열고 → 공유 → '홈 화면에 추가'. 다음부터는 한 번에 열려요.\n모르는 게 있으면 '사용법' 맨 위의 **물어보기**에 바로 질문을 입력해요.\n더 보기: 연락과 보고 싶어 ('연락과 보고 싶어' 참고), 상대 초대하기 ('상대 초대하기' 참고), 위젯 설치 ('위젯 설치' 참고)."
  },
  {
   "id": "ko:contact-1",
   "guide": "contact",
   "lang": "ko",
   "title": "연락과 보고 싶어: 여기서 바로 상대에게 연락하기",
   "heading": "'연락' 버튼",
   "text": "첫 화면 아래의 큰 버튼이에요. 처음 누르면 연락 방법을 하나 고르라고 해요. 나중에 바꾸려면 오른쪽 위 톱니바퀴 '설정' → '연락'으로 가요. 연락 방법은 **이 휴대폰에만 저장**되고 업로드되지 않아요.\n| 방법 | 누르면 |\n|---|---|\n| LINE | LINE 공유 화면이 열리고 메시지가 미리 입력돼 있어요(예: '지금 괜찮아? 거기는 지금 21:24'). 상대를 골라 보내면 돼요 |\n| LINE + 상대의 프로필 링크 | 상대의 LINE 프로필이 바로 열려요. 거기서 '채팅'을 눌러요 |\n| WhatsApp | 이 번호와의 채팅이 바로 열려요(번호에 국가 번호 포함, 예: +821012345678) |\n| FaceTime | FaceTime을 걸어요(전화번호 또는 Apple ID 이메일 입력) |\n| 전화 | 바로 전화를 걸어요 |\n> LINE은 주소로 특정 친구의 채팅방을 바로 여는 기능을 열어 두지 않았어요. 그래서 가장 빠른 방법은 공유 화면(상대가 보통 맨 위에 있어요)이거나, 상대의 프로필 링크를 넣는 거예요."
  },
  {
   "id": "ko:contact-2",
   "guide": "contact",
   "lang": "ko",
   "title": "연락과 보고 싶어: 여기서 바로 상대에게 연락하기",
   "heading": "상대의 LINE 프로필 링크(안 넣어도 돼요)",
   "text": "상대에게 LINE에서 '친구 추가 → QR코드 → 내 QR코드'를 열고 '링크 복사'를 눌러 보내 달라고 하세요. 받은 링크를 설정 → '연락' → '상대의 LINE 프로필 링크'에 붙여 넣으면 돼요. 링크는 `https://line.me/ti/p/…` 모양이에요. LINE 버전에 따라 버튼 위치가 조금 다를 수 있어요."
  },
  {
   "id": "ko:contact-3",
   "guide": "contact",
   "lang": "ko",
   "title": "연락과 보고 싶어: 여기서 바로 상대에게 연락하기",
   "heading": "상대가 연락하기 곤란할 때",
   "text": "상대가 자고 있거나, 방해금지를 켰거나, 캘린더에 일정이 있거나, 근무 중이면 버튼에 '지민 12:00까지 바쁨'처럼 작은 글씨가 한 줄 더 나와요. 그래도 누르면 그대로 열려요. 먼저 알려 주는 것뿐이에요."
  },
  {
   "id": "ko:contact-4",
   "guide": "contact",
   "lang": "ko",
   "title": "연락과 보고 싶어: 여기서 바로 상대에게 연락하기",
   "heading": "상대를 방해하지 않을까요?",
   "text": "- '연락'은 LINE 같은 앱을 열어 줄 뿐이에요. 메시지 알림이 울릴지는 **상대 휴대폰의 알림 설정**을 따라요. 상대가 방해금지나 수면 모드를 켰다면 울리지 않아요.\n- 상대가 자거나, 방해금지 중이거나, 바쁠 때는 버튼에 먼저 표시돼요(예: '지민 쪽은 03:12, 아마 자는 중'). 지금 보낼지 직접 정하면 돼요.\n- ♥는 상대 휴대폰을 울리지 않아요. 상대가 페이지를 열어 두었을 때 하트가 보이고, 위젯에는 다음 업데이트 때 표시돼요. 상대가 직접 알림 ('알림' 참고)을 켰을 때만 알림이 떠요."
  },
  {
   "id": "ko:contact-5",
   "guide": "contact",
   "lang": "ko",
   "title": "연락과 보고 싶어: 여기서 바로 상대에게 연락하기",
   "heading": "♥(보고 싶어)",
   "text": "한 번 누르면 보내져요. 입력할 필요 없어요.\n- 내 현지 시간에 따라 한마디가 자동으로 붙어요. 밤 9시~새벽 5시는 '♥ 잘 자', 아침 5시~11시는 '♥ 좋은 아침', 그 밖의 시간은 '♥'만 보내요.\n- 상대가 페이지를 열어 두었다면 하트가 터지듯 나타나요. 상대의 위젯 아래에는 '지민: ♥ 잘 자'가 표시돼요(30분 동안).\n- 첫 화면 가운데에 '지민에게서 ♥ 좋은 아침 · 3분 전' 같은 줄이 생겨요.\n- 상대가 아직 참여하기 전에는 ♥를 누를 수 없어요. 보내도 받을 수 없으니까요. '연락'은 그대로 쓸 수 있어요."
  },
  {
   "id": "ko:invite-1",
   "guide": "invite",
   "lang": "ko",
   "title": "상대 초대하기: 둘 다 들어와야 서로의 시간이 보여요",
   "heading": "공간 만들기(한 사람만 하면 돼요)",
   "text": "1. Safari로 사이트를 열고 '우리의 공간 만들기'를 눌러요.\n2. 처음 시작하기 4단계를 따라가요. 이름, 생활 패턴(화면에서 바로 함께하는 시간이 계산돼요), 연락 방법, 상대 초대."
  },
  {
   "id": "ko:invite-2",
   "guide": "invite",
   "lang": "ko",
   "title": "상대 초대하기: 둘 다 들어와야 서로의 시간이 보여요",
   "heading": "상대 초대하기",
   "text": "1. 처음 시작하기 마지막 단계나, 첫 화면 '다가오는 함께하는 시간' 카드에서 '초대 링크 공유'를 눌러요.\n2. LINE이나 iMessage로 상대에게 보내요.\n3. 상대도 링크를 열고 처음 시작하기를 따라가요. 끝나면 서로의 시간이 양쪽에 다 보여요. 상대가 참여하기 전에는 상대 타임라인이 비어 있고 '지민 참여 대기 중'이라고 나와요.\n> 초대 링크는 상대 한 사람에게만 보내세요. 링크를 가진 사람은 두 사람의 정보를 보고 고칠 수 있어요.\n> 두 사람 모두 자기 링크를 메모에 저장해 두세요. 휴대폰 변경·링크 분실 ('휴대폰 변경·링크 분실' 참고) 때 필요해요."
  },
  {
   "id": "ko:invite-3",
   "guide": "invite",
   "lang": "ko",
   "title": "상대 초대하기: 둘 다 들어와야 서로의 시간이 보여요",
   "heading": "LINE에서 열었나요?",
   "text": "LINE 안에서 연 페이지는 '홈 화면에 추가'를 할 수 없어요. 오른쪽 아래 '⋯' → 'Safari로 열기'(또는 '기본 브라우저로 열기')를 누른 다음, Safari에서 '공유 → 홈 화면에 추가'를 해요. 페이지 맨 위에도 안내가 떠요."
  },
  {
   "id": "ko:home-1",
   "guide": "home",
   "lang": "ko",
   "title": "홈 화면에 추가: 사이트를 휴대폰 아이콘으로 만들기",
   "heading": "",
   "text": "'바탕화면에 놓는 것'은 두 가지가 있어서 많이들 헷갈려요.\n| | 아이콘(홈 화면에 추가) | 위젯 |\n|---|---|---|\n| 모양 | 앱처럼 생긴 아이콘 하나. 누르면 사이트가 열려요 | 카드 한 장. 누르지 않아도 상대가 몇 시인지 보여요 |\n| 설치할 것 | 없어요. Safari만 있으면 돼요 | 무료 앱 'Scriptable' 설치 필요 |\n| 걸리는 시간 | 10초 | 5분 |\n| 사용법 | 이 문서 | 위젯 설치 ('위젯 설치' 참고) |"
  },
  {
   "id": "ko:home-2",
   "guide": "home",
   "lang": "ko",
   "title": "홈 화면에 추가: 사이트를 휴대폰 아이콘으로 만들기",
   "heading": "홈 화면에 추가(iPhone)",
   "text": "(애니메이션 있음)\n1. 꼭 **Safari**로 이 주소를 열어요(LINE 안이나 Chrome 말고요).\n2. 아래 가운데의 공유 버튼(네모에 위쪽 화살표)을 눌러요.\n3. 아래로 스크롤해서 '홈 화면에 추가'를 눌러요.\n4. 오른쪽 위 '추가'를 눌러요. 홈 화면에 '우리의 시간' 아이콘이 생기고, 다음부터 여기서 열면 돼요."
  },
  {
   "id": "ko:home-3",
   "guide": "home",
   "lang": "ko",
   "title": "홈 화면에 추가: 사이트를 휴대폰 아이콘으로 만들기",
   "heading": "'홈 화면에 추가'가 안 보여요",
   "text": "- **LINE에서 열었다면**: LINE 안의 페이지에는 이 메뉴가 없어요. 오른쪽 아래 '⋯' → 'Safari로 열기'를 누르고 2단계부터 다시 해요.\n(애니메이션 있음)\n- **공유 메뉴에 없다면**: 맨 아래까지 스크롤해서 '동작 편집…'을 누르고 '홈 화면에 추가'를 넣어요.\n- **Chrome으로 열었다면**: iPhone의 Chrome에서도 돼요(공유 → '홈 화면에 추가'). 그래도 Safari를 추천해요.\n- **Android 휴대폰**: 현재 iPhone만 지원해요. Android 휴대폰 ('Android 휴대폰' 참고) 참고."
  },
  {
   "id": "ko:home-4",
   "guide": "home",
   "lang": "ko",
   "title": "홈 화면에 추가: 사이트를 휴대폰 아이콘으로 만들기",
   "heading": "잘못 추가했어요, 다시 하고 싶어요",
   "text": "홈 화면의 아이콘을 길게 누르고 → '앱 제거' → '홈 화면에서 제거'를 누른 다음, 위 방법대로 다시 추가해요. 아이콘에는 내 링크가 저장되니까 꼭 **내 링크**로 연 다음에 추가하세요(휴대폰 변경·링크 분실 ('휴대폰 변경·링크 분실' 참고) 참고)."
  },
  {
   "id": "ko:widget-1",
   "guide": "widget",
   "lang": "ko",
   "title": "위젯 설치: 홈 화면 위젯 설치하기",
   "heading": "",
   "text": "위젯이 있으면 사이트를 열지 않아도 홈 화면에서 바로 보여요. 상대가 지금 몇 시인지, 아마 자는 중인지 깨어 있는지, 캘린더에 일정이 있는지, 함께하는 시간까지 얼마나 남았는지.\n> 위젯을 설치하지 않아도 괜찮아요. 사이트만으로도 쓸 수 있고, 먼저 사이트를 '홈 화면에 추가'해도 돼요(아래 첫 번째 단락). '바쁜 시간 공유'와 '알림'은 위젯을 먼저 설치해야 해요.\n>\n> 단계가 너무 많아 보이나요? 상대에게 내 휴대폰으로 대신 설치해 달라고 해도 돼요. 5분이면 끝나요."
  },
  {
   "id": "ko:widget-2",
   "guide": "widget",
   "lang": "ko",
   "title": "위젯 설치: 홈 화면 위젯 설치하기",
   "heading": "먼저 사이트를 홈 화면에 추가하기(추천)",
   "text": "LINE, Messenger, Instagram에서 누른 링크는 그 앱 안에서 열려서 **홈 화면에 추가할 수 없어요**. 먼저 Safari로 옮겨야 해요.\n1. 오른쪽 위(LINE은 오른쪽 아래)의 '⋯' → 'Safari로 열기'(또는 '기본 브라우저로 열기')를 눌러요. 사이트 위쪽에 파란 안내 'Safari로 열어야 홈 화면에 추가할 수 있어요'가 보이면 아직 옮기지 않은 거예요.\n2. Safari에서 아래 가운데의 공유 버튼(네모에 위쪽 화살표)을 눌러요.\n3. 아래로 스크롤해서 '홈 화면에 추가' → 오른쪽 위 '추가'를 눌러요.\n4. 다음부터 홈 화면의 '우리의 시간' 아이콘으로 열면 전체 화면으로 열리고, 링크를 다시 찾을 필요가 없어요.\n주소는 메모에도 하나 저장해 두세요. 휴대폰을 바꿀 때 필요해요. 단, 나만 보관하고 다른 사람에게 보내지 마세요. 애니메이션 예시는 홈 화면에 추가 ('홈 화면에 추가' 참고)에 있어요."
  },
  {
   "id": "ko:widget-3",
   "guide": "widget",
   "lang": "ko",
   "title": "위젯 설치: 홈 화면 위젯 설치하기",
   "heading": "준비할 것",
   "text": "- iPhone(iOS 17 이상). Android는 지원하지 않아요. Android 휴대폰 ('Android 휴대폰' 참고) 참고.\n- 무료 앱 'Scriptable'(App Store에서 Scriptable 검색)"
  },
  {
   "id": "ko:widget-4",
   "guide": "widget",
   "lang": "ko",
   "title": "위젯 설치: 홈 화면 위젯 설치하기",
   "heading": "설치 단계",
   "text": "1. 사이트를 열고 → 오른쪽 위 톱니바퀴 '설정'.\n2. '기타' → '홈 화면 위젯' → '내 위젯 스크립트 복사'를 눌러요.\n3. Scriptable을 열고 오른쪽 위 '＋'를 눌러요.\n4. 빈 곳을 길게 누르고 → 'Paste'(붙여넣기). **전체**를 붙여 넣고, 글자를 직접 고치지 마세요. 잘못 붙여 넣었다면 문제 해결 ('문제 해결' 참고)의 '설정을 잘못 복사했어요'를 보세요.\n(애니메이션 있음)\n5. 맨 위의 'Untitled Script'를 눌러 이름을 '우리의 시간'으로 바꿔요.\n6. 왼쪽 위 'Done'을 눌러요.\n7. **'우리의 시간'을 한 번 눌러 실행해요.** 미리보기가 나와요.\n8. '캘린더 접근'이나 '알림'을 물어보면 → '전체 접근 허용' / '허용'을 골라요.\n9. 홈 화면으로 돌아가 빈 곳을 아이콘이 흔들릴 때까지 길게 눌러요.\n10. iOS 17: 왼쪽 위 '＋'를 눌러요. iOS 18: 왼쪽 위 '편집' → '위젯 추가'를 눌러요.\n11. 'Scriptable'을 검색 → 좌우로 넘겨 중형(가로로 긴 것) → '위젯 추가'.\n12. 방금 추가한 위젯을 길게 누르고 → '위젯 편집' → Script에서 '우리의 시간'을 골라요.\n13. 옆의 빈 곳을 누르면 끝나요."
  },
  {
   "id": "ko:widget-5",
   "guide": "widget",
   "lang": "ko",
   "title": "위젯 설치: 홈 화면 위젯 설치하기",
   "heading": "소형·중형·대형과 잠금 화면",
   "text": "- **중형**: 전체 타임라인(추천).\n- **대형**: 중형과 같은 타임라인을 크게 보여 줘요.\n- **소형**: 큰 카운트다운 + 상대의 시간과 상태(깨어 있음, 근무 중, 방해금지…).\n- **잠금 화면**(직사각형 / 한 줄 텍스트): 카운트다운 + 상대의 시간과 상태. 추가 방법: 잠금 화면을 길게 누르기 → '사용자화' → 시계 아래 줄을 누르기 → Scriptable 찾기.\n- 스타일(하루 전체 / 지금 중심 / 큰 카운트다운)이나 색 테마를 바꾸려면: 사이트 설정 → '고급' → '모양'. 위젯도 같이 바뀌어요."
  },
  {
   "id": "ko:widget-6",
   "guide": "widget",
   "lang": "ko",
   "title": "위젯 설치: 홈 화면 위젯 설치하기",
   "heading": "화면 보는 법",
   "text": "| 보이는 것 | 뜻 |\n|---|---|\n| 노란 테두리(설정 → 고급 → '색상' → '함께하는 시간'에서 색 변경 가능) | 함께하는 시간: 둘 다 깨어 있고, 캘린더에도 둘 다 일정이 없는 때 |\n| 점선 테두리 | 둘 다 깨어 있지만 둘 다 일정이 있는 때 |\n| 막대 위의 빗금 | 캘린더 일정이 있거나 근무 시간 |\n| 주황색 '근무 중' | 설정한 근무 시간에 따라 지금 근무 중 |\n| 이름 옆 회색 '깨어 있음' | 생활 패턴상 깨어 있고 캘린더에 일정이 없음(바로 답할 수 있다는 뜻은 아니에요) |\n| 회색 '아마 자는 중' | 설정한 생활 패턴상 이 시간엔 보통 자요(실제로 자는 걸 감지한 건 아니에요) |\n| 주황색 '16:00까지 바쁨' | 캘린더상 몇 시까지 바쁜지(그 사람의 현지 시간) |\n| 남보라색 '방해금지' | 상대가 집중 모드를 켜 둠 |\n| 동그라미 안의 해 / 달 | 그 사람 쪽이 지금 낮인지 밤인지 |\n| 초록색 '지금 대화 가능 · 남은 시간 1:54:09' | 지금 함께하는 시간이고, 얼마나 남았는지 |\n사이트에서 타임라인 카드를 한 번 누르면 이 기호들의 범례도 펼쳐져요."
  },
  {
   "id": "ko:widget-7",
   "guide": "widget",
   "lang": "ko",
   "title": "위젯 설치: 홈 화면 위젯 설치하기",
   "heading": "자주 묻는 질문",
   "text": "- **시간이 틀리지 않나요?** 두 사람의 시계와 카운트다운은 iOS 내장 타이머 텍스트를 써서 매초 바뀌고 휴대폰 시계와 똑같아요. 타임라인의 '지금' 선, 메시지, 상태, 바쁜 시간은 iOS가 위젯을 다시 그려야 바뀌어요(보통 5–30분).\n- **새 내용을 바로 보고 싶어요**: 위젯을 누르면 사이트가 열리고, 사이트는 실시간이에요.\n- **스크립트를 다시 붙여 넣어야 하나요?** 아니요. 화면은 사이트 업데이트를 따라가고, 위젯 스크립트도 하루에 한 번 새 버전을 확인해서 있으면 알아서 바꿔요.\n- **인터넷이 없을 때**: 마지막 데이터를 보여 주고, 오른쪽 아래에 '오프라인 · 마지막 업데이트 HH:MM'이 나와요. 로그인이 필요한 Wi-Fi(호텔, 카페)에 연결돼 있어도 마찬가지고, 위젯이 망가지지 않아요.\n- **알림을 받고 싶어요?** 위젯이 함께하는 시간 시작 전에 알려 주고, 상대가 ♥를 누르면 알림을 보낼 수도 있어요. 알림 ('알림' 참고) 참고.\n- **오른쪽 아래에 '시간대가 달라요? 사이트에서 업데이트'가 나와요**: 지금 휴대폰의 시간대가 설정과 달라요(출장, 여행). 사이트를 열고 제목 아래 '시간대 업데이트'를 누르면 돼요. 위젯이 스스로 바꾸지는 않아요. 출장과 시간대 ('출장과 시간대' 참고) 참고.\n- **위젯에 문제가 있어요**: 문제 해결 ('문제 해결' 참고) 참고.\n- **카운트다운 뒤의 시간**: 예를 들어 '후 시작 · 19:30'. iOS가 오랫동안 위젯을 다시 그리지 않으면 카운트다운이 0이 된 뒤 거꾸로 올라가요. 뒤의 절대 시간(내 현지 시간)을 보면 헷갈리지 않아요."
  },
  {
   "id": "ko:schedule-1",
   "guide": "schedule",
   "lang": "ko",
   "title": "생활 패턴과 근무 시간: 주말, 오늘 밤만, 근무",
   "heading": "",
   "text": "'함께하는 시간'은 두 사람의 생활 패턴으로 계산해요. 생활 패턴이 실제와 가까울수록 '지금 연락해도 되는지'가 정확해져요.\n이 페이지에서는 세 가지 설정을 설명해요. 주말 패턴, 오늘 밤만, 근무 시간."
  },
  {
   "id": "ko:schedule-2",
   "guide": "schedule",
   "lang": "ko",
   "title": "생활 패턴과 근무 시간: 주말, 오늘 밤만, 근무",
   "heading": "평일 생활 패턴",
   "text": "사이트 → 오른쪽 위 톱니바퀴 '설정' → '나' 아래 내 이름이 있는 줄 → '생활 패턴'의 '취침'과 '기상'(시, 분 두 칸에서 골라요. 24시간제).\n- 취침과 기상을 같은 시간으로 설정할 수 없어요.\n- 분 단위까지 정확해요. 기상을 07:07로 설정하면 함께하는 시간도 07:07부터 시작해요.\n- 서머타임이 바뀌는 날에도 현지 시간으로 계산해요(예: 뉴욕에서 3월 그날 08:00 기상이면 현지 08:00)."
  },
  {
   "id": "ko:schedule-3",
   "guide": "schedule",
   "lang": "ko",
   "title": "생활 패턴과 근무 시간: 주말, 오늘 밤만, 근무",
   "heading": "주말 패턴",
   "text": "설정 → '나' 줄 → '생활 패턴' → '주말 패턴 따로 설정'을 켜고 → '금·토요일 밤 취침'과 '주말 기상'을 골라요.\n**'주말'은 어떻게 정하나요:** 금요일 밤, 토요일 밤 두 번의 잠에 적용돼요. 어느 밤의 잠인지는 '그날 밤' 기준이에요.\n- 취침 시간이 정오 이후(예: 23:30): 그날 밤에 자는 거예요.\n- 취침 시간이 정오 이전(예: 01:30): 전날 밤의 잠으로 봐요. 자정이 지나서 잘 뿐이에요.\n그래서 금요일 밤에는 몇 시에 자든(23:30이든 다음 날 새벽 01:30이든) 주말 패턴을 쓰고, 일요일 밤 잠은 평일 패턴으로 돌아가요(다음 날 출근하니까요).\n| 예시(주말 01:30 취침, 10:00 기상) | 적용 |\n|---|---|\n| 금요일 밤 → 토요일 아침 | 주말 |\n| 토요일 밤 → 일요일 아침 | 주말 |\n| 일요일 밤 → 월요일 아침 | 평일 |"
  },
  {
   "id": "ko:schedule-4",
   "guide": "schedule",
   "lang": "ko",
   "title": "생활 패턴과 근무 시간: 주말, 오늘 밤만, 근무",
   "heading": "오늘 밤만(오늘 밤 늦게 자요)",
   "text": "오늘은 늦게 자거나 내일 일찍 일어나야 해서 이번 한 번만 바꾸고 싶을 때:\n1. 오른쪽 위 톱니바퀴 '설정' → '나' 줄 → 생활 패턴 아래의 '오늘 밤 늦게 자요…'.\n2. '오늘 밤 취침'과 '내일 기상'을 고르고 → '오늘 밤만 변경'을 눌러요.\n3. 상대 화면의 타임라인과 함께하는 시간도 바로 바뀌어요. '다가오는 함께하는 시간' 카드 아래에 한 줄이 생겨요. 나에게는 '나: 오늘 밤만 01:30 취침, 09:00 기상 (평소 00:30–08:00)', 상대에게는 'Eason: 오늘 밤만…'으로 보여요.\n- 내일이면 자동으로 평소 생활 패턴으로 돌아와요. 되돌리는 걸 기억할 필요 없어요. 일찍 취소하려면 같은 곳에서 '평소 생활 패턴으로'를 눌러요.\n- '오늘 밤'의 뜻: 새벽 5시 전에 누르면 지금 지나고 있는 밤(예: 새벽 1시에 '오늘 밤 늦게 자요'), 5시 이후에 누르면 오늘 밤이에요.\n- 우선순위: 오늘 밤 설정 > 주말 패턴 > 평일 패턴."
  },
  {
   "id": "ko:schedule-5",
   "guide": "schedule",
   "lang": "ko",
   "title": "생활 패턴과 근무 시간: 주말, 오늘 밤만, 근무",
   "heading": "근무 시간",
   "text": "설정 → '나' 줄 → '근무 시간' → '정해진 근무 시간 있음'을 켜고 → '출근'과 '퇴근' 시간을 고른 다음 '요일'을 골라요(기본값 월요일~금요일).\n- 근무 시간은 '바쁨'으로 쳐요. 타임라인에 빗금이 그려지고, 함께하는 시간에서 빠지고, 상대에게는 내 이름 옆에 '근무 중'으로 보여요.\n- '캘린더 공유'를 켜지 않아도 쓸 수 있어요. 둘 다 켜면 캘린더의 회의는 '15:00까지 바쁨', 나머지 근무 시간은 '근무 중'으로 나와요.\n- 야간 근무: 퇴근 시간이 출근보다 이르면(예: 22:00 출근, 06:00 퇴근) 다음 날 아침에 퇴근하는 거예요. '요일'은 출근하는 날(밤에 들어가는 날)을 골라요.\n- 이름 옆 상태의 우선순위: 방해금지 > 몇 시까지 바쁨(캘린더) > 근무 중 > 아마 자는 중 > 깨어 있음."
  },
  {
   "id": "ko:schedule-6",
   "guide": "schedule",
   "lang": "ko",
   "title": "생활 패턴과 근무 시간: 주말, 오늘 밤만, 근무",
   "heading": "상대에게 무엇이 보이나요",
   "text": "- 보이는 것: 취침·기상 시간(타임라인의 수면 구간), 근무 시간대, 오늘 밤의 예외.\n- 보내지 않는 것: 내가 어디 있는지, 뭘 하는지. 근무 시간은 내가 입력한 시간대일 뿐, 회사나 장소와는 관계없어요.\n> 홈 화면 위젯도 이 설정대로 그려지지만, iOS가 다음에 다시 그릴 때까지 기다려야 해요(보통 몇 분~30분)."
  },
  {
   "id": "ko:travel-1",
   "guide": "travel",
   "lang": "ko",
   "title": "출장과 시간대: 출장, 여행, 시간대 바꾸기",
   "heading": "",
   "text": "타임라인과 함께하는 시간은 두 사람이 '지금 있는 시간대'로 계산해요. 있는 곳이 바뀌면 시간대도 바꿔야 해요."
  },
  {
   "id": "ko:travel-2",
   "guide": "travel",
   "lang": "ko",
   "title": "출장과 시간대: 출장, 여행, 시간대 바꾸기",
   "heading": "사이트가 알려 줘요",
   "text": "휴대폰 시간대가 설정과 다르면(예: 도쿄로 날아갔을 때) 첫 화면 제목 아래에 이렇게 나와요.\n'지금 🇯🇵 도쿄(UTC+9)에 있나요?　시간대 업데이트　괜찮아요'\n- **시간대 업데이트**: 한 번에 바뀌어요. 이건 '출장'으로 쳐요. 상대에게는 내 이름 뒤에 '· 도쿄'가 보이고, 첫 화면 가운데에 'Eason, 도쿄 시간으로 변경' 줄이 생겨요. 집에 돌아와서 '시간대 업데이트'를 한 번 더 누르면 원래대로 돌아와요.\n- **괜찮아요**: 이 안내가 7일 동안 다시 나오지 않아요(예: 경유만 할 때).\n도시만 다르고 시차가 같으면(예: 타이베이와 상하이) 알려 주지 않아요."
  },
  {
   "id": "ko:travel-3",
   "guide": "travel",
   "lang": "ko",
   "title": "출장과 시간대: 출장, 여행, 시간대 바꾸기",
   "heading": "이사(출장이 아닐 때)",
   "text": "설정 → '나' 줄 → '시간대'에서 새 도시를 골라요. 이건 '평소 사는 곳'이 바뀐 걸로 쳐서, 이름 뒤에 도시가 나오지 않아요."
  },
  {
   "id": "ko:travel-4",
   "guide": "travel",
   "lang": "ko",
   "title": "출장과 시간대: 출장, 여행, 시간대 바꾸기",
   "heading": "홈 화면 위젯",
   "text": "- 위젯은 **스스로 시간대를 바꾸지 않아요**. 시간대가 다르면 오른쪽 아래에 '시간대가 달라요? 사이트에서 업데이트'가 나와요 → 사이트를 열고 '시간대 업데이트'를 눌러요.\n- 바꾼 뒤에는 위젯이 다음에 업데이트될 때까지 기다려야 해요(보통 몇 분~30분)."
  },
  {
   "id": "ko:travel-5",
   "guide": "travel",
   "lang": "ko",
   "title": "출장과 시간대: 출장, 여행, 시간대 바꾸기",
   "heading": "서머타임",
   "text": "뉴욕, 런던 같은 곳은 1년에 두 번 시간이 바뀌어요. 사이트가 현지 시간으로 자동 계산하니까 설정을 바꿀 필요 없어요."
  },
  {
   "id": "ko:lost-1",
   "guide": "lost",
   "lang": "ko",
   "title": "휴대폰 변경·링크 분실: 휴대폰을 바꿨거나 링크를 잃어버렸을 때",
   "heading": "",
   "text": "이 사이트에는 아이디도 비밀번호도 없어요. **내 링크가 곧 열쇠**예요. 그래서 링크는 꼭 하나 보관해 두세요."
  },
  {
   "id": "ko:lost-2",
   "guide": "lost",
   "lang": "ko",
   "title": "휴대폰 변경·링크 분실: 휴대폰을 바꿨거나 링크를 잃어버렸을 때",
   "heading": "먼저 백업하기(지금 바로)",
   "text": "1. 설정 → '기타' → '내 링크'.\n2. '내 링크 복사'를 눌러요.\n3. 메모에 붙여 넣어요(또는 나에게 보내기)."
  },
  {
   "id": "ko:lost-3",
   "guide": "lost",
   "lang": "ko",
   "title": "휴대폰 변경·링크 분실: 휴대폰을 바꿨거나 링크를 잃어버렸을 때",
   "heading": "새 휴대폰으로 바꿀 때",
   "text": "1. 새 휴대폰에서 Safari로 백업해 둔 링크를 열어요.\n2. 위젯 설치 ('위젯 설치' 참고)의 '먼저 사이트를 홈 화면에 추가하기'대로 다시 추가해요.\n3. 홈 화면 위젯: 새 휴대폰에 Scriptable을 다시 설치하고, 사이트의 '홈 화면 위젯'에서 스크립트를 다시 복사해 붙여 넣어요.\n4. 집중 모드 단축어 ('집중 모드 단축어' 참고)를 쓰고 있었다면 새 휴대폰에서 자동화를 다시 설정해요(URL은 똑같이 설정에서 복사할 수 있어요)."
  },
  {
   "id": "ko:lost-4",
   "guide": "lost",
   "lang": "ko",
   "title": "휴대폰 변경·링크 분실: 휴대폰을 바꿨거나 링크를 잃어버렸을 때",
   "heading": "링크를 잃어버렸을 때",
   "text": "- 상대에게 부탁하세요: 상대의 설정 → '상대' → '초대 링크 다시 공유'. 그게 바로 내 링크예요.\n- 두 사람의 링크가 모두 없어졌다면 새 공간을 다시 만들 수밖에 없어요.\n> 링크를 공개된 곳에 올리지 마세요. 링크를 가진 사람은 두 사람의 정보를 보고 고칠 수도 있어요."
  },
  {
   "id": "ko:privacy-1",
   "guide": "privacy",
   "lang": "ko",
   "title": "개인정보: 상대에게 무엇이 보이나요",
   "heading": "상대에게 보이는 것",
   "text": "| 항목 | 상대에게 보이는 모습 |\n|---|---|\n| 이름, 시간대 | 이름, 지금 몇 시인지. 출장 중이면 이름 뒤에 '· 도쿄' |\n| 생활 패턴, 근무 시간 | 타임라인의 수면 구간, 근무 빗금. '아마 자는 중', '근무 중' |\n| 캘린더(켰을 때만) | 몇 시부터 몇 시까지 바쁜지(15분 단위로 반올림), '16:00까지 바쁨', '캘린더 연결됨' |\n| 방해금지(단축어를 설정했을 때만) | 이름 옆의 '방해금지'. 끄면 사라져요 |\n| ♥ | 마지막 ♥를 보낸 시간, 오늘 몇 번째인지 |"
  },
  {
   "id": "ko:privacy-2",
   "guide": "privacy",
   "lang": "ko",
   "title": "개인정보: 상대에게 무엇이 보이나요",
   "heading": "상대에게 안 보이는 것",
   "text": "- 캘린더 일정의 제목, 위치, 메모, 참석자, 어느 캘린더인지. 이런 정보는 **내 휴대폰 밖으로 나가지 않아요**.\n- 내 캘린더가 언제 업데이트됐는지(나만 볼 수 있어요. '휴대폰을 얼마나 안 만졌는지'로 읽히지 않도록요).\n- 내가 어디 있는지(시간대만 알아요), 접속 시간, 몇 번 열었는지.\n- 내가 설정한 '연락' 방법과 번호: **이 휴대폰에만 저장**되고, 업로드되지 않아요.\n- 내가 켠 알림."
  },
  {
   "id": "ko:privacy-3",
   "guide": "privacy",
   "lang": "ko",
   "title": "개인정보: 상대에게 무엇이 보이나요",
   "heading": "서버에 저장되는 것",
   "text": "- 화면에 필요한 것만 저장해요. 위 표의 내용, 스타일과 색상 설정.\n- 캘린더는 '시작, 종료 시간' 숫자 두 개만 저장해요. 공유를 끄면 바로 지워져요.\n- 계정도, 이메일도, 전화번호도 없어요."
  },
  {
   "id": "ko:privacy-4",
   "guide": "privacy",
   "lang": "ko",
   "title": "개인정보: 상대에게 무엇이 보이나요",
   "heading": "물어보기(사용법 도우미)",
   "text": "- 입력한 질문은 관련된 사용법 몇 단락과 함께 Anthropic의 Claude로 보내져 답을 만들어요. 상태 두 가지도 함께 보내요. 상대가 참여했는지, '연락'에서 어떤 방법을 골랐는지(번호나 링크는 빼고).\n- 두 사람의 이름, 시간, 일정, 링크는 보내지 않아요. 서버는 질문과 답을 저장하지 않고, 대화는 이 페이지에만 남아서 닫으면 사라져요.\n- 네트워크 하나당 한 시간에 최대 30개까지 물어볼 수 있어요."
  },
  {
   "id": "ko:privacy-5",
   "guide": "privacy",
   "lang": "ko",
   "title": "개인정보: 상대에게 무엇이 보이나요",
   "heading": "링크가 곧 열쇠",
   "text": "두 사람의 링크를 가진 사람은 정보를 보고 고칠 수 있어요. 상대에게만 보내세요. 잃어버렸거나 실수로 퍼졌다면 휴대폰 변경·링크 분실 ('휴대폰 변경·링크 분실' 참고)을 보세요."
  },
  {
   "id": "ko:android-1",
   "guide": "android",
   "lang": "ko",
   "title": "Android 휴대폰: 현재 iPhone만 지원해요",
   "heading": "",
   "text": "'우리의 시간'은 **현재 iPhone만 지원해요**. Android 휴대폰에서도 사이트는 열리지만 테스트하지 않아서 이상하게 보이는 곳이 있을 수 있어요. 아래 기능은 Android에서 **전혀 쓸 수 없어요**.\n| 기능 | 안 되는 이유 |\n|---|---|\n| 홈 화면 위젯 | iPhone 앱 'Scriptable'이 필요해요 |\n| 바쁜 시간 공유(캘린더) | iPhone 위젯이 캘린더를 읽어요 |\n| 알림 | iPhone 위젯이 보내요 |\n| 집중 모드(방해금지) 단축어 | iPhone '단축어' 앱이 필요해요 |"
  },
  {
   "id": "ko:android-2",
   "guide": "android",
   "lang": "ko",
   "title": "Android 휴대폰: 현재 iPhone만 지원해요",
   "heading": "그럼 Android에서는 뭘 할 수 있어요",
   "text": "- Chrome으로 주소 열기: 상대가 지금 몇 시인지, 연락해도 되는지, 다음 함께하는 시간을 보고, ♥와 '연락'을 누를 수 있어요. 대부분 되지만 보장하지는 않아요.\n- 홈 화면에 두고 싶다면: Chrome 오른쪽 위 '⋮' → '홈 화면에 추가'. 휴대폰마다 메뉴가 달라요. 못 찾겠으면 북마크로 저장해도 돼요.\n- 상대가 iPhone을 쓴다면 상대 쪽 기능은 그대로 돼요. 다만 내 쪽에는 위젯이 없고, 상대도 내 캘린더의 바쁜 시간을 볼 수 없어요."
  },
  {
   "id": "ko:android-3",
   "guide": "android",
   "lang": "ko",
   "title": "Android 휴대폰: 현재 iPhone만 지원해요",
   "heading": "Android에서 화면이 이상해요",
   "text": "글자가 겹치거나 버튼이 안 눌리는 경우: 먼저 Chrome 최신 버전으로 해 보세요. 그래도 안 되면 일단 iPhone을 쓰세요(또는 상대의 iPhone으로 보세요)."
  },
  {
   "id": "ko:trouble-1",
   "guide": "trouble",
   "lang": "ko",
   "title": "문제 해결",
   "heading": "위젯이 비어 있거나 '연결 안 됨'이 나와요",
   "text": "- **'연결 안 됨: HTTP 404(이 공간을 찾을 수 없어요…)'**: 위젯 안의 링크가 잘못 붙여졌거나 오래된 거예요. 사이트 설정 → '홈 화면 위젯' → '내 위젯 스크립트 복사'를 누르고, Scriptable에서 전체를 바꿔 붙여 넣어요.\n- **'오프라인 · 마지막 업데이트 HH:MM'**: 휴대폰이 인터넷에 연결되지 않았거나, 로그인이 필요한 Wi-Fi에 연결돼 있어요. 인터넷에 연결된 뒤 다음 업데이트를 기다리면 돼요.\n- **바로 업데이트하고 싶어요**: 위젯을 길게 누르고 → '위젯 편집' → 옆의 빈 곳을 눌러요."
  },
  {
   "id": "ko:trouble-2",
   "guide": "trouble",
   "lang": "ko",
   "title": "문제 해결",
   "heading": "설정을 잘못 복사했어요 › 상대가 링크를 열었더니 내 이름이 나와요",
   "text": "'내 링크'를 보낸 거예요(그건 내 열쇠예요). 보내야 하는 건 **초대 링크**예요. 설정 → '상대' → '초대 링크 공유'. 두 링크는 끝의 `me=0`과 `me=1`만 달라요."
  },
  {
   "id": "ko:trouble-3",
   "guide": "trouble",
   "lang": "ko",
   "title": "문제 해결",
   "heading": "설정을 잘못 복사했어요 › Scriptable에 빨간 글씨가 나와요(SyntaxError, Unexpected…)",
   "text": "스크립트가 다 붙여지지 않았거나, 붙여 넣을 때 다른 글자가 섞였어요. Scriptable에서 '우리의 시간'을 열고 → 전체 선택 후 삭제 → 사이트에서 다시 '내 위젯 스크립트 복사' → 전체를 붙여 넣어요."
  },
  {
   "id": "ko:trouble-4",
   "guide": "trouble",
   "lang": "ko",
   "title": "문제 해결",
   "heading": "설정을 잘못 복사했어요 › 위젯에 'Select script in widget configurator'가 나와요",
   "text": "위젯에 아직 스크립트를 고르지 않았어요. 위젯을 길게 누르고 → '위젯 편집' → Script에서 '우리의 시간'을 골라요."
  },
  {
   "id": "ko:trouble-5",
   "guide": "trouble",
   "lang": "ko",
   "title": "문제 해결",
   "heading": "설정을 잘못 복사했어요 › 방해금지를 켰는데 상대 쪽에 안 보여요(또는 껐는데 계속 보여요)",
   "text": "'켤 때'와 '끌 때'의 URL을 반대로 붙여 넣었어요. 켤 때는 끝이 `/focus/on`인 URL, 끌 때는 `/focus/off`인 URL을 붙여 넣어요. 집중 모드 단축어 ('집중 모드 단축어' 참고) 참고."
  },
  {
   "id": "ko:trouble-6",
   "guide": "trouble",
   "lang": "ko",
   "title": "문제 해결",
   "heading": "설정을 잘못 복사했어요 › '연락'을 눌렀더니 내 LINE 프로필이 열려요",
   "text": "'상대의 LINE 프로필 링크'에 내 링크를 넣었어요. 설정 → '연락'에서 지우거나, 상대가 보내 준 링크로 바꿔요."
  },
  {
   "id": "ko:trouble-7",
   "guide": "trouble",
   "lang": "ko",
   "title": "문제 해결",
   "heading": "캘린더가 공유되지 않아요",
   "text": "설정 → '고급' → '캘린더' → '내 캘린더'에 계속 '켜짐, iPhone 위젯의 첫 업로드 대기 중'이 나올 때:\n1. Scriptable을 열고 '우리의 시간'을 눌러 한 번 실행해요.\n2. 물어보면 '전체 접근 허용'을 골라요.\n3. 전에 '허용 안 함'을 눌렀다면: iPhone '설정' → (iOS 18: '앱' →) 'Scriptable' → '캘린더' → '전체 접근'으로 바꿔요."
  },
  {
   "id": "ko:trouble-8",
   "guide": "trouble",
   "lang": "ko",
   "title": "문제 해결",
   "heading": "알림이 안 떠요",
   "text": "1. iPhone '설정' → '알림' → 'Scriptable' → '알림 허용'을 켜요. 목록에 Scriptable이 없으면 먼저 Scriptable에서 '우리의 시간'을 눌러 한 번 실행해요.\n2. 사이트 설정 → '고급' → '알림'의 스위치를 켜야 해요.\n3. ♥ 알림은 위젯 업데이트를 기다려야 해서, 몇 분~30분 늦는 건 정상이에요. 자세한 내용은 알림 ('알림' 참고) 참고."
  },
  {
   "id": "ko:trouble-9",
   "guide": "trouble",
   "lang": "ko",
   "title": "문제 해결",
   "heading": "집중 모드(방해금지)가 반응하지 않아요",
   "text": "- URL이 오래됐어요(링크나 휴대폰을 바꿨을 때): 설정 → '고급' → '집중 모드'에서 다시 복사해서 단축어 자동화에 다시 붙여 넣어요.\n- 자동화의 'URL 콘텐츠 가져오기'에서 '방법'이 **POST**여야 해요.\n- 자세한 내용은 집중 모드 단축어 ('집중 모드 단축어' 참고) 참고."
  },
  {
   "id": "ko:trouble-10",
   "guide": "trouble",
   "lang": "ko",
   "title": "문제 해결",
   "heading": "♥를 누를 수 없어요",
   "text": "상대가 아직 초대 링크로 참여하지 않았어요. 상대가 참여하면 누를 수 있어요. 상대 초대하기 ('상대 초대하기' 참고) 참고."
  },
  {
   "id": "ko:trouble-11",
   "guide": "trouble",
   "lang": "ko",
   "title": "문제 해결",
   "heading": "시간이 이상해요",
   "text": "- 먼저 설정 → '나'의 시간대가 맞는지 확인해요. 출장 중이라면 출장과 시간대 ('출장과 시간대' 참고) 참고.\n- 위젯의 '지금' 선, ♥, 상태는 iOS가 다시 그려야 바뀌어요. 두 사람의 시계와 카운트다운은 매초 바뀌고 휴대폰 시계와 똑같아요."
  },
  {
   "id": "ko:calendar-1",
   "guide": "calendar",
   "lang": "ko",
   "title": "캘린더 공유: 바쁜 시간 공유하기",
   "heading": "",
   "text": "깨어 있다고 시간이 되는 건 아니에요. 이 기능을 켜면 내 캘린더의 '몇 시부터 몇 시까지 바쁜지'가 상대 타임라인에 **빗금**으로 표시되고,\n'함께하는 시간'도 **둘 다 깨어 있고 둘 다 바쁘지 않은** 때로 바뀌어요."
  },
  {
   "id": "ko:calendar-2",
   "guide": "calendar",
   "lang": "ko",
   "title": "캘린더 공유: 바쁜 시간 공유하기",
   "heading": "상대에게 보이는 것과 안 보이는 것",
   "text": "| 보이는 것 | 안 보이는 것 |\n|---|---|\n| 몇 시부터 몇 시까지 바쁜지(앞뒤로 15분 단위 반올림. 예: 10:07–10:52는 10:00–11:00) | 일정 제목, 위치, 메모, 참석자 |\n| 이름 옆의 '16:00까지 바쁨'(내 현지 시간) | 어느 캘린더인지, 무슨 일정인지 |\n| '캘린더 연결됨' 또는 '캘린더 연결 안 됨' | 내 캘린더가 몇 분 전에 업데이트됐는지(나만 볼 수 있어요. '휴대폰을 얼마나 안 만졌는지'로 읽히지 않도록요) |\n| | '한가함'으로 표시한 일정, 하루 종일 일정 |\n'몇 시부터 몇 시까지'라는 숫자 두 개만 내 휴대폰 밖으로 나가요."
  },
  {
   "id": "ko:calendar-3",
   "guide": "calendar",
   "lang": "ko",
   "title": "캘린더 공유: 바쁜 시간 공유하기",
   "heading": "켜는 방법",
   "text": "1. 사이트 → 설정 → '고급' → '캘린더' → '바쁜 시간 공유'를 켜요.\n2. **홈 화면 위젯을 먼저 설치해야 공유가 시작돼요**: 위젯 설치 ('위젯 설치' 참고)대로 위젯을 설치해요.\n3. **Scriptable에서 '우리의 시간'을 꼭 한 번 직접 실행하세요**. 그래야 iPhone이 캘린더 접근을 물어봐요 → '전체 접근 허용'을 골라요. (위젯이 백그라운드에서 실행될 때는 물어볼 수 없어요. 전에 허용하지 않았다면 문제 해결 ('문제 해결' 참고) 참고.)\n4. 사이트 설정으로 돌아오면, '캘린더'의 '내 캘린더' 칸이 '켜짐, iPhone 위젯의 첫 업로드 대기 중'에서 '공유 중 · 방금 업데이트'로 바뀌어요.\nGoogle, Outlook 캘린더도 iPhone에 추가돼 있으면(iOS 17: '설정' → '캘린더' → '계정', iOS 18: '설정' → '앱' → '캘린더' → '캘린더 계정') 함께 계산돼요.\n**주의: iPhone의 모든 캘린더를 읽어요.** 가족과 공유한 캘린더, 구독한 캘린더(예: 공휴일, 스포츠 경기)도 포함돼요. 다른 사람이 공유한 일정도 내 빗금이 돼요. 빼고 싶다면 iPhone '캘린더' 앱 아래의 '캘린더'에서 그 캘린더의 체크를 해제해요."
  },
  {
   "id": "ko:calendar-4",
   "guide": "calendar",
   "lang": "ko",
   "title": "캘린더 공유: 바쁜 시간 공유하기",
   "heading": "네 가지 상태",
   "text": "나에게 보이는 상태(설정 → '고급' → '캘린더' → '내 캘린더'):\n| 상태 | 뜻 |\n|---|---|\n| 공유 안 함 | 꺼져 있어요. 타임라인에 빗금이 없어요 |\n| 켜짐, iPhone 위젯의 첫 업로드 대기 중 | 켰지만 위젯이 아직 캘린더를 읽지 못했어요(보통 Scriptable에서 아직 직접 실행하지 않은 경우) |\n| 공유 중 · N분 전 업데이트 | 정상적으로 작동 중 |\n| 하루 넘게 업데이트 없음(N일 전), 함께하는 시간 계산에서 일단 제외 | 위젯이 오랫동안 실행되지 않았어요(휴대폰이 꺼졌거나 위젯이 삭제됨) |\n상대에게 보이는 나: '캘린더 연결됨' 또는 '캘린더 연결 안 됨'뿐이고, 몇 분 전인지는 안 보여요.\n캘린더를 연결하지 않은 사람은 이름 옆에 '깨어 있음'이나 '아마 자는 중'만 나와요. 공유를 껐다고 '시간 되는' 것처럼 보이지는 않아요."
  },
  {
   "id": "ko:calendar-5",
   "guide": "calendar",
   "lang": "ko",
   "title": "캘린더 공유: 바쁜 시간 공유하기",
   "heading": "어떤 일정이 '바쁨'으로 쳐지나요",
   "text": "- 시작·종료 시간이 있는 일정 중 '다음으로 표시'가 '바쁨', '미정', '부재 중'이거나 설정 안 된 것 → 쳐요.\n- '다음으로 표시'가 '한가함' → 안 쳐요. **상대에게 보이고 싶지 않은 개인 일정은 '한가함'으로 바꾸면 돼요**(iPhone 캘린더 앱에서 그 일정 열기 → '편집' → '다음으로 표시'). iCloud, Google 일정 중에는 '다음으로 표시'를 바꿀 수 없는 것도 있어요. 그럴 땐 개인 일정을 다른 캘린더로 옮기고, 위 방법으로 체크를 해제하면 돼요.\n- 하루 종일 일정(생일, 공휴일) → 안 쳐요.\n- '캘린더에 추가'로 넣은 '함께하는 시간 · ' 일정 → 안 쳐요."
  },
  {
   "id": "ko:calendar-6",
   "guide": "calendar",
   "lang": "ko",
   "title": "캘린더 공유: 바쁜 시간 공유하기",
   "heading": "얼마나 자주 업데이트되나요",
   "text": "위젯이 다시 그려질 때마다(iOS가 정해요. 보통 5–30분) 앞으로 36시간의 캘린더를 읽어요. 바뀐 게 있거나 마지막 업로드 후 30분이 넘었을 때만 업로드해요.\n갑자기 잡힌 회의는 상대 쪽에 조금 늦게 나타날 수 있어요.\n- 3시간 넘게 업데이트가 없으면: 빗금이 흐려져요(양쪽 다 보여요).\n- 24시간 넘게 업데이트가 없으면: 함께하는 시간 계산에서 일단 빼고, 상태에 '하루 넘게 업데이트 없음'이 나와요."
  },
  {
   "id": "ko:calendar-7",
   "guide": "calendar",
   "lang": "ko",
   "title": "캘린더 공유: 바쁜 시간 공유하기",
   "heading": "끄기",
   "text": "설정에서 스위치를 끄면, 이미 업로드된 바쁜 시간은 바로 지워져요."
  },
  {
   "id": "ko:calendar-8",
   "guide": "calendar",
   "lang": "ko",
   "title": "캘린더 공유: 바쁜 시간 공유하기",
   "heading": "개인정보 안내",
   "text": "공간 링크가 곧 열쇠예요. 링크를 가진 사람은 두 사람의 타임라인을 볼 수 있어요. 링크는 상대에게만 보내고, 공개된 곳에 올리지 마세요. 자세한 내용은 개인정보 ('개인정보' 참고) 참고."
  },
  {
   "id": "ko:focus-1",
   "guide": "focus",
   "lang": "ko",
   "title": "집중 모드 단축어: iPhone '집중 모드'로 상대에게 자동으로 '방해금지' 알리기",
   "heading": "",
   "text": "회의, 수업, 운전 중에 '방해금지'나 '업무' 집중 모드를 켜면, 상대 화면의 내 이름 옆에 남보라색 '방해금지'가 **바로** 나타나요. 끄면 자동으로 돌아와요.\niPhone 기본 앱 '단축어'로 만드는 거라서, 한 번만 설정하면 그다음부터는 전부 자동이에요.\n> 왜 필요할까요: 위젯은 iOS가 다시 그려야 업데이트돼요(몇 분~30분). 단축어는 집중 모드를 바꾸는 순간 바로 보내서 가장 빨라요."
  },
  {
   "id": "ko:focus-2",
   "guide": "focus",
   "lang": "ko",
   "title": "집중 모드 단축어: iPhone '집중 모드'로 상대에게 자동으로 '방해금지' 알리기",
   "heading": "먼저 URL 두 개 받기",
   "text": "사이트 → 설정 → '고급' → '집중 모드' → \"'켜기' URL 복사\"를 눌러요. 조금 뒤 10단계에서 붙여 넣어요. '끄기' URL은 두 번째 자동화를 만들 때 다시 와서 복사해요."
  },
  {
   "id": "ko:focus-3",
   "guide": "focus",
   "lang": "ko",
   "title": "집중 모드 단축어: iPhone '집중 모드'로 상대에게 자동으로 '방해금지' 알리기",
   "heading": "'켤 때' 설정하기",
   "text": "1. '단축어' 앱을 열고 → 아래 '자동화'.\n2. 처음이라면: 화면 가운데 '새로운 자동화'(또는 '개인용 자동화 생성')를 눌러요. 전에 만든 적이 있다면: 오른쪽 위 '＋'.\n3. '집중 모드'를 골라요.\n4. 원하는 모드를 골라요(예: '방해금지 모드'나 '업무').\n5. '켤 때'에 체크해요.\n6. '즉시 실행'을 골라요.\n7. '실행 시 알림'을 꺼요(안 그러면 바꿀 때마다 배너가 떠요) → '다음'.\n8. '새로운 빈 자동화'를 골라요.\n9. 동작 'URL 콘텐츠 가져오기'를 검색해서 눌러 추가해요.\n10. 'URL'을 방금 복사한 '켜기' URL로 바꿔요.\n11. 동작 오른쪽의 화살표(＞)를 눌러 펼치고 → '방법'을 **POST**로 바꿔요. 헤더와 요청 본문은 그대로 두세요.\n12. 오른쪽 위 '완료'."
  },
  {
   "id": "ko:focus-4",
   "guide": "focus",
   "lang": "ko",
   "title": "집중 모드 단축어: iPhone '집중 모드'로 상대에게 자동으로 '방해금지' 알리기",
   "heading": "'끌 때' 설정하기",
   "text": "사이트로 돌아가 \"'끄기' URL 복사\"를 누르고, 위 단계를 반복해요. 5단계에서 '끌 때'에 체크하고, 10단계에서 '끄기' URL을 붙여 넣어요."
  },
  {
   "id": "ko:focus-5",
   "guide": "focus",
   "lang": "ko",
   "title": "집중 모드 단축어: iPhone '집중 모드'로 상대에게 자동으로 '방해금지' 알리기",
   "heading": "잘 되는지 확인하기",
   "text": "방해금지 모드를 잠깐 켜고, 사이트 설정의 '집중 모드'에서 '현재' 칸이 '방해금지 중 · 방금'으로 바뀌는지 봐요. 상대 타임라인의 내 이름 옆에도 '방해금지'가 나타나요."
  },
  {
   "id": "ko:focus-6",
   "guide": "focus",
   "lang": "ko",
   "title": "집중 모드 단축어: iPhone '집중 모드'로 상대에게 자동으로 '방해금지' 알리기",
   "heading": "주의",
   "text": "- '켜짐/꺼짐'만 보내요. 어떤 집중 모드인지, 어디 있는지는 보내지 않아요.\n- 방해금지는 최대 12시간까지만 쳐요. 끄는 걸 잊어도 자동으로 풀려요.\n- 집중 모드마다 자동화를 따로 만들어야 해요('수면'도 치고 싶다면 하나 더 만들어요).\n- URL에는 두 사람 공간의 열쇠가 들어 있어요. 다른 사람과 공유하지 마세요. 링크나 휴대폰을 바꿨다면 URL을 다시 복사해서 자동화를 업데이트해요.\n- 반응이 없나요? 문제 해결 ('문제 해결' 참고) 참고.\n> iOS 버전에 따라 버튼 이름이 조금 다를 수 있어요(예: '즉시 실행'은 iOS 17부터 있고, 그 전 버전에서는 '실행 전에 묻기'를 꺼요)."
  },
  {
   "id": "ko:notify-1",
   "guide": "notify",
   "lang": "ko",
   "title": "알림: 함께하는 시간이 다가올 때, 상대가 ♥를 보낼 때",
   "heading": "",
   "text": "앱이 없어도 알림을 받을 수 있어요. iPhone 홈 화면 위젯(Scriptable)이 iPhone 알림을 예약해 줘요."
  },
  {
   "id": "ko:notify-2",
   "guide": "notify",
   "lang": "ko",
   "title": "알림: 함께하는 시간이 다가올 때, 상대가 ♥를 보낼 때",
   "heading": "어떤 알림이 있나요",
   "text": "| 알림 | 언제 뜨나요 | 정확한가요 |\n|---|---|---|\n| 함께하는 시간 시작 전 | 다음 함께하는 시간이 시작되기 전(정시, 10분 전, 30분 전 중에서 골라요) | **정시**: 미리 예약돼요 |\n| 상대에게서 ♥(스위치에는 상대 이름이 나와요. 예: '지민에게서 ♥') | 상대가 ♥를 눌렀을 때 | 조금 늦어요: 위젯이 다음에 업데이트될 때까지 기다려요 |\n'조금 늦다'는 얼마나일까요: 위젯을 얼마나 자주 업데이트할지는 iPhone이 정해요. 보통 5–30분이에요. 바로 알고 싶다면 사이트를 열면 실시간이에요."
  },
  {
   "id": "ko:notify-3",
   "guide": "notify",
   "lang": "ko",
   "title": "알림: 함께하는 시간이 다가올 때, 상대가 ♥를 보낼 때",
   "heading": "켜는 방법",
   "text": "1. 먼저 위젯 설치 ('위젯 설치' 참고)대로 위젯을 설치해요.\n2. Scriptable을 열고 '우리의 시간'을 눌러 한 번 실행해요. 알림을 허용할지 물어보면 '허용'을 골라요.\n3. 사이트 → 오른쪽 위 톱니바퀴 '설정' → '고급' → '알림' → 원하는 스위치를 켜요. 함께하는 시간은 '정시 / 10분 전 / 30분 전' 중에서 고를 수 있어요.\n4. **Scriptable이 알림을 보낼 수 있는지 확인해요**: iPhone '설정' → '알림' → 'Scriptable' → '알림 허용'을 켜요. (꺼져 있으면 위젯은 그대로 보이지만 알림만 안 떠요.)\n5. 위젯이 다음에 업데이트되면(또는 위젯을 길게 누르고 → '위젯 편집' → 옆의 빈 곳을 누르면 보통 바로 업데이트돼요) 시작돼요."
  },
  {
   "id": "ko:notify-4",
   "guide": "notify",
   "lang": "ko",
   "title": "알림: 함께하는 시간이 다가올 때, 상대가 ♥를 보낼 때",
   "heading": "너무 시끄럽지 않을까요",
   "text": "- **상대**가 한 것만 알려 줘요. 내가 보낸 건 나에게 알리지 않아요.\n- 처음 켰을 때 예전 ♥를 한꺼번에 보내지 않아요. 12시간이 넘은 예전 일도 보내지 않아요.\n- 함께하는 시간은 한 번에 '다음 한 번'만 예약해요. 생활 패턴이나 일정이 바뀌면 다음 위젯 업데이트 때 자동으로 다시 예약돼서, 엉뚱한 시간에 울리지 않아요.\n- 점선 테두리만 있는 시간(둘 다 깨어 있지만 둘 다 일정이 있을 때)에는 함께하는 시간 알림을 보내지 않아요.\n- 알림이 안 떠요? 문제 해결 ('문제 해결' 참고) 참고.\n- 알림을 누르면 사이트가 열려요."
  },
  {
   "id": "ko:notify-5",
   "guide": "notify",
   "lang": "ko",
   "title": "알림: 함께하는 시간이 다가올 때, 상대가 ♥를 보낼 때",
   "heading": "끄기",
   "text": "설정 → 고급 → 알림에서 스위치를 꺼요. 이미 예약된 함께하는 시간 알림은 다음 위젯 업데이트 때 취소돼요.\n> 알림은 **내** iPhone에서 예약돼요. 내가 어떤 알림을 켰는지 상대는 볼 수 없어요."
  }
 ]
};
