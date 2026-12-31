// Dựng dãy phố thật ở trung tâm Thạch Quảng theo bảng data/street-fronts.js (mặt tiền, biển hiệu, đồ trước cửa).
// Xếp chỗ: street-plan.js; biển: signboards.js. nhaPho do roadside.js gọi cho từng nhà.
import * as T from 'three';
import {tradeOf} from '../../graphics/shop-interiors.js';
import {houseDetails} from './house-details.js';
import {inBien} from './signboards.js';
import {PHO, PHO_SAU} from './street-plan.js';

// cao độ nền nhà: cao hơn mặt cỏ ở mọi góc nhà và ở sân trước, để cỏ không chồi lên nền
export function nenPho({gy}, b, cao) {
  const c = Math.cos(b.a), s = Math.sin(b.a), ra = b.fr ? b.d / 2 + (b.that.hien?.[0] || 0) + 1 : b.d / 2;
  let z = b.fr ? cao - .1 : -1e9;
  for (const u of [-b.w / 2, 0, b.w / 2])
    for (const v of [-b.d / 2, 0, ra]) { // v dương là phía ra đường
      const k = v * b.sd;
      z = Math.max(z, gy(b.x + u * c - k * s, b.y + u * s + k * c) + (v < 0 ? 0 : .12));
    }
  return b.fr ? Math.min(z, cao + .9) : z;
}

// Trả về hàm dựng một nhà trong bảng vào nhóm g (gốc ở tâm nhà, +z nhìn ra đường)
export function nhaPho(canh) {
  const {M, C, DP, add, box, cyl, wall, roofM, gable, win, shM, glass, dark, tx, moto, umb, flag, chau, car} = canh;
  // ba ảnh thay vì một: điện thoại thu nhỏ từng ảnh, dồn hết vào một tấm thì chữ nhoè
  const tam = e => (e.s[0] ?? e.s) > -390 ? 0 : (e.s[0] ?? e.s) > -575 ? 1 : 2, IN = [0, 1, 2].map(i => inBien(canh, [...PHO, ...PHO_SAU].filter(e => (e.s === undefined ? 0 : tam(e)) == i)));
  let nghe = 'home'; // trong nhà bày gì
  const nho = {}, HANG = ['#b83b35', '#d8a92f', '#2f6d9a', '#e0d9c8', '#2f7d57', '#8a5a3a'];
  const cuon = c => nho['c' + c] ??= M(c, {map: shM.map, normalMap: shM.normalMap, roughness: .55, metalness: .2});
  const ton = c => nho['t' + c] ??= M(c, {map: C.white.map || C.white, roughness: .6, metalness: .15});
  const chiTiet = houseDetails(canh), khungS = '#b9bdbe', nhom = '#cdd2d4';

  const mai = (g, w, d, h, kieu, tg, x = 0) => {
    const quay = kieu.startsWith('hoi'), k = quay ? kieu.split(':')[1] : kieu;
    if (k == 'bang') {
      box(g, w + .3, .22, d + .3, '#a8a59c', x, h, 0);
      box(g, w, .5, .16, wall(tg), x, h + .2, d / 2 - .06);
      return;
    }
    if (!quay)
      return gable(g, w, d, h, Math.min(2, d * .15), k, x, 0, .35, tg);
    const n = kieu.startsWith('hoi2') ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const q = new T.Group();
      q.position.x = x - w / 2 + (i + .5) * w / n;
      q.rotation.y = Math.PI / 2;
      g.add(q);
      gable(q, d, w / n, h, Math.min(2.2, w / n * .34), k, 0, 0, .3, tg);
    }
  };

  const gian = (g, loai, mau, w, x, z, h) => {
    const r = w - .16, c = Math.min(h - .35, 3);
    if (loai == 'mo')
      box(g, r, c, .08, DP.phong[nghe == 'home' ? 'grocery' : nghe], x, 0, z + .03);
    else if (loai == 'toi')
      box(g, r, c, .08, DP.phong[nghe], x, 0, z + .03);
    else if (loai == 'cuon') {
      box(g, r, c - .1, .08, mau ? cuon(mau) : shM, x, 0, z + .03);
      box(g, r, .24, .24, khungS, x, c - .1, z + .08);
    } else if (loai == 'ton')
      box(g, w, h - .1, .06, ton(mau), x, 0, z + .04);
    else if (loai == 'xep') {
      box(g, r, c, .05, DP.phong[nghe], x, 0, z + .01);
      const n = Math.max(4, Math.round(r / .24));
      for (let i = 0; i <= n; i++)
        box(g, .07, c - .1, .06, mau || '#8f9a93', x - r / 2 + i * r / n, 0, z + .08, {c: false});
      for (const y of [.5, 1.3, 2.1])
        box(g, r, .07, .05, mau || '#8f9a93', x, y, z + .1, {c: false});
    } else if (loai == 'kinh') {
      box(g, r, c, .06, DP.phong[(nghe == 'home' ? 'hall' : nghe) + 'Glass'], x, .06, z + .03);
      const n = Math.max(2, Math.round(r / 1.1));
      for (let i = 0; i <= n; i++)
        box(g, .06, c, .08, nhom, x - r / 2 + i * r / n, .06, z + .06, {c: false});
      for (const y of [.06, c * .78, c])
        box(g, r, .06, .08, nhom, x, y, z + .06, {c: false});
    } else if (loai == 'so')
      win(g, Math.min(1.5, r - .3), 1.4, x, 1, z + .02, '#6a4a32');
    else if (loai == 'go') {
      const k = Math.min(r - .1, 2.2), p = mau || '#6b4a33';
      box(g, k + .2, 2.5, .1, '#d9d3c4', x, 0, z + .02);
      for (const s of [-1, 1])
        box(g, k / 2 - .04, 2.36, .08, p, x + s * k / 4, .02, z + .06);
    } else if (mau) // tường ốp màu
      box(g, r, c, .05, mau, x, 0, z + .03);
  };

  const DO = {
    moto: (g, v, m, x, z, q) => moto(v, q.ry + Math.PI / 2 + Math.sin(x * 9) * .4, m),
    co: (g, v) => flag(v, 3.6),
    du: (g, v, m) => umb(v, m, 1.9, 2.4),
    chau: (g, v, m, x, z) => chau(g, x, z, 1.1),
    bui: (g, v, m, x) => DP.them('bui', v.x, v.y, v.z, 1.3 + Math.abs(Math.sin(x * 7)) * .7, .85),
    thung: (g, v, m, x, z) => { box(g, .5, .85, .55, m, x, .06, z); box(g, .56, .1, .6, m, x, .9, z); },
    ghe: (g, v, m, x, z) => { for (let i = 0; i < 3; i++) { box(g, .42, .07, .42, m, x + i * .5, .42, z); box(g, .42, .5, .05, m, x + i * .5, .45, z - .2); for (const a of [-.17, .17]) box(g, .04, .42, .38, m, x + i * .5 + a, 0, z); } },
    ban: (g, v, m, x, z) => { box(g, 1.7, .09, .8, '#7a4a2a', x, .62, z); for (const a of [-.7, .7]) box(g, .1, .62, .66, '#6b3f23', x + a, 0, z); },
    banan: (g, v, m, x, z) => {
      box(g, 1.2, .05, .7, '#c9cdce', x, .68, z);
      for (const a of [-.5, .5]) box(g, .05, .68, .5, '#8a8d8f', x + a, 0, z);
      for (const [a, b] of [[-.4, .65], [.35, .7], [-.3, -.65], [.4, -.6]]) { box(g, .32, .05, .32, '#c5342f', x + a, .4, z + b); box(g, .24, .4, .24, '#b02c28', x + a, 0, z + b); }
    },
    tulanh: (g, v, m, x, z) => { box(g, .75, 1.75, .7, m, x, .06, z); box(g, .6, 1.3, .03, '#26333a', x, .35, z + .36); },
    tu: (g, v, m, x, z) => {
      for (const a of [-.62, .62]) for (const b of [-.25, .25]) box(g, .05, 1.5, .05, m, x + a, .06, z + b);
      for (const y of [.08, .55, 1, 1.5]) box(g, 1.3, .04, .55, m, x, y, z);
      for (let i = 0; i < 9; i++) box(g, .22, .2, .26, HANG[i % 6], x - .42 + (i % 3) * .42, .12 + (i / 3 | 0) * .46, z);
    },
    hang: (g, v, m, x, z) => {
      for (let i = 0; i < 11; i++)
        box(g, .42, .3, .4, HANG[(i * 5 + (x * 3 | 0) + 60) % 6], x - .7 + (i % 4) * .46, .06 + (i / 4 | 0) * .3, z + Math.sin(i * 4 + x) * .1);
    },
    gach: (g, v, m, x, z) => { for (let i = 0; i < 6; i++) box(g, .95, .7 + (i % 3) * .18, .8, i % 2 ? '#b04a30' : '#9d4029', x - 1.1 + (i % 3) * 1.05, .05 + (i / 3 | 0) * .74, z); },
    nguoimau: (g, v, m, x, z) => {
      for (const a of [-.08, .08]) cyl(g, .06, .8, '#e6ded4', x + a, .1, z, {n: 6});
      cyl(g, .17, .75, m, x, .72, z, {n: 8, r1: .13});
      cyl(g, .035, .14, '#e6ded4', x, 1.45, z, {n: 6});
      add(g, new T.SphereGeometry(.1, 8, 6), '#ece5dc', x, 1.66, z);
      box(g, .4, .04, .3, nhom, x, .06, z);
    },
    quanao: (g, v, m, x, z) => { box(g, 1.3, .04, .04, nhom, x, 1.45, z); for (const a of [-.6, .6]) box(g, .04, 1.45, .4, nhom, x + a, 0, z); for (let i = 0; i < 8; i++) box(g, .1, .75, .36, HANG[i % 6], x - .5 + i * .14, .66, z); },
    bat: (g, v, m, x, z) => { add(g, new T.BoxGeometry(3.4, .05, 2.4), ton(m), x, 2.35, z, {r: [.32, 0, 0]}); for (const a of [-1.6, 1.6]) for (const b of [-1, 1]) cyl(g, .04, 2.3 - b * .33, '#8a8d8f', x + a, 0, z + b, {n: 6}); },
    xe: (g, v, m, x, z) => { box(g, .5, .06, .6, '#c22a30', x, .16, z); box(g, .5, 1.1, .05, '#c22a30', x, .16, z - .28); for (const a of [-.24, .24]) cyl(g, .11, .06, dark, x + a, .06, z - .2, {r: [0, 0, 1.57]}); },
    xerua: (g, v, m, x, z) => { box(g, .7, .34, 1.1, '#3f7f9a', x, .4, z); for (const a of [-.3, .3]) box(g, .05, .05, 1.9, '#c8a43a', x + a, .5, z - .4); add(g, new T.TorusGeometry(.2, .06, 6, 14), dark, x, .25, z + .75, {r: [0, 1.57, 0]}); },
    xeday: (g, v, m, x, z) => { box(g, 1.3, .8, .7, '#d9dcd8', x, .4, z); box(g, 1.3, .7, .04, glass, x, 1.2, z + .3); box(g, 1.5, .08, .9, '#2f8a5a', x, 1.95, z); for (const a of [-.6, .6]) { box(g, .04, .8, .04, nhom, x + a, 1.2, z); add(g, new T.TorusGeometry(.24, .04, 6, 16), dark, x + a * 1.2, .28, z, {r: [0, 1.57, 0]}); } },
    quay: (g, v, m, x, z) => { box(g, 2.6, 1.1, .9, '#e6e0dc', x, 0, z); box(g, 2.5, .5, .05, '#c5343a', x, .3, z + .46); for (const a of [-1.25, 1.25]) for (const b of [-.4, .4]) box(g, .05, 2, .05, nhom, x + a, 0, z + b); box(g, 2.7, .06, 1, nhom, x, 2, z); },
    xedap: (g, v, m, x, z) => { for (const a of [-.45, .45]) add(g, new T.TorusGeometry(.28, .025, 5, 18), dark, x, .31, z + a, {r: [0, 1.57, 0]}); box(g, .04, .04, .8, '#8a5ab0', x, .58, z); box(g, .04, .4, .04, '#8a5ab0', x, .5, z - .2); box(g, .5, .04, .04, nhom, x, .95, z + .4); box(g, .14, .06, .24, dark, x, .9, z - .22); },
    kinhtam: (g, v, m, x, z) => { box(g, 2.2, 1.5, .05, '#dfe5e6', x, .1, z, {r: [-.16, 0, 0]}); for (const a of [-1.05, 1.05]) box(g, .06, 1.4, .06, '#8a8d8f', x + a, 0, z - .3); },
    quat: (g, v, m, x, z) => { for (let i = 0; i < 3; i++) { cyl(g, .3, .12, '#2b2f33', x - i * .7, .65, z, {r: [1.57, 0, 0], n: 16}); cyl(g, .03, .6, '#8a8d8f', x - i * .7, 0, z, {n: 6}); } },
    oto: (g, v, m, x, z, q) => { const o = car(m); o.position.copy(v); o.rotation.y = q.ry + Math.PI / 2; canh.sc.add(o); },
  };

  // tấm bê tông dốc nối nền nhà với sân, mép ngoài nằm đúng trên mặt đất nghiêng
  const themM = M('#a39c8f', {side: T.DoubleSide, roughness: .95});
  const themDoc = (g, w, z0) => {
    g.updateMatrixWorld(true);
    const n = Math.ceil(w / 1.5), v = [], id = [], q = new T.Vector3();
    for (let i = 0; i <= n; i++) {
      const x = -w / 2 + i * w / n;
      g.localToWorld(q.set(x, 0, z0 + 1.7));
      const y = Math.min(.05, canh.gy(q.x, -q.z) + .21 - g.position.y);
      v.push(x, .05, z0, x, y, z0 + 1.7, x, -1, z0 + 1.7);
      if (i) {
        const k = i * 3;
        id.push(k - 3, k - 2, k, k, k - 2, k + 1, k - 2, k - 1, k + 1, k + 1, k - 1, k + 2);
      }
    }
    for (const x of [-w / 2, w / 2]) { // bịt hai đầu
      const k = v.length / 3, j = x < 0 ? 0 : n * 9;
      v.push(x, .05, z0, x, v[j + 4], z0 + 1.7, x, -1, z0 + 1.7, x, -1, z0);
      id.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    const o = new T.BufferGeometry();
    o.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    o.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2));
    o.setIndex(id);
    o.computeVertexNormals();
    add(g, o, themM);
  };

  // chữ rời uốn cong trên nóc (nhà nghỉ Ngọc Xuân)
  const vongChu = (g, w, y, z, [t, m]) => add(g, new T.PlaneGeometry(w, w * .3), M('#fff', {
    alphaTest: .4, side: T.DoubleSide, roughness: .5,
    map: tx(1024, 307, (c, W, H) => {
      c.font = '800 92px "Segoe UI",Arial';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = m;
      const R = 760, tong = c.measureText(t).width * 1.04;
      let d = -tong / 2;
      for (const k of t) {
        const r = c.measureText(k).width * 1.04, a = (d + r / 2) / R;
        c.save();
        c.translate(W / 2 + Math.sin(a) * R, 70 + R - Math.cos(a) * R);
        c.rotate(a);
        c.fillText(k, 0, 0);
        c.restore();
        d += r;
      }
    })
  }), 0, y + w * .15, z);

  return (g, b) => {
    const e = b.that, dan = IN[e.s === undefined ? 0 : tam(e)], {w, d} = b, z = d / 2, h = e.h, tuong = wall(e.tg), hien = e.hien || [0], [nho_, kieuH, cotH, caoH = 3.05, nenH] = hien;
    const giua = e.s?.length ? (e.s[0] + e.s[1]) / 2 : 0, X = s => (s - giua) * -b.sd, Z = t => z + e.t - t;
    const tang = e.tren == 'kinh' ? 1 : e.tren || 0, H = h + tang * 3.3;
    nghe = tradeOf(e);
    box(g, w, 4, d, '#8d877b', 0, -4, 0);
    box(g, w, H, d, tuong, 0, 0, 0);
    box(g, w + .04, .3, d + .04, '#8c857a', 0, 0, 0);
    mai(g, w, d, H, e.mai, e.tg);
    // các gian tầng trệt
    const G = (e.cua || ['tuong']).map(q => { const [k, r = 1, m] = q.split(':'); return [k, +r, m]; }), tong = G.reduce((t, q) => t + q[1], 0);
    let s = -w / 2;
    const cot = e.cot || e.tg;
    for (const [k, r, m] of G) {
      const W = r / tong * w;
      gian(g, k, m, W, (s + W / 2) * -b.sd, z, h);
      if (s > -w / 2)
        box(g, .26, h - .1, .2, cot == e.tg ? tuong : cot, s * -b.sd, 0, z + .08);
      s += W;
    }
    for (const k of [-1, 1])
      box(g, .28, h - .1, .22, cot == e.tg ? tuong : cot, k * (w / 2 - .14), 0, z + .08);
    // tầng trên
    for (let i = 0; i < tang; i++) {
      const y = h + i * 3.3;
      box(g, w + .1, .2, .5, '#ddd8ca', 0, y - .1, z + .1);
      if (tang == .5)
        break;
      if (e.tren == 'kinh') {
        const n = Math.max(2, Math.round(w / 3.4));
        for (let j = 0; j < n; j++) {
          box(g, w / n - .5, 2.3, .06, glass, -w / 2 + (j + .5) * w / n, y + .5, z + .03);
          box(g, .06, 2.3, .08, nhom, -w / 2 + (j + .5) * w / n, y + .5, z + .06);
        }
        continue;
      }
      const n = Math.max(1, Math.round(w / 3));
      for (let j = 0; j < n; j++) {
        const x = -w / 2 + (j + .5) * w / n;
        e.bancong && j == n >> 1 ? box(g, 1.3, 2.4, .08, '#6b4a33', x, y + .1, z + .03) : win(g, Math.min(1.5, w / n - .8), 1.5, x, y + .9, z + .02, '#6a4a32');
      }
      if (e.bancong) {
        box(g, w, .16, 1.2, '#ddd8ca', 0, y - .08, z + .6);
        box(g, w, .08, .08, e.bancong, 0, y + .95, z + 1.14);
        for (let j = 0; j <= w / .3; j++)
          box(g, .06, .9, .05, e.bancong, -w / 2 + j * .3, y + .06, z + 1.14, {c: false});
      }
    }
    if (tang == .5) {
      box(g, w - 1, 1.4, .1, '#4f8a72', 0, h + .4, z - .4);
      box(g, w - 1, .1, .3, '#e8e2c4', 0, h + 1.8, z - .3);
      for (let j = 0; j <= (w - 1) / .3; j++)
        cyl(g, .05, .9, '#d9dfae', -(w - 1) / 2 + j * .3, h + .5, z - .2, {n: 6});
    }
    // mái hiên, cột, nền trước cửa
    if (nho_) {
      add(g, new T.BoxGeometry(w, .08, nho_ + .1), roofM(kieuH, w, 4), 0, caoH + .06, z + nho_ / 2, {r: [.07, 0, 0]});
      if (cotH) {
        const n = Math.max(1, Math.round(w / 4.4));
        for (let i = 0; i <= n; i++)
          /^#(8|9|7|6|c9c)/.test(cotH) ? cyl(g, .05, caoH, cotH, -w / 2 + .1 + i * (w - .2) / n, 0, z + nho_ - .12, {n: 8}) : box(g, .3, caoH, .3, cotH, -w / 2 + .16 + i * (w - .32) / n, 0, z + nho_ - .16);
      }
    }
    if (b.fr) {
      box(g, w, 1.07, nho_ + .5, nenH || '#a69f92', 0, -1, z + nho_ / 2);
      if (e.s?.[0] < -390) // nhà trên đoạn dốc: thềm đổ xuôi theo mặt đất
        themDoc(g, w, z + nho_ + .25);
      else
        box(g, w, 1.03, 1.2, '#9c9588', 0, -1, z + nho_ + .8);
    }
    chiTiet(g, b, nghe, {H, tang, nho: nho_, caoH, tuongMau: tuong});
    g.updateMatrixWorld(true);
    const q = {ry: g.rotation.y}, noi = (s, t) => g.localToWorld(new T.Vector3(X(s), .06, Z(t)));
    for (const k of e.bien || [])
      dan(g, k, k.s[1] - k.s[0], k.h, X((k.s[0] + k.s[1]) / 2), k.y, z + (k.z ?? Math.max(.14, nho_ * .86)));
    for (const k of e.dung || []) {
      const [s, t, W, cao, chan, , , ry = Math.sin(s * 3) * .25] = k, x = X(s), zz = Z(t), c = Math.cos(ry), n = Math.sin(ry);
      dan(g, k, W, cao, x, chan, zz, ry);
      for (const r of [-1, 1])
        cyl(g, .035, chan + cao, '#8f9394', x + r * (W / 2 - .05) * c - .07 * n, 0, zz - r * (W / 2 - .05) * n - .07 * c, {n: 6});
    }
    if (e.vong)
      vongChu(g, w * 1.02, h + 1.9, z + .1, e.vong);
    if (e.khung) {
      const [a, c, y, cao] = e.khung, W = c - a, x = X((a + c) / 2);
      for (let i = 0; i < 5; i++)
        box(g, .05, cao, .05, '#8f9394', x - W / 2 + i * W / 4, y, z + nho_ - .2);
      for (const k of [0, cao / 2, cao])
        box(g, W, .05, .05, '#8f9394', x, y + k, z + nho_ - .2);
    }
    if (e.lan) { // sân thượng có lan can, tầng 2 trường mầm non
      const [a, c, y] = e.lan, x = X((a + c) / 2);
      box(g, c - a, .06, .06, nhom, x, y + 1, z + .1);
      for (let i = 0; i <= 14; i++)
        box(g, .04, 1, .04, nhom, x - (c - a) / 2 + i * (c - a) / 14, y, z + .1);
    }
    if (e.thang) { // cầu thang sắt ngoài trời
      const x = X((e.thang[0] + e.thang[1]) / 2), n = 16;
      for (let i = 0; i < n; i++)
        box(g, 1, .05, .28, '#7f98b0', x, .3 + i * .36, z + 4.6 - i * .28);
      for (const k of [-.5, .5])
        add(g, new T.BoxGeometry(.07, .16, 7.4), '#7f98b0', x + k, 3.1, z + 2.4, {r: [.91, 0, 0]});
    }
    for (const [k, s, t, m] of e.do || [])
      DO[k](g, noi(s, t), m, X(s), Z(t), q);
  };
}
