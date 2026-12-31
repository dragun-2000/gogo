// Toàn bộ địa giới xã Thạch Quảng: đất, đường, nhà luôn có sẵn; cây, cỏ, lúa, sân, tường rào chỉ dựng quanh chỗ đang đứng.
import {SUC} from '../../graphics/device.js';
import {bam, docDuLieu} from './data.js';
import {dungDat, veDat} from './ground.js';
import {nhinXa} from './far-view.js';
import {dungNha} from './houses.js';
import {NOI_XA} from './places.js';
import {venDuongXa} from './roadside.js';

const O = 120; // ô nạp dần, chia hết cho ô 40 m của graphics/plant-lod.js

export function vungXa(G, {scene, DP, D, gy, HET, R, ghep, thacMay}) {
  const V = docDuLieu(G, D, gy, ghep, thacMay), anh = veDat(V, [3072, 2048, 1024][SUC]), dat = dungDat(V, anh, {scene, DP, gy, nhe: HET.nhe || SUC}), nha = dungNha(V, {scene, DP}), ven = venDuongXa(V, O, {DP});
  const o = {V, anh, nap: 0};
  V.anh = anh;
  // lưới đứng yên: chép sang card đồ họa xong thì nhả
  for (const g of [dat, nha.G]) g?.traverse(e => {
    if (!e.geometry || e.isInstancedMesh) return;
    e.geometry.boundingSphere || e.geometry.computeBoundingSphere();
    for (const a of [...Object.values(e.geometry.attributes), e.geometry.index]) a?.onUpload(function () { this.array = null; });
  });
  V.noi = NOI_XA;

  const oNha = new Map();
  for (const h of V.nha) { const k = Math.floor(h.x / O) + ',' + Math.floor(h.y / O); oNha.has(k) || oNha.set(k, []); oNha.get(k).push(h); }

  // hai bờ sông: bụi rậm, tre, cây to mọc sát mép nước
  const oBo = new Map();
  for (const s of V.song) s.p.forEach((p, i) => {
    const a = s.p[Math.max(0, i - 1)], b = s.p[Math.min(s.p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    for (const h of [-1, 1]) for (let k = 0; k < 3; k++) {
      const r = bam(p[0], p[1], h * 3 + k), o = h * (s.wa[i] + 2.4 + r * (s.w > 20 ? 11 : 6)), d = (bam(p[1], p[0], h + k * 5) - .5) * 10, x = p[0] + (b[1] - a[1]) / l * o + (b[0] - a[0]) / l * d, y = p[1] - (b[0] - a[0]) / l * o + (b[1] - a[1]) / l * d;
      const c = Math.floor(x / O) + ',' + Math.floor(y / O);
      oBo.has(c) || oBo.set(c, []);
      oBo.get(c).push([x, y, r, s.w]);
    }
  });

  // ---- cây
  const them = (L, ty, x, y, z, h, r, c) => L.push([ty, DP.them(ty, x, z, -y, h, r, c)]);
  const trongCay = (i, j) => { // cây to, bụi tre: thấy từ xa
    const L = [], x0 = i * O, y0 = j * O;
    for (let k = 0; k < 170; k++) {
      const x = x0 + bam(i, j, k) * O, y = y0 + bam(j, i, k + .5) * O;
      if (V.trongHL(x, y, -2) || !V.trongVung(x, y, 10) || V.coGi(x, y) || V.coGi(x + 3, y) || V.coGi(x, y + 3)) continue;
      const l = V.loaiO(x, y), t = bam(x, y, 1), z = V.tam(x, y) - .2;
      const gan = V.ganDuong(x, y, 40), quanh = V.coGi(x + 14, y) | V.coGi(x - 14, y) | V.coGi(x, y + 14) | V.coGi(x, y - 14);
      const p = l === 'f' ? quanh & 2 ? .42 : .86 : l === 'b' ? .4 : l === 's' ? .3 : l === 'g' ? .12 : l === 'c' ? .025 : 0;
      if (t > p) continue;
      const u = bam(x, y, 2), vuon = quanh & 6 || gan && gan.d < 14;
      if (l === 'f' && !vuon && u < .07) them(L, 'tre', x, y, z, 8 + 3 * u * 10, 2.4);
      else { const h = vuon ? 4.5 + 4.5 * u : 6.5 + 6 * u; them(L, 'cay', x, y, z, h, h * (.32 + .14 * bam(x, y, 3))); }
    }
    for (const [x, y, r, w] of oBo.get(i + ',' + j) || []) {
      if (V.trongHL(x, y, -2) || V.coGi(x, y) & 3 || (V.ganSong(x, y, 30)?.d ?? 9) < 1.2) continue;
      const u = bam(x, y, 9), z = V.tam(x, y) - .2;
      if (u < .16) them(L, 'tre', x, y, z, 7 + 4 * r, 2.6);
      else if (u < .3) them(L, 'cay', x, y, z, 5 + 5 * r, 2.4 + 1.6 * r);
      else if (u < .86) them(L, 'bui', x, y, z, 1.6 + 2 * r, 1.6 + 1.5 * bam(x, y, 6));
    }
    return L;
  };
  const trongCo = (i, j, day) => { // cỏ, bụi, lúa, mía: chỉ quanh chân
    const L = [], x0 = i * O, y0 = j * O, n = day ? 40 : 28, b = O / n;
    for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) {
      const x = x0 + (u + bam(i + u, j + v)) * b, y = y0 + (v + bam(j + v, i + u, 2)) * b;
      if (V.trongHL(x, y, -1) || V.coGi(x, y)) continue;
      const l = V.loaiO(x, y), z = V.tam(x, y) - .05, r = bam(x, y, 4);
      if (l === 'c') {
        const t = V.thua(x, y);
        if (t.bo < 1) { if (r < .5) them(L, 'co', x, y, z, .3 + .3 * r, .9); continue; }
        if (t.k < 2) them(L, 'lua', x, y, z, .75 + .25 * r, 1.45 * b / 3, t.k ? {c: [1.35, 1.2, .6]} : {c: [.95 + .15 * t.r, 1.12, .75]});
        else if (t.k < 4) them(L, 'mia', x, y, z, t.k === 2 ? 2 + .7 * r : 1.4 + .5 * r, 1.25 * b / 3);
        else if (r < .25) them(L, 'co', x, y, z, .25 + .3 * r, .8);
      } else if (l === 'f' ? r < .3 : l !== 'w' && r < .55) {
        if (r < .035) them(L, 'bui', x, y, z, .8 + 1.2 * bam(x, y, 5), .8 + .6 * bam(x, y, 6));
        else them(L, 'co', x, y, z, .35 + .6 * bam(x, y, 5), .8 + .6 * bam(x, y, 6));
      }
    }
    return L;
  };

  // ---- nạp dần quanh (x, y)
  const CAY = new Map(), GAN = new Map();
  let cho = [], cu = '', dem = 0, moi = false;
  const boCay = L => { for (const [ty, i] of L) DP.boCay(ty, i); };
  const xoaGan = q => { boCay(q.co); for (const e of q.L) { scene.remove(e); e.geometry.dispose(); } };
  const lam = v => {
    const [k, i, j, gan] = v;
    if (gan) {
      if (GAN.has(k)) return;
      const L = [...nha.chiTiet(oNha.get(k) || []), ...ven(k)];
      for (const e of L) { e.matrixAutoUpdate = false; scene.add(e); }
      GAN.set(k, {i, j, L, co: trongCo(i, j, !HET.nhe)});
    } else if (!CAY.has(k)) CAY.set(k, {i, j, L: trongCay(i, j)});
    moi = true;
  };
  o.capNhat = (x, y, tuCao, ngay) => {
    const rC = tuCao > 1100 ? 0 : tuCao ? [760, 760, 400][SUC] : SUC > 1 ? 200 : HET.nhe ? 300 : 440, rG = tuCao > 160 ? 0 : SUC > 1 ? 60 : HET.nhe ? 100 : 165, key = [Math.floor(x / 30), Math.floor(y / 30), rC, rG].join();
    if (key !== cu) {
      cu = key;
      const xa_ = q => Math.hypot(Math.max(q.i * O - x, 0, x - (q.i + 1) * O), Math.max(q.j * O - y, 0, y - (q.j + 1) * O));
      for (const [k, q] of CAY) if (!rC || xa_(q) > rC + 130) { boCay(q.L); CAY.delete(k); moi = true; }
      for (const [k, q] of GAN) if (!rG || xa_(q) > rG + 70) { xoaGan(q); GAN.delete(k); moi = true; }
      cho = [];
      if (rC) for (let i = Math.floor((x - rC) / O); i <= Math.floor((x + rC) / O); i++) for (let j = Math.floor((y - rC) / O); j <= Math.floor((y + rC) / O); j++) {
        const k = i + ',' + j, d = xa_({i, j});
        // ô nằm trọn trong hành lang thì cảnh 1 đã có đủ
        if (V.trongHL(i * O, j * O) && V.trongHL((i + 1) * O, (j + 1) * O)) continue;
        if (d < rC && !CAY.has(k)) cho.push([k, i, j, 0, d + 40]);
        if (d < rG && !GAN.has(k)) cho.push([k, i, j, 1, d]);
      }
      cho.sort((a, b) => b[4] - a[4]);
    }
    if (ngay) while (cho.length) lam(cho.pop());
    else if (cho.length) { const t = performance.now(); do lam(cho.pop()); while (cho.length && performance.now() - t < 3); }
    o.nap = cho.length;
    if (moi && (!cho.length || ++dem % 15 === 0)) { moi = false; HET.ep = 1; R.shadowMap.needsUpdate = true; }
  };
  o.nuoc = dat.userData.troi;
  o.nhinXa = nhinXa(V, dat, nha.G, gy);
  o.tat = () => {
    for (const q of CAY.values()) boCay(q.L);
    for (const q of GAN.values()) xoaGan(q);
    CAY.clear(); GAN.clear();
    cho = []; cu = '';
    HET.ep = 1;
  };
  Object.assign(o, {dat, nhaXa: nha.G, CAY, GAN});
  return o;
}
