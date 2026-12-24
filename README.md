# 我們的時間（couple-timeline）

遠距離情侶的雙時區時間軸：兩條並行的 24 小時進度條（各自當地時間、睡眠時段上色），
一條線同時掃過兩條，兩人都醒著的「共同時光」會被框起來並倒數。網站形式，iPhone 用 Safari「加入主畫面」。

## 架構

| 位置 | 內容 |
|---|---|
| `public/` | 靜態網站：`index.html`、`app.js`（同步＋畫面）、`core.mjs`（純函式：時區、睡眠、共同時光、SVG 繪製） |
| `src/worker.js` | Cloudflare Worker：`/api/*` 同步 API；每對情侶一個 Durable Object（SQLite 儲存） |
| `src/state.js` | 房間狀態預設值、欄位驗證、合併（純函式） |
| `public/widget/` | iPhone 主畫面小工具（免費 app Scriptable）：`loader.js` 貼進 Scriptable，每次更新從網站抓 `main.js`＋`core.mjs`＋資料，離線時用快取 |
| `prototype.html` | 自動產生的單檔預覽（`npm run proto`）：跟正式站同一份程式，雙擊用瀏覽器開；兩支手機並排、時間快轉、修正紀錄 |
| `CHANGELOG.md` | 修正紀錄（會顯示在 prototype.html 右側） |

配對方式：建立房間後得到兩條連結 `/?room=<id>&me=0`（自己）與 `&me=1`（對方）。
**連結就是鑰匙**，拿到的人都能看和改，不要公開貼出。房間 id 是 144-bit 亂數。

API：`POST /api/rooms`、`GET /api/rooms/:id`、`PATCH /api/rooms/:id/people/:0|1`、`PATCH /api/rooms/:id/shared`。
前端在畫面可見時每 15 秒拉一次，切回前景時立刻拉。

## 指令

```sh
npm install
npm test          # 單元測試：core / state / widget（Scriptable 模擬器）/ layout（HIG 版面檢查：邊距、字級、重疊、對比）
PREVIEW=out npm test   # 另外把小工具各尺寸畫面輸出到 out/
npm run proto     # 重新產生 prototype.html（改了程式或 CHANGELOG.md 後要跑；npm test 會檢查有沒有跟上）
npm run dev       # 本機 http://localhost:8787
npm run smoke     # 另開終端機，對本機 Worker 跑端對端測試 tests/api.smoke.mjs
npx wrangler login && npm run deploy   # 部署到 Cloudflare（免費方案即可）
```

## 限制

- 主畫面小工具靠 Scriptable，更新頻率由 iOS 決定（幾分鐘到半小時），線不會每秒走；點小工具會開網站看即時的。
- 小工具版型用 Parameter 連結後面加 `&v=B` 或 `&v=C` 切換，預設 A。
- 推播通知沒做；對方更新訊息後，要打開頁面才會看到。
