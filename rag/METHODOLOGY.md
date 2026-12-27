# RAG 方法論：我們照什麼做、為什麼

> 範圍：`src/rag.js`（線上檢索＋回答）、`scripts/gen-guides.mjs`（切段）、`rag/questions.mjs`＋`rag/eval.mjs`（離線評分）。
> 查證日：2026-12-28。文中每個數字都附了出處連結；查不到原文的標「未查證」。
> 本文引用的評分數字來自目前的 `rag/report.json`，可以自己重跑：`cd couple-timeline && npm run rag`（測試：`node --test tests/rag-eval.test.mjs`）。

---

## 0. 一頁摘要（給非技術讀者）

**RAG 是什麼**：模型回答前，先到「說明書」裡找出相關的幾段，叫模型只照這幾段回答。這樣答案有根據、說明書改了就跟著改，不必重新訓練模型。這個做法最早由 Lewis 等人在 NeurIPS 2020 提出（[Lewis et al. 2020](https://arxiv.org/abs/2005.11401)）。

**我們照哪個框架做**：Gao 等人的 RAG 綜述把做法分成三代：Naive（最基本）、Advanced（加強檢索）、Modular（可拆換模組）（[Gao et al. 2023/2024](https://arxiv.org/abs/2312.10997)）。我們是「Advanced RAG 的輕量版」，具體照兩份業界一手報告：
- Anthropic〈Contextual Retrieval〉：每段前面加上下文說明，再做向量＋BM25 混合檢索（[Anthropic 2024](https://www.anthropic.com/news/contextual-retrieval)）。
- Microsoft Azure AI Search 的實測：混合檢索比只用向量好，再加重排序更好（[Berntson 2023](https://techcommunity.microsoft.com/t5/azure-ai-foundry-blog/azure-ai-search-outperforming-vector-search-with-hybrid/ba-p/3929167)）。

**評分照什麼做**：資訊檢索界的 Cranfield／TREC 傳統，也就是「一組題目＋每題的正確答案位置＋固定指標」（[Voorhees 2001](https://www.nist.gov/publications/philosophy-information-retrieval-evaluation-0)）。

**目前做到哪**：14 份說明書切成 73 段。題庫 89 題（範圍內 79、範圍外 10）。關鍵字檢索 Hit@5 = 98.7%、MRR = 0.835。範圍外題目擋下 90%，正常題目誤擋 0%。73 段裡有 95.9% 至少被一題問到。

**差在哪（誠實版）**：
1. 同義詞表和門檻都是用同一份題庫調出來的，沒有另外留一份沒看過的題目驗證，所以上面的分數**偏樂觀**。
2. 只量了關鍵字檢索。真正上線的向量檢索，以及 Claude 的回答品質，都還沒量。
3. 「範圍外拒答」量的是 prototype 離線路徑的門檻。線上版其實沒有門檻，是靠 system prompt 叫 Claude 說「說明書沒寫到」。兩者不是同一件事。
4. 說明書總共約 1.3 萬字，很小。Anthropic 建議知識庫小於 20 萬 tokens 時，可以考慮直接整份放進 prompt（[Anthropic 2024](https://www.anthropic.com/news/contextual-retrieval)）。我們還沒拿這個最簡單的做法來比較。

---

## 1. RAG 要做什麼＋我們效仿的框架

### 1.1 RAG 的原始定義：Lewis et al. 2020
- **是什麼**：把模型自己記住的知識（參數記憶），和可以查的文件索引（非參數記憶）結合起來。論文在三個開放領域問答任務拿到當時最佳，產生的文字也比只靠模型記憶「更具體、更多樣、更符合事實」（[arXiv:2005.11401](https://arxiv.org/abs/2005.11401)）。
- **權威性**：NeurIPS 2020 接受的論文（arXiv 頁面註明），是 RAG 這個名稱的出處。
- **我們怎麼效仿**：不訓練模型，答案只從說明書段落來（`SYSTEM` 規則 1）。說明書改了，`RAG_VERSION` 就會變，Worker 會自動重建向量索引（`ensureIndex`）。這正是「知識放在外面、可以更新」的核心好處。
- **跟原論文的差別**：原論文的檢索器和生成器是一起訓練的。我們是「現成 embedding 模型＋現成 LLM」直接組起來，業界多數做法也是這樣。

### 1.2 三代框架：Gao et al. 綜述
- **是什麼**：把 RAG 分成 Naive／Advanced／Modular 三代，並拆成「檢索、生成、增強」三塊來談，也整理了評測框架與 benchmark（[arXiv:2312.10997](https://arxiv.org/abs/2312.10997)，v5 2024-03）。
- **我們在哪一代**：Naive RAG 是「切段 → 向量 → 取前 k 段」。我們多做了三件事：混合檢索、改寫查詢（同義詞擴充）、意圖路由（Android 規則）。這些都是綜述歸在 Advanced 的「檢索前／檢索後」強化手法。
- **還沒做**：重排序（rerank）、檢索後壓縮、依問題類型分流到不同流程（Modular）。

### 1.3 混合檢索的兩條腿

**(a) 關鍵字：BM25／機率相關性框架**
- **是什麼**：Robertson & Zaragoza 的專著，是 BM25 公式的正式理論依據（[FnTIR 3(4), 2009](https://nowpublishers.com/article/Details/INR-019)）。
- **為什麼要有關鍵字這條腿**：BEIR 用 18 個資料集做跨領域測試，結論是 BM25 是「穩健的 baseline」，很多向量模型換了領域就輸給它（[Thakur et al., NeurIPS 2021 Datasets & Benchmarks](https://arxiv.org/abs/2104.08663)）。
- **我們的做法**：中文按「相鄰兩字（bigram）」切詞 × IDF 加權，標題裡的詞算兩倍，長段落用 `長度^0.25` 打折。
- **偏離之處**：這只是「BM25 風格」，不是 BM25 本身。沒有詞頻飽和參數 k1，長度正規化也是自己定的指數，不是 BM25 的 b 參數。

**(b) 向量：DPR → BGE-M3**
- **是什麼**：DPR 證明「把問題和段落都轉成向量」做檢索，前 20 段的命中率比 Lucene-BM25 高出 9%–19%（絕對值）（[Karpukhin et al., EMNLP 2020](https://arxiv.org/abs/2004.04906)）。
- **我們用的模型**：BGE-M3，支援 100 多種語言，輸入最長 8192 tokens（[Chen et al., Findings of ACL 2024](https://aclanthology.org/2024.findings-acl.137/)）。dense 向量是 1024 維（[模型卡](https://huggingface.co/BAAI/bge-m3)）。透過 Workers AI 呼叫（[Cloudflare 模型頁](https://developers.cloudflare.com/workers-ai/models/bge-m3/)），存在 Vectorize，用 cosine 比距離（[Vectorize 建索引](https://developers.cloudflare.com/vectorize/best-practices/create-indexes/)）。
- **為什麼選它**：要支援中文；Cloudflare 上就有，不必另外架服務。
- **沒用到的部分**：BGE-M3 本身也能輸出 sparse（詞彙）分數，但 Workers AI 這邊我們只拿 dense 向量。

**(c) 兩條腿怎麼合併：RRF**
- **是什麼**：Reciprocal Rank Fusion，分數 = Σ 1/(k + 名次)，k = 60。論文說 k = 60 是在試驗階段定下來的，「接近最佳，但選多少影響不大」。用 TREC 資料實驗，合併後比任何單一系統都好（[Cormack, Clarke & Büttcher, SIGIR 2009](https://doi.org/10.1145/1571941.1572114)）。Azure AI Search 的混合檢索也是用 RRF 合併（[Azure 文件](https://learn.microsoft.com/azure/search/hybrid-search-overview)）。
- **我們的偏離**：沒有用 RRF。我們是「向量前 4 段排前面，再補關鍵字前 2 段，去掉重複，最多 5 段」。因為最後 5 段會整包交給 Claude，排序影響不大，但這是一個可以量化比較的改進點。

### 1.4 業界一手報告（我們最直接的範本）

**Anthropic〈Introducing Contextual Retrieval〉（2024-09-19）**（[原文](https://www.anthropic.com/news/contextual-retrieval)）
- **做法**：每段前面加一段 50–100 tokens 的上下文說明，再分別做 embedding 和 BM25。
- **成效**（指標是「前 20 段沒找到正確段落的比例」，即 1 − recall@20，基準是 5.7%）：

  | 做法 | 失敗率 | 降低幅度 |
  |---|---|---|
  | 只加上下文 embedding | 3.7% | −35% |
  | 再加上下文 BM25 | 2.9% | −49% |
  | 再加重排序 | 1.9% | −67% |

- **我們怎麼效仿**：每段開頭固定加「說明書標題 › 小標」（`embedText`）。這是便宜的規則版上下文，沒有用 LLM 生成。我們也做了混合檢索。
- **還沒做**：用 LLM 生成上下文、重排序。原文也建議：知識庫小於 20 萬 tokens 時，可以直接整份放進 prompt，並搭配 prompt caching。

**Microsoft Azure AI Search 實測（Berntson, 2023-09-18）**（[原文](https://techcommunity.microsoft.com/t5/azure-ai-foundry-blog/azure-ai-search-outperforming-vector-search-with-hybrid/ba-p/3929167)）
- **客戶資料集 NDCG@3**：關鍵字 40.6，向量 43.8，混合 48.4，混合＋語意重排序 60.1。
- **切段**：512 tokens 一段、重疊 25% 的 Recall@50 最好。
- **我們怎麼效仿**：同樣是「混合優於單一方法」的路線。我們的段落比較短：≤650 字，照 `##`／`###` 小標切，不重疊。小標本身就是語意邊界，疑難排解一題剛好一段。

**LinkedIn 客服 RAG＋知識圖譜（SIGIR 2024）**（[Xu et al., arXiv:2404.17723](https://arxiv.org/abs/2404.17723)，DOI 10.1145/3626772.3661370）
- **成效**：MRR 比 baseline 高 77.6%，BLEU 高 0.32。在 LinkedIn 客服團隊上線約半年，每張單的處理時間中位數降低 28.6%。
- **對我們的啟示**：它離線也用 MRR 評分（跟我們一樣），但更重要的是同時追**上線後的業務指標**。我們目前完全沒有線上指標。

### 1.5 範圍外拒答：SQuAD 2.0
- **是什麼**：SQuAD 2.0 在原資料上加了 5 萬多題「無解題」，由人刻意寫得跟有解的題目很像。強模型在 SQuAD 1.1 拿 86% F1，到 2.0 只剩 66%（[Rajpurkar et al., ACL 2018](https://arxiv.org/abs/1806.03822)）。
- **我們怎麼效仿**：題庫放了 10 題範圍外（`oos`），同時量兩個數字：「擋下範圍外」和「誤擋正常題」，並做門檻掃描。
- **偏離**：只有 10 題，而且多半不像 SQuAD 2.0 那樣刻意寫得跟正常題很像。另外，門檻只用在離線路徑（見 §0 第 3 點）。

### 1.6 RAG 評測的前沿：TREC 2024 RAG Track
- **是什麼**：NIST 主辦，分 retrieval、augmented generation、generation 三個任務（[NIST 頁面](https://pages.nist.gov/trec-browser/trec33/rag/overview)）。
- **評法**：用「nugget（答案要點）」評分。先列出一題的答案該包含哪些要點，再逐一檢查回答有沒有涵蓋。LLM 自動評分在 21 題、45 個系統上，和人工評分高度相關（[Pradeep et al., arXiv:2411.09607](https://arxiv.org/abs/2411.09607)）。
- **對我們的啟示**：之後要評 Claude 的回答時，可以把每題的「答案要點」寫進題庫。

---

## 2. 工具與維護

### 2.1 工具一覽（只寫能從官方文件確認的）

| 工具 | 是什麼 | 跟我們的關係 |
|---|---|---|
| **LangChain.js** | 有 `@langchain/cloudflare` 套件，支援在 Worker 裡用 Vectorize 和 Workers AI embeddings（[文件](https://docs.langchain.com/oss/javascript/integrations/vectorstores/cloudflare_vectorize)） | 可以換，但我們的檢索只有約 170 行，換了只是多一層抽象，還要跟著它的版本升級 |
| **LangSmith** | dataset、experiment、三種評分器（程式、人、LLM 當評審），分離線與線上評測，有 Python 和 TypeScript SDK（[文件](https://docs.langchain.com/langsmith/evaluation-concepts)） | 概念跟我們一致（題庫＝dataset，`npm run rag`＝experiment）。缺點是 SaaS，使用者提問會送到第三方 |
| **Ragas** | 原論文是 EACL 2024 Demo（[Es et al.](https://aclanthology.org/2024.eacl-demo.16/)）。指標有 Faithfulness（回答裡有幾成說法能在段落中找到根據）、Context Precision／Recall、Response Relevancy 等（[指標](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/)、[Faithfulness](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/)）。可以依 persona 自動生成題目（[persona](https://docs.ragas.io/en/stable/howtos/customizations/testgenerator/_persona_generator/)） | 最適合補「回答品質」這塊。官方文件只看到 Python 版 |
| **ARES** | 用合成資料微調小型評審模型，只需要幾百筆人工標註，再用 PPI 校正誤差（[Saad-Falcon et al., NAACL 2024](https://arxiv.org/abs/2311.09476)） | 對我們的規模太重，知道有這個方法就好 |
| **LlamaIndex** | 有 `RetrieverEvaluator`（hit_rate、mrr）、`FaithfulnessEvaluator` 等（[文件](https://developers.llamaindex.ai/python/framework/module_guides/evaluating/)） | 檢索指標跟我們自己寫的一樣，沒有非換不可的理由 |
| **Langfuse** | 開源，`ee/` 以外都是 MIT 授權，可自己架。有追蹤（基於 OpenTelemetry）、dataset、LLM 評審，有 JS SDK（[GitHub](https://github.com/langfuse/langfuse)、[文件](https://langfuse.com/docs)） | 線上追蹤的首選：資料可以留在自己手上 |
| **Arize Phoenix** | 追蹤＋評測，授權是 Elastic License 2.0，不是 OSI 認可的開源授權（[GitHub](https://github.com/arize-ai/phoenix)） | 可以用，但授權比 Langfuse 嚴 |

### 2.2 誠實比較

**現在 vanilla JS 的好處**
- 0 依賴，Worker 冷啟動小。
- 評分不呼叫模型，每次結果一樣、不花錢、跑得快，可以放進 `node --test`。
- prototype 和線上共用同一份 `rag.js`。

**壞處**
- 回答品質、向量檢索、線上行為都沒量。
- 沒有追蹤紀錄，出錯時看不到「當時拿了哪幾段、Claude 回了什麼」。
- 指標都是自己實作，沒有社群驗證過的現成實作可以對照。

### 2.3 建議
1. **線上（runtime）留在 Worker 的 JS**，不引入 LangChain.js。理由是規模小、Cloudflare 原生 binding 已經夠用，多一層框架換不到新能力。
2. **評測分兩層**：
   - 檢索層：維持現在的 `node rag/eval.mjs`，便宜、可以每次 commit 都跑。另外補一支「部署後」腳本，打真的 Vectorize 量向量檢索和混合檢索。
   - 回答層：新增 Python 評測（用 **uv** 管理：`pyproject.toml`＋`uv.lock`、`uv run`），用 Ragas 量 Faithfulness 和 Response Relevancy。評審模型盡量跟答題模型不同，這是 Anthropic 評測文件的建議（[Anthropic docs](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)）。
3. **追蹤**：要做就選 Langfuse（MIT、可自架），而且預設只記 chunk id、分數、是否拒答，不記問題原文（見 §3.3 隱私）。
4. **先做一個便宜的對照**：把 14 份說明書整份塞進 prompt（約 1.3 萬字），跟 RAG 比回答品質。如果整份塞的效果不輸，RAG 的檢索層就主要只是省 token 的工具。

### 2.4 維護流程（說明書改 → 上線）
1. 改 `docs/*.md`。
2. `node scripts/gen-guides.mjs` 重新切段。`RAG_VERSION` 會變，Worker 第一次被呼叫時自動重建 Vectorize 索引。
3. `npm run rag`：小標改名、題庫對不到段落時，`tests/rag-eval.test.mjs` 會直接失敗。
4. **門檻（建議新增）**：Hit@5、範圍外拒答、誤拒都不能比上一版差；新增的段落要補題目，涵蓋率不能下降。這相當於 LangSmith 說的 regression test（[文件](https://docs.langchain.com/langsmith/evaluation-concepts)）。
5. 部署後跑向量檢索評測（建議新增）。
6. 每月看一次線上拒答和「說明書沒寫到」的比例（建議新增）。

---

## 3. 量測指標

### 3.1 指標表

| 指標 | 定義 | 出處 | 我們量了嗎 | 下一步 |
|---|---|---|---|---|
| Hit@k（k = 1、3、5） | 正確段落有沒有排進前 k 名 | Recall@k 的單一答案版；LlamaIndex 叫 hit_rate（[文件](https://developers.llamaindex.ai/python/framework/module_guides/evaluating/)） | ✅ 關鍵字：Hit@1 73.4%、Hit@3 89.9%、Hit@5 98.7% | 補量向量、混合 |
| MRR | 第一個正確結果名次的倒數，再取平均 | TREC-8 QA Track（[Voorhees](https://www.nist.gov/publications/trec-8-question-answering-track-report)） | ✅ 0.835 | 同上 |
| nDCG | 有分等級的相關性，越前面的結果權重越高 | [Järvelin & Kekäläinen, ACM TOIS 2002](https://doi.org/10.1145/582415.582418) | ❌ | 我們的標註只有「對／不對」，Hit/MRR 就夠。改成分級標註後再考慮 |
| Recall@20 失敗率 | 前 20 段都沒找到的比例 | [Anthropic 2024](https://www.anthropic.com/news/contextual-retrieval) | ≈ 1 − Hit@5（我們只取 5 段） | — |
| 範圍外拒答率／誤拒率 | 無解題擋下的比例／正常題被擋的比例 | 精神同 [SQuAD 2.0](https://arxiv.org/abs/1806.03822) | ✅ 90%／0%（門檻 2，掃描 0.4–3） | 改成量線上 Claude 的實際回答 |
| 段落涵蓋率 | 至少被一題問到的段落比例 | 自訂（Cranfield 精神：題目要涵蓋整個文件集） | ✅ 95.9%（3 段沒人問到） | 補題 |
| Faithfulness | 回答裡的說法有幾成能在段落中找到根據 | [Ragas](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/)、[ARES](https://arxiv.org/abs/2311.09476) | ❌ | Python＋Ragas |
| Answer／Response Relevancy | 回答有沒有切題 | 同上 | ❌ | 同上 |
| Nugget 涵蓋 | 回答涵蓋了幾個答案要點 | [TREC 2024 RAG](https://arxiv.org/abs/2411.09607) | ❌ | 題庫加 `nuggets` 欄位 |
| 連結正確 | 有沒有附對 `go:` 按鈕 | 自訂（題庫已有 `go` 欄位） | ❌（已標、未量） | 用程式比對（不用 LLM） |
| 業務指標 | 問完有沒有點「帶我去」、會不會重問 | [LinkedIn 案例](https://arxiv.org/abs/2404.17723) | ❌ | 匿名計數 |

### 3.2 題目的重要性與涵蓋怎麼決定

**1. 照真實分佈出題**
- Anthropic 評測文件：評測要「反映真實任務的分佈」，也別忘了邊界情況，例如不相關的輸入、太長的輸入（[Anthropic docs](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)）。
- 同一份文件也說：題目多、評分自動但訊號稍弱，勝過題目少、全部人工細評。
- 我們用 5 種 persona 手寫題目。這是「分類法（taxonomy）設計」，能確保每一類都有題目，但各類的比例是我們猜的，不一定是真實比例。

**2. 從真實提問日誌取樣（業界標準做法）**
- MS MARCO 的 100 萬多題是從 Bing 搜尋日誌取樣、匿名化的真實問題（[Bajaj et al. 2016](https://arxiv.org/abs/1611.09268)）。
- TREC-8 QA 的題目來源之一是 FAQ Finder 系統的提問紀錄（[NIST 檢索結果摘要](https://www.nist.gov/publications/trec-8-question-answering-track-report)，細節未逐字查證）。
- 建議：上線後先只記匿名的「問題類別＋有沒有拒答」。要收原文的話，先在畫面上告知使用者、只留一段固定期間、人工去除個資後才放進題庫。我們的 system prompt 已經叫模型不要索取連結或號碼，日誌也應該用同樣的標準。

**3. 加權方式**
- 建議每題加 `weight = 頻率 × 嚴重度`。頻率等有日誌後再填，沒日誌前先設 1。
- 嚴重度：答錯會讓人做錯設定（例如複製錯連結、Android 以為能用）→ 3；只是解釋名詞 → 1。
- 報表同時列「未加權」和「加權」兩種分數。
- 這是工程判斷，我們沒找到專門規範這種權重的論文，所以不宣稱有學術出處。

**4. Held-out split（最該先補的一項）**
- 同義詞和門檻 `KW_MIN = 2` 都是看著這 89 題調的。
- ImageNet 重新蒐集一份新測試集後，模型準確率掉了 11%–14%（[Recht et al., ICML 2019](https://proceedings.mlr.press/v97/recht19a.html)）。這說明「在同一份測試集上反覆評分」得到的數字，會比遇到新資料時好看。
- 建議：
  - 再寫 30 題以上、調參時**不准看**的 held-out 題（最好請沒看過說明書的人寫）。
  - 每次只在要發版時跑一次 held-out 題。
  - held-out 題裡的範圍外題目至少 20 題，並刻意寫得像正常題（SQuAD 2.0 的做法）。

**5. Cranfield 的限制要記得**：題庫標註一定不完整，可能有其他段落也答得出來卻沒被標成正確答案。這類評分適合「比較兩個版本」，不適合當成絕對分數（[Voorhees 2001](https://www.nist.gov/publications/philosophy-information-retrieval-evaluation-0)）。我們的 `expect` 允許多個正確段落，就是在降低這個問題。

---

## 4. 對照表

| 我們的設計 | 出處 | 狀態 |
|---|---|---|
| 只照說明書回答、說明書改了索引自動更新 | [Lewis 2020](https://arxiv.org/abs/2005.11401) | 已做 |
| Advanced RAG（查詢擴充、路由） | [Gao 2024](https://arxiv.org/abs/2312.10997) | 部分（沒有 rerank） |
| 照小標切段、≤650 字 | [Azure 2023](https://techcommunity.microsoft.com/t5/azure-ai-foundry-blog/azure-ai-search-outperforming-vector-search-with-hybrid/ba-p/3929167)（切段有幫助；他們的最佳設定是 512 tokens＋重疊） | 已做（沒有重疊、沒有量過段落大小的影響） |
| 每段前加「標題 › 小標」 | [Anthropic 2024](https://www.anthropic.com/news/contextual-retrieval) | 部分（規則式，不是 LLM 生成） |
| bigram × IDF 關鍵字檢索 | [BM25](https://nowpublishers.com/article/Details/INR-019)、[BEIR](https://arxiv.org/abs/2104.08663) | 部分（不是正統 BM25） |
| BGE-M3 向量＋Vectorize cosine | [DPR](https://arxiv.org/abs/2004.04906)、[M3](https://aclanthology.org/2024.findings-acl.137/) | 已做（尚未評測） |
| 向量 4＋關鍵字 2 合併 | [RRF](https://doi.org/10.1145/1571941.1572114) | 偏離（用聯集，不是 RRF） |
| 重排序 | Anthropic、Azure | 未做 |
| 小知識庫整份放進 prompt 的對照 | [Anthropic 2024](https://www.anthropic.com/news/contextual-retrieval) | 未做 |
| 題庫＋相關性標註＋Hit/MRR | [Cranfield/TREC](https://www.nist.gov/publications/philosophy-information-retrieval-evaluation-0)、[TREC-8 QA](https://www.nist.gov/publications/trec-8-question-answering-track-report) | 已做 |
| 範圍外拒答＋門檻掃描 | [SQuAD 2.0](https://arxiv.org/abs/1806.03822) | 部分（只量離線路徑，10 題） |
| persona 分類出題 | [Ragas persona](https://docs.ragas.io/en/stable/howtos/customizations/testgenerator/_persona_generator/)、[Anthropic docs](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests) | 已做（手寫） |
| held-out 題 | [Recht 2019](https://proceedings.mlr.press/v97/recht19a.html) | 未做 |
| 回答品質（Faithfulness 等） | [Ragas](https://aclanthology.org/2024.eacl-demo.16/)、[ARES](https://arxiv.org/abs/2311.09476)、[TREC RAG](https://arxiv.org/abs/2411.09607) | 未做 |
| 線上追蹤與業務指標 | [Langfuse](https://github.com/langfuse/langfuse)、[LinkedIn](https://arxiv.org/abs/2404.17723) | 未做 |
| 連結白名單（`go:`／`guide:`） | 自訂的安全措施 | 已做 |

---

## 5. 參考文獻

1. Lewis, P., et al. (2020). Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks. *NeurIPS 2020*. https://arxiv.org/abs/2005.11401
2. Gao, Y., et al. (2023, v5 2024). Retrieval-Augmented Generation for Large Language Models: A Survey. https://arxiv.org/abs/2312.10997
3. Robertson, S., & Zaragoza, H. (2009). The Probabilistic Relevance Framework: BM25 and Beyond. *Foundations and Trends in IR*, 3(4), 333–389. https://nowpublishers.com/article/Details/INR-019
4. Karpukhin, V., et al. (2020). Dense Passage Retrieval for Open-Domain Question Answering. *EMNLP 2020*. https://arxiv.org/abs/2004.04906
5. Thakur, N., et al. (2021). BEIR: A Heterogenous Benchmark for Zero-shot Evaluation of IR Models. *NeurIPS 2021 Datasets & Benchmarks*. https://arxiv.org/abs/2104.08663
6. Cormack, G. V., Clarke, C. L. A., & Büttcher, S. (2009). Reciprocal Rank Fusion Outperforms Condorcet and Individual Rank Learning Methods. *SIGIR 2009*, 758–759. https://doi.org/10.1145/1571941.1572114
7. Chen, J., et al. (2024). M3-Embedding: Multi-Linguality, Multi-Functionality, Multi-Granularity Text Embeddings Through Self-Knowledge Distillation. *Findings of ACL 2024*. https://aclanthology.org/2024.findings-acl.137/
8. Anthropic (2024-09-19). Introducing Contextual Retrieval. https://www.anthropic.com/news/contextual-retrieval
9. Berntson, A. (2023-09-18). Azure AI Search: Outperforming vector search with hybrid retrieval and ranking capabilities. Microsoft Tech Community. https://techcommunity.microsoft.com/t5/azure-ai-foundry-blog/azure-ai-search-outperforming-vector-search-with-hybrid/ba-p/3929167
10. Xu, Z., et al. (2024). Retrieval-Augmented Generation with Knowledge Graphs for Customer Service Question Answering. *SIGIR 2024*. https://arxiv.org/abs/2404.17723
11. Rajpurkar, P., Jia, R., & Liang, P. (2018). Know What You Don't Know: Unanswerable Questions for SQuAD. *ACL 2018*. https://arxiv.org/abs/1806.03822
12. Voorhees, E. M. (2000). The TREC-8 Question Answering Track Report. *TREC-8*. https://www.nist.gov/publications/trec-8-question-answering-track-report
13. Voorhees, E. M. (2002). The Philosophy of Information Retrieval Evaluation. *CLEF 2001*, LNCS 2406. https://www.nist.gov/publications/philosophy-information-retrieval-evaluation-0
14. Järvelin, K., & Kekäläinen, J. (2002). Cumulated Gain-Based Evaluation of IR Techniques. *ACM TOIS*, 20(4), 422–446. https://doi.org/10.1145/582415.582418
15. Pradeep, R., et al. (2024). Initial Nugget Evaluation Results for the TREC 2024 RAG Track with the AutoNuggetizer Framework. https://arxiv.org/abs/2411.09607 ；Track 頁面：https://pages.nist.gov/trec-browser/trec33/rag/overview
16. Es, S., James, J., Espinosa-Anke, L., & Schockaert, S. (2024). RAGAs: Automated Evaluation of Retrieval Augmented Generation. *EACL 2024 System Demonstrations*. https://aclanthology.org/2024.eacl-demo.16/
17. Saad-Falcon, J., Khattab, O., Potts, C., & Zaharia, M. (2024). ARES: An Automated Evaluation Framework for RAG Systems. *NAACL 2024*. https://arxiv.org/abs/2311.09476
18. Bajaj, P., et al. (2016). MS MARCO: A Human Generated MAchine Reading COmprehension Dataset. https://arxiv.org/abs/1611.09268
19. Recht, B., Roelofs, R., Schmidt, L., & Shankar, V. (2019). Do ImageNet Classifiers Generalize to ImageNet? *ICML 2019*, PMLR 97. https://proceedings.mlr.press/v97/recht19a.html
20. 官方文件：
    - LangChain.js Cloudflare Vectorize：https://docs.langchain.com/oss/javascript/integrations/vectorstores/cloudflare_vectorize
    - LangSmith 評測概念：https://docs.langchain.com/langsmith/evaluation-concepts
    - Ragas 指標：https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/
    - Ragas persona：https://docs.ragas.io/en/stable/howtos/customizations/testgenerator/_persona_generator/
    - LlamaIndex 評測：https://developers.llamaindex.ai/python/framework/module_guides/evaluating/
    - Langfuse：https://langfuse.com/docs 、https://github.com/langfuse/langfuse
    - Arize Phoenix：https://github.com/arize-ai/phoenix
    - Anthropic 評測：https://platform.claude.com/docs/en/test-and-evaluate/develop-tests
    - Workers AI bge-m3：https://developers.cloudflare.com/workers-ai/models/bge-m3/
    - BGE-M3 模型卡：https://huggingface.co/BAAI/bge-m3
    - Vectorize：https://developers.cloudflare.com/vectorize/best-practices/create-indexes/
    - Azure 混合檢索：https://learn.microsoft.com/azure/search/hybrid-search-overview

**未查證／限制**：
- TREC-8 QA 報告全文沒有讀到。MRR 的定義和「題目部分來自 FAQ Finder 日誌」這兩點來自 NIST 頁面的檢索摘要。
- LinkedIn 論文的數字取自 arXiv 版，SIGIR 正式版可能略有不同。
- 文中沒有引用任何論文的被引用次數，因為沒有逐一查證。
