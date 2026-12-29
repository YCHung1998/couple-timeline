import { initWasm, Resvg } from '@resvg/resvg-wasm';
import wasm from '@resvg/resvg-wasm/index_bg.wasm';
let ready, font;
export async function toPng(svg, env) {
  ready ||= initWasm(wasm);
  await ready;
  if (!font) {
    const response = await env.ASSETS.fetch('https://assets.local/fonts/NotoSansTC.ttf');
    if (!response.ok) throw Error('font unavailable');
    font = new Uint8Array(await response.arrayBuffer());
  }
  const source = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
    .replace(/<text ([^>]*?)fill="(#[0-9a-fA-F]{6})"/g, '<text $1fill="$2" stroke="$2" stroke-width=".35"')
    .replace('width="100%"', '').replace(/font-family="[^"]+"/, 'font-family="Noto Sans TC"');
  const drawing = new Resvg(source, {fitTo: {mode:'zoom',value:2},font:{fontBuffers:[font],defaultFontFamily:'Noto Sans TC',loadSystemFonts:false}});
  let image;
  try { image = drawing.render(); return image.asPng(); }
  finally { image?.free(); drawing.free(); }
}
