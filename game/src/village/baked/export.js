// Ghi xã đã dựng xong ra tệp. Chỉ tools/bake-village.mjs dùng: gói này được cài vào trang trước khi game chạy,
// game gọi `XUAT` ở mesh-packing.js, ground-map.js, mesh-tools.js và race/core/start.js. Trang của người chơi không có tệp này.
import {CAY, CO, DAT, Ghi, ghiLuoi, mauCay, soCay} from './coding.js';
import {TAM} from '../town-center.js';

const VUNG = {nen: 1200, xa: 400, gan: 300, co: 300, anh: 800}; // mỗi tệp chứa một ô vuông cạnh chừng này mét
const XA_CAY = 1000; // loại cây còn thấy từ xa hơn mức này thì nạp cả xã một lần
const LON = 500; // khối có bán kính lớn hơn thì vào tệp chung
const HAI = 2; // tầng 0, 1 thấy từ xa; từ tầng 2 trở đi chỉ thấy quanh chỗ đứng

const THAM = ['roughness', 'metalness', 'emissiveIntensity', 'envMapIntensity', 'side', 'shadowSide', 'transparent', 'opacity', 'alphaTest', 'alphaToCoverage',
  'depthWrite', 'depthTest', 'blending', 'vertexColors', 'flatShading', 'toneMapped', 'fog', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits',
  'bumpScale', 'premultipliedAlpha', 'forceSinglePass', 'linewidth', 'rotation', 'sizeAttenuation', 'colorWrite'];
const ANH = ['map', 'normalMap', 'alphaMap', 'bumpMap', 'emissiveMap', 'roughnessMap', 'metalnessMap', 'aoMap'];
const KIEU_ANH = ['wrapS', 'wrapT', 'rotation', 'anisotropy', 'colorSpace', 'flipY', 'minFilter', 'magFilter', 'generateMipmaps', 'channel'];

const X = window.XUAT = {nen: []};
const o_ = (loai, x, z) => loai + Math.floor(x / VUNG[loai]) + ',' + Math.floor(z / VUNG[loai]);
const loi = s => { throw Error('Dựng sẵn: ' + s); };
const b64 = async b => {
  const u = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(new Blob([b])); });
  return u.slice(u.indexOf(',') + 1);
};

X.khoi = ({KQ, MAU, GO, scene, truoc, DS, INS}) => {
  MAU[0].length == 512 * 512 * 4 || loi('phải dựng ở mức đẹp nhất (SUC = 0)');
  const {game} = X, {DP, thacMay} = game, c2 = thacMay.c2;
  // ---- ảnh và vật liệu
  const anh = [], soAnh = new Map(), vl = [], soVL = new Map();
  const san = new Map(); // ảnh game tự vẽ được lúc chạy, khỏi ghi
  for (const k of ['ngoi', 'cuon', 'nhua', 'buiD', 'datL', 'btong', 'co1', 'dat', 'rungX', 'duaM', 'chuoiM'])
    for (const v of ['map', 'normalMap'])
      if (DP[k]?.[v]) san.set(DP[k][v].source, [k, v]);
  const webp = (im, W, H, q) => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    if (im instanceof Uint8Array) x.putImageData(new ImageData(Uint8ClampedArray.from(im, (v, i) => i % 4 == 3 ? 255 : v), W, H), 0, 0);
    else x.drawImage(im, 0, 0);
    const u = c.toDataURL('image/webp', q);
    u.startsWith('data:image/webp') || loi('không ghi được webp');
    return Uint8Array.from(atob(u.slice(u.indexOf(',') + 1)), s => s.charCodeAt(0));
  };
  // Ảnh đất: đất pha cỏ theo màu ảnh, lệch một chút là đồi đất thành đồi cỏ.
  // Ảnh êm thì webp giữ được màu; ảnh lấm tấm thì phải ghi nguyên, chỉ làm tròn màu theo bậc 4.
  const anhDat = (im, W, H) => {
    const c = document.createElement('canvas'), x = (c.width = W, c.height = H, c.getContext('2d', {willReadFrequently: true}));
    x.drawImage(im, 0, 0);
    const a = x.getImageData(0, 0, W, H), d = a.data;
    let e = 0;
    for (let i = 0; i < d.length; i++) if (i % 4 < 3 && i > 3) e += Math.abs(d[i] - d[i - 4]);
    if (e / d.length < 4) return webp(im, W, H, .97);
    for (let i = 0; i < d.length; i++) if (i % 4 < 3) d[i] = Math.min(255, Math.round(d[i] / 4) * 4);
    x.putImageData(a, 0, 0);
    return webp(c, W, H, 1);
  };
  const themAnh = (t, q) => {
    if (!soAnh.has(t.source)) {
      const im = t.image, k = san.get(t.source);
      if (k) soAnh.set(t.source, k);
      else {
        if (!im?.width || im.data) loi('ảnh lạ ' + im?.width + ' ' + !!im?.data);
        soAnh.set(t.source, anh.length);
        anh.push({w: im.width, h: im.height, b: q ? webp(im, im.width, im.height, q) : anhDat(im, im.width, im.height)});
      }
    }
    return soAnh.get(t.source);
  };
  const ghiAnh = (t, q = .9) => {
    const r = {a: themAnh(t, q), p: {}}, goc = new t.constructor(t.image?.data ? null : t.image);
    for (const k of KIEU_ANH) if (t[k] !== goc[k] || t.image?.data) r.p[k] = t[k];
    if (t.repeat.x != 1 || t.repeat.y != 1) r.r = t.repeat.toArray();
    if (t.offset.x || t.offset.y) r.o = t.offset.toArray();
    if (t === c2.botT) r.ten = 'bot';
    if (t === c2.songT) r.ten = 'song';
    return r;
  };
  const chung = Object.getPrototypeOf(Object.getPrototypeOf(KQ[0].m.material));
  const ghiVL = m => {
    if (!soVL.has(m)) {
      const goc = new m.constructor(), r = {t: m.type, p: {}}, dat = String(m.customProgramCacheKey()).startsWith('dat');
      for (const k of THAM) if (m[k] !== undefined && m[k] !== goc[k]) r.p[k] = m[k];
      for (const k of ['color', 'emissive']) if (m[k] && !m[k].equals(goc[k])) r[k] = m[k].toArray();
      if (m.normalScale && (m.normalScale.x != 1 || m.normalScale.y != 1)) r.ns = m.normalScale.toArray();
      for (const k in m) if (m[k]?.isTexture) ANH.includes(k) ? (r.anh ??= {})[k] = ghiAnh(m[k], dat ? 0 : .82) : loi('chưa biết ghi ' + k);
      const co = m.onBeforeCompile !== chung.onBeforeCompile;
      if (co) {
        if (m.customProgramCacheKey === chung.customProgramCacheKey) loi('vật liệu có mã riêng mà không có tên');
        r.k = m.customProgramCacheKey();
      }
      soVL.set(m, vl.length);
      vl.push(r);
    }
    return soVL.get(m);
  };

  // ---- khối lưới: phần xa (A) và phần gần (B)
  const phan = [], khoi = [], noiDung = []; // noiDung: từng ảnh được dùng ở những ô nào
  const catKhoi = (g, v0, v1, i0, i1, tep) => {
    const d = {}, c = k => g.attributes[k] && g.attributes[k].array.slice(v0 * g.attributes[k].itemSize, v1 * g.attributes[k].itemSize);
    let co = 0;
    for (const k of ['position', 'normal', 'uv', 'color', 'aL']) if (g.attributes[k]) { d[k] = c(k); co |= CO[k] || 0; }
    for (const k in g.attributes) if (!(k in d)) loi('thuộc tính lạ ' + k);
    if (g.index) { d.index = g.index.array.slice(i0, i1); co |= CO.index; }
    phan.push({tep, b: ghiLuoi(d, v0)});
    return [phan.length - 1, co, v1 - v0, i1 - i0];
  };
  for (const {m, c, r, moc} of KQ) {
    const g = m.geometry, tron = v => Math.round(v * 100) / 100;
    // món gần: khối rộng để tệp riêng, không thì đứng ở rìa nó phải tải cả ô
    const o = loai => r > LON ? loai + 'chung' : o_(loai, c.x, c.z) + (loai != 'gan' || r < 60 ? '' : r < 150 ? 'v' : 'r' + Math.round(r / 100));
    const k = {v: ghiVL(m.material), o: [tron(c.x), tron(c.y), tron(c.z), tron(r)], f: (m.castShadow ? 1 : 0) | (m.receiveShadow ? 2 : 0) | (moc ? 0 : 4), ro: m.renderOrder || undefined};
    if (moc && String(m.material.customProgramCacheKey()).startsWith('dat')) k.f |= 8; // mặt đất, đồi núi: bỏ đi thì chân trời thủng
    if (!moc) k.A = catKhoi(g, 0, g.attributes.position.count, 0, 0, o('gan'));
    else {
      let v = 0;
      const giua = moc[HAI - 1], I = g.index.array;
      for (let i = 0; i < giua; i++) if (I[i] >= v) v = I[i] + 1;
      if (giua) { k.A = catKhoi(g, 0, v, 0, giua, o(k.f & 8 ? 'nen' : 'xa')); k.a = moc.slice(0, HAI); }
      if (moc[4] > giua) { k.B = catKhoi(g, v, g.attributes.position.count, giua, moc[4], o('gan')); k.b = moc.slice(HAI).map(n => n - giua); }
    }
    khoi.push(k);
    for (const q of Object.values(vl[k.v].anh || {})) if (typeof q.a == 'number') (noiDung[q.a] ??= new Set()).add(r > LON ? 'anh' : o_('anh', c.x, c.z));
  }

  // ---- vật còn lại: cỏ rẽ, guồng nước, sương
  const cay = [], {TY} = window.DBG, cayIM = new Set([...window.DBG.IM.values()].map(e => e.o));
  const nut = o => {
    o.updateMatrix();
    const r = {m: o.matrix.toArray(), f: (o.castShadow ? 1 : 0) | (o.receiveShadow ? 2 : 0), c: []};
    if (o === game.tranh[0]) r.ten = 'guong';
    if (o === game.tranh[0]?.w) r.ten = 'quay';
    if (o.isSprite) { r.k = 'sprite'; r.v = ghiVL(o.material); }
    else if (o.isMesh) {
      const g = o.geometry;
      r.k = 'luoi';
      r.v = ghiVL(o.material);
      const L = [];
      for (const k in g.attributes) { const a = g.attributes[k]; a.isInterleavedBufferAttribute && loi('lưới đan xen'); L.push([k, a.array.constructor.name, a.itemSize, a.normalized, a.array.length, a.array]); }
      if (g.index) L.push(['', g.index.array.constructor.name, 1, false, g.index.array.length, g.index.array]);
      if (o.isInstancedMesh) {
        r.n = o.count;
        L.push(['*m', 'Float32Array', 16, false, o.count * 16, o.instanceMatrix.array.slice(0, o.count * 16)]);
        if (o.instanceColor) L.push(['*c', 'Float32Array', 3, false, o.count * 3, o.instanceColor.array.slice(0, o.count * 3)]);
      }
      const w = new Ghi();
      r.L = L.map(q => { const {buffer, byteOffset, byteLength} = q.pop(); w.tho(new Uint8Array(buffer, byteOffset, byteLength).slice()); return q; });
      phan.push({tep: 'vat', b: w.xong()});
      r.p = phan.length - 1;
      if (o.userData.far) r.far = o.userData.far;
      if (INS.includes(o)) r.ins = 1;
    } else if (!o.isGroup) loi('vật lạ ' + o.type);
    for (const q of o.children) r.c.push(nut(q));
    return r;
  };
  const daGoi = new Set(KQ.map(k => k.m)), vat = [];
  const nKhoi = vl.length; // vật liệu của lưới nhà cửa; từ đây trở đi là của vật luôn có mặt
  for (const o of truoc) if (o.parent === scene && !daGoi.has(o) && !cayIM.has(o) && o !== DP.sky && !o.isLight && !(o.isObject3D && o.type == 'Object3D')) vat.push(nut(o));

  // ---- cây
  const bang = [], soMau = new Map();
  for (const ty in DS) {
    const d = DS[ty], n = d.n, hs = new Uint8Array(n), h2 = new Uint8Array(n), mau = new Uint8Array(n), s = new Float64Array(n);
    d.bo?.length && loi('có cây đã bỏ');
    for (let i = 0; i < n; i++) {
      const [a, b] = soCay(d.x[i], d.z[i]), c = mauCay(a, b), q = [0, 1, 2].map(k => d.c[i * 3 + k]);
      hs[i] = a * 256;
      h2[i] = b * 256;
      s[i] = Math.hypot(d.m[i * 16], d.m[i * 16 + 2]);
      if (q.some((v, k) => Math.abs(v - c[k]) > 1e-4)) {
        const k = q.map(v => v.toFixed(4)).join();
        if (!soMau.has(k)) { bang.push(q); soMau.set(k, bang.length); }
        mau[i] = soMau.get(k);
      }
    }
    bang.length > 255 && loi('nhiều màu cây quá');
    const O = new Map();
    for (let i = 0; i < n; i++) {
      const t = TY[ty].d.at(-1) > XA_CAY ? 'cay' : o_('co', d.x[i], d.z[i]);
      O.has(t) || O.set(t, []);
      O.get(t).push(i);
    }
    for (const [tep, I] of O) {
      const w = new Ghi();
      for (const f of [i => d.x[i], i => d.z[i], i => d.m[i * 16 + 13], i => d.m[i * 16 + 5], i => s[i]]) w.so(j => Math.round(f(I[j]) * CAY), I.length);
      for (const f of [i => hs[i] >> 4, i => h2[i] >> 4, i => d.v[i], i => mau[i]]) w.byte(Uint8Array.from(I, f));
      phan.push({tep, b: w.xong()});
      cay.push({ty, n: I.length, p: phan.length - 1, ...(tep != 'cay' && {o: tep.slice(2).split(',').map(v => +v * VUNG.co), xa: TY[ty].d.at(-1)})});
    }
  }

  // ---- mặt đất để đi lại
  const dat = X.nen.map(({M, ...q}) => {
    const w = new Ghi(), co = Uint8Array.from(M, m => m ? 1 : 0);
    w.tho(co);
    const L = M.filter(Boolean), N = 1024;
    for (const m of L) w.so(i => Math.round(m.san[i] * DAT), N, 32);
    for (const m of L) w.byte(m.co, 32);
    phan.push({tep: 'dat', b: w.xong()});
    return {...q, n: M.length, p: phan.length - 1};
  });

  // khu đấu súng (shooter/ground.js): như trên, thêm đỉnh của vật cản thấp để biết đạn bay qua được không
  let ban;
  if (X.ban) {
    const w = new Ghi(), {M, ...q} = X.ban, L = M.filter(Boolean), N = 1024, dinh = 90;
    w.tho(Uint8Array.from(M, m => m ? 1 : 0));
    for (const m of L) w.so(i => Math.round(m.san[i] * DAT), N, 32);
    for (const m of L) w.byte(m.co, 32);
    for (const m of L) w.byte(Uint8Array.from(m.dinh, v => Math.ceil(v * dinh)), 32);
    phan.push({tep: 'khudau', b: w.xong()});
    ban = {...q, n: M.length, p: phan.length - 1, dinh};
  }

  if (X.da) X.da = ghiAnh(X.da);
  const lopM = MAU.map(b => webp(b, 512, 512, .8)), lopG = GO.map(b => webp(b, 512, 512, .86));
  const tron = v => v.toArray().map(q => Math.round(q * 1e4) / 1e4);
  const tron2 = v => Math.round(v);
  const dau = {
    mat: (p => [tron2(p.x), tron2(p.y), tron2(p.z)])(game.P(TAM, 0)), // quanh chỗ người chơi vào xã
    vl, khoi, vat, cay, bang, dat, ban, da: X.da,
    anh: anh.map(({w, h}) => [w, h]), lop: [lopM.length, lopG.length],
    nha: game.D.b.filter(b => b.dungSau),
    coO: VUNG.co, cho: game.CHO.map(({p, n, ...q}) => ({...q, p: tron(p), n: tron(n)})), songH: c2.songH
  };
  X.tep = (async () => { // {tên: các mảnh nối nhau}; `dau` giữ chỗ của từng mảnh
    const tep = {}, them = (ten, b) => { const f = tep[ten] ??= {L: [], n: 0}; f.L.push(b); f.n += b.length; return [f.n - b.length, b.length]; };
    const ten = [];
    dau.phan = [];
    for (const {tep: t, b} of phan) {
      const [i, n] = them(t, b);
      if (!ten.includes(t)) ten.push(t);
      dau.phan.push([ten.indexOf(t), i, n]);
    }
    dau.ten = ten;
    // ảnh nặng để tệp riêng, ảnh chỉ một ô dùng thì để theo ô: tới gần mới tải
    const chungAnh = new Set(vl.slice(nKhoi).flatMap(q => Object.values(q.anh || {}).map(q => q.a)));
    if (X.da) chungAnh.add(X.da.a);
    dau.oAnh = anh.map((a, i) => {
      const o = [...noiDung[i] || []], t = a.b.length > 1e5 ? 'anhto' + i : o.length == 1 && !chungAnh.has(i) ? o[0] : 'anh';
      return [...them(t, a.b), ...(t != 'anh' ? [t] : [])];
    });
    dau.oLop = [...lopM, ...lopG].map(b => them('lop', b));
    them('dau', new TextEncoder().encode(JSON.stringify(dau)));
    X.lay = async t => b64(new Blob(tep[t].L));
    return Object.keys(tep);
  })();
};
