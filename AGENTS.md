# AGENTS.md：給在這個專案工作的 agent

「我們的時間」：遠距離情侶的雙時區時間軸。架構、API、指令見 [README.md](README.md)；這份只寫**怎麼在這裡工作**。
正式站：https://couple-timeline.yicheng-self.workers.dev（Cloudflare Worker＋Durable Objects；免費方案）。

## 最重要的一條：主畫面小工具才是最終目標

- 畫面上的東西，**網頁做出來不算完成**，要在 iPhone 主畫面小工具（Scriptable）上也成立。
- iOS 小工具的限制，動手前就要先講：
  - 每次只畫一張圖，iOS 大約 5–30 分鐘才重畫一次。
  - 不能播動畫、不能跑 JS；只有 iOS 的計時文字（時鐘、倒數）會每秒跳。
  - 所以「要動的就跟著時間動」：位置、顏色跟著 `t` 算，每次重畫就前進一段（例：光效亮頭跟著現在線，見 `barFxOver`）。
- 驗證要走小工具那條路：
  - `tests/scriptable-mock.mjs` 跑 `public/widget/main.js`。
  - 或用沒有 `sheen`／`begin` 的 painter 跑 `renderWith`。
  - 不能只看網頁或 prototype。
- 版面以中型小工具 338×158pt 為準：
  - 文字守 16pt 邊距；圖形可用 Apple 的 11pt 窄邊距（`tests/layout.test.mjs`）。
  - Eason 對對齊要求「完美無缺」；底列整排交給 iOS stack 排（`footerRow`），不要用估算的字寬。
- 真機上的行為（WebView 模糊、Photos、清透模式、字型）模擬不出來：說清楚哪些沒驗過，請 Eason 截圖。

## 每次改動都要做

1. **CHANGELOG.md**：在最上面加一段，格式「## 日期 · v版本 · 標題」，寫原因（Eason 說了什麼）、改了什麼、測試檔。
2. **版本號**：
   - `package.json` 和 `public/version.mjs` 一起改（`tests/version.test.mjs` 會檢查）。
   - 開發中用 `1.2.0-dev.N`。
3. **`npm run proto`**：
   - 會重新產生 `public/guides.mjs` 和 `prototype.html`，`npm test` 會檢查有沒有跟上。
   - 封版時將 prototype.html 作為 GitHub Release 附件，保留歷史快照。上傳前要取得同意。
4. **新增或改了介面文字**：
   - 原文用繁中、包 `tr()`（模組層常數用 `N_()`）。
   - 跑 `npm run i18n`，把 `public/locales/{en,ja,ko}.json` 補到「缺 0、多 0」。
   - locale 檔用 1 格縮排（`JSON.stringify(d, null, 1)`），不然 diff 會整份重排。
   - 小工具字串改了跑 `node scripts/i18n-widget-check.mjs en|ja|ko` 查截字。
5. **複雜功能**：
   - 附中文說明書 `docs/<名稱>.md`（app 內「使用說明」看得到）。
   - 英日韓版在 `docs/{en,ja,ko}/`，要跟著改。
6. **`npm test` 全過**才算完成。
7. 更新工作區的 `../TASKS.md`（couple-timeline 那一行）。

## 回報給 Eason

- 繁體中文、簡短：先講結果，再講原因。
- 附上實際跑過的指令和測試檔路徑。
- 能出圖就出圖，用 puppeteer-core＋本機 Chrome，截圖放 session 的 scratchpad，給完整絕對路徑。
- 需要他決定的事（刪資源、改 secret、產品方向），放在最後單獨一段、一句問句。
- **先討論、後開 issue**：要開 issue 前，先在對話列草稿和待決事項，Eason 回完才開；issue 裡只寫已定案的範圍（Eason 2026-12-29）。

## 美術、UI／UX、用字的決定（Eason 2026-12-29：他不參與）

- 有設計或用字問題時，找**三位資深美術／UI／UX 總監 agent** 討論，給出方案或答案；再交給**工程師 agent** 寫成開發需求（寫進對應 issue）。
- Eason 只看結果；不要把設計二選一丟回給他。

## 部署（Eason 2026-12-29：直接部署，不用問）

- 測試全過就可以 `npx wrangler deploy`，但**版本號一定要打好**：`package.json`、`public/version.mjs`、CHANGELOG、tag `v<版本>` 一致。部署後要做：
  - 抓 `/version.mjs` 確認版本。剛部署的幾秒可能拿到舊版，帶 `?q=亂數` 再抓幾次。
  - 跑 `BASE=https://couple-timeline.yicheng-self.workers.dev node tests/api.smoke.mjs`（會在正式站開一間測試房間）。
  - 打 tag `v<版本>`、push main 與 tag。
- **有改到畫面的**：把 before／after 截圖放在對應 issue 的 comment 裡，讓人一眼看出差別。圖片放在 `review-assets` 分支（不進 main），comment 用 `https://github.com/YCHung1998/couple-timeline/blob/review-assets/<路徑>?raw=true` 引用。

## 需要 Eason 同意才能做

- **刪 Cloudflare 資源**、改 secret。
- **ANTHROPIC_API_KEY**：Eason 自己跑 `npx wrangler secret put ANTHROPIC_API_KEY`。絕對不要從對話裡拿 key。

## Git

- 遠端：`origin` = GitHub `YCHung1998/couple-timeline`（private）。工作在 `main`，部署時 push main 與 tag；commit 訊息引用 issue（`Refs #N`、修完用 `Fixes #N`）。
- `review-assets` 分支：只放 issue comment 用的截圖，不併回 main。
- **commit 訊息與 issue 標題**用 Conventional Commits 格式（Eason 2026-12-29）：`type(scope): 繁中描述`。
  - type：`feat` 新功能、`fix` 修錯（含破圖、對比、安全漏洞）、`docs` 說明書與文件、`perf` 效能、`refactor` 不改行為的重構、`test` 測試、`ci` CI、`chore` 雜務（repo、release）、`style` 只動格式。
  - scope（選用）：`widget` 小工具、`web` 網頁首頁、`settings` 設定頁、`onboarding` 新手引導、`theme` 風格配色、`brand` icon 與分享預覽、`worker` 伺服器、`sync` 同步、`notify` 通知、`security` 安全、`a11y` 無障礙、`i18n` 多語言、`core` 共用程式、`android`、`repo`。
  - commit 結尾引用 issue：做一部分寫 `Refs #N`、做完寫 `Fixes #N`（push 後 GitHub 會自動關 issue）。
  - 版本 commit：`chore(release): v1.2.0-dev.13`（跟 package.json、version.mjs、CHANGELOG、tag 同一個版本號）。
  - 例：`fix(widget): 大型小工具改成專屬 338×354 版面`＋空一行＋`Fixes #17`。
- **不要加 `Co-Authored-By` 或任何 AI／Claude 署名**，只用 repo 設定的作者。
- 不要 commit `.env`、`.dev.vars`、任何金鑰。
- 這個專案**不走 openspec**。
- 翻譯分支 `i18n`、`i18n-en`、`i18n-ja`、`i18n-ko`、`instruction-agent` 已併入 main，只是保留著。

## 目前的決定（為什麼這樣）

- **問問看（RAG）不上線**：
  - Eason 說現在是固定的罐頭對談、沒盤點清楚，不值得推出。
  - `/api/ask` 只有在 `ASK_ENABLED === 'true'` 時才回應，網頁的問問看框藏起來，`wrangler.jsonc` 沒有 AI／Vectorize 綁定。
  - Vectorize 索引 `couple-guides` 已刪。
  - 程式（`src/rag.js`）、題庫（`rag/questions.mjs`，`npm run rag`）、prototype 的「RAG 研發」分頁留著繼續研究，方法論在 `rag/METHODOLOGY.md`。
- **毛玻璃**：
  - 現有做法是 Scriptable 裡「設定玻璃背景」：截圖 → 裁切 → WebView 模糊 → `core.glassTint`。
  - Eason 覺得太繁冗：換桌布就要重截、還要選大小和位置。不要再推這個做法，只留在設定頁當備案。
  - 下一步研究 iOS 26 主畫面「自訂 → 清透」的原生玻璃，等 Eason 的真機截圖。
  - 卡點：中型小工具的時間軸畫在 `w.backgroundImage`，清透模式可能被系統換掉。
  - iPhone 16 Pro Max 以後的機型，截圖法還不支援。
- **時間軸光效** `barFx`：關／流動（預設）／光劍／極光，網頁和小工具共用同一套 `P.rect` 疊法。網頁另外有 CSS 動畫，小工具跟著時間變。
- **語言**：
  - 介面有繁中、英、日、韓。小工具從複製的連結帶 `&lang=`，沒帶就看 `Device.preferredLanguages()`。
  - RAG 一律用中文說明書檢索。
- **共同時光框**：四角圓角，跟長條圓頭同心（半徑＝長條半高＋間距）；被時間窗切到的那一側往外包住圓頭。

## 程式上容易踩到的

- `public/core.mjs` 由 `core/*.mjs` 依順序合併，請改來源後跑 `npm run core`。
  - 網頁、node 測試、Scriptable 三邊共用，**不能有 import**。
  - 改了對外介面要動 `CORE_API`，也要對 `public/widget/main.js` 的 `NEED_CORE`。
  - 畫圖一律經過 painter 介面（`rect`／`text`／`bar`／`hatch`…）。SVG 和 DrawContext 各有一份，加新的畫法兩邊都要有。
- **小工具更新**：
  - `loader.js` 貼一次就好，會自己更新，每次從網站抓 `main.js`＋`core.mjs`。
  - 改了 `main.js` 不用請使用者重貼，但要等 iOS 重畫。
- **點小工具打開的網址**：
  - 會帶 `sn`（Scriptable 程式名稱）、`glass`；`public/ui/ctx.js` 記到 localStorage 後從網址拿掉。
  - 網頁的「設定玻璃背景」用 `scriptable:///run/<名稱>?glass=1` 叫回 Scriptable。
- **prototype**：
  - Chrome 的語言是 zh-TW；要看其他語言，先設 `localStorage['ourtime:lang']`。
  - 打開時會先播特效，截圖前要等幾秒。
- Python 一律用 uv；zip 用 `bzip`（工作區規則）。

## #8 負載檢查

在 Cloudflare 儀表板查看 Workers 與 Durable Objects 每日請求、運算與資料列寫入，任一達額度 70% 通知 Eason。依 [Workers](https://developers.cloudflare.com/workers/platform/pricing/) 與 [DO](https://developers.cloudflare.com/durable-objects/platform/pricing/) 的免費額度，每日各 10 萬次請求。每對每天 540–1,300 次約可容納 76–185 對，WebSocket 若降到 300 次約 333 對。這是只看請求的估算，寫入、背景排程與運算可能先達上限。
