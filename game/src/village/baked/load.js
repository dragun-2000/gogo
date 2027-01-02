// Xã dựng sẵn: tools/bake-village.mjs ghi ra server/public/xa/, ở đây nạp lại.
// Đi tới đâu nạp tới đó, đi xa thì thả: mặt đất nạp cả xã, nhà cửa to trong vòng XA mét (lên cao thì xa hơn), món nhỏ trong vòng 170 m, cỏ và bụi trong tầm thấy.
// Máy chủ gửi tệp đã nén brotli, trình duyệt tự mở, ở đây nhận số liệu thô: nặng gấp mười lần lúc tải nên đọc xong phải bỏ.
// Trang không có tệp dựng sẵn hoặc nạp hỏng thì scenes/stage-1/index.js tự dựng xã từ đầu như bản một tệp.
import * as T from 'three';
import {DEP} from '../../graphics/index.js';
import {DIEM_ANH, SUC} from '../../graphics/device.js';
import {gopMau, matMang} from '../../graphics/mesh-packing.js';
import {CAY, CO, Doc, docLuoi, mauCay} from './coding.js';
import {moDat} from './ground-data.js';

const XA = [2000, 900, 600][SUC], MO = SUC ? 3 : 6; // điện thoại nhìn gần hơn, mở ít khối một lúc hơn cho đỡ bộ nhớ
const LEN = 10; // máy quay cao thêm một mét thì nhìn thêm LEN mét
const TAM = [1e9, 900, 170, 85, 40]; // như mesh-packing.js: tầng chi tiết thấy được tới bao xa
const DU = 90, THA = 90; // nạp sớm chừng này mét, đi quá thêm chừng này nữa mới thả
const S_ = [512, 256, 128][SUC];
const DOI = new T.Matrix4();

// khu: chỉ lấy một khu cho chiến trường (đấu súng, chạy đua). {toi, dat}: nạp nhà cửa, mặt đất trong vòng chừng này mét; {nen}: lấy bản đồ nền của khu đấu súng
export async function moSan(khu) {
  const {KHO, BANG} = window, B = BANG?.xa;
  if (!B || !window.createImageBitmap)
    return null;
  const tho = new Map(), THEO_KHU = /^(xa|gan|co|nen)/, lay = ten => {
    if (!tho.has(ten)) {
      const p = KHO.tep(B[ten], /^(gan|co)/.test(ten) ? 'low' : 'auto');
      tho.set(ten, p);
      p.catch(() => tho.delete(ten));
    }
    return tho.get(ten);
  };
  const CHUNG = [...(khu ? khu.nen && B.khudau ? ['khudau'] : [] : ['dat']), 'cay', 'vat', 'lop', 'anh'];
  for (const t of CHUNG) lay(t).catch(() => {}); // về song song với bảng kê
  const dau = await lay('dau');
  tho.delete('dau');
  const D = JSON.parse(new TextDecoder().decode(dau));
  const phan = async i => {
    const [t, o, n] = D.phan[i];
    return (await lay(D.ten[t])).subarray(o, o + n);
  };
  const tepCua = i => D.ten[D.phan[i][0]];
  // bỏ số liệu thô của các khu không còn ai chờ đọc; cần lại thì trình duyệt lấy từ bộ nhớ đệm, không tải lại
  const boTho = can => { for (const t of tho.keys()) if (THEO_KHU.test(t) && !can.get(t)) tho.delete(t); };
  // đường, mái nhà quanh chỗ vào xã: gọi về trước, trong lúc còn dựng địa hình
  for (const k of D.khoi) {
    const d = Math.hypot(k.o[0] - D.mat[0], k.o[2] - D.mat[2]) - k.o[3];
    if (k.A && d < Math.min(600, khu?.toi ?? 600) && !(k.f & 4)) lay(tepCua(k.A[0])).catch(() => {});
    if (k.B && d < TAM[2]) lay(tepCua(k.B[0])).catch(() => {});
  }
  for (const q of D.cay)
    if (q.o && Math.hypot(q.o[0] + D.coO / 2 - D.mat[0], q.o[1] + D.coO / 2 - D.mat[2]) < D.coO * .7 + 100) lay(tepCua(q.p)).catch(() => {});
  const san = {D, khu, mat: new T.Vector3(...D.mat), lay, phan, tepCua, boTho, boHet: () => tho.clear(), dangGiu: () => [...tho.keys()], cho: D.cho.map(q => ({...q, p: new T.Vector3(...q.p), n: new T.Vector3(...q.n)}))};
  // trang vẫn dựng địa hình trong lúc chờ các phần này; hỏng mạng thì napSan báo ra màn tải
  san.ve = (async () => {
    const [dat, cay, vat] = await Promise.all([khu ? [] : Promise.all(D.dat.map(q => phan(q.p))), Promise.all(D.cay.map(q => q.o ? null : phan(q.p))), Promise.all(D.phan.map((q, i) => D.ten[q[0]] == 'vat' ? phan(i).then(b => b.slice()) : null))]);
    for (const t of ['dat', 'cay', 'vat'])
      tho.delete(t);
    Object.assign(san, {dat: khu ? [] : D.dat.map((q, i) => moDat(q, dat[i])), cay, vat});
    if (khu?.nen && D.ban) {
      san.ban = moDat(D.ban, await phan(D.ban.p));
      tho.delete('khudau');
    }
  })();
  san.ve.catch(() => {});
  return san;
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
    else if (k == 'ledat') m = DP.leDat(tam());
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
  D.cay.forEach(({ty, n, o}, i) => o || napCay(DP, ty, n, san.cay[i], D.bang));
  san.cay = null;
  Object.assign(san, {DP, VL, giuVL, thaVL});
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
  const d = new Doc(b), F = Array.from({length: 5}, () => { const a = new Float32Array(n); d.so(n, 1, (i, v) => { a[i] = v / CAY; }); return a; }), [x, z, y, h, s] = F;
  const [hs, h2, v, mau] = Array.from({length: 4}, () => d.byte(new Uint8Array(n)));
  DP.themSan(ty, n, i => {
    const a = (hs[i] + .5) / 16;
    return {x: x[i], y: y[i], z: z[i], h: h[i], s: s[i], a: a * 6.283, v: v[i], c: mau[i] ? bang[mau[i] - 1] : mauCay(a, (h2[i] + .5) / 16)};
  });
}

// Máy ít bộ nhớ: bỏ những món chỉ thấy trong vòng 85 m (gân cửa, bậc thềm, bu lông...), giữ n chỉ số đầu.
// Đỉnh được đánh số theo thứ tự gặp nên cắt được luôn phần đỉnh phía sau.
function catNho(a, n) {
  let v = 0;
  a.index = a.index.slice(0, n);
  for (const i of a.index) if (i >= v) v = i + 1;
  const cu = a.position.length / 3;
  for (const k of ['position', 'normal', 'uv', 'color', 'aL'])
    if (a[k]) a[k] = a[k].slice(0, v * a[k].length / cu);
}

function thaMang() { this.array = null; }
// để ngoài hàm `nap`: hàm con tạo trong đó sẽ giữ lại cả tệp thô
const daLen = (e, l) => function () { this.array = null; e.len = l.frustumCulled = true; };

// Chẻ một khối lớn thành các ô vuông `o` mét: ô khuất sau lưng hay ở xa thì khỏi vẽ, thay vì lúc nào cũng vẽ cả khối.
// Các ô dùng chung đỉnh, chỉ khác danh sách tam giác. Tam giác xếp theo tầng chi tiết (`moc`) nên mỗi ô có `moc` riêng.
// trong: hình tròn được đi lại {x, z, r}; ô nằm xa hơn tầm nhìn tính từ mép hình tròn thì bỏ hẳn.
function che(a, moc, o, trong) {
  const {position: p, index: I} = a, O = new Map(), het = Math.max(...moc);
  let t = 0;
  const doan = [...new Set(moc)].sort((x, y) => x - y); // hết mỗi đoạn là hết một tầng
  for (let i = 0; i < het; i += 3) {
    while (doan[t] <= i) t++;
    const u = I[i] * 3, v = I[i + 1] * 3, w = I[i + 2] * 3, x = Math.floor((p[u] + p[v] + p[w]) / 3 / o), z = Math.floor((p[u + 2] + p[v + 2] + p[w + 2]) / 3 / o), k = x * 65536 + z;
    let q = O.get(k);
    if (!q) O.set(k, q = {L: [], den: new Int32Array(doan.length)});
    q.L.push(I[i], I[i + 1], I[i + 2]);
    q.den[t] = q.L.length;
  }
  const ra = [];
  for (const q of O.values()) {
    for (let j = 1; j < doan.length; j++) q.den[j] = Math.max(q.den[j], q.den[j - 1]);
    const m = [1e9, 1e9, 1e9], M = [-1e9, -1e9, -1e9];
    for (const i of q.L) for (let j = 0; j < 3; j++) { const v = p[i * 3 + j]; if (v < m[j]) m[j] = v; if (v > M[j]) M[j] = v; }
    const c = m.map((v, j) => (v + M[j]) / 2), r = Math.hypot(M[0] - m[0], M[1] - m[1], M[2] - m[2]) / 2;
    if (trong && Math.hypot(c[0] - trong.x, c[2] - trong.z) - r > trong.r) continue;
    ra.push({index: new I.constructor(q.L), moc: moc.map(n => n ? q.den[doan.indexOf(n)] : 0), c: {x: c[0], y: c[1], z: c[2]}, r});
  }
  return ra;
}

// Thay cho DONGGOI: cùng cách ẩn hiện theo khoảng cách, chỉ khác là lưới chưa có thì nạp.
export function quanLy(san, {scene, R}) {
  const {D, DP, phan, tepCua, boTho, giuVL, thaVL} = san;
  const KQ = []; // các lưới đang có mặt
  let px_ = 0, pz_ = 0, he = 1, heNap = 0, dang = 0, choNap = [], px = 1e9, py = 0, pz = 1e9, doi = 0;
  const P = []; // một khối gốc tách thành phần xa và phần gần, mỗi phần nạp thả riêng
  for (const k of D.khoi) {
    const c = {x: k.o[0], y: k.o[1], z: k.o[2]}, r = k.o[3];
    if (k.A) P.push({k, c, r, q: k.A, moc: k.f & 4 ? null : [k.a[0], k.a[1], k.a[1], k.a[1], k.a[1]], xa: k.f & 4 ? 130 : k.a[0] ? 1e9 : TAM[1], m: null, cho: 0});
    if (k.B && (SUC < 2 || k.b[0])) P.push({k, c, r, q: k.B, moc: SUC > 1 ? [0, 0, k.b[0], k.b[0], k.b[0]] : [0, 0, ...k.b], xa: TAM[2], m: null, cho: 0});
  }
  for (const q of D.cay) // cỏ, bụi: trồng một lần, nhẹ nên khỏi thả
    if (q.o) P.push({cay: q, c: {x: q.o[0] + D.coO / 2, y: 0, z: q.o[1] + D.coO / 2}, r: D.coO * .71, q: [q.p], xa: q.xa, m: null, cho: 0});
  const {toi = Infinity, dat = Infinity} = san.khu || {};
  // khu đấu: mọi khối trong vòng được đi lại nạp một lần lúc còn màn tải rồi giữ luôn, giữa trận không nạp gì thêm nên không khựng
  const {giu} = san.khu || {}, coDinh = giu ? new Set(P.filter(e => Math.hypot(e.c.x - giu.x, e.c.z - giu.z) - e.r < giu.r)) : null;
  const tam = e => coDinh ? coDinh.has(e) ? 1e9 : -1e9 : Math.min(e.k?.f & 8 ? dat : toi, tamThay(e));
  const tamThay = e => e.cay || e.k.f & 8 ? e.xa : e.xa > 1e8 ? XA + LEN * Math.max(0, py - e.c.y) : e.xa * he;
  const can = new Map(); // tệp → còn mấy khối phải đọc từ nó
  const docXong = e => {
    const t = tepCua(e.q[0]), n = can.get(t) - 1;
    can.set(t, n);
    if (!(n > 0)) boTho(can);
  };
  const cach = (e, x, z) => Math.max(0, Math.hypot(e.c.x - x, e.c.z - z) - e.r);

  const nap = async e => {
    const {k, q} = e, [i, co, nv, ni] = q;
    e.cho = 1;
    dang++;
    if (e.cay) {
      try {
        napCay(DP, e.cay.ty, e.cay.n, await phan(i), D.bang);
        e.m = 1;
        e.hong = 0;
      } catch (er) {
        e.hong = performance.now() + 3000;
        console.warn(er);
      }
      e.cho = 0;
      dang--;
      docXong(e);
      return;
    }
    try {
      const [b, m] = await Promise.all([phan(i), giuVL(k.v)]);
      const a = docLuoi(b, co, nv, ni);
      if (SUC > 1 && e.moc && q === k.B)
        catNho(a, k.b[0]);
      const g = new T.BufferGeometry(), them = (t, s, chuan) => a[t] && g.setAttribute(t, new T.BufferAttribute(a[t], s, chuan));
      them('position', 3);
      them('normal', 4, true);
      them('uv', 2);
      them('color', 4, true);
      them('aL', 4);
      if (a.index) g.setIndex(new T.BufferAttribute(a.index, 1));
      for (const t of [...Object.values(g.attributes), g.index]) t?.onUpload(thaMang);
      const lam = (g, q) => { // q: cả khối, hoặc một ô đã chẻ
        const {c, r} = q;
        g.boundingSphere = new T.Sphere(new T.Vector3(c.x, c.y, c.z), r + .1);
        const l = new (e.moc ? T.Mesh : T.LineSegments)(g, m);
        l.castShadow = !!(k.f & 1);
        l.receiveShadow = !!(k.f & 2);
        l.renderOrder = k.ro || 0;
        l.matrixAutoUpdate = l.matrixWorldAutoUpdate = false;
        // khối ngoài tầm nhìn vẫn cho qua khâu vẽ một lần, để lên card đồ họa rồi bỏ bản trong máy
        q.len = l.frustumCulled = false;
        (g.index || g.attributes.position).onUpload(daLen(q, l));
        q.m = l;
        scene.add(l);
        return q;
      };
      const {o} = san.khu || {}, co_ = q === k.A ? o?.[0] : o?.[1];
      if (co_ && e.moc && a.index && a.index.length > 6000 && e.r > co_ * .75)
        e.o = che(a, e.moc.map(n => Math.min(n, a.index.length)), co_, san.khu.trong).map(({index, moc, c, r}) => {
          const u = new T.BufferGeometry();
          for (const t in g.attributes) u.setAttribute(t, g.attributes[t]);
          u.setIndex(new T.BufferAttribute(index, 1));
          return lam(u, {k, moc, c, r});
        });
      if (e.o) e.m = {geometry: g};
      else lam(g, e);
      hien(e, cach(e, px, pz) / he);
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
    docXong(e);
  };
  const bo = e => {
    for (const q of e.o || [e]) {
      scene.remove(q.m);
      q.m.geometry.dispose();
    }
    e.o = null;
    e.m = null;
    KQ.splice(KQ.indexOf(e), 1);
    thaVL(e.k.v);
  };
  const hien = (e, d, that = d * he) => {
    if (e.o) {
      for (const q of e.o) hien(q, cach(q, px_, pz_) / he);
      return;
    }
    if (e.k.f & 8 && that > KQL.xaDat) { // đất ở xa đã có tấm thưa của region/far-view.js
      e.m.visible = false;
      return;
    }
    if (!e.moc) {
      e.m.visible = d < 130 || !e.len;
      return;
    }
    let t = 4;
    while (t > 0 && d > TAM[t]) t--;
    const n = e.moc[t];
    e.m.visible = n > 0 || !e.len;
    if (e.m.visible) e.m.geometry.setDrawRange(0, n);
  };
  // xem lại phải nạp gì, thả gì
  const xep = ({x, y, z}) => {
    px = x;
    py = y;
    pz = z;
    heNap = he;
    choNap = [];
    for (const e of P) {
      const d = cach(e, x, z), xa = tam(e) + DU;
      if (e.m) d > xa + THA && !e.cay && bo(e);
      else if (d < xa && !e.cho) choNap.push([d + (e.xa > 1e8 ? 0 : -DU), e]);
    }
    choNap.sort((a, b) => b[0] - a[0]);
    can.clear();
    for (const e of P.filter(e => e.cho).concat(choNap.map(q => q[1]))) can.set(tepCua(e.q[0]), (can.get(tepCua(e.q[0])) || 0) + 1);
    boTho(can);
  };
  const chay = n => {
    const t = performance.now();
    while (dang < n && choNap.length) {
      const e = choNap.pop()[1];
      if (!e.m && !e.cho && !(e.hong > t)) nap(e);
    }
  };
  const cap = p => {
    if (Math.hypot(p.x - px, p.y - py, p.z - pz) > 25 || he != heNap) xep(p);
    else if (!choNap.length && !dang && P.some(e => e.hong && e.hong < performance.now())) { for (const e of P) e.hong = 0; px = 1e9; }
    px_ = p.x;
    pz_ = p.z;
    chay(MO);
    if (doi && !dang) { doi = 0; R.shadowMap.needsUpdate = true; }
    for (const e of KQ) hien(e, cach(e, p.x, p.z) / he);
  };
  // Mỗi kiểu vật liệu một tam giác tí hon để card đồ họa biên dịch hết từ lúc còn màn tải.
  // Không có nó thì tới khu nào gặp kiểu mới, game đứng hình một nhịp ở đó. Trả về hàm dọn.
  const mauThu = () => {
    const G = new T.Group(), co = new Set();
    for (const {k, q, moc} of P) {
      if (!k) continue;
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
  const KQL = {
    xaDat: Infinity,
    KQ, cap, mauThu,
    // chờ xong mọi thứ trong vòng `xa` mét quanh điểm p
    async cho(p, xa) {
      xep(p);
      while (choNap.some(q => q[0] < xa) || dang) {
        const L = choNap;
        choNap = L.filter(q => q[0] < xa);
        const con = L.filter(q => q[0] >= xa);
        chay(MO * 2);
        choNap = [...con, ...choNap];
        await new Promise(r => setTimeout(r, 4));
      }
    },
    // Đưa mọi lưới đang có lên card ngay, kể cả lưới chưa lọt vào mắt lần nào: bản trong máy được nhả, tới lúc nhìn thấy cũng không khựng.
    // Vẽ thử vào một ô 1 điểm ảnh, mỗi lưới đúng một tam giác.
    lenCard(cam) {
      const S = new T.Scene(), rt = new T.WebGLRenderTarget(1, 1), cu = R.getRenderTarget(), L = KQ.flatMap(e => e.o || (e.cay ? [] : [e])).filter(e => e.m?.isMesh);
      S.overrideMaterial = new T.MeshBasicMaterial();
      const giu = L.map(({m: {geometry: {drawRange: d}, visible}}) => [d.start, d.count, visible]);
      for (const {m} of L) { m.geometry.setDrawRange(0, 3); m.visible = true; m.frustumCulled = false; }
      S.children = L.map(e => e.m);
      const bong = R.shadowMap.enabled;
      R.shadowMap.enabled = false;
      R.setRenderTarget(rt);
      R.render(S, cam);
      R.setRenderTarget(cu);
      R.shadowMap.enabled = bong;
      S.children = [];
      L.forEach(({m}, i) => { const [a, n, v] = giu[i]; m.geometry.setDrawRange(a, n); m.visible = v; m.frustumCulled = true; });
      S.overrideMaterial.dispose();
      rt.dispose();
      if (coDinh) san.boHet(); // khu đấu đã nạp trọn, không ai đọc tệp gốc nữa
    },
    get con() { return choNap.length + dang; },
    set he(v) { he = v; },
    get he() { return he; },
    get tho() { return san.dangGiu(); }, // tệp thô còn giữ trong bộ nhớ
    bao: {khoi: P.length, vl: D.vl.length}
  };
  window.DGC = KQL; // cho công cụ đo
  return KQL;
}
