// Chợ Thạch Quảng, Trạm y tế xã, Bệnh viện Thạch Quảng.
// Vị trí và hình khối: ảnh vệ tinh 2026. Cổng trạm y tế: ảnh đường phố 8/2025; nhà chính của trạm: ảnh khách chụp 1/2024.
// Cổng và lối vào chợ: ảnh khách chụp 3 và 4/2025. Bệnh viện chưa có ảnh chụp gần nào: chỉ khối nhà, mái là theo ảnh, mặt trước là phỏng theo.
// Số điện thoại trên biển cố ý không chép. (Phòng khám 115 nằm sát đường, dựng trong data/street-fronts.js.)
import * as T from 'three';
import {trongHoa} from '../common/flowers.js';

// chỗ dành riêng: [đa giác, bề rộng dải thoải ra đất tự nhiên]
export const KHU = [
  {Q: [[150, -2224], [168, -2217], [180, -2211], [186, -2202], [213, -2192], [224, -2206], [231, -2228], [231, -2252], [196, -2267], [171, -2269]], le: 10}, // chợ
  {Q: [[158, -1912], [172, -1908], [189, -1908], [189, -1886], [206, -1886], [208, -1966], [160, -1966]], le: 9}, // trạm y tế
  {Q: [[210, -2006.5], [220, -2006.5], [220, -2035], [250, -2035], [250, -2074], [210, -2074]], le: 8} // bệnh viện
];
export const NHA_KHU = [
  {k: 'choNha', q: [177.5, -2246, -.4, .915, 22, 31]},
  {k: 'choTruoc', q: [161.6, -2226, -.4, .915, 15.4, 8]},
  {k: 'choC', q: [222.4, -2221.6, -.96, -.277, 19, 5.8]},
  {k: 'choD', q: [218.8, -2244.4, -.4, .915, 19.6, 6]},
  {k: 'choE', q: [203.4, -2256.3, -.4, .915, 14.6, 7.4]},
  {k: 'ytChinh', q: [193.4, -1938, -.999, -.04, 25.4, 10.4]},
  {k: 'ytBac', q: [182, -1918.2, .05, -.999, 17.4, 8.8]},
  {k: 'ytKho', q: [165.8, -1919, .05, -.999, 13.6, 8]},
  {k: 'ytNam', q: [168, -1957.6, -.05, .999, 16, 11.4]},
  {k: 'ytNamDo', q: [184.6, -1957.6, -.05, .999, 17, 8.8]},
  {k: 'ytXuong', q: [199.6, -1955.4, -.05, .999, 12, 8]},
  {k: 'ytDay', q: [201, -1910, -1, -.04, 16, 5.6]},
  {k: 'bvA', q: [226.6, -2053.6, .057, -.998, 19, 31.6]},
  {k: 'bvB', q: [242.4, -2050.6, .057, -.998, 11.6, 25]},
  {k: 'bvDay', q: [214.4, -2023.6, .999, .04, 30, 5.4]}
];

export function coQuan(canh, {datN, nha, chuNoi, san, be, cay, dat, bienDung, xe}) {
  const {M, box, wall, win, roofM, gable, hip, cyl, add, sign, flag, W3, gy, C, chau, umb, stool, palm, moto, banTai, shM, tx, inn} = canh;
  const v = (x, y) => W3(x, y, gy(x, y) + .1);
  const lech = i => (Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1) - .5;
  const NAU = '#4a2c22', {luong, khom} = trongHoa(canh);

  // nhà một tầng nhiều phòng: thân tường, dãy cửa; o.hien = [nhô, cao, màu mái, màu cột]
  const dayNha = (k, o) => {
    const g = datN(k), [, , , , w, d] = nha[k], z = d / 2, h = o.h || 3.6, vo = wall(o.tg);
    box(g, w, h, d, vo, 0, 0, 0);
    box(g, w + .05, .4, d + .05, o.chan || '#8c857a', 0, 0, 0);
    if (o.mai == 'hip')
      hip(g, w, d, h, o.cao || 2, M('#fff', {map: C.red, side: T.DoubleSide}), .5);
    else
      gable(g, w, d, h, o.cao || 1.5, o.mai, 0, 0, .4, o.tg);
    const n = o.n || Math.max(2, Math.round(w / 4));
    for (let i = 0; i < n; i++) {
      const W = w / n, x = -w / 2 + (i + .5) * W, kieu = (o.gian || ['cua'])[i % (o.gian || ['cua']).length];
      if (kieu == 'cuon') {
        box(g, W - .7, 2.7, .08, shM, x, .05, z + .03);
        box(g, W - .5, .25, .22, '#b9bcbc', x, 2.75, z + .08);
      } else if (kieu == 'mo')
        box(g, W - .7, 2.7, .08, canh.DP.phong.hall, x, .05, z + .03);
      else if (kieu == 'so')
        win(g, 1.6, 1.4, x, 1, z + .02, NAU);
      else {
        box(g, 1.3, 2.4, .08, NAU, x, .05, z + .03);
        for (const e of [-1, 1])
          box(g, .14, 2.5, .1, '#eef0ec', x + e * .74, .05, z + .04);
        for (let j = 0; j < 4; j++) // ô thoáng trên cửa
          box(g, .16, .3, .06, '#3a3632', x - .42 + j * .28, 2.75, z + .02, {c: false});
      }
    }
    if (o.hien) {
      const [ra, cao, mau, cot] = o.hien, m = Math.max(2, Math.round(w / 4.2));
      add(g, new T.BoxGeometry(w + .6, .08, ra + .3), roofM(mau, w, 4), 0, cao + .12, z + ra / 2, {r: [.1, 0, 0]});
      box(g, w, 1.07, ra, '#b3ab9d', 0, -1, z + ra / 2);
      for (let i = 0; i <= m; i++)
        cyl(g, .05, cao, cot, -w / 2 + .1 + i * (w - .2) / m, 0, z + ra - .15, {n: 8});
    }
    return g;
  };
  // mái che trống bốn bề, hàng họp bên dưới
  const lan = (x, y, fx, fy, w, d, h, mai) => {
    const g = dat(x, y, fx, fy), n = Math.round(w / 4);
    gable(g, w, d, h, 1.1, mai, 0, 0, .5, 'none');
    for (let i = 0; i <= n; i++)
      for (const e of [-1, 1])
        cyl(g, .055, h, '#8d9294', -w / 2 + .1 + i * (w - .2) / n, 0, e * (d / 2 - .1), {n: 8});
    for (const e of [-1, 1])
      box(g, w, .1, .08, '#8d9294', 0, h - .12, e * (d / 2 - .1));
    box(g, w, 1.09, d, '#a69f92', 0, -1, 0);
    return g;
  };
  const tuong = (a, b, h, m, t = .2) => { // tường xây từng khúc theo mặt đất
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 3)), r = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let i = 0; i < n; i++) {
      const k = (i + .5) / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, g = dat(x, y, Math.sin(r), -Math.cos(r));
      box(g, L / n + .02, h + .8, t, m, 0, -.8, 0);
      box(g, L / n + .02, .07, t + .1, '#c9c5ba', 0, h, 0);
      box(g, .3, h + .95, .3, m, -L / n / 2, -.8, 0);
    }
  };

  { // ================= Chợ Thạch Quảng
    san([[152, -2222.5], [186.5, -2208], [203, -2248], [168, -2263]], be);
    san([[186.5, -2208], [212, -2196], [230, -2246], [203, -2256]], be);
    // nhà chợ lớn mái tôn xám, tường kem, dãy ô thoáng sát mái
    {
      const g = datN('choNha'), [, , , , w, d] = nha.choNha, z = d / 2, kem = '#ddd4bf';
      box(g, w, 5, d, wall(kem), 0, 0, 0);
      box(g, w + .05, .5, d + .05, '#8c857a', 0, 0, 0);
      gable(g, w, d, 5, 2.4, 'grey', 0, 0, .6, kem);
      for (const e of [-1, 1])
        for (let i = 0; i < 7; i++) {
          const y = -z + (i + .5) * d / 7;
          box(g, .3, 5, .35, '#cfc5ac', e * (w / 2 + .05), 0, y - d / 14);
          for (let j = -1; j <= 1; j++)
            box(g, .06, .7, .8, '#3c3a37', e * (w / 2 + .02), 3.9, y + j * 1.1, {c: false});
          box(g, .08, 2.6, 2.6, i % 2 ? shM : canh.DP.phong.grocery, e * (w / 2 + .03), .05, y);
          if (e < 0 || i > 1) // bạt che trước các gian
            add(g, new T.BoxGeometry(2.8, .04, 3.6), M(['#2f5f9e', '#3f6fa8', '#8a3a36', '#4a7f9e'][(i + (e > 0)) % 4], {side: T.DoubleSide, roughness: .8}), e * (w / 2 + 1.4), 2.75, y, {r: [0, 0, -e * .16]});
        }
      for (const x of [-6, 6])
        box(g, 3, 3, .08, shM, x, .05, z + .04);
      box(g, 4, 3.4, .08, canh.DP.phong.hall, 0, .05, z + .04);
      chuNoi(g, 8, .8, 'CHỢ THẠCH QUẢNG', 0, 4, z + .1, '#8f2a24', '#e8dcc6');
    }
    dayNha('choTruoc', {tg: '#d8cbb0', mai: 'red', h: 3.4, gian: ['mo', 'cuon', 'mo', 'cuon'], hien: [2.2, 2.9, 'red', '#8d9294']});
    for (const k of ['choC', 'choD', 'choE'])
      dayNha(k, {tg: '#d5c9b2', mai: 'red', h: 3.1, gian: ['mo', 'mo', 'cuon'], hien: [1.8, 2.7, 'red', '#8d9294']});
    const A = lan(200, -2206.6, -.428, .904, 25, 6.6, 3.2, 'red'), B = lan(198, -2227.9, -.915, -.4, 25, 5.8, 3.1, 'red');
    // sạp trong hai dãy mái che: quần áo treo, vải vóc, hàng xếp trên bệ
    const VAI = ['#2b2f3a', '#c8323a', '#e4e0d6', '#3f6fa8', '#d9849a', '#5b7a4a', '#7a4a6a', '#d9a13a', '#1f2430'];
    [A, B].forEach((g, a) => {
      for (let i = 0; i < 6; i++) {
        const x = -10.4 + i * 4.16;
        for (const e of [-1, 1]) {
          const n = i * 7 + a * 31 + (e > 0 ? 3 : 0);
          box(g, 3.4, .62, 1.3, '#8f8778', x, .05, e * 1.7);
          for (let j = 0; j < 9; j++)
            box(g, .5, .1 + .16 * Math.abs(lech(n + j)), .4, VAI[(n + j * 5) % 9], x - 1.4 + (j % 5) * .7, .67, e * (1.4 + (j > 4 ? .55 : 0)));
          if ((i + a) % 2 == (e > 0 ? 0 : 1)) {
            cyl(g, .03, 3.4, '#9a9fa1', x - 1.7, 2.3, e * 1.1, {n: 6}).rotation.z = -Math.PI / 2;
            for (let j = 0; j < 11; j++)
              box(g, .09, .85 + .2 * lech(n + j), .5, VAI[(n + j * 2) % 9], x - 1.55 + j * .31, 1.35, e * 1.1);
          }
        }
      }
    });
    // cổng: hai trụ bê tông, khung lưới sắt mang chữ
    {
      const g = dat(183, -2212.6, -.428, .904), W = 8;
      for (const e of [-1, 1]) {
        box(g, .75, 5.7, .75, '#a7a298', e * W / 2, -.7, 0);
        box(g, .9, .12, .9, '#bcb7ac', e * W / 2, 5, 0);
      }
      box(g, W + 2.4, .08, .1, '#b9b4a6', 0, 5.2, 0);
      box(g, W + 2.4, .08, .1, '#b9b4a6', 0, 7.1, 0);
      for (let i = 0; i <= 52; i++)
        box(g, .035, 1.9, .06, '#b9b4a6', -W / 2 - 1.2 + i * (W + 2.4) / 52, 5.2, 0, {c: false});
      chuNoi(g, 5.6, .42, 'CÔNG TY TNHH SÔNG BƯỞI', .3, 6.62, .12, '#c99a35', '#6a4a18');
      chuNoi(g, 8, .92, 'CHỢ THẠCH QUẢNG', .3, 5.72, .14, '#9a2f26', '#e0b9a0');
      chuNoi(g, 9, .36, 'ĐỊA CHỈ: KHU PHỐ - THẠCH QUẢNG - THẠCH THÀNH - THANH HÓA', .1, 5.28, .12, '#c99a35', '#6a4a18');
      for (let i = 0; i < 15; i++) // dây đèn
        add(g, new T.SphereGeometry(.06, 6, 5), '#f4dc9a', -W / 2 + i * W / 14, 4.85 - .35 * Math.sin(i / 14 * Math.PI), .2);
      sign(g, 1.1, .8, '#c8321f', [['CÔNG AN TỈNH THANH HÓA', .5, .2, .13, '#ffe27a'], ['CẤM HỌP CHỢ LẤN CHIẾM', .5, .5, .12, '#fff'], ['LÒNG LỀ ĐƯỜNG', .5, .75, .12, '#fff']], W / 2, 1.7, .46, {px: 256});
      sign(g, 1.3, 1.1, '#d8481f', [['VUI LÒNG', .5, .22, .19, '#ffe27a'], ['KHÔNG ĐI XE', .5, .5, .19, '#ffe27a'], ['VÀO CHỢ', .5, .78, .19, '#ffe27a']], -.6, .5, -1.6, {px: 256});
      for (const e of [-.5, .5])
        cyl(g, .03, .6, '#8d9294', -.6 + e, 0, -1.65, {n: 5});
    }
    tuong([179, -2214.8], [169, -2219.4], 1.5, '#a9a49a');
    tuong([153.6, -2224.4], [151.6, -2229], 1.5, '#a9a49a');
    // hàng họp trước cổng và dọc lối vào
    const MAU = ['#d9862a', '#c8323a', '#7fae3a', '#e8c83a', '#5b8a3a'];
    const ban = (x, y, n) => {
      const g = dat(x, y, -.915, -.4);
      box(g, 1.9, .06, 1, '#7d6d58', 0, .62, 0);
      for (const a of [-.85, .85])
        for (const b of [-.4, .4])
          box(g, .05, .62, .05, '#b3423a', a, 0, b);
      for (let i = 0; i < 26; i++)
        add(g, new T.IcosahedronGeometry(.085, 1), MAU[(i / 7 | 0) + n & 3], -.8 + (i % 9) * .2, .76 + (i % 2) * .07, -.32 + (i / 9 | 0) * .3);
    };
    const bat = (x, y, n) => { // tấm bạt trải đất, thúng, bao
      const g = dat(x, y, -.915, -.4);
      box(g, 2.4, .03, 1.7, ['#cfd3d0', '#6f8fae', '#b9a98a'][n % 3], 0, .02, 0);
      for (let i = 0; i < 5; i++) {
        cyl(g, .3, .16, '#a9834f', -.9 + (i % 3) * .85, .05, -.4 + (i / 3 | 0) * .8, {n: 12, r1: .36});
        add(g, new T.SphereGeometry(.27, 10, 6, 0, 6.29, 0, 1.4), MAU[(i + n) % 5], -.9 + (i % 3) * .85, .14, -.4 + (i / 3 | 0) * .8);
      }
    };
    [[186.6, -2217.6], [187.8, -2220.4], [181.6, -2217.8], [183.4, -2222], [190.6, -2227.4], [186.6, -2229.4]].forEach((p, i) => ban(...p, i));
    [[178, -2210.6], [188.6, -2224], [185, -2225.6], [192, -2231.2], [188.4, -2233.6], [193.6, -2238], [209, -2217], [212, -2224], [206.4, -2234], [212, -2235.6]].forEach((p, i) => bat(...p, i));
    [[181.4, -2215.4, '#7d7772', 1.5], [177.4, -2211.4, '#26406e', 1.9], [189.4, -2219.4, '#2b4f8a', 1.8], [184.4, -2219.6, '#5f6d8a', 1.7], [192.6, -2229, '#7a2f36', 1.8], [210.4, -2219.6, '#2b4f8a', 1.9], [207.6, -2232.4, '#b8433f', 1.8]].forEach(([x, y, m, r]) => umb(v(x, y), m, r, 2.4));
    { // xô hoa trước cổng
      const g = dat(181, -2210, -.428, .904);
      [['#2f7fc0', '#3f5a34'], ['#d8481f', '#3f5a34'], ['#e9ebe6', '#e8c83a'], ['#e9ebe6', '#e8c83a'], ['#2f7fc0', '#c8323a']].forEach(([x, hoa], i) => {
        cyl(g, .19, .36, x, -.9 + i * .5, 0, (i % 2) * .3, {n: 12, r1: .24});
        for (let j = 0; j < 7; j++)
          add(g, new T.IcosahedronGeometry(.13, 0), j % 3 ? '#4f6f3a' : hoa, -.9 + i * .5 + lech(i * 9 + j) * .5, .55 + (j % 3) * .14, (i % 2) * .3 + lech(i * 5 + j) * .5);
      });
    }
    for (const [x, y, a, m] of [[176.4, -2214.6, 1, '#7a1f24'], [175, -2215.2, 1.2, '#22262a'], [173.6, -2216, 1.1, '#3a3f46'], [172.2, -2216.6, .9, '#2b3f66'], [190, -2199.6, 2, '#22262a'], [191.4, -2199, 2.1, '#8a2c26']])
      moto(v(x, y), a, m);
    for (const [x, y, h, r] of [[177, -2216.8, 11, 4.6], [174, -2212, 10, 4], [187.6, -2223.4, 9, 2.6], [190.4, -2233.4, 9.6, 2.8], [194.6, -2245.6, 8.6, 3], [204.4, -2218.4, 8, 2.8], [207, -2227.4, 8.4, 3], [211.8, -2237.6, 8, 2.8], [205.6, -2247.6, 7.6, 2.6], [157.6, -2238, 11, 4.6], [161, -2250, 11, 5], [166.8, -2262, 11.6, 5.2], [184, -2266, 11, 5], [219, -2254, 9.6, 4.6], [213, -2200, 9, 4.6], [220, -2199.4, 9.6, 4.6]])
      cay('A', x, y, h, r);
  }

  { // ================= Trạm y tế xã
    san([[158.4, -1923], [188, -1923.6], [188.6, -1951.4], [160, -1951.8]], be);
    san([[189, -1887], [205, -1887], [206.4, -1951], [190, -1925]], be);
    const g = dayNha('ytChinh', {tg: '#e6e0cf', mai: 'red', h: 3.7, cao: 1.7, n: 6, hien: [4.3, 3.15, 'red', '#a9aeb0']}), z = nha.ytChinh[5] / 2;
    box(g, 25.4, .34, .1, '#6a2f2a', 0, 2.85, z + 4.2); // diềm mái hiên
    sign(g, 8.4, .5, '#2f86c8', [['CƠ SỞ Y TẾ XANH, SẠCH, ĐẸP !', .5, .54, .66, '#f4efda']], 1.6, 2.72, z + 4.55, {px: 1024});
    sign(g, 3.6, .85, '#e9ecee', [['✚', .09, .52, .62, '#d0202a'], ['TRUNG TÂM Y TẾ THẠCH THÀNH', .56, .25, .2, '#1f5fa8'], ['TRẠM Y TẾ XÃ THẠCH QUẢNG', .57, .62, .24, '#d0202a']], 2.4, 3.55, z + 4, {px: 1024});
    for (const x of [-7, 3.4, 9]) { // ghế chờ
      box(g, 2, .06, .42, '#c9cdce', x, .45, z + .7);
      box(g, 2, .4, .05, '#c9cdce', x, .6, z + .5);
      for (const e of [-.85, .85])
        box(g, .05, .45, .36, '#8d9294', x + e, 0, z + .7);
    }
    dayNha('ytBac', {tg: '#e6e0cf', mai: 'hip', h: 3.6, cao: 2, n: 5, gian: ['so', 'cua', 'so', 'cua', 'so']});
    dayNha('ytKho', {tg: '#cfcabd', mai: 'grey', h: 3, cao: .9, n: 3, gian: ['mo']});
    dayNha('ytNam', {tg: '#dcd6c6', mai: 'grey', h: 3.6, cao: 1.5, n: 4, gian: ['cua', 'so']});
    dayNha('ytNamDo', {tg: '#e6e0cf', mai: 'red', h: 3.5, cao: 1.4, n: 5, gian: ['so', 'cua'], hien: [1.8, 2.9, 'red', '#a9aeb0']});
    dayNha('ytXuong', {tg: '#bdb8ac', mai: 'grey', h: 3.2, cao: 1, n: 3, gian: ['mo', 'so']});
    dayNha('ytDay', {tg: '#e0dac8', mai: 'red', h: 3, cao: 1, n: 5, gian: ['cua', 'so']});
    // hai bồn cỏ bó vỉa, lối đi lát gạch quanh bồn
    for (const [x, y, w, d] of [[172.8, -1931.2, 15, 7.2], [173.8, -1945.4, 15, 7.2]]) {
      const b = dat(x, y, 0, -1);
      box(b, w + 2.6, .62, d + 2.6, '#c3beb2', 0, -.4, 0);
      box(b, w, .74, d, '#b4604a', 0, -.4, 0);
      box(b, w - .4, .78, d - .4, M('#fff', {map: canh.rep(canh.DP.co1.map, w / 3, d / 3), roughness: 1}), 0, -.4, 0);
      for (let i = 0; i < 6; i++)
        chau(b, -w / 2 + 1 + i * (w - 2) / 5, i % 2 ? d / 2 - .9 : .9 - d / 2, .8);
      for (let i = 0; i < 12; i++) // viền hoa thấp quanh bồn cỏ
        khom(b, -w / 2 + .9 + i * (w - 1.8) / 11, .36, (i % 2 ? 1 : -1) * (d / 2 - .55), .34, ['#f4c430', '#e2324a', '#e7e2ef'][i % 3]);
    }
    flag(v(181.6, -1933.6), 7);
    { // xe bán tải trắng trước nhà
      const o = banTai('#eceeee');
      o.position.copy(v(182.6, -1928));
      o.rotation.y = 2.9;
      canh.sc.add(o);
    }
    for (const [x, y, a, m] of [[185.6, -1943, 0, '#22262a'], [185.6, -1944.2, .1, '#7a1f24'], [185.7, -1945.4, 0, '#2b3f66']])
      moto(v(x, y), a, m);
    tuong([206.6, -1886], [207.6, -1949], 1.9, '#dcdad2');
    tuong([189, -1886], [206.6, -1886], 1.9, '#dcdad2');
    tuong([159, -1952], [160, -1966], 1.6, '#c9c5ba');
    for (const e of [-1, 1]) { // trụ cổng trong
      const b = dat(158.6, -1938 + e * 3, -1, 0);
      box(b, .5, 3, .5, '#e6e0cf', 0, -.6, 0);
      box(b, .7, .14, .7, '#b4604a', 0, 2.4, 0);
    }
    for (const [x, y, h, r] of [[160, -1928, 8, 3.8], [159.6, -1948, 6.4, 2.8], [193, -1919, 4, 1.8], [199, -1900, 4.4, 1.8], [178, -1909, 10, 4.6], [168, -1906, 10.6, 5], [160, -1909, 9, 4.4], [183, -1969, 9, 4.4], [171, -1970, 8, 4], [199, -1967, 8, 3.8], [152, -1949, 9, 4.6], [148, -1955, 9.6, 5], [141, -1960, 9, 4.6]])
      cay('A', x, y, h, r);
    for (let i = 0; i < 26; i++) // rừng keo sau trạm
      cay('A', 211 + (i % 4) * 5 + lech(i) * 3, -1890 - (i / 4 | 0) * 9 + lech(i * 3) * 4, 11 + lech(i * 7) * 3, 3.4);
    // cổng chào ở đầu ngõ, sát đường Hồ Chí Minh
    const c = dat(100.6, -1968.6, -.94, -.34), W = 9.2, sat = '#a9aeb0';
    for (const e of [-1, 1]) {
      const x = e * (W / 2 - .4);
      for (const a of [-.2, .2])
        for (const b of [-.2, .2])
          cyl(c, .03, 6.9, sat, x + a, -.8, b, {n: 5});
      for (let i = 0; i < 11; i++)
        for (const b of [-.2, .2]) {
          box(c, .4, .03, .03, sat, x, .2 + i * .55, b, {c: false});
          add(c, new T.BoxGeometry(.66, .025, .025), sat, x, .47 + i * .55, b, {r: [0, 0, i % 2 ? .93 : -.93], c: false});
        }
    }
    sign(c, W, 1, '#1f6fae', [['✚', .045, .54, .56, '#e0303a'], ['TRUNG TÂM Y TẾ THẠCH THÀNH', .1, .13, .11, '#fff'], ['TRẠM Y TẾ XÃ THẠCH QUẢNG', .54, .46, .5, '#fff'], ['ĐC: THÔN QUẢNG YÊN - THẠCH QUẢNG - THẠCH THÀNH - THANH HÓA', .36, .86, .14, '#fff']], 0, 5.2, .26, {px: 1024});
    sign(c, 7.4, .75, '#c81f3a', [['NHIỆT LIỆT CHÀO MỪNG ĐẠI HỘI ĐẠI BIỂU ĐẢNG BỘ XÃ THẠCH QUẢNG', .53, .33, .3, '#ffe27a'], ['LẦN THỨ NHẤT, NHIỆM KỲ 2025 - 2030', .53, .72, .3, '#ffe27a']], 0, 4.3, .22, {px: 1024});
    flag(c.localToWorld(new T.Vector3(-W / 2 - .7, .05, .5)), 5);
    sign(c, 1.1, 2.2, '#e9d63a', [['PHỞ', .5, .18, .2, '#17181b'], ['BÚN CHẢ', .5, .5, .15, '#17181b'], ['MIẾN NGAN', .5, .78, .13, '#17181b']], -W / 2 - .5, .3, 1, {ry: .5, px: 256});
    for (const [x, zz, h] of [[W / 2 + 1.6, -.6, 3.4], [W / 2 + 3, -1.8, 3.8], [W / 2 + 2.2, -3.4, 3.2]])
      palm(c.localToWorld(new T.Vector3(x, 0, zz)), h, 9, 2.7);
    cay('A', 107, -1974, 11, 5);
  }

  { // ================= Bệnh viện Thạch Quảng
    san([[213, -2069.4], [249, -2065], [250, -2075], [213, -2075.2]], be);
    const a = datN('bvA'), b = datN('bvB'), [, , , , w, d] = nha.bvA, [, , , , wb, db] = nha.bvB, vo = wall('#e9e6d8');
    for (const [g, W, D, h] of [[a, w, d, 4], [b, wb, db, 3.8]]) {
      const z = D / 2;
      box(g, W, h, D, vo, 0, 0, 0);
      box(g, W + .05, .5, D + .05, '#7f9aa0', 0, 0, 0);
      for (const e of [-1, 1])
        for (let i = 0; i < Math.floor(D / 4); i++) {
          const t = new T.Group();
          t.position.set(e * W / 2, 0, -D / 2 + 2.4 + i * 4);
          t.rotation.y = e * Math.PI / 2;
          g.add(t);
          win(t, 1.7, 1.4, 0, 1.1, .02, '#3f6f86');
        }
      const n = Math.round(W / 3.2);
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + (i + .5) * W / n;
        if (g == a && i == n >> 1)
          continue;
        i % 2 ? box(g, 1.3, 2.4, .08, '#3f6f86', x, .05, z + .03) : win(g, 1.6, 1.4, x, 1, z + .02, '#3f6f86');
      }
      add(g, new T.BoxGeometry(W + .4, .08, 2.6), roofM('red', W, 4), 0, 3.2, z + 1.2, {r: [.1, 0, 0]});
      box(g, W, 1.07, 2.4, '#b3ab9d', 0, -1, z + 1.2);
      for (let i = 0; i <= n; i++)
        cyl(g, .06, 3.05, '#dfe3e2', -W / 2 + .1 + i * (W - .2) / n, 0, z + 2.25, {n: 8});
    }
    gable(a, w - 6, d, 4, 1.9, 'red', 3, 0, .4, '#e9e6d8'); // mái đỏ và phần mái xám phía tây
    gable(a, 6, d - 1, 4, .9, 'grey', -w / 2 + 3, 0, .2, '#e9e6d8');
    gable(b, wb, db, 3.8, 1.7, 'red', 0, 0, .4, '#e9e6d8');
    box(a, 3, 2.8, .1, canh.glass, 1.6, .05, d / 2 + .04);
    sign(a, 9.4, 1.3, '#f2f5f4', [['✚', .07, .52, .74, '#d0202a'], ['BỆNH VIỆN THẠCH QUẢNG', .55, .52, .48, '#1f5fa8']], 1.6, 3.5, d / 2 + 2.6, {px: 1024});
    dayNha('bvDay', {tg: '#dcd2ba', mai: 'red', h: 3, cao: .9, n: 8, gian: ['cua', 'so']});
    bienDung(211.6, -2073.8, -.4, -.9, 2.2, 1.2, 1.5, '#1f6fae', [['✚ BỆNH VIỆN', .5, .34, .3, '#fff'], ['THẠCH QUẢNG', .5, .7, .26, '#fff']]);
    luong(a, -5.4, d / 2 + 3.6, 7, 1, ['#f4c430', '#e2324a', '#f4c430'], {bo: '#9c4a3c'});
    luong(b, 0, db / 2 + 3.4, 9, 1, ['#e7e2ef', '#c43a8a', '#e7e2ef'], {bo: '#9c4a3c'});
    flag(v(236, -2072.4), 6);
    xe.ambulance(dat(215.4, -2072, -.98, -.12));
    for (const [x, y, m] of [[219, -2071.6, '#22262a'], [220.2, -2071.5, '#7a1f24'], [221.4, -2071.4, '#3a3f46']])
      moto(v(x, y), 1.5, m);
    for (const x of [224.4, 232.4, 238.6, 247])
      chau(a, x - 226.6, d / 2 + 3, 1);
    for (const [x, y, h, r] of [[214.6, -2069, 7.6, 3.4], [221.4, -2012, 8, 3.6], [221.6, -2024, 8, 3], [206.4, -2030, 7, 3], [206.8, -2043, 7.6, 3.2], [247, -2071, 5, 2]])
      cay('A', x, y, h, r);
    // luống rau phía bắc và phía đông nhà
    for (let i = 0; i < 12; i++) {
      const y = -2009.6 - i * 2.15, l = dat(241.6, y, .057, -.998);
      box(l, 34, .5, 1.2, '#7a6a4c', 0, -.3, 0);
      for (let j = 0; j < 14; j++)
        cay('G', 226 + j * 2.4, y, .5, .7);
    }
  }
}
