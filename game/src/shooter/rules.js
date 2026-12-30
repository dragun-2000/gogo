// Luật "Giành Phố": hai đội giành năm điểm dọc phố, từ bến xe khách tới Điện Máy Xanh. Không đụng tới hình ảnh.
// Đội 0 là trộm (đánh lên, mét tăng dần), đội 1 là cảnh sát (đánh xuống).
import {DIEM_M} from '../data/tracks.js';

export const DIEM = ['Bến xe', 'Cây xăng', 'Nhà văn hóa', 'Phố trung tâm', 'Điện Máy Xanh'].map((n, i) => ({n, m: DIEM_M[i]}));
export const DOI = [
  {k: 'ke-trom', n: 'Trộm', mau: '#ff7a3d', huong: 1},
  {k: 'canh-sat', n: 'Cảnh sát', mau: '#5aa0ff', huong: -1}
];
export const GIAY = 360; // một trận dài nhất 6 phút
export const R_DIEM = 11, GIAY_GIANH = 8, HOI_SINH = 4, BAT_TU = 2;
export const TOC = 4.6, TOC_NHANH = 7, TOC_NGAM = 2.6, VJ = 4.6, G = 13;
export const MAU = 100, CHO_HOI = 5, HOI = 22; // yên 5 giây thì hồi 22 máu mỗi giây

// st: sát thương thân, nhip: giây giữa hai viên, tan: độ tản khi ngắm bắn, giat: độ hất nòng
export const SUNG = {
  'canh-sat': {
    dai: {n: 'Lôi Phong', st: 21, nhip: .105, bang: 30, nap: 2.0, tan: .010, giat: .0075, xa: 95, im: 1},
    ngan: {n: 'Thần Ưng', st: 27, nhip: .20, bang: 15, nap: 1.3, tan: .008, giat: .013, xa: 60}
  },
  'ke-trom': {
    dai: {n: 'Hắc Hổ', st: 25, nhip: .128, bang: 45, nap: 2.7, tan: .014, giat: .0100, xa: 95},
    ngan: {n: 'Kim Xà', st: 38, nhip: .32, bang: 9, nap: 1.4, tan: .008, giat: .022, xa: 60}
  }
};
export const BOM = {
  'canh-sat': {n: 'Sấm Chớp', cho: 1.4, r: 13, st: 30, rST: 4, mu: 3.6}, // choáng: lóa mắt, sát thương ít
  'ke-trom': {n: 'Tử Thần 13', cho: 2.6, r: 7.5, st: 125, rST: 7.5, mu: 0}
};
export const SO_BOM = 2; // mỗi lần sống
export const MUC = {
  de: {n: 'Dễ', st: .45, lech: .060, phan: .75}, vua: {n: 'Vừa', st: .7, lech: .040, phan: .48}, kho: {n: 'Khó', st: .95, lech: .024, phan: .28}
};

export const vanMoi = () => ({
  chu: [0, 0, -1, 1, 1], // chủ của từng điểm
  tien: 0, // điểm đang tranh: -1 (cảnh sát chiếm xong) .. 1 (trộm chiếm xong)
  diem: 2, con: GIAY, ha: [0, 0], xong: -1, dem: [0, 0]
});

// Điểm nào mỗi đội đang được giành: điểm kề điểm cuối của mình
export const dich = (v, doi) => doi ? v.chu.lastIndexOf(0) >= 0 && v.chu.indexOf(-1) < 0 ? v.chu.lastIndexOf(0) : v.chu.lastIndexOf(-1) : v.chu.indexOf(-1) >= 0 ? v.chu.indexOf(-1) : v.chu.indexOf(1);

/* Một nhịp giành điểm. `co(i)` trả về [số trộm, số cảnh sát] còn sống trong vòng điểm i.
   Trả về các sự kiện: {k: 'gianh', i, doi} khi chiếm được, {k: 'xong', doi} khi hết trận. */
export function nhipGianh(v, dt, co) {
  const ra = [];
  if (v.xong >= 0)
    return ra;
  v.con = Math.max(0, v.con - dt);
  v.tt ??= v.chu.map(c => c < 0 ? 0 : c ? -1 : 1); // tiến độ từng điểm
  v.o = v.chu.map(() => [0, 0]);
  for (const i of new Set([dich(v, 0), dich(v, 1)])) {
    const o = v.o[i] = co(i), hon = o[0] - o[1];
    // chỉ đội được phép mới giành được; đội giữ đứng trong vòng thì giữ lại
    const doi = hon > 0 ? 0 : 1, duoc = hon && dich(v, doi) == i, chu = v.chu[i];
    let toi = null;
    if (o[0] && o[1]) toi = null; // hai bên cùng đứng: tạm ngưng
    else if (hon && duoc) toi = doi ? -1 : 1;
    else if (!hon || !duoc) toi = chu < 0 ? 0 : chu ? -1 : 1; // không có ai thì trôi về chủ cũ
    if (toi == null)
      continue;
    const buoc = dt / GIAY_GIANH * (hon ? 1 + .35 * (Math.min(3, Math.abs(hon)) - 1) : .5), d = toi - v.tt[i];
    v.tt[i] += Math.sign(d) * Math.min(Math.abs(d), buoc);
    const moi = v.tt[i] >= 1 ? 0 : v.tt[i] <= -1 ? 1 : v.chu[i];
    if (moi != v.chu[i]) {
      v.chu[i] = moi;
      ra.push({k: 'gianh', i, doi: moi});
      const kia = 1 - moi;
      if (!v.chu.includes(kia))
        v.xong = moi;
    }
  }
  if (v.xong < 0 && v.con <= 0) {
    const [a, b] = [0, 1].map(d => v.chu.filter(c => c == d).length);
    v.xong = a != b ? (a > b ? 0 : 1) : v.ha[0] != v.ha[1] ? (v.ha[0] > v.ha[1] ? 0 : 1) : 2; // 2: hòa
  }
  if (v.xong >= 0)
    ra.push({k: 'xong', doi: v.xong});
  return ra;
}

// Mét dọc đường nơi hồi sinh: cách điểm cần giành 105 m cho đỡ phải chạy xa;
// nhà đang bị đánh thì lùi về sau lưng điểm của mình
export const noiSinh = (v, doi) => {
  const {huong} = DOI[doi], i = dich(v, doi), nha = dich(v, 1 - doi);
  const m = nha >= 0 && v.o?.[nha][1 - doi] > 0 || i < 0 ? DIEM[Math.max(0, nha)].m - huong * 38 : DIEM[i].m - huong * 105;
  return Math.max(836, Math.min(1470, m));
};
