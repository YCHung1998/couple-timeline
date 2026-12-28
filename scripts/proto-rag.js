// prototype 的「RAG 研發」分頁（瀏覽器端；build-prototype.mjs 原樣放進 prototype.html）。
// 資料：RAG_REPORT＝rag/eval.mjs 的評分結果（建 prototype 時算好）；「試試看」用同一份 src/rag.js 當場檢索。
(() => {
  // 語言：上面的選單切換（記在這台電腦）；只有已經有題庫的語言才選得到
  const { routedScores, offlineAnswer, validateAsk, kwMin, chunksFor } = __mod['rag.js'];
  const LANG = (() => { const l = localStorage.getItem('ourtime:raglang'); return l && RAG_I18N[l] ? l : 'zh-TW'; })();
  const R = LANG === 'zh-TW' ? RAG_REPORT : RAG_I18N[LANG], CHUNKS = chunksFor(LANG), KW_MIN = kwMin(LANG);
  const LANG_NAMES = { 'zh-TW': '繁體中文', en: 'English', ja: '日本語', ko: '한국어' };
  const langPick = `<select id="raglang" aria-label="評哪一種語言">${['zh-TW', ...Object.keys(RAG_I18N)].map(l => `<option value="${l}"${l === LANG ? ' selected' : ''}>${LANG_NAMES[l]}</option>`).join('')}</select>`;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pct = x => x == null ? '—' : Math.round(x * 100) + '%';
  const $ = id => document.getElementById(id);
  const el = $('tab-rag');

  // ── 分頁切換（#rag 直接打開這一頁） ──
  const tabs = document.querySelectorAll('.tabs button');
  const show = t => {
    $('tab-app').hidden = t !== 'app'; el.hidden = t !== 'rag';
    tabs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tab === t)));
    history.replaceState(null, '', t === 'rag' ? '#rag' : location.pathname + location.search);
  };
  tabs.forEach(b => { b.onclick = () => show(b.dataset.tab); });

  const o = R.overall;
  const metric = (label, value, note, good) => `<div class="m${good == null ? '' : good ? ' good' : ' bad'}"><b>${value}</b><span>${label}</span><small>${note}</small></div>`;
  const table = (rows, cols) => `<table><thead><tr>${cols.map(c => `<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cols.map(c => `<td>${c[1](r)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const breakdown = obj => table(Object.values(obj), [
    ['', v => esc(v.name)], ['題數', v => v.n], ['Hit@1', v => pct(v.hit1)], ['Hit@3', v => pct(v.hit3)], ['Hit@5', v => pct(v.hit5)], ['MRR', v => v.mrr ?? '—'],
    ['範圍外拒答', v => v.outOfScope ? pct(v.oosRejected) : '—'], ['誤拒', v => v.inScope ? pct(v.falseRejected) : '—'],
  ]);
  const personas = Object.fromEntries(Object.entries(R.byPersona).map(([k, v]) => [k, v.name]));
  const types = Object.fromEntries(Object.entries(R.byType).map(([k, v]) => [k, v.name]));
  const askedBy = new Map(CHUNKS.map(c => [c.id, 0]));
  for (const r of R.rows) for (const c of CHUNKS) if (r.expect.some(p => { const [g, sub] = p.split(/:(.*)/s); return c.guide === g && (sub == null || (sub === '開頭' ? c.heading === '' : c.heading.includes(sub))); })) askedBy.set(c.id, askedBy.get(c.id) + 1);

  el.innerHTML = `
  <div class="card">
    <h2>概要 ${langPick} <small>題庫 ${R.questions} 題（範圍內 ${o.inScope}、範圍外 ${o.outOfScope}）· 說明書 ${R.chunks} 段 · 門檻 ${R.threshold} · RAG 版本 <code>${R.ragVersion}</code></small></h2>
    <div class="metrics">
      ${metric('Hit@5', pct(o.hit5), '正確段落排進前 5 名（問問看會把前 5 段交給模型）', o.hit5 >= 0.95)}
      ${metric('Hit@3', pct(o.hit3), '排進前 3 名')}
      ${metric('Hit@1', pct(o.hit1), '第 1 名就是對的（prototype 的離線回答只看第 1 名）')}
      ${metric('MRR', o.mrr, '正確段落名次的倒數平均（第 1 名＝1、第 2 名＝0.5…）', o.mrr >= 0.75)}
      ${metric('範圍外拒答', pct(o.oosRejected), '亂問的題目，會回「說明書沒寫到」', o.oosRejected >= 0.8)}
      ${metric('誤拒', pct(o.falseRejected), '正常的題目被當成範圍外（越低越好）', o.falseRejected <= 0.05)}
      ${metric('涵蓋率', pct(R.coverage.rate), `每段說明書至少有一題問到（${R.coverage.asked}/${R.coverage.total}）`, R.coverage.rate >= 0.9)}
    </div>
  </div>
  <div class="card how">
    <h2>這是怎麼量的</h2>
    <ol>
      <li><b>說明書 → 段落</b>：<code>docs/*.md</code> 照「## / ### 小標」切段，太長再依空行切（≤ 650 字），每段帶「說明書 › 小標」。</li>
      <li><b>題庫</b>：<code>rag/questions.mjs</code>，每題寫好「答案在哪一段」（任一段對到就算對）和理想的「帶我去」頁面。</li>
      <li><b>檢索</b>：這裡量的是 <b>${esc(R.retriever)}</b>，也就是 prototype 與正式站的備援。正式站另外有向量檢索（Workers AI bge-m3 ＋ Vectorize），要部署後才量得到。</li>
      <li><b>回答</b>：正式站把前 5 段交給模型；prototype 不呼叫模型，直接秀第 1 名那段（下面「應答」欄）。「帶我去」對不對、回答有沒有照說明書講，要接上模型才量得到（還沒做）。</li>
    </ol>
    <p class="warn">注意：同義詞（桌面→主畫面、安卓→Android…）是看著這份題庫調的，分數會偏樂觀。要知道真實水準，需要一批<b>沒拿來調參數</b>的新題目（例如使用者 agent 新問的、真人問的）。</p>
    <p>重跑：<code>npm run rag</code>（寫 <code>rag/report.json</code>）· 測試：<code>node --test tests/rag-eval.test.mjs</code>（分數低於門檻就失敗）</p>
  </div>
  <div class="card"><h2>依使用者角色</h2>${breakdown(R.byPersona)}</div>
  <div class="card"><h2>依題型</h2>${breakdown(R.byType)}</div>
  <div class="card"><h2>範圍外門檻（最高分低於它＝回「說明書沒寫到」）</h2>
    ${table(R.sweep, [['門檻', s => s.threshold === R.threshold ? `<b>${s.threshold}（現在）</b>` : s.threshold], ['範圍外拒答', s => pct(s.oosRejected)], ['誤拒正常題目', s => pct(s.falseRejected)]])}
  </div>
  <div class="card"><h2>試試看</h2>
    <div class="row"><input id="ragq" type="text" placeholder="打一個使用者會問的問題，例如：我的安卓可以用嗎" style="flex:1;min-width:240px"><button id="raggo">檢索</button></div>
    <div id="ragout" class="ragout"></div>
  </div>
  <div class="card"><h2>題庫與應答</h2>
    <div class="row filters">
      <select id="ragpersona"><option value="">全部角色</option>${Object.entries(personas).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select>
      <select id="ragtype"><option value="">全部題型</option>${Object.entries(types).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select>
      <label><input type="checkbox" id="ragmiss"> 只看沒找到的</label><span id="ragcount" class="hint"></span>
    </div>
    <div id="ragrows"></div>
  </div>
  <div class="card"><h2>涵蓋：每段說明書被幾題問到</h2>
    ${R.coverage.uncovered.length ? `<p>沒有題目問到的段落（題庫要補，或這段寫得沒人會問）：${R.coverage.uncovered.map(u => `<code>${esc(u.title)} › ${esc(u.heading)}</code>`).join(' ')}</p>` : '<p>每一段都有題目問到。</p>'}
    <div class="chunks">${CHUNKS.map(c => `<span class="${askedBy.get(c.id) ? '' : 'zero'}" title="${esc(c.text.slice(0, 120))}">${esc(c.title.split('：')[0])} › ${esc(c.heading || '開頭')} <b>${askedBy.get(c.id)}</b></span>`).join('')}</div>
  </div>`;

  // ── 題庫表格 ──
  const rank = r => r.oos ? (r.rejected ? '<span class="ok">拒答 ✓</span>' : '<span class="no">沒拒答</span>') : r.rejected ? '<span class="no">誤拒</span>' : r.rank ? `<span class="${r.rank <= 3 ? 'ok' : 'mid'}">第 ${r.rank} 名</span>` : '<span class="no">沒找到</span>';
  const drawRows = () => {
    const p = $('ragpersona').value, t = $('ragtype').value, miss = $('ragmiss').checked;
    const list = R.rows.filter(r => (!p || r.persona === p) && (!t || r.type === t) && (!miss || (r.oos ? !r.rejected : !r.rank || r.rejected)));
    $('ragcount').textContent = `${list.length} 題`;
    $('ragrows').innerHTML = table(list, [
      ['', r => r.id], ['角色', r => esc(personas[r.persona])], ['題型', r => esc(types[r.type])], ['問題', r => esc(r.q)],
      ['答案在', r => r.oos ? '（範圍外）' : r.expect.map(e => `<code>${esc(e)}</code>`).join(' ') + (r.go ? ` <small>帶我去：${esc(r.go)}</small>` : '')],
      ['結果', rank],
      ['前 3 名（分數）', r => r.retrieved.slice(0, 3).map(c => `<span class="${c.ok ? 'ok' : ''}">${esc(c.title)} › ${esc(c.heading)} <small>${c.score}${c.routed ? ' 路由' : ''}</small></span>`).join('<br>')],
      ['應答（離線）', r => `<details><summary>看</summary>${esc(r.answer).replace(/\n/g, '<br>')}</details>`],
    ]);
  };
  ['ragpersona', 'ragtype', 'ragmiss'].forEach(id => { $(id).onchange = drawRows; });
  drawRows();

  // ── 試試看：當場檢索 ──
  const run = () => {
    const q = $('ragq').value.trim(); if (!q) return;
    const scored = routedScores(q, 5, LANG), top = scored[0] ? scored[0].score : 0, max = Math.max(top, KW_MIN, 1);
    const v = validateAsk({ question: q, context: { lang: LANG } });
    $('ragout').innerHTML = (top < KW_MIN ? `<p class="no">最高分 ${top.toFixed(2)} 低於門檻 ${KW_MIN} → 當成範圍外（回「說明書沒寫到」）</p>` : '') +
      scored.map((r, i) => `<div class="hitrow"><span>${i + 1}. ${esc(r.chunk.title.split('：')[0])} › ${esc(r.chunk.heading || '開頭')}${r.routed ? ' <small>（Android 路由）</small>' : ''}</span><i style="width:${Math.round(r.score / max * 100)}%"></i><small>${r.score.toFixed(2)}</small></div>`).join('') +
      (v.ok ? `<div class="ans"><b>離線應答</b><br>${esc(offlineAnswer(v).answer).replace(/\n/g, '<br>')}</div>` : '');
  };
  $('raggo').onclick = run;
  $('raglang').onchange = () => { localStorage.setItem('ourtime:raglang', $('raglang').value); location.reload(); };
  $('ragq').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) run(); };

  show(location.hash === '#rag' ? 'rag' : 'app');
})();
