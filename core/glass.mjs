// ───────────────────────── 毛玻璃背景（透明小工具，v1.2.0-dev.6） ─────────────────────────
// 小工具本身做不出「真的」模糊（iOS 不給第三方小工具看到桌布）。做法：使用者截一張空白主畫面 → 裁出小工具背後那一塊 →
// 模糊（Scriptable 的 WebView canvas）→ 存起來；每次畫小工具時：模糊桌布 → 依亮度調整濃淡的玻璃色 → 亮邊 → 內容。
// 每款 iPhone 主畫面上小工具的位置（截圖像素，依截圖高度查）：出自 Maxwell Zeryck 的 mz_invisible_widget.js
// （https://gist.github.com/mzeryck/3a97ccd1e059b3afa3c6666d27a496c9，MIT License，Copyright (c) 2024 Maxwell Zeryck）。
// small＝小型的邊長；medium＝中型的寬；large＝大型的高；left/right＝左右欄的 x；top/middle/bottom＝上中下列的 y。
// text／notext＝主畫面圖示「小（有名字）」／「大（沒有名字）」；2436 的 x／mini＝iPhone X、XS、11 Pro／12 mini、13 mini
const PZ = (small, medium, large, left, right, top, middle, bottom) => ({ small, medium, large, left, right, top, middle, bottom });
export const PHONE_SIZES = {
  2868: { name: '16 Pro Max', text: PZ(510, 1092, 1146, 114, 696, 276, 912, 1548), notext: PZ(530, 1138, 1136, 91, 699, 276, 882, 1488) },
  2796: { name: '16 Plus、15 Plus、15 Pro Max、14 Pro Max', text: PZ(510, 1092, 1146, 98, 681, 252, 888, 1524), notext: PZ(530, 1139, 1136, 75, 684, 252, 858, 1464) },
  2622: { name: '16 Pro', text: PZ(486, 1032, 1098, 87, 633, 261, 872, 1485), notext: PZ(495, 1037, 1035, 84, 626, 270, 810, 1350) },
  2556: { name: '16、15、15 Pro、14 Pro', text: PZ(474, 1017, 1062, 81, 624, 240, 828, 1416), notext: PZ(495, 1047, 1047, 66, 618, 243, 795, 1347) },
  1334: { name: 'SE（第 2、3 代）', text: PZ(296, 642, 648, 54, 400, 60, 412, 764), notext: PZ(309, 667, 667, 41, 399, 67, 425, 783) },
  2778: { name: '14 Plus、13 Pro Max、12 Pro Max', all: PZ(510, 1092, 1146, 96, 678, 246, 882, 1518) },
  2688: { name: '11 Pro Max、XS Max', all: PZ(507, 1080, 1137, 81, 654, 228, 858, 1488) },
  2532: { name: '14、13、13 Pro、12、12 Pro', all: PZ(474, 1014, 1062, 78, 618, 231, 819, 1407) },
  2436: { name: 'X、XS、11 Pro／12 mini、13 mini', x: PZ(465, 987, 1035, 69, 591, 213, 783, 1353), mini: PZ(465, 987, 1035, 69, 591, 231, 801, 1371) },
  1792: { name: '11、XR', all: PZ(338, 720, 758, 55, 437, 159, 579, 999) },
  1624: { name: '11、XR（放大顯示）', all: PZ(310, 658, 690, 46, 394, 142, 522, 902) },
  2208: { name: '6s Plus、7 Plus、8 Plus', all: PZ(471, 1044, 1071, 99, 672, 114, 696, 1278) },
  2001: { name: '6s Plus、7 Plus、8 Plus（放大顯示）', all: PZ(444, 963, 972, 81, 600, 90, 618, 1146) },
  1136: { name: 'SE（第 1 代）', all: PZ(282, 584, 622, 30, 332, 59, 399, 399) },
};
/** 這個截圖高度要再問哪一種（'text'/'notext' 圖示大小、'x'/'mini' 機型）；不用問回傳 null；不支援的高度回傳 undefined */
export const glassVariants = h => { const e = PHONE_SIZES[h]; return !e ? undefined : e.all ? null : Object.keys(e).filter(k => k !== 'name'); };
/** 小工具在截圖上的位置：family＝small/medium/large；pos＝medium、large：top/middle/bottom，small：'top left'…'bottom right' */
export function glassCrop(h, family, pos, variant) {
  const e = PHONE_SIZES[h];
  if (!e) return null;
  const p = e.all || e[variant] || e[Object.keys(e).find(k => k !== 'name')];
  const [row, col] = String(pos).toLowerCase().split(' ');
  const y = p[family === 'large' && row === 'bottom' ? 'middle' : row];
  if (y == null) return null;
  return { x: family === 'small' ? p[col === 'right' ? 'right' : 'left'] : p.left, y, w: family === 'small' ? p.small : p.medium, h: family === 'large' ? p.large : p.small };
}
/** 玻璃上的字：比實心底色時亮一點／深一點（像 iOS 材質上的 vibrancy），玻璃才能疊淺一點、多透出桌布的顏色 */
export const GLASS_TEXT = {
  dark: { secondary: '#C7C7CC', tick: '#D1D1D6', dim: '#AEAEB2' },
  light: { secondary: '#3C3C43', tick: '#48484A', dim: '#636366' },
};
/** 玻璃要多深：桌布模糊後的平均色 avg，深色風格疊黑、淺色風格疊白，疊到玻璃上的次要字（GLASS_TEXT）對比至少 3:1、主要字 4.5:1。
 *  回傳 { tint: 疊的顏色, alpha, bg: 疊完的平均色（小工具裡「墊底色」的小區塊用這個，跟玻璃融在一起）} */
export function glassTint(avg, light) {
  const tint = light ? '#ffffff' : '#000000', min = light ? .22 : .18;
  const ok = c => light ? lum(c) >= .35 : lum(c) <= .15;
  let a = min;
  while (a < .92 && !ok(mixHex(avg, tint, a))) a = Math.round((a + .02) * 100) / 100;
  return { tint, alpha: a, bg: mixHex(avg, tint, a) };
}
