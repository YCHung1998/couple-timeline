# #25 Android 支援評估

2026-12-29。先用 Android Chrome 和現有小工具 App 進行小規模測試。原生 App 只做評估，暫不開發。

## 有多少人可能受益

[StatCounter 台灣行動裝置流量](https://gs.statcounter.com/os-market-share/mobile/taiwan) 2026 年 11 月 Android 47.28%、iOS 52.72%。這是瀏覽流量，沒有直接統計情侶配對。若兩人選擇互相獨立，至少一位用 Android 約 72.2%，一位 Android、一位 iPhone 約 49.9%。同住地區、收入與選機偏好可能讓兩人使用同一系統，跨國情侶更可能與台灣流量不同。請用自願回覆的配對問卷驗證，勿當成實際用戶數。

## 工具、維運與成本

- Android Studio、Kotlin、Pixel 模擬器及實機。以 [Trusted Web Activity](https://developer.chrome.com/docs/android/trusted-web-activity/) 包裝既有網站，Bubblewrap 建立專案，Digital Asset Links 連結網站與簽章。
- [Glance](https://developer.android.com/develop/ui/compose/glance) 或 RemoteViews 顯示時間軸。系統 Chronometer 處理每秒倒數，[WorkManager](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work) 週期工作最短 15 分鐘，省電時可能延後。
- [Play Console 帳號](https://support.google.com/googleplay/android-developer/answer/6112435) 一次 US$25，另需身分驗證。個人帳號須確認[封閉測試要求](https://support.google.com/googleplay/android-developer/answer/14151465)。採 [Play App Signing](https://developer.android.com/studio/publish/app-signing)，備份上傳金鑰。準備資料安全表、隱私權政策、權限說明與刪除流程。
- 粗估工時（規劃假設）外殼與登入交接 3–5 人日、小工具與快取 5–9 人日、行事曆與勿擾 5–10 人日、實機測試與上架 4–8 人日，共 17–32 人日。每年預留 5–10 人日處理目標 SDK、權限及廠牌差異。另計測試機與伺服器產圖 CPU、字型和傳輸費。

## 先驗證現成工具

用測試房間比較 KWGT 等工具的定時重抓、離線顯示、點擊開啟、鎖屏與省電行為。不要把真實房間連結交給第三方轉圖服務。記錄首次安裝步數、是否付費與背景更新間隔。原生 Android 可省額外安裝，使用 CalendarContract 在同意後只同步忙碌區間、監聽勿擾、以系統計時元件顯示倒數。現成工具能否滿足需求仍待真機驗證。

若至少 30 對每週活躍的 Android 情侶中，有 10 對以上因設定困難或缺少同步而放棄，或至少三分之一必須自動同步行事曆，再由 Eason 評估是否投入。這是建議的決策門檻，並非已收集的用戶資料。

## 產圖測試

本機用 npx wrangler dev --env android 啟動獨立環境。第一次建置會從 Google Fonts 取得 [Noto Sans TC 與授權](https://github.com/google/fonts/tree/main/ofl/notosanstc)，確認檔案雜湊後才載入。請使用這個環境新建的測試房間。一般環境只提供 SVG，不載入 resvg 的 Wasm 與字型。

圖片網址為 /api/rooms/房間代碼/widget.png?me=0&v=A&size=medium。me 對應自己的連結，size 可選 small、medium、large。SVG 請把副檔名換成 svg。這個網址與房間連結具有相同風險。僅用測試資料，勿傳給外部產圖、縮網址或快取服務。

在可自行抓取遠端圖片的小工具中，以此網址作為圖片來源，點擊動作設成開啟自己的網頁連結。定時更新後確認圖片時間有變；這是靜態快照，秒數不會跳動。現成 App、字型涵蓋範圍與省電行為待真機確認。初次本機量到約 404 ms，暖機後約 96 ms，是整段 HTTP 耗時，不能推算正式站 CPU。驗證免費方案 10 ms CPU 預算前不在一般環境開啟 PNG。
