// Kiểm từng chiêu của từng anh hùng: đúng con số, nhảy không né được, miễn chiêu, hồi chiêu. Mất vài giây.
//   node tools/tests/skills.mjs [--shots=THƯ_MỤC]
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mo} from './browser.mjs';

const TEP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../game.html');
const ANH = process.argv.find(a => a.startsWith('--shots='))?.slice(8);

// Đường trống, không bẫy, máy không ra chiêu. `q` là người chịu đòn, luôn chạy thẳng cùng tốc độ với `r`.
const CHUAN_BI = `
  window.B = G.BAN;
  window.xepTran = (id, cachQ, tQ = 0) => {
    B.chonAnhHung(id);
    G.batdau(0);
    while (G.pha !== 'chay') G.tick(.02);
    const [r, q] = G.RC;
    window.r = r; window.q = q;
    G.RC.forEach((x, i) => { x.cd = i ? [1e9, 1e9, 1e9] : [0, 0, 0]; x.kn = 0; x.kh = 0; x.toc = 0; x.inv = 0; if (i > 1) x.xong = 1; });
    r.m = 200; r.t = 0; r.v = G.V0;
    window.giu = {cachQ, tQ, nhip: 0, h: 0};
    q.m = r.m + cachQ; q.t = tQ; q.v = G.V0;
    r.mien = q.mien = 0;
  };
  // Ép q giữ khoảng cách tới khi trúng để đòn nào cũng có dịp chạm
  window.nhip = (theo = true) => {
    B.im(); G.BAY = []; G.GOI = [];
    if (theo) { q.m = r.m + giu.cachQ; q.t = giu.tQ; q.v = r.v; }
    q.h = giu.h; q.vh = 0; q.tt = q.t;
    G.tick(.02);
  };
  window.dinhMinh = z => z.troi > G.tDua || z.cham > G.tDua;
  window.dinh = (loai) => loai === 'giu' ? q.troi > G.tDua : q.cham > G.tDua;
`;

const DO = `(() => {
  const loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
  let so = 0;
  for (const a of B.ANH_HUNG) {
    ok(a.chieu.length === 3 && ['cham', 'giu', 'nhanh'].every((l, i) => a.chieu[i].loai === l), a.ten + ': sai thứ tự ba loại chiêu');
    a.chieu.forEach((c, i) => {
      so++;
      const ten = a.ten + ' / ' + c.ten, L = B.LOAI_CHIEU[c.loai];
      if (c.loai === 'nhanh') {
        xepTran(a.id, -200);
        r.cham = G.tDua + 2;
        ok(B.tung(r, i), ten + ': không ra được');
        ok(r.cham === 0, ten + ': chưa xoá chậm');
        const t0 = G.tDua, m0 = r.m;
        let nhat = 0;
        while (r.nhanh > G.tDua) { nhip(false); nhat = Math.max(nhat, r.v); }
        ok(Math.abs(G.tDua - t0 - L.giay) < .05, ten + ': kéo dài ' + (G.tDua - t0));
        ok(Math.abs(nhat - G.V0 * L.he) < .01, ten + ': tốc độ ' + nhat);
        while (r.cd[i] <= G.tDua) nhip(false);
        ok(!B.tung(r, i), ten + ': không phải chờ hồi');
        r.cd[i] = 0; r.troi = G.tDua + 1;
        ok(!B.tung(r, i), ten + ': đang bị giữ chân mà vẫn dùng được');
        return;
      }
      const K = B.KIEU[c.kieu], cach = c.kieu === 'bay' ? -5 : 5;
      // 1. trúng, đúng số giây và tốc độ
      xepTran(a.id, cach);
      ok(B.tung(r, i), ten + ': không ra được');
      const t0 = G.tDua;
      while (!dinh(c.loai) && G.tDua < t0 + 6) nhip();
      ok(dinh(c.loai), ten + ': không trúng');
      ok(G.tDua - t0 >= K.bao - .03, ten + ': báo trước chỉ ' + (G.tDua - t0));
      const t1 = G.tDua, m1 = q.m, v = [];
      while (dinh(c.loai)) { q.kn = 0; nhip(false); v.push(q.v); }
      ok(Math.abs(G.tDua - t1 - L.giay) < .05, ten + ': kéo dài ' + (G.tDua - t1));
      const cuoi = v[v.length - 3];
      if (c.loai === 'giu') ok(q.m - m1 < .2, ten + ': bị giữ mà vẫn đi ' + (q.m - m1));
      else {
        // so với tốc độ của chính người đó khi hết chậm
        const cham = cuoi;
        for (let n = 0; n < 60; n++) nhip(false);
        ok(Math.abs(cham / q.v - L.he) < .02, ten + ': còn ' + cham / q.v + ' tốc độ');
      }
      // 2. hồi chiêu
      ok(r.cd[i] === t0 + L.hoi, ten + ': hồi sai');
      // 3. vừa dính xong thì được miễn
      ok(q.mien > t1 + L.giay + B.MIEN - .1, ten + ': không được miễn chiêu');
      r.cd[i] = 0; giu.cachQ = cach;
      const m = q.mien = G.tDua + 20;
      if (B.tung(r, i)) for (let n = 0; n < 150; n++) nhip();
      ok(q.mien === m, ten + ': trúng cả khi đang miễn');
      // 4. đang nhảy vẫn dính; chiêu phủ vùng đường thì đứng ngoài vùng không dính
      xepTran(a.id, cach);
      B.tung(r, i);
      for (const x = G.tDua; !dinh(c.loai) && G.tDua < x + 4;) { giu.h = .9; nhip(); }
      ok(dinh(c.loai), ten + ': nhảy mà vẫn né được');
      if (K.ne) {
      xepTran(a.id, cach);
      if (c.kieu === 'mua') giu.tQ = G.W - .3;
      else giu.tQ = Math.min(K.bk, G.W * .74) + .3;
      B.tung(r, i);
      for (const x = G.tDua; G.tDua < x + 4;) nhip();
      ok(!q.mien, ten + ': đứng ngoài vùng mà vẫn dính');
      }
      // 4b. ai dính. Người thứ hai, ba, tư (j < 4) cùng đội với r: đồng đội cũng phải dính
      const thu = (cho, giay) => {
        xepTran(a.id, cho[0]);
        const N = G.RC.slice(1), luc = [];
        G.RC.forEach((z, j) => { z.doi = j < 4 ? 1 : 2; });
        const xep = () => N.forEach((z, j) => { z.m = r.m + cho[j]; z.t = z.tt = 0; z.h = z.vh = 0; z.kn = 0; z.v = r.v; });
        N.forEach(z => Object.assign(z, {xong: 0, mien: 0, st: 0, troi: 0, cham: 0}));
        xep();
        ok(B.tung(r, i), ten + ': không ra được, người quanh cách ' + cho);
        for (const x = G.tDua; G.tDua < x + giay;) { xep(); nhip(); N.forEach((z, j) => { if (z.mien > 0) luc[j] ??= G.tDua - x; }); }
        ok(!r.mien && !dinhMinh(r), ten + ': tự trúng chiêu của mình');
        for (const z of G.RC) delete z.doi;
        return luc;
      };
      if (c.loai === 'giu') {
        // chỉ người gần nhất, trước hay sau
        for (const cho of [[-3, 5, 8, 20, K.tam - 1], [4, -6, -9, 15, 30], [K.tam - 1, K.tam + 5, -K.tam - 5, 99, 120]]) {
          const luc = thu(cho, 1.6);
          ok(luc[0] != null, ten + ': người gần nhất (' + cho[0] + ' m) không dính');
          ok(luc.filter(x => x != null).length === 1, ten + ': trói ' + luc.filter(x => x != null).length + ' người');
        }
        // không có ai trong tầm thì không tốn hồi chiêu
        xepTran(a.id, K.tam + 5);
        ok(!B.tung(r, i) && !(r.cd[i] > G.tDua), ten + ': không có ai trong tầm mà vẫn ra chiêu');
      } else {
        // cả hai phía đều dính, phía trước thì người xa dính trước người gần; người ngoài phạm vi thì không
        const x = Math.min(K.tam - 2, 40), luc = thu([10, x, -10, -x, K.tam + 8], 7);
        [10, x, -10, -x].forEach((m, j) => ok(luc[j] != null, ten + ': người cách ' + m + ' m không dính'));
        ok(luc[4] == null, ten + ': người ngoài phạm vi vẫn dính');
        ok(luc[1] < luc[0], ten + ': người gần dính trước người xa');
        // người quanh mình đang được miễn chiêu thì vẫn thả chỗ họ, không rơi sang người ở ngoài phạm vi
        xepTran(a.id, 8);
        q.mien = G.tDua + 3;
        Object.assign(G.RC[2], {xong: 0, mien: 0, m: r.m + K.tam + 60});
        ok(B.tung(r, i), ten + ': người ở gần đang miễn chiêu thì không ra được');
        ok(G.tran.DON_CHIEU.every(e => Math.abs((e.b ?? e.m ?? e.q?.m ?? r.m) - q.m) < 25), ten + ': rơi sang người ở ngoài phạm vi');
        // không có ai trong phạm vi thì rơi trước mặt người gần nhất, trước hay sau
        for (const m of [K.tam + 20, -K.tam - 20]) {
          const l = thu([m, 3 * m, 3.2 * m, -3 * m, 3.4 * m], 3);
          ok(l[0] != null && l.slice(1).every(x => x == null), ten + ': không có ai trong tầm thì phải rơi trước người gần nhất, cách ' + m + ' m');
        }
      }
      // 5. khiên
      xepTran(a.id, cach);
      q.kh = 1;
      B.tung(r, i);
      for (let x = G.tDua; G.tDua < x + 1.6;) nhip();
      ok(!q.kh && !dinh(c.loai), ten + ': khiên không chắn');
    });
  }
  // dính bẫy thì đứng đúng 1 giây
  xepTran(B.ANH_HUNG[0].id, -200);
  r.xong = 0;
  G.dinh(r, {k: 'coc', m: r.m, t: 0});
  const td = G.tDua;
  while (r.st > 0 && G.tDua < td + 5) nhip(false);
  ok(Math.abs(G.tDua - td - 1) < .05, 'hồi sinh sau ' + (G.tDua - td) + ' giây');
  return {loi, so, trang: LOI};
})()`;

const b = await mo();
let hong = 1;
try {
  const p = await b.tab();
  await p.vao(`${pathToFileURL(TEP).href}#c=3`);
  await p.chay(`chayKhung(6); G.treo = true; ${CHUAN_BI}; 0`);
  const {loi, so, trang} = await p.chay(DO);
  if (ANH) {
    fs.mkdirSync(ANH, {recursive: true});
    const ds = await p.chay('B.ANH_HUNG.map(a => a.id)');
    for (const id of ds)
      for (const i of [0, 1, 2]) {
        const kieu = await p.chay(`xepTran('${id}', 6); G.RC.forEach((x, j) => { if (j > 1) x.m = -99; }); window.nay = r.anh.chieu[${i}].kieu;
          if (nay === 'bay') { const t = r; q.anh = r.anh; q.cd = [0,0,0]; r.m = 200; q.m = 206; giu.cachQ = 6; B.tung(q, ${i}); } else B.tung(r, ${i});
          nay || 'nhanh'`);
        for (const [ten, giay] of [['bao', .4], ['trung', {duoi: 1.1, vong: .75, mua: 1.5, bay: .75, nhanh: 1}[kieu]]]) {
          await p.chay(`(() => { while (G.tDua - (r.ra?.t0 ?? q.ra?.t0 ?? window.t9) < 0 ) nhip(); window.t9 = r.ra?.t0 ?? q.ra?.t0 ?? t9; while (G.tDua < t9 + ${giay}) { nhip(!(q.troi > G.tDua)); G.ve(.02); } G.veHud(1); })()`);
          await p.anh(path.join(ANH, `${id}-${i + 1}-${ten}.png`));
        }
      }
  }
  hong = loi.length + trang.length;
  console.log([...loi, ...trang].join('\n') || `Đạt cả ${so} chiêu`);
} catch (e) {
  console.log('HỎNG', e.message);
} finally {
  await b.dong();
}
process.exitCode = hong ? 1 : 0;
