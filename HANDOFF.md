# 等 Eason 確認

[完整需求](https://github.com/YCHung1998/couple-timeline/issues) · [開發流程](AGENTS.md)

### 等 Eason（真機才能確認）

| # | 事項 | 為什麼要等 | 拿到後誰做什麼 |
|---|---|---|---|
| E1 | 主畫面長按 → 編輯 →「自訂」→「清透」，截一張小工具 | 決定玻璃要走 iOS 原生路線；模擬器做不出來 | 見 #14 |
| E2 | 真機看 dev.10：光的亮頭隔 30–60 分鐘有沒有往右走；底列「還剩 x:xx:xx」有沒有對齊；共同時光框圓角 | dev.7、dev.9、dev.10 都還沒在真機確認過 | 有問題截圖 → agent 修 |
| E3 | 告訴我 iPhone 型號 | 截圖式玻璃的位置表到 iPhone 16 Pro Max 之前；之後的機型設定會失敗 | 需要的話 agent 補位置表 |
| E4 | 確認小工具英日韓的短說法：en「Sleep time / DND / ♥ Night / Together in」、ja「集中モード／いっしょまで／寝る時間」、ko「함께할 때까지／잘 시간」；dev.12 新增：擠不下時「通常在睡」→「睡覺時間」、勿擾的「對方勿擾 · 還剩」 | 為了放得進小工具而縮短，語感要 Eason 拍板 | agent 改 `public/locales/*.json` |
| E5 | 英日韓的 LINE／iOS 按鈕名稱要用真機或母語者核對 | 翻譯時沒辦法看到實際畫面 | agent 改說明書與介面 |
| E6 ✅ | （2026-12-29 Eason：可以用，只是很煩冗 → 走 #14 原生玻璃）真機按一次設定頁的「設定玻璃背景」，看會不會打開 Scriptable、直接進設定 | `scriptable:///run/<名稱>?glass=1` 沒在真機試過 | 不行就改成教學文字 |
| E7 | issue #1（dev.12）真機看：小工具彎月（DrawContext Path）、11pt 日夜標記、琥珀框、光效減法後還有沒有「動感」；一整天要不要改成「對方在上」 | 只在網頁 SVG 與 Scriptable 模擬器驗過；排序習慣要 Eason 拍板 | agent 依回饋微調 |

原生玻璃與備案見 [#14](https://github.com/YCHung1998/couple-timeline/issues/14)，語言審稿與動畫見 [#16](https://github.com/YCHung1998/couple-timeline/issues/16)。E2 確認後才討論封版。
