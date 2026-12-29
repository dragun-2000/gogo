// Ghi xã đã dựng xong ra tệp. Chỉ tools/bake-village.mjs dùng: gói này được cài vào trang trước khi game chạy,
// game gọi `XUAT` ở mesh-packing.js, ground-map.js, mesh-tools.js và race/core/start.js. Trang của người chơi không có tệp này.
import {CO, Ghi, LUOI, ghiLuoi, mauCay, nen, soCay} from './coding.js';

const VUNG = 800; // mỗi tệp chứa lưới của một ô vuông cạnh chừng này mét
const LON = 500; // khối có bán kính lớn hơn thì vào tệp chung
const HAI = 2; // tầng 0, 1 thấy từ xa; từ tầng 2 trở đi chỉ thấy quanh chỗ đứng

const THAM = ['roughness', 'metalness', 'emissiveIntensity', 'envMapIntensity', 'side', 'shadowSide', 'transparent', 'opacity', 'alphaTest', 'alphaToCoverage',
  'depthWrite', 'depthTest', 'blending', 'vertexColors', 'flatShading', 'toneMapped', 'fog', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits',
  'bumpScale', 'premultipliedAlpha', 'forceSinglePass', 'linewidth', 'rotation', 'sizeAttenuation', 'colorWrite'];
const ANH = ['map', 'normalMap', 'alphaMap', 'bumpMap', 'emissiveMap', 'roughnessMap', 'metalnessMap', 'aoMap'];
const KIEU_ANH = ['wrapS', 'wrapT', 'rotation', 'anisotropy', 'colorSpace', 'flipY', 'minFilter', 'magFilter', 'generateMipmaps', 'channel'];

const X = window.XUAT = {nen: []};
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
  const themAnh = (t, q) => {
    if (!soAnh.has(t.source)) {
      const im = t.image, k = san.get(t.source);
      if (k) soAnh.set(t.source, k);
      else {
        if (!im?.width || im.data) loi('ảnh lạ ' + im?.width + ' ' + !!im?.data);
        soAnh.set(t.source, anh.length);
        anh.push({w: im.width, h: im.height, b: webp(im, im.width, im.height, q)});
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
      const goc = new m.constructor(), r = {t: m.type, p: {}}, dat = String(m.customProgramCacheKey()).startsWith('dat'); // đất pha cỏ theo màu ảnh, lệch một chút là đồi đất thành đồi cỏ: ghi nguyên
      for (const k of THAM) if (m[k] !== undefined && m[k] !== goc[k]) r.p[k] = m[k];
      for (const k of ['color', 'emissive']) if (m[k] && !m[k].equals(goc[k])) r[k] = m[k].toArray();
      if (m.normalScale && (m.normalScale.x != 1 || m.normalScale.y != 1)) r.ns = m.normalScale.toArray();
      for (const k in m) if (m[k]?.isTexture) ANH.includes(k) ? (r.anh ??= {})[k] = ghiAnh(m[k], dat ? 1 : .9) : loi('chưa biết ghi ' + k);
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
  const phan = [], khoi = [];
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
    const g = m.geometry, o = r > LON ? 'chung' : Math.floor(c.x / VUNG) + ',' + Math.floor(c.z / VUNG), tron = v => Math.round(v * 100) / 100;
    const k = {v: ghiVL(m.material), o: [tron(c.x), tron(c.y), tron(c.z), tron(r)], f: (m.castShadow ? 1 : 0) | (m.receiveShadow ? 2 : 0) | (moc ? 0 : 4), ro: m.renderOrder || undefined};
    if (!moc) k.A = catKhoi(g, 0, g.attributes.position.count, 0, 0, 'gan' + o);
    else {
      let v = 0;
      const giua = moc[HAI - 1], I = g.index.array;
      for (let i = 0; i < giua; i++) if (I[i] >= v) v = I[i] + 1;
      if (giua) { k.A = catKhoi(g, 0, v, 0, giua, 'xa' + o); k.a = moc.slice(0, HAI); }
      if (moc[4] > giua) { k.B = catKhoi(g, v, g.attributes.position.count, giua, moc[4], 'gan' + o); k.b = moc.slice(HAI).map(n => n - giua); }
    }
    khoi.push(k);
  }

  // ---- vật còn lại: cỏ rẽ, guồng nước, sương
  const cay = [], cayIM = new Set([...window.DBG.IM.values()].map(e => e.o));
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
  for (const o of truoc) if (o.parent === scene && !daGoi.has(o) && !cayIM.has(o) && o !== DP.sky && !o.isLight && !(o.isObject3D && o.type == 'Object3D')) vat.push(nut(o));

  // ---- cây
  const bang = [], soMau = new Map();
  for (const ty in DS) {
    const d = DS[ty], n = d.n, w = new Ghi(), hs = new Uint8Array(n), h2 = new Uint8Array(n), mau = new Uint8Array(n), s = new Float64Array(n);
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
    for (const f of [i => d.x[i], i => d.z[i], i => d.m[i * 16 + 13], i => d.m[i * 16 + 5], i => s[i]]) w.so(i => Math.round(f(i) * 256), n);
    for (const a of [hs, h2, Uint8Array.from({length: n}, (_, i) => d.v[i]), mau]) w.byte(a);
    phan.push({tep: 'cay', b: w.xong()});
    cay.push({ty, n, p: phan.length - 1});
  }

  // ---- mặt đất để đi lại
  const dat = X.nen.map(({M, ...q}) => {
    const w = new Ghi(), co = Uint8Array.from(M, m => m ? 1 : 0);
    w.tho(co);
    for (const m of M) if (m) { w.so(i => Math.round(m.san[i] * LUOI / 4), m.san.length, 32); w.byte(m.co, 32); }
    phan.push({tep: 'dat', b: w.xong()});
    return {...q, n: M.length, p: phan.length - 1};
  });

  if (X.da) X.da = ghiAnh(X.da);
  const lopM = MAU.map(b => webp(b, 512, 512, .88)), lopG = GO.map(b => webp(b, 512, 512, .92));
  const tron = v => v.toArray().map(q => Math.round(q * 1e4) / 1e4);
  const tron2 = v => Math.round(v);
  const dau = {
    mat: [tron2(game.cam.position.x), tron2(game.cam.position.z)], // máy quay lúc vừa vào xã
    vl, khoi, vat, cay, bang, dat, da: X.da,
    anh: anh.map(({w, h}) => [w, h]), lop: [lopM.length, lopG.length],
    nha: game.D.b.filter(b => b.dungSau),
    cho: game.CHO.map(({p, n, ...q}) => ({...q, p: tron(p), n: tron(n)})), songH: c2.songH
  };
  X.tep = (async () => { // {tên: các mảnh nối nhau}; `dau` giữ chỗ của từng mảnh
    const tep = {}, them = (ten, b) => { const f = tep[ten] ??= {L: [], n: 0}; f.L.push(b); f.n += b.length; return [f.n - b.length, b.length]; };
    const ten = [];
    dau.phan = [];
    for (const {tep: t, b} of phan) {
      const [i, n] = them(t, await nen(b));
      if (!ten.includes(t)) ten.push(t);
      dau.phan.push([ten.indexOf(t), i, n]);
    }
    dau.ten = ten;
    // ảnh nặng để tệp riêng, tới gần chỗ dùng nó mới tải
    dau.oAnh = anh.map((a, i) => a.b.length > 3e5 ? [...them('anhto' + i, a.b), 'anhto' + i] : them('anh', a.b));
    dau.oLop = [...lopM, ...lopG].map(b => them('lop', b));
    them('dau', await nen(new TextEncoder().encode(JSON.stringify(dau))));
    X.lay = async t => b64(new Blob(tep[t].L));
    return Object.keys(tep);
  })();
};
