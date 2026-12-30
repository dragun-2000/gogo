// Vật chắn dựng thêm cho khu đấu: rào bê tông, bao cát, thùng gỗ, xe tải, thùng phi ở lề đường (chừa lối cho ô tô), đống rơm ngoài chỗ trống.
// Đặt sau khi đã đo nền: chỗ nào vướng thì bỏ, đặt xong thì đóng dấu vào nền để người, đạn, xe đều bị chặn.
// Gộp theo từng ô 80 m, chung một vật liệu: ô khuất hay ở xa thì khỏi vẽ.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {TAM, cachTam} from './zone.js';

// chân đế từng loại: [x, z, rộng, dài, cao], x là bề ngang
const CHAN_DE = {
  rao: [[0, 0, 4.1, .55, 1.0]], cat: [[0, 0, 2.6, .5, 1.05]], thung: [[.6, 0, 2.4, 1.1, 1.1], [.45, 0, .85, .85, 2.0]],
  xe: [[0, .3, 2.1, 5.2, 2.2]], phi: [[0, .2, 1.3, 1.1, .95]], rom: [[0, 0, 2.1, 2.1, 1.7]]
};

// tranh: [{x, z, r}] chỗ phải để trống (nơi xuất phát, chỗ đậu xe)
export function vatChan({duong, nen, tranh}) {
  let s = 41;
  const rn = () => (s = s * 16807 % 2147483647) / 2147483647, khuc = new Map(), m4 = new T.Matrix4(), c = new T.Color();
  const goc = new T.Matrix4();
  let L;
  const them = (g, mau, x, y, z, ry = 0, rz = 0) => {
    g = g.index ? g.toNonIndexed() : g;
    g.deleteAttribute('uv');
    g.applyMatrix4(m4.makeRotationFromEuler(new T.Euler(0, ry, rz)).setPosition(x, y, z)).applyMatrix4(goc);
    const n = g.attributes.position.count, a = new Float32Array(n * 3);
    c.set(mau).multiplyScalar(.88 + .24 * rn());
    for (let i = 0; i < n; i++) c.toArray(a, i * 3);
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    L.push(g);
  };
  const hop = (w, h, d, mau, x, y, z, ry, rz) => them(new T.BoxGeometry(w, h, d), mau, x, y + h / 2, z, ry, rz);
  const LOAI = {
    rao() { // hai khúc rào bê tông sơn đỏ trắng
      for (const x of [-1.05, 1.05]) {
        const g = new T.Shape([[-.32, 0], [.32, 0], [.30, .16], [.13, .40], [.10, 1.02], [-.10, 1.02], [-.13, .40], [-.30, .16]].map(p => new T.Vector2(...p)));
        const e = new T.ExtrudeGeometry(g, {depth: 2, bevelEnabled: false});
        e.translate(0, 0, -1);
        them(e, '#b9b5aa', x, 0, 0, Math.PI / 2);
        for (let k = -1; k < 3; k++)
          hop(.5, .20, .225, k & 1 ? '#c2342b' : '#eeeae0', x - .25 + k * .5 - .25 + .25, .74, 0);
      }
    },
    cat() { // tường bao cát
      for (let y = 0; y < 5; y++)
        for (let i = 0; i < 5 - (y > 3 ? 1 : 0); i++) {
          const g = new T.CapsuleGeometry(.125, .30, 1, 6);
          g.rotateZ(Math.PI / 2);
          g.scale(1, .9, 1.35);
          them(g, '#a8946a', (i - 2 + (y % 2 ? .25 : 0) + (y > 3 ? .3 : 0)) * .52, .11 + y * .205, (rn() - .5) * .05, (rn() - .5) * .12);
        }
    },
    thung() { // chồng thùng gỗ
      for (const [x, y, z, w] of [[0, 0, 0, 1.15], [1.22, 0, .1, 1.05], [.45, 1.15, .02, .85]]) {
        hop(w, w, w, '#9a7446', x, y, z, x * .2);
        for (const a of [-1, 1]) {
          hop(w + .05, .10, w + .05, '#6f4f2c', x, y + (a > 0 ? w - .11 : .01), z, x * .2);
          hop(.10, w, w + .06, '#7d5a33', x + a * (w / 2 - .06), y, z, x * .2);
        }
      }
    },
    xe() { // xe tải thùng kín: che hẳn tầm nhìn
      hop(2.15, 2.1, 3.9, '#3f6a8c', 0, .62, -.7);
      hop(2.17, .16, 3.92, '#dcd8cc', 0, 1.5, -.7);
      hop(2.05, .95, 1.55, '#d9d4c6', 0, .50, 2.1);
      hop(1.92, .82, 1.15, '#d9d4c6', 0, 1.40, 1.95);
      hop(1.70, .56, .06, '#1d2a33', 0, 1.52, 2.52);
      hop(1.96, .50, .70, '#1d2a33', 0, 1.55, 2.0);
      hop(2.1, .22, .12, '#2b2c2e', 0, .40, 2.9);
      for (const x of [-.7, .7]) hop(.3, .16, .05, '#fff3c8', x, .85, 2.89);
      for (const x of [-.92, .92])
        for (const z of [-1.7, 1.95]) {
          const g = new T.CylinderGeometry(.42, .42, .26, 14);
          g.rotateZ(Math.PI / 2);
          them(g, '#17181a', x, .42, z);
        }
      hop(1.9, .20, 5.2, '#2b2c2e', 0, .45, .1);
    },
    rom() { // đống rơm
      const g = new T.SphereGeometry(1.15, 11, 7, 0, 6.2832, 0, 1.75), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (1 + .08 * Math.sin(i * 7)), p.getY(i) * 1.5 + .16, p.getZ(i) * (1 + .08 * Math.cos(i * 5)));
      g.computeVertexNormals();
      them(g, '#b8964a', 0, 0, 0);
      them(new T.CylinderGeometry(.04, .05, .6, 5), '#6f5a34', 0, 1.95, 0);
    },
    phi() { // thùng phi
      for (const [x, z, mau] of [[-.36, 0, '#2f6b4f'], [.34, .08, '#b5482e'], [0, .62, '#33567a']]) {
        them(new T.CylinderGeometry(.31, .31, .95, 14), mau, x, .475, z);
        for (const y of [.02, .32, .63, .93]) them(new T.CylinderGeometry(.33, .33, .04, 14), '#8b8f92', x, y, z);
      }
    }
  };
  // ---- đặt
  const DUONG = duong.flatMap(d => d.q.map(p => ({x: p.x, z: p.z, r: d.rong})));
  const cachDuong = (x, z) => { let g = 1e9; for (const p of DUONG) { const d = Math.hypot(p.x - x, p.z - z) - p.r; if (d < g) g = d; } return g; };
  const cho = [];
  const dat = (k, x, z, ry) => {
    if (tranh.some(q => Math.hypot(q.x - x, q.z - z) < q.r) || cho.some(q => Math.hypot(q[0] - x, q[1] - z) < 4.5))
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
    const o = Math.floor(x / 80) + ',' + Math.floor(z / 80);
    khuc.has(o) || khuc.set(o, []);
    L = khuc.get(o);
    goc.makeRotationY(ry).setPosition(x, y0 - .06, z);
    LOAI[k]();
    cho.push([x, z, k]);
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
  const vl = new T.MeshStandardMaterial({vertexColors: true, roughness: .85}), luoi = [];
  for (const k of khuc.values()) {
    const g = mergeGeometries(k);
    // màu và pháp tuyến giữ bằng số nguyên cho nhẹ bộ nhớ, mắt không thấy khác
    const c = g.attributes.color, n = g.attributes.normal, C = new Uint8Array(c.count * 4), N = new Int8Array(n.count * 4);
    for (let i = 0; i < c.count; i++)
      for (let j = 0; j < 3; j++) {
        C[i * 4 + j] = Math.min(255, Math.round(c.array[i * 3 + j] * 255));
        N[i * 4 + j] = Math.round(n.array[i * 3 + j] * 127);
      }
    g.setAttribute('color', new T.BufferAttribute(C.map((v, i) => i % 4 == 3 ? 255 : v), 4, true));
    g.setAttribute('normal', new T.BufferAttribute(N, 4, true));
    const e = new T.Mesh(g, vl);
    e.castShadow = e.receiveShadow = true;
    e.geometry.computeBoundingSphere();
    luoi.push(e);
  }
  return {luoi, cho};
}
