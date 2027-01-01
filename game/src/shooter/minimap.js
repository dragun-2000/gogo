// Bản đồ nhỏ: đường, nhà, vòng bo, đồng đội, ô tô, thùng tiếp tế, chỗ địch vừa nổ súng. Bấm M hay chạm vào thì phóng to cả khu.
import {DOI} from './rules.js';
import {TAM} from './zone.js';

export function banDo({$, khu, van}) {
  const {N, O, X0, Z0, bo, matDuong} = khu.luoi, e = $('bs-map'), x = e.getContext('2d');
  // nền vẽ một lần: mỗi ô 2 m một điểm ảnh
  const nen = document.createElement('canvas');
  nen.width = nen.height = N;
  {
    const c = nen.getContext('2d'), a = c.createImageData(N, N);
    for (let k = 0; k < N * N; k++) {
      const i = k % N, j = k / N | 0, ngoai = khu.nen.cao(X0 + (i + .5) * O, Z0 + (j + .5) * O) == null;
      const m = matDuong[k] ? [236, 224, 190] : ngoai ? [22, 24, 20] : bo.p[k] == 255 ? [58, 50, 44] : [98, 112, 76];
      a.data.set([...m, 255], k * 4);
    }
    c.putImageData(a, 0, 0);
  }
  let to = false, hen = 0;
  const net = (dai) => { const k = Math.min(2, devicePixelRatio || 1), n = Math.round(dai * k); if (e.width != n) e.width = e.height = n; return n; };
  return {
    get to() { return to; },
    doi(v = !to) { to = v; e.classList.toggle('to', to); hen = 0; },
    // r: đang nhìn theo ai
    ve(dt, r) {
      if ((hen -= dt) > 0)
        return;
      hen = .07;
      const n = net(e.clientWidth || 150), tam = to ? {x: X0 + N * O / 2, z: Z0 + N * O / 2} : r, s = n / (to ? N * O : 240), k = n / (to ? 560 : 150);
      const X = p => n / 2 + (p.x - tam.x) * s, Y = p => n / 2 + (p.z - tam.z) * s;
      x.fillStyle = '#161814';
      x.fillRect(0, 0, n, n);
      x.imageSmoothingEnabled = true;
      x.drawImage(nen, X({x: X0}), Y({z: Z0}), N * O * s, N * O * s);
      // ngoài vòng bo tối đi
      const {bo: b} = van, tron = (R, mau, day, net_) => { x.beginPath(); x.arc(X(TAM), Y(TAM), Math.max(0, R * s), 0, 6.283); x.strokeStyle = mau; x.lineWidth = day * k; x.setLineDash(net_ || []); x.stroke(); };
      x.beginPath();
      x.rect(0, 0, n, n);
      x.moveTo(X(TAM) + b.r * s, Y(TAM));
      x.arc(X(TAM), Y(TAM), Math.max(0, b.r * s), 0, Math.PI * 2);
      x.fillStyle = 'rgba(28,60,150,.42)';
      x.fill('evenodd');
      tron(b.r, '#6fb0ff', 2);
      if (b.rSau > 0) tron(b.rSau, '#fff', 1.4, [5 * k, 4 * k]);
      x.setLineDash([]);
      const cham = (p, R, mau, vuong) => { x.beginPath(); vuong ? x.rect(X(p) - R * k, Y(p) - R * k, 2 * R * k, 2 * R * k) : x.arc(X(p), Y(p), R * k, 0, 6.283); x.fillStyle = mau; x.fill(); x.strokeStyle = '#111'; x.lineWidth = k; x.stroke(); };
      const cong = (p, R, mau) => { x.beginPath(); for (const [a, b] of [[R, R * .36], [R * .36, R]]) x.rect(X(p) - a * k, Y(p) - b * k, 2 * a * k, 2 * b * k); x.strokeStyle = '#111'; x.lineWidth = 2 * k; x.stroke(); x.fillStyle = mau; x.fill(); };
      for (const q of van.cot || []) { x.beginPath(); x.arc(X(q), Y(q), 5 * k, 0, 6.283); x.strokeStyle = q.hoi > 0 ? '#8a8f99' : '#ffd23f'; x.lineWidth = 2.6 * k; x.stroke(); } // cây còn của trò ném còn
      for (const q of van.thung) q.k == 'kim' || q.k == 'tim' ? cong(q, 4, '#3dff8f') : q.k == 'sung' ? cham(q, 2.2, '#fff') : cham(q, q.to ? 5 : 3, q.to ? '#ff4bd0' : '#ffd24a', true);
      for (const c of van.xe) if (c.chet < 0 && !c.ghe.some(q => q && q.doi != r.doi)) {
        x.save();
        x.translate(X(c), Y(c));
        x.rotate(-c.yaw);
        x.fillStyle = '#fff';
        x.strokeStyle = '#111';
        x.lineWidth = k;
        x.beginPath();
        x.rect(-2.6 * k, -4.6 * k, 5.2 * k, 9.2 * k);
        x.fill();
        x.stroke();
        x.restore();
      }
      for (const q of van.tieng) if (q.r.doi != r.doi && van.t - q.t < 1.6 && Math.hypot(q.x - r.x, q.z - r.z) < 170) cham(q, 3.6, '#ff2f22');
      for (const q of van.ds) if (q != r && q.doi == r.doi && q.chet < 0) q.guc >= 0 ? performance.now() % 700 < 450 && cong(q, 6, '#ff4a3a') : cham(q, 3.4, DOI[q.doi].mau);
      if (r.chet < 0) { // mình: mũi tên theo hướng nhìn
        x.save();
        x.translate(X(r), Y(r));
        x.rotate(Math.PI - r.yaw);
        x.beginPath();
        for (const [a, c] of [[0, -8], [5.5, 6], [0, 3], [-5.5, 6]]) x.lineTo(a * k, c * k);
        x.closePath();
        x.fillStyle = '#7dff6a';
        x.strokeStyle = '#0d2508';
        x.lineWidth = 1.4 * k;
        x.fill();
        x.stroke();
        x.restore();
      }
    }
  };
}
