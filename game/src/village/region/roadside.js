// Ven đường của vùng ngoài hành lang: cột điện có dây, cọc tiêu trắng đỏ, cột cây số.
// Chỉ dựng cho ô đang ở gần, giống sân và tường rào trong houses.js.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const KC = 42; // khoảng cách hai cột điện

export function venDuongXa(V, O, {DP}) {
  const o = new Map(), vao = (x, y, q) => { const k = Math.floor(x / O) + ',' + Math.floor(y / O); o.has(k) || o.set(k, []); o.get(k).push(q); };
  for (const r of V.duong) {
    if (r.loai > 3 || r.p.length < 6)
      continue;
    let dai = 0, cot = KC * .5, tieu = 0, truoc = null, so = 0;
    for (let i = 1; i < r.p.length - 1; i++) {
      const [x, y] = r.p[i], a = r.p[i - 1], b = r.p[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      dai += Math.hypot(x - a[0], y - a[1]);
      if (V.trongHL(x, y, -4)) { truoc = null; continue; }
      const cho = (t, ho) => { const X = x + n[0] * t, Y = y + n[1] * t; return V.coGi(X, Y) & ho ? null : [X, Y]; };
      if (dai >= cot && r.loai < 4) {
        const p = cho(r.w / 2 + 2.6, 2 | 8);
        if (p) {
          const q = {k: 'cot', x: p[0], y: p[1], z: V.tam(...p), g: Math.atan2(b[1] - a[1], b[0] - a[0]), truoc: null, lon: r.loai < 3};
          if (truoc && Math.hypot(truoc.x - q.x, truoc.y - q.y) < KC * 1.8)
            q.truoc = truoc;
          vao(q.x, q.y, q);
          truoc = q;
          cot = dai + KC;
        }
      }
      if (r.loai === 0) {
        // khúc cong hoặc sát sườn dốc thì có cọc tiêu
        const c = r.p[Math.min(r.p.length - 1, i + 5)], d = r.p[Math.max(0, i - 5)], cong = Math.abs(Math.sin(Math.atan2(c[1] - y, c[0] - x) - Math.atan2(y - d[1], x - d[0])));
        if (dai - tieu > 7.5 && cong > .16) {
          for (const s of [-1, 1]) { const p = cho(s * (r.w / 2 + .9), 2); if (p) vao(...p, {k: 'tieu', x: p[0], y: p[1], z: V.tam(...p), g: Math.atan2(b[1] - a[1], b[0] - a[0])}); }
          tieu = dai;
        }
        if (Math.floor(dai / 1000) > so) { so++; const p = cho(-(r.w / 2 + 1.2), 2); if (p) vao(...p, {k: 'km', x: p[0], y: p[1], z: V.tam(...p), g: Math.atan2(b[1] - a[1], b[0] - a[0])}); }
      }
    }
  }
  const vl = DP.bui0(new T.MeshStandardMaterial({vertexColors: true, roughness: .85})), dayM = new T.LineBasicMaterial({color: '#2d2f31', transparent: true, opacity: .7});
  const mon = (L, g, mau, q, cao) => {
    g = g.index ? g.toNonIndexed() : g;
    g.deleteAttribute('uv');
    const c = new T.Color(mau), n = g.attributes.position.count, A = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(A, i * 3);
    g.setAttribute('color', new T.BufferAttribute(A, 3));
    g.translate(0, cao, 0);
    g.rotateY(q.g);
    g.translate(q.x, q.z, -q.y);
    L.push(g);
  };
  return k => {
    const L = [], d = [];
    for (const q of o.get(k) || []) {
      if (q.k === 'cot') {
        const h = q.lon ? 8.4 : 7;
        mon(L, new T.CylinderGeometry(.1, .16, h + .5, 8), '#a5a49c', q, h / 2 - .25);
        mon(L, new T.BoxGeometry(.09, .09, 1.6), '#77797a', q, h - .5);
        if (q.lon) mon(L, new T.BoxGeometry(.3, .5, .22), '#c9ccca', q, 2.7);
        if (q.truoc) for (const t of [-.7, 0, .7]) {
          const p = q.truoc, H = p.lon ? 7.9 : 6.5, o = (r, t) => [r.x - Math.sin(r.g) * t, r.y + Math.cos(r.g) * t], a = o(p, t), b = o(q, t);
          let cu = null;
          for (let i = 0; i <= 8; i++) {
            const f = i / 8, s = [a[0] + (b[0] - a[0]) * f, p.z + H + (q.z - p.z) * f - .8 * 4 * f * (1 - f), -(a[1] + (b[1] - a[1]) * f)];
            if (cu) d.push(...cu, ...s);
            cu = s;
          }
        }
      } else if (q.k === 'tieu') {
        mon(L, new T.BoxGeometry(.15, .85, .15), '#e6e2d8', q, .3);
        mon(L, new T.BoxGeometry(.16, .17, .16), '#c4312c', q, .62);
      } else {
        mon(L, new T.BoxGeometry(.24, .7, .42), '#e8e5da', q, .25);
        mon(L, new T.CylinderGeometry(.21, .21, .24, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), '#c4312c', q, .6);
      }
    }
    const ra = [];
    if (L.length) {
      const e = new T.Mesh(mergeGeometries(L), vl);
      e.castShadow = e.receiveShadow = true;
      ra.push(e);
    }
    if (d.length) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(d, 3));
      ra.push(new T.LineSegments(g, dayM));
    }
    return ra;
  };
}
