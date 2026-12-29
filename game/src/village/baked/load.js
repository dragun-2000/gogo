// Xã dựng sẵn: tools/bake-village.mjs ghi ra server/public/xa/, ở đây nạp lại.
// Nhà cửa to thì nạp hết dần dần, gần trước xa sau; món nhỏ (chỉ thấy trong khoảng 170 m) đi tới đâu nạp tới đó, đi xa thì thả.
// Trang không có tệp dựng sẵn hoặc nạp hỏng thì scenes/stage-1/index.js tự dựng xã từ đầu như bản một tệp.
import * as T from 'three';
import {DEP} from '../../graphics/index.js';
import {DIEM_ANH, SUC} from '../../graphics/device.js';
import {gopMau, matMang} from '../../graphics/mesh-packing.js';
import {CO, Doc, LUOI, docLuoi, mauCay, mo, soCay} from './coding.js';

const TAM = [1e9, 900, 170, 85, 40]; // như mesh-packing.js: tầng chi tiết thấy được tới bao xa
const DU = 90, THA = 90; // nạp sớm chừng này mét, đi quá thêm chừng này nữa mới thả
const S_ = [512, 256, 128][SUC];
const DOI = new T.Matrix4();

export async function moSan() {
  const {KHO, BANG} = window, B = BANG?.xa;
  if (!B || !window.DecompressionStream || !window.createImageBitmap)
    return null;
  const tho = new Map(), lay = ten => {
    if (!tho.has(ten)) {
      const p = KHO.tep(B[ten], ten.startsWith('gan') ? 'low' : 'auto');
      tho.set(ten, p);
      p.catch(() => tho.delete(ten));
    }
    return tho.get(ten);
  };
  const CHUNG = ['dat', 'cay', 'vat', 'lop', 'anh'];
  for (const t of CHUNG) lay(t).catch(() => {}); // về song song với bảng kê
  const dau = await lay('dau');
  tho.delete('dau');
  const D = JSON.parse(new TextDecoder().decode(await mo(dau)));
  const phan = async i => {
    const [t, o, n] = D.phan[i];
    return mo((await lay(D.ten[t])).subarray(o, o + n));
  };
  // đường, mái nhà quanh chỗ vào xã: gọi về trước, trong lúc còn dựng địa hình
  for (const k of D.khoi) {
    const d = Math.hypot(k.o[0] - D.mat[0], k.o[2] - D.mat[1]) - k.o[3];
    if (k.A && d < 600 && !(k.f & 4)) lay(D.ten[D.phan[k.A[0]][0]]).catch(() => {});
    if (k.B && d < TAM[2]) lay(D.ten[D.phan[k.B[0]][0]]).catch(() => {});
  }
  const san = {D, lay, phan, cho: D.cho.map(q => ({...q, p: new T.Vector3(...q.p), n: new T.Vector3(...q.n)}))};
  // trang vẫn dựng địa hình trong lúc chờ các phần này; hỏng mạng thì napSan báo ra màn tải
  san.ve = (async () => {
    const [dat, cay, vat] = await Promise.all([Promise.all(D.dat.map(q => phan(q.p))), Promise.all(D.cay.map(q => phan(q.p))), Promise.all(D.phan.map((q, i) => D.ten[q[0]] == 'vat' ? phan(i) : null))]);
    for (const t of ['dat', 'cay', 'vat'])
      tho.delete(t);
    Object.assign(san, {dat: D.dat.map((q, i) => moDat(q, dat[i])), cay, vat});
  })();
  san.ve.catch(() => {});
  return san;
}

// mặt đất để đi lại (village/ground-map.js)
function moDat({n, p, ...q}, b) {
  const d = new Doc(b), co = b.subarray(0, n);
  d.i = n;
  const M = Array.from(co, c => {
    if (!c)
      return null;
    const san = new Float32Array(1024);
    d.so(1024, 32, (i, v) => { san[i] = v * 4 / LUOI; });
    return {san, co: d.byte(new Uint8Array(1024), 32)};
  });
  return {...q, M};
}

const bitmap = (b, o) => createImageBitmap(new Blob([b], {type: 'image/webp'}), {premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...o});

// Phần dựng cảnh: vật liệu, cây, guồng nước... Lưới nhà cửa thì để `quanLy` nạp dần.
export async function napSan(canh) {
  const {san, DP, scene, INS} = canh, {D} = san;
  await san.ve;
  canh.D.b.push(...D.nha);

  // ---- ảnh: giữ bản nén trong bộ nhớ, chỗ nào sắp vẽ mới mở ra
  const nho = new Map(); // số ảnh → {dem, nguon, cho}
  const dung = {};
  for (const q of D.vl) for (const k in q.anh) dung[q.anh[k].a] = (dung[q.anh[k].a] || 0) + 1;
  const giuAnh = a => {
    let e = nho.get(a.so);
    if (!e) {
      nho.set(a.so, e = {dem: 0, T: new Set()});
      const [o, n, tep = 'anh'] = D.oAnh[a.so], [w, h] = D.anh[a.so], k = Math.min(1, Math.sqrt(DIEM_ANH / (w * h)));
      e.cho = san.lay(tep).then(b => bitmap(b.subarray(o, o + n), {imageOrientation: a.lat ? 'flipY' : 'none', ...(k < 1 && {resizeWidth: Math.max(1, Math.round(w * k)), resizeHeight: Math.max(1, Math.round(h * k)), resizeQuality: 'high'})}))
        .then(im => { e.im = im; });
      e.cho.catch(() => {});
    }
    return e;
  };
  const moAnh = async a => {
    const e = giuAnh(a);
    e.dem++;
    e.T.add(a.t);
    try { await e.cho; } catch (er) { nho.get(a.so) === e && nho.delete(a.so); throw er; }
    if (a.t.image !== e.im && nho.get(a.so) === e) {
      if (dung[a.so] == 1) a.t.onUpdate = () => { a.t.onUpdate = null; e.im.close(); }; // đã lên card thì bỏ bản trong máy
      a.t.image = e.im;
      a.t.needsUpdate = true;
    }
  };
  const thaAnh = a => {
    const e = nho.get(a.so);
    if (!e || --e.dem)
      return;
    nho.delete(a.so);
    for (const t of e.T)
      t.dispose();
    e.cho.then(() => e.im.close(), () => {});
  };
  const taoAnh = q => {
    let t;
    if (typeof q.a == 'number') {
      t = new T.Texture();
      t.colorSpace = q.p.colorSpace ?? '';
    } else
      t = DP[q.a[0]][q.a[1]].clone();
    Object.assign(t, q.p);
    if (q.r) t.repeat.set(...q.r);
    if (q.o) t.offset.set(...q.o);
    if (q.ten) san[q.ten] = t;
    if (typeof q.a != 'number') {
      t.needsUpdate = true;
      return {t};
    }
    const lat = t.flipY; // ảnh đã mở sẵn thì trình duyệt không lật lúc đưa lên card, phải lật từ lúc mở
    t.flipY = false;
    return {t, so: q.a, lat};
  };

  // ---- vật liệu: đoạn mã riêng của từng loại lấy lại từ chính chỗ đã tạo ra nó
  const uA = {value: null}, uB = {value: null}, tam = () => new T.MeshStandardMaterial();
  const ma = k => {
    let m, q;
    if (k == 'bui0') m = DP.bui0(tam());
    else if (k == 'duong') m = DP.duong(tam());
    else if (k == 'nf') canh.nfix(m = tam());
    else if (q = /^tg([\d.]+)_([\d.]+)$/.exec(k)) m = DP.tuong('#fff', +q[1], +q[2]);
    else if (q = /^dat([\d.]+)$/.exec(k)) m = DP.datM(tam(), q[1]);
    else if (q = /^la([a-z]+)([\d.]+)$/.exec(k)) m = DP.laM(null, {ty: q[1], tr: +q[2]});
    else throw Error('Không có mã vật liệu ' + k);
    return m.onBeforeCompile;
  };
  const VL = D.vl.map(q => {
    const m = new T[q.t](q.p), A = [];
    for (const k of ['color', 'emissive'])
      if (q[k]) m[k].fromArray(q[k]);
    if (q.ns) m.normalScale.set(...q.ns);
    for (const k in q.anh) {
      const a = taoAnh(q.anh[k]);
      m[k] = a.t;
      if (a.so != null) A.push(a);
    }
    if (q.k == 'mang')
      matMang(m, uA, uB);
    else if (q.k?.endsWith('gop'))
      gopMau(m, ma(q.k.slice(0, -3)), q.k.slice(0, -3));
    else if (q.k) {
      m.onBeforeCompile = ma(q.k);
      m.customProgramCacheKey = () => q.k;
    }
    return {m, A, dem: 0};
  });
  if (D.da) {
    const a = taoAnh(D.da);
    await moAnh(a);
    DEP.rock = a.t;
  }

  // hai mảng ảnh dùng chung
  {
    const b = await san.lay('lop'), c = document.createElement('canvas'), x = (c.width = c.height = S_, c.getContext('2d', {willReadFrequently: true})), [nM, nG] = D.lop;
    const mang = [new Uint8Array(S_ * S_ * 4 * nM), new Uint8Array(S_ * S_ * 4 * nG)];
    x.imageSmoothingQuality = 'high';
    for (let i = 0; i < nM + nG; i += 8)
      await Promise.all(Array.from({length: Math.min(8, nM + nG - i)}, async (_, k) => {
        const [o, n] = D.oLop[i + k], im = await bitmap(b.subarray(o, o + n), S_ < 512 ? {resizeWidth: S_, resizeHeight: S_, resizeQuality: 'high'} : {});
        x.drawImage(im, 0, 0);
        im.close();
        const j = i + k, m = j < nM ? 0 : 1;
        mang[m].set(x.getImageData(0, 0, S_, S_).data, (m ? j - nM : j) * S_ * S_ * 4);
      }));
    [uA.value, uB.value] = mang.map((d, i) => anhMang(d, S_, i ? nG : nM, !i));
  }

  // ---- giữ và thả một vật liệu: ảnh của nó mở ra khi có lưới đầu tiên, bỏ khi hết lưới dùng
  const giuVL = async v => { const q = VL[v]; if (!q.dem++) q.cho = Promise.all(q.A.map(moAnh)); await q.cho; return q.m; };
  const thaVL = v => { const q = VL[v]; if (!--q.dem) { q.A.forEach(thaAnh); } };

  // ---- cỏ rẽ, guồng nước, sương
  const MANG = {Float32Array, Int8Array, Uint8Array, Uint16Array, Int16Array, Uint32Array};
  const nut = async q => {
    let e;
    if (!q.k) e = new T.Group();
    else if (q.k == 'sprite') e = new T.Sprite(await giuVL(q.v));
    else {
      const g = new T.BufferGeometry(), b = san.vat[q.p], them = {};
      let i = 0;
      for (const [k, loai, s, chuan, n] of q.L) {
        const A = MANG[loai], a = new A(b.buffer.slice(i, i += n * A.BYTES_PER_ELEMENT));
        if (k[0] == '*') them[k] = a;
        else if (k) g.setAttribute(k, new T.BufferAttribute(a, s, chuan));
        else g.setIndex(new T.BufferAttribute(a, 1));
      }
      const m = await giuVL(q.v);
      if (q.n != null) {
        e = new T.InstancedMesh(g, m, q.n);
        e.instanceMatrix.array.set(them['*m']);
        if (them['*c']) e.instanceColor = new T.InstancedBufferAttribute(them['*c'], 3);
        e.computeBoundingSphere();
      } else e = new T.Mesh(g, m);
      e.castShadow = !!(q.f & 1);
      e.receiveShadow = !!(q.f & 2);
      if (q.far) e.userData.far = q.far;
      if (q.ins) INS.push(e);
    }
    DOI.fromArray(q.m).decompose(e.position, e.quaternion, e.scale);
    if (q.ten) san[q.ten] = e;
    for (const c of q.c) e.add(await nut(c));
    return e;
  };
  for (const q of D.vat) scene.add(await nut(q));
  san.vat = null;
  if (san.guong) {
    san.guong.w = san.quay;
    canh.guong = san.guong;
    canh.nuoc = t => { // như stage-2/waterfall-plants.js
      if (san.bot)
        san.bot.offset.y = -(t * .55) % 1;
      san.quay.rotation.z = -t * .55;
      if (san.song) // trong xã thì sông do village/region/ground.js vẽ
        san.song.offset.y = t * .035 * D.songH % 1;
    };
  }

  // ---- cây
  D.cay.forEach(({ty, n}, i) => napCay(DP, ty, n, san.cay[i], D.bang));
  san.cay = null;
  Object.assign(san, {VL, giuVL, thaVL});
}

function anhMang(d, s, n, mau) {
  const t = new T.DataArrayTexture(d, s, s, n);
  t.format = T.RGBAFormat;
  t.type = T.UnsignedByteType;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = mau ? 4 : 1;
  t.colorSpace = mau ? T.SRGBColorSpace : T.NoColorSpace;
  t.needsUpdate = true;
  t.onUpdate = () => { t.source.data.data = null; };
  return t;
}

function napCay(DP, ty, n, b, bang) {
  const d = new Doc(b), F = Array.from({length: 5}, () => { const a = new Float32Array(n); d.so(n, 1, (i, v) => { a[i] = v / 256; }); return a; }), [x, z, y, h, s] = F;
  const [hs, h2, v, mau] = Array.from({length: 4}, () => d.byte(new Uint8Array(n)));
  DP.themSan(ty, n, i => {
    const a = (hs[i] + .5) / 256;
    return {x: x[i], y: y[i], z: z[i], h: h[i], s: s[i], a: a * 6.283, v: v[i], c: mau[i] ? bang[mau[i] - 1] : mauCay(a, (h2[i] + .5) / 256)};
  });
}

function thaMang() { this.array = null; }

// Thay cho DONGGOI: cùng cách ẩn hiện theo khoảng cách, chỉ khác là lưới chưa có thì nạp.
export function quanLy(san, {scene, R}) {
  const {D, phan, giuVL, thaVL} = san;
  const KQ = []; // các lưới đang có mặt
  let he = 1, heNap = 0, dang = 0, choNap = [], px = 1e9, pz = 1e9, doi = 0;
  const P = []; // một khối gốc tách thành phần xa và phần gần, mỗi phần nạp thả riêng
  for (const k of D.khoi) {
    const c = {x: k.o[0], y: k.o[1], z: k.o[2]}, r = k.o[3];
    if (k.A) P.push({k, c, r, q: k.A, moc: k.f & 4 ? null : [k.a[0], k.a[1], k.a[1], k.a[1], k.a[1]], xa: k.f & 4 ? 130 : k.a[0] ? 1e9 : TAM[1], m: null, cho: 0});
    if (k.B) P.push({k, c, r, q: k.B, moc: [0, 0, ...k.b], xa: TAM[2], m: null, cho: 0});
  }
  const cach = (e, x, z) => Math.max(0, Math.hypot(e.c.x - x, e.c.z - z) - e.r);

  const nap = async e => {
    const {k, q: [i, co, nv, ni]} = e;
    e.cho = 1;
    dang++;
    try {
      const [b, m] = await Promise.all([phan(i), giuVL(k.v)]);
      const a = docLuoi(b, co, nv, ni), g = new T.BufferGeometry(), them = (t, s, chuan) => a[t] && g.setAttribute(t, new T.BufferAttribute(a[t], s, chuan));
      them('position', 3);
      them('normal', 4, true);
      them('uv', 2);
      them('color', 4, true);
      them('aL', 4);
      if (a.index) g.setIndex(new T.BufferAttribute(a.index, 1));
      for (const t of [...Object.values(g.attributes), g.index]) t?.onUpload(thaMang);
      g.boundingSphere = new T.Sphere(new T.Vector3(e.c.x, e.c.y, e.c.z), e.r + .1);
      const l = new (e.moc ? T.Mesh : T.LineSegments)(g, m);
      l.castShadow = !!(k.f & 1);
      l.receiveShadow = !!(k.f & 2);
      l.renderOrder = k.ro || 0;
      l.matrixAutoUpdate = l.matrixWorldAutoUpdate = false;
      e.m = l;
      hien(e, cach(e, px, pz) / he);
      scene.add(l);
      KQ.push(e);
      e.hong = 0;
      doi = 1;
    } catch (er) { // mạng chập chờn: lượt sau thử lại
      thaVL(k.v);
      e.hong = performance.now() + 3000;
      console.warn(er);
    }
    e.cho = 0;
    dang--;
  };
  const bo = e => {
    scene.remove(e.m);
    e.m.geometry.dispose();
    e.m = null;
    KQ.splice(KQ.indexOf(e), 1);
    thaVL(e.k.v);
  };
  const hien = (e, d) => {
    if (!e.moc) {
      e.m.visible = d < 130;
      return;
    }
    let t = 4;
    while (t > 0 && d > TAM[t]) t--;
    const n = e.moc[t];
    e.m.visible = n > 0;
    if (n) e.m.geometry.setDrawRange(0, n);
  };
  // xem lại phải nạp gì, thả gì
  const xep = (x, z) => {
    px = x;
    pz = z;
    heNap = he;
    choNap = [];
    for (const e of P) {
      const d = cach(e, x, z), xa = e.xa * he + DU;
      if (e.m) d > xa + THA && bo(e);
      else if (d < xa && !e.cho) choNap.push([d + (e.xa > 1e8 ? 0 : -DU), e]);
    }
    choNap.sort((a, b) => b[0] - a[0]);
  };
  const chay = n => {
    const t = performance.now();
    while (dang < n && choNap.length) {
      const e = choNap.pop()[1];
      if (!e.m && !e.cho && !(e.hong > t)) nap(e);
    }
  };
  const cap = p => {
    if (Math.hypot(p.x - px, p.z - pz) > 25 || he != heNap) xep(p.x, p.z);
    else if (!choNap.length && !dang && P.some(e => e.hong && e.hong < performance.now())) { for (const e of P) e.hong = 0; px = 1e9; }
    chay(6);
    if (doi && !dang) { doi = 0; R.shadowMap.needsUpdate = true; }
    for (const e of KQ) hien(e, cach(e, p.x, p.z) / he);
  };
  // Mỗi kiểu vật liệu một tam giác tí hon để card đồ họa biên dịch hết từ lúc còn màn tải.
  // Không có nó thì tới khu nào gặp kiểu mới, game đứng hình một nhịp ở đó. Trả về hàm dọn.
  const mauThu = () => {
    const G = new T.Group(), co = new Set();
    for (const {k, q, moc} of P) {
      const ten = [k.v, k.f, q[1]].join();
      if (co.has(ten)) continue;
      co.add(ten);
      const g = new T.BufferGeometry(), n = q[1];
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3));
      if (n & CO.normal) g.setAttribute('normal', new T.BufferAttribute(new Int8Array(12), 4, true));
      if (n & CO.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(6), 2));
      if (n & CO.color) g.setAttribute('color', new T.BufferAttribute(new Uint16Array(12), 4, true));
      if (n & CO.aL) g.setAttribute('aL', new T.BufferAttribute(new Uint8Array(12), 4));
      const l = new (moc ? T.Mesh : T.LineSegments)(g, san.VL[k.v].m);
      l.castShadow = !!(k.f & 1);
      l.receiveShadow = !!(k.f & 2);
      l.frustumCulled = false;
      G.add(l);
    }
    scene.add(G);
    return () => { scene.remove(G); for (const l of G.children) l.geometry.dispose(); };
  };
  return {
    KQ, cap, mauThu,
    // chờ xong mọi thứ trong vòng `xa` mét quanh điểm p
    async cho(p, xa) {
      xep(p.x, p.z);
      while (choNap.some(q => q[0] < xa) || dang) {
        const L = choNap;
        choNap = L.filter(q => q[0] < xa);
        const con = L.filter(q => q[0] >= xa);
        chay(12);
        choNap = [...con, ...choNap];
        await new Promise(r => setTimeout(r, 4));
      }
    },
    get con() { return choNap.length + dang; },
    set he(v) { he = v; },
    get he() { return he; },
    bao: {khoi: P.length, vl: D.vl.length}
  };
}
