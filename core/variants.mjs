// A「一整天」：視窗＝自己當地 00:00–24:00，掃描線從左走到右。
// 左欄：名字 T+11、時鐘 T+32（對方 18pt、自己 15pt 次要色）、狀態 T+46；右欄長條 T+20..32、刻度 T+46。
function variantA(P, state, order, t, opts) {
  const { TH } = opts, k = kit(P, state, t, opts), me = state.people[order[0]];
  const t0 = dayStart(tzOf(me), t), tl = timeline(state, t0, DAY), st = status(state, t);
  const X = 104, W = R - X, T = [16, 72], BH = 12, BY = 20, nowX = X + (t - t0) / DAY * W;
  // 共同時光框：從上面長條頂端 −4 到下面長條底端 +4（只在右欄，不會框到名字）
  const edges = !st.joined ? [] : st.until == null && st.fallback
    ? k.overlapFrame(tl.awake, X, W, T[0] + BY - 4, T[1] + BY + BH + 4, true, null, 4, BH)
    : k.overlapFrame(tl.overlap, X, W, T[0] + BY - 4, T[1] + BY + BH + 4, false, st.inOverlap ? nowX : null, 4, BH);
  order.forEach((pi, r) => {
    const y = T[r], { st: ps, name, awake } = k.person(pi), mine = r === 0;
    const { cityLeft: city } = k.nameTag(M, y + 11, awake, name, X - M - 6, pi);
    k.clockText(M, y + 32, pi, 18);                                   // 兩個時鐘一樣大（Eason：大小不一要統一）；主角靠顏色分：自己的是次要灰
    const sx = k.statusTag(M, y + 46, ps, X - M - 6);
    if (city) { const c = `· ${city}`; if (sx + 4 + textW(c, 11) <= X - 6) P.text(sx + 4, y + 46, c, { size: 11, fill: TH.secondary }); }
    k.personBar(pi, X, y + BY, W, BH, tl, nowX);
    k.ticks(tl, pi, X, W, y + 46, 6, true, nowX, r === 0 ? edges : []);
  });
  // 對方還沒加入：現在線只畫到自己那條，不穿過「等 Blaire 加入」那行字
  k.playhead(nowX, T[0] + BY - 4, st.joined ? T[1] + BY + BH + 4 : T[0] + BY + BH + 4);
  order.forEach((pi, r) => k.skyMark(nowX, T[r] + BY + BH / 2, pi, X, W));
  k.footer(order, st, tl, totalNote(k.todayTotal(tl)));
}

// B「以現在為中心」：視窗＝現在前後 12 小時，掃描線固定在正中央（中線本身就是「現在」）。
// 每列：名字＋狀態（左）、時鐘（右）T+12；長條 T+19..31；刻度 T+45。共同時光框各自框住自己那條長條，不會框到第二列的名字。
function variantB(P, state, order, t, opts) {
  const { TH } = opts, k = kit(P, state, t, opts);
  // 取樣對齊 5 分鐘，多取一格再換算回「現在 ±12h」的比例，長條才會平順地每秒捲動
  const t0 = t - DAY / 2, ta = Math.floor(t0 / STEP) * STEP, span = DAY + STEP, off = t0 - ta;
  const tl = timeline(state, ta, span), st = status(state, t);
  const X = M, W = R - M, T = [16, 70], BH = 12, BY = 19, cx = X + W / 2;
  const fx = f => (f * span - off) / DAY;
  const sh = runs => runs.map(([a, b]) => [Math.max(0, fx(a)), Math.min(1, fx(b))]).filter(([a, b]) => b > a);
  const tlS = { sleep: tl.sleep.map(sh), busy: tl.busy.map(sh), work: tl.work.map(sh), overlap: sh(tl.overlap), awake: sh(tl.awake), ticks: tl.ticks.map(r => r.map(o => ({ ...o, x: fx(o.x) }))) };
  const dim = st.until == null && !!st.fallback;
  order.forEach((pi, r) => {
    const y = T[r], { st: ps, name, awake } = k.person(pi);
    const edges = st.joined ? k.overlapFrame(dim ? tlS.awake : tlS.overlap, X, W, y + BY - 3, y + BY + BH + 3, dim, st.inOverlap ? cx : null, 3, BH) : [];
    const tw = textW('00:00:00', 15, 'semibold');                     // 預留最寬的寬度，跳秒時不會撞到旁邊
    k.clockText(R, y + 12, pi, 15, { anchor: 'end' });
    const room = cx - 8 - X;                                          // 名字＋狀態不越過中間的掃描線
    const { right: nx } = k.nameTag(X, y + 12, awake, name, Math.max(40, room - k.statusW(ps) - 8), pi);
    k.statusTag(nx + 8, y + 12, ps, Math.min(room - (nx + 8 - X), R - tw - 8 - nx - 8));
    k.personBar(pi, X, y + BY, W, BH, tlS, cx);
    k.ticks(tlS, pi, X, W, y + 45, 6, false, cx, edges);
  });
  k.playhead(cx, T[0] + BY - 3, st.joined ? T[1] + BY + BH + 3 : T[0] + BY + BH + 3);
  order.forEach((pi, r) => k.skyMark(cx, T[r] + BY + BH / 2, pi, X, W));
  k.footer(order, st, timeline(state, dayStart(tzOf(state.people[order[0]]), t), DAY), totalNote(k.todayTotal(timeline(state, dayStart(tzOf(state.people[order[0]]), t), DAY))));
}

// C「大字倒數」：左邊大字倒數卡，右邊兩條長條（現在−4h～+20h），每列：名字＋狀態／時鐘、長條、共同時光細膠囊、訊息。
function variantC(P, state, order, t, opts) {
  const { TH } = opts, k = kit(P, state, t, opts);
  const t0 = Math.floor((t - 4 * H) / STEP) * STEP, tl = timeline(state, t0, DAY), st = status(state, t);
  const TW = 112, X = M + TW + 12, W = R - X, T = [16, 80], BH = 12, light = k.light;
  const now = st.joined && st.until != null && st.inOverlap;
  // 左：倒數卡（中性底；正在共同時光時加 1.5pt 外框）
  P.rect(M, M, TW, B - M, { r: 12, fill: TH.label, opacity: light ? .05 : .08,
    ...(now ? { stroke: k.frame, strokeWidth: 1.5, strokeOpacity: 1 } : {}) });
  P.circle(M + 16, M + 16, 4, { fill: now ? TH.go : k.ov });
  P.text(M + 24, M + 20, now ? tr('現在就能聊') : tr('共同時光'), { size: 12, fill: now ? TH.go : TH.label, weight: 'semibold' });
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
    P.text(M + 12, M + 60, hero, { size: hs, fill: now ? TH.go : TH.label, weight: 'bold', tabular: true, live: t + st.until });
    // 「後開始 · 19:30」：絕對時間（自己的當地時間），小工具很久沒重畫時也看得懂
    P.text(M + 12, M + 80, tr(now ? '後結束 · {time}' : '後開始 · {time}', { time: hhmm(local(tzOf(state.people[order[0]]), t + st.until)) }), { size: 12, fill: TH.tick, tabular: true });
    if (!foot) foot = tr('今天 {h} 小時', { h: Math.round(k.todayTotal(dayTl) / H * 10) / 10 });
  }
  if (foot) P.text(M + 12, B - 10, fit(foot, TW - 24, 11), { size: 11, fill: TH.tick });
  // 右：兩列
  const nowX = X + (t - t0) / DAY * W, dim = st.until == null && !!st.fallback;
  const tw = textW('00:00:00', 13, 'semibold');
  order.forEach((pi, r) => {
    const y = T[r], { p, st: ps, name, awake } = k.person(pi);
    k.clockText(R, y + 11, pi, 13, { anchor: 'end' });
    const room = W - tw - 8;
    const nameRoom = room - k.statusW(ps, true) - 6;
    // 名字和狀態擠不下時，借用空著的訊息列。
    const below = nameRoom < 12 + textW(name, 12, 'semibold') && !widgetMsg(p, t) && !pingLine(p, t);
    const { right: nx } = k.nameTag(X, y + 11, awake, name, below ? room : Math.max(36, nameRoom), pi);
    if (below) k.statusTag(X, y + 51, ps, W);
    else k.statusTag(nx + 6, y + 11, ps, X + room - nx - 6);
    k.personBar(pi, X, y + 17, W, BH, tl, nowX);
    if (st.joined) for (const [a, b] of dim ? tl.awake : tl.overlap) {   // 共同時光：長條正下方一條 3pt 細膠囊（都有行程時是虛線）
      const x1 = X + a * W, x2 = X + b * W;
      if (x2 - x1 < 2) continue;
      if (dim) k.dashedLine(x1, y + 32, x2 - x1, k.frame, light ? 1 : .8);
      else P.rect(x1, y + 32, x2 - x1, 3, { r: 1.5, fill: k.frame });
    }
    if (k.person(pi).joined) { k.playhead(nowX, y + 14, y + 37); k.skyMark(nowX, y + 17 + BH / 2, pi, X, W); }
    const msg = widgetMsg(p, t);
    if (pingLine(p, t)) k.pingTag(X, y + 51, p, W, 12, 'start');     // ♥ 比訊息新：先顯示「Blaire：♥ 晚安」
    else if (msg) {                                                   // 6 小時內的訊息靠左、「3 小時前」靠右；只截訊息，時間不截
      const age = msgAge(p, t), aw = age ? textW(age, 11) + 8 : 0;
      if (age) P.text(R, y + 51, age, { size: 11, fill: TH.secondary, anchor: 'end' });
      P.text(X, y + 51, fit(msg, W - aw, 12), { size: 12, fill: TH.label });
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
      : st.inOverlap ? tr('現在就能聊，共同時光還剩 {d}', { d: durZh(st.until) }) : tr('距離共同時光 {d}', { d: durZh(st.until) })].join(tr('；'));
}

/** 是不是在 LINE、Facebook、Instagram、Messenger、微信裡開的網頁（這些 App 內建的瀏覽器不能「加入主畫面」） */
/** Android 手機（目前不支援，首頁上方說清楚）；iPad 的「要求桌面版網站」不會被當成 Android */
export const isAndroid = ua => /\bAndroid\b/i.test(String(ua || ''));
export const inAppBrowser = ua => /\bLine\/|FBAN|FBAV|FB_IAB|Instagram|Messenger|MicroMessenger/i.test(String(ua || ''));
