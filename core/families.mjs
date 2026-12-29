/** 用任一 painter 畫出 338×158 的 widget；order＝[自己, 對方]；opts.note＝取代右下文字（例如「離線」） */
// 各尺寸都使用同一套時間與狀態計算。Scriptable 在背景上疊原生計時文字。
export const FAMILY_SIZE = {
  small: [158, 158], medium: [338, 158], large: [338, 354],
  accessoryCircular: [72, 72], accessoryRectangular: [160, 72],
};

function agenda(P, state, order, t, th) {
  const w = overlapWindows(state, t, 48 * H, 3);
  const label = !w.joined ? tr('尚未加入') : !w.list.length ? tr('近兩天沒有共同時光') :
    w.kind === 'awake' ? tr('醒著的時間都有行程') : tr('接下來的共同時光');
  P.rect(16, 158, 306, 1, { fill: th.secondary, opacity: .25 });
  P.text(16, 182, label, { size: 14, weight: 'semibold', fill: th.label });
  w.list.forEach((win, i) => {
    const y = 208 + 54 * i;
    const accent = win.now ? th.go : th.secondary;
    P.rect(16, y - 12, 3, 33, { r: 1.5, fill: accent });
    const when = win.now ? tr('進行中') : tr('{d}後', { d: durZh(win.start - t) });
    P.text(322, y, fit(when, 104, 12), { size: 12, fill: accent, anchor: 'end' });
    order.forEach((pi, row) => {
      const a = win.local[pi], fill = row ? th.tick : th.label;
      P.text(28, y + row * 19, fit(state.people[pi].name, 66, 12), { size: 12, fill });
      P.text(96, y + row * 19, a.from + '–' + a.to + (a.day > 0 ? ' +' + a.day : ''), { size: 13, tabular: true, fill });
    });
  });
}

export function renderCompact(P, state, order, t, family, opts = {}) {
  const me = order[0], th = themeOf(state.people[me]), other = state.people[order[1]];
  const st = status(state, t), white = '#FFFFFF';
  const [width, height] = FAMILY_SIZE[family];
  if (family === 'accessoryCircular') {
    const active = st.joined && st.until != null;
    const fraction = active ? Math.max(0, 1 - st.until / DAY) : 0;
    for (let i = 0; i < 64; i++) {
      const a = i * Math.PI / 32;
      P.circle(36 + 30 * Math.sin(a), 36 - 30 * Math.cos(a), st.inOverlap ? 2.7 : 1.8, { fill: white, opacity: i / 64 < fraction ? 1 : .23 });
    }
    const n = !active ? '—' : st.until >= H ? Math.ceil(st.until / H) + 'h' : Math.ceil(st.until / MIN) + 'm';
    P.text(36, 42, n, { size: 18, weight: 'bold', anchor: 'middle', fill: white });
    return P;
  }
  const small = family === 'small';
  if (small && !opts.glass) P.rect(0, 0, width, height, { fill: th.bg });
  const start = Math.floor(t / STEP) * STEP - 6 * H;
  const tl = timeline(state, start, 12 * H), nowX = (t - start) / (12 * H);
  const kitOpts = { me, TH: th, FX: 'off' };
  const k = kit(P, state, t, kitOpts);
  if (small && opts.rings) {
    const day = timeline(state, start - 6 * H, DAY);
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30, f = (i / 60 + .5) % 1;
      order.forEach((pi, j) => {
        const c = k.person(pi), r = 19 - j * 6;
        const asleep = day.sleep[pi].some(([a,b]) => f >= a && f < b);
        P.circle(119 + r * Math.sin(a), 39 - r * Math.cos(a), 1.7, { fill: c.joined && !asleep ? c.awake : c.sleepColor });
      });
      if (st.joined && day.overlap.some(([x,y]) => f >= x && f < y))
        P.circle(119 + 23 * Math.sin(a), 39 - 23 * Math.cos(a), 1, { fill: k.frame });
    }
    P.circle(119, 20, 3, { fill: th.label });
  } else {
    const x = small ? 16 : 2, y = small ? 77 : 57, w = width - 2 * x, h = small ? 6 : 4;
    order.forEach((pi, j) => {
      const top = y + j * (h + 4);
      const c = k.person(pi);
      P.rect(x, top, w, h, { fill: small ? c.awake : white, r: h / 2, opacity: c.joined ? 1 : .2 });
      if (!c.joined) return;
      for (const [a,b] of tl.sleep[pi]) P.rect(x + a*w, top, (b-a)*w, h, { fill: small ? c.sleepColor : '#555555', r: 1 });
    });
    if (st.joined) for (const [a,b] of tl.overlap)
      P.rect(x + a*w, y - 2, (b-a)*w, h*2 + 8, { stroke: small ? k.frame : white, r: 3 });
    P.rect(x + w*nowX - 1, y - 3, 2, h*2 + 10, { fill: small ? th.label : white, r: 1 });
  }
  if (opts.backgroundOnly) return P;
  const color = small ? th.label : white, muted = small ? th.tick : white;
  const text = (x,y,s,size,fill=color) => P.text(x,y,s,{ size, fill, weight: 'semibold' });
  const count = st.until == null ? '—' : durTimer(st.until);
  const label = !st.joined ? tr('等對方') : st.inOverlap ? tr('共同時光中') : tr('共同時光');
  if (small) {
    text(16, 27, fit(label, opts.rings ? 74 : 126, 12), 12);
    text(16, 55, count, opts.rings ? 17 : 26);
    if (st.until != null) text(16, 70, tr(st.inOverlap ? '後結束 · {time}' : '後開始 · {time}', { time: hhmm(local(tzOf(state.people[me]), t + st.until)) }), 11, muted);
  } else {
    text(2, 14, fit(label, 82, 12), 12);
    text(90, 14, count, 13);
  }
  const ps = personStatus(other, t, th);
  text(small ? 16 : 2, small ? 110 : 31, fit(other.name, 60, 12) + ' · ' + (other.tz ? hhmm(local(tzOf(other),t)) : '—'), 12);
  text(small ? 16 : 2, small ? 127 : 47, (ps.k === 'focus' ? '☾ ' : '') + ps.text, 11, small ? ps.color : white);
  const msg = pingLine(other,t) || widgetMsg(other,t);
  if (small && msg) text(16, 142, fit(msg,126,11),11,msg.includes('♥') ? th.heart : muted);
  return P;
}

export function previewFamily(state, order, t, family, opts = {}) {
  const [w,h] = FAMILY_SIZE[family], p = svgPainter();
  if (family === 'large' || family === 'medium') renderWith(p,state,undefined,order,t,{ ...opts, family });
  else renderCompact(p,liveState(state,t),order,t,family,opts);
  return p.svg(describe(state,order,t),w,h);
}

export function renderWith(P, state, variant, order, t, opts = {}) {
  const me = state.people[order[0]];
  let TH = opts.theme ? (THEMES[opts.theme] || THEME) : themeOf(me);
  if (opts.glass) TH = { ...TH, bg: opts.glass.bg, ...GLASS_TEXT[TH.page === 'light' ? 'light' : 'dark'] };
  const FX = BAR_FX[opts.barFx] ? opts.barFx : barFxOf(me);              // 看的人選的光效（兩條長條一起）                // 毛玻璃：底圖由小工具自己先畫；墊底色的小區塊用玻璃的平均色
  state = liveState(state, t);                                      // 超過一天沒更新的行事曆不算
  if (!opts.glass) P.rect(0, 0, SIZE.w, opts.family === 'large' ? 354 : SIZE.h, { fill: TH.bg });   // 底色由風格決定
  (VARIANTS[variant || me.variant] ?? VARIANTS.A).render(P, state, order, t, { ...opts, me: order[0], TH, FX });
  if (opts.family === 'large') agenda(P, state, order, t, TH);
  return P;
}
