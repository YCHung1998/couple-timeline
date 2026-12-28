// 問問看在 en 介面時，伺服器自己回的幾句話（拒答、說明書沒寫到、prototype 的離線回答）。
// 檢索一律用繁中說明書（Eason 2026-12-28：RAG 以中文版為準）；Claude 照中文段落、用使用者的語言回答。
export const EN = {
  MSG: {
    refusal: 'I can’t answer that one. Try “Troubleshooting”, or just ask your partner.',
    empty: 'The guides don’t cover that. Try “Troubleshooting”, or just ask your partner.',
    offline: '(The prototype doesn’t actually ask Claude) The guides don’t cover that. I can only help with how to use “Our Time”; try “Troubleshooting”, or just ask your partner.',
    offlineHead: '(The prototype doesn’t actually ask Claude; here’s the most relevant part of the Chinese guides)',
    see: t => `See “${t}”`,
  },
};
