// Cây xăng Dũng Thủy, bến xe khách Thạch Quảng, sân bóng cạnh bến
import * as T from 'three';

export function benXe(canh, {datN, nha, chuNoi, san, be, cay, xe, xeTai, bienDung, dat}) {
  const {box, wall, inn, win, sign, cyl, add, moto, gable, M, gy, rr, W3, grp, palm, tx} = canh;
  { // ===== Xăng dầu Dũng Thủy
    const g = datN('xang'), [, , , , w, d] = nha.xang, z = d / 2, xanh = '#2559a8', camDo = '#e2532f';
    // nhà bán hàng phía sau
    box(g, w, 4.3, d, wall('#e9ece8'), 0, 0, 0);
    for (const x of [-5.8, -1.6, 2.6]) {
      box(g, 2.9, 2.8, .08, canh.DP.phong.hall, x, 0, z + .04);
      box(g, 3.1, .14, .16, '#9bb7cf', x, 2.8, z + .06);
    }
    win(g, 1.7, 1.4, 6.6, 1.2, z + .02, '#4d7ba8');
    // mái che
    const mz = z + 7.4, md = 16.5, mw = 18.4, my = 5.2;
    box(g, mw, .95, md, xanh, 0, my + .38, mz - 1);
    box(g, mw + .06, .38, md + .06, camDo, 0, my, mz - 1);
    box(g, mw - .3, .05, md - .3, '#eef0ee', 0, my - .05, mz - 1);
    const mt = mz - 1 + md / 2;
    chuNoi(g, 16.4, 1.75, 'XĂNG DẦU DŨNG THỦY', 0, my + 1.4, mt - .15);
    for (let i = 0; i < 9; i++)
      box(g, .05, 1.5, .05, '#8b9094', -7.6 + i * 1.9, my + 1.3, mt - .3);
    for (const [x, zz, r] of [[mw / 2 - .7, mt + .08, 0], [mw / 2 + .08, mt - .8, Math.PI / 2], [-mw / 2 + .7, mt + .08, 0]]) {
      const e = sign(g, 1.05, 1.1, '#f3f4f2', [['P', .5, .52, .8, '#e2662b']], x, my + .16, zz, {px: 128});
      e.rotation.y = r;
    }
    for (const zz of [z + 1.2, mt - 2.2])
      for (const x of [-7.2, -2.4, 2.4, 7.2]) {
        cyl(g, .27, my, '#c8cfd2', x, 0, zz, {n: 16});
        cyl(g, .29, 2.1, xanh, x, 0, zz, {n: 16});
        cyl(g, .295, .25, camDo, x, 2.1, zz, {n: 16});
      }
    sign(g, 6.6, 1.05, '#f1f0ec', [['CỬA HÀNG XĂNG DẦU DŨNG THỦY', .5, .52, .4, '#c9252d']], 3.7, my - 1.2, mt - 2.3, {px: 512});
    sign(g, 5.4, .95, '#f1f0ec', [['Kính Chào Quý Khách', .5, .52, .5, '#2f8a4c']], -4.4, my - 1.1, mt - 2.3, {px: 512});
    for (const x of [-5, 0, 5]) { // đảo bơm
      box(g, 3.4, .2, 1.1, '#d8d4c8', x, 0, mt - 5.2);
      box(g, 3.5, .1, 1.2, '#e0b83a', x, 0, mt - 5.2);
      for (const e of [-.85, .85]) {
        box(g, .95, 2.05, .6, '#eef0ee', x + e, .2, mt - 5.2);
        for (const s of [-1, 1]) {
          box(g, .72, .42, .04, '#1c2830', x + e, 1.55, mt - 5.2 + s * .31);
          box(g, .72, .2, .04, xanh, x + e, 1.28, mt - 5.2 + s * .31);
          box(g, .5, .5, .04, camDo, x + e, .5, mt - 5.2 + s * .31);
        }
        box(g, .1, .5, .16, '#22272b', x + e + .55, 1, mt - 5.2);
        add(g, new T.TorusGeometry(.32, .028, 6, 14, Math.PI), '#22272b', x + e + .55, .95, mt - 5.2, {r: [0, 0, Math.PI]});
      }
    }
    moto(g.localToWorld(new T.Vector3(-3, 0, mt - 3.4)), g.rotation.y + .3, '#7a2024');
    moto(g.localToWorld(new T.Vector3(8.4, 0, z + 2.8)), g.rotation.y + 1.4, '#2b2f36');
    san([[-47, -2645], [-29, -2690], [.5, -2690], [5.5, -2616]], be, .08, 3);
    san([[-44, -2625], [-47, -2645], [5.5, -2616], [2, -2613]], be, .08, 3);
    for (const [x, y, h, r] of [[7, -2594.9, 11, 5], [8.6, -2604, 11, 5], [7, -2621, 12, 4.6], [4.4, -2647.6, 12.5, 5], [1.5, -2664, 12, 5]])
      cay('A', x, y, h, r);
    xeTai(-20, -2678, .93, -.36, '#3d4238', '#5a5f55', '#6c7168');
    bienDung(5.8, -2628.6, .97, .1, 1.5, 3, .35, '#23252c', [['GARA Ô TÔ', .5, .09, .1, '#e9c9a0'], ['THÀNH THẮNG', .5, .19, .07, '#fff'], ['Chuyên', .5, .42, .09, '#e58a9a'], ['MÁY', .5, .58, .15, '#fff'], ['GẦM', .5, .74, .15, '#fff']]);
    bienDung(5, -2637.4, .97, .3, 1.1, 1.9, .3, '#e4e6e2', [['RỬA XE', .5, .2, .13, '#b33a35'], ['Ô TÔ · XE MÁY', .5, .4, .08, '#33404a'], ['BƠM VÁ', .5, .62, .12, '#1f5fa8'], ['THAY DẦU', .5, .82, .1, '#33404a']]);
  }

  { // ===== Bến xe khách Thạch Quảng
    const g = datN('benxe'), [, , , , w, d] = nha.benxe, z = d / 2, vo = wall('#ead2ae');
    box(g, w, 5.3, d, vo, 0, 0, 0);
    gable(g, w - .5, d - 1.5, 5.3, 2.6, 'red', 0, -.8, .5, '#e0c8a6');
    box(g, w, 2.5, .35, '#c9c6d2', 0, 5.3, z - .1);
    sign(g, w - .2, 2.3, '#c6c4d0', [['BẾN XE KHÁCH THẠCH QUẢNG', .5, .54, .6, '#cf2230', '#efe6ea']], 0, 5.4, z + .12, {mw: .95});
    box(g, w + .3, .16, 1.1, '#d8d2c4', 0, 5.15, z + .4);
    box(g, 2.8, 3.1, .1, canh.DP.phong.hall, 0, 0, z + .04);
    for (const s of [-1, 1]) {
      box(g, .14, 3.1, .16, '#5d6a74', s * 1.4, 0, z + .08);
      for (const x of [4.2, 8.4]) {
        box(g, 3.1, 1.6, .1, '#3f78c0', s * x, 1.3, z + .05);
        for (const k of [-.52, .52])
          box(g, .05, 1.6, .12, '#dfe6ea', s * x + k, 1.3, z + .07);
        box(g, 3.4, .12, .3, '#d8c9a8', s * x, 1.16, z + .1);
      }
    }
    sign(g, .8, 1.2, '#2a63b0', [['GIỜ', .5, .3, .24, '#fff'], ['XE', .5, .65, .24, '#fff']], 2.1, 1.6, z + .1, {px: 128});
    // dãy văn phòng, phòng vé
    for (const [k, h] of [['bxvp', 3.5], ['bxday', 3.1]]) {
      const e = datN(k), [, , , , W, dd] = nha[k];
      box(e, W, h, dd, wall('#e8dcbd'), 0, 0, 0);
      gable(e, W, dd, h, k == 'bxvp' ? 2.1 : 1.4, 'red', 0, 0, .6, '#e0d2ae');
      const n = Math.round(W / 4.4);
      for (let i = 0; i < n; i++)
        for (const s of [1, -1]) {
          const x = (i + .5) * W / n - W / 2;
          if (s > 0 && i % 2)
            box(e, 1.1, 2.3, .08, '#4d6d8f', x, 0, dd / 2 + .03);
          else if (s > 0)
            win(e, 1.6, 1.25, x, 1, dd / 2 + .02, '#3f6ea0');
          else
            box(e, 1.5, 1.2, .08, '#3f6ea0', x, 1.05, -dd / 2 - .03);
        }
    }
    { // vạch ô đỗ xe khách, mái chờ có ghế trước nhà bến
      for (let i = 0; i < 7; i++) box(dat(80.4 + i * .62, -2803.8 - i * 4.7, -.99, .13), .14, .02, 11, '#e9e4d2', 0, .09, 0, {c: false});
      const q = dat(88, -2829.6, -.99, .13);
      add(q, new T.BoxGeometry(7, .08, 2.8), canh.roofM('green', 8, 4), 0, 2.75, 0, {r: [.08, 0, 0]});
      for (const x of [-3.2, 0, 3.2]) cyl(q, .06, 2.7, '#8d9294', x, 0, -.9, {n: 8});
      for (const x of [-2.2, 1]) for (let i = 0; i < 4; i++) { box(q, .46, .05, .44, '#2f6a9a', x + i * .52, .44, -.4); box(q, .46, .44, .05, '#2f6a9a', x + i * .52, .5, -.62); box(q, .05, .44, .4, '#8d9294', x + i * .52, 0, -.4); }
      for (const x of [-3.6, 3.7]) canh.chau(q, x, .6, 1);
    }
    // cầu lên xe
    for (const [x, y] of [[78.6, -2833.6], [80, -2839.2]]) {
      const e = dat(x, y, .95, .31);
      add(e, new T.BoxGeometry(2.6, .16, 6), '#d9d6cc', 0, .42, 0, {r: [.13, 0, 0]});
      box(e, 2.6, .8, .2, '#c2beb2', 0, 0, -2.9);
    }
    san([[-10.5, -2794], [125, -2797], [122, -2845], [-17, -2831]], be, .08, 3.5);
    san([[-17, -2831], [122, -2845], [108, -2856], [38, -2860]], be, .075, 3.5);
    [['#2c69b4', 56, -2801.6], ['#d9a63c', 55.2, -2797.4]].forEach(([c, x, y], i) => xeTai(x, y, -.98, .2, c, undefined, i ? '#3f6f5a' : undefined));
    // xe khách: hai chiếc đỗ phía sau, ba chiếc chờ khách trước nhà bến
    for (const [x, y, fx, fy, c, m] of [[120, -2811, .1, 1, '#e9e6dc', '#c23a34'], [120, -2824, .1, 1, '#d9b43a', '#2f6b4a'], [79.5, -2806.6, -.99, .13, '#f0efe8', '#1f5fa8'], [80.3, -2811.6, -.99, .13, '#f0efe8', '#c8232c'], [82.4, -2826.6, -.99, .13, '#e8b13a', '#b3202a']])
      xe.coach(dat(x, y, fx, fy), c, m);
    for (const [x, y, h, r] of [[37.2, -2811.9, 8, 4.4], [66, -2829.9, 9, 4.2], [58.3, -2834.7, 9.5, 5], [69.4, -2790.5, 8.5, 4.4], [77.1, -2791.5, 8.5, 4], [86.5, -2793.4, 8, 3.8], [96, -2794, 8, 3.8], [108, -2794.6, 8, 3.8], [119, -2795.6, 8, 3.8], [128.5, -2797, 9, 4.6], [125.6, -2814, 8, 4.4]])
      cay('A', x, y, h, r);
    bienDung(-13.4, -2839.4, -.95, .3, 2.6, 2.4, 3.6, '#e3b93a', [['BẾN XE KHÁCH', .5, .3, .2, '#b3202a'], ['THẠCH QUẢNG', .5, .56, .2, '#b3202a'], ['ĐÓN TRẢ KHÁCH · GỬI HÀNG', .5, .82, .1, '#1f4f8a']]);
  }
  { // hàng cau vua và bồn hoa dọc đường trước bến
    const xanhLa = '#5f8a3c';
    for (let i = 0; i < 10; i++) {
      const y = -2787 + i * 8.2, x = -13.4 + (y + 2786.9) * .159 + 9.4, z = gy(x, y), h = rr(6.2, 7.8), v = W3(x, y, z), g = grp(v, 0);
      cyl(g, .27, h, '#b7ad9b', 0, -.2, 0, {n: 12, r1: .17});
      cyl(g, .19, 1.3, xanhLa, 0, h - .3, 0, {n: 10, r1: .12});
      palm(W3(x, y, z + .6), h + .3, 13, 3.1);
      for (let k = 0; k < 5; k++)
        cay('S', x + rr(-1, 1), y - 3.6 + k * 1.5, rr(.8, 1.5), rr(.6, .85));
      const b = dat(x - 1.9, y, 1, -.16);
      box(b, 8, .28, .2, '#a49c8c', 0, -.06, 0);
    }
  }
  { // sân bóng cỏ nhân tạo cạnh bến
    const Q = [[108.8, -2785.4], [135.7, -2791.4], [146.8, -2746], [117.4, -2742]];
    san(Q, M('#fff', {side: T.DoubleSide, roughness: 1, map: tx(512, 768, (c, W, H) => {
      for (let i = 0; i < 14; i++) {
        c.fillStyle = i % 2 ? '#3c6d4a' : '#2f5c40';
        c.fillRect(0, i * H / 14, W, H / 14 + 1);
      }
      c.strokeStyle = '#dfe8dc';
      c.lineWidth = 4;
      c.strokeRect(24, 24, W - 48, H - 48);
      c.beginPath();
      c.moveTo(24, H / 2);
      c.lineTo(W - 24, H / 2);
      c.moveTo(W / 2 + 60, H / 2);
      c.arc(W / 2, H / 2, 60, 0, 7);
      c.stroke();
      for (const y of [24, H - 124])
        c.strokeRect(W / 2 - 110, y, 220, 100);
    })}), .12, 2, 0);
    for (let k = 0; k < 4; k++) {
      const a = Q[k], b = Q[(k + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 7);
      for (let i = 0; i < n; i++) {
        const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n, g = dat(x, y, 1, 0);
        cyl(g, .05, 6, '#8fa39a', 0, 0, 0, {n: 6});
      }
      const g = dat((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[1] - a[1]) / L, -(b[0] - a[0]) / L);
      for (const y of [1, 5.9])
        box(g, L, .04, .04, '#8fa39a', 0, y, 0);
    }
    for (const [x, y, s] of [[122.9, -2786.8, 1], [131.4, -2745.6, -1]]) { // khung thành
      const g = dat(x, y, -.2 * s, .98 * s);
      for (const e of [-1.5, 1.5])
        cyl(g, .05, 2, '#f2f2ee', e, 0, 0, {n: 8});
      box(g, 3.1, .1, .1, '#f2f2ee', 0, 2, 0);
    }
  }
}
