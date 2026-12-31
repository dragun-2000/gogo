// Hoa và luống hoa: mỗi bông là một chụm bốn cánh nhỏ, cả nghìn bông gộp thành một lưới nên nhẹ
import * as T from 'three';

const VL = {};

export function trongHoa(canh) {
  const {add, box, DP} = canh;
  let hat = 7;
  const r = (a = 0, b = 1) => a + (b - a) * ((hat = hat * 16807 % 2147483647) / 2147483647);

  // o: danh sách [x, y, z], co: cỡ bông
  const bong = (p, o, co, mau) => {
    const v = [], id = [];
    for (const [x, y, z] of o) {
      const a = r(0, 6.28), s = co * r(.7, 1.25), nx = r(-.5, .5), nz = r(-.5, .5), k = v.length / 3;
      v.push(x, y, z);
      for (let i = 0; i < 4; i++) {
        const b = a + i * Math.PI / 2, X = Math.cos(b) * s, Z = Math.sin(b) * s;
        v.push(x + X, y + s * .45 - X * nx - Z * nz, z + Z);
      }
      for (let i = 0; i < 4; i++)
        id.push(k, k + 1 + (i + 1) % 4, k + 1 + i);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2));
    g.setIndex(id);
    g.computeVertexNormals();
    return add(p, g, VL[mau] ??= new T.MeshStandardMaterial({color: mau, roughness: .8, side: T.DoubleSide}), 0, 0, 0, {c: false});
  };

  // luống xây bó gạch, bụi xanh, hoa phủ trên
  const luong = (p, x, z, w, d, mau, o = {}) => {
    const {cao = .32, y = 0, bo = '#a9553f', day = 1} = o;
    box(p, w, cao + .5, d, bo, x, y - .5, z);
    box(p, w - .24, .04, d - .24, '#4d5a2c', x, y + cao, z, {c: false});
    p.updateWorldMatrix(true, false);
    const nx = Math.max(1, Math.round(w / .75)), nz = Math.max(1, Math.round(d / .75));
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const v = p.localToWorld(new T.Vector3(x + ((i + .5) / nx - .5) * (w - .3), y + cao - .05, z + ((j + .5) / nz - .5) * (d - .3)));
        DP.them('bui', v.x, v.y, v.z, r(.42, .6), r(.36, .46));
      }
    mau.forEach((m, k) => {
      const O = [];
      for (let i = 0; i < w * d * 9 * day / mau.length; i++) // mỗi màu một khoảng, lấn nhau chút ít
        O.push([x + ((k + r(-.15, 1.15)) / mau.length - .5) * (w - .4), y + cao + r(.3, .52), z + r(-.5, .5) * (d - .3)]);
      bong(p, O.filter(q => Math.abs(q[0] - x) < w / 2 - .1), .075, m);
    });
  };

  // bụi hoa mọc tự nhiên: hoa rải trên mặt một khối tròn
  const khom = (p, x, y, z, R, mau, day = 1) => {
    p.updateWorldMatrix(true, false);
    const v = p.localToWorld(new T.Vector3(x, y, z));
    DP.them('bui', v.x, v.y, v.z, R * 1.5, R);
    const O = [];
    for (let i = 0; i < 60 * R * day; i++) {
      const a = r(0, 6.28), t = r(.1, 1.3), k = R * r(.8, 1.02);
      O.push([x + Math.cos(a) * Math.sin(t) * k, y + .1 + Math.cos(t) * k * 1.25, z + Math.sin(a) * Math.sin(t) * k]);
    }
    bong(p, O, .075, mau);
  };
  return {bong, luong, khom, r};
}
