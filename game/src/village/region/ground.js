// Mặt đất, nước, đường, cầu của vùng quanh xã, và tấm bản đồ nhìn từ trên xuống (dùng làm màu đất lẫn bản đồ lớn).
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {BUOC_KHOI, bam} from './data.js';
import {Mang, chiSo} from './grow-array.js';

// màu đọc trên ảnh vệ tinh, pha sáng hơn một chút cho hợp ánh sáng trong game
const MAU = {f: [54, 76, 40], b: [68, 90, 48], g: [94, 116, 58], s: [118, 114, 84], p: [150, 136, 108], w: [92, 104, 84]};
const RUONG = [[88, 118, 52], [142, 138, 72], [68, 100, 42], [82, 110, 48], [138, 114, 86], [100, 122, 62]];

// màu của cảnh 1 (stage-1/ground.js), để loang sang hai bên cho khỏi thấy đường ráp
const MAU1 = {c: [96, 118, 58], f: [74, 88, 52], b: [80, 94, 58], g: [104, 126, 62], m: [112, 114, 78], s: [128, 114, 92], p: [146, 134, 110]};
const LOANG = 220;

export function veDat(V, ANH) {
  const {X0, Y0, X1, D, HL} = V, c = document.createElement('canvas'), n = ANH, tl = n / (X1 - X0);
  c.width = c.height = n;
  const x = c.getContext('2d'), m = x.createImageData(n, n), A = m.data;
  // lắc nhẹ và nhiễu tính sẵn: hàng chục triệu lần gọi sin thì lâu
  const lac = (a, b, c, d) => Float32Array.from({length: n}, (_, i) => { const v = i / tl; return Math.sin(v * a + b) * 6 + Math.sin(v * c + d) * 7; });
  const LX = lac(.09, 0, .031, 2), LY = lac(.083, 1, .027, 0), NH = Float32Array.from({length: 8192}, (_, i) => bam(i, 3)), nh = (i, j) => NH[(Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) >>> 7 & 8191];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const px = X0 + (i + .5) / tl, py = Y0 + (n - j - .5) / tl, k = (j * n + i) * 4;
      // ranh giữa các loại đất lượn nhẹ cho khỏi thành bậc thang
      const lx = px + LX[j], ly = py + LY[i];
      const l = V.loaiO(lx, ly);
      let q = MAU[l] || MAU.f, s = l === 'f' || l === 'b' ? .72 + .3 * nh(i, j) + .26 * nh(i >> 2, j >> 2) : .9 + .2 * nh(i, j); // tán rừng lốm đốm
      if (l === 'c' && V.trongXa(px, py)) {
        const t = V.thua(px, py);
        q = t.bo < 1.6 ? [120, 118, 76] : RUONG[t.k];
        s = (.88 + .24 * t.r) * (.96 + .08 * nh(i, j));
      }
      const hx = px < HL.x0 ? HL.x0 - px : px > HL.x1 ? px - HL.x1 : 0, hy = py < HL.y0 ? HL.y0 - py : py > HL.y1 ? py - HL.y1 : 0, xa = hx + hy;
      if (xa > 0 && xa < LOANG && xa / LOANG < .5 + (LX[j] + LY[i]) / 60 + .22 * nh(i >> 3, j >> 3)) { // soi gương qua mép
        const u = Math.floor(((px < HL.x0 ? HL.x0 + hx : px > HL.x1 ? HL.x1 - hx : px) - D.X0) / D.CS), v = Math.floor(((py < HL.y0 ? HL.y0 + hy : py > HL.y1 ? HL.y1 - hy : py) - D.Y0) / D.CS);
        q = MAU1[D.cls[Math.min(D.ny - 1, Math.max(0, v)) * D.nx + Math.min(D.nx - 1, Math.max(0, u))]] || q;
        s = .9 + .2 * nh(i, j);
      }
      A[k] = q[0] * s; A[k + 1] = q[1] * s; A[k + 2] = q[2] * s; A[k + 3] = 255;
    }
  x.putImageData(m, 0, 0);
  const X = v => (v - X0) * tl, Y = v => n - (v - Y0) * tl;
  x.lineJoin = x.lineCap = 'round';
  // lề đất hai bên đường và quanh nhà
  const net = (p, w, mau) => { x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1]))); x.lineWidth = w * tl; x.strokeStyle = mau; x.stroke(); };
  // bãi cát, cuội hai bên bờ sông
  for (const s of V.song) { net(s.p, 2 * s.w + (s.w > 20 ? 26 : 12), 'rgba(96,104,62,.5)'); net(s.p, 2 * s.w + (s.w > 20 ? 11 : 6), 'rgba(168,150,112,.75)'); }
  for (const r of V.duong) net(r.p, r.w + (r.loai < 3 ? 7 : 3.5), 'rgba(140,124,94,.55)');
  x.fillStyle = 'rgba(134,120,92,.5)';
  for (const h of V.nha) { x.save(); x.translate(X(h.x), Y(h.y)); x.rotate(-h.g); x.fillRect(-(h.w / 2 + 2) * tl, -(h.d / 2 + 2) * tl, (h.w + 4) * tl, (h.d + 4 + (h.san ? h.san.sau : 0)) * tl); x.restore(); }

  // bản đồ lớn: thêm nước, đường, nhà cho dễ đọc
  const b = document.createElement('canvas');
  b.width = b.height = n;
  const y = b.getContext('2d');
  y.drawImage(c, 0, 0);
  y.fillStyle = 'rgba(236,232,210,.28)';
  y.fillRect(0, 0, n, n);
  y.lineJoin = y.lineCap = 'round';
  const ke = (p, w, mau) => { y.beginPath(); p.forEach((q, i) => y[i ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1]))); y.lineWidth = w; y.strokeStyle = mau; y.stroke(); };
  for (const s of V.song) ke(s.p, s.w > 20 ? 9 : s.w > 5 ? 3.5 : 2, '#6fa3b8');
  for (const r of D.rv) ke(r.q, 4, '#6fa3b8');
  for (const h of V.ho) { y.fillStyle = '#6fa3b8'; y.beginPath(); h.p.forEach(q => y.lineTo(X(q[0]), Y(q[1]))); y.fill(); }
  y.fillStyle = '#a4553f';
  const o = (h, g) => { y.save(); y.translate(X(h.x), Y(h.y)); y.rotate(-g); y.fillRect(-Math.max(1, h.w * tl / 2), -Math.max(1, h.d * tl / 2), Math.max(2, h.w * tl), Math.max(2, h.d * tl)); y.restore(); };
  for (const h of V.nha) o(h, h.g);
  for (const h of D.b) o(h, h.a);
  for (const r of V.duong) if (r.loai > 2) ke(r.p, 1.3, '#f3ecd6');
  for (const r of V.duong) if (r.loai < 3) ke(r.p, r.loai ? 3 : 5, r.loai ? '#fff6d2' : '#ffd36b');
  // ngoài xã phủ mờ, ranh giới kẻ đỏ
  y.beginPath();
  y.rect(0, 0, n, n);
  V.gioi.forEach((q, i) => y[i ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1])));
  y.closePath();
  y.fillStyle = 'rgba(232,232,224,.72)';
  y.fill('evenodd');
  ke([...V.gioi, V.gioi[0]], 5, '#b3312b');
  return {dat: c, banDo: b, X, Y, x: v => v / tl + X0, y: v => (n - v) / tl + Y0, tl, n};
}

export function dungDat(V, anh, {scene, DP, gy, nhe}) {
  const {X0, Y0, O, N, M, H, KH, oHL, oSong} = V, G = new T.Group();
  scene.add(G);
  const luoi = (P, U, I, m, Q, bong = true) => {
    const g = new T.BufferGeometry();
    const mang = a => a instanceof Mang ? a.xong() : Float32Array.from(a), P_ = mang(P);
    g.setAttribute('position', new T.BufferAttribute(P_, 3));
    if (U) g.setAttribute('uv', new T.BufferAttribute(mang(U), 2));
    g.setIndex(I instanceof Mang ? new T.BufferAttribute(chiSo(I, P_.length / 3), 1) : I);
    if (Q) g.setAttribute('normal', new T.BufferAttribute(mang(Q), 3));
    else g.computeVertexNormals();
    g.computeBoundingSphere();
    const e = new T.Mesh(g, m);
    e.receiveShadow = bong;
    e.matrixAutoUpdate = false;
    G.add(e);
    return e;
  };

  const t = new T.CanvasTexture(anh.dat);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  const datM = DP.datM(new T.MeshStandardMaterial({map: t, roughness: 1}), '1.');
  // pháp tuyến lấy từ độ dốc để các khối liền nhau không lộ đường nối
  const h = (i, j) => H[Math.max(0, Math.min(N, j)) * M + Math.max(0, Math.min(N, i))];
  for (let J = 0; J < N; J += BUOC_KHOI)
    for (let I = 0; I < N; I += BUOC_KHOI) {
      const P = new Mang(Float32Array), U = new Mang(Float32Array), Q = new Mang(Float32Array), K = new Mang(Uint32Array), n = BUOC_KHOI + 1;
      for (let j = J; j <= J + BUOC_KHOI; j++)
        for (let i = I; i <= I + BUOC_KHOI; i++) {
          P.push(X0 + i * O, h(i, j), -(Y0 + j * O));
          U.push(i / N, j / N);
          const v = new T.Vector3(h(i - 1, j) - h(i + 1, j), 2 * O, h(i, j + 1) - h(i, j - 1)).normalize();
          Q.push(v.x, v.y, v.z);
          if (i < I + BUOC_KHOI && j < J + BUOC_KHOI && !oHL(i, j) && !oSong[j * N + i]) {
            const a = (j - J) * n + i - I;
            K.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
          }
        }
      if (K.length)
        luoi(P, U, K, datM, Q).userData.khoi = [I, J];
      // ô có sông: lưới mịn, lòng sông khoét sâu
      const p = new Mang(Float32Array), u = new Mang(Float32Array), c = new Mang(Uint32Array), q = new Mang(Float32Array), so = new Map();
      for (let j = J; j < J + BUOC_KHOI; j++)
        for (let i = I; i < I + BUOC_KHOI; i++) {
          if (!oSong[j * N + i]) continue;
          const b = O / (oSong[j * N + i] > 1 && !nhe ? 8 : 4), m = O / b;
          const dinh = (s, t) => {
            const x = i * O + s * b, y = j * O + t * b, k = x * 65536 + y;
            if (!so.has(k)) {
              so.set(k, p.length / 3);
              const X = X0 + x, Y = Y0 + y, v = new T.Vector3(V.tam(X - 2, Y) - V.tam(X + 2, Y), 4, V.tam(X, Y + 2) - V.tam(X, Y - 2)).normalize();
              p.push(X, V.tam(X, Y), -Y);
              u.push(x / O / N, y / O / N);
              q.push(v.x, v.y, v.z);
            }
            return so.get(k);
          };
          for (let t = 0; t < m; t++)
            for (let s = 0; s < m; s++)
              c.push(dinh(s, t), dinh(s + 1, t), dinh(s, t + 1), dinh(s + 1, t), dinh(s + 1, t + 1), dinh(s, t + 1));
        }
      if (c.length)
        luoi(p, u, c, datM, q).userData.khoi = [I, J];
    }
  // rèm đất che khe hở nơi giáp hành lang
  {
    const P = [], U = [], K = [], rem = L => L.forEach(([x, y, z], k) => {
      const b = P.length / 3, u = (x - X0) / (N * O), v = (y - Y0) / (N * O);
      P.push(x, z + .02, -y, x, z - 9, -y);
      U.push(u, v, u, v);
      if (k) K.push(b - 2, b - 1, b, b, b - 1, b + 1);
    });
    // hai lớp: một treo ở mép lưới ngoài, một treo ở mép cảnh 1
    for (const {r} of KH) {
      const c = [[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1], [r.x0, r.y0]];
      for (let k = 0; k < 4; k++) {
        const [a, b] = [c[k], c[k + 1]], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8), A = [], B = [];
        for (let i = 0; i <= n; i++) {
          const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n;
          A.push([x, y, V.tam(x, y)]);
          B.push([x, y, gy(Math.max(r.x0 + .5, Math.min(r.x1 - .5, x)), Math.max(r.y0 + .5, Math.min(r.y1 - .5, y))) - .1]);
        }
        rem(A); rem(B);
      }
    }
    const m = DP.datM(new T.MeshStandardMaterial({map: t, roughness: 1, side: T.DoubleSide}), '0.');
    luoi(P, U, K, m).userData.luon = true;
  }

  // ---- nước
  // sông Bưởi xanh ngọc, sông nhánh và suối ngả rêu như ảnh vệ tinh; vệt gợn trôi theo dòng
  const anhNuoc = (nen, L, go) => {
    const c = document.createElement('canvas'), n = 256;
    c.width = c.height = n;
    const x = c.getContext('2d');
    x.fillStyle = nen;
    x.fillRect(0, 0, n, n);
    for (let i = 0; i < 420; i++) {
      const X = bam(i, 1) * n, Y = bam(i, 2) * n, l = 6 + bam(i, 3) * 30, e = (bam(i, 4) - .5) * 16;
      x.strokeStyle = L[i % L.length];
      x.lineWidth = go ? 1.5 + bam(i, 5) * 3 : .8 + bam(i, 5) * 2.4;
      for (const a of [0, n, -n]) for (const b of [0, n, -n]) { x.beginPath(); x.moveTo(X + a, Y + b); x.quadraticCurveTo(X + a + l / 2, Y + b + e, X + a + l, Y + b); x.stroke(); }
    }
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 8;
    if (!go) t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  const go = anhNuoc('#808080', ['rgba(255,255,255,.2)', 'rgba(0,0,0,.2)', 'rgba(255,255,255,.12)', 'rgba(0,0,0,.14)'], true);
  const nuoc = (nen, L) => new T.MeshStandardMaterial({map: anhNuoc(nen, L), bumpMap: go, bumpScale: 1.1, roughness: .34, metalness: 0, envMapIntensity: .3, side: T.DoubleSide});
  const nuocM = nuoc('#3f6552', ['rgba(88,132,112,.35)', 'rgba(38,82,76,.4)', 'rgba(96,120,84,.3)', 'rgba(150,184,168,.12)']), suoiM = nuoc('#53694a', ['rgba(128,146,100,.35)', 'rgba(66,88,58,.4)', 'rgba(190,204,176,.16)', 'rgba(140,124,84,.3)']);
  suoiM.vertexColors = true; // khúc trước Vườn Hoa Doanh Thu xanh ngọc hơn
  G.userData.datM = datM;
  G.userData.troi = t => { for (const m of [nuocM, suoiM]) m.map.offset.y = -t * .03 % 1; go.offset.y = -t * .045 % 1; };
  for (const goc of V.song) {
    // kéo dài hai đầu một chút: hai khúc sông gặp chéo nhau thì mặt nước không hở
    const noi = (a, b) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, d = goc.w * .7; return [a[0] + (a[0] - b[0]) / l * d, a[1] + (a[1] - b[1]) / l * d]; }, p = goc.p, n1 = p.length - 1;
    const s = {w: goc.w, p: [noi(p[0], p[Math.min(2, n1)]), ...p, noi(p[n1], p[Math.max(0, n1 - 2)])], z: [goc.z[0] - .04, ...goc.z, goc.z[n1] - .04], xanh: [0, ...goc.xanh, 0], wa: [goc.w, ...goc.wa, goc.w]};
    const P = [], U = [], K = [], C = [];
    let cu = -9, dai = 0;
    s.p.forEach((q, i) => {
      if (i) dai += Math.hypot(q[0] - s.p[i - 1][0], q[1] - s.p[i - 1][1]);
      if (V.trongHL(...q, 14)) return;
      const a = s.p[Math.max(0, i - 1)], b = s.p[Math.min(s.p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, k = P.length / 3;
      const w = s.wa[i] + 1.3, e = s.xanh[i];
      for (const t of [-w, w]) { C.push(1 - .5 * e, 1 + .55 * e, 1 + .75 * e); P.push(q[0] + nx * t, s.z[i], -(q[1] + ny * t)); U.push(t / 13, dai / 15); }
      if (cu === i - 1) K.push(k - 2, k - 1, k, k - 1, k + 1, k);
      cu = i;
    });
    if (K.length) {
      const g = luoi(P, U, K, s.w > 20 ? nuocM : suoiM).geometry, n = g.attributes.normal;
      if (s.w <= 20) g.setAttribute('color', new T.BufferAttribute(Float32Array.from(C), 3));
      for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
    }
  }
  for (const s of V.ho) {
    const K = T.ShapeUtils.triangulateShape(s.p.map(q => new T.Vector2(...q)), []).flat();
    luoi(s.p.flatMap(q => [q[0], s.z, -q[1]]), s.p.flatMap(q => [q[0] / 13, q[1] / 13]), K, nuocM);
  }

  // ---- đường
  const lech = {polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: T.DoubleSide};
  const nhua = document.createElement('canvas');
  nhua.width = 256; nhua.height = 512;
  {
    const c = nhua.getContext('2d'), im = DP.nhua.map.image;
    if (im.data) {
      const q = document.createElement('canvas');
      q.width = im.width; q.height = im.height;
      q.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(im.data.buffer, im.data.byteOffset, im.data.length), im.width, im.height), 0, 0);
      c.drawImage(q, 0, 0, im.width / 2, im.height, 0, 0, 256, 512);
    } else c.drawImage(im, 0, 0, 512, 1024, 0, 0, 256, 512);
    for (const x of [0, 226]) { const g = c.createLinearGradient(x, 0, x + 30, 0); g.addColorStop(x ? 1 : 0, 'rgba(112,92,66,.9)'); g.addColorStop(x ? 0 : 1, 'rgba(112,92,66,0)'); c.fillStyle = g; c.fillRect(x, 0, 30, 512); }
    c.fillStyle = '#d9a136'; c.fillRect(125, 60, 6, 200);
    c.fillStyle = 'rgba(220,220,214,.85)'; c.fillRect(17, 0, 5, 512); c.fillRect(234, 0, 5, 512);
  }
  const nT = new T.CanvasTexture(nhua);
  nT.colorSpace = T.SRGBColorSpace;
  nT.wrapS = nT.wrapT = T.RepeatWrapping;
  nT.anisotropy = 8;
  const VL = [new T.MeshStandardMaterial({map: nT, roughness: .92, ...lech}), new T.MeshStandardMaterial({map: DP.btong.map, normalMap: DP.btong.normalMap, color: '#d9d2c4', roughness: .92, ...lech}), new T.MeshStandardMaterial({map: DP.datL.map, normalMap: DP.datL.normalMap, color: '#cdbfa6', roughness: 1, ...lech})];
  const vlCua = l => l < 2 ? 0 : l < 4 ? 1 : 2;
  const kho = new Map(), KM = O * BUOC_KHOI;
  const caoTaiMep = (r, i, x, y) => r.la[i] ? r.z[i] : Math.max(V.tam(x, y), V.tam(...r.p[i]) - .35) + (r.z[i] - V.tam(...r.p[i]));
  for (const r of V.duong) {
    let truoc = null, dai = 0;
    r.p.forEach((q, i) => {
      if (i) dai += Math.hypot(q[0] - r.p[i - 1][0], q[1] - r.p[i - 1][1]);
      if (V.trongHL(...q, 4) && !r.noi[i]) { truoc = null; return; }
      const a = r.p[Math.max(0, i - 1)], b = r.p[Math.min(r.p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l;
      const key = vlCua(r.loai) + ':' + Math.floor((q[0] - X0) / KM) + ':' + Math.floor((q[1] - Y0) / KM);
      let g = kho.get(key);
      if (!g) kho.set(key, g = {m: vlCua(r.loai), P: new Mang(Float32Array), U: new Mang(Float32Array), K: new Mang(Uint32Array)});
      const hang = o => {
        const k = o.P.length / 3;
        for (const t of [-.5, 0, .5]) {
          const x = q[0] + nx * t * r.w, y = q[1] + ny * t * r.w;
          o.P.push(x, caoTaiMep(r, i, x, y), -y);
          if (o.m) o.U.push(t * r.w / 3, dai / 3); else o.U.push(t + .5, dai / 9);
        }
        return k;
      };
      if (truoc) { // khép nốt khúc nằm giữa hai khối vào khối của điểm trước
        const o = truoc.g, k = hang(o), c = truoc.k;
        o.K.push(c, c + 1, k, c + 1, k + 1, k, c + 1, c + 2, k + 1, c + 2, k + 2, k + 1);
        truoc = o === g ? {g, k} : {g, k: hang(g)};
      } else truoc = {g, k: hang(g)};
    });
  }
  for (const g of kho.values()) if (g.K.length) {
    // chiều mặt có thể ngược tuỳ hướng vẽ của đường: lật pháp tuyến cho luôn hướng lên
    const e = luoi(g.P, g.U, g.K, VL[g.m]), n = e.geometry.attributes.normal;
    for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  }

  // ---- cầu: bản mặt, lan can, trụ
  {
    const L = [], hop = (a, za, b, zb, w, day, len, len2) => { // hộp nối hai điểm
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), e = new T.BoxGeometry(w, day, l + .05);
      e.applyMatrix4(new T.Matrix4().makeTranslation(len, len2, 0));
      e.applyMatrix4(new T.Matrix4().makeRotationX(-Math.atan2(zb - za, l)));
      e.applyMatrix4(new T.Matrix4().makeRotationY(Math.atan2(dx, -dy)));
      e.applyMatrix4(new T.Matrix4().makeTranslation((a[0] + b[0]) / 2, (za + zb) / 2, -(a[1] + b[1]) / 2));
      L.push(e);
    };
    for (const c of V.cau) for (let i = 0; i < c.p.length - 1; i++) {
      const [a, b, za, zb] = [c.p[i], c.p[i + 1], c.z[i], c.z[i + 1]];
      hop(a, za, b, zb, c.w, .5, 0, -.29);
      for (const s of [-1, 1]) { hop(a, za, b, zb, .16, .14, s * c.w / 2, .85); hop(a, za, b, zb, .2, .25, s * c.w / 2, .08); }
      for (const s of [-1, 1]) { const e = new T.BoxGeometry(.14, .9, .14), n = [(b[1] - a[1]), -(b[0] - a[0])], l = Math.hypot(...n); e.translate(a[0] + n[0] / l * s * c.w / 2, za + .45, -(a[1] + n[1] / l * s * c.w / 2)); L.push(e); }
      if (i % 2) { const e = new T.BoxGeometry(c.w * .3, 9, 1); e.rotateY(Math.atan2(b[0] - a[0], -(b[1] - a[1]))); e.translate(a[0], za - 5, -a[1]); L.push(e); }
    }
    const m = DP.bui0(new T.MeshStandardMaterial({color: '#b9b4a6', roughness: .9}));
    // mỗi khoảng 2 km gộp thành một lưới
    const O2 = new Map();
    for (const g of L) { const p = g.attributes.position, k = Math.floor(p.getX(0) / 2000) + ',' + Math.floor(p.getZ(0) / 2000); O2.has(k) || O2.set(k, []); O2.get(k).push(g); }
    for (const q of O2.values()) { const e = new T.Mesh(mergeGeometries(q), m); e.castShadow = e.receiveShadow = true; e.matrixAutoUpdate = false; G.add(e); }
  }
  return G;
}
