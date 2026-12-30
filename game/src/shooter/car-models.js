// Ô tô của khu đấu súng, dựng bằng mã: U-oát mui trần, bán tải (tệp này) và ba siêu xe mui trần (super-cars.js). Không theo nhãn hiệu nào, biển số để trống.
// Khung xe: z tới trước, x sang trái, y lên; gốc ở mặt đất giữa xe. Mỗi xe tối đa bốn lưới (sơn, phần mờ, kính, đèn) và bốn bánh rời để lăn và bẻ lái.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {SIEU, XE} from './car-size.js';
import {banhSieuXe, dungSieuXe} from './super-cars.js';

const DEN = '#1b1c1e', NHUA = '#2a2b2d', THEP = '#b9bdc0', XAM = '#6d7073', DEM = '#4b3a2c', SANG = '#fff6da', DO = '#c01f17', CAM = '#f08a1c', BIEN = '#eceee9';
const V = (x, y, z) => new T.Vector3(x, y, z);

// Gom khối theo ba loại vật liệu, màu ghi ở đỉnh
function xuong() {
  const L = {son: [], mo: [], kinh: [], den: []}, c = new T.Color(), m = new T.Matrix4();
  const them = (loai, g, mau, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    g = g.index ? g.toNonIndexed() : g;
    for (const k in g.attributes) if (k != 'position' && k != 'normal') g.deleteAttribute(k);
    g.applyMatrix4(m.makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z));
    const n = g.attributes.position.count, a = new Float32Array(n * 3);
    c.set(mau);
    for (let i = 0; i < n; i++) c.toArray(a, i * 3);
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    L[loai].push(g);
  };
  // hộp bo góc; tâm ở x, y, z
  const hop = (loai, w, h, d, mau, x, y, z, bo = .02, rx, ry, rz) => them(loai, bo ? new RoundedBoxGeometry(w, h, d, 2, Math.min(bo, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d), mau, x, y, z, rx, ry, rz);
  const doi = (f, ...q) => { for (const s of [1, -1]) f(s, ...q); };
  // tấm cắt theo hình nhìn ngang [[z, y]...], hoặc Shape, dày `w` theo bề ngang xe
  const tam = (loai, hinh, w, mau, x = 0, bo = .05) => {
    const h = hinh instanceof T.Shape ? hinh : new T.Shape(hinh.map(p => new T.Vector2(...p)));
    const g = new T.ExtrudeGeometry(h, {depth: w - bo * 2, bevelEnabled: bo > 0, bevelSize: bo, bevelThickness: bo, bevelOffset: -bo, bevelSegments: 3, curveSegments: 14});
    g.translate(0, 0, -(w - bo * 2) / 2);
    g.rotateY(-Math.PI / 2);
    them(loai, g, mau, x);
  };
  const ong = (loai, a, b, r, mau, n = 10) => { // thanh tròn nối hai điểm
    const d = V().subVectors(b, a), g = new T.CylinderGeometry(r, r, d.length(), n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
    them(loai, g, mau, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  };
  const dia = (loai, r, day, mau, x, y, z, truc = 'z', n = 20) => {
    const g = new T.CylinderGeometry(r, r, day, n);
    truc == 'z' ? g.rotateX(Math.PI / 2) : truc == 'x' && g.rotateZ(Math.PI / 2);
    them(loai, g, mau, x, y, z);
  };
  const vanh = (loai, r, day, mau, x, y, z, rx = 0, ry = 0) => them(loai, new T.TorusGeometry(r, day, 8, 26), mau, x, y, z, rx, ry);
  const mat4 = (loai, a, b, d, e, mau) => { // tấm bốn góc
    const g = new T.BufferGeometry().setFromPoints([a, b, d, a, d, e].map(p => V(...p)));
    g.computeVertexNormals();
    them(loai, g, mau);
  };
  return {L, them, hop, doi, tam, ong, dia, vanh, mat4};
}

// hình thân nhìn ngang có khoét hốc bánh. tren: các điểm từ mũi về đuôi
const than = (tren, day, [, zt, zs, r], ho = .09) => {
  const s = new T.Shape(), R = r + ho, y = r, w = Math.sqrt(R * R - (y - day) ** 2), g = Math.atan2(day - y, w), dau = tren[0], cuoi = tren[tren.length - 1];
  s.moveTo(...dau);
  for (const p of tren.slice(1)) s.lineTo(...p);
  s.lineTo(cuoi[0], day);
  for (const z of zs == zt ? [zs] : [zs, zt])
    s.absarc(z, y, R, Math.PI - g, g, true);
  s.lineTo(dau[0], day);
  return s;
};
const viTriVanh = (K, z, y, r, x, mau, day = .035) => { // gờ vè ôm hốc bánh
  const g = new T.TorusGeometry(r, day, 8, 22, Math.PI * 1.02);
  g.rotateY(-Math.PI / 2);
  K.them('mo', g, mau, x, y, z);
};
const gheNgoi = (K, x, y, z, w = .5, mau = DEM) => {
  K.hop('mo', w, .13, .48, mau, x, y, z, .05);
  K.hop('mo', w, .56, .12, mau, x, y + .30, z - .25, .05, -.16);
};
const voLang = (K, x, y, z) => {
  K.vanh('mo', .17, .018, DEN, x, y, z, -.45);
  K.ong('mo', V(x, y, z), V(x, y - .16, z + .32), .022, DEN);
  K.hop('mo', .30, .03, .03, DEN, x, y, z, .01, -.45);
};
const guong = (K, x, y, z, mau) => K.doi(s => {
  K.ong('mo', V(s * (x - .10), y - .06, z), V(s * (x + .06), y, z), .014, DEN);
  K.hop('son', .15, .15, .07, mau, s * (x + .12), y + .02, z, .03);
  K.hop('mo', .12, .12, .01, '#9fb2bd', s * (x + .12), y + .02, z - .037, 0);
});
const bienSo = (K, y, zt, zs) => { K.hop('mo', .47, .12, .015, BIEN, 0, y, zt, .005); K.hop('mo', .32, .20, .015, BIEN, 0, y + .06, zs, .005); };

const DUNG = {
  uoat(K, q) {
    const {mau} = q, w = q.rong, toi = '#4a5730';
    // gầm và thân
    K.hop('mo', .95, .16, 3.5, DEN, 0, .42, 0, .02);
    K.tam('son', than([[1.72, .72], [1.70, 1.02], [.66, 1.10], [.60, .98], [-1.80, .98], [-1.86, .60]], .44, q.banh, .12), w - .20, mau, 0, .04);
    // lòng xe
    K.hop('mo', w - .34, .03, 2.2, '#35372f', 0, .985, -.60, 0);
    // vè trước phẳng kiểu xe nhà binh, vè sau
    K.doi(s => {
      K.hop('son', .30, .07, 1.12, mau, s * (w / 2 - .15), .93, 1.24, .03);
      K.hop('son', .28, .28, .07, mau, s * (w / 2 - .16), .80, 1.79, .03, -.25);
      K.hop('son', .28, .30, .06, mau, s * (w / 2 - .16), .76, .68, .03, .3);
      viTriVanh(K, -1.16, .39, .50, s * (w / 2 - .10), toi, .045);
      // cửa thấp: khe cửa, tay nắm, bản lề
      for (const [z0, z1] of [[.55, -.12], [-.18, -.72]]) {
        K.hop('son', .035, .40, z0 - z1, mau, s * (w / 2 - .095), .74, (z0 + z1) / 2, .015);
        K.hop('mo', .03, .03, .12, DEN, s * (w / 2 - .070), .88, z1 + .12, .01);
      }
      K.hop('mo', .10, .05, 1.35, NHUA, s * (w / 2 - .05), .43, .02, .02); // bậc lên xuống
      // đèn pha tròn, đèn xi nhan
      K.dia('mo', .125, .06, THEP, s * .52, .82, 1.725, 'z', 24);
      K.dia('mo', .105, .07, SANG, s * .52, .82, 1.732, 'z', 24);
      K.dia('mo', .05, .05, CAM, s * .75, 1.0, 1.70, 'z', 14);
      K.hop('mo', .10, .19, .03, DO, s * .68, .80, -1.875, .01);
      K.hop('mo', .10, .06, .032, CAM, s * .68, .87, -1.878, .01);
      // móc kéo
      K.vanh('mo', .055, .016, DO, s * .42, .52, 1.95, 0, Math.PI / 2);
    });
    // lưới tản nhiệt khe dọc
    K.hop('mo', .66, .30, .03, DEN, 0, .82, 1.722, .01);
    for (let i = -4; i <= 4; i++) K.hop('son', .034, .32, .04, mau, i * .078, .82, 1.732, .008);
    // nắp máy: gân nổi, khóa
    K.tam('son', [[1.66, 1.00], [1.62, 1.07], [.68, 1.145], [.68, 1.0]], .98, mau, 0, .03);
    K.doi(s => { K.hop('mo', .03, .09, .05, DEN, s * .50, 1.04, 1.25, .008); K.hop('mo', .03, .09, .05, DEN, s * .50, 1.07, .85, .008); });
    K.hop('son', .30, .03, .80, mau, 0, 1.115, 1.16, .012, .078);
    // cản trước sau, tời
    K.hop('mo', w - .06, .15, .11, NHUA, 0, .52, 1.90, .025);
    K.hop('mo', .42, .13, .16, XAM, 0, .64, 1.88, .03);
    K.dia('mo', .055, .26, '#8d8f86', 0, .65, 1.93, 'x', 14);
    K.doi(s => K.hop('mo', .42, .14, .10, NHUA, s * .60, .52, -1.93, .025));
    // kính chắn gió dựng, khung sắt
    const y0 = 1.12, y1 = 1.66, z0 = .62, z1 = .48, x = w / 2 - .16;
    K.doi(s => K.ong('son', V(s * x, y0 - .06, z0), V(s * x, y1, z1), .028, mau));
    K.ong('son', V(-x, y1, z1), V(x, y1, z1), .028, mau);
    K.ong('son', V(-x, y0, z0), V(x, y0, z0), .028, mau);
    K.ong('son', V(0, y0, z0), V(0, y1, z1), .016, mau);
    K.mat4('kinh', [-x, y0, z0], [x, y0, z0], [x, y1, z1], [-x, y1, z1], '#bcd3da');
    K.doi(s => K.ong('mo', V(s * .34, y0 + .02, z0 + .03), V(s * .10, y0 + .30, z0 - .03), .009, DEN));
    // khung chống lật
    const kx = w / 2 - .17;
    for (const [z, h] of [[-.42, 1.93], [-1.68, 1.80]]) {
      K.doi(s => K.ong('mo', V(s * kx, .98, z), V(s * (kx - .05), h - .06, z), .032, DEN));
      K.ong('mo', V(-kx + .05, h - .06, z), V(kx - .05, h - .06, z), .032, DEN);
    }
    K.doi(s => { K.ong('mo', V(s * (kx - .05), 1.87, -.42), V(s * (kx - .05), 1.74, -1.68), .028, DEN); K.ong('mo', V(s * (kx - .05), 1.87, -.42), V(s * x, y1, z1), .024, DEN); });
    // bạt cuộn sau
    K.dia('mo', .11, w - .42, '#7b7350', 0, 1.10, -1.72, 'x', 14);
    for (const s of [-.5, .5]) K.vanh('mo', .115, .014, DEM, s, 1.10, -1.72, 0, Math.PI / 2);
    // bảng đồng hồ, vô lăng, ghế
    K.hop('mo', w - .36, .17, .14, NHUA, 0, 1.07, .50, .03);
    voLang(K, .40, 1.22, .28);
    K.doi(s => { gheNgoi(K, s * .40, .99, -.12, .48, '#5b4c34'); });
    K.hop('mo', w - .44, .13, .44, '#5b4c34', 0, 1.02, -1.05, .05);
    K.hop('mo', w - .44, .50, .11, '#5b4c34', 0, 1.30, -1.32, .05, -.14);
    guong(K, w / 2 - .10, 1.24, .62, mau);
    // bánh dự phòng, can xăng sau đuôi
    K.dia('mo', .37, .20, DEN, -.16, .92, -1.98, 'z', 28);
    K.vanh('mo', .32, .06, NHUA, -.16, .92, -2.05);
    K.dia('mo', .20, .22, mau, -.16, .92, -1.99, 'z', 20);
    K.dia('mo', .06, .24, THEP, -.16, .92, -1.99, 'z', 12);
    K.hop('son', .30, .42, .15, toi, .50, .82, -1.97, .03);
    K.hop('mo', .16, .04, .05, DEN, .50, 1.05, -1.97, .01);
    // vật nhỏ: xẻng bên nắp máy
    K.hop('mo', .47, .12, .015, BIEN, 0, .52, 1.962, .005);
    K.hop('mo', .30, .17, .015, BIEN, .10, .55, -1.945, .005);
  },

  bantai(K, q) {
    const {mau} = q, w = q.rong, tr = '#e6e2d6';
    K.hop('mo', 1.0, .18, 4.6, DEN, 0, .46, 0, .02);
    // đầu xe và khoang lái (dưới kính)
    const s1 = new T.Shape();
    const [, zt, , r] = q.banh, R = r + .11, day = .42, bw = Math.sqrt(R * R - (r - day) ** 2), g = Math.atan2(day - r, bw);
    s1.moveTo(2.46, .62); s1.lineTo(2.44, .96); s1.quadraticCurveTo(2.40, 1.08, 2.22, 1.10); s1.lineTo(1.02, 1.17); s1.lineTo(-.52, 1.17); s1.lineTo(-.54, day);
    s1.absarc(zt, r, R, Math.PI - g, g, true); s1.lineTo(2.40, day);
    K.tam('son', s1, w - .06, mau, 0, .06);
    K.hop('son', 1.02, .035, 1.0, mau, 0, 1.135, 1.62, .015, .057); // gân nắp máy
    K.hop('mo', w - .30, .03, .10, DEN, 0, 1.17, 1.07, .01); // hốc gạt nước
    // thùng sau: sàn, thành, nắp
    const zf = -.60, zb = -2.52, [, , zs] = q.banh;
    K.hop('mo', w - .12, .06, zf - zb, '#4a4642', 0, .64, (zf + zb) / 2, .01);
    for (let i = -3; i <= 3; i++) K.hop('mo', .05, .025, zf - zb - .1, '#5b5751', i * .22, .675, (zf + zb) / 2, .008);
    K.doi(s => {
      K.tam('son', than([[zf, .62], [zf, 1.13], [zb, 1.13], [zb, .62]], day + .04, [0, zs, zs, r], .11), .12, mau, s * (w / 2 - .09), .03);
      K.hop('mo', .13, .035, zf - zb, NHUA, s * (w / 2 - .09), 1.145, (zf + zb) / 2, .012);
      K.hop('mo', .26, .30, .84, '#3c3935', s * (w / 2 - .24), .78, zs, .05); // hộp bánh trong thùng
      K.hop('son', .012, .07, zf - zb - .04, tr, s * (w / 2 - .024), 1.03, (zf + zb) / 2, 0);
      K.hop('son', .012, .07, 1.50, tr, s * (w / 2 - .026), 1.03, .24, 0); // sọc trắng nối dài
      for (const z of [zt, zs]) viTriVanh(K, z, r, R + .01, s * (w / 2 - .035), NHUA, .04);
    });
    K.tam('son', [[zf + .02, .62], [zf + .02, 1.13], [zf - .06, 1.13], [zf - .06, .62]], w - .14, mau, 0, .02);
    K.tam('son', [[zb + .07, .62], [zb + .07, 1.13], [zb, 1.13], [zb, .62]], w - .10, mau, 0, .025);
    K.hop('mo', .26, .07, .02, DEN, 0, 1.03, zb - .012, .01);
    K.hop('mo', 1.05, .10, .012, tr, 0, .86, zb - .006, .003);
    // ca bin
    const yb = 1.16, yt = 1.76, x0 = w / 2 - .10, x1 = w / 2 - .23, zA = 1.02, zB = .42, zC = -.36, zD = -.50;
    K.doi(s => {
      K.ong('son', V(s * x0, yb, zA), V(s * x1, yt, zB), .042, mau);
      K.ong('son', V(s * x0, yb, zD), V(s * x1, yt, zC), .055, mau);
      K.ong('son', V(s * x1, yt, zB), V(s * x1, yt, zC), .042, mau);
      // cửa: khe, tay nắm, viền kính
      K.hop('mo', .012, .56, .014, DEN, s * (w / 2 - .028), .86, .92, 0);
      K.hop('mo', .012, .60, .014, DEN, s * (w / 2 - .028), .86, -.40, 0);
      K.hop('mo', .03, .035, .16, DEN, s * (w / 2 - .022), .93, -.24, .012);
      K.hop('mo', .05, .05, 1.36, NHUA, s * (w / 2 - .10), yb + .02, .24, .015);
      K.hop('mo', .11, .05, 1.35, NHUA, s * (w / 2 - .02), .40, .20, .02);
    });
    K.tam('son', [[zB + .05, yt - .02], [zB - .02, yt + .04], [zC + .02, yt + .04], [zC - .05, yt - .02]], x1 * 2 + .08, mau, 0, .025);
    K.ong('son', V(-x0, yb, zD), V(x0, yb, zD), .045, mau);
    const kt = '#a9c4ce';
    K.mat4('kinh', [-x0, yb, zA], [x0, yb, zA], [x1, yt, zB], [-x1, yt, zB], kt);
    K.mat4('kinh', [x0, yb, zD], [-x0, yb, zD], [-x1, yt, zC], [x1, yt, zC], kt);
    K.doi(s => K.ong('mo', V(s * .55, yb + .03, zA + .01), V(s * .05, yb + .12, zA - .07), .010, DEN));
    // khung thể thao sau ca bin, đèn nóc
    K.doi(s => { K.ong('mo', V(s * (w / 2 - .15), 1.14, -.72), V(s * (x1 + .02), 1.80, -.62), .034, DEN); K.ong('mo', V(s * (w / 2 - .15), 1.14, -1.18), V(s * (x1 + .02), 1.80, -.62), .026, DEN); });
    K.ong('mo', V(-x1 - .02, 1.80, -.62), V(x1 + .02, 1.80, -.62), .034, DEN);
    for (const x of [-.48, -.16, .16, .48]) { K.dia('mo', .085, .09, DEN, x, 1.90, -.60, 'z', 18); K.dia('mo', .072, .10, SANG, x, 1.90, -.592, 'z', 18); }
    // mặt trước
    K.hop('mo', 1.04, .25, .05, DEN, 0, .90, 2.445, .03);
    for (let i = 0; i < 3; i++) K.hop('mo', 1.0, .028, .03, THEP, 0, .82 + i * .08, 2.475, .008);
    K.doi(s => {
      K.hop('mo', .32, .22, .07, THEP, s * .72, .90, 2.42, .03);
      K.hop('mo', .27, .16, .075, SANG, s * .72, .91, 2.428, .03);
      K.hop('mo', .08, .16, .078, CAM, s * .845, .91, 2.41, .02);
      K.hop('mo', .10, .34, .04, DO, s * (w / 2 - .09), .90, zb - .008, .012);
      K.hop('mo', .10, .09, .044, CAM, s * (w / 2 - .09), .80, zb - .010, .01);
      K.dia('mo', .065, .04, SANG, s * .62, .56, 2.585, 'z', 16);
    });
    K.hop('mo', w, .24, .18, NHUA, 0, .57, 2.49, .05);
    K.hop('mo', w - .06, .15, .14, THEP, 0, .53, -2.58, .035);
    // cản sắt trước
    for (const x of [-.36, .36]) K.ong('mo', V(x, .50, 2.62), V(x, 1.02, 2.58), .028, DEN);
    for (const y of [.74, 1.02]) K.ong('mo', V(-.36, y, 2.60), V(.36, y, 2.60), .028, DEN);
    // trong ca bin
    K.hop('mo', w - .32, .20, .22, NHUA, 0, 1.10, .86, .05);
    voLang(K, .42, 1.20, .48);
    K.doi(s => gheNgoi(K, s * .42, .88, .04, .54, '#3b3a3c'));
    guong(K, w / 2 - .06, 1.27, .84, mau);
    bienSo(K, .58, 2.585, -2.66);
    // đồ trong thùng: bánh dự phòng sát ca bin
    K.dia('mo', .37, .22, DEN, -.36, .80, -.98, 'y', 26);
    K.dia('mo', .20, .235, XAM, -.36, .80, -.98, 'y', 18);
  }
};

// bánh xe: tâm ở gốc, trục quay là x, mặt ngoài về +x
const banhXe = (k, r, day) => {
  const K = xuong(), n = 18, h = day / 2;
  if (SIEU[k]) {
    banhSieuXe(K, XE[k], k);
    return mergeGeometries(K.L.mo);
  }
  const lop = [[r * .64, -h], [r * .90, -h], [r * .985, -h * .78], [r, -h * .45], [r, h * .45], [r * .985, h * .78], [r * .90, h], [r * .64, h]].map(p => new T.Vector2(...p));
  const g = new T.LatheGeometry(lop, 32);
  g.rotateZ(-Math.PI / 2);
  K.them('mo', g, '#202123');
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { // gai lốp địa hình
    const a = (i + (s > 0 ? .5 : 0)) / n * Math.PI * 2, e = new T.BoxGeometry(day * .46, .035, .075);
    e.translate(s * day * .25, r, 0);
    e.rotateX(a);
    K.them('mo', e, '#18191a');
  }
  const vanhMau = k == 'uoat' ? '#59683a' : '#d8d6cf';
  K.dia('mo', r * .66, day * .55, '#3a3b3d', -.01, 0, 0, 'x', 28);
  K.vanh('mo', r * .63, .022, vanhMau, h * .86, 0, 0, 0, Math.PI / 2);
  K.dia('mo', r * .60, .03, vanhMau, h * .55, 0, 0, 'x', 28);
  for (let i = 0; i < 8; i++) K.dia('mo', .035, .012, '#2b2c2e', h * .62, Math.cos(i / 8 * 6.283) * r * .44, Math.sin(i / 8 * 6.283) * r * .44, 'x', 10);
  K.dia('mo', r * .20, .06, THEP, h * .72, 0, 0, 'x', 16);
  for (let i = 0; i < 5; i++) K.dia('mo', .014, .03, '#8b8e90', h * .72, Math.cos(i / 5 * 6.283) * r * .28, Math.sin(i / 5 * 6.283) * r * .28, 'x', 6);
  return mergeGeometries(K.L.mo);
};

let VL = null;
const vatLieu = () => VL ??= {
  son: new T.MeshStandardMaterial({vertexColors: true, roughness: .34, metalness: .28, envMapIntensity: 1.2}),
  bong: new T.MeshPhysicalMaterial({vertexColors: true, roughness: .30, metalness: .35, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.3, side: T.DoubleSide}), // sơn siêu xe
  den: new T.MeshBasicMaterial({vertexColors: true}),
  mo: new T.MeshStandardMaterial({vertexColors: true, roughness: .72, metalness: .08}),
  kinh: new T.MeshStandardMaterial({vertexColors: true, roughness: .05, metalness: .4, transparent: true, opacity: .32, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.6})
};

const KHO = {};
export function hinhXe(k) { // lưới dùng chung cho mọi xe cùng mẫu
  if (KHO[k])
    return KHO[k];
  const K = xuong(), q = XE[k];
  SIEU[k] ? dungSieuXe(K, q, k) : DUNG[k](K, q);
  return KHO[k] = {son: mergeGeometries(K.L.son), mo: mergeGeometries(K.L.mo), kinh: mergeGeometries(K.L.kinh), den: K.L.den.length ? mergeGeometries(K.L.den) : null, banh: banhXe(k, q.banh[3], q.banh[4])};
}

// Một chiếc xe: {root, than, banh: [trước trái, trước phải, sau trái, sau phải]}. Bánh trước bẻ lái bằng `.rotation.y` của lớp ngoài, lăn bằng lớp trong.
export function dungXe(k) {
  const g = hinhXe(k), m = vatLieu(), q = XE[k], root = new T.Group(), than_ = new T.Group(), banh = [];
  for (const l of ['son', 'mo', 'kinh', 'den']) {
    if (!g[l])
      continue;
    const e = new T.Mesh(g[l], m[l == 'son' && SIEU[k] ? 'bong' : l]);
    e.castShadow = l != 'kinh';
    e.receiveShadow = l != 'kinh';
    than_.add(e);
  }
  const [x, zt, zs, r] = q.banh;
  for (const z of [zt, zs])
    for (const s of [1, -1]) {
      const ngoai = new T.Group(), trong = new T.Mesh(g.banh, m.mo);
      ngoai.position.set(s * x, r, z);
      trong.rotation.order = 'YXZ';
      if (s < 0) trong.rotation.y = Math.PI;
      trong.castShadow = true;
      ngoai.add(trong);
      root.add(ngoai);
      banh.push(ngoai);
    }
  root.add(than_);
  return {root, than: than_, banh};
}
