// Việc sau khi gộp cảnh: ẩn hiện từng khối theo khoảng cách, bỏ ảnh đã đưa lên card.

// Ảnh chỉ một chỗ dùng (biển hiệu, tường...): đưa lên card xong thì bỏ bản trong máy, hình không đổi.
// Ảnh nhiều chỗ dùng thì giữ, vì chỗ dùng sau có thể phải đưa lên lần nữa.
export function thaAnhRieng(scene, KQ) {
  const dem = new Map(), xem = new Set();
  scene.traverse(o => {
    for (const m of [].concat(o.material || []))
      for (const k in m)
        if (m[k]?.isTexture && !xem.has(m[k])) {
          xem.add(m[k]);
          dem.set(m[k].source, (dem.get(m[k].source) || 0) + 1);
        }
  });
  for (const {m} of KQ)
    for (const k in m.material) {
      const t = m.material[k];
      if (t?.isCanvasTexture && !t.onUpdate && dem.get(t.source) == 1)
        t.onUpdate = boCanvas;
    }
}

function boCanvas(t) {
  t.onUpdate = null;
  t.image.width = t.image.height = 0;
}

// Ẩn hiện từng khối theo khoảng cách. Để riêng ngoài DONGGOI: hàm nằm trong đó sẽ giữ lại mọi thứ đã dựng tạm.
export function quanLyKhoi(KQ, TAM, bao) {
  let he = 1;
  const cap = p => {
    for (const k of KQ) {
      const d = Math.max(0, Math.hypot(k.c.x - p.x, k.c.z - p.z) - k.r) / he;
      if (!k.moc) {
        k.m.visible = d < 130;
        continue;
      }
      let t = 4;
      while (t > 0 && d > TAM[t])
        t--;
      const n = k.moc[t];
      k.m.visible = n > 0;
      if (n)
        k.m.geometry.setDrawRange(0, n);
    }
  };
  return {
    cap,
    KQ,
    set he(v) { he = v; } ,
    get he() { return he; } ,
    bao
  };
}
