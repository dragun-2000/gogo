// Mặt đường đất cho các cung đường mở thêm (`moi` trong roads.js): dải đất nện trải theo mặt nền, hai vệt bánh xe, mép loang vào cỏ.
import * as T from 'three';

export function matDuongMoi({duong, nen}) {
  const c = document.createElement('canvas'), W = 128, H = 256, x = c.getContext('2d');
  c.width = W;
  c.height = H;
  let s = 7;
  const rn = () => (s = s * 16807 % 2147483647) / 2147483647;
  const a = x.createImageData(W, H);
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const u = i / W * 2 - 1, mep = Math.min(1, Math.max(0, (1 - Math.abs(u) - .04 - .09 * Math.sin(j / H * 25.13 + (u > 0 ? 2 : 0)) ** 2) * 7)), vet = Math.exp(-(((Math.abs(u) - .42) / .13) ** 2)), k = .84 + rn() * .2 - vet * .16;
      a.data.set([158 * k, 128 * k, 92 * k, 255 * mep * (rn() > .06 ? 1 : .7)], (j * W + i) * 4);
    }
  x.putImageData(a, 0, 0);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  const vl = new T.MeshStandardMaterial({map: t, roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3});
  // hai đầu đường nối vào tim đường cũ: cắt bớt cho đất không phủ lên mặt nhựa
  const cu = duong.filter(d => !d.moi).flatMap(d => d.q.map(p => ({...p, r: d.rong - .3}))), dinh = p => cu.some(q => Math.hypot(q.x - p.x, q.z - p.z) < q.r + .6);
  const cat = q => { let a = 0, b = q.length - 1; while (a < b && dinh(q[a])) a++; while (b > a && dinh(q[b])) b--; return q.slice(a, b + 1); };
  return duong.filter(d => d.moi).map(d => ({...d, q: cat(d.q)})).map(d => {
    const P = [], U = [], I = [], M = 6;
    let dai = 0, n = 0;
    for (let k = 0; k < d.q.length - 1; k++) {
      const a = d.q[k], b = d.q[k + 1], l = Math.hypot(b.x - a.x, b.z - a.z), v = Math.ceil(l / 1.3);
      const h = q => { const e = d.q[Math.max(0, q - 1)], f = d.q[Math.min(d.q.length - 1, q + 1)], m = Math.hypot(f.x - e.x, f.z - e.z) || 1; return [(f.x - e.x) / m, (f.z - e.z) / m]; };
      const h0 = h(k), h1 = h(k + 1);
      for (let i = 0; i < v + (k == d.q.length - 2 ? 1 : 0); i++, n++) {
        const s = i / v, px = a.x + (b.x - a.x) * s, pz = a.z + (b.z - a.z) * s, dx = h0[0] * (1 - s) + h1[0] * s, dz = h0[1] * (1 - s) + h1[1] * s;
        for (let j = 0; j <= M; j++) {
          const r = (j / M * 2 - 1) * (d.rong + .5), X = px + dz * r, Z = pz - dx * r;
          P.push(X, (nen.cao(X, Z) ?? 0) + .07, Z);
          U.push(j / M, (dai + l * s) / 7);
          if (n && j) { const o = n * (M + 1) + j; I.push(o - M - 2, o - 1, o, o - M - 2, o, o - M - 1); }
        }
      }
      dai += l;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    g.computeVertexNormals();
    if (g.attributes.normal.getY(0) < 0) { // dải phải ngửa lên trời
      for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]];
      g.setIndex(I);
      g.computeVertexNormals();
    }
    const e = new T.Mesh(g, vl);
    e.receiveShadow = true;
    e.renderOrder = 1;
    return e;
  });
}
