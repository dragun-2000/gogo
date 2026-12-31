import {doXaDuong, hang, thanhPhan, XA} from './distance-culling.js';
import {GAN_HON, SUC} from './device.js';

const NHO = 2; // từ hạng này trở xuống là món nhỏ (dưới 4 mét)

// Card đồ họa đã có bản của nó thì bỏ bản trong bộ nhớ máy. Mất ngữ cảnh đồ họa thì enter-race.js tải lại trang.
function tha() { this.array = null; }
function thaAnh(t) { t.source.data.data = null; }

// hai đỉnh trùng hệt nhau ở mọi thuộc tính sẽ đưa lên card đồ họa
function soDinh(X, ...L) {
  const A = [[X, 3]];
  for (const a of L)
    if (a) {
      if (a.isInterleavedBufferAttribute)
        return null;
      A.push([a.array, a.itemSize]);
    }
  return (i, j) => {
    for (const [x, s] of A)
      for (let k = 0; k < s; k++)
        if (x[i * s + k] !== x[j * s + k])
          return false;
    return true;
  };
}

// Vật liệu của mọi món có ảnh nhỏ: mỗi đỉnh mang số lớp ảnh, độ nhám và độ gồ của nó
export function matMang(q, uA, uB) {
  q.onBeforeCompile = s => {
    s.uniforms.uA = uA;
    s.uniforms.uB = uB;
    s.vertexShader = 'attribute vec4 aL;varying vec4 vL;varying vec2 vQ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=aL;vQ=uv;');
    s.fragmentShader = 'uniform highp sampler2DArray uA,uB;varying vec4 vL;varying vec2 vQ;\n' + s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor*=texture(uA,vec3(vQ,floor(vL.x+.5)));').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vL.z/255.;').replace('#include <normal_fragment_maps>', `if(vL.y<254.){vec3 e=-vViewPosition,q0=dFdx(e),q1=dFdy(e);vec2 a=dFdx(vQ),b=dFdy(vQ);vec3 c=cross(q1,normal),d=cross(normal,q0),t=c*a.x+d*b.x,h=c*a.y+d*b.y;float g=max(dot(t,t),dot(h,h)),f=g==0.?0.:inversesqrt(g);vec3 n=texture(uB,vec3(vQ,floor(vL.y+.5))).xyz*2.-1.;n.xy*=vL.w/64.;normal=normalize(t*f*n.x+h*f*n.y+normal*n.z);}`);
  };
  q.customProgramCacheKey = () => 'mang';
}

// Vật liệu có mã riêng (tường vữa, đất...) gộp nhiều màu làm một: màu nằm ở đỉnh
export function gopMau(q, f, ck) {
  q.onBeforeCompile = (s, R) => {
    f.call(q, s, R);
    s.fragmentShader = s.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse, opacity );diffuseColor.rgb*=vColor.rgb;').replace('#include <color_fragment>', '');
  };
  q.customProgramCacheKey = () => ck + 'gop';
}

// Đóng gói cảnh tĩnh để vẽ nhanh: gộp vật liệu, chia ô, cắt dần theo khoảng cách
export function DONGGOI({T, scene, IM, P, INS, ms, themTuyen, truoc, tranh}) {
  for (const i of INS)
    i.visible = true;
  const t0 = performance.now(),
    TAM = [1e9, 900, 170, 85, 40],
    cay = new Set([...IM.values()].map(e => e.o)),
    bo = new Set(tranh);
  const xaDuong = doXaDuong(P, ms, themTuyen);

  const L = [], LD = [], con = [];
  scene.updateMatrixWorld(true);

  const di = o => {
    if (!o.visible || bo.has(o))
      return;
    con.push(o);
    if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !cay.has(o) && !Array.isArray(o.material) && o.material.visible && /Mesh(Standard|Basic|Lambert)Material/.test(o.material.type) && o.geometry.attributes.position && !o.geometry.morphAttributes.position)
      L.push(o);
    else if (o.isLineSegments && !o.geometry.index)
      LD.push(o);
    for (const c of o.children)
      di(c);
  };

  for (const o of scene.children)
    if (truoc.has(o))
      di(o);

  const nho = new Map(),
    thanh = g => {
      let r = nho.get(g);
      if (!r)
        nho.set(g, r = thanhPhan(g));
      return r;
    };

  // gộp vật liệu trơn về một, màu chuyển vào đỉnh
  const VL = new Map(),
    coHook = m => m.onBeforeCompile !== T.Material.prototype.onBeforeCompile,
    id = new Map(),
    so = o => {
      if (!id.has(o))
        id.set(o, id.size);
      return id.get(o);
    };
  // mọi ảnh nhỏ vào một mảng ảnh: hàng trăm vật liệu còn vài lệnh vẽ
  const S_ = [512, 256, 128][SUC],
    // ảnh màu và ảnh gồ ghề để hai mảng riêng, mỗi ảnh chỉ nằm trong mảng cần nó
    MAU = {L: [], i: new Map()},
    GO_ = {L: [], i: new Map()},
    cvs = document.createElement('canvas');
  cvs.width = cvs.height = S_;
  const cx = cvs.getContext('2d', {willReadFrequently: true}),
    trangL = new Uint8Array(S_ * S_ * 4).fill(255);
  MAU.L.push(trangL);
  GO_.L.push(trangL);

  const lop = (t, {L: LOP, i: LOPi}) => {
    if (LOPi.has(t.source))
      return LOPi.get(t.source);
    let im = t.image;
    if (!im || !im.width)
      return -1;
    if (im.data) {
      if (!(im.data.length == im.width * im.height * 4) || im.data.BYTES_PER_ELEMENT > 1)
        return -1;
      const c = document.createElement('canvas');
      c.width = im.width;
      c.height = im.height;
      c.getContext('2d').putImageData(
        new ImageData(new Uint8ClampedArray(im.data.buffer, im.data.byteOffset, im.data.length), im.width, im.height),
        0, 0
      );
      im = c;
    }
    cx.clearRect(0, 0, S_, S_);
    cx.imageSmoothingQuality = 'high';
    cx.save();
    if (t.flipY) {
      cx.translate(0, S_);
      cx.scale(1, -1);
    }
    cx.drawImage(im, 0, 0, S_, S_);
    cx.restore();
    if (LOP.length > 250)
      return -1;
    LOP.push(new Uint8Array(cx.getImageData(0, 0, S_, S_).data.buffer));
    LOPi.set(t.source, LOP.length - 1);
    return LOP.length - 1;
  };

  const uA = {value: null},
    uB = {value: null},
    mang = m => {
      if (m.type != 'MeshStandardMaterial' || coHook(m) || m.transparent || m.alphaTest || m.alphaMap || m.bumpMap || m.emissiveMap || m.envMap || m.roughnessMap || m.metalnessMap || m.aoMap || m.lightMap || m.wireframe || m.flatShading || m.emissive && m.emissive.getHex() || m.polygonOffset || m.metalness > .3 || m.depthWrite === false)
        return null;
      if (m.normalMap && !m.map)
        return null;
      if (m.map && m.map.image && (m.map.image.goc || m.map.image.width) >= 1024 && !m.map.image.data)
        return null;
      const l = m.map ? lop(m.map, MAU) : 0, n = m.normalMap ? lop(m.normalMap, GO_) : 255;
      if (l < 0 || n < 0)
        return null;
      const k = 'mang' + m.side;
      let q = VL.get(k);
      if (!q) {
        q = new T.MeshStandardMaterial({side: m.side, vertexColors: true, roughness: 1});
        matMang(q, uA, uB);
        VL.set(k, q);
      }
      if (m.map) { m.map.updateMatrix(); }
      return {
        m: q,
        mau: m.color,
        vc: m.vertexColors,
        k: so(q),
        c: 1,
        uv: 1,
        mt: m.map ? [...m.map.matrix.elements] : null,
        L: [l, n, Math.round((m.roughness ?? 1) * 255), Math.min(255, Math.round((m.normalScale?.x ?? 1) * 64))]
      };
    };

  const vl = m => {
    let r = VL.get(m);
    if (r)
      return r;
    r = mang(m);
    if (r) {
      VL.set(m, r);
      return r;
    }
    const tron = !m.map && !m.alphaMap && !m.normalMap && !m.bumpMap && !m.emissiveMap && !m.envMap && !m.roughnessMap && !coHook(m) && !m.wireframe;
    if (tron) {
      const k = [
        m.type, m.side, m.transparent, m.opacity, m.emissive?.getHex(), m.emissiveIntensity,
        Math.round((m.roughness ?? 1) * 3), m.metalness > .3 ? 1 : 0, m.polygonOffset, m.polygonOffsetFactor,
        m.depthWrite, m.blending, m.flatShading, m.toneMapped, m.fog
      ].join();
      let q = VL.get(k);
      if (!q) {
        q = m.clone();
        q.color.set(1, 1, 1);
        q.vertexColors = true;
        VL.set(k, q);
      }
      r = {m: q, mau: m.color, vc: m.vertexColors, k: so(q), c: 1, uv: 0};
    } else if (coHook(m) && !m.map && !m.vertexColors && m.color && m.customProgramCacheKey !== T.Material.prototype.customProgramCacheKey) {
      const ck = m.customProgramCacheKey(),
        k = 'h' + [ck, m.side, m.transparent, m.opacity, Math.round((m.roughness ?? 1) * 5), m.envMapIntensity, m.polygonOffset].join();
      let q = VL.get(k);
      if (!q) {
        q = m.clone();
        q.color.set(1, 1, 1);
        q.vertexColors = true;
        gopMau(q, m.onBeforeCompile, ck);
        VL.set(k, q);
      }
      r = {m: q, mau: m.color, vc: false, k: so(q), c: 1, uv: 1};
    } else
      r = {m, mau: null, vc: m.vertexColors, k: so(m), c: m.vertexColors, uv: coHook(m) && m.customProgramCacheKey() == 'bui0' ? 0 : 1}; // bui0 không dùng uv
    VL.set(m, r);
    return r;
  };

  const TH = new Map(),
    con_ = new Map(); // mỗi lưới gốc còn bao nhiêu khối chưa gộp
  let vao = 0, bd = 0;
  const TONG = new Map(), TONGN = new Map(); // mỗi vật liệu: bao nhiêu tam giác, và riêng của món nhỏ
  for (const o of L) {
    const k = vl(o.material).k, q = thanh(o.geometry), s = o.matrixWorld.getMaxScaleOnAxis();
    TONG.set(k, (TONG.get(k) || 0) + q.nt + (o.geometry.userData.daCat || 0));
    let n = 0;
    for (let t = 0; t < q.nt; t++) {
      const b = q.tp[t] * 6;
      if (hang(Math.hypot(q.bx[b + 3] - q.bx[b], q.bx[b + 4] - q.bx[b + 1], q.bx[b + 5] - q.bx[b + 2]) * s) >= NHO) n++;
    }
    TONGN.set(k, (TONGN.get(k) || 0) + n);
  }
  const coO = k => {
    const n = TONG.get(k);
    return n < 30000 ? 1e5 : Math.min(400, Math.max(90, 26000 / (n / (ms[1] - ms[0]))));
  };
  // Món nhỏ chỉ thấy khi tới gần nên chia ô nhỏ, để riêng với món to: ô rộng thì đứng đâu cũng phải vẽ đồ của cả phố
  const coNho = k => Math.min(320, Math.max(48, 5000 / ((TONGN.get(k) || 0) / (ms[1] - ms[0]) + .01)));
  const v3 = new T.Vector3();

  for (const o of L) {
    const g = o.geometry,
      q = thanh(g),
      w = vl(o.material),
      OC = coO(w.k),
      ON = coNho(w.k),
      XO = TONG.get(w.k) > 150000 ? 700 : 2000,
      E = o.matrixWorld.elements,
      s = o.matrixWorld.getMaxScaleOnAxis();
    vao += q.nt + (g.userData.daCat || 0);
    bd += g.userData.daCat || 0;
    const cT = new Int8Array(q.k), cO = new Array(q.k);
    for (let c = 0; c < q.k; c++) {
      const b = c * 6, co = Math.hypot(q.bx[b + 3] - q.bx[b], q.bx[b + 4] - q.bx[b + 1], q.bx[b + 5] - q.bx[b + 2]) * s;
      const t = hang(co);
      v3.set((q.bx[b] + q.bx[b + 3]) / 2, (q.bx[b + 1] + q.bx[b + 4]) / 2, (q.bx[b + 2] + q.bx[b + 5]) / 2).applyMatrix4(o.matrixWorld);
      if (t && xaDuong(v3.x, v3.z) > XA[t] * GAN_HON) {
        cT[c] = -1;
        continue;
      }
      cT[c] = t;
      cO[c] = co > 40 ? null : t >= NHO ? 'n' + Math.floor(v3.x / ON) + ',' + Math.floor(v3.z / ON) : Math.floor(v3.x / OC) + ',' + Math.floor(v3.z / OC);
    }
    const dau = w.k + (o.castShadow ? 'b' : '') + (o.receiveShadow ? 'r' : '') + (o.renderOrder || '') + '|';
    const R_ = new Map();
    for (let t = 0; t < q.nt; t++) {
      const c = q.tp[t], ti = cT[c];
      if (ti < 0) {
        bd++;
        continue;
      }
      let oo = cO[c];
      if (!oo) {
        let x = 0, z = 0;
        for (let v = 0; v < 3; v++) {
          const i = (q.ix ? q.ix[t * 3 + v] : t * 3 + v) * 3;
          x += q.X[i] * E[0] + q.X[i + 1] * E[4] + q.X[i + 2] * E[8] + E[12];
          z += q.X[i] * E[2] + q.X[i + 1] * E[6] + q.X[i + 2] * E[10] + E[14];
        }
        const a = x / 3, b = z / 3;
        oo = OC < 1e4 && xaDuong(a, b) > 300 ? 'x' + Math.floor(a / XO) + ',' + Math.floor(b / XO) : Math.floor(a / OC) + ',' + Math.floor(b / OC);
      }
      let r = R_.get(oo);
      if (!r)
        R_.set(oo, r = [[], [], [], [], []]);
      r[ti].push(t);
    }
    for (const [oo, r] of R_) {
      const k = dau + oo;
      let e = TH.get(k);
      if (!e)
        TH.set(k, e = {w, o, p: []});
      e.p.push({o, q, w, r});
      con_.set(q, (con_.get(q) || 0) + 1);
    }
  }

  const RONG = new T.BufferGeometry();
  let dau_ = 0;
  const nho2 = new Map(), KQ = [], nm = new T.Vector3();
  let ra = 0;

  for (const e of TH.values()) {
    let nt = 0;
    for (const p of e.p)
      for (const r of p.r)
        nt += r.length;
    const V = new Float32Array(nt * 9),
      N = new Int8Array(nt * 12),
      U = e.w.uv ? new Float32Array(nt * 6) : null,
      K = e.w.c ? new Uint16Array(nt * 12) : null,
      J = e.w.L ? new Uint8Array(nt * 12) : null,
      I = new Uint32Array(nt * 3);
    let nv = 0, ni = 0;
    const moc = [];
    for (const p of e.p) {
      p.st = ++dau_;
      const nq = p.q.X.length / 3;
      p.vi = nho2.get(p.q) || nho2.set(p.q, [new Int32Array(nq), new Int32Array(nq)]).get(p.q);
      p.n3 = new T.Matrix3().getNormalMatrix(p.o.matrixWorld);
      p.dao = p.o.matrixWorld.determinant() < 0;
    }
    for (let ti = 0; ti < 5; ti++) {
      for (const p of e.p) {
        if (!p.r[ti].length)
          continue;
        const {q, w, o} = p,
          [JV, SV] = p.vi,
          st = p.st * 5 + ti,
          g = o.geometry,
          E = o.matrixWorld.elements,
          an = g.attributes.normal,
          au = w.uv ? g.attributes.uv : null,
          ac = w.vc ? g.attributes.color : null,
          giong = q.ix ? null : soDinh(q.X, an, au, ac);
        let truoc = -9;
        for (const t of p.r[ti]) {
          for (let v = 0; v < 3; v++) {
            const vv = p.dao ? 2 - v : v, i = q.ix ? q.ix[t * 3 + vv] : t * 3 + vv;
            // lưới không có index chép lặp đỉnh; hai tam giác liền nhau của một ô chung hai đỉnh thì dùng lại
            if (giong && truoc == t - 1)
              for (let u = t * 3 - 3; u < t * 3; u++)
                if (giong(u, i)) {
                  SV[i] = st;
                  JV[i] = JV[u];
                  break;
                }
            let j = JV[i];
            if (SV[i] !== st) {
              j = nv++;
              SV[i] = st;
              JV[i] = j;
              const j3 = j * 3, j4 = j * 4, j2 = j * 2;
              const x = q.X[i * 3], y = q.X[i * 3 + 1], z = q.X[i * 3 + 2];
              V[j3] = x * E[0] + y * E[4] + z * E[8] + E[12];
              V[j3 + 1] = x * E[1] + y * E[5] + z * E[9] + E[13];
              V[j3 + 2] = x * E[2] + y * E[6] + z * E[10] + E[14];
              if (an) {
                nm.fromBufferAttribute(an, i).applyMatrix3(p.n3).normalize();
                N[j4] = nm.x * 127;
                N[j4 + 1] = nm.y * 127;
                N[j4 + 2] = nm.z * 127;
              } else
                N[j4 + 1] = 127;
              if (e.w.uv) {
                let a = au ? au.getX(i) : 0, b = au ? au.getY(i) : 0;
                const M = w.mt;
                if (M) {
                  const c = M[0] * a + M[3] * b + M[6];
                  b = M[1] * a + M[4] * b + M[7];
                  a = c;
                }
                U[j2] = a;
                U[j2 + 1] = b;
              }
              if (w.L)
                J.set(w.L, j4);
              if (e.w.c) {
                let r = 1, gg = 1, b = 1;
                if (ac) {
                  r = ac.getX(i);
                  gg = ac.getY(i);
                  b = ac.getZ(i);
                }
                if (w.mau) {
                  r *= w.mau.r;
                  gg *= w.mau.g;
                  b *= w.mau.b;
                }
                K[j4] = Math.min(1, r) * 65535;
                K[j4 + 1] = Math.min(1, gg) * 65535;
                K[j4 + 2] = Math.min(1, b) * 65535;
                K[j4 + 3] = ac && ac.itemSize == 4 ? ac.getW(i) * 65535 : 65535;
              }
            }
            I[ni++] = j;
          }
          truoc = t;
        }
      }
      moc.push(ni);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(V.slice(0, nv * 3), 3));
    g.setAttribute('normal', new T.BufferAttribute(N.slice(0, nv * 4), 4, true));
    if (e.w.uv)
      g.setAttribute('uv', new T.BufferAttribute(U.slice(0, nv * 2), 2));
    if (e.w.c)
      g.setAttribute('color', new T.BufferAttribute(K.slice(0, nv * 4), 4, true));
    if (e.w.L)
      g.setAttribute('aL', new T.BufferAttribute(J.slice(0, nv * 4), 4));
    g.setIndex(new T.BufferAttribute(nv < 65536 ? Uint16Array.from(I) : I, 1));
    g.computeBoundingSphere();
    for (const k in g.attributes)
      g.attributes[k].onUpload(tha);
    g.index.onUpload(tha);
    const m = new T.Mesh(g, e.w.m);
    m.castShadow = e.o.castShadow;
    m.receiveShadow = e.o.receiveShadow;
    m.renderOrder = e.o.renderOrder;
    m.matrixAutoUpdate = false;
    m.matrixWorldAutoUpdate = false;
    KQ.push({m, c: g.boundingSphere.center, r: g.boundingSphere.radius, moc});
    ra += ni / 3;
    // khối này xong: lưới gốc nào không còn khối nào cần thì thả ngay, để bộ nhớ không phải chứa cả cũ lẫn mới
    for (const p of e.p) {
      const n = con_.get(p.q) - 1;
      con_.set(p.q, n);
      if (n)
        continue;
      nho2.delete(p.q);
      p.q.X = p.q.ix = p.q.tp = p.q.bx = null;
      nho.delete(p.o.geometry);
      p.o.geometry.dispose();
      p.o.geometry = RONG;
    }
    e.p = null;
  }

  for (const o of L) { o.removeFromParent(); }
  for (const k of KQ)
    scene.add(k.m);

  {
    const mk = (c, LOP) => {
      const d = new Uint8Array(S_ * S_ * 4 * LOP.length);
      LOP.forEach((x, i) => d.set(x, i * S_ * S_ * 4));
      const t = new T.DataArrayTexture(d, S_, S_, LOP.length);
      t.format = T.RGBAFormat;
      t.type = T.UnsignedByteType;
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.minFilter = T.LinearMipmapLinearFilter;
      t.magFilter = T.LinearFilter;
      t.generateMipmaps = true;
      t.anisotropy = c ? 4 : 1;
      t.colorSpace = c ? T.SRGBColorSpace : T.NoColorSpace;
      t.needsUpdate = true;
      t.onUpdate = thaAnh;
      return t;
    };
    uA.value = mk(1, MAU.L);
    uB.value = mk(0, GO_.L);
  }

  // dây điện
  const DG = new Map();

  for (const o of LD) {
    const m = o.material,
      k = m.color.getHex() + ',' + m.opacity + m.type,
      a = o.geometry.attributes.position;
    for (let i = 0; i < a.count; i += 2) {
      v3.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld);
      if (xaDuong(v3.x, v3.z) > 90)
        continue;
      const kk = k + '|' + Math.floor(v3.x / 96) + ',' + Math.floor(v3.z / 96);
      let e = DG.get(kk);
      if (!e)
        DG.set(kk, e = {m, v: []});
      e.v.push(v3.x, v3.y, v3.z);
      v3.fromBufferAttribute(a, i + 1).applyMatrix4(o.matrixWorld);
      e.v.push(v3.x, v3.y, v3.z);
    }
    o.removeFromParent();
    o.geometry.dispose();
  }

  const DM = new Map();

  for (const [k, e] of DG) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(e.v, 3));
    g.computeBoundingSphere();
    const kk = k.split('|')[0];
    if (!DM.has(kk))
      DM.set(kk, e.m);
    const m = new T.LineSegments(g, DM.get(kk));
    m.matrixAutoUpdate = false;
    scene.add(m);
    KQ.push({m, c: g.boundingSphere.center, r: g.boundingSphere.radius, moc: null});
  }

  for (const o of con)
    if (o.parent && o.type == 'Group' && !o.children.length)
      o.removeFromParent();
  window.XUAT?.khoi({KQ, MAU: MAU.L, GO: GO_.L, scene, truoc, INS, DS: window.DBG.DS}); // tools/bake-village.mjs
  thaAnhRieng(scene, KQ);
  const bao = {
    ms: Math.round(performance.now() - t0), vao, ra, bd, vat: L.length, lop: MAU.L.length + GO_.L.length, khoi: KQ.length,
    vl: new Set(KQ.map(k => k.m.material)).size
  };
  // Lưới gốc và số liệu dựng tạm nặng gấp nhiều lần cảnh đã gộp: thả hết, chỉ giữ KQ
  for (const m of [nho, nho2, TH, VL, TONG, id, MAU.i, GO_.i, cay, bo, DG])
    m.clear();
  L.length = LD.length = con.length = MAU.L.length = GO_.L.length = 0;
  truoc.clear();
  return quanLyKhoi(KQ, TAM, bao);
}

// Ảnh chỉ một chỗ dùng (biển hiệu, tường...): đưa lên card xong thì bỏ bản trong máy, hình không đổi.
// Ảnh nhiều chỗ dùng thì giữ, vì chỗ dùng sau có thể phải đưa lên lần nữa.
function thaAnhRieng(scene, KQ) {
  const dem = new Map(), xem = new Set();
  scene.traverse(o => {
    for (const m of [].concat(o.material || []))
      for (const k in m)
        if (m[k]?.isTexture && !xem.has(m[k])) {
          xem.add(m[k]);
          dem.set(m[k].source, (dem.get(m[k].source) || 0) + 1);
        }
  });
  for (const {m} of KQ)
    for (const k in m.material) {
      const t = m.material[k];
      if (t?.isCanvasTexture && !t.onUpdate && dem.get(t.source) == 1)
        t.onUpdate = boCanvas;
    }
}

function boCanvas(t) {
  t.onUpdate = null;
  t.image.width = t.image.height = 0;
}

// Ẩn hiện từng khối theo khoảng cách. Để riêng ngoài DONGGOI: hàm nằm trong đó sẽ giữ lại mọi thứ đã dựng tạm.
function quanLyKhoi(KQ, TAM, bao) {
  let he = 1;
  const cap = p => {
    for (const k of KQ) {
      const d = Math.max(0, Math.hypot(k.c.x - p.x, k.c.z - p.z) - k.r) / he;
      if (!k.moc) {
        k.m.visible = d < 130;
        continue;
      }
      let t = 4;
      while (t > 0 && d > TAM[t])
        t--;
      const n = k.moc[t];
      k.m.visible = n > 0;
      if (n)
        k.m.geometry.setDrawRange(0, n);
    }
  };
  return {
    cap,
    KQ,
    set he(v) { he = v; } ,
    get he() { return he; } ,
    bao
  };
}
