// Vẽ biểu tượng app (lúc thêm game vào màn hình chính): mặt trống đồng, sao 14 cánh, chim Lạc bay vòng quanh.
//   node tools/make-app-icons.mjs     ghi src/ui/app/icon-512.png, icon-192.png, icon-180.png
// Hình nằm gọn trong vòng tròn giữa rộng 80%, vì Android có thể cắt biểu tượng thành hình tròn.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mo} from './tests/browser.mjs';

const RA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/ui/app');
const diem = (r, g) => [256 + r * Math.sin(g), 256 - r * Math.cos(g)].map(x => x.toFixed(1)).join(' ');
const vong = (n, f) => Array.from({length: n}, (_, i) => f(i * 2 * Math.PI / n, i)).join('');
const sao = 'M' + Array.from({length: 28}, (_, i) => diem(i % 2 ? 34 : 98, i * Math.PI / 14)).join('L') + 'Z';
// chim Lạc bay sang phải: mỏ dài, mào, cánh giương, đuôi xòe
const chim = 'M50 -3 L25 -8 Q17 -15 4 -13 L-9 -10 L-13 -31 Q-29 -25 -31 -9 L-55 -12 L-40 -2 L-57 9 L-28 6 Q-20 23 -5 25 L0 8 Q15 6 24 -2 Z';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
<defs><radialGradient id="n"><stop offset="0" stop-color="#c8372a"/><stop offset=".62" stop-color="#96201a"/><stop offset="1" stop-color="#4a0f0c"/></radialGradient>
<linearGradient id="v" gradientUnits="userSpaceOnUse" x1="90" y1="60" x2="420" y2="450"><stop offset="0" stop-color="#ffe9ad"/><stop offset=".5" stop-color="#e9b95c"/><stop offset="1" stop-color="#b87a2a"/></linearGradient></defs>
<rect width="512" height="512" fill="url(#n)"/>
<g fill="none" stroke="url(#v)"><circle cx="256" cy="256" r="198" stroke-width="10"/><circle cx="256" cy="256" r="112" stroke-width="6"/></g>
<g fill="url(#v)"><path d="${sao}"/></g>
${vong(6, g => `<path transform="translate(${diem(155, g)}) rotate(${(g * 180 / Math.PI).toFixed(1)}) scale(1.12)" fill="#f3cd7c" d="${chim}"/>`)}
<circle cx="256" cy="256" r="15" fill="#96201a"/></svg>`;

const b = await mo();
try {
  const p = await b.tab();
  fs.mkdirSync(RA, {recursive: true});
  for (const c of [512, 192, 180]) {
    await p.goi('Emulation.setDeviceMetricsOverride', {width: c, height: c, deviceScaleFactor: 1, mobile: false});
    await p.chay(`document.documentElement.innerHTML = ${JSON.stringify('<body style="margin:0;height:100vh;overflow:hidden">' + svg)}; 0`);
    const {data} = await p.goi('Page.captureScreenshot', {format: 'png'});
    fs.writeFileSync(path.join(RA, `icon-${c}.png`), Buffer.from(data, 'base64'));
  }
} finally {
  await b.dong();
}
