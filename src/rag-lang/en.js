// 問問看（RAG）的 en 設定：翻譯分支 i18n-en 填這裡（只改這個檔，不會跟其他語言衝突）。
// SYNONYMS：使用者常用的說法 → 說明書（docs/en/）裡的寫法，關鍵字檢索才對得到；[正規表示式, '補上的字']
// STOP：問句的功能詞（每題都有、不代表在問哪件事），不拿來比對
// KW_MIN：最高分低於這個＝說明書沒寫到（範圍外）；用 npm run rag -- --lang en 的門檻掃描挑
// MSG：伺服器自己回的幾句話（沒填的用繁中）：refusal 拒答、empty 沒寫到、offline／offlineHead prototype 離線回答、see: t => '看〈t〉' 的連結字
export const EN = {
  SYNONYMS: [],
  STOP: [],
  KW_MIN: 2,
  MSG: {},
};
