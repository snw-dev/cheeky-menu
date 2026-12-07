// Builds cheeky-menu.global.js (plain <script>, works from file://) from cheeky-menu.js.
// Usage: node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const src = readFileSync(new URL('./cheeky-menu.js', import.meta.url), 'utf8');
const [banner, ...rest] = src.split('*/');
const body = rest
  .join('*/')
  .replace(/^export default \w+;\s*$/m, '')
  .replace(/^export function /gm, 'function ');
const out = `${banner}*/
// Generated from cheeky-menu.js by build.mjs. Do not edit. Exposes window.CheekyMenu.
(function () {${body.replace(/\n(?=.)/g, '\n  ')}
  window.CheekyMenu = { cheekyMenu };
})();
`;
writeFileSync(new URL('./cheeky-menu.global.js', import.meta.url), out);
console.log('Wrote cheeky-menu.global.js');
