// Mặt đất để đi lại, ghép các nơi: dọc đường Hồ Chí Minh và đường vào trường mầm non (đo từ lưới, ground-map.js),
// phần còn lại do cảnh 1 dựng, và phần ngoài của xã.
// GAN = [{nen, trong}], nơi đứng trước được dùng trước
export function matDi({V, GAN, D, gy, cay}) {
  const C = 40, oN = new Map();
  for (const h of D.b) {
    if (h.thay)
      continue;
    const r = Math.hypot(h.w, h.d) / 2;
    for (let a = Math.floor((h.x - r) / C); a <= Math.floor((h.x + r) / C); a++)
      for (let b = Math.floor((h.y - r) / C); b <= Math.floor((h.y + r) / C); b++) {
        const k = a * 4096 + b;
        oN.has(k) || oN.set(k, []);
        oN.get(k).push(h);
      }
  }
  const trongNha = (x, y) => (oN.get(Math.floor(x / C) * 4096 + Math.floor(y / C)) || []).some(h => {
    const dx = x - h.x, dy = y - h.y;
    return Math.abs(dx * Math.cos(h.a) + dy * Math.sin(h.a)) < h.w / 2 + .1 && Math.abs(dy * Math.cos(h.a) - dx * Math.sin(h.a)) < h.d / 2 + .1;
  });
  const coCay = (x, z) => (cay.g.get(Math.floor(x / C) * 65536 + Math.floor(z / C)) || []).some(i => (cay.x[i] - x) ** 2 + (cay.z[i] - z) ** 2 < .1);
  const gan = (x, z) => GAN.find(q => q.trong(x, z))?.nen;
  return {
    trong: (x, z) => V.trongXa(x, -z) || !!gan(x, z),
    cao(x, z) {
      const q = gan(x, z)?.cao(x, z);
      if (q != null)
        return q;
      return V.trongHL(x, -z) ? gy(x, -z) + (V.coGi(x, -z) & 1 ? .14 : 0) : V.trongVung(x, -z) ? V.cao(x, -z) : null;
    },
    chan(x, z) {
      const q = gan(x, z), o = V.coGi(x, -z);
      if (q)
        return q.chan(x, z);
      if (V.trongHL(x, -z))
        return trongNha(x, -z) || coCay(x, z);
      return !!V.vuongNha(x, -z) || coCay(x, z) || !!(o & 8) && !(o & 1); // không lội xuống sông
    },
    // có mái nhà trên đầu: đang bay thì không đáp xuống đây
    che(x, z) {
      const q = gan(x, z);
      return q ? q.che(x, z) : this.chan(x, z);
    },
    khuat(x, z) {
      const q = gan(x, z);
      return q ? q.khuat(x, z) : V.trongHL(x, -z) ? trongNha(x, -z) : !!V.vuongNha(x, -z, true);
    }
  };
}
