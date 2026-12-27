// 網頁前端的原始碼（入口 public/app.js＋public/ui/*.js）合在一起，給「檢查程式裡有沒有某種寫法」的測試用
import { readFileSync, readdirSync } from 'node:fs';

const pub = new URL('../public/', import.meta.url);
export const appSource = () => ['app.js', ...readdirSync(new URL('ui/', pub)).filter(f => f.endsWith('.js')).sort().map(f => 'ui/' + f)]
  .map(f => readFileSync(new URL(f, pub), 'utf8')).join('\n');
