// Bản đồ nhỏ ở góc: đường, nhà, mình và những người khác. Hướng bắc luôn ở trên.
const TI = 1.1; // điểm ảnh cho mỗi mét trên tấm nền

export function banDoNho(e, {D, a, b, V}) {
  const S = D.S;
  const k0 = Math.floor(S + a / 4) - 20, k1 = Math.ceil(S + b / 4) + 20, tim = D.L.slice(Math.max(0, k0), k1);
  const x0 = Math.min(...tim.map(p => p[0])) - 160, x1 = Math.max(...tim.map(p => p[0])) + 160;
  const y0 = Math.min(...tim.map(p => p[1])) - 160, y1 = Math.max(...tim.map(p => p[1])) + 160;
  const nen = document.createElement('canvas');
  nen.width = (x1 - x0) * TI;
  nen.height = (y1 - y0) * TI;
  const X = x => (x - x0) * TI, Y = y => (y1 - y) * TI;
  {
    const c = nen.getContext('2d');
    c.fillStyle = '#7f9a68';
    c.fillRect(0, 0, nen.width, nen.height);
    const ke = (q, w, mau) => {
      c.beginPath();
      q.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1])));
      c.lineWidth = w * TI;
      c.strokeStyle = mau;
      c.stroke();
    };
    c.lineJoin = c.lineCap = 'round';
    for (const r of D.rv)
      ke(r.q, 9, '#6fa3b8');
    for (const r of D.rd)
      ke(r.q, 6, '#d9d2bd');
    ke(tim, 11, '#fbf6e3');
    for (const h of D.b) {
      if (h.x < x0 || h.x > x1 || h.y < y0 || h.y > y1)
        continue;
      c.save();
      c.translate(X(h.x), Y(h.y));
      c.rotate(-h.a);
      c.fillStyle = h.k == 'red' ? '#b0563f' : '#8e8678';
      c.fillRect(-h.w * TI / 2, -h.d * TI / 2, h.w * TI, h.d * TI);
      c.restore();
    }
  }
  const c = e.getContext('2d'), n = e.width, ti = 1.25; // phóng thêm khi vẽ
  // toi {x, z, huong}; nguoi [{x, z}]; moc [{x, z, chu}]
  // noi: địa danh, chấm và tên, chỉ hiện khi ở trong khung
  return (toi, nguoi, moc, noi = []) => {
    c.save();
    c.clearRect(0, 0, n, n);
    c.beginPath();
    c.arc(n / 2, n / 2, n / 2 - 2, 0, 7);
    c.clip();
    c.fillStyle = '#7f9a68';
    c.fillRect(0, 0, n, n);
    c.translate(n / 2, n / 2);
    c.scale(ti, ti);
    c.translate(-X(toi.x), -Y(-toi.z));
    if (V && (toi.x < x0 + 130 || toi.x > x1 - 130 || -toi.z < y0 + 130 || -toi.z > y1 - 130)) {
      // ngoài tấm nền vẽ sẵn: vẽ thẳng những gì ở quanh mình
      const {anh} = V, g = 135, trong = (x, y) => Math.abs(x - toi.x) < g && Math.abs(y + toi.z) < g;
      c.drawImage(anh.dat, anh.X(toi.x - g), anh.Y(-toi.z + g), 2 * g * anh.tl, 2 * g * anh.tl, X(toi.x - g), Y(-toi.z + g), 2 * g * TI, 2 * g * TI);
      c.lineJoin = c.lineCap = 'round';
      const net = (p, w, mau) => {
        let co = false;
        c.beginPath();
        for (const q of p) {
          if (trong(q[0], q[1]))
            c[co ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1]));
          co = trong(q[0], q[1]);
        }
        c.lineWidth = w * TI;
        c.strokeStyle = mau;
        c.stroke();
      };
      for (const s of V.song)
        net(s.p, s.w * 2, '#6fa3b8');
      for (const r of V.duong)
        net(r.p, r.w + 1, r.loai < 2 ? '#fbf6e3' : '#d9d2bd');
      const o = (h, goc) => {
        c.save();
        c.translate(X(h.x), Y(h.y));
        c.rotate(-goc);
        c.fillRect(-h.w * TI / 2, -h.d * TI / 2, h.w * TI, h.d * TI);
        c.restore();
      };
      c.fillStyle = '#a4553f';
      for (const h of V.nha)
        if (trong(h.x, h.y))
          o(h, h.g);
      for (const h of D.b)
        if (trong(h.x, h.y))
          o(h, h.a);
    } else
      c.drawImage(nen, 0, 0);
    const cham = (q, r, mau) => {
      // người ở ngoài khung thì ghim vào mép, để biết đi hướng nào
      let dx = X(q.x) - X(toi.x), dy = Y(-q.z) - Y(-toi.z);
      const l = Math.hypot(dx, dy), g = (n / 2 - 12) / ti;
      if (l > g) {
        dx *= g / l;
        dy *= g / l;
      }
      c.beginPath();
      c.arc(X(toi.x) + dx, Y(-toi.z) + dy, r / ti, 0, 7);
      c.fillStyle = mau;
      c.fill();
      c.lineWidth = 2 / ti;
      c.strokeStyle = '#14201a';
      c.stroke();
    };
    const o = []; // tên đã ghi, tránh đè nhau
    c.font = `700 ${15 / ti}px "Segoe UI",Arial,sans-serif`;
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.lineJoin = 'round';
    for (const q of noi) {
      const x = X(q.x), y = Y(q.y), dx = x - X(toi.x);
      if (Math.hypot(dx, y - Y(-toi.z)) > n / 2 / ti)
        continue;
      c.beginPath();
      c.arc(x, y, 5 / ti, 0, 7);
      c.fillStyle = '#1f5f43';
      c.fill();
      c.lineWidth = 1.5 / ti;
      c.strokeStyle = '#fff';
      c.stroke();
      const w = c.measureText(q.n).width, a = dx > 0 ? x - w - 8 / ti : x + 8 / ti, g = 9 / ti; // ghi về phía còn rộng chỗ
      if (o.some(p => p[0] < a + w && p[1] > a && Math.abs(p[2] - y) < 2 * g))
        continue;
      o.push([a, a + w, y]);
      c.lineWidth = 4 / ti;
      c.strokeStyle = 'rgba(255,255,255,.9)';
      c.strokeText(q.n, a, y);
      c.fillStyle = '#1d2a30';
      c.fillText(q.n, a, y);
    }
    for (const q of nguoi)
      cham(q, 5, '#5cc4ff');
    for (const q of moc)
      cham(q, 8, '#e0402f');
    c.translate(X(toi.x), Y(-toi.z));
    c.rotate(Math.PI - toi.huong);
    c.beginPath();
    c.moveTo(0, -10 / ti);
    c.lineTo(7 / ti, 8 / ti);
    c.lineTo(0, 4 / ti);
    c.lineTo(-7 / ti, 8 / ti);
    c.closePath();
    c.fillStyle = '#ffd84a';
    c.fill();
    c.lineWidth = 2 / ti;
    c.strokeStyle = '#14201a';
    c.stroke();
    c.restore();
  };
}
