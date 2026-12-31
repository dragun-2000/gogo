// Cầu Quảng Công, Km 513+379 đường Hồ Chí Minh, ngay phía bắc ngã tư Thạch Quảng.
// Vị trí và kích thước đo trên ảnh vệ tinh; kiểu lan can, biển, mương kè đá theo ảnh chụp mặt đường.
// s: mét dọc đường tính từ ngã tư; c: mét lệch khỏi tim đường, dương là phía đông.
import * as T from 'three';

export const CAU_QC = {s0: 34, s1: 68, giua: 53, sau: 3.3, mep: 14, lech: .95}; // hai đầu lan can, giữa lòng suối, độ sâu, chỗ cống hộp phía đông, mốc đường của ngã tư chậm hơn gốc s chừng này
const nac = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// nửa bề rộng lòng suối ở đáy và ở miệng: phía đông thắt dần vào cống hộp, phía tây xoải thành bờ đất
export const longSuoi = c => {
  const day = 7.6 - 6 * nac(5, 13.5, c);
  return [day, day + .8 + 5 * nac(-6, -15, c)];
};

// độ cao sau khi đào lòng suối; h là đất tự nhiên, duong là cao độ mặt đường
export const daoSuoi = (s, c, h, duong) => {
  if (c > CAU_QC.mep || c < -38)
    return h;
  const [a, b] = longSuoi(c), d = Math.abs(s - CAU_QC.giua);
  if (d >= b)
    return h;
  const day = Math.min(h, duong - .12 - CAU_QC.sau);
  return h + (day - h) * nac(-38, -20, c) * (1 - Math.max(0, d - a) / (b - a));
};

export function cauQuangCong(canh) {
  const {st, grp, box, cyl, add, M, sign, A, flag, suoi} = canh;
  const RC = -1.75, {s0, s1, giua, sau, mep} = CAU_QC, dai = s1 - s0;
  const P = (s, c, h = 0) => st(s, RC + c, h);
  const voi = M('#dcd8cb', {roughness: .9}), ong = '#8d6f4b', beTong = '#a39d90';

  // lan can: bờ bê tông quét vôi chân loe, hai đầu vát thấp, trên có ống thép
  const cat = new T.Shape([[-.2, 0], [.2, 0], [.2, .1], [.12, .27], [.1, .62], [-.1, .62], [-.12, .27], [-.2, .1]].map(q => new T.Vector2(...q)));
  for (const k of [-1, 1]) {
    const g = grp(P((s0 + s1) / 2, k * 4.3), -A);
    const q = new T.ExtrudeGeometry(cat, {depth: dai, steps: dai, bevelEnabled: false}), p = q.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setY(i, p.getY(i) * Math.min(1, .35 + .33 * Math.min(p.getZ(i), dai - p.getZ(i))));
    q.computeVertexNormals();
    add(g, q, voi, 0, -.04, -dai / 2);
    add(g, new T.CylinderGeometry(.06, .06, dai - 3, 8), ong, 0, .93, 0, {r: [Math.PI / 2, 0, 0]});
    for (let z = -dai / 2 + 1.6; z <= dai / 2 - 1.5; z += 1.93)
      box(g, .1, .36, .14, ong, k * .02, .56, z);
    // cờ cắm dọc lan can
    for (let s = s0 + 3; s < s1; s += 5)
      flag(P(s, k * 4.62), 3);
  }

  // tôn hộ lan dẫn vào cầu và biển tên cầu, bên phải khi đi từ ngã tư lên
  {
    const a = 17, b = s0 - .2, g = grp(P((a + b) / 2, 4.75), -A);
    for (const [y, h, x] of [[.5, .1, 0], [.6, .1, -.05], [.7, .08, 0]])
      box(g, .07, h, b - a, '#aeb2b1', x, y, 0);
    for (let z = -(b - a) / 2 + .5; z < (b - a) / 2; z += 2)
      box(g, .13, .82, .13, '#8f9493', .1, -.06, z);
    const e = grp(P(31.2, 5.7), -A);
    cyl(e, .045, 2.9, '#b9bcbd', 0, 0, -.1);
    sign(e, 1.9, .95, '#1f5fae', [['CẦU QUẢNG CÔNG', .5, .33, .29, '#fff'], ['Km 513 + 379   Đ.HCM', .5, .72, .22, '#fff']], 0, 2, 0, {px: 512});
  }

  // khe co giãn
  for (const s of [giua - 9, giua + 9])
    box(grp(P(s, 0), -A), 7.9, .02, .16, '#3b3a38', 0, .045, 0);
  if (!suoi)
    return; // cảnh 3 không đào lòng suối

  // bản mặt cầu và dầm
  {
    const g = grp(P(giua, 0), -A);
    box(g, 9.1, .42, 20, beTong, 0, -.45, 0);
    for (const x of [-3.6, -1.2, 1.2, 3.6])
      box(g, .5, .75, 19, '#8f897d', x, -1.2, 0);
  }

  // miệng cống hộp phía đông, lối bê tông vào nhà bên trên
  {
    const g = grp(P(giua, mep + .2), -A);
    box(g, .5, sau + .5, 6.4, beTong, 0, -sau - .3, 0);
    box(g, .1, 2.2, 2.5, '#14130f', -.23, -sau - .1, 0);
    box(g, .56, .3, 2.9, '#8d877b', 0, -1.15, 0);
    box(g, 9, .1, 3.6, '#b3ada0', 4.6, -.1, 0);
  }

  // hàng rào song kem trên bờ kè phía đông
  for (const k of [-1, 1]) {
    const di = c => P(giua + k * (longSuoi(c)[1] + .35), c);
    for (let c = 5.2, tru = 0; c < mep;) {
      const a = di(c), b = di(c + .1), l = a.distanceTo(b) / .1, g = grp(a, 0), cot = tru <= 0;
      if (cot) {
        box(g, .24, 1.35, .24, '#d9c078', 0, -.1, 0);
        add(g, new T.SphereGeometry(.13, 8, 6), '#e8e2d2', 0, 1.36, 0);
        tru = 2.6;
      } else
        box(g, .07, .95, .07, '#d3c6a0', 0, .05, 0);
      const buoc = .24;
      if (c + buoc / l < mep) {
        const n = di(c + buoc / l), m = grp(a.clone().lerp(n, .5), Math.atan2(n.x - a.x, n.z - a.z));
        for (const y of [.25, .78])
          box(m, .06, .07, buoc + .02, '#cdbf95', 0, y, 0);
      }
      c += buoc / l;
      tru -= buoc;
    }
  }
}
