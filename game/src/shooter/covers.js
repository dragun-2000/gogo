// Vật chắn dựng thêm cho khu đấu: rào bê tông, bao cát, thùng gỗ, xe tải, thùng phi ở lề đường (chừa lối cho ô tô), đống rơm ngoài chỗ trống.
// Ở đây chỉ dựng hình; chọn chỗ đặt nằm ở cover-spots.js vì máy chủ cũng phải biết.
// Gộp theo từng ô 80 m, chung một vật liệu: ô khuất hay ở xa thì khỏi vẽ.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// cho: kết quả của datCho trong cover-spots.js
export function vatChan(cho) {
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
  for (const q of cho) {
    const o = Math.floor(q.x / 80) + ',' + Math.floor(q.z / 80);
    khuc.has(o) || khuc.set(o, []);
    L = khuc.get(o);
    goc.makeRotationY(q.ry).setPosition(q.x, q.y - .06, q.z);
    s = q.s;
    LOAI[q.k]();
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
  return {luoi};
}
