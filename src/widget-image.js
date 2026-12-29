import { previewFamily } from '../public/core.mjs';

export function widgetSvg(state, params, now) {
  const me = params.get('me') === '1' ? 1 : 0;
  const family = ['small','large'].includes(params.get('size')) ? params.get('size') : 'medium';
  const v = params.get('v');
  if (['A','B','C'].includes(v)) {
    state = structuredClone(state);
    state.people[me].variant = v;
  }
  return previewFamily(state, [me, 1-me], now, family);
}
