// Đặt khu Thác Mây (đoạn cuối cảnh 2, dựng tay theo ảnh thật) vào đúng chỗ của nó trong xã.
// Chỉ làm khi trang có dữ liệu cả xã (canh.vung). Hai cảnh cùng hướng bắc, chỉ khác gốc toạ độ.
import {khoiTao} from '../common/scene-setup.js';
import {tuyenDuong} from '../common/route.js';
import {luoi} from '../common/mesh-tools.js';
import {vatThe} from '../common/props.js';
import {doiGoc} from '../common/graft.js';
import {giaiMa} from '../common/decode.js';
import {diaHinh} from '../stage-2/terrain.js';
import {matDat} from '../stage-2/ground.js';
import {venDuong} from '../stage-2/roadside.js';
import {cayCo} from '../stage-2/plants.js';
import {thac} from '../stage-2/waterfall.js';
import {cauGuongNuoc} from '../stage-2/water-wheel-bridge.js';
import {lanQuan} from '../stage-2/huts-shops.js';
import {cayQuanhThac} from '../stage-2/waterfall-plants.js';
import {trangTriThac} from '../stage-2/waterfall-decor.js';

// dò bằng cách cho đường của cảnh 2 trùng đường của data/village.json: lệch trung bình 5 m trên 9 km
const DX = -3992, DY = 5092;
const O = 32; // ô đất của village/region/data.js
const CANH = 15; // khu vuông 480 m
const DAU = 2320; // điểm đầu của phần đường được giữ, nằm sát mép đông của khu
// lối người đi bộ lên thác, tính từ chỗ đứng trên cầu tre: đồ nhỏ quanh đây không bị bỏ bớt
const LOI = [[-20, -77], [-10, -50], [-8, -28], [-9, -9], [0, 0], [16, -2], [18, -18], [12, 14], [-9, 13], [-18, 20], [-32, 24], [-45, 28], [22, 34], [34, 56], [60, 84], [88, 110], [-10, -110], [-16, -160], [-14, -210]];

// Cắt lấy phần dữ liệu cảnh 2 nằm trong khu (toạ độ cảnh 2)
function cat(D, r) {
  const nx = CANH * O / D.CS, cls = [];
  for (let j = 0; j < nx; j++)
    for (let i = 0; i < nx; i++)
      cls.push(D.cls[Math.floor((r.y0 + (j + .5) * D.CS - D.Y0) / D.CS) * D.nx + Math.floor((r.x0 + (i + .5) * D.CS - D.X0) / D.CS)]);
  const trong = (x, y, m = 0) => x > r.x0 + m && x < r.x1 - m && y > r.y0 + m && y < r.y1 - m;
  // đường xe: cảnh 2 dừng ở chân thác, ở đây nối tiếp theo đường làng cho tới hết khu
  const L = D.L.slice(DAU), h = D.h.slice(DAU), [xe, ...rd] = D.rd;
  const g = D.g1, dem = (x, y) => g.h[Math.round((y - g.y) / g.s) * g.nx + Math.round((x - g.x) / g.s)] / 10;
  let p = [L.at(-1), ...xe.q.filter(q => q[0] < L.at(-1)[0] - 8)];
  for (let k = 0; k < 2; k++)
    p = [p[0], ...p.slice(1).flatMap((b, i) => [[p[i][0] * .75 + b[0] * .25, p[i][1] * .75 + b[1] * .25], [p[i][0] * .25 + b[0] * .75, p[i][1] * .25 + b[1] * .75]]), p.at(-1)];
  for (let k = 1; k < p.length; k++) // rải đều mỗi 4 m
    for (;;) {
      const a = L.at(-1), d = Math.hypot(p[k][0] - a[0], p[k][1] - a[1]);
      if (d < 4 || a[0] < r.x0 - 4)
        break;
      L.push([a[0] + (p[k][0] - a[0]) * 4 / d, a[1] + (p[k][1] - a[1]) * 4 / d]);
    }
  const n0 = h.length;
  for (let i = n0; i < L.length; i++)
    h.push(dem(...L[i]));
  for (let k = 0; k < 60; k++)
    for (let i = n0; i < h.length; i++)
      h[i] = (h[i - 1] + h[i] * 2 + (h[i + 1] ?? h[i])) / 4;
  return {
    ...D, X0: r.x0, Y0: r.y0, nx, ny: nx, cls, L, h, S: D.S - DAU, Z: D.Z - DAU, rd: rd.filter(q => q.q.some(p => trong(...p))),
    b: D.b.filter(b => trong(b.x, b.y, 8)).map(b => ({...b, i: Math.max(0, b.i - DAU)}))
  };
}

export function ghepThacMay(canh) {
  if (!canh.vung || !window.DATA2)
    return;
  const {vung} = canh, D = window.DATA2;
  delete window.DATA2;
  giaiMa({D});
  // góc của khu nằm đúng trên lưới 32 m của xã
  const HL3 = {x0: vung.x0 + 119 * O, y0: vung.y0 + 379 * O};
  HL3.x1 = HL3.x0 + CANH * O;
  HL3.y1 = HL3.y0 + CANH * O;
  const r = {x0: HL3.x0 - DX, y0: HL3.y0 - DY, x1: HL3.x1 - DX, y1: HL3.y1 - DY};
  const trong = (x, y) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1;
  const c2 = {
    chg: 2, chiMan: 4, D: cat(D, r), cha: canh, them: (ty, x, y, z, ...q) => canh.DP.them(ty, x + DX, y, z - DY, ...q),
    ghep: {trong, r}, loi: LOI.map(([x, y]) => [D.TH[0] + x, D.TH[1] + y])
  };
  for (const phan of [khoiTao, tuyenDuong, luoi, vatThe, diaHinh]) phan(c2);
  // nhà nào nằm trên dòng suối nối thêm thì bỏ
  c2.D.b = c2.D.b.filter(b => {
    const q = c2.sdt(b.x - D.TH[0], b.y - D.TH[1], 40);
    return !q || Math.abs(q[1]) > c2.wd(q[0]) + Math.max(b.w, b.d) / 2 + 1;
  });

  const gy1 = canh.gy, trongKhu = (x, y, m = 0) => x >= HL3.x0 - m && x <= HL3.x1 + m && y >= HL3.y0 - m && y <= HL3.y1 + m;
  canh.gy = (x, y) => trongKhu(x, y) ? c2.gy(x - DX, y - DY) : gy1(x, y);
  // hai đầu đường ở mép khu, để đường của xã bắt vào cho khớp
  const mep = [HL3.x1, HL3.x0].map(x => {
    const L = c2.D.L.map(([a, b]) => [a + DX, b + DY]), i = L.findIndex((p, i) => i && (p[0] - x) * (L[i - 1][0] - x) <= 0), [a, b] = [L[i - 1], L[i]], t = (x - a[0]) / (b[0] - a[0]);
    return [x, a[1] + (b[1] - a[1]) * t];
  });
  canh.thacMay = {
    HL3, dx: DX, dy: DY, c2, mep, trongKhu,
    tuyen: [...c2.D.L, ...c2.loi].flatMap(([x, y]) => [x + DX, -y - DY]),
    // chỗ đứng khi tới thẳng từ bản đồ: trên cầu tre, nhìn ngược lên thác
    dung: {x: D.TH[0] + DX - .2, y: D.TH[1] + DY - .1, nhin: [.34, 1]}
  };
}

export function dungThacMay(canh) {
  if (!canh.thacMay)
    return;
  const {c2} = canh.thacMay;
  for (const phan of [matDat, venDuong, cayCo, thac, cauGuongNuoc, lanQuan, cayQuanhThac, trangTriThac]) phan(c2);
  doiGoc(c2, canh, DX, DY);
  Object.assign(canh, {guong: c2.guong, nuoc: c2.nuoc});
}
