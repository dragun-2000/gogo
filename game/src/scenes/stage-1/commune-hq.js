// Trụ sở xã Thạch Quảng: nhà làm việc hai tầng, dãy một cửa, hội trường, sân gạch.
// Vị trí, hình khối: ảnh vệ tinh 2026. Mặt trước các nhà: ảnh khách chụp trong sân 4/2026. Chữ trên băng rôn trong ảnh không đọc được nên viết câu chung.
import * as T from 'three';
import {trongHoa} from '../common/flowers.js';

export const KHU_UB = {Q: [[270.4, -2609], [310.2, -2578.8], [329.4, -2566.5], [344.5, -2578.8], [372, -2614.4], [384.2, -2636.3], [358.2, -2662.4], [336.2, -2669.2], [321.2, -2647.3], [295.2, -2637.7], [281.5, -2629.5]], le: 7};
export const NHA_UB = [
  {k: 'hqChinh', q: [327.2, -2602.7, -.84, -.545, 40, 9]},
  {k: 'hqSau', q: [339.4, -2590.4, .84, .545, 19, 14]},
  {k: 'hqTay', q: [298.7, -2594.4, .58, -.81, 34, 8.6]},
  {k: 'hqXe', q: [360.4, -2608.1, -.82, -.57, 24, 4.4]},
  {k: 'hqHoi', q: [360, -2636.8, -.81, -.58, 14.6, 23]},
  {k: 'hqGac', q: [287.8, -2623.5, .1, -.99, 4.6, 3.6]}
];

export function truSoXa(canh, {datN, nha, san, cay, dat, be}) {
  const {M, C, tx, box, wall, win, cyl, add, sign, flag, hip, gable, W3, gy, palm, moto, banTai, chau, noise} = canh;
  const {luong, khom} = trongHoa(canh);
  const KEM = '#efe3c0', PHAO = '#f6efdc', NGOI = M('#fff', {map: C.red, side: T.DoubleSide}), KINH = '#5f8fa0', DO = '#c3262c', VANG = '#ffe27a';
  const v = (x, y) => W3(x, y, gy(x, y) + .1);
  const vo = wall(KEM);

  const gach = M('#fff', {side: T.DoubleSide, roughness: .9, map: tx(512, 512, (c, w, h) => {
    c.fillStyle = '#b98d78';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 16; j++) {
        c.fillStyle = `hsl(${14 + (i * 7 + j * 5) % 8},${24 + (i * 3 + j) % 9}%,${57 + (i * 5 + j * 11) % 9}%)`;
        c.fillRect(i * 32 + 1, j * 32 + 1, 30, 30);
      }
    noise(c, w, h, 5000, .14, ['#7a5a4a', '#e6cdb8'], 4);
  }, [1, 1])});
  san([[277, -2616], [317, -2590], [337, -2620.6], [296, -2638]], gach, .1, 2.5, 3.2);
  san([[337, -2620.6], [348.6, -2595], [383, -2633], [355.6, -2655.6]], be);
  san([[337, -2620.6], [355.6, -2655.6], [336.2, -2668], [322, -2637]], be, .085);

  const sao = (g, x, y, z, r) => { // huy hiệu tròn sao vàng
    add(g, new T.CylinderGeometry(r, r, .1, 28), DO, x, y, z, {r: [Math.PI / 2, 0, 0]});
    add(g, new T.TorusGeometry(r, r * .1, 8, 28), '#e8c04a', x, y, z + .04);
    const s = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .27 : r * .68;
      s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k);
    }
    add(g, new T.ShapeGeometry(s), M('#f7d33c', {side: T.DoubleSide}), x, y, z + .07);
  };
  const cot = (g, x, y, z, h, r = .2) => {
    cyl(g, r, h, PHAO, x, y, z, {n: 14});
    box(g, r * 2.9, .18, r * 2.9, PHAO, x, y, z);
    box(g, r * 2.9, .16, r * 2.9, PHAO, x, y + h - .16, z);
  };
  const cua = (g, x, y, z, w = 1.4) => { // cửa đi hai cánh khung kính, ô thoáng trên
    box(g, w + .24, 2.75, .1, '#fbf8ee', x, y, z);
    box(g, w, 2.6, .12, '#6d4a33', x, y, z + .01);
    for (const e of [-1, 1])
      box(g, w / 2 - .22, 1.3, .14, KINH, x + e * w / 4, y + .95, z + .01, {c: false});
    box(g, .04, 2.5, .15, '#3b271a', x, y, z + .01, {c: false});
  };
  const coDoc = (g, x, y, z) => { // cờ cắm xiên trên cột
    cyl(g, .03, 2.6, '#d8d8d0', x, y, z, {n: 6});
    add(g, new T.PlaneGeometry(1.35, .9, 6, 1), M('#fff', {map: canh.flagT, side: T.DoubleSide}), x + .68, y + 2.05, z, {r: [0, .15, -.12]});
  };
  const bang = (g, w, h, chu, x, y, z, nen = DO) => sign(g, w, h, nen, [[chu, .5, .54, .56, VANG]], x, y, z, {px: 1024});

  { // ===== nhà làm việc hai tầng, hai đầu nhô ra ôm lấy mặt giữa
    const g = datN('hqChinh'), [, , , , w, d] = nha.hqChinh, H = 7.4, z = d / 2, giua = w - 17;
    box(g, w, H, d - 2.2, vo, 0, 0, -1.1);
    box(g, w + .06, .7, d - 2.1, '#8b5a49', 0, 0, -1.1);
    for (const s of [-1, 1]) { // khối hai đầu
      const x = s * (w / 2 - 4.25), zt = z + 2.2;
      box(g, 8.5, H, d + 2.2, vo, x, 0, 1.1);
      box(g, 8.56, .7, d + 2.26, '#8b5a49', x, 0, 1.1);
      for (const f of [0, 1]) {
        for (const e of [-2.1, 2.1])
          win(g, 1.7, 1.7, x + e, .95 + f * 3.6, zt + .02, '#e9ece6');
        for (let i = 0; i < 2; i++) {
          const t = new T.Group();
          t.position.set(x + s * 4.27, 0, 3.4 - i * 4.4);
          t.rotation.y = s * Math.PI / 2;
          g.add(t);
          win(t, 1.5, 1.7, 0, .95 + f * 3.6, .02, '#e9ece6');
        }
        box(g, 8.9, .26, d + 2.6, PHAO, x, 3.5 + f * 3.65, 1.1);
      }
      for (const e of [-4.1, 4.1])
        box(g, .4, H, .16, PHAO, x + e, 0, zt + .04);
      const mai = new T.Group();
      mai.position.set(x, 0, 1.1);
      g.add(mai);
      hip(mai, d + 2.2, 8.5, H + .15, 2.1, NGOI, .6);
      mai.rotation.y = Math.PI / 2;
    }
    hip(g, w - 8, d - .4, H + .1, 2.3, NGOI, .5);
    // hành lang giữa: nền, lan can con tiện, hàng cột tròn
    for (const f of [0, 1]) {
      const y = f * 3.6;
      box(g, giua, f ? .28 : .45, 2.4, f ? PHAO : '#b9a58e', 0, f ? y - .1 : 0, z - 1);
      const n = 6;
      for (let i = 0; i <= n; i++)
        if (f || Math.abs(i - n / 2) > .5 || 1)
          cot(g, -giua / 2 + .3 + i * (giua - .6) / n, y + (f ? .18 : .45), z - .05, f ? 3.3 : 3.05, .17);
      if (f) {
        box(g, giua, .1, .2, PHAO, 0, y + 1.08, z - .05);
        for (let i = 0; i < giua * 4; i++)
          cyl(g, .05, .86, PHAO, -giua / 2 + .2 + i * .25, y + .2, z - .05, {n: 6, r1: .035});
      }
      for (let i = 0; i < n; i++) {
        const x = -giua / 2 + .3 + (i + .5) * (giua - .6) / n;
        i % 3 == 1 || i == 3 ? cua(g, x, y + (f ? .18 : .45), z - 2.16) : win(g, 1.6, 1.7, x, y + 1.05, z - 2.18, '#e9ece6');
      }
    }
    box(g, giua + .4, .34, 2.7, PHAO, 0, H - .22, z - 1);
    // sảnh đón ốp đỏ, biển tên, tam cấp
    for (const e of [-3, 3]) {
      box(g, .75, 3.6, .75, '#a9423a', e, 0, z + 3.1);
      box(g, .95, .5, .95, '#7d2e29', e, 0, z + 3.1);
    }
    box(g, 7.6, .35, 4.2, PHAO, 0, 3.5, z + 1.7);
    box(g, 7.7, .95, .16, DO, 0, 3.72, z + 3.78);
    bang(g, 7.4, .8, 'ỦY BAN NHÂN DÂN XÃ THẠCH QUẢNG', 0, 3.8, z + 3.88);
    for (let i = 0; i < 3; i++)
      box(g, 6.6 + i * .7, .15, 1.2 + i * .36, ['#c9b9a4', '#bfae98', '#b5a48e'][i], 0, .3 - i * .15, z + .9 + i * .2 + 1);
    // tường đầu hồi giữa mái, huy hiệu, hai lá cờ
    {
      const s = new T.Shape([[-2.6, 0], [2.6, 0], [2.6, 1.5], [1.7, 1.9], [0, 2.9], [-1.7, 1.9], [-2.6, 1.5]].map(p => new T.Vector2(...p)));
      add(g, new T.ExtrudeGeometry(s, {depth: .35, bevelEnabled: false}), vo, 0, H - .1, z - .1);
      box(g, 5.5, .2, .55, PHAO, 0, H - .2, z + .08);
      sao(g, 0, H + 1.45, z + .3, .72);
      for (const e of [-3.3, 3.3])
        coDoc(g, e, H + .1, z + .1);
    }
    cyl(g, .03, 5.4, '#9aa0a2', -w / 2 + 6, H + 1.7, 0, {n: 5}); // cột thu sóng trên mái
    for (let i = 0; i < 4; i++)
      box(g, 1.5 - i * .2, .04, .04, '#9aa0a2', -w / 2 + 6, H + 5 + i * .5, 0);
    // luống hoa dọc chân nhà
    for (const s of [-1, 1]) {
      luong(g, s * (giua / 4 + 2), z + 1, giua / 2 - 5.2, 1, ['#e2324a', '#f4c430', '#e2324a'], {bo: '#9c4a3c'});
      luong(g, s * (w / 2 - 4.25), z + 3.1, 8, 1.1, ['#f08a24', '#e7e2ef', '#c43a8a'], {bo: '#9c4a3c'});
      for (const e of [-2.6, 2.6])
        palm(g.localToWorld(new T.Vector3(s * (w / 2 - 4.25) + e, .3, z + 3.1)), 2.5, 9, 1.7);
    }
  }

  { // ===== phòng họp nối phía sau, dãy để xe
    const g = datN('hqSau'), [, , , , w, d] = nha.hqSau;
    box(g, w, 4.4, d, vo, 0, 0, 0);
    hip(g, w, d, 4.4, 2.6, NGOI, .6);
    for (let i = 0; i < 4; i++)
      win(g, 1.6, 1.5, -w / 2 + 2.6 + i * (w - 5.2) / 3, 1, d / 2 + .02, '#e9ece6');
    const x = datN('hqXe'), [, , , , a, b] = nha.hqXe;
    add(x, new T.BoxGeometry(a + .8, .08, b + .8), M('#fff', {map: C.red, side: T.DoubleSide}), 0, 2.75, 0, {r: [.09, 0, 0]});
    for (let i = 0; i <= 6; i++)
      for (const e of [-1, 1])
        cyl(x, .05, 2.75, '#b9bfc1', -a / 2 + .2 + i * (a - .4) / 6, 0, e * (b / 2 - .2), {n: 6});
    x.updateWorldMatrix(true, false);
    for (let i = 0; i < 9; i++)
      moto(x.localToWorld(new T.Vector3(-a / 2 + 1.4 + i * 1.15, .1, .2)), x.rotation.y + 1.57, ['#22262a', '#7a1f24', '#2b3f66', '#5d6468'][i % 4]);
  }

  { // ===== dãy một cửa mái ngói, hiên sâu có cột vuông
    const g = datN('hqTay'), [, , , , w, d] = nha.hqTay, z = d / 2, H = 3.9, n = 8;
    box(g, w, H, d - 2.4, vo, 0, 0, -1.2);
    box(g, w, .4, d, '#b9a58e', 0, 0, 0);
    box(g, w, .5, .3, PHAO, 0, H - .5, z - .2);
    hip(g, w, d, H, 2.1, NGOI, .7);
    for (let i = 0; i <= n; i++) {
      box(g, .42, H - .8, .42, KEM, -w / 2 + .3 + i * (w - .6) / n, .4, z - .3);
      box(g, .56, .3, .56, PHAO, -w / 2 + .3 + i * (w - .6) / n, H - .75, z - .3);
    }
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + .3 + (i + .5) * (w - .6) / n;
      i == 2 || i == 3 || i == 6 ? cua(g, x, .4, z - 2.36, 1.8) : win(g, 1.8, 1.6, x, 1.25, z - 2.38, '#e9ece6');
    }
    bang(g, 8.4, .62, 'BỘ PHẬN TIẾP NHẬN VÀ TRẢ KẾT QUẢ', -4.2, 3.2, z + .02);
    for (const x of [-8.5, 0]) // câu đối dọc hai cột
      sign(g, .5, 2.4, DO, [['★', .5, .16, .1, VANG], ['❀', .5, .5, .1, VANG], ['★', .5, .84, .1, VANG]], x + .1, .7, z - .04, {px: 128});
    for (let i = 0; i < 3; i++)
      box(g, 9, .14, .4, '#c9b9a4', -4.2, .26 - i * .13, z + .2 + i * .35);
    luong(g, 7.4, z + .8, 15, 1, ['#f4c430', '#e2324a', '#f4c430', '#c43a8a'], {bo: '#9c4a3c'});
    luong(g, -13, z + .8, 7.4, 1, ['#e2324a', '#f4c430'], {bo: '#9c4a3c'});
    for (const x of [3, 7, 11, 14, -12, -15])
      palm(g.localToWorld(new T.Vector3(x, .3, z + .8)), 2.2, 8, 1.5);
  }

  { // ===== hội trường, nhà văn hóa: đầu hồi quay ra sân, mái hiên bằng chạy quanh
    const g = datN('hqHoi'), [, , , , w, d] = nha.hqHoi, z = d / 2, H = 6.4;
    box(g, w, H, d, vo, 0, 0, 0);
    gable(g, w, d, H, 2.7, 'red', 0, 0, .7, KEM);
    box(g, w + 5, .5, d + 7.4, '#c2b9a8', 0, 0, 1.2); // nền
    box(g, w + 5.4, .32, d + 7.8, PHAO, 0, 3.95, 1.2); // mái hiên
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 6; i++)
        box(g, .4, 3.5, .4, KEM, s * (w / 2 + 2.2), .5, z + 4.3 - i * (d + 6) / 6);
      for (let i = 0; i < 6; i++) {
        const t = new T.Group();
        t.position.set(s * w / 2, 0, -z + 2 + i * (d - 4) / 5);
        t.rotation.y = s * Math.PI / 2;
        g.add(t);
        win(t, 1.6, 1.8, 0, 1.3, .02, '#e9ece6');
        box(t, 2.2, .75, .06, '#7fa3b0', 0, 4.95, .02, {c: false});
      }
    }
    for (const x of [-7.2, -3.4, 3.4, 7.2])
      cot(g, x, .5, z + 4.3, 3.45, .3);
    for (const x of [-4.4, 0, 4.4])
      cua(g, x, .5, z + .06, 2.2);
    sign(g, 1.5, 2.7, '#d8542e', [['★', .5, .2, .16, VANG], ['VĂN', .5, .48, .13, VANG], ['MINH', .5, .68, .13, VANG]], -5.3, .85, z + 4.3, {px: 256});
    sign(g, 1.5, 2.7, '#d8542e', [['★', .5, .2, .16, VANG], ['ĐOÀN', .5, .48, .13, VANG], ['KẾT', .5, .68, .13, VANG]], 5.3, .85, z + 4.3, {px: 256});
    sign(g, 6.6, .75, '#2f7fc4', [['CHÀO MỪNG QUÝ ĐẠI BIỂU VÀ BÀ CON', .5, .54, .5, '#fff']], 0, 3.1, z + 4.34, {px: 1024});
    for (let i = 0; i < 4; i++)
      box(g, 8.4 + i * .5, .13, .4, '#b3aa9a', 0, .37 - i * .125, z + 5 + i * .36);
    sao(g, 0, H + .95, z + .12, .68);
    bang(g, 7.4, .66, 'NHÀ VĂN HÓA XÃ THẠCH QUẢNG', 0, 5.05, z + .1);
    for (let i = 0; i < 9; i++) // cờ hội cắm trên mép hiên
      if (i != 4) {
        cyl(g, .025, 1.5, '#cfcfc6', -6.4 + i * 1.6, 4.25, z + 4.4, {n: 5});
        add(g, new T.PlaneGeometry(.6, .8), M(['#d3202a', '#f2c230', '#2f7fc4', '#3f9a4a'][i % 4], {side: T.DoubleSide}), -6.08 + i * 1.6, 5.3, z + 4.4);
      }
    for (const s of [-1, 1])
      luong(g, s * 7, z + 5.6, 4.6, 1, ['#f4c430', '#e2324a', '#e7e2ef'], {bo: '#9c4a3c'});
  }

  { // ===== nhà trực cổng
    const g = datN('hqGac'), [, , , , w, d] = nha.hqGac;
    box(g, w, 3, d, vo, 0, 0, 0);
    hip(g, w, d, 3, 1.1, NGOI, .5);
    win(g, 1.4, 1.3, -.8, 1, d / 2 + .02, '#e9ece6');
    cua(g, 1.2, .05, d / 2 + .04, 1);
  }

  { // ===== giữa sân: bồn cau cảnh hình bầu dục, cột cờ
    const b = dat(314.4, -2610.4, -.84, -.545);
    for (const [r, h, m] of [[3.5, .8, '#9c4a3c'], [3.15, .86, '#4d5a2c']])
      add(b, new T.CylinderGeometry(r, r, h, 40), m, 0, h / 2 - .35, 0).scale.x = 1.7;
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * 6.283;
      khom(b, Math.cos(a) * 4.7, .45, Math.sin(a) * 2.6, .42, ['#e2324a', '#f4c430', '#c43a8a'][i % 3], 1.3);
    }
    for (const [x, z, h] of [[-4.6, 0, 2.3], [-3.8, .9, 2.7], [4.6, -.2, 2.3], [3.8, .9, 2.6]])
      palm(b.localToWorld(new T.Vector3(x, .4, z)), h, 10, 1.9);
    cyl(b, .5, .5, '#c9c0b0', 0, .4, 0, {n: 20});
    cyl(b, .075, 11, '#e4e6e4', 0, .4, 0, {n: 10, r1: .05});
    add(b, new T.SphereGeometry(.12, 10, 8), '#e8c04a', 0, 11.5, 0);
    const f = new T.PlaneGeometry(2.7, 1.8, 14, 4), p = f.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setZ(i, Math.sin(p.getX(i) * 3.2) * .16 * (p.getX(i) + 1.4));
    f.computeVertexNormals();
    add(b, f, M('#fff', {map: canh.flagT, side: T.DoubleSide}), 1.4, 10.3, 0);
  }
  // cây lớn trong sân theo ảnh vệ tinh
  for (const [x, y, h, r] of [[288, -2615, 8, 3.6], [303, -2638, 7, 3.4], [315.4, -2636.6, 9, 3.8], [336, -2624.6, 6.4, 2.6], [325, -2622, 7.4, 2.8], [301, -2598.6, 7.6, 2.8], [311.6, -2590.4, 8.4, 3.2], [308, -2594.4, 7.6, 2.8], [369, -2653, 8, 3.8], [376.6, -2641, 9, 4.2], [331, -2656, 7, 3.2], [326, -2648, 6.4, 3]])
    cay('A', x, y, h, r);
  { // xe đỗ trong sân
    const o = banTai('#eceeee');
    o.position.copy(v(350, -2622));
    o.rotation.y = 1.1;
    canh.sc.add(o);
  }
}
