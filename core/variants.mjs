// A「一整天」：視窗＝自己當地 00:00–24:00，掃描線從左走到右。
// 左欄：名字 T+11、時鐘 T+32（對方 18pt、自己 15pt 次要色）、狀態 T+46；右欄長條 T+20..32、刻度 T+46。
function variantA(P, state, order, t, opts) {
  const { TH } = opts, k = kit(P, state, t, opts), me = state.people[order[0]];
  const t0 = dayStart(tzOf(me), t), tl = timeline(state, t0, DAY), st = status(opts.realState || state, t);
  // 右欄從 108 開始：左欄 18pt 時鐘跟長條之間留 ≥ 10pt（issue #1）
  const X = 108, W = R - X, T = [16, 72], BH = 12, BY = 20, nowX = X + (t - t0) / DAY * W;
  // 共同時光框：每列各自框住自己的長條（跟「以現在為中心」同一種語言；以前一個直立長框包住兩列，連中間的「週二」刻度都框進去）
  const fs_ = opts.demoPi != null ? status(state, t) : st, dim = fs_.until == null && !!fs_.fallback;   // 框：示範時用示範資料算（淡一半）
  if (P.begin) P.begin('tl-frame');   // 動畫群組（新手引導插圖用；小工具沒有 begin，輸出不變）
  if (fs_.joined) for (const y of T) k.overlapFrame(dim ? tl.awake : tl.overlap, X, W, y + BY - 4, y + BY + BH + 4, dim, fs_.inOverlap ? nowX : null, 4, BH);
  if (P.end) P.end();
  const rows = [order[1], order[0]];                                 // 對方在上、自己在下（設計委員會 D1）；order 仍是 [自己, 對方]
  rows.forEach((pi, r) => {
    const y = T[r], { st: ps, name, awake } = k.person(pi);
    const { cityLeft: city } = k.nameTag(M, y + 11, awake, name, X - M - 6, pi);
    k.clockText(M, y + 32, pi, pi === opts.me ? 15 : 18);                // 對方 18pt（主角）、自己 15pt 次要灰（D1）；秒數保留
    const sx = k.statusTag(M, y + 46, ps, X - M - 6);
    if (city) { const c = `· ${city}`; if (sx + 4 + textW(c, 11) <= X - 6) P.text(sx + 4, y + 46, c, { size: 11, fill: TH.secondary }); }
    if (P.begin) P.begin('tl-bar');   // 動畫群組（新手引導插圖用；小工具沒有 begin，輸出不變）
    k.personBar(pi, X, y + BY, W, BH, tl, nowX);
    if (P.end) P.end();
    k.ticks(tl, pi, X, W, y + 46, 6, true, nowX);
    k.demoTag(pi, y + 46);
  });
  // 對方還沒加入：現在線只畫到自己那條，不穿過「等 Blaire 加入」那行字
  if (P.begin) P.begin('tl-now');
  k.playhead(nowX, st.joined ? T[0] + BY - 4 : T[1] + BY - 4, T[1] + BY + BH + 4);   // 對方還沒加入：現在線只畫自己那條（在下面）
  rows.forEach((pi, r) => k.skyMark(nowX, T[r] + BY + BH / 2, pi));
  if (P.end) P.end();
  if (P.begin) P.begin('tl-foot');   // 動畫群組（新手引導插圖用；小工具沒有 begin，輸出不變）
  k.footer(order, st, tl, totalNote(k.todayTotal(tl)));
  if (P.end) P.end();
}

// B「以現在為中心」：視窗＝現在前後 12 小時，掃描線固定在正中央（中線本身就是「現在」）。
// 每列：名字＋狀態（左）、時鐘（右）T+12；長條 T+19..31；刻度 T+45。共同時光框各自框住自己那條長條，不會框到第二列的名字。
function variantB(P, state, order, t, opts) {
  const { TH } = opts, k = kit(P, state, t, opts);
  // 取樣對齊 5 分鐘，多取一格再換算回「現在 ±12h」的比例，長條才會平順地每秒捲動
  const t0 = t - DAY / 2, ta = Math.floor(t0 / STEP) * STEP, span = DAY + STEP, off = t0 - ta;
  const tl = timeline(state, ta, span), st = status(opts.realState || state, t);
  const X = M, W = R - M, T = [16, 70], BH = 12, BY = 19, cx = X + W / 2;
  const fx = f => (f * span - off) / DAY;
  const sh = runs => runs.map(([a, b]) => [Math.max(0, fx(a)), Math.min(1, fx(b))]).filter(([a, b]) => b > a);
  const tlS = { sleep: tl.sleep.map(sh), busy: tl.busy.map(sh), work: tl.work.map(sh), overlap: sh(tl.overlap), awake: sh(tl.awake), ticks: tl.ticks.map(r => r.map(o => ({ ...o, x: fx(o.x) }))) };
  const fs_ = opts.demoPi != null ? status(state, t) : st, dim = fs_.until == null && !!fs_.fallback;
  const rows = [order[1], order[0]];                                 // 對方在上（D1）
  rows.forEach((pi, r) => {
    const y = T[r], { st: ps, name, awake } = k.person(pi);
    if (P.begin) P.begin('tl-frame');   // 動畫群組（新手引導插圖用；小工具沒有 begin，輸出不變）
    const edges = fs_.joined ? k.overlapFrame(dim ? tlS.awake : tlS.overlap, X, W, y + BY - 3, y + BY + BH + 3, dim, fs_.inOverlap ? cx : null, 3, BH) : [];
    if (P.end) P.end();
    const tw = textW('00:00:00', 15, 'semibold');                     // 預留最寬的寬度，跳秒時不會撞到旁邊
    k.clockText(R, y + 12, pi, 15, { anchor: 'end' });
    const room = cx - 8 - X;                                          // 名字＋狀態不越過中間的掃描線
    const { right: nx } = k.nameTag(X, y + 12, awake, name, Math.max(40, room - k.statusW(ps) - 8), pi);
    k.statusTag(nx + 8, y + 12, ps, Math.min(room - (nx + 8 - X), R - tw - 8 - nx - 8));
    if (P.begin) P.begin('tl-bar');   // 動畫群組（新手引導插圖用；小工具沒有 begin，輸出不變）
    k.personBar(pi, X, y + BY, W, BH, tlS, cx);
    if (P.end) P.end();
    k.ticks(tlS, pi, X, W, y + 45, 6, false, cx, edges, true);
    k.demoTag(pi, y + 45);
  });
  if (P.begin) P.begin('tl-now');
  k.playhead(cx, st.joined ? T[0] + BY - 3 : T[1] + BY - 3, T[1] + BY + BH + 3);
  rows.forEach((pi, r) => k.skyMark(cx, T[r] + BY + BH / 2, pi));
  if (P.end) P.end();
  if (P.begin) P.begin('tl-foot');   // 動畫群組（新手引導插圖用；小工具沒有 begin，輸出不變）
  k.footer(order, st, timeline(state, dayStart(tzOf(state.people[order[0]]), t), DAY), totalNote(k.todayTotal(timeline(state, dayStart(tzOf(state.people[order[0]]), t), DAY))));
  if (P.end) P.end();
}

// C「大字倒數」：左邊大字倒數卡，右邊兩條長條（現在−4h～+20h），每列：名字＋狀態／時鐘、長條、共同時光細膠囊、訊息。
function variantC(P, state, order, t, opts) {
  const { TH } = opts, k = kit(P, state, t, opts);
  const t0 = Math.floor((t - 4 * H) / STEP) * STEP, tl = timeline(state, t0, DAY), st = status(opts.realState || state, t);
  const TW = 112, X = M + TW + 12, W = R - X, T = [16, 80], BH = 12, light = k.light;
  const now = st.joined && st.until != null && st.inOverlap, hush = now && k.person(order[1]).st.k === 'focus';
  // 左：倒數卡（中性底；正在共同時光時加 1.5pt 外框）；對方勿擾時不寫亮綠「現在就能聊」
  P.rect(M, M, TW, B - M, { r: 12, fill: TH.label, opacity: light ? .05 : .08,
    ...(now ? { stroke: k.frame, strokeWidth: 1.5, strokeOpacity: 1 } : {}) });
  // 標題：英日韓比較長（「Together time」「지금 대화 가능」），12pt 放不下就用 11pt，再不行才截（以前直接超出卡片）
  const ctitle = hush ? tr('對方勿擾') : now ? tr('現在就能聊') : tr('共同時光'), cts = textW(ctitle, 12, 'semibold') <= TW - 32 ? 12 : 11;
  if (hush) crescent(P, M + 14, M + 16, 4.2, TH.focus); else P.circle(M + 14, M + 16, 4, { fill: now ? TH.go : k.ov });
  P.text(M + 22, M + 20, fit(ctitle, TW - 30, cts, 'semibold'), { size: cts, fill: hush ? TH.label : now ? TH.go : TH.label, weight: 'semibold' });
  const dayTl = timeline(state, dayStart(tzOf(state.people[order[0]]), t), DAY);
  let foot = (opts.note || '').split('｜')[0];
  if (!st.joined) {
    P.text(M + 12, M + 58, tr('等對方'), { size: 22, fill: TH.label, weight: 'bold' });
    P.text(M + 12, M + 80, tr('加入後開始倒數'), { size: 12, fill: TH.tick });
  } else if (st.until == null && st.fallback) {                      // 醒著的時間都有行程：寫清楚「醒著幾小時、但都有事」
    const hrs = Math.round(dayTl.awake.reduce((a, [p, q]) => a + (q - p), 0) * 24 * 2) / 2;
    P.text(M + 12, M + 58, hrs ? `${hrs}h` : '—', { size: 26, fill: TH.label, weight: 'bold', tabular: true });
    P.text(M + 12, M + 80, tr('兩人都醒著'), { size: 12, fill: TH.tick });
    P.text(M + 12, M + 96, tr('但都排了行程'), { size: 12, fill: TH.tick });
  } else if (st.until == null) {
    P.text(M + 12, M + 58, '—', { size: 26, fill: TH.label, weight: 'bold' });
    P.text(M + 12, M + 80, tr('近兩天沒有'), { size: 12, fill: TH.tick });
  } else {
    const hero = durTimer(st.until), hs = [30, 26, 22, 20].find(z => textW(hero, z, 'bold') <= TW - 24) || 20;
    P.text(M + 12, M + 60, hero, { size: hs, fill: now && !hush ? TH.go : TH.label, weight: 'bold', tabular: true, live: t + st.until });
    // 「後開始 · 19:30」：絕對時間（自己的當地時間），小工具很久沒重畫時也看得懂
    P.text(M + 12, M + 80, tr(now ? '後結束 · {time}' : '後開始 · {time}', { time: hhmm(local(tzOf(state.people[order[0]]), t + st.until)) }), { size: 12, fill: TH.tick, tabular: true });
    if (!foot) foot = tr('今天 {h} 小時', { h: Math.round(k.todayTotal(dayTl) / H * 10) / 10 });
  }
  if (foot) P.text(M + 12, B - 10, fit(foot, TW - 24, 11), { size: 11, fill: TH.tick });
  // 右：兩列
  const fs_ = opts.demoPi != null ? status(state, t) : st, nowX = X + (t - t0) / DAY * W, dim = fs_.until == null && !!fs_.fallback;
  const tw = textW('00:00:00', 13, 'semibold');
  [order[1], order[0]].forEach((pi, r) => {                         // 對方在上（D1）
    const y = T[r], { p, st: ps, name, awake } = k.person(pi);
    k.clockText(R, y + 11, pi, 13, { anchor: 'end' });
    const room = W - tw - 8;
    // 名字優先（最多 64pt 不截；英文名字較寬，以前會被擠成「Blai…」），狀態字放剩下的寬度
    const nameMax = Math.max(36, Math.min(12 + textW(name, 12, 'semibold') + .5, 64), room - k.statusW(ps, true) - 5);
    // 名字和狀態擠不下、訊息列又空著：狀態改放訊息列（合夥人 #16：長狀態不截名字）
    const below = 12 + textW(name, 12, 'semibold') + 5 + k.statusW(ps, true) > room && !widgetMsg(p, t) && !pingLine(p, t);
    const { right: nx } = k.nameTag(X, y + 11, awake, name, below ? room : nameMax, pi);
    if (below) k.statusTag(X, y + 57, ps, W);
    else k.statusTag(nx + 5, y + 11, ps, X + room - nx - 5);
    // 共同時光：跟其他版型一樣是框住長條的圓角框（以前是長條下面一條 3pt 細線）
    if (P.begin) P.begin('tl-frame');   // 動畫群組（新手引導插圖用；小工具沒有 begin，輸出不變）
    if (fs_.joined) k.overlapFrame(dim ? tl.awake : tl.overlap, X, W, y + 14, y + 17 + BH + 3, dim, fs_.inOverlap ? nowX : null, 3, BH);
    if (P.end) P.end();
    if (P.begin) P.begin('tl-bar');   // 動畫群組（新手引導插圖用；小工具沒有 begin，輸出不變）
    k.personBar(pi, X, y + 17, W, BH, tl, nowX);
    if (P.end) P.end();
    k.ticks(tl, pi, X, W, y + 43, 12, false, nowX, [], true);       // 極簡刻度（每 12 小時：中午、星期幾），看得出時間尺度
    k.demoTag(pi, y + 43);
    if (P.begin) P.begin('tl-now');   // 動畫群組（新手引導插圖用；小工具沒有 begin，輸出不變）
    if (k.person(pi).joined) { k.playhead(nowX, y + 14, y + 32); k.skyMark(nowX, y + 17 + BH / 2, pi); }
    if (P.end) P.end();
    const msg = widgetMsg(p, t);
    if (pingLine(p, t)) k.pingTag(X, y + 57, p, W, 12, 'start');     // ♥ 比訊息新：先顯示「Blaire：♥ 晚安」
    else if (msg) {                                                   // 6 小時內的訊息靠左、「3 小時前」靠右；只截訊息，時間不截
      const age = msgAge(p, t), aw = age ? textW(age, 11) + 8 : 0;
      if (age) P.text(R, y + 57, age, { size: 11, fill: TH.secondary, anchor: 'end' });
      P.text(X, y + 57, fit(msg, W - aw, 12), { size: 12, fill: TH.label });
    }
  });
}

// name＝設定頁上的名字（id 不變：A／B／C 存在伺服器、小工具的 &v= 也用它）
export const VARIANTS = {
  A: { name: '一整天', render: variantA },
  B: { name: '以現在為中心', render: variantB },
  C: { name: '大字倒數', render: variantC },
};

/** 一句話描述整張卡（給 VoiceOver 唸）：「Blaire 2 點 05 分，通常在睡；你 15 點 05 分，忙到 16:00；距離共同時光 4 小時 54 分」 */
export function describe(state, order, t) {
  state = liveState(state, t);
  const st = status(state, t);
  const say = (p, who) => {
    if (!p.tz) return tr('{name}還沒加入', { name: p.name });
    const lt = local(tzOf(p), t);
    return tr('{name} {h} 點 {m} 分，{status}', { name: who || p.name, h: lt.h, m: String(lt.m).padStart(2, '0'), status: personStatus(p, t).text });
  };
  return [say(state.people[order[1]]), say(state.people[order[0]], tr('你')),
    !st.joined ? tr('等對方加入') : st.until == null ? (st.fallback ? tr('醒著的時間都有行程') : tr('近兩天沒有共同時光'))
      : st.inOverlap ? (focusOn(state.people[order[1]], t) ? tr('共同時光中，但對方開了勿擾，還剩 {d}', { d: durZh(st.until) }) : tr('現在就能聊，共同時光還剩 {d}', { d: durZh(st.until) })) : tr('距離共同時光 {d}', { d: durZh(st.until) })].join(tr('；'));
}

/** 是不是在 LINE、Facebook、Instagram、Messenger、微信裡開的網頁（這些 App 內建的瀏覽器不能「加入主畫面」） */
/** Android 手機（目前不支援，首頁上方說清楚）；iPad 的「要求桌面版網站」不會被當成 Android */
export const isAndroid = ua => /\bAndroid\b/i.test(String(ua || ''));
export const inAppBrowser = ua => /\bLine\/|FBAN|FBAV|FB_IAB|Instagram|Messenger|MicroMessenger/i.test(String(ua || ''));
