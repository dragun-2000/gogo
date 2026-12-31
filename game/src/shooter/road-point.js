// Điểm trên đường Hồ Chí Minh cho máy chủ, không dính hình: cùng phép tính với Pt trong scenes/common/route.js và duongPho trong ground.js.
// Sửa bên đó thì sửa ở đây; tools/tests/shooter-online.mjs so hai bên với nhau.
const lerp = (a, b, t) => a + (b - a) * t;

// L: các điểm giữa đường [x, y], cách nhau 4 m; h: độ cao từng điểm; S: số thứ tự của mét 0
export function diemDuong({L, h, S}) {
  const N = L.length, TG = L.map((_, i) => {
    const a = L[Math.max(0, i - 1)], b = L[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  });
  return (m, t, cao = 0) => {
    const f = Math.max(0, Math.min(N - 1.001, S + m / 4)), k = f | 0, u = f - k, gx = lerp(TG[k][0], TG[k + 1][0], u), gy = lerp(TG[k][1], TG[k + 1][1], u);
    return {x: lerp(L[k][0], L[k + 1][0], u) + gy * t, y: lerp(h[k], h[k + 1], u) + cao + .06, z: -(lerp(L[k][1], L[k + 1][1], u) - gx * t)};
  };
}
