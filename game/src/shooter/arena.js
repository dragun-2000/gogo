// Khu đấu nhìn bằng số: đổi toạ độ 3D ra (mét dọc đường, lệch ngang), chỗ nào đứng được, đạn có bay lọt không,
// và "trường dẫn đường" cho máy: mỗi ô 1 m ghi còn bao nhiêu bước nữa tới đích, tính một lần rồi dùng lại.
import {KHU_DAU} from '../data/tracks.js';

export const BK = .32; // bề ngang người
const M0 = KHU_DAU[0] + 26, M1 = KHU_DAU[1] - 20, T_MAY = 13; // vùng máy đi lại; người thì rộng hơn
export const T_NGUOI = 26;

export function khuDau({P, nen}) {
  const G = [];
  for (let m = KHU_DAU[0]; m <= KHU_DAU[1]; m++) {
    const c = P(m, 0), a = P(m - 1, 0), b = P(m + 1, 0), l = Math.hypot(b.x - a.x, b.z - a.z), s = P(m, 1);
    const k = Math.hypot(s.x - c.x, s.z - c.z);
    G.push({x: c.x, z: c.z, dx: (b.x - a.x) / l, dz: (b.z - a.z) / l, sx: (s.x - c.x) / k, sz: (s.z - c.z) / k});
  }
  // vị trí 3D -> trên đường; `goi` là mét lần trước, có thì tìm quanh đó
  const doi = (x, z, goi) => {
    let i = goi == null ? -1 : Math.round(goi) - KHU_DAU[0];
    if (i < 0) {
      let gan = 1e9;
      for (let k = 0; k < G.length; k += 4) {
        const d = (G[k].x - x) ** 2 + (G[k].z - z) ** 2;
        if (d < gan) { gan = d; i = k; }
      }
    }
    let d = 0;
    for (let n = 0; n < 6; n++) {
      i = Math.max(0, Math.min(G.length - 1, i));
      const g = G[i];
      d = (x - g.x) * g.dx + (z - g.z) * g.dz;
      if (Math.abs(d) < .7)
        break;
      i += Math.round(d);
    }
    i = Math.max(0, Math.min(G.length - 1, i));
    const g = G[i];
    return {m: KHU_DAU[0] + i + d, t: (x - g.x) * g.sx + (z - g.z) * g.sz};
  };
  const huong = m => { // góc quay để nhìn theo chiều mét tăng
    const g = G[Math.max(0, Math.min(G.length - 1, Math.round(m) - KHU_DAU[0]))];
    return Math.atan2(g.dx, g.dz);
  };
  const dung = (x, z) => !nen.chan(x, z) && !nen.chan(x + BK, z) && !nen.chan(x - BK, z) && !nen.chan(x, z + BK) && !nen.chan(x, z - BK);

  /* Tia thẳng từ (x,y,z) theo hướng đơn vị (a,b,c): đi được bao xa thì chạm đất, tường, vật chắn.
     Ô nửa mét nên sai số chừng nửa mét, bù lại mỗi viên đạn chỉ tốn vài trăm phép tra. */
  const lot = (x, y, z) => {
    const g = nen.cao(x, z);
    if (g == null)
      return true;
    const h = y - g;
    if (h < 0)
      return false;
    if (!nen.chan(x, z))
      return true;
    const d = nen.dinh(x, z);
    return d == 0 ? h > 3.2 : d > 2.2 ? h > 5 : h > d; // 0: thân cây; trên 2,2 m: tường nhà
  };
  const tia = (x, y, z, a, b, c, xa, dau = 0) => {
    for (let s = dau; s < xa; s += .35)
      if (!lot(x + a * s, y + b * s, z + c * s)) {
        for (let k = 0; k < 4 && s > dau; k++, s -= .08) // lùi lại cho sát mặt
          if (lot(x + a * s, y + b * s, z + c * s))
            break;
        return s;
      }
    return xa;
  };
  const thay = (p, q) => { // p nhìn thấy q không
    const a = q.x - p.x, b = q.y - p.y, c = q.z - p.z, l = Math.hypot(a, b, c);
    return l < .5 || tia(p.x, p.y, p.z, a / l, b / l, c / l, l, .3) >= l - .4;
  };

  // lưới cho máy tìm đường
  const NM = M1 - M0 + 1, NT = T_MAY * 2 + 1, di = new Uint8Array(NM * NT), OX = new Float32Array(NM * NT), OZ = new Float32Array(NM * NT);
  for (let i = 0; i < NM; i++)
    for (let j = 0; j < NT; j++) {
      const p = P(M0 + i, j - T_MAY), k = i * NT + j;
      OX[k] = p.x;
      OZ[k] = p.z;
      const c = nen.cao(p.x, p.z);
      di[k] = c != null && Math.abs(c - p.y) < 1.2 && dung(p.x, p.z) ? 1 : 0;
    }
  const o = (m, t) => Math.max(0, Math.min(NM - 1, Math.round(m) - M0)) * NT + Math.max(0, Math.min(NT - 1, Math.round(t) + T_MAY));
  const gan = k => { // ô đứng được gần nhất
    if (di[k])
      return k;
    const i0 = k / NT | 0, j0 = k % NT;
    for (let r = 1; r < 14; r++)
      for (let i = Math.max(0, i0 - r); i <= Math.min(NM - 1, i0 + r); i++)
        for (let j = Math.max(0, j0 - r); j <= Math.min(NT - 1, j0 + r); j++)
          if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) == r && di[i * NT + j])
            return i * NT + j;
    return k;
  };
  const thang = (x, z, u, v) => { // đi thẳng được không
    const l = Math.hypot(u - x, v - z), n = Math.ceil(l / .25);
    for (let s = 1; s <= n; s++)
      if (!dung(x + (u - x) * s / n, z + (v - z) * s / n))
        return false;
    return true;
  };
  // hai ô kề nhau đều trống vẫn có thể vướng vật mỏng ở giữa: ghi sẵn lối nào thông. 1: sang phải, 2: tới trước
  const noi = new Uint8Array(NM * NT);
  for (let k = 0; k < noi.length; k++)
    if (di[k])
      noi[k] = (k % NT < NT - 1 && di[k + 1] && thang(OX[k], OZ[k], OX[k + 1], OZ[k + 1]) ? 1 : 0) | (k + NT < di.length && di[k + NT] && thang(OX[k], OZ[k], OX[k + NT], OZ[k + NT]) ? 2 : 0);
  const ke = [0, 0, 0, 0];
  const quanh = k => {
    ke[0] = k >= NT && noi[k - NT] & 2 ? k - NT : -1;
    ke[1] = noi[k] & 2 ? k + NT : -1;
    ke[2] = k % NT && noi[k - 1] & 1 ? k - 1 : -1;
    ke[3] = noi[k] & 1 ? k + 1 : -1;
    return ke;
  };
  // bỏ những ô bị bít kín, không ra được mặt đường
  {
    const toi = new Uint8Array(di.length), L = [];
    for (let i = 0; i < NM && !L.length; i++)
      if (di[i * NT + T_MAY])
        L.push(i * NT + T_MAY);
    toi[L[0]] = 1;
    while (L.length)
      for (const n of quanh(L.pop()))
        if (n >= 0 && !toi[n]) {
          toi[n] = 1;
          L.push(n);
        }
    di.set(toi);
  }
  const kho = new Map(), hang = new Int32Array(NM * NT);
  const truong = k => {
    if (kho.has(k))
      return kho.get(k);
    if (kho.size > 60)
      kho.delete(kho.keys().next().value);
    const F = new Int16Array(NM * NT).fill(32000);
    let a = 0, b = 0;
    F[hang[b++] = k] = 0;
    while (a < b) {
      const q = hang[a++], d = F[q] + 1;
      for (const n of quanh(q))
        if (n >= 0 && F[n] > d) {
          F[n] = d;
          hang[b++] = n;
        }
    }
    kho.set(k, F);
    return F;
  };
  // Đứng ở (x,z) muốn tới (m,t): nên bước về điểm nào. Trả về [x, z, số bước còn lại]
  const dan = (x, z, md, td) => {
    const p = doi(x, z), dich = gan(o(md, td)), F = truong(dich);
    const goc = gan(o(p.m, p.t));
    let k = goc, tot = k;
    for (let n = 0; n < 9; n++) {
      let q = k;
      for (const e of quanh(k))
        if (e >= 0 && F[e] < F[q])
          q = e;
      if (q == k)
        break;
      k = q;
      if (thang(x, z, OX[k], OZ[k]))
        tot = k;
    }
    return [OX[tot], OZ[tot], F[goc]];
  };
  const cho = (m, t) => { const k = gan(o(m, t)); return {x: OX[k], z: OZ[k]}; };
  return {doi, huong, dung, tia, thay, thang, dan, cho, nen, o, di, gan, truong, NT, NM};
}
