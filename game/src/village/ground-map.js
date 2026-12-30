// Bản đồ nền để đi lại tự do: mỗi ô nửa mét ghi độ cao mặt đất, có vật cản người, có vật cản máy quay hay không.
// Đo thẳng từ lưới của cảnh nên sửa cảnh thì không phải làm gì thêm. Phải gọi trước khi mesh-packing.js thả lưới gốc.

const O = .5; // cỡ ô, mét
const TO = 32; // số ô mỗi cạnh của một mảnh (đổi thì sửa cả >> 5 và & 31)
const BUOC = .4; // khoảng cách giữa các điểm chấm trên mặt đứng
const BAC = .55; // bước lên được bậc cao chừng này
const NGUOI_CAO = 1.7, QUAY_CAO = 4.5, MAI_CAO = 15;
const CHAN = 1, KHUAT = 2, CHE = 4; // CHE: trên đầu có mái

export function banDoNen({truoc, scene, P, gy, cay}, {a, b, rong, duong = true, buoc = 16, cau, dinh = false, them = []}) {
  // các mảnh phủ quanh đường, tra bằng bảng cho nhanh vì phải tra hàng triệu lần
  const TM = TO * O, cac = new Map();
  let i0 = 1e9, i1 = -1e9, j0 = 1e9, j1 = -1e9;
  const phu = p => {
    const I = Math.floor(p.x / TM), J = Math.floor(p.z / TM);
    cac.set(I + ',' + J, [I, J]);
    i0 = Math.min(i0, I);
    i1 = Math.max(i1, I);
    j0 = Math.min(j0, J);
    j1 = Math.max(j1, J);
  };
  for (let m = a - 10; m <= b + 10; m += 8)
    for (let t = -rong - 10; t <= rong + 10; t += 8)
      phu(P(m, t));
  for (const q of them) // {x, z}: chỗ ở ngoài tuyến P cũng cần đo, mỗi điểm phủ mảnh chứa nó
    phu(q);
  const NI = i1 - i0 + 1, NJ = j1 - j0 + 1, M = Array(NI * NJ).fill(null);
  const X0 = i0 * TM, X1 = (i1 + 1) * TM, Z0 = j0 * TM, Z1 = (j1 + 1) * TM;
  const cx0 = i0 * TO, cz0 = j0 * TO, CX = NI * TO, CZ = NJ * TO;
  // ô (i, j) tính từ góc của bảng
  const manh = (i, j) => i < 0 || j < 0 || i >= CX || j >= CZ ? null : M[(j >> 5) * NI + (i >> 5)];
  const o = (i, j) => (j & 31) * TO + (i & 31);

  // độ cao chuẩn: mặt đất đo mỗi 8 m (chỗ dốc bậc thì dày hơn: `buoc` tính bằng ô) rồi nối lại (hàm gy chậm; lưới mặt đất ở lượt 1 cho số chính xác), riêng mặt đường lấy đúng cao độ đường
  const G = buoc, NG = TO / G + 1, daDo = new Map();
  const do_ = (i, j) => {
    const k = i * 65536 + j;
    let y = daDo.get(k);
    if (y === undefined)
      daDo.set(k, y = gy(i * O, -j * O));
    return y;
  };
  for (const [I, J] of cac.values()) {
    const g = new Float32Array(NG * NG), chuan = new Float32Array(TO * TO);
    for (let j = 0; j < NG; j++)
      for (let i = 0; i < NG; i++)
        g[j * NG + i] = do_(I * TO + i * G, J * TO + j * G);
    for (let j = 0; j < TO; j++)
      for (let i = 0; i < TO; i++) {
        const x = (i + .5) / G, z = (j + .5) / G, u = x | 0, v = z | 0, p = x - u, q = z - v, k = v * NG + u;
        // sàn cầu (nếu có) cao hơn lòng suối quá một bậc nên phải nói trước, không thì người đi dưới gầm
        const c = cau ? cau((I * TO + i + .5) * O, -(J * TO + j + .5) * O) : -1e9;
        chuan[j * TO + i] = c > -1e8 ? c : (g[k] * (1 - p) + g[k + 1] * p) * (1 - q) + (g[k + NG] * (1 - p) + g[k + NG + 1] * p) * q;
      }
    M[(J - j0) * NI + I - i0] = {san: new Float32Array(TO * TO).fill(-1e9), co: new Uint8Array(TO * TO), chuan, duong: new Uint8Array(TO * TO)};
    if (dinh) // đỉnh của vật cản thấp, để biết đạn có bay qua được không (shooter/)
      M[(J - j0) * NI + I - i0].dinh = new Float32Array(TO * TO);
  }
  for (let m = a - 10; m <= b + 10 && duong; m += .35)
    for (let t = -4.9; t <= 4.9; t += .35) {
      const p = P(m, t, 0), i = Math.floor(p.x / O) - cx0, j = Math.floor(p.z / O) - cz0, q = manh(i, j);
      if (q) {
        q.chuan[o(i, j)] = p.y;
        q.duong[o(i, j)] = 1;
      }
    }

  // gom lưới đặc: bỏ lá, nước, kính, bóng
  const L = [];
  scene.updateMatrixWorld(true);
  // lưới có chạm mảnh nào không: xét hộp bao, khỏi đọc hết từng tam giác của lưới ở xa
  const cham = e => {
    if (!e.geometry.boundingBox)
      e.geometry.computeBoundingBox();
    const h = e.geometry.boundingBox.clone().applyMatrix4(e.matrixWorld);
    for (let J = Math.max(0, Math.floor(h.min.z / TM) - j0); J <= Math.min(NJ - 1, Math.floor(h.max.z / TM) - j0); J++)
      for (let I = Math.max(0, Math.floor(h.min.x / TM) - i0); I <= Math.min(NI - 1, Math.floor(h.max.x / TM) - i0); I++)
        if (M[J * NI + I])
          return true;
    return false;
  };
  const di = e => {
    if (!e.visible)
      return;
    const m = e.material;
    if (e.isMesh && !e.isInstancedMesh && !e.isSkinnedMesh && m && !Array.isArray(m) && !m.transparent && !m.alphaTest && m.visible && e.geometry.attributes.position && cham(e))
      L.push(e);
    e.children.forEach(di);
  };
  for (const e of scene.children)
    if (truoc.has(e))
      di(e);

  // Lọc một lần các tam giác chạm vùng đi lại, cả hai lượt dưới cùng dùng. 9 số một tam giác.
  let TG = new Float32Array(9 << 16), nTG = 0;
  const ghiTG = (V, A, B, C) => {
    if (nTG + 9 > TG.length) {
      const cu = TG;
      TG = new Float32Array(cu.length * 2);
      TG.set(cu);
    }
    for (const k of [A, B, C]) {
      TG[nTG++] = V[k];
      TG[nTG++] = V[k + 1];
      TG[nTG++] = V[k + 2];
    }
  };
  {
    for (const e of L) {
      const p = e.geometry.attributes.position, ix = e.geometry.index, n = ix ? ix.count : p.count, W = e.matrixWorld.elements, IX = ix?.array;
      // phần lớn lưới đã ở toạ độ cảnh thì dùng thẳng, khỏi chép
      const thang = p.array instanceof Float32Array && !p.isInterleavedBufferAttribute && p.itemSize == 3 && W.every((v, k) => v === (k % 5 ? 0 : 1)), V = thang ? p.array : new Float32Array(p.count * 3);
      for (let i = 0; i < p.count && !thang; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        V[i * 3] = W[0] * x + W[4] * y + W[8] * z + W[12];
        V[i * 3 + 1] = W[1] * x + W[5] * y + W[9] * z + W[13];
        V[i * 3 + 2] = W[2] * x + W[6] * y + W[10] * z + W[14];
      }
      for (let i = 0; i < n; i += 3) {
        const A = (IX ? IX[i] : i) * 3, B = (IX ? IX[i + 1] : i + 1) * 3, C = (IX ? IX[i + 2] : i + 2) * 3;
        const ax = V[A], az = V[A + 2], bx = V[B], bz = V[B + 2], cx = V[C], cz = V[C + 2];
        const x0 = Math.min(ax, bx, cx), x1 = Math.max(ax, bx, cx), z0 = Math.min(az, bz, cz), z1 = Math.max(az, bz, cz);
        if (!(x1 >= X0 && x0 <= X1 && z1 >= Z0 && z0 <= Z1))
          continue;
        const I0 = Math.max(0, Math.floor(x0 / O) - cx0), I1 = Math.min(CX - 1, Math.floor(x1 / O) - cx0), J0 = Math.max(0, Math.floor(z0 / O) - cz0), J1 = Math.min(CZ - 1, Math.floor(z1 / O) - cz0);
        // cả tam giác nằm ngoài các mảnh thì bỏ
        let co = false;
        for (let J = J0 >> 5; J <= J1 >> 5 && !co; J++)
          for (let I = I0 >> 5; I <= I1 >> 5 && !co; I++)
            co = !!M[J * NI + I];
        if (co)
          ghiTG(V, A, B, C);
      }
    }
  }
  // Mặt nằm: tô từng ô nó phủ; mặt đứng: chấm điểm dày trên mặt.
  const quet = (nam, dung) => {
    {
      for (let n = 0; n < nTG; n += 9) {
        const ax = TG[n], ay = TG[n + 1], az = TG[n + 2], bx = TG[n + 3], by = TG[n + 4], bz = TG[n + 5], cx = TG[n + 6], cy = TG[n + 7], cz = TG[n + 8];
        const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, dt = Math.hypot(nx, ny, nz);
        if (dt < 1e-6)
          continue;
        if (Math.abs(ny) > dt * .7) {
          const x0 = Math.min(ax, bx, cx), x1 = Math.max(ax, bx, cx), z0 = Math.min(az, bz, cz), z1 = Math.max(az, bz, cz);
          const I0 = Math.max(0, Math.floor(x0 / O) - cx0), I1 = Math.min(CX - 1, Math.floor(x1 / O) - cx0), J0 = Math.max(0, Math.floor(z0 / O) - cz0), J1 = Math.min(CZ - 1, Math.floor(z1 / O) - cz0);
          // đi theo từng mảnh, mảnh không có thì bỏ cả 32 x 32 ô
          for (let Q = J0 >> 5; Q <= J1 >> 5; Q++)
            for (let P_ = I0 >> 5; P_ <= I1 >> 5; P_++) {
              const q = M[Q * NI + P_];
              if (!q)
                continue;
              const Ia = Math.max(I0, P_ << 5), Ib = Math.min(I1, (P_ << 5) + 31), Jb = Math.min(J1, (Q << 5) + 31);
              for (let J = Math.max(J0, Q << 5); J <= Jb; J++) {
                const z = (J + cz0 + .5) * O - az;
                for (let I = Ia; I <= Ib; I++) {
                  const x = (I + cx0 + .5) * O - ax, u = (z * vx - x * vz) / ny;
                  if (!(u >= -.001))
                    continue;
                  const v = (x * uz - z * ux) / ny;
                  if (v >= -.001 && u + v <= 1.001)
                    nam(q, (J & 31) * TO + (I & 31), ay + uy * u + vy * v);
                }
              }
            }
          continue;
        }
        if (!dung)
          continue;
        const nu = Math.min(200, Math.max(1, Math.ceil(Math.hypot(ux, uy, uz) / BUOC))), nv = Math.min(200, Math.max(1, Math.ceil(Math.hypot(vx, vy, vz) / BUOC)));
        for (let s = 0; s <= nu; s++)
          for (let t = 0, u = s / nu; t <= nv && u + t / nv < 1.001; t++) {
            const v = t / nv, I = Math.floor((ax + ux * u + vx * v) / O) - cx0, J = Math.floor((az + uz * u + vz * v) / O) - cz0, q = manh(I, J);
            if (q)
              dung(q, o(I, J), ay + uy * u + vy * v);
          }
      }
    }
  };
  // Lượt 1: nền. Lấy mặt nằm cao nhất trong khoảng bước lên được; trên mặt đường thì bỏ qua xe cộ, bàn ghế.
  quet((q, k, y) => {
    if (y > q.chuan[k] - 1.2 && y < q.chuan[k] + (q.duong[k] ? .2 : BAC) && y > q.san[k])
      q.san[k] = y;
  });
  for (const q of M)
    if (q) {
      for (let k = 0; k < TO * TO; k++)
        if (q.san[k] < -1e8)
          q.san[k] = q.chuan[k];
      q.chuan = q.duong = null;
    }
  // Lượt 2: vật cản
  const can = (q, k, y) => {
    const h = y - q.san[k];
    if (q.dinh && h > q.dinh[k] && h < 2.6)
      q.dinh[k] = h;
    if (h > BAC + .05 && h < NGUOI_CAO)
      q.co[k] |= CHAN | KHUAT;
    else if (h >= NGUOI_CAO && h < MAI_CAO)
      q.co[k] |= h < QUAY_CAO ? KHUAT | CHE : CHE;
  };
  quet(can, can);
  TG = null;
  // thân cây
  if (cay)
    for (let n = 0; n < cay.n; n++) {
      const i = Math.floor(cay.x[n] / O) - cx0, j = Math.floor(cay.z[n] / O) - cz0, q = manh(i, j);
      if (q)
        q.co[o(i, j)] |= CHAN;
    }

  if (window.XUAT) // tools/bake-village.mjs
    dinh ? window.XUAT.ban = {M, NI, CX, CZ, cx0, cz0} : window.XUAT.nen.push({M, NI, CX, CZ, cx0, cz0});
  return tra({M, NI, CX, CZ, cx0, cz0});
}

// Để riêng ngoài banDoNen: hàm sống lâu nằm trong đó sẽ giữ lại lưới gốc của cảnh
// kSan, kDinh: xã dựng sẵn giữ số nguyên cho nhẹ bộ nhớ, phải nhân lại mới ra mét
export function tra({M, NI, CX, CZ, cx0, cz0, kSan = 1, kDinh = 1}) {
  const manh = (i, j) => i < 0 || j < 0 || i >= CX || j >= CZ ? null : M[(j >> 5) * NI + (i >> 5)];
  const o = (i, j) => (j & 31) * TO + (i & 31);
  const co = (x, z) => {
    const i = Math.floor(x / O) - cx0, j = Math.floor(z / O) - cz0, q = manh(i, j);
    return q ? q.co[o(i, j)] : -1;
  };
  const cao1 = (i, j) => {
    const q = manh(i, j);
    return q ? q.san[o(i, j)] * kSan : null;
  };
  return {
    // độ cao mặt đất, nối mượt giữa các ô; ngoài vùng đi lại thì null
    cao(x, z) {
      const X = x / O - .5 - cx0, Z = z / O - .5 - cz0, i = Math.floor(X), j = Math.floor(Z), u = X - i, v = Z - j;
      const p = cao1(i, j), q = cao1(i + 1, j), r = cao1(i, j + 1), s = cao1(i + 1, j + 1);
      if (p == null || q == null || r == null || s == null)
        return p ?? q ?? r ?? s;
      return (p * (1 - u) + q * u) * (1 - v) + (r * (1 - u) + s * u) * v;
    },
    dinh(x, z) {
      const i = Math.floor(x / O) - cx0, j = Math.floor(z / O) - cz0, q = manh(i, j);
      return q ? q.dinh[o(i, j)] * kDinh : 9;
    },
    // đặt thêm một vật cản cao h mét vào ô này (vật chắn của khu đấu súng)
    dat(x, z, h) {
      const i = Math.floor(x / O) - cx0, j = Math.floor(z / O) - cz0, q = manh(i, j);
      if (!q)
        return;
      q.co[o(i, j)] |= CHAN | KHUAT;
      if (q.dinh)
        q.dinh[o(i, j)] = Math.max(q.dinh[o(i, j)], h / kDinh);
    },
    chan: (x, z) => !!(co(x, z) & CHAN), // ngoài vùng: co = -1 nên cũng là bị chặn
    che: (x, z) => !!(co(x, z) & CHE),
    khuat: (x, z) => co(x, z) > 0 && !!(co(x, z) & KHUAT)
  };
}
