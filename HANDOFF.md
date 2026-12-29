# HANDOFF：交接與交辦事項（2026-12-28）

先讀 [AGENTS.md](AGENTS.md)（工作規則），再讀這份（現在在哪、接下來做什麼）。架構見 [README.md](README.md)，每版改了什麼見 [CHANGELOG.md](CHANGELOG.md)。

## 現況

- **正式站**：v1.2.0-dev.10，https://couple-timeline.yicheng-self.workers.dev ，2026-12-28 部署，tag `v1.2.0-dev.10`。
- **main**：比正式站多兩個只改文件的 commit（AGENTS.md、wrangler 註解），不用重新部署。
- **測試**：`npm test` 220 個全過；`npx wrangler deploy --dry-run` 只有 ROOM、LIMITER、ASSETS 三個綁定。
- **這兩天做了**（細節見 CHANGELOG）：
  - 四種語言介面與說明書。
  - 小工具底列整排交給 iOS 排版。
  - 問問看（RAG）先不上線。
  - 時間軸光效：小工具上跟著時間前進。
  - 共同時光框改成四角圓角。
  - 截圖式毛玻璃背景，網站有「設定玻璃背景」按鈕可叫起 Scriptable。

## 交辦事項

### 等 Eason（真機才能確認）

| # | 事項 | 為什麼要等 | 拿到後誰做什麼 |
|---|---|---|---|
| E1 | 主畫面長按 → 編輯 →「自訂」→「清透」，截一張小工具 | 決定玻璃要走 iOS 原生路線；模擬器做不出來 | agent 做 A1 |
| E2 | 真機看 dev.10：光的亮頭隔 30–60 分鐘有沒有往右走；底列「還剩 x:xx:xx」有沒有對齊；共同時光框圓角 | dev.7、dev.9、dev.10 都還沒在真機確認過 | 有問題截圖 → agent 修 |
| E3 | 告訴我 iPhone 型號 | 截圖式玻璃的位置表到 iPhone 16 Pro Max 之前；之後的機型設定會失敗 | 需要的話 agent 補位置表 |
| E4 | 確認小工具英日韓的短說法：en「Sleep time / DND / ♥ Night / Together in」、ja「集中モード／いっしょまで／寝る時間」、ko「함께할 때까지／잘 시간」；dev.12 新增：擠不下時「通常在睡」→「睡覺時間」、勿擾的「對方勿擾 · 還剩」 | 為了放得進小工具而縮短，語感要 Eason 拍板 | agent 改 `public/locales/*.json` |
| E5 | 英日韓的 LINE／iOS 按鈕名稱要用真機或母語者核對 | 翻譯時沒辦法看到實際畫面 | agent 改說明書與介面 |
| E6 ✅ | （2026-12-29 Eason：可以用，只是很煩冗 → 走 #14 原生玻璃）真機按一次設定頁的「設定玻璃背景」，看會不會打開 Scriptable、直接進設定 | `scriptable:///run/<名稱>?glass=1` 沒在真機試過 | 不行就改成教學文字 |
| E7 | issue #1（dev.12）真機看：小工具彎月（DrawContext Path）、11pt 日夜標記、琥珀框、光效減法後還有沒有「動感」；一整天要不要改成「對方在上」 | 只在網頁 SVG 與 Scriptable 模擬器驗過；排序習慣要 Eason 拍板 | agent 依回饋微調 |

### agent 可以接著做

| # | 事項 | 前提 | 怎麼做／注意 |
|---|---|---|---|
| A1 | **原生玻璃（不用截圖）** | 要先有 E1 的截圖 | 依截圖分三種情況：①底變玻璃、時間軸還在（變單色）→ 底色不要畫進圖裡（`renderWith` 的 `P.rect(0,0,SIZE.w,SIZE.h)`），改用 `w.backgroundColor`；②整張時間軸不見 → 時間軸改成內容（`addImage`）不放背景，倒數不能再疊在上面，版面要重排；③完全沒變 → 回報 Scriptable 走不通，另找路。每種都要能在一般外觀下看起來不變 |
| A2 | 原生玻璃完成後，截圖式玻璃降為「進階・保留顏色」 | A1 完成 | 設定頁和說明書四種語言都要跟著改 |
| A3 | 說明書的 GIF 做英日韓版 | 無 | `npm run gifs`（`scripts/gen-gifs.mjs`）目前只錄中文介面；錄的時候先設 `localStorage['ourtime:lang']` |
| A4 | 封版 v1.2.0 | E2 沒問題 | 版本號改 `1.2.0`、CHANGELOG、`npm run proto`、快照 `releases/prototype-v1.2.0.html`、tag；**部署要問 Eason** |

### 擱置（Eason 沒說要做之前不要動）

- **問問看（RAG）**：Eason 說現在是固定的罐頭對談、還沒盤點清楚，不推出。要重開前要先決定：
  - held-out 題目從哪來
  - 回答用哪個模型
  - 要不要讓使用者自帶 AI
  - 方法論在 `rag/METHODOLOGY.md`。
- **虛擬女友模式**（TASKS.md 的 todo）：一開始就配一個模擬的另一半。要 Eason 先講清楚規格。

## 驗證怎麼做（給接手的人）

```sh
cd couple-timeline
npm test                 # 220 個；改了程式先 npm run proto，不然 prototype 那個測試會失敗
npm run i18n             # 英日韓要「缺 0、多 0」
node scripts/i18n-widget-check.mjs en   # 小工具字串有沒有被截（ja、ko 也跑）
npx wrangler deploy --dry-run           # 只會有 ROOM、LIMITER、ASSETS
# 部署（Eason 同意後）：
npx wrangler deploy && BASE=https://couple-timeline.yicheng-self.workers.dev node tests/api.smoke.mjs
```

- 小工具畫面用 `tests/scriptable-mock.mjs` 跑 `public/widget/main.js`。
- 想看圖：用沒有 `sheen`／`begin`／`end` 的 svgPainter 跑 `renderWith`，再用 puppeteer-core＋本機 Chrome 截圖。這是小工具的樣子；網頁另外有動畫。
