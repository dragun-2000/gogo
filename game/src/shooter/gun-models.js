// Hình các khẩu nhặt được và túi cứu thương: dựng bằng mã nên không phải tải thêm tệp nào. Cùng kiểu dữ liệu với weapons.model để dùng chung một vật liệu.
// Trục: x tới nòng, y lên, z sang phải; báng súng ở x = 0, tâm nòng ở y = 0.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// rm: độ nhám, độ kim loại, độ tự sáng
const DEN = ['#1d2024', .5, .65], THEP = ['#4a4f56', .34, .85], NHUA = ['#2b2e31', .8, .05], GO = ['#7d4520', .55, 0], GO2 = ['#5f3216', .6, 0], REU = ['#59633a', .78, 0], REU2 = ['#434b2c', .8, 0], VANG = ['#e9a91c', .5, .1], DONG = ['#c48a35', .35, .8], KINH = ['#58b4ff', .12, .2, .35];
const to = (g, [mau, nham, kim, sang = 0]) => {
  g = g.index ? g.toNonIndexed() : g;
  const n = g.attributes.position.count, c = new T.Color(mau), C = new Float32Array(n * 4), R = new Float32Array(n * 4), U = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    C.set([Math.sqrt(c.r), Math.sqrt(c.g), Math.sqrt(c.b), 1], i * 4); // màu đỉnh lưu dạng căn bậc hai
    R.set([nham, kim, sang, 0], i * 4);
    U.set([.008, .992], i * 2); // góc trắng của tấm ảnh vũ khí
  }
  const o = new T.BufferGeometry();
  o.setAttribute('position', g.attributes.position);
  o.setAttribute('normal', g.attributes.normal);
  o.setAttribute('uv', new T.BufferAttribute(U, 2));
  o.setAttribute('color', new T.BufferAttribute(C, 4));
  o.setAttribute('rm', new T.BufferAttribute(R, 4));
  return o;
};
// miếng dẹt cắt theo đường viền L trong mặt xy, dày `d` theo z, mép vát
const mieng = (L, d, v, z = 0, vat = .004) => {
  const s = new T.Shape(L.map(p => new T.Vector2(...p))), g = new T.ExtrudeGeometry(s, {depth: Math.max(.001, d - vat * 2), bevelEnabled: true, bevelSize: vat * .8, bevelThickness: vat, bevelSegments: 2, steps: 1, curveSegments: 4});
  return to(g.translate(0, 0, z - d / 2 + vat), v);
};
const hop = (x0, x1, y0, y1, d, v, z) => mieng([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], d, v, z);
const ong = (x0, x1, y, r, v, z = 0, r2 = r, n = 14) => to(new T.CylinderGeometry(r2, r, x1 - x0, n).rotateZ(-Math.PI / 2).translate((x0 + x1) / 2, y, z), v);
const cham = (x, y, z, r, v) => to(new T.SphereGeometry(r, 10, 7).translate(x, y, z), v);
const chan = (x, z, v) => ong(x - .22, x, -.026, .006, v, z * .6); // càng chống, gập dọc dưới nòng
const tay = (x, v) => mieng([[x - .012, -.035], [x + .034, -.035], [x + .012, -.135], [x - .032, -.128]], .032, v); // tay cầm
const co = x => [mieng([[x + .03, -.035], [x + .088, -.035], [x + .088, -.041], [x + .03, -.041]], .012, DEN), mieng([[x + .03, -.082], [x + .088, -.082], [x + .088, -.076], [x + .03, -.076]], .012, DEN), mieng([[x + .084, -.082], [x + .090, -.082], [x + .090, -.036], [x + .084, -.036]], .012, DEN), mieng([[x + .045, -.036], [x + .053, -.036], [x + .047, -.066], [x + .042, -.064]], .007, THEP)]; // vòng cò
const ray = (x0, x1, y) => Array.from({length: Math.floor((x1 - x0) / .018)}, (_, i) => hop(x0 + i * .018, x0 + i * .018 + .010, y, y + .008, .020, DEN)); // ray gắn kính

// ống phóng vác vai: ống dài, loe sau, tấm che mặt, kính ngắm bên trái
const ONG = ['#3d4729', .72, .1], ONG2 = ['#2c331f', .75, .1], OP = ['#553319', .7, 0];
const ongPhong = () => [
  ong(-.34, .74, .050, .038, ONG, 0, .038, 22), ong(-.46, -.34, .050, .056, DEN, 0, .039, 22), ong(.72, .80, .050, .043, DEN, 0, .043, 22), ong(.12, .32, .050, .042, OP, 0, .042, 22), ong(.45, .58, .050, .042, OP, 0, .042, 22),
  ...[.12, .31, .45, .57].map(x => ong(x, x + .010, .050, .0435, THEP, 0, .0435, 22)), ...[-.20, .66].map(x => ong(x, x + .016, .050, .041, ONG2, 0, .041, 22)), ong(-.27, -.255, .050, .0392, VANG, 0, .0392, 22),
  tay(.215, NHUA), ...co(.205), hop(.17, .32, -.036, .014, .026, DEN), mieng([[.470, .004], [.506, .004], [.492, -.108], [.464, -.104]], .028, NHUA),
  hop(.235, .247, .084, .112, .012, DEN, -.020), hop(.300, .312, .084, .112, .012, DEN, -.020), ong(.20, .35, .122, .0125, DEN, -.020), ong(.348, .351, .122, .0105, KINH, -.020), ong(.199, .202, .122, .0095, KINH, -.020), hop(.60, .608, .086, .122, .008, DEN)
];
// đầu đạn ló ra trước ống; x: chỗ bắt đầu
const dauDan = x => [ong(x - .10, x, .050, .026, THEP), ong(x, x + .06, .050, .030, ONG, 0, .050, 20), ong(x + .06, x + .14, .050, .050, ONG, 0, .050, 20), ong(x + .14, x + .152, .050, .051, VANG, 0, .051, 20), ong(x + .152, x + .28, .050, .050, ONG2, 0, .012, 20), ong(x + .28, x + .305, .050, .009, DONG)];
// quả tên lửa đang bay: đầu đạn, thân, bốn cánh đuôi; tâm ở gốc tọa độ
const quaBay = () => [...dauDan(0).map(g => g.translate(0, -.050, 0)), ong(-.42, .02, 0, .030, THEP), ong(-.46, -.42, 0, .036, DEN, 0, .028), hop(-.44, -.30, -.110, .110, .008, REU2), to(new T.BoxGeometry(.14, .008, .22).translate(-.37, 0, 0), REU2)];

const LAM = {
  'ong-vang': () => [ // tiểu liên: ngắn, băng đạn dài cong
    hop(.13, .46, -.036, .040, .046, DEN), hop(.18, .44, .004, .026, .050, VANG), hop(.15, .24, -.030, -.014, .050, VANG),
    mieng([[0, .030], [.135, .026], [.135, .012], [.030, .010], [.030, -.060], [0, -.070]], .026, NHUA), hop(-.008, .004, -.072, .034, .034, NHUA),
    tay(.235, NHUA), ...co(.225), ...ray(.17, .42, .040),
    mieng([[.355, -.036], [.405, -.036], [.402, -.120], [.425, -.215], [.380, -.226], [.352, -.125]], .026, THEP), mieng([[.352, -.205], [.428, -.196], [.430, -.222], [.376, -.236]], .031, VANG),
    ong(.46, .60, .004, .020, NHUA), ...[.48, .505, .53, .555].map(x => ong(x, x + .009, .004, .023, VANG)), ong(.60, .645, .004, .011, THEP), ong(.645, .70, .004, .019, DEN),
    hop(.40, .416, .046, .078, .010, DEN), hop(.196, .212, .046, .076, .022, DEN), hop(.47, .49, -.080, -.018, .024, NHUA)
  ],
  'hoa-cai': () => [ // súng hoa cải bơm tay, báng gỗ
    mieng([[0, -.006], [.17, .012], [.235, .016], [.235, -.034], [.16, -.040], [.005, -.125]], .038, GO), hop(-.012, .003, -.128, -.002, .040, NHUA),
    hop(.20, .43, -.036, .036, .044, THEP), hop(.29, .38, -.006, .018, .048, DEN), mieng([[.225, -.030], [.268, -.034], [.232, -.128], [.190, -.118]], .034, GO2), ...co(.235),
    ong(.42, .985, .016, .0135, DEN), ong(.42, .90, -.018, .0125, THEP), ong(.885, .91, -.018, .016, DEN), hop(.80, .815, -.030, .028, .030, DEN),
    ong(.50, .69, -.018, .027, GO, 0, .025), ...Array.from({length: 8}, (_, i) => ong(.515 + i * .021, .521 + i * .021, -.018, .0285, GO2)),
    cham(.968, .034, 0, .006, DONG), ...[0, 1, 2, 3].map(i => ong(.262 + i * .036 - .02, .262 + i * .036 + .034 - .02, .020 - i * .0001, .0095, ['#b3271e', .6, 0], .031)).map(g => g.rotateZ(0))
  ],
  'mat-ung': () => [ // súng ngắm nòng dài, kính to, càng chống
    mieng([[0, .012], [.10, .018], [.20, .008], [.27, -.004], [.46, -.006], [.66, -.010], [.68, -.030], [.50, -.050], [.30, -.046], [.265, -.050], [.232, -.140], [.190, -.130], [.200, -.055], [.13, -.050], [.07, -.090], [0, -.105]], .042, REU),
    hop(-.014, .002, -.108, .016, .044, NHUA), hop(.07, .19, .018, .036, .030, REU2), hop(.24, .50, -.006, .030, .038, DEN), ...co(.245),
    hop(.36, .44, -.105, -.046, .026, DEN), ong(.48, .62, .010, .018, THEP), ong(.62, 1.16, .010, .012, DEN), ong(1.16, 1.25, .010, .019, DEN), ...[1.175, 1.20, 1.225].map(x => ong(x, x + .007, .010, .0205, THEP)),
    ong(.26, .31, .082, .023, DEN), ong(.31, .46, .082, .0165, DEN), ong(.46, .545, .082, .026, DEN, 0, .030), ong(.543, .547, .082, .0265, KINH), ong(.257, .2605, .082, .019, KINH), ong(.378, .402, .100, .010, THEP), ...[.325, .435].map(x => hop(x, x + .016, .028, .078, .022, DEN)),
    to(new T.CylinderGeometry(.005, .005, .06, 7).rotateX(1.25).translate(.30, .008, .045), THEP), cham(.30, -.002, .075, .010, DEN), chan(.64, -.032, DEN), chan(.64, .032, DEN)
  ],
  'trau-rung': () => [ // trung liên: hộp đạn to, dây đạn, quai xách
    mieng([[0, .028], [.15, .030], [.20, .030], [.20, -.034], [.13, -.038], [.02, -.100], [0, -.100]], .036, NHUA), hop(-.012, .003, -.104, .032, .042, DEN),
    hop(.18, .56, -.040, .040, .056, REU), hop(.22, .52, .038, .054, .050, REU2), tay(.235, NHUA), ...co(.225),
    hop(.33, .50, -.190, -.046, .082, REU2, .012), hop(.35, .48, -.176, -.062, .088, REU, .012), ...Array.from({length: 7}, (_, i) => ong(.375, .435, -.040 + i * .010, .0052, DONG, .052 - Math.abs(i - 3) * .004)),
    hop(.56, .78, -.030, .024, .044, NHUA), ...[.60, .64, .68, .72].map(x => hop(x, x + .020, -.006, .010, .048, DEN)), ong(.78, 1.04, .006, .014, THEP), ong(1.04, 1.12, .006, .021, DEN, 0, .017), ong(.74, .96, -.020, .008, DEN),
    ...[.50, .62].map(x => hop(x, x + .012, .050, .098, .012, DEN)), ong(.48, .655, .104, .010, NHUA), hop(.98, .992, .018, .062, .008, DEN), hop(.24, .255, .054, .074, .024, DEN), chan(.86, -.032, DEN), chan(.86, .032, DEN)
  ],
  'hoa-tien': () => [...ongPhong(), ...dauDan(.86)],
  'hoa-tien-rong': ongPhong // vừa bắn xong, chưa nạp
};
// chỗ hai tay nắm và đầu nòng của từng khẩu (fighter-model.js)
export const NAM = {
  'ong-vang': {p: [.245, -.085], t: [.50, -.030], nong: [.70, .004]},
  'hoa-cai': {p: [.240, -.085], t: [.585, -.048], nong: [.99, .016]},
  'mat-ung': {p: [.225, -.095], t: [.540, -.050], nong: [1.25, .010]},
  'trau-rung': {p: [.245, -.085], t: [.650, -.034], nong: [1.12, .006]},
  'hoa-tien': {p: [.225, -.085], t: [.487, -.062], nong: [.90, .050]}
};
NAM['hoa-tien-rong'] = NAM['hoa-tien'];
// hình khẩu súng dài của một người lúc này: ống phóng đã bắn thì mất đầu đạn, nạp quá nửa mới có lại
export const hinhSung = r => r.sung == 'hoa-tien' && !(r.cam == 'dai' ? r.dan : r.danKhac) && !(r.nap > .6) ? 'hoa-tien-rong' : r.sung;

const TRANG = ['#f1f4f2', .6, 0], XANH = ['#12a150', .5, 0, .55];
const tui = () => { // túi cứu thương trắng, dấu cộng xanh hai mặt
  const L = [hop(-.20, .20, 0, .26, .17, TRANG), hop(-.205, .205, .115, .135, .176, ['#c8d2cd', .7, 0]), hop(-.07, .07, .262, .275, .03, NHUA), hop(-.07, -.055, .25, .30, .03, NHUA), hop(.055, .07, .25, .30, .03, NHUA), hop(-.07, .07, .292, .305, .03, NHUA)];
  for (const z of [-.088, .088]) L.push(hop(-.075, .075, .108, .152, .012, XANH, z), hop(-.022, .022, .055, .205, .012, XANH, z));
  return L;
};
// Thêm hình vào kho vũ khí: '<khẩu>-dai' như súng của đội, và 'kim'
export function themSung(g) {
  for (const k in LAM) g[k + '-dai'] = mergeGeometries(LAM[k]());
  g.kim = mergeGeometries(tui());
  g['hoa-tien-bay'] = mergeGeometries(quaBay());
}
