// Tạo lưới, gộp lưới, rải mặt đường
import {DEP} from '../../graphics/index.js';
import {catXa, doXaDuong} from '../../graphics/distance-culling.js';
import {doanDung} from '../../data/tracks.js';
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';


// Bản sao không index của `o` đã đổi sang toạ độ cảnh, chỉ giữ position, normal, uv.
// Bằng đúng toNonIndexed() rồi applyMatrix4() của three.js nhưng nhanh hơn nhiều: một cảnh có hàng vạn món.
const NM = new T.Matrix3();
function traiRa(o, M) {
  const {position, normal, uv} = o.attributes, ix = o.index;
  if ([position, normal, uv].some(a => a && (!(a.array instanceof Float32Array) || a.isInterleavedBufferAttribute || a.normalized)) || o.attributes.tangent || Object.keys(o.morphAttributes).length) {
    const g = ix ? o.toNonIndexed() : o.clone();
    for (const k in g.attributes)
      if (!['position', 'normal', 'uv'].includes(k))
        g.deleteAttribute(k);
    return g.applyMatrix4(M);
  }
  const g = new T.BufferGeometry(), E = M.elements, N = NM.getNormalMatrix(M).elements;
  for (const k in o.attributes) { // giữ thứ tự thuộc tính như lưới gốc
    if (k != 'position' && k != 'normal' && k != 'uv')
      continue;
    const a = o.attributes[k], s = a.itemSize;
    let A = a.array;
    if (k == 'position') {
      A = new Float32Array(A.length);
      for (let i = 0; i < A.length; i += 3) {
        const x = a.array[i], y = a.array[i + 1], z = a.array[i + 2], w = 1 / (E[3] * x + E[7] * y + E[11] * z + E[15]);
        A[i] = (E[0] * x + E[4] * y + E[8] * z + E[12]) * w;
        A[i + 1] = (E[1] * x + E[5] * y + E[9] * z + E[13]) * w;
        A[i + 2] = (E[2] * x + E[6] * y + E[10] * z + E[14]) * w;
      }
    } else if (k == 'normal') {
      A = new Float32Array(A.length);
      for (let i = 0; i < A.length; i += 3) {
        const x = a.array[i], y = a.array[i + 1], z = a.array[i + 2];
        const p = N[0] * x + N[3] * y + N[6] * z, q = N[1] * x + N[4] * y + N[7] * z, r = N[2] * x + N[5] * y + N[8] * z, l = 1 / (Math.sqrt(p * p + q * q + r * r) || 1);
        A[i] = p * l;
        A[i + 1] = q * l;
        A[i + 2] = r * l;
      }
    }
    if (ix) {
      const I = ix.array, n = I.length, B = new Float32Array(n * s);
      for (let i = 0, j = 0; i < n; i++)
        for (let v = 0, t = I[i] * s; v < s; v++)
          B[j++] = A[t + v];
      A = B;
    } else if (k == 'uv')
      A = A.slice();
    g.setAttribute(k, new T.BufferAttribute(A, s));
  }
  return g;
}

// Lưới tạm chờ đóng gói nén còn một nửa, đỉnh trùng nhau của hai tam giác liền kề chỉ giữ một
function nenLuoi(g) {
  const n = g.attributes.position.count, L = Object.values(g.attributes);
  if (g.index || n % 3 || L.some(a => !(a.array instanceof Float32Array)))
    return g;
  const I = new Uint32Array(n), goc = new Uint32Array(n), giong = (i, j) => {
    for (const {array: x, itemSize: s} of L)
      for (let k = 0; k < s; k++)
        if (x[i * s + k] !== x[j * s + k])
          return false;
    return true;
  };
  let m = 0;
  for (let i = 0; i < n; i++) {
    const t = i - i % 3;
    let j = -1;
    for (let u = Math.max(0, t - 3); u < t && j < 0; u++)
      if (giong(u, i))
        j = I[u];
    if (j < 0)
      goc[j = m++] = i;
    I[i] = j;
  }
  const o = new T.BufferGeometry();
  for (const k in g.attributes) {
    const {array: x, itemSize: s} = g.attributes[k], [Kieu, he] = k == 'normal' ? [Int8Array, 127] : k == 'color' ? [Uint16Array, 65535] : [Float32Array, 0];
    const A = new Kieu(m * s);
    for (let i = 0; i < m; i++)
      for (let v = 0; v < s; v++)
        A[i * s + v] = he ? Math.round(Math.min(1, x[goc[i] * s + v]) * he) : x[goc[i] * s + v];
    o.setAttribute(k, new T.BufferAttribute(A, s, !!he));
  }
  o.setIndex(new T.BufferAttribute(I, 1));
  Object.assign(o.userData, g.userData);
  return o;
}

export function luoi(canh) {
  const {DP, scene, D, INS, W3, Pt, hd, tx} = canh;

  const gm = (map, ex) => {
    DEP.rock = canh.rock;
    if (window.XUAT)
      window.XUAT.da = DEP.rock;
    return DP.datM(new T.MeshStandardMaterial({map, roughness: 1}), ex);
  };

  const geo = (v, u, id, m, sh = true) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(id);
    g.computeVertexNormals();
    const e = new T.Mesh(g, m);
    e.receiveShadow = sh;
    scene.add(e);
    return e;
  };

  const cu = (x, y) => [(x - D.X0) / (D.nx * D.CS), (y - D.Y0) / (D.ny * D.CS)];
  // ===== gộp lưới =====
  const VC = DP.bui0(new T.MeshStandardMaterial({vertexColors: true, roughness: .85}));
  const VD = DP.bui0(new T.MeshStandardMaterial({vertexColors: true, roughness: .85, side: T.DoubleSide}));
  const CM = new Map();

  const canon = (m, g) => {
    if (!m.isMeshStandardMaterial || m.transparent || m.alphaTest || m.onBeforeCompile !== T.Material.prototype.onBeforeCompile)
      return m;
    if (!m.map) {
      if (m.metalness > .01 || m.roughness !== .85)
        return m;
      const n = g.attributes.position.count, a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++)
        m.color.toArray(a, i * 3);
      g.setAttribute('color', new T.BufferAttribute(a, 3));
      g.deleteAttribute('uv');
      return m.side == T.DoubleSide ? VD : VC;
    }
    const r = m.map.repeat;
    if (r.x == 1 && r.y == 1 && m.map.wrapS != T.RepeatWrapping)
      return m;
    const u = g.attributes.uv;
    for (let i = 0; i < u.count; i++)
      u.setXY(i, u.getX(i) * r.x, u.getY(i) * r.y);
    const k = [m.map.source.uuid, m.side, m.metalness, m.roughness, m.color.getHex()].join();
    if (!CM.has(k)) {
      const c = m.clone();
      c.map = m.map.clone();
      c.map.repeat.set(1, 1);
      c.map.wrapS = c.map.wrapT = T.RepeatWrapping;
      c.map.needsUpdate = true;
      CM.set(k, c);
    }
    return CM.get(k);
  };

  const xaDuong = doXaDuong((m, t) => {
    const p = Pt(D.S + m / 4, t, .06);
    return {x: p[0], z: -p[1]};
  }, doanDung(canh.chg, canh.vung && !Array.isArray(canh.chiMan) ? null : canh.chiMan), canh.loi?.flatMap(([x, y]) => [x, -y])); // trong xã đi được khắp nơi nên giữ chi tiết suốt tuyến
  const DO = new Map(); // nhóm đang dựng dở → phần đã gộp sẵn

  // Tách nhóm G thành từng mảng theo vật liệu, xếp tiếp vào `by`
  const tach = (G, add, by) => {
    G.updateMatrixWorld(true);
    const put = (m, g, c) => {
        g.computeBoundingSphere();
        const r = g.boundingSphere.radius, nho = add === scene && r < 1.15 ? (r < .45 ? 2 : 1) : 0;
        if (r < .4)
          c = 0;
        m = canon(m, g);
        const k = m.uuid + (c ? 1 : 0) + '_' + nho;
        by.has(k) || by.set(k, {m, c, a: [], nho});
        by.get(k).a.push(g);
      };
    G.traverse(e => {
      if (e.isLineSegments) {
        const l = e.clone();
        l.geometry = e.geometry.clone().applyMatrix4(e.matrixWorld);
        l.position.set(0, 0, 0);
        add.add(l);
        return;
      }
      if (!e.isMesh)
        return;
      const g = traiRa(e.geometry, e.matrixWorld);
      if (Array.isArray(e.material))
        e.material.forEach((q, i) => {
          const h = new T.BufferGeometry();
          for (const k in g.attributes) {
            const a = g.attributes[k];
            h.setAttribute(k, new T.BufferAttribute(a.array.slice(i * 6 * a.itemSize, (i * 6 + 6) * a.itemSize), a.itemSize));
          }
          put(q, h, 1);
        });
      else
        put(e.material, g, e.castShadow);
    });
  };

  // Gộp sớm những gì đã dựng xong trong các nhóm sẽ `flat` vào cảnh. Hàng vạn món rời tốn bộ nhớ gấp mấy lần lưới đã gộp.
  // Chỉ gọi khi mọi món trong nhóm đã đặt xong vị trí.
  const gopDan = ds => {
    for (const G of ds) {
      if (!G.children.length)
        continue;
      let by = DO.get(G);
      if (!by)
        DO.set(G, by = new Map());
      tach(G, scene, by);
      G.clear();
      for (const e of by.values()) {
        const n = e.xong || 0;
        if (e.a.length > n + 1)
          e.a.push(mergeGeometries(e.a.splice(n)));
        e.xong = e.a.length;
      }
    }
  };

  const flat = (G, add) => {
    const by = add === scene && DO.get(G) || new Map();
    DO.delete(G);
    tach(G, add, by);
    for (const {m, c, a, nho}of by.values()) {
      let g = mergeGeometries(a);
      a.length = 0;
      if (add === scene)
        g = catXa(g, xaDuong);
      if (add === scene)
        g = nenLuoi(g);
      const e = new T.Mesh(g, m);
      e.castShadow = !!c;
      e.receiveShadow = true;
      add.add(e);
      if (add === scene) {
        e.geometry.computeBoundingSphere();
        e.boundingSphere = e.geometry.boundingSphere;
        e.userData.far = nho == 2 ? 45 : nho ? 115 : 1500;
        INS.push(e);
      }
    }
    // đã gộp thẳng vào cảnh thì bỏ các món rời, nếu không chúng nằm lại trong bộ nhớ suốt trận
    if (add === scene && G !== scene)
      G.clear();
  };

  const strip = (pts, w, m, y, off = 0) => {
    const v = [], u = [], id = [];
    let L = 0;
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(pts.length - 1, i + 1)],
        d = [b[0] - a[0], b[1] - a[1]],
        l = Math.hypot(...d),
        n = [d[1] / l, -d[0] / l];
      if (i)
        L += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      for (const s of[-w / 2 + off, w / 2 + off]) {
        v.push(p[0] + n[0] * s, y, -(p[1] + n[1] * s));
        u.push(s / 6, L / 6);
      }
      if (i)
        id.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1);
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(id);
    g.computeVertexNormals();
    const e = new T.Mesh(g, m);
    e.receiveShadow = true;
    canh.sc.add(e);
  };

  const V = (f, t, z = 0) => W3(...Pt(f, t, z));
  const VG = (f, t) => {
    const p = Pt(f, t);
    return W3(p[0], p[1], canh.gy(p[0], p[1]));
  };
  const face = (f, t) => hd(f) + (t > 0 ? Math.PI : 0);
  const nfix = m => {
    m.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
    };
    m.customProgramCacheKey = () => 'nf';
  };

  // xe trên đường
  const solo = g => {
    const o = new T.Group();
    flat(g, o);
    const bb = new T.Box3().setFromObject(o),
      sz = bb.getSize(new T.Vector3()),
      ce = bb.getCenter(new T.Vector3());
    o.traverse(e => { e.castShadow = false; } );
    const bl = new T.Mesh(new T.PlaneGeometry(sz.x * 1.25 + .3, sz.z * 1.5 + .3), solo.m ??= new T.MeshBasicMaterial({
      color: '#000',
      transparent: true,
      opacity: .62,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
      alphaMap: tx(128, 128, (c, w, h) => {
        c.fillStyle = '#000';
        c.fillRect(0, 0, w, h);
        c.filter = 'blur(14px)';
        c.fillStyle = '#fff';
        c.fillRect(26, 26, w - 52, h - 52);
      })
    }));
    bl.rotation.x = -Math.PI / 2;
    bl.position.set(ce.x + .12, .03, ce.z - .12);
    o.add(bl);
    scene.add(o);
    return o;
  };

  Object.assign(canh, {gm, geo, cu, flat, gopDan, strip, V, VG, face, nfix, solo});
}
