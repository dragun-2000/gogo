// Chụp ảnh nền của Cờ X O (thẻ chọn trò, màn tải): node tools/tic-tac-toe-cover.mjs THƯ_MỤC [game.html], sau npm run build.
// Ra tic-tac-toe.png (ngang) và tic-tac-toe-tall.png (dọc); thu nhỏ, đổi sang webp rồi lưu vào src/ui/maps
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mo} from './tests/browser.mjs';

const [RA, TRANG = fileURLToPath(new URL('../../game.html', import.meta.url))] = process.argv.slice(2), cho = ms => new Promise(r => setTimeout(r, ms));
const chup = async (ten, w, h, P, Q, fov) => {
  const b = await mo(w, h);
  try {
    const p = await b.tab();
    await p.goi('Page.navigate', {url: pathToFileURL(TRANG) + '#xo=1'});
    for (let i = 0; i < 300 && !await p.chay('!!window.G').catch(() => false); i++) await cho(200);
    await p.chay(`(() => {
      document.getElementById('xo').style.visibility = 'hidden';
      chayKhung(90);
      const X = [[-1, 3], [0, 2], [1, 1], [2, 0], [3, -1], [-2, 1], [2, 3]], O = [[0, 1], [1, 0], [2, 1], [3, 1], [1, -2], [-1, 0]];
      for (const [b, L] of [[0, X], [1, O]]) for (const [x, z] of L) {
        const g = XO.quanMoi(b);
        g.position.set(x, .34, z);
        g.rotation.set(-Math.PI / 2 + .4, 0, 0);
        g.scale.setScalar(.72);
        g.userData.sang(b ? 0 : .35);
        XO.S.add(g);
      }
      XO.nguoi[1].quayMat = 0;
      XO.ghim(${JSON.stringify(P)}, ${JSON.stringify(Q)}, ${fov});
      chayKhung(2); return 0; })()`);
    await cho(300);
    await p.anh(path.join(RA, ten + '.png'));
  } finally { await b.dong(); }
};
await Promise.all([chup('tic-tac-toe', 1600, 900, [-.9, 3.9, 13.6], [0, 1.4, 3.4], 37), chup('tic-tac-toe-tall', 1080, 1620, [-1.3, 3.9, 13.2], [-.7, 1.3, 4], 46)]);
