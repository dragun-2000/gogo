// Chỗ đặt vật chắn của khu đấu. Không đụng tới hình: máy người chơi (covers.js dựng hình) và máy chủ cùng gọi nên ra đúng một kết quả.
// Đặt sau khi đã đo nền: chỗ nào vướng thì bỏ, đặt xong thì đóng dấu vào nền để người, đạn, xe đều bị chặn.
import {TAM, cachTam} from './zone.js';
import {BAI_XE, NHA} from './roads.js';

// chân đế từng loại: [x, z, rộng, dài, cao], x là bề ngang
const CHAN_DE = {
  rao: [[0, 0, 4.1, .55, 1.0]], cat: [[0, 0, 2.6, .5, 1.05]], thung: [[.6, 0, 2.4, 1.1, 1.1], [.45, 0, .85, .85, 2.0]],
  xe: [[0, .3, 2.1, 5.2, 2.2]], phi: [[0, .2, 1.3, 1.1, .95]], rom: [[0, 0, 2.1, 2.1, 1.7]]
};

// phần dựng hình của mỗi loại dùng bấy nhiêu số ngẫu nhiên (đổi hình trong covers.js thì đếm lại, tools/tests/shooter-online.mjs sẽ báo nếu lệch)
const SO_NGAU = {rao: 10, cat: 72, thung: 15, xe: 14, phi: 15, rom: 2};

// Trả về [{k: loại, x, z, y, ry: hướng, s: mầm ngẫu nhiên để dựng hình}]. Chừa trống nơi xuất phát và chỗ đậu xe.
export function datCho({P, duong, nen}) {
  const tranh = [...NHA.map(m => ({...P(m, 0), r: 11})), ...BAI_XE.map(g => ({...(g.q ? {x: g.q[0], z: -g.q[1]} : P(g.m, g.t)), r: 8}))];
  let mam = 41;
  const rn = () => (mam = mam * 16807 % 2147483647) / 2147483647;
  // ---- đặt
  const DUONG = duong.flatMap(d => d.q.map(p => ({x: p.x, z: p.z, r: d.rong})));
  const cachDuong = (x, z) => { let g = 1e9; for (const p of DUONG) { const d = Math.hypot(p.x - x, p.z - z) - p.r; if (d < g) g = d; } return g; };
  const cho = [];
  const dat = (k, x, z, ry) => {
    if (tranh.some(q => Math.hypot(q.x - x, q.z - z) < q.r) || cho.some(q => Math.hypot(q.x - x, q.z - z) < 4.5))
      return false;
    const c = Math.cos(ry), s = Math.sin(ry), y0 = nen.cao(x, z), dau = [];
    if (y0 == null)
      return false;
    for (const [a, b, w, d, h] of CHAN_DE[k])
      for (let u = -w / 2 - .3; u <= w / 2 + .3; u += .25)
        for (let v = -d / 2 - .3; v <= d / 2 + .3; v += .25) {
          const X = x + (a + u) * c + (b + v) * s, Z = z - (a + u) * s + (b + v) * c, y = nen.cao(X, Z);
          if (nen.chan(X, Z) || y == null || Math.abs(y - y0) > .45)
            return false;
          if (Math.abs(u) <= w / 2 && Math.abs(v) <= d / 2)
            dau.push([X, Z, h]);
        }
    for (const q of dau) nen.dat(...q);
    cho.push({x, z, k, ry, y: y0, s: mam});
    for (let i = 0; i < SO_NGAU[k]; i++) rn();
    return true;
  };
  // dọc các đường: so le hai lề, giữa đường luôn còn lối cho xe
  for (const d of duong) {
    const rong = d.k == 'hcm';
    for (let i = 6, n = 0, ben = 1; i < d.q.length - 2; i += rong ? 4 : 5, n++, ben = -ben) {
      const p = d.q[i], q = d.q[i + 1], g = Math.atan2(q.x - p.x, q.z - p.z);
      if (cachTam(p) < 14)
        continue;
      const k = rong && n % 6 == 3 ? 'xe' : ['rao', 'cat', 'thung', 'rao', 'phi', 'cat'][n % 6];
      const thu = (ben, k, t, lech) => dat(k, p.x + Math.cos(g) * t * ben, p.z - Math.sin(g) * t * ben, g + lech);
      const doc = Math.PI / 2 + (rn() - .5) * .2, ngang = (rn() - .5) * .3, le = Math.max(2.2, d.rong) + 1.1 + rn() * .5; // chừa lối rộng hơn bề ngang ô tô
      // đường lớn thì đặt chắn ngang nửa làn, đường nhỏ thì đặt dọc theo lề
      if (rong && k != 'xe') thu(ben, k, 4.3, ngang) || thu(-ben, k, 4.3, ngang) || thu(ben, k, 4.4, doc) || thu(-ben, k, 4.4, doc);
      else if (k == 'xe') thu(ben, k, 4.0, .1 * ben) || thu(-ben, k, 4.0, -.1 * ben);
      else thu(ben, k, le, doc) || thu(-ben, k, le, doc) || thu(ben, 'phi', le, 0) || thu(-ben, 'phi', le, 0);
    }
  }
  // quanh ngã tư dày hơn, nơi trận cuối diễn ra
  for (let i = 0, n = 0; i < 260 && n < 26; i++) {
    const g = rn() * 6.283, r = 9 + rn() * 62, x = TAM.x + Math.sin(g) * r, z = TAM.z + Math.cos(g) * r;
    if (cachDuong(x, z) > .6 && dat(['cat', 'thung', 'phi', 'rao', 'cat'][i % 5], x, z, g + (rn() - .5) * .6)) n++;
  }
  // đống rơm ngoài đồng, vườn trống
  for (let x = -450; x <= 450; x += 32)
    for (let z = -450; z <= 450; z += 32) {
      const u = TAM.x + x + (rn() - .5) * 22, v = TAM.z + z + (rn() - .5) * 22, bo = rn() > .72, g = rn() * 6;
      if (!bo && cachDuong(u, v) > 3)
        dat('rom', u, v, g);
    }
  return cho;
}
