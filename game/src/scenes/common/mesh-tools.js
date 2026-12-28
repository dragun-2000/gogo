// Tạo lưới, gộp lưới, rải mặt đường
import {DEP} from '../../graphics/index.js';
import {catXa, doXaDuong} from '../../graphics/distance-culling.js';
import {doanDung} from '../../data/tracks.js';
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';


export function luoi(canh) {
  const {DP, scene, D, INS, W3, Pt, hd, tx} = canh;

  const gm = (map, ex) => {
    DEP.rock = canh.rock;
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
  }, doanDung(canh.chg, canh.chiMan));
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
      let g = e.geometry.index ? e.geometry.toNonIndexed() : e.geometry.clone();
      for (const k in g.attributes)
        if (!['position', 'normal', 'uv'].includes(k))
          g.deleteAttribute(k);
      g.applyMatrix4(e.matrixWorld);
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
