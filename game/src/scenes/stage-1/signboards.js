// Biển hiệu dãy phố.
import * as T from 'three';

// Biển hiệu của một dãy nhà nằm chung một ảnh để không tốn thêm lượt vẽ. Trả về hàm dán một tấm biển.
export function inBien(canh, nha) {
  const {tx, M, add, mat} = canh, RONG = 2048, MET = 62, viec = [];
  for (const e of nha) {
    for (const b of e.bien || [])
      viec.push({k: b, w: b.s[1] - b.s[0], h: b.h, n: b.n, v: b.v, c: b.c, o: b.o, soc: b.soc});
    for (const b of e.dung || [])
      viec.push({k: b, w: b[2], h: b[3], n: b[5], c: b[6]});
  }
  for (const q of viec) {
    const m = Math.min(MET * (q.h < 1 ? 1.25 : q.w < 2.5 ? 1.2 : 1), 900 / q.w);
    q.W = Math.round(q.w * m);
    q.H = Math.round(q.h * m);
  }
  viec.sort((a, b) => b.H - a.H);
  let x = 2, y = 2, cao = 0;
  for (const q of viec) {
    if (x + q.W + 2 > RONG) {
      x = 2;
      y += cao + 4;
      cao = 0;
    }
    q.x = x;
    q.y = y;
    x += q.W + 4;
    cao = Math.max(cao, q.H);
  }
  const CAO = Math.ceil((y + cao + 2) / 256) * 256;
  const map = tx(RONG, CAO, c => {
    c.fillStyle = '#77736a';
    c.fillRect(0, 0, RONG, CAO);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    for (const {x, y, W, H, n, v, c: chu, o, soc} of viec) {
      c.save();
      c.beginPath();
      c.rect(x - 1, y - 1, W + 2, H + 2);
      c.clip();
      c.fillStyle = n;
      c.fillRect(x - 1, y - 1, W + 2, H + 2);
      if (soc) {
        c.fillStyle = soc;
        for (let i = 0; i < W; i += 16)
          c.fillRect(x + i, y, 7, H);
      }
      for (let i = 0; o && i < o.length; i += 3) {
        c.fillStyle = o[i + 2];
        c.fillRect(x + o[i] * W, y, (o[i + 1] - o[i]) * W, H);
      }
      for (const [t, u, k, co, mau, vien, rong] of chu) { // rong: bề ngang tối đa của dòng chữ, phần của tấm biển
        let z = co * H;
        const cho = (rong || 2 * Math.min(u, 1 - u) * .95) * W, font = () => c.font = `800 ${z}px "Segoe UI",Arial`;
        font();
        const r = c.measureText(t).width;
        if (r > cho) {
          z *= cho / r;
          font();
        }
        if (vien) {
          c.strokeStyle = vien;
          c.lineWidth = z * .14;
          c.strokeText(t, x + u * W, y + k * H);
        }
        c.fillStyle = mau;
        c.fillText(t, x + u * W, y + k * H);
      }
      if (v) {
        const l = Math.max(3, Math.min(W, H) * .05);
        c.strokeStyle = v;
        c.lineWidth = l * 2;
        c.strokeRect(x, y, W, H);
      }
      c.restore();
    }
  });
  const m = M('#fff', {map, roughness: .6}), cho = new Map(viec.map(q => [q.k, q]));
  return (g, k, w, h, x, y, z, ry = 0) => {
    const q = cho.get(k), p = new T.PlaneGeometry(w, h), u = p.attributes.uv;
    for (let i = 0; i < 4; i++)
      u.setXY(i, (q.x + u.getX(i) * q.W) / RONG, 1 - (q.y + (1 - u.getY(i)) * q.H) / CAO);
    const n = [Math.sin(ry) * .06, Math.cos(ry) * .06];
    add(g, new T.BoxGeometry(w, h, .1), mat('#77736a'), x, y + h / 2, z, {r: [0, ry, 0]});
    add(g, p, m, x + n[0], y + h / 2, z + n[1], {r: [0, ry, 0], c: false});
  };
}
