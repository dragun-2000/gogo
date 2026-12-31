// Chụp các địa điểm có chỗ đứng (dung trong village/region/places.js) và vài góc phố trung tâm ở tầm mắt người chơi, để so trước và sau khi sửa cảnh.
//   node tools/tests/places.mjs THƯ_MỤC_RA [tên,tên]       bản web, xã dựng sẵn
import fs from 'node:fs';
import path from 'node:path';
import {moMay} from '../film/camera.mjs';
import {NOI_XA} from '../../src/village/region/places.js';

const ra = path.resolve(process.argv[2]), chon = process.argv[3]?.split(',');
const PHO = { // [mắt x, y, cao], [nhìn x, y, cao]
  'cross-north': [[45, -2492, 1.9], [47, -2440, 3]], 'cross-south': [[49, -2425, 1.9], [44, -2475, 3]], 'cross-east': [[20, -2455, 1.9], [70, -2453, 3]],
  'street-north': [[52, -2380, 1.9], [58, -2320, 3]], 'street-south': [[38, -2530, 1.9], [30, -2600, 3]], 'above': [[95, -2530, 30], [45, -2440, 2]]
};
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-');
const VIEC = {...PHO, ...Object.fromEntries(NOI_XA.filter(q => q.dung && q.y < -1700).map(({n, dung: [x, y, u, v]}) => [slug(n), [[x, y, 1.9], [x + u * 20, y + v * 20, 3]]]))};
fs.mkdirSync(ra, {recursive: true});
const m = await moMay(1280, 720);
try {
  for (const [ten, [e, l]] of Object.entries(VIEC)) {
    if (chon && !chon.includes(ten)) continue;
    await m.cho(e, l, 62, [e[0], e[1]]);
    fs.writeFileSync(path.join(ra, ten + '.png'), Buffer.from((await m.p.goi('Page.captureScreenshot', {format: 'png'})).data, 'base64'));
    const [tam, lenh] = await m.p.chay('(() => { const R = G.tran.R; R.info.autoReset = false; R.info.reset(); G.tran.HET(); const r = [R.info.render.triangles, R.info.render.calls]; R.info.autoReset = true; return r; })()');
    console.log(ten, 'tam giác', tam, 'lệnh vẽ', lenh);
  }
} finally {
  await m.dong();
}
process.exit(0);
