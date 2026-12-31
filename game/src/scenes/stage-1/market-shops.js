// Điện Máy Xanh, nhà mái vòm, nhà trắng, cửa hàng vật liệu
import * as T from 'three';

export function cuaHang(canh, {datN, nha, chuNoi, kinh, dat, san, be, cuaCuon, cay}) {
  const {box, wall, gable, M, tx, add, sign, cyl, umb, moto, hip, inn, roofM} = canh;
  { // ===== Điện Máy Xanh
    const g = datN('dmx'), [, , , , w, d] = nha.dmx, z = d / 2, x0 = -w / 2, xg = x0 + 14.9, xm = x0 + 7.45, cam = '#ee9a35', kem = '#efe0ae';
    box(g, w, 7.4, d, wall(kem), 0, 0, 0);
    gable(g, w, d, 7.4, 1.3, 'grey', 0, -.3, .1, kem);
    box(g, w, 1.1, .3, '#f3ead0', 0, 7.4, z);
    box(g, w, .16, .36, '#d9546a', 0, 8.4, z);
    box(g, w, .1, .36, '#d9546a', 0, 7.5, z);
    chuNoi(g, 6.5, .8, 'CỬA HÀNG ĐIỆN MÁY', xm + 2, 8.45, z + .05, '#d0344a');
    // khung cam và hai biển lớn
    box(g, 15.1, 4.6, .7, cam, xm, 4.35, z + .35);
    const nguoiCham = (c, x, y, s, m) => { // hình người ghép từ các chấm
      c.fillStyle = '#f59a2c';
      c.beginPath();
      c.arc(x, y, s, 0, 7);
      c.fill();
      c.fillStyle = m;
      for (const [a, b, r] of [[.05, -.6, .16], [-.32, -.3, .15], [.02, -.24, .17], [.36, -.32, .14], [.6, -.1, .12], [-.55, -.06, .12], [-.05, .1, .16], [.25, .28, .14], [.42, .56, .12], [-.28, .36, .14], [-.5, .58, .12]]) {
        c.beginPath();
        c.arc(x + a * s, y + b * s, r * s, 0, 7);
        c.fill();
      }
    };
    const bien = (W, H, px, ve) => M('#fff', {map: tx(px, Math.round(px * H / W), ve), roughness: .5});
    const tam = (W, H, m, x, y, zz) => add(g, new T.PlaneGeometry(W, H), m, x, y + H / 2, zz);
    tam(8.9, 3.35, bien(8.9, 3.35, 1024, (c, W, H) => {
      const q = c.createLinearGradient(0, 0, W, H);
      q.addColorStop(0, '#1d6fc4');
      q.addColorStop(1, '#2b97e0');
      c.fillStyle = q;
      c.fillRect(0, 0, W, H);
      nguoiCham(c, W * .21, H * .5, H * .36, '#1a1d22');
      c.textBaseline = 'middle';
      c.fillStyle = '#ffd43a';
      c.font = `italic 700 ${H * .25}px "Segoe UI",Arial`;
      c.fillText('Điện máy', W * .41, H * .32);
      c.font = `italic 900 ${H * .4}px "Segoe UI",Arial`;
      c.fillText('XANH', W * .4, H * .64);
    }), x0 + .2 + 4.45, 5.3, z + .72);
    tam(5.5, 3.35, bien(5.5, 3.35, 512, (c, W, H) => {
      c.fillStyle = '#32343a';
      c.fillRect(0, 0, W, H);
      nguoiCham(c, W * .5, H * .36, H * .27, '#1a1d22');
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#f5a43a';
      c.font = `800 ${H * .2}px "Segoe UI",Arial`;
      c.fillText('thegioididong', W * .5, H * .8);
    }), x0 + 12.05, 5.3, z + .72);
    tam(14.8, .72, bien(14.8, .72, 1024, (c, W, H) => {
      c.fillStyle = '#f6ecc9';
      c.fillRect(0, 0, W, H);
      c.textBaseline = 'middle';
      const hang = [['oppo', '#1c7a4b'], ['LG', '#a5195a'], ['SHARP', '#d8202a'], ['Kangaroo', '#2b8a3c'], ['SAMSUNG', '#1c3f94'], ['vivo', '#2f63d8'], ['Midea', '#1b87c9'], ['TCL', '#d8202a']];
      c.font = `800 ${H * .56}px Arial`;
      const thua = (W * .97 - hang.reduce((t, q) => t + c.measureText(q[0]).width, 0)) / hang.length;
      let x = W * .015 + thua / 2;
      for (const [t, m] of hang) {
        c.fillStyle = m;
        c.fillText(t, x, H * .55);
        x += c.measureText(t).width + thua;
      }
    }), xm, 4.45, z + .73);
    tam(14.8, .8, bien(14.8, .8, 1024, (c, W, H) => {
      [['#1f8a4c', 'MÁY LẠNH · TỦ LẠNH'], ['#e9f0e2', 'GIẢM ĐẾN 35%'], ['#d8343a', 'MÁY GIẶT TRẢ GÓP 0%'], ['#f0e9d6', 'GIẢM ĐẾN 20%'], ['#2a9a57', 'CHỈ TỪ 150.000Đ']].forEach(([b, t], i) => {
        c.fillStyle = b;
        c.fillRect(i * W / 5, 0, W / 5, H);
        c.fillStyle = i % 2 ? '#c4202c' : '#fff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = `800 ${H * .4}px "Segoe UI",Arial`;
        c.fillText(t, (i + .5) * W / 5, H * .52, W / 5 * .92);
      });
    }), xm, 3.55, z + .6);
    // mặt kính, trụ cam
    box(g, 14.7, 3.5, .1, '#1c2a3a', xm, 0, z + .03);
    for (const x of [x0 + .3, x0 + 7.6, xg - .3])
      box(g, .6, 4.4, .5, cam, x, 0, z + .3);
    for (const [a, b] of [[x0 + .6, x0 + 7.3], [x0 + 7.9, xg - .6]])
      for (let i = 0; i < 4; i++) {
        const W = (b - a) / 4;
        box(g, W - .08, 3.3, .05, i == 1 || i == 2 ? kinh : '#2476c8', a + (i + .5) * W, .1, z + .12);
        if (i == 0 || i == 3)
          box(g, W * .7, 1.1, .03, '#f4f1e4', a + (i + .5) * W, 1.2, z + .16);
        box(g, .06, 3.4, .1, '#cfd4d6', a + i * W, 0, z + .14);
      }
    box(g, 15, .16, 1.6, '#b9b4a8', xm, -.04, z + .7);
    // phần nhà vàng bên phải
    sign(g, 4.7, 1.9, '#2c8a43', [['BÁN TRẢ GÓP', .5, .52, .42, '#fff']], w / 2 - 2.6, 5.1, z + .1, {px: 512, b: '#1b6a31'});
    sign(g, 5.1, 2.3, '#1f78cc', [['TRẢ GÓP 0%', .5, .34, .36, '#ffe14a'], ['TỦ LẠNH · MÁY GIẶT · MÁY LẠNH', .5, .72, .15, '#fff']], w / 2 - 2.6, 1.55, z + .1, {px: 512});
    for (let i = 0; i < 5; i++) {
      const x = w / 2 - 4.7 + i * 1.02;
      box(g, .8, 1.15, .75, i % 2 ? '#f1f2f0' : '#4a5058', x, .02, z + .75);
      cyl(g, .24, .05, '#23282d', x, .62, z + 1.13, {r: [Math.PI / 2, 0, 0], n: 18});
    }
    for (let i = 0; i < 7; i++) { // đèn cần chiếu biển
      const x = x0 + .7 + i * 2.25;
      add(g, new T.CylinderGeometry(.03, .03, 1.5, 6), '#24272a', x, 9.5, z + 1, {r: [1, 0, 0]});
      box(g, .34, .12, .2, '#24272a', x, 9.75, z + 1.6);
    }
    for (const [x, zz] of [[-3.8, z + 3.6], [3.4, z + 3.8]]) {
      const v = g.localToWorld(new T.Vector3(x, 0, zz));
      umb(v, '#2b7fd0', 1.6, 2.3);
      moto(g.localToWorld(new T.Vector3(x + .9, 0, zz + .3)), g.rotation.y + 1.9, '#3a3f46');
    }
    const S = dat(68, -2235.4, .97, .2);
    sign(S, 1.5, 2.3, '#f1efe9', [['ĐIỂM BÁN', .5, .12, .1, '#c9252d'], ['SIM', .5, .3, .2, '#c9252d'], ['✓ viettel', .5, .52, .11, '#1f7a4c'], ['✓ vinaphone', .5, .69, .1, '#1f5fa8'], ['✓ mobifone', .5, .86, .1, '#2a5fc0']], 0, .15, 0, {px: 256});
    san([[66.6, -2233], [77.4, -2234.5], [78.8, -2211], [66.8, -2211.8]], be);
  }

  { // ===== nhà trắng mái vòm sau cửa hàng vật liệu
    const g = datN('vom'), [, , , , w, d] = nha.vom, vo = wall('#f1eee6'), gio = '#fbfaf5', da = M('#46525f', {roughness: .7});
    box(g, w, 11.2, d, vo, 0, 0, 0);
    for (const h of [3.7, 7.4, 11.1])
      box(g, w + .7, .35, d + .7, gio, 0, h, 0);
    for (const s of [-1, 1]) // khối tròn nhô ở mặt trước
      cyl(g, 2.3, 11.2, vo, s * 4.4, 0, d / 2 - .4, {n: 24}), cyl(g, 2.6, .35, gio, s * 4.4, 11.1, d / 2 - .4, {n: 24});
    for (let f = 0; f < 3; f++) {
      const y = f * 3.7 + .8;
      for (const x of [-4.4, 4.4])
        for (const a of [-.65, 0, .65])
          add(g, new T.BoxGeometry(.85, 2.1, .08), kinh, x + Math.sin(a) * 2.32, y + 1.05, d / 2 - .4 + Math.cos(a) * 2.32, {r: [0, a, 0]});
      box(g, 2.4, 2.6, .1, f ? kinh : '#5a3a22', 0, f * 3.7 + .1, d / 2 + .04);
      for (const s of [-1, 1])
        for (const zz of [-3.4, 0, 3.4]) {
          box(g, .1, 2.2, 1.3, '#6b5a45', s * (w / 2 + .03), y, zz);
          box(g, .14, .2, 1.7, gio, s * (w / 2 + .05), y + 2.25, zz);
        }
      for (const x of [-5.4, -1.8, 1.8, 5.4])
        box(g, 1.2, 2.1, .1, kinh, x, y, -d / 2 - .04);
    }
    for (const s of [-1.6, 1.6])
      cyl(g, .22, 7.3, gio, s, 0, d / 2 + 1.7, {n: 14});
    box(g, 4.4, .35, 2.2, gio, 0, 7.3, d / 2 + .9);
    // lan can con tiện quanh mái
    const lan = (L, x, z, r) => {
      const e = new T.Group();
      e.position.set(x, 11.45, z);
      e.rotation.y = r;
      g.add(e);
      for (let i = 0; i <= L / .45; i++)
        cyl(e, .07, .75, gio, -L / 2 + i * .45, 0, 0, {n: 6});
      box(e, L, .14, .22, gio, 0, .75, 0);
    };
    lan(w, 0, -d / 2, 0);
    lan(4.6, 0, d / 2, 0);
    for (const s of [-1, 1])
      lan(d, s * w / 2, 0, Math.PI / 2);
    // mái dốc xanh đen và vòm
    hip(g, w - 4, d - 3.5, 11.6, 3.2, da, .3);
    const vx = -1.7, vz = -1.2;
    cyl(g, 2.75, 4.2, vo, vx, 12, vz, {n: 28});
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      add(g, new T.BoxGeometry(.8, 1.9, .12), kinh, vx + Math.sin(a) * 2.75, 14.3, vz + Math.cos(a) * 2.75, {r: [0, a, 0]});
      cyl(g, .16, 4.2, gio, vx + Math.sin(a + .39) * 2.85, 12, vz + Math.cos(a + .39) * 2.85, {n: 8});
    }
    cyl(g, 3.2, .4, gio, vx, 16.1, vz, {n: 28});
    add(g, new T.SphereGeometry(2.8, 28, 14, 0, 6.29, 0, 1.571), M('#c7d3dc', {roughness: .45, metalness: .15}), vx, 16.5, vz).scale.y = 1.2;
    for (let i = 0; i < 8; i++) // gân vòm
      add(g, new T.TorusGeometry(2.83, .06, 5, 14, 1.571), gio, vx, 16.5, vz, {r: [0, i * Math.PI / 4, 0]}).scale.y = 1.2;
    cyl(g, .55, 1.1, gio, vx, 19.7, vz, {n: 14});
    cyl(g, .5, 1, '#c7d3dc', vx, 20.8, vz, {n: 14, r1: .05});
    cyl(g, .05, 1.8, '#c9a94a', vx, 21.6, vz, {n: 6});
  }

  { // ===== nhà hai tầng trắng, tầng trên toàn kính
    const g = datN('trang'), [, , , , w, d] = nha.trang, z = d / 2, vo = wall('#ece6d6'), gio = '#f7f4ea';
    box(g, w, 8.3, d, vo, 0, 0, 0);
    for (const [y, h, r] of [[4.1, .4, 1.5], [4.5, .16, 1.7], [7.9, .4, 1.3], [8.3, .3, 1.6], [8.9, .5, .7]])
      box(g, w + .3, h, r, gio, 0, y, z + r / 2 - .3);
    for (const x of [-w / 2 + .35, 0, w / 2 - .35]) {
      box(g, .6, 8.2, .3, gio, x, 0, z + .12);
      for (const k of [-.15, 0, .15])
        box(g, .05, 3, .04, '#d5cfbf', x + k, 4.9, z + .29);
    }
    for (const s of [-1, 1]) {
      const x = s * w / 4;
      box(g, w / 2 - .8, 3.1, .08, kinh, x, 4.75, z + .06);
      for (const k of [-.9, .9])
        box(g, .04, 3.1, .1, '#dfe4e4', x + k, 4.75, z + .08);
      box(g, .05, .8, .1, '#d0a63c', x + .7, 5.8, z + .14);
    }
    box(g, w / 2 - .8, 3.6, .08, canh.DP.phong.grocery, -w / 4, 0, z + .04);
    cuaCuon(g, w / 2 - .8, 3.6, w / 4, z + .08);
    box(g, w, .7, .3, gio, 0, 8.6, z - .1);
    for (let i = 0; i < 3; i++) // chồng gạch đỏ
      box(g, 1.1, .75, .9, '#b2492f', w / 2 - 1.2, i * .76, z + 2.6);
    san([[86, -2200.8], [97, -2200.2], [97.5, -2190.6], [87, -2190.8]], be);
  }

  { // ===== cửa hàng vật liệu mái hiên tôn
    const g = datN('vatlieu'), [, , , , w, d] = nha.vatlieu, z = d / 2;
    box(g, w, 3.7, d, wall('#dccba6'), 0, 0, 0);
    gable(g, w, d, 3.7, 1.5, 'grey', 0, 0, .3, '#dccba6');
    add(g, new T.BoxGeometry(w, .08, 3.6), roofM('grey', w, 4), 0, 3.35, z + 1.7, {r: [.1, 0, 0]});
    for (let i = 0; i < 6; i++)
      cyl(g, .05, 3.15, '#8f9598', -w / 2 + .3 + i * (w - .6) / 5, 0, z + 3.3, {n: 8});
    for (const x of [-7, -.6, 6]) {
      box(g, 4.6, 2.8, .08, canh.DP.phong.clothes, x, 0, z + .04);
      for (let k = 0; k < 3; k++) // bao xi măng, sơn, ống
        for (let j = 0; j < 4 - k; j++)
          box(g, .85, .34, .6, ['#b08a72', '#a9a39a', '#8f6f63'][(k + j) % 3], x - 1.4 + j * .92 + k * .45, k * .35, z + .9);
    }
    san([[84, -2223.6], [95.6, -2223.4], [96.2, -2200.6], [86, -2201]], be);
  }
  { // cổng vàng vào nhà mái vòm, cây to bên đường
    const g = dat(113.6, -2229.6, -.93, -.36);
    for (const s of [-1, 1]) {
      box(g, .7, 2.9, .7, '#e8e4d8', s * 2.7, 0, 0);
      box(g, .95, .2, .95, '#d9d4c4', s * 2.7, 2.9, 0);
      for (let i = 0; i < 9; i++)
        box(g, .05, 1.9 + .35 * Math.sin((i + .5) / 9 * Math.PI), .05, '#cf9f35', s * (.15 + i * .25), .15, 0);
      for (const y of [.3, 1.1, 1.9])
        box(g, 2.25, .07, .07, '#cf9f35', s * 1.25, y, 0);
    }
    san([[88, -2231.4], [113, -2232.2], [112.2, -2227.2], [88.6, -2225]], be);
    cay('A', 95, -2233.6, 12, 5.4);
    cay('A', 93.4, -2244, 11, 5);
  }
}
