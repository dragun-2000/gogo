// Các bài nhạc của chế độ tham quan, do dự án tự soạn (không chép bài hát có sẵn nên không vướng bản quyền).
// Nốt viết theo thang năm cung: 0..4 là một quãng tám, 5..9 là quãng trên, số âm là quãng dưới, '-' là nghỉ.
// "3:1.5" là nốt 3 dài một phách rưỡi, không ghi thì một phách. '|' chỉ để dễ đọc. nen: cung gốc của từng ô bốn phách.
const TRUONG = [0, 2, 4, 7, 9], THU = [0, 3, 5, 7, 10]; // thang sáng, thang trầm

export const NHE = [
  {n: 'Sớm trên đồng', nhip: 64, goc: 62, thang: TRUONG, dan: 'tranh', sao: 1, nen: '0 3 4 3 0 1 3 0',
    A: '4:1.5 3:.5 2:2 | 3:1.5 2:.5 1:2 | 2 3 4 5 | 3:3 -:1 | 5:1.5 4:.5 3:2 | 4 3 2 1 | 0:1.5 1:.5 3 2 | 0:3 -:1',
    B: '7:2 5:2 | 6:1.5 5:.5 3:2 | 4 5 7 5 | 3:3 -:1 | 5:1.5 7:.5 5 4 | 3:2 1:2 | 2 1 0 1 | 0:3 -:1'},
  {n: 'Chiều bên suối', nhip: 58, goc: 57, thang: THU, dan: 'bau', sao: 1, nen: '0 0 2 3 0 4 3 0',
    A: '3:2 4 5 | 3:3 -:1 | 5:1.5 4:.5 3 2 | 3:3 -:1 | 2:2 3 4 | 6:2 5:2 | 4 3 2 1 | 0:3 -:1',
    B: '5:2 7 6 | 5:3 -:1 | 7:1.5 6:.5 5 4 | 3:3 -:1 | 4:2 5 3 | 2:2 1:2 | 3 2 1 -1 | 0:3 -:1'}
];

export const TET = [
  {n: 'Phiên chợ ba mươi', nhip: 116, goc: 62, thang: TRUONG, dan: 'tranh', trong: 1, nen: '0 0 3 4 0 3 4 0',
    A: '2:.5 3:.5 4 4:.5 3:.5 2 | 3:.5 4:.5 5 4:2 | 5:.5 5:.5 4 3 2 | 1:.5 2:.5 3 1:2 | 2:.5 3:.5 4 5 7 | 5:.5 4:.5 3 4:2 | 3:.5 2:.5 1 2 1 | 0:3 -:1',
    B: '7 7:.5 5:.5 7 5 | 6 6:.5 5:.5 4:2 | 5 5:.5 4:.5 3 4 | 5:3 -:1 | 7 7:.5 8:.5 7 5 | 4:.5 5:.5 4 3:2 | 2:.5 3:.5 4 3 1 | 0:3 -:1'},
  {n: 'Cành đào trước ngõ', nhip: 104, goc: 60, thang: TRUONG, dan: 'tranh', sao: 1, trong: 1, nen: '0 4 3 3 0 4 3 0',
    A: '4 5:.5 4:.5 2:2 | 3 4:.5 3:.5 1:2 | 0:.5 1:.5 2 3 4 | 3:3 -:1 | 4 5:.5 7:.5 5:2 | 4 3:.5 2:.5 4:2 | 3:.5 4:.5 3 1 2 | 0:3 -:1',
    B: '5 7 8:2 | 7:.5 8:.5 7 5:2 | 4 5 7 5 | 4:3 -:1 | 5:.5 7:.5 8 7 5 | 4 5:.5 4:.5 3:2 | 1 2 3 1 | 0:3 -:1'},
  {n: 'Trống hội đầu xuân', nhip: 124, goc: 64, thang: TRUONG, dan: 'tranh', trong: 2, nen: '0 0 3 3 4 4 0 0',
    A: '5 5 4:.5 3:.5 4 | 5 7 5:2 | 3 3 2:.5 1:.5 2 | 3 4 3:2 | 4 4 5:.5 4:.5 3 | 4 5 7:2 | 5:.5 4:.5 3 2 1 | 0:2 0 -',
    B: '7:.5 7:.5 7 8 7 | 5:2 7:2 | 3:.5 3:.5 3 4 5 | 4:2 3:2 | 4:.5 4:.5 5 7 5 | 8 7 5:2 | 4:.5 3:.5 2 3 1 | 0:2 0 -'},
  {n: 'Nồi bánh chưng', nhip: 92, goc: 59, thang: TRUONG, dan: 'bau', sao: 1, trong: 1, nen: '0 3 4 0 3 3 4 0',
    A: '2:1.5 3:.5 4 2 | 3:1.5 4:.5 3:2 | 5 4 3 2 | 4:3 -:1 | 5:1.5 4:.5 5 7 | 5 4 3:2 | 2 3 1 2 | 0:3 -:1',
    B: '7:1.5 5:.5 7 8 | 7 5 4:2 | 5 7 5 4 | 4:3 -:1 | 5:1.5 4:.5 3 4 | 5 3 1:2 | 2 3 2 1 | 0:3 -:1'}
];

const doc = s => s.replace(/\|/g, ' ').trim().split(/\s+/).map(q => { const [k, d = 1] = q.split(':'); return [k == '-' ? null : +k, +d]; });
const cao = (b, k) => 440 * 2 ** ((b.goc - 69 + 12 * Math.floor(k / 5) + b.thang[(k % 5 + 5) % 5]) / 12);

// Trải một bài ra thành danh sách việc [lúc bắt đầu (giây), nhạc cụ, cao độ (Hz), dài (giây), to], xếp theo thời gian
export function trai(b) {
  const P = 60 / b.nhip, L = [], N = b.nen.trim().split(/\s+/).map(Number);
  let t = 0;
  const doan = (s, lan) => {
    let u = 0;
    for (const [k, d] of doc(s)) {
      if (k != null) {
        const f = cao(b, k), sao = b.sao && lan % 2;
        L.push([t + u * P, sao ? 'sao' : b.dan, f, d * P, sao ? .5 : .62]);
        if (sao)
          L.push([t + u * P, 'tranh', f / 2, d * P, .2]);
        if (b.trong && d >= 2 && !sao) // ngân dài thì vê thêm một nốt
          L.push([t + (u + d / 2) * P, 'tranh', cao(b, k + 1), P * .5, .22], [t + (u + d / 2 + .5) * P, 'tranh', f, P * .5, .28]);
      }
      u += d;
    }
    N.forEach((g, i) => {
      const o = t + i * 4 * P;
      if (o >= t + u * P)
        return;
      L.push([o, 'tram', cao(b, g - 10), 3.6 * P, .5]);
      if (!b.trong) { // bài nhẹ: đệm rải thưa và một lớp nền êm
        L.push([o, 'em', cao(b, g - 5), 4 * P, .3], [o, 'em', cao(b, g - 3), 4 * P, .22]);
        [0, 2, 4, 2].forEach((k, j) => L.push([o + (j + .5) * P, 'tranh', cao(b, g - 5 + k), P, .13]));
        return;
      }
      for (let j = 0; j < 4; j++) {
        L.push([o + (j + .5) * P, 'tranh', cao(b, g - 5 + (j % 2 ? 4 : 2)), P * .5, .18]);
        L.push([o + (j + .5) * P, 'phach', 0, .1, j % 2 ? .28 : .2]);
      }
      L.push([o, 'trong', 0, .5, .5], [o + 2 * P, 'trong', 1, .5, .34]);
      if (b.trong > 1)
        L.push([o + 1.5 * P, 'trong', 1, .4, .3], [o + 3 * P, 'trong', 0, .4, .42], [o + 3.5 * P, 'trong', 1, .4, .3]);
      if (i % 4 == 0)
        L.push([o, 'chum', 0, 1.6, .18]);
    });
    t += u * P;
  };
  [b.A, b.A, b.B, b.A].forEach((s, i) => doan(s, i));
  return {dai: t + 2.5, L: L.sort((a, b) => a[0] - b[0])};
}
