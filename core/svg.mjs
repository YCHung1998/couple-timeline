// ───────────────────────── SVG painter（網頁用） ─────────────────────────
/** 四個角各自圓角的矩形（r＝[左上, 右上, 右下, 左下]），用直線＋二次曲線組成；網頁與小工具（DrawContext Path）共用同一組點 */
export function cornerPath(x, y, w, h, r) {
  const [a, b, c, d] = r.map(v => Math.min(v || 0, w / 2, h / 2));
  return [['M', x + a, y], ['L', x + w - b, y], ['Q', x + w, y, x + w, y + b], ['L', x + w, y + h - c], ['Q', x + w, y + h, x + w - c, y + h],
    ['L', x + d, y + h], ['Q', x, y + h, x, y + h - d], ['L', x, y + a], ['Q', x, y, x + a, y], ['Z']];
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const WEIGHT = { semibold: 600, bold: 700, heavy: 800 };

export function svgPainter() {
  const pre = 'p' + Math.random().toString(36).slice(2, 7);
  let out = '', defs = '', uid = 0;
  return {
    rect(x, y, w, h, o = {}) {
      const stroke = o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.strokeWidth ?? 1}" stroke-opacity="${o.strokeOpacity ?? 1}"` : '';
      const paint = ` fill="${o.fill || 'none'}" fill-opacity="${o.opacity ?? 1}"${stroke}`;
      if (Array.isArray(o.r)) out += `<path d="${cornerPath(x, y, w, h, o.r).map(([c, ...v]) => c + v.join(' ')).join('')}"${paint}/>`;
      else out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r || 0}"${paint}/>`;
    },
    text(x, y, s, o) {
      const style = [o.tabular ? 'font-variant-numeric:tabular-nums' : '', o.glow ? `color:${o.glow === true ? o.fill : o.glow}` : ''].filter(Boolean).join(';');
      out += `<text x="${x}" y="${y}" font-size="${o.size}" fill="${o.fill}"${o.opacity != null ? ` fill-opacity="${o.opacity}"` : ''} font-weight="${WEIGHT[o.weight] || 400}"` +
        ` text-anchor="${o.anchor === 'middle' ? 'middle' : o.anchor === 'end' ? 'end' : 'start'}"` +
        (style ? ` style="${style}"` : '') + (o.glow ? ' class="glow-text"' : '') + `>${esc(s)}</text>`;
    },
    line(x1, y1, x2, y2, o) {
      out += `<line x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}" stroke="${o.stroke}" stroke-width="${o.width}" stroke-opacity="${o.opacity ?? 1}" stroke-linecap="round"/>`;
    },
    path(cmds, o = {}) {
      const d = cmds.map(([c, ...v]) => c + v.map(n => +n.toFixed(2)).join(' ')).join('');
      const stroke = o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.strokeWidth ?? 1}" stroke-opacity="${o.strokeOpacity ?? 1}" stroke-linecap="round"` : '';
      out += `<path d="${d}" fill="${o.fill || 'none'}" fill-opacity="${o.opacity ?? 1}"${stroke}/>`;
    },
    circle(cx, cy, r, o) { out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${o.fill}"${o.opacity != null ? ` fill-opacity="${o.opacity}"` : ''}/>`; },
    begin(cls) { out += `<g class="${cls}">`; },
    end() { out += '</g>'; },
    // 光帶：裁在這一段醒著的長條裡（含兩端圓角），CSS 讓它從左滑到右（.fx-sheen，相位由 --flow 接續，每秒重畫也不會跳）
    sheen(x, y, w, h, x1, x2, fx) {
      const id = `${pre}s${uid++}`, gid = `${pre}g${uid++}`, bw = Math.min(60, Math.max(24, (x2 - x1) * .35));
      defs += `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/></clipPath>` +
        `<linearGradient id="${gid}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="${fx === 'flow' ? .45 : .7}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
      out += `<g clip-path="url(#${id})"><svg x="${x1}" y="${y}" width="${x2 - x1}" height="${h}" overflow="hidden"><rect class="fx-sheen" style="--fx-w:${(x2 - x1 + bw).toFixed(1)}px" x="${-bw}" y="0" width="${bw}" height="${h}" fill="url(#${gid})"/></svg></g>`;
    },
    bar(x, y, w, h, base, runs, runColor, o = {}) {
      const id = `${pre}c${uid++}`;
      defs += `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/></clipPath>`;
      out += `<g clip-path="url(#${id})"${o.opacity != null ? ` opacity="${o.opacity}"` : ''}><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${base}"/>` +
        runs.map(([a, b]) => `<rect x="${x + a * w}" y="${y}" width="${(b - a) * w}" height="${h}" fill="${runColor}"/>`).join('') + '</g>';
    },
    // 斜線（忙碌）：45° 條紋（線寬 2、間距 5），裁在 o.clip（長條的圓角形狀）裡
    hatch(x, y, w, h, color, o = {}) {
      const c = o.clip || { x, y, w, h, r: 0 }, cid = `${pre}c${uid++}`, pid = `${pre}p${uid++}`;
      defs += `<clipPath id="${cid}"><rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="${c.r || 0}"/></clipPath>` +
        `<pattern id="${pid}" patternUnits="userSpaceOnUse" width="${HATCH.pitch}" height="${HATCH.pitch}" patternTransform="rotate(45)"><rect width="${HATCH.width}" height="${HATCH.pitch}" fill="${color}"/></pattern>`;
      out += `<g clip-path="url(#${cid})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${pid})" fill-opacity="${o.opacity ?? 1}"/></g>`;
    },
    svg(label = tr('雙時區時間軸'), w = SIZE.w, h = SIZE.h) {
      return `<svg viewBox="0 0 ${w} ${h}" width="100%" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang TC', sans-serif" role="img" aria-label="${esc(label)}"><defs>${defs}</defs>${out}</svg>`;
    },
  };
}

/** 網頁用：整個 widget 的 SVG 字串 */
export function renderWidget(state, variant, order, t, opts) {
  return renderWith(svgPainter(), state, variant, order, t, opts).svg(describe(state, order, t));
}
