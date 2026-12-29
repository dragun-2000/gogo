// Đổi độ chi tiết của cây theo khoảng cách
import * as T from 'three';


export function quanLyCay(dh) {
  const {R, VAR, vo, TL, GG, laM, TY, scene, cam} = dh;


  // ---- cây ở xa: chụp chính các cây trên thành tấm ảnh
  const AT = (() => {
    const n = 8,
      s = 256,
      rt = new T.WebGLRenderTarget(n * s, s, {generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, colorSpace: T.SRGBColorSpace});
    rt.texture.anisotropy = 4;
    const S = new T.Scene(), c = new T.OrthographicCamera(-.5, .5, 1.02, -.0, .1, 10);
    c.position.z = 5;
    const old = R.getClearColor(new T.Color()), oa = R.getClearAlpha(), ts = R.toneMapping;
    R.toneMapping = T.NoToneMapping;
    R.setRenderTarget(rt);
    R.setClearColor('#33431f', 0);
    R.clear();
    R.autoClear = false;
    const p = rt.scissorTest;
    rt.scissorTest = true;
    VAR.forEach((v, i) => {
      const e = new T.Mesh(v.hi, [
        new T.MeshBasicMaterial({map: vo.map, vertexColors: true}),
        new T.MeshBasicMaterial({map: TL[GG[v.k]], vertexColors: true, alphaTest: .4, side: T.DoubleSide})
      ]);
      S.add(e);
      rt.viewport.set(i * s, 0, s, s);
      rt.scissor.set(i * s, 0, s, s);
      R.setRenderTarget(rt);
      R.render(S, c);
      S.remove(e);
    });
    rt.scissorTest = p;
    R.setRenderTarget(null);
    R.autoClear = true;
    R.setClearColor(old, oa);
    R.toneMapping = ts;
    return rt.texture;
  })();

  const imG = (() => {
    const P = [], N = [], U = [], C = [], I = [];
    for (let i = 0; i < 2; i++) {
      const a = i * Math.PI / 2, x = Math.cos(a) * .5, z = Math.sin(a) * .5, b = P.length / 3;
      P.push(-x, 0, -z, x, 0, z, x, 1.02, z, -x, 1.02, -z);
      for (const [s, y] of[[-1, .1], [1, .1], [1, 1], [-1, 1]]) {
        const l = Math.hypot(x * s * 2, y + .35, z * s * 2);
        N.push(x * s * 2 / l, (y + .35) / l, z * s * 2 / l);
        C.push(1, 1, 1);
      }
      U.push(0, 0, 1, 0, 1, 1, 0, 1);
      I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    return g;
  })();

  const imM = laM(AT, {ty: 'im', tr: .35});
  {
    const f = imM.onBeforeCompile;
    imM.onBeforeCompile = s => {
      f(s);
      s.vertexShader = 'attribute float aV;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=vec2((aV+mix(.01,.99,uv.x))/8.,uv.y);');
    };
  }
  // ---- quản lý cây theo khoảng cách: gần dựng đủ, vừa rút gọn, xa dùng ảnh
  const DS = {};
  const CE = 40;

  const boCayMoi = () => ({n: 0, x: new Float64Array(0), z: new Float64Array(0), m: new Float32Array(0), c: new Float32Array(0), v: new Uint8Array(0), g: new Map()});
  // thêm n chỗ, trả về số của chỗ đầu; mảng số có kiểu nhẹ hơn mảng thường gấp mấy lần
  const noi = (d, n) => {
    const i = d.n, can = d.n += n;
    if (can > d.v.length)
      for (const [k, s] of [['x', 1], ['z', 1], ['m', 16], ['c', 3], ['v', 1]]) {
        const a = new d[k].constructor(Math.ceil(can * 1.3 + 64) * s);
        a.set(d[k]);
        d[k] = a;
      }
    return i;
  };
  // trồng một loạt cây đã tính sẵn (village/baked)
  const themSan = (ty, n, lay) => {
    const d = DS[ty] ??= boCayMoi(), dau = noi(d, n);
    for (let j = 0; j < n; j++) {
      const {x, y, z, h, s, a, v, c} = lay(j), i = dau + j, ca = Math.cos(a) * s, sa = Math.sin(a) * s, k = Math.floor(x / CE) * 65536 + Math.floor(z / CE);
      d.x[i] = x;
      d.z[i] = z;
      d.m.set([ca, 0, -sa, 0, 0, h, 0, 0, sa, 0, ca, 0, x, y, z, 1], i * 16);
      d.v[i] = v;
      d.c.set(c, i * 3);
      d.g.has(k) || d.g.set(k, []);
      d.g.get(k).push(i);
    }
    dh.lx = 1e9; // khung sau xếp lại cây dù máy quay đứng yên
  };

  const them = (ty, x, y, z, h, r, o = {}) => {
    const d = DS[ty] ??= boCayMoi(),
      moi = !d.bo?.length, // ô trống của cây đã bỏ thì dùng lại
      i = moi ? noi(d, 1) : d.bo.pop(),
      t = TY[ty],
      hs = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1,
      h2 = Math.abs(Math.sin(x * 39.3 + z * 11.1) * 24634.63) % 1;
    d.x[i] = x;
    d.z[i] = z;
    const s = ty == 'co' || ty == 'lua' || ty == 'mia' ? r : r / .4,
      a = hs * 6.283,
      ca = Math.cos(a) * s,
      sa = Math.sin(a) * s;
    [ca, 0, -sa, 0, 0, h, 0, 0, sa, 0, ca, 0, x, y, z, 1].forEach((q, k) => { d.m[i * 16 + k] = q; });
    let v = 0;
    if (ty == 'cay') {
      const k = o.k ?? (h2 < .34 ? 0 : h2 < .62 ? 1 : h2 < .9 ? 2 : 3);
      v = k * 2 + (hs < .5 ? 0 : 1);
    } else
      v = hs * t.v.length | 0;
    d.v[i] = v;
    const l = o.c || [.82 + .3 * h2, .86 + .24 * hs, .72 + .3 * h2];
    l.forEach((q, k) => { d.c[i * 3 + k] = q; });
    const k = Math.floor(x / CE) * 65536 + Math.floor(z / CE);
    d.g.has(k) || d.g.set(k, []);
    d.g.get(k).push(i);
    return i;
  };
  // bỏ một cây trồng tạm (xã nạp dần quanh người chơi)
  const boCay = (ty, i) => {
    const d = DS[ty], k = Math.floor(d.x[i] / CE) * 65536 + Math.floor(d.z[i] / CE), L = d.g.get(k), n = L.indexOf(i);
    L[n] = L[L.length - 1];
    L.pop();
    if (!L.length)
      d.g.delete(k);
    (d.bo ??= []).push(i);
  };

  const IM = new Map();

  const nap = (key, geo, m, ids, d, sh, im) => {
    let e = IM.get(key);
    if (!e || e.cap < ids.length) {
      if (!ids.length)
        return;
      const cap = Math.ceil(ids.length * 1.4) + 16;
      if (e) {
        scene.remove(e.o);
        e.o.dispose();
      }
      const g = im ? geo.clone() : geo;
      if (im)
        g.setAttribute('aV', new T.InstancedBufferAttribute(new Float32Array(cap), 1));
      const o = new T.InstancedMesh(g, m, cap);
      o.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
      o.frustumCulled = false;
      o.castShadow = sh;
      o.receiveShadow = !im;
      e = {o, cap};
      IM.set(key, e);
      scene.add(o);
    }
    const A = e.o.instanceMatrix.array, C = e.o.instanceColor.array;
    let n = 0;
    for (const i of ids) {
      for (let k = 0; k < 16; k++)
        A[n * 16 + k] = d.m[i * 16 + k];
      C[n * 3] = d.c[i * 3];
      C[n * 3 + 1] = d.c[i * 3 + 1];
      C[n * 3 + 2] = d.c[i * 3 + 2];
      if (im)
        e.o.geometry.attributes.aV.array[n] = d.v[i];
      n++;
    }
    e.o.count = n;
    e.o.visible = n > 0;
    e.o.instanceMatrix.needsUpdate = e.o.instanceColor.needsUpdate = true;
    if (im)
      e.o.geometry.attributes.aV.needsUpdate = true;
  };

  dh.lx = 1e9;
  dh.lz = 1e9;
  dh.ly = 1e9;
  dh.la0 = 9;
  const hv = new T.Vector3();

  const capNhat = (f) => {
    const x = cam.position.x, z = cam.position.z, y = cam.position.y;
    cam.getWorldDirection(hv);
    const ya = Math.atan2(hv.z, hv.x),
      dy = Math.abs(Math.atan2(Math.sin(ya - dh.la0), Math.cos(ya - dh.la0))),
      mv = Math.hypot(x - dh.lx, z - dh.lz, (y - dh.ly) * .5);
    if (!f && mv < 11 && dy < .24)
      return 0;
    const xoay = mv < 11;
    dh.la0 = ya;
    const hx = Math.cos(ya),
      hz = Math.sin(ya),
      cc = Math.cos(Math.min(3.1, Math.atan(Math.tan(cam.fov * Math.PI / 360) * Math.max(cam.aspect, .6)) + .3)),
      rong = hv.y < -.75;
    dh.lx = x;
    dh.lz = z;
    dh.ly = y;
    for (const ty in DS) {
      const d = DS[ty],
        t = TY[ty],
        D = t.d,
        far = D[D.length - 1],
        hi = t.v.map(() => []),
        mi = t.v.map(() => []),
        im = [];
      for (const [k, a] of d.g) {
        const cx = (Math.floor(k / 65536 + .5) + .5) * CE,
          cz = (k - Math.floor(k / 65536 + .5) * 65536 + .5) * CE,
          dc = Math.hypot(cx - x, cz - z);
        if (dc > far + CE)
          continue;
        if (!rong && dc > 75 && (cx - x) * hx + (cz - z) * hz < dc * cc - 30)
          continue;
        if (dc > D[1] + CE && D.length > 2) {
          for (const i of a)
            im.push(i);
          continue;
        }
        for (const i of a) {
          const q = Math.hypot(d.x[i] - x, d.z[i] - z);
          if (q < D[0])
            hi[d.v[i]].push(i);
          else if (q < D[1])
            mi[d.v[i]].push(i);
          else if (D.length > 2)
            im.push(i);
        }
      }
      t.v.forEach((v, i) => {
        nap(ty + i + 'h', v.hi, v.m, hi[i], d, !t.ns);
        nap(ty + i + 'm', v.mid, v.m, mi[i], d, !t.ns);
      });
      if (D.length > 2)
        nap(ty + 'x', imG, imM, im, d, false, 1);
    }
    return xoay ? 0 : 1;
  };

  Object.assign(dh, {DS, them, themSan, boCay, IM, capNhat});
}
