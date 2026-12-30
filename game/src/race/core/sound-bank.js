// Kho tiếng của game, tính ra bằng công thức nên không phải tải tệp nào. Mỗi mục trả về sóng âm một kênh, SR mẫu mỗi giây.
// Cả hàm được chép sang một luồng phụ để chạy (soundscape.js), nên không được dùng thứ gì ở ngoài hàm.
// Loa điện thoại gần như không phát được dưới 200 Hz: tiếng trầm nào cũng phải có phần cao đi kèm.
export function khoTieng() {
  const SR = 22050, TAU = Math.PI * 2;
  let hat = 7;
  const ng = () => { hat = Math.imul(hat ^ hat >>> 15, 1 | hat) + 0x6D2B79F5 | 0; return ((hat ^ hat >>> 14) >>> 0) / 2147483648 - 1; };
  const trong_ = giay => new Float32Array(Math.round(giay * SR));
  const cong = (A, B, tu, to = 1) => { const k = Math.round(tu * SR); for (let i = 0; i < B.length; i++) A[(k + i) % A.length] += B[i] * to; return A; };
  // đưa đỉnh về 1 và vuốt đuôi cho khỏi lụp bụp
  const chuan = (A, vuot = .01) => {
    let m = 1e-6;
    for (const x of A) m = Math.max(m, Math.abs(x));
    const n = Math.min(A.length, vuot * SR);
    for (let i = 0; i < A.length; i++) A[i] = A[i] / m * Math.min(1, (A.length - 1 - i) / n);
    return A;
  };
  // tiếng ồn lọc trong khoảng quanh f(giây), rong càng nhỏ càng giống tiếng huýt
  const on = (giay, f, rong, to) => {
    const A = trong_(giay);
    let a = 0, b = 0;
    for (let i = 0; i < A.length; i++) {
      const t = i / SR, w = 2 * Math.sin(Math.PI * Math.min(f(t), SR / 6.5) / SR);
      a += w * b;
      b += w * (ng() - a - rong * b);
      A[i] = b * to(t);
    }
    return A;
  };
  const not = (giay, f, to) => {
    const A = trong_(giay);
    let p = 0;
    for (let i = 0; i < A.length; i++) { const t = i / SR; p += f(t) / SR; A[i] = Math.sin(TAU * p) * to(t); }
    return A;
  };
  const tat = k => t => Math.exp(-t * k);
  const gop = (giay, L) => { const A = trong_(giay); for (const [B, tu = 0, to = 1] of L) { const k = Math.round(tu * SR); for (let i = 0; i < B.length && k + i < A.length; i++) A[k + i] += B[i] * to; } return A; };
  // dây đàn gảy
  const day = (f, giay, mem = .5) => {
    const n = Math.round(SR / f), D = Float32Array.from({length: n}, ng), A = trong_(giay);
    for (let i = 0, k = 0; i < A.length; i++, k = (k + 1) % n) { const q = (k + 1) % n; A[i] = D[k]; D[k] = (D[k] * mem + D[q] * (1 - mem)) * .9965; }
    return A;
  };
  const trong = (f = 95, giay = .6) => gop(giay, [
    [not(giay, t => f + f * 1.3 * Math.exp(-t * 28), tat(6))],
    [not(giay, t => f * 2.4 + f * Math.exp(-t * 30), tat(9)), 0, 1.1],
    [not(giay, t => f * 4.1 + f * Math.exp(-t * 30), tat(14)), 0, .75],
    [on(.12, () => 1500, .9, tat(38)), 0, 1.2]]);
  const tang = (f, giay = .16) => gop(giay, [[not(giay, () => f, tat(32))], [not(giay, () => f * 2.7, tat(48)), 0, .5], [on(.03, () => 3000, .8, tat(120)), 0, .5]]); // gõ tang trống
  const chuong = (f, giay, L, k = 1) => gop(giay, L.map(([h, to, t]) => [not(giay, () => f * h, tat(t * k)), 0, to]));
  const chimHot = (f, n, cach) => { const A = trong_(n * cach + .1); for (let i = 0; i < n; i++) cong(A, not(cach * .75, t => f * (1 + .22 * Math.sin(t * 60 + i)) + f * .5 * t / cach, t => Math.sin(Math.PI * Math.min(1, t / (cach * .75)))), i * cach); return A; };

  return {
    buoc1: () => chuan(gop(.13, [[on(.12, () => 900, .9, t => Math.exp(-t * 42))], [not(.08, t => 260 - 900 * t, tat(50)), 0, .7]])),
    buoc2: () => chuan(gop(.13, [[on(.12, () => 1250, .9, t => Math.exp(-t * 46))], [not(.08, t => 230 - 800 * t, tat(50)), 0, .7]])),
    dap: () => chuan(gop(.25, [[on(.22, t => 1100 - 2800 * t, .9, tat(22))], [not(.18, t => 280 - 700 * t, tat(24)), 0, .9]])),
    vut: () => chuan(on(.38, t => 500 + 5200 * Math.sin(Math.PI * t / .38) ** 2, .45, t => Math.sin(Math.PI * t / .38) ** 1.5)),
    trong: () => chuan(trong()),
    chieng: () => chuan(chuong(196, 2.6, [[1, .7, 1.6], [2.02, 1, 1.9], [2.74, .6, 2.4], [3.76, .5, 3.2], [5.4, .3, 5], [7.1, .2, 8]]), .3),
    trung: () => chuan(gop(.32, [[on(.16, () => 750, .7, tat(26))], [not(.3, t => 420 - 900 * t, tat(16)), 0, .9], [not(.2, () => 1330, tat(30)), .015, .25]])),
    khoa: () => { const A = trong_(.7); [0, .07, .13, .26].forEach((t, i) => cong(A, chuong(620 + i * 130, .3, [[1, .6, 14], [2.76, .7, 18], [5.4, .4, 26]]), t, i == 3 ? 1.3 : .7)); return chuan(A, .1); },
    nga: () => chuan(gop(.6, [[on(.5, t => 1400 - 2000 * t, .8, tat(9))], [not(.4, t => 330 - 480 * t, tat(9)), 0, 1], [tang(520), .12, .5], [tang(430), .22, .35]])),
    // chất của từng anh hùng
    lua: () => { const A = on(.95, t => 380 + 1500 * Math.exp(-t * 3), .8, t => Math.min(1, t * 14) * Math.exp(-t * 3.4)); for (let i = 0; i < 26; i++) cong(A, on(.012, () => 3200, .7, tat(260)), .05 + (ng() + 1) * .38, .9); return chuan(A, .1); },
    nuoc: () => { const A = on(.95, t => 700 + 900 * Math.sin(t * 7) ** 2, .7, t => .5 * Math.min(1, t * 10) * Math.exp(-t * 3)); for (let i = 0; i < 14; i++) { const f = 480 + (ng() + 1) * 420; cong(A, not(.09, t => f + 5200 * t, t => Math.sin(Math.PI * t / .09)), i * .05 + .02, .35); } return chuan(A, .1); },
    da: () => { const A = on(.9, () => 330, .7, t => Math.min(1, t * 20) * Math.exp(-t * 4)); for (let i = 0; i < 9; i++) cong(A, on(.12, () => 600 + i * 90, .5, tat(30)), .02 + i * .07, 1.1 - i * .08); return chuan(A, .1); },
    gio: () => chuan(on(1, t => 900 + 1300 * Math.sin(t * 5.2) ** 2, .16, t => Math.sin(Math.PI * Math.min(1, t)) ** .8 * (1 - t * .4)), .1),
    kiem: () => chuan(gop(.9, [[on(.2, t => 1800 + 9000 * t, .4, t => Math.sin(Math.PI * t / .2)), 0, .7], [chuong(1180, .75, [[1, .5, 5], [2.32, .6, 7], [3.9, .35, 10]]), .1, .9]]), .1),
    mung: () => {
      const A = trong_(2.6);
      [0, .14, .28, .42, .56, .84].forEach((t, i) => { cong(A, day([392, 440, 523, 587, 659, 784][i], 1.2), t, .9); });
      [0, .28, .56, .7, .84].forEach(t => cong(A, trong(110, .5), t, .55));
      cong(A, chuong(392, 1.6, [[1, .5, 2.4], [2.02, .6, 3], [2.74, .3, 4]]), .84, .5);
      return chuan(A, .4);
    },
    // ---- vòng lặp: đuôi nối vào đầu nên không vuốt
    gioBay: () => { const A = on(3.4, t => 620 + 260 * Math.sin(TAU * t / 1.5), .5, () => 1), n = Math.round(3 * SR), B = A.slice(0, n), m = A.length - n; for (let i = 0; i < m; i++) B[i] = B[i] * i / m + A[n + i] * (1 - i / m); let d = 1e-6; for (const x of B) d = Math.max(d, Math.abs(x)); return B.map(x => x / d); },
    // làng quê: gió nhẹ, chim, dế, gà gáy xa
    lang: () => {
      const dai = 12, A = trong_(dai), G = on(dai + 1, () => 420, 1, () => 1), n = A.length, m = SR;
      for (let i = 0; i < n; i++) A[i] = (i < m ? G[i] * i / m + G[n + i] * (1 - i / m) : G[i]) * (.1 + .05 * Math.sin(TAU * i / n));
      for (const [f, k, c, t, to] of [[2600, 5, .11, .6, .12], [3300, 3, .09, 2.9, .09], [2200, 4, .16, 5.2, .1], [2900, 6, .1, 8.3, .11], [3500, 3, .08, 10.4, .07]]) cong(A, chimHot(f, k, c), t, to);
      for (let i = 0; i < 26; i++) cong(A, not(.05, () => 4300, t => Math.sin(Math.PI * t / .05)), 6.4 + i * .075 + (i >> 2) * .16, .022);
      // ò ó o o
      [[0, .16, 620, 760], [.2, .14, 800, 860], [.38, .75, 980, 640]].forEach(([t, d, a, b]) => cong(A, not(d, x => a + (b - a) * x / d, x => Math.sin(Math.PI * x / d) ** .6 * (1 + .3 * Math.sin(x * 190))), 4 + t, .06));
      let d = 1e-6;
      for (const x of A) d = Math.max(d, Math.abs(x));
      return A.map(x => x / d);
    },
    // trống hội và đàn gảy, thang năm cung, 16 phách
    nhac: () => {
      const P = 60 / 132, A = trong_(P * 32), N = [294, 330, 392, 440, 494, 587, 659];
      for (let b = 0; b < 32; b++) {
        if (b % 4 == 0) cong(A, trong(92, .5), b * P, .8);
        if (b % 8 == 3 || b % 8 == 6) cong(A, trong(125, .4), b * P, .5);
        if (b % 2) cong(A, tang(760), b * P, .22);
        if (b % 4 == 3) { cong(A, tang(760), (b + .5) * P, .16); cong(A, tang(640), (b + .75) * P, .12); }
      }
      const L = [3, -1, 4, 3, 2, -1, 1, 2, 3, 4, 5, -1, 4, 3, 2, -1, 5, -1, 6, 5, 4, -1, 3, 4, 3, 2, 1, -1, 2, 1, 0, -1];
      L.forEach((k, b) => { if (k >= 0) { cong(A, day(N[k], .9), b * P, .42); if (b % 8 == 2) cong(A, day(N[k] * 2, .5), (b + .5) * P, .2); } });
      let d = 1e-6;
      for (const x of A) d = Math.max(d, Math.abs(x));
      return A.map(x => x / d);
    }
  };
}
