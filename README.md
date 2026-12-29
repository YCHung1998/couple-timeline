# 我們的時間（couple-timeline）

遠距離情侶的雙時區時間軸：兩條並行的 24 小時進度條（各自當地時間、睡眠時段上色），
一條線同時掃過兩條，兩人都醒著的「共同時光」會被框起來並倒數。網站形式，iPhone 用 Safari「加入主畫面」。

## 架構

| 位置 | 內容 |
|---|---|
| `public/core.mjs` | 純函式（網頁、node --test、iPhone 小工具三邊共用，單一檔案、不能有 import）：時區與日光節約、作息（平日／週末／今晚／上班）、行事曆忙碌、共同時光與倒數、狀態優先順序、通知排程、.ics、widget 版面（SVG／DrawContext painter） |
| `public/app.js` | 網頁前端入口（很小），各部分在 `public/ui/`：`ctx.js`（網址參數、共用狀態、hooks）、`api.js`（同步）、`home.js`（時間軸卡、留言板、接下來的共同時光、圖例、出差提示）、`compose.js`（留言、✦ 特效、♥、長按回應）、`fx.js`（特效、已看到）、`status.js`（一鍵狀態、今晚晚睡）、`settings.js`（兩層設定頁）、`tzsheet.js`（時區選擇）、`onboarding.js`（新手引導）、`help.js`（使用說明）、`timepick.js`（24 小時制時間選擇器）、`a11y.js`（全螢幕頁焦點、提示、轉場） |
| `public/index.html`、`style.css` | 頁面骨架與樣式；`tzpick.mjs`＋`tzdata.mjs`（由 `scripts/gen-tzdata.mjs` 產生）是時區清單、搜尋與國旗 |
| `src/worker.js` | Cloudflare Worker：`/api/*` 同步 API；每對情侶一個 Durable Object `Room`（SQLite 儲存）；`Limiter` Durable Object 限制同一個 IP 一小時最多建 10 個房間 |
| `src/state.js` | 房間狀態預設值、欄位驗證、合併（純函式） |
| `public/widget/` | iPhone 主畫面小工具（免費 app Scriptable）：`loader.js` 貼進 Scriptable，每次更新從網站抓 `main.js`＋`core.mjs`＋資料（內容驗過才存快取，離線或登入頁時用上一組好的）；`main.js` 也負責上傳行事曆忙碌時段（只有開始／結束時間）和排 iPhone 通知（共同時光提醒、對方留言／♥／狀態） |
| `prototype.html` | 自動產生的單檔預覽（`npm run proto`）：跟正式站同一份程式，雙擊用瀏覽器開；兩支手機並排、時間快轉、修正紀錄 |
| `CHANGELOG.md` | 修正紀錄（會顯示在 prototype.html 右側） |
| `releases/` | 每個版本的 prototype 快照（`prototype-v1.0.0.html`、`prototype-v1.1.0-dev.N.html`），雙擊可開、拿來比較 |
| `docs/` | 給使用者的說明書（網頁「設定 → 使用說明」看得到，彼此可以互相連結 `[文字](guide:檔名)`）：[開始使用](docs/開始使用.md)、[小工具安裝](docs/小工具安裝.md)、[留言與特效](docs/留言與特效.md)、[一鍵狀態與想你](docs/一鍵狀態與想你.md)、[作息與上班時間](docs/作息與上班時間.md)、[行事曆分享](docs/行事曆分享.md)、[專注模式捷徑](docs/專注模式捷徑.md)、[通知](docs/通知.md)、[出差與時區](docs/出差與時區.md)、[換手機或連結弄丟](docs/換手機或連結弄丟.md)、[隱私總覽](docs/隱私總覽.md)、[疑難排解](docs/疑難排解.md)；`npm run guides`（`scripts/gen-guides.mjs`）轉成 `public/guides.mjs` |

配對方式：建立房間後得到兩條連結 `/?room=<id>&me=0`（自己）與 `&me=1`（對方）。
**連結就是鑰匙**，拿到的人都能看和改，不要公開貼出。房間 id 是 144-bit 亂數。

API：`POST /api/rooms`、`GET /api/rooms/:id`、`PATCH /api/rooms/:id/people/:0|1`、`PATCH /api/rooms/:id/shared`、
`POST /api/rooms/:id/people/:0|1/focus/on|off`（iOS 捷徑「專注模式」自動化用，不需要 body）。路由在 `src/state.js` 的 `route()`（純函式，有測試）。
前端開啟時以 WebSocket 同步，斷線改為每 15 秒輪詢並退避重連，切回前景時立刻更新。Android 小工具測試見 [評估報告](docs/dev/android-app-report.md)。

## 指令

```sh
npm install
npm test          # 單元測試：core / state / widget（Scriptable 模擬器）/ layout（HIG 版面檢查：邊距、字級、重疊、對比）
PREVIEW=out npm test   # 另外把小工具各尺寸畫面輸出到 out/
npm run guides    # 只重新產生 public/guides.mjs（改了 docs/ 後）
npm run proto     # 重新產生 public/guides.mjs 與 prototype.html（改了程式、docs/ 或 CHANGELOG.md 後要跑；npm test 會檢查有沒有跟上）
                  # 封版後將 prototype.html 附在 GitHub Release
npm run dev       # 本機 http://localhost:8787
npm run smoke     # 另開終端機，對本機 Worker 跑端對端測試 tests/api.smoke.mjs
npx wrangler login && npm run deploy   # 先取得 Eason 核准，再部署到 Cloudflare（免費方案即可）
```

## 跨平台開發

使用 Node.js 22.19 以上，先跑 `npm ci`。Git 會讓文字檔維持 LF。舊工作區若還是 CRLF，請先保存本機修改，再用編輯器轉成 LF。
- `npm run proto`、`npm run i18n` 和 `npm run rag` 都能從專案根目錄直接執行。
- `npm run gifs` 需要安裝 Google Chrome 和可從 PATH 執行的 FFmpeg。Chrome 若裝在其他位置，將環境變數 `CHROME` 設為瀏覽器執行檔的完整路徑。
- `node scripts/gen-tzdata.mjs` 預設讀取專案內的 `scripts/zone.tab`。要更新時，請以 [IANA 的 zone.tab](https://data.iana.org/time-zones/tzdb/zone.tab) 替換該檔再重跑。也可在指令最後指定其他 zone.tab 路徑。

## 限制

- 主畫面小工具靠 Scriptable，更新頻率由 iOS 決定（幾分鐘到半小時），線不會每秒走；點小工具會開網站看即時的。
- 小工具版型用 Parameter 連結後面加 `&v=B` 或 `&v=C` 切換，預設 A。
- 推播通知沒做；對方更新訊息後，要打開頁面才會看到。

### 建置與發佈（#2、#4、#10、#11）

Wrangler 自動執行 npm run build，從 public/ 產生 dist/。問問看預設從建置排除，本機研究需同時開啟建置常數 INCLUDE_RAG 與執行期 ASK_ENABLED，並提供測試綁定。

在 GitHub 設定 staging 與 production 兩個 Environments，各自指定 Eason 為必要審核者，再將 CLOUDFLARE_API_TOKEN、CLOUDFLARE_ACCOUNT_ID 只放入各環境的 Secrets，BASE 設為各站網址（不含尾端斜線）。不要將部署憑證放在整個倉庫共用的 Secrets。沒有審核保護就不要提供部署憑證。測試站使用獨立 Worker 與 Durable Objects。

main 手動執行工作流程部署 staging。正式版先經 Eason 同意再推送與 package.json 版本相符的 v 標籤，通過檢查與環境核准後部署，確認版本並執行煙霧測試。發佈時將 prototype.html 附在對應的 Release。

### 裝置與通知（#6、#8）

Eason 自行在對應環境透過 wrangler secret put 設定 VAPID_PUBLIC_KEY、VAPID_PRIVATE_KEY、VAPID_SUBJECT（聯絡用 mailto 或 https）。缺少任何一項時不顯示網頁推播按鈕。只將公開金鑰交給瀏覽器。綁定憑證與小工具程式不可公開。從舊版升級的 Scriptable 腳本需從綁定裝置再複製一次以帶入憑證。

共用時間與繪圖程式位於 core/。執行 npm run core 依 scripts/gen-core.mjs 的順序合併，用同一份 public/core.mjs 提供給三個執行環境。npm run proto 也會先執行這一步。
