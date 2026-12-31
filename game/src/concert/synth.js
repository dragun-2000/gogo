// Máy nhạc của đêm hội: tính cả bài ra dải âm thanh, không dùng tệp nào.
// Cả tệp là MỘT hàm khép kín, không gọi gì bên ngoài: music.js đưa nguyên hàm này sang luồng phụ, tools/concert/hear.mjs chạy bằng Node để nghe thử.
// render(bai, SR) → {L, R: Float32Array, nen: độ vang theo từng 1/30 giây [trầm, cả bài]}
export function mayNhac() {
  const TRUONG = [0, 2, 4, 7, 9], BAC = {I: [0, 4, 7], ii: [2, 5, 9], iii: [4, 7, 11], IV: [5, 9, 12], V: [7, 11, 14], vi: [9, 12, 16]}, TAU = Math.PI * 2;
  // vị trí ba cộng hưởng của từng nguyên âm: ca sĩ chibi hát theo đúng nguyên âm của lời
  const NGUYEN = {a: [860, 1450, 2900], e: [560, 2150, 2950], i: [340, 2650, 3300], o: [520, 980, 2800], u: [370, 850, 2700], w: [430, 1500, 2700]};
  const CAN = [.72, 1.2, 1.45]; // to nhỏ: trống, nhạc, giọng (đo bằng tools/concert/hear.mjs)
  const doc = s => s.replace(/\|/g, ' ').trim().split(/\s+/).map(q => { const [k, d = 1] = q.split(':'); return [k == '-' ? null : +k, +d]; });
  const nguyenAm = tieng => {
    const s = tieng.toLowerCase().replace(/ơ|ư/g, 'w').normalize('NFD').replace(/[\u0300-\u036f]/g, m => m == '\u031b' ? 'W' : '').replace(/[ou]W/g, 'w').replace(/^(qu|gi(?=[a-z]))/, '');
    const m = /[aeiouyw]+/.exec(s);
    if (!m) return 'i';
    const v = m[0];
    const c = v.length > 2 ? v[1] : /^(ie|ye|uo|wo|ua|oa|oe|uy|ue)/.test(v) && s.length > m.index + v.length ? v[1] : v[0];
    return c == 'y' ? 'i' : c;
  };

  return function render(b, SR = 32000) {
    const P = 60 / b.nhip, dem = b.dem || 0, n = Math.ceil((dem + b.soPhach * P + 5) * SR);
    // ba nhóm: trống, nhạc (bị trống đẩy lùi theo nhịp), giọng; và phần đưa vào phòng vang
    const kenh = () => [new Float32Array(n), new Float32Array(n)];
    const TR = kenh(), NH = kenh(), GI = kenh(), VA = new Float32Array(n), ne = new Float32Array(n).fill(1);
    let hat = 12345;
    const rn = () => (hat = hat * 16807 % 2147483647) / 1073741824 - 1;
    const ON = new Float32Array(SR * 2);
    for (let i = 0; i < ON.length; i++) ON[i] = rn();
    const cao = (k, nang = 0) => 440 * 2 ** ((b.goc + nang - 69 + 12 * Math.floor(k / 5) + TRUONG[(k % 5 + 5) % 5]) / 12);
    const hz = q => 440 * 2 ** ((b.goc + q - 69) / 12);
    const cong = (K, i, x, lech, vang) => { K[0][i] += x * (1 - Math.max(0, lech)); K[1][i] += x * (1 + Math.min(0, lech)); if (vang) VA[i] += x * vang; };
    const saw = (p, d) => { let x = 2 * p - 1; if (p < d) { const t = p / d; x -= t + t - t * t - 1; } else if (p > 1 - d) { const t = (p - 1) / d; x -= t * t + t + t + 1; } return x; }; // răng cưa đã khử rè
    const chay = (t, dai, f) => { const a = Math.max(0, Math.round(t * SR)), e = Math.min(n, a + Math.round(dai * SR)); for (let i = a; i < e; i++) f(i, (i - a) / SR); };

    // ---- bộ gõ
    const kick = (t, to = 1) => {
      let p = 0;
      chay(t, .34, (i, u) => { p += (46 + 150 * Math.exp(-u * 38)) / SR; cong(TR, i, (Math.sin(p * TAU) * Math.exp(-u * 9) + (u < .004 ? ON[i % ON.length] * .35 : 0)) * .95 * to, 0, 0); });
      const a = Math.round(t * SR);
      for (let i = a, e = Math.min(n, a + SR * .26 | 0); i < e; i++) ne[i] = Math.min(ne[i], 1 - .62 * to * (1 - (i - a) / (SR * .26)) ** 1.4);
    };
    const onLoc = (t, dai, f, q, to, tat, lech = 0, vang = 0, K = TR) => { // tiếng ồn qua bộ lọc thông dải
      let l = 0, h = 0;
      const w = 2 * Math.sin(Math.PI * Math.min(f, SR * .16) / SR), d = 1 / q, o = Math.floor(Math.abs(Math.sin(t * 91.7)) * SR);
      chay(t, dai, (i, u) => { const x = ON[(i + o) % ON.length]; l += w * h; const c = x - l - d * h; h += w * c; cong(K, i, h * to * Math.exp(-u * tat), lech, vang); });
    };
    const onCao = (t, dai, to, tat, lech = 0, vang = 0) => { let c = 0, d = 0; chay(t, dai, (i, u) => { const x = ON[i * 7 % ON.length], y = x - c; c = x; const z = y - d; d = y; cong(TR, i, z * .25 * to * Math.exp(-u * tat), lech, vang); }); };
    const snare = (t, to = 1) => { onLoc(t, .22, 1900, .8, .5 * to, 17, 0, .22); let p = 0; chay(t, .14, (i, u) => { p += (185 + 90 * Math.exp(-u * 50)) / SR; cong(TR, i, Math.sin(p * TAU) * .42 * to * Math.exp(-u * 24), 0, .05); }); };
    const vo = (t, to = 1) => { for (const d of [0, .011, .023]) onLoc(t + d, .2, 1250, 1.6, .5 * to, d == .023 ? 20 : 90, .12, .3); };
    const mu = (t, to = .5, mo) => onCao(t, mo ? .3 : .06, to, mo ? 13 : 70, .25);
    const chum = (t, to = 1) => { onCao(t, 2.4, .8 * to, 2.1, -.2, .2); for (const f of [417, 637, 931, 1318]) { let p = 0; chay(t, 1.6, (i, u) => { p += f / SR; cong(TR, i, Math.sign(Math.sin(p * TAU)) * .018 * to * Math.exp(-u * 3.2), .2, .15); }); } };
    const chapchoa = (t, to = 1) => { for (const [f, k] of [[620, 1], [987, .8], [1493, .7], [2210, .6], [3170, .4]]) { let p = 0; chay(t, .5, (i, u) => { p += f * (1 + .01 * Math.sin(u * 40)) / SR; cong(TR, i, Math.sin(p * TAU + 2.2 * Math.sin(p * 8.7)) * .075 * k * to * Math.exp(-u * 8), .35, .22); }); } onCao(t, .3, .35 * to, 11, .35, .1); };
    // trống cái hội làng: da to, tang gỗ; `cac` là gõ vào tang
    const trongcai = (t, to = 1, lech = 0, f = 74) => { let p = 0, q = 0; chay(t, .9, (i, u) => { p += (f + 58 * Math.exp(-u * 30)) / SR; q += (f * 1.62 + 40 * Math.exp(-u * 40)) / SR; cong(TR, i, (Math.sin(p * TAU) * Math.exp(-u * 5.2) + .42 * Math.sin(q * TAU) * Math.exp(-u * 11)) * .8 * to, lech, .26); }); onLoc(t, .06, 520, .9, .55 * to, 60, lech, .2); };
    const cac = (t, to = 1, lech = 0) => { let p = 0; chay(t, .07, (i, u) => { p += 880 / SR; cong(TR, i, (Math.sin(p * TAU) + .5 * Math.sin(p * TAU * 2.76)) * .3 * to * Math.exp(-u * 62), lech, .18); }); };
    const vut = (t, dai, to = 1) => { let l = 0, h = 0; chay(t, dai, (i, u) => { const k = u / dai, w = 2 * Math.sin(Math.PI * (300 + 4600 * k * k) / SR); l += w * h; h += w * (ON[i % ON.length] - l - .7 * h); cong(NH, i, h * .3 * to * k * k, Math.sin(u * 9) * .5, .2); }); };
    const no = (t, to = 1) => { let p = 0, l = 0; chay(t, 2.6, (i, u) => { p += (34 + 60 * Math.exp(-u * 9)) / SR; l += (ON[i % ON.length] - l) * (.02 + .3 * Math.exp(-u * 6)); cong(TR, i, (Math.sin(p * TAU) * .8 * Math.exp(-u * 2.6) + l * .9 * Math.exp(-u * 2.4)) * to, 0, .3); }); };
    const bip = (t, f, to = .3, dai = .22) => { let p = 0; chay(t, dai, (i, u) => { p += f / SR; cong(GI, i, (Math.sin(p * TAU) + .3 * Math.sin(p * TAU * 3)) * to * Math.exp(-u * 9), 0, .3); }); };

    // ---- nhạc cụ có cao độ
    const day = (t, f, dai, to, lech = 0, mem = .5, vang = .2) => { // đàn tranh: dây gảy
      const m = Math.max(2, Math.floor(SR / f)), A = new Float32Array(m);
      let k = 0, tr = 0;
      for (let i = 0; i < m; i++) A[i] = rn();
      for (let l = 0; l < 2; l++) for (let i = 1; i < m; i++) A[i] = (A[i] + A[i - 1]) / 2;
      const le = SR / f - m, giu = .9935 ** Math.min(1, 220 / f);
      chay(t, Math.min(2.4, dai * 1.5 + .7), (i, u) => { const q = k + 1 == m ? 0 : k + 1, x = A[k] * (1 - le) + tr * le; tr = A[k]; A[k] = (A[k] * mem + A[q] * (1 - mem)) * giu; k = q; cong(NH, i, x * to * Math.min(1, u * 900) * (u > dai ? Math.exp(-(u - dai) * 4) : 1), lech, to ? vang : 0); });
    };
    const sao = (t, f, dai, to) => { let p = 0, l = 0, h = 0; const w = 2 * Math.sin(Math.PI * Math.min(f * 2, SR * .16) / SR); chay(t, dai + .16, (i, u) => { const r = Math.min(1, u / .3), g = f * (1 - .03 * Math.exp(-u * 34)) * (1 + .007 * r * Math.sin(u * 33)); p += g / SR; l += w * h; h += w * (ON[i * 3 % ON.length] - l - .3 * h); const e = Math.min(1, u / .05) * (u > dai ? Math.max(0, 1 - (u - dai) / .16) : 1); cong(NH, i, (Math.sin(p * TAU) + .22 * Math.sin(p * TAU * 2) + .1 * Math.sin(p * TAU * 3) + h * .16) * to * e * .5, -.2, .32); }); };
    const bau = (t, f, dai, to) => { let p = 0; chay(t, dai + .5, (i, u) => { const g = f * (1 - .06 * Math.exp(-u * 13)) * (1 + .011 * Math.min(1, u / .5) * Math.sin(u * 31)); p += g / SR; const e = Math.min(1, u / .012) * Math.exp(-u * .9) * (u > dai ? Math.max(0, 1 - (u - dai) / .5) : 1); cong(NH, i, (Math.sin(p * TAU) + .34 * Math.sin(p * TAU * 2) * Math.exp(-u * 3) + .16 * Math.sin(p * TAU * 3) * Math.exp(-u * 6)) * to * e * .62, .1, .4); }); };
    const nhieuSaw = (t, f, dai, to, {xoe = .006, so = 3, mo = 3200, nhu = 0, vao = .01, ra = .1, lech = .35, vang = .2, tat = 0}) => { // chùm răng cưa: đệm, kèn, bè nhảy
      const p = [], d = [];
      for (let j = 0; j < so; j++) { p.push(Math.abs(rn())); d.push(f * (1 + xoe * (so > 1 ? j / (so - 1) * 2 - 1 : 0)) / SR); }
      let la = 0, lb = 0, ra_ = 0, rb = 0;
      chay(t, dai + ra, (i, u) => {
        let x = 0, y = 0;
        for (let j = 0; j < so; j++) { p[j] += d[j]; if (p[j] > 1) p[j]--; const s = saw(p[j], d[j]); j % 2 ? y += s : x += s; if (so % 2 && j == so - 1) y += s * .6; }
        const e = Math.min(1, u / vao) * (u > dai ? Math.max(0, 1 - (u - dai) / ra) : 1) * (tat ? Math.exp(-u * tat) : 1), c = 1 - Math.exp(-TAU * (mo + nhu * Math.exp(-u * 9)) / SR);
        la += (x - la) * c; lb += (la - lb) * c; ra_ += (y - ra_) * c; rb += (ra_ - rb) * c;
        const k = to * e / so;
        NH[0][i] += (lb * (.5 + lech) + rb * (.5 - lech)) * k; NH[1][i] += (lb * (.5 - lech) + rb * (.5 + lech)) * k; VA[i] += (lb + rb) * .5 * k * vang;
      });
    };
    const tram = (t, f, dai, to, gat) => { let p = 0, q = 0, l = 0, h = 0; const d = f / SR; chay(t, dai + .05, (i, u) => { p += d; if (p > 1) p--; q += d; const c = 1 - Math.exp(-TAU * (180 + (gat ? 1500 : 500) * Math.exp(-u * 12)) / SR); l += (saw(p, d) - l) * c; h += (l - h) * c; cong(NH, i, (h * .75 + Math.sin(q * TAU) * .6) * to * Math.min(1, u / .006) * (u > dai ? Math.max(0, 1 - (u - dai) / .05) : 1), 0, 0); }); };
    // giọng hát chibi: nguồn dây thanh qua ba cộng hưởng của nguyên âm, luyến từ nốt trước
    const giong = (t, f, dai, to, am, truoc, lech = 0, be = 1) => {
      const F = NGUYEN[am], S = F.map(() => [0, 0]), rong = [90, 130, 200], manh = [1, .62, .3];
      const W = F.map((c, j) => { const r = Math.exp(-Math.PI * rong[j] * be / SR), w = TAU * Math.min(c * (1 + .06 * be), SR * .45) / SR; return [2 * r * Math.cos(w), -r * r, (1 - r) * 2.2]; });
      let p = Math.abs(rn()), hoi = 0, tong = 0;
      const a0 = Math.max(0, Math.round(t * SR)), B = new Float32Array(Math.round((dai + .06) * SR) + 1);
      chay(t, dai + .06, (i, u) => {
        const g = (truoc ? f + (truoc - f) * Math.exp(-u * 26) : f * (1 - .05 * Math.exp(-u * 24))) * (1 + .008 * Math.min(1, Math.max(0, u - .15) / .3) * Math.sin(u * 36)), d = g / SR;
        p += d; if (p > 1) p--;
        hoi += (saw(p, d) - hoi) * .42;
        const x = hoi + ON[i % ON.length] * (.05 + .5 * Math.exp(-u * 70));
        let y = 0;
        for (let j = 0; j < 3; j++) { const s = S[j], [a, b_, c] = W[j], v = c * x + a * s[0] + b_ * s[1]; s[1] = s[0]; s[0] = v; y += v * manh[j]; }
        y += hoi * .06;
        tong += y * y;
        B[i - a0] = y * Math.min(1, u / .025) * (u > dai - .03 ? Math.max(0, 1 - (u - dai + .03) / .09) : 1);
      });
      const k = to * .2 / Math.sqrt(tong / B.length + 1e-9); // mỗi nguyên âm vang một kiểu: đưa về cùng độ to
      chay(t, dai + .06, i => cong(GI, i, B[i - a0] * k, lech, .3));
    };

    // ---- phối: trống từng ô
    const GO = {
      '': () => {},
      nhe: (t) => { kick(t, .8); kick(t + 2 * P, .7); for (let j = 0; j < 8; j++) mu(t + j * P / 2, j % 2 ? .35 : .2); vo(t + P, .5); vo(t + 3 * P, .5); },
      pop: (t, o) => { kick(t); kick(t + 1.5 * P, .6); kick(t + 2 * P, .9); snare(t + P, .8); snare(t + 3 * P, .85); for (let j = 0; j < 8; j++) mu(t + j * P / 2, j % 2 ? .5 : .28); if (o % 4 == 3) for (let j = 0; j < 4; j++) trongcai(t + (3 + j / 4) * P, .3 + j * .1, j % 2 ? .3 : -.3, 110 - j * 9); },
      popto: (t, o) => { for (const k of [0, 1, 2, 3]) kick(t + k * P, .95); vo(t + P, .9); vo(t + 3 * P, .9); snare(t + P, .6); snare(t + 3 * P, .65); for (let j = 0; j < 8; j++) mu(t + j * P / 2, j % 2 ? .75 : .3, j % 2); cac(t + 1.5 * P, .5, .4); cac(t + 2.5 * P, .5, -.4); cac(t + 2.75 * P, .4, -.4); if (o % 4 == 3) for (let j = 0; j < 6; j++) trongcai(t + (2.5 + j / 4) * P, .3 + j * .08, j % 2 ? .4 : -.4, 120 - j * 8); },
      edm: (t, o) => { for (const k of [0, 1, 2, 3]) { kick(t + k * P, 1); mu(t + (k + .5) * P, 1, 1); } vo(t + P, 1); vo(t + 3 * P, 1); for (let j = 0; j < 16; j++) mu(t + j * P / 4, .22 + .12 * (j % 4 == 2)); trongcai(t + .75 * P, .4, -.4, 98); trongcai(t + 2.75 * P, .4, .4, 98); chapchoa(t + 3.5 * P, .5); if (o % 4 == 3) for (let j = 0; j < 8; j++) snare(t + (3 + j / 8) * P, .25 + j * .07); },
      don: (t, o, i, so) => { const m = i < so / 2 ? 4 : i < so - 1 ? 8 : 16; for (let j = 0; j < m; j++) snare(t + j * 4 * P / m, .25 + .5 * (i * m + j) / (so * m)); if (i < so - 1) for (const k of [0, 1, 2, 3]) kick(t + k * P, .8); if (i == 0) vut(t, so * 4 * P, 1.2); },
      // sàn nhảy: trống dồn từng phách, mũ mở ở nửa phách, chũm choẹ chen vào, bốn ô một lần trống hội dồn
      vina: (t, o) => {
        for (const k of [0, 1, 2, 3]) { kick(t + k * P, 1.05); mu(t + (k + .5) * P, 1.1, 1); }
        for (const k of [1, 3]) { vo(t + k * P, 1.05); snare(t + k * P, .4); }
        for (let j = 0; j < 16; j++) mu(t + j * P / 4, j % 4 == 2 ? .2 : .3);
        for (const k of [.75, 1.75, 2.5, 3.25]) cac(t + k * P, .55, k % 1 == .75 ? .5 : -.5);
        chapchoa(t + 1.5 * P, .45); chapchoa(t + 3.5 * P, .55);
        if (o % 4 == 3) for (let j = 0; j < 8; j++) trongcai(t + (2 + j / 4) * P, .35 + j * .07, j % 2 ? .45 : -.45, 122 - j * 6);
      },
      // trống hội chồng lên nhịp sàn nhảy
      hoi4: (t, o) => { GO.vina(t, 0); for (const [k, v] of [[0, .8], [.75, .6], [1.5, .75], [2.25, .55], [2.75, .7], [3.5, .8]]) trongcai(t + k * P, v, (k * 4 % 3 - 1) * .4, k % 1 ? 106 : 78); if (o % 4 == 3) for (let j = 0; j < 8; j++) trongcai(t + (3 + j / 8) * P, .4 + j * .06, j % 2 ? .5 : -.5, 126 - j * 5); },
      // nhịp lắc cho bài tình: thùng đều, tiếng vỗ rơi lệch phách
      lac: (t, o) => { for (const k of [0, 1, 2, 3]) kick(t + k * P, .85); for (const k of [.75, 1.5, 2.75, 3.5]) { vo(t + k * P, .5); snare(t + k * P, .35); } for (let j = 0; j < 8; j++) mu(t + j * P / 2, j % 2 ? .55 : .25); cac(t + 2.25 * P, .4, .4); if (o % 4 == 3) for (let j = 0; j < 4; j++) trongcai(t + (3 + j / 4) * P, .3 + j * .1, j % 2 ? .4 : -.4, 112 - j * 8); },
      // dồn lên rồi tắt lặng nửa phách cuối, để tiếng bùng sau đó nổ to
      bung: (t, o, i, so) => {
        const m = i < so / 2 ? 4 : i < so - 1 ? 8 : 16, cuoi = i == so - 1;
        for (let j = 0; j < m * (cuoi ? .875 : 1); j++) { const k = .3 + .5 * (i * m + j) / (so * m); snare(t + j * 4 * P / m, k); if (!(j % (m / 4))) vo(t + j * 4 * P / m, k); }
        if (!cuoi) for (const k of [0, 1, 2, 3]) kick(t + k * P, .85);
        else for (let j = 0; j < 4; j++) trongcai(t + (2.5 + j / 4) * P, .5 + j * .12, j % 2 ? .4 : -.4, 100);
        if (i == 0) vut(t, (so * 4 - .5) * P, 1.7);
      },
      cham: (t) => { kick(t, .55); onLoc(t + 2 * P, .3, 1700, .7, .16, 12, 0, .4); for (let j = 0; j < 4; j++) mu(t + (j + .5) * P, .16); },
      chamto: (t, o) => { kick(t, .8); kick(t + 2.5 * P, .5); snare(t + 2 * P, .5); for (let j = 0; j < 8; j++) mu(t + j * P / 2, .22); if (o % 4 == 3) for (let j = 0; j < 4; j++) trongcai(t + (3 + j / 4) * P, .25 + j * .07, 0, 96 - j * 6); },
      hoi1: (t, o, i, so) => { // tùng ... tùng ... cắc cắc tùng
        trongcai(t, 1); cac(t + P, .7, .3); cac(t + 1.5 * P, .7, -.3); trongcai(t + 2 * P, .85, .2); cac(t + 3 * P, .7, .3);
        if (i % 2) for (let j = 0; j < 4; j++) trongcai(t + (3 + j / 4) * P, .35 + j * .12, j % 2 ? .4 : -.4, 100);
        if (i == so - 1) vut(t, 4 * P, .8); },
      hoi2: (t, o, i, so) => { for (const [k, v] of [[0, 1], [.75, .5], [1, .7], [1.5, .8], [2, 1], [2.75, .5], [3, .8], [3.5, .7]]) trongcai(t + k * P, v, (k * 4 % 3 - 1) * .35, k % 1 ? 104 : 74); for (const k of [.5, 1.25, 2.5, 3.25]) cac(t + k * P, .8, k % 1 == .5 ? .5 : -.5); chapchoa(t, .7); chapchoa(t + 2 * P, .5); if (i == so - 1) for (let j = 0; j < 8; j++) trongcai(t + (2 + j / 4) * P, .4 + j * .08, j % 2 ? .5 : -.5, 118 - j * 5); },
      hoi3: (t, o, i) => { kick(t, .9); kick(t + 2 * P, .9); for (const [k, v] of [[0, .9], [.5, .45], [.75, .55], [1.5, .7], [2, .9], [2.5, .5], [3, .6], [3.25, .5], [3.5, .7]]) trongcai(t + k * P, v * .8, (k * 4 % 3 - 1) * .4, k % 1 ? 108 : 78); vo(t + P, .8); vo(t + 3 * P, .8); for (let j = 0; j < 4; j++) chapchoa(t + (j + .5) * P, .55); for (let j = 0; j < 8; j++) mu(t + j * P / 2, .3); if (i % 4 == 3) for (let j = 0; j < 8; j++) cac(t + (3 + j / 8) * P, .4 + j * .06, j % 2 ? .5 : -.5); }
    };

    if (dem) { // đếm ngược: tiếng tíc mỗi giây, trống dồn dần
      for (let i = 0; i < 10; i++) { const t = dem - 10 + i; bip(t, i > 6 ? 1175 : 784, .26); trongcai(t, .5 + i * .05); if (i > 4) trongcai(t + .5, .4 + i * .04, .3, 96); if (i > 6) for (const k of [.25, .75]) trongcai(t + k, .5, -.3, 110); }
      vut(dem - 5, 5, 1.6);
      nhieuSaw(dem - 10, hz(-17), 9.8, .16, {so: 5, xoe: .008, mo: 700, vao: 7, ra: .2});
    }
    for (const d of b.doan) {
      const T = o => dem + (d.p0 + o * 4) * P, nang = d.nang || 0, sung = d.luc, H = d.hop ? d.hop.split(' ') : null;
      if (d.k == 'cao' || d.k == 'diep' || d.k == 'no') { chum(T(0), 1); no(T(0), d.k == 'diep' ? .45 : .8); }
      else if (d.k != 'lang' && d.p0) chum(T(0), .5);
      for (let i = 0; i < d.o; i++) {
        const t = T(i);
        GO[d.trong](t, d.p0 / 4 + i, i, d.o);
        if (!H) continue;
        const q = BAC[H[i % H.length]], to = /edm|vina|hoi4/.test(d.trong), donk = /vina|hoi4/.test(d.trong), em = !d.trong || d.trong.startsWith('cham');
        // đệm
        if (d.trong != 'hoi3') for (const k of q) nhieuSaw(t, hz(k + nang - (k > 11 ? 12 : 0)), 4 * P - .04, em ? .15 : .11, {so: 4, xoe: .007, mo: em ? 900 + 700 * sung : 1200 + 1500 * sung, vao: em ? .4 : .05, ra: .25, lech: .45, vang: .35});
        // trầm
        const g = q[0] + nang - (q[0] > 6 ? 36 : 24);
        if (em) { tram(t, hz(g), 2.4 * P, .34); tram(t + 2.5 * P, hz(g), 1.4 * P, .28); }
        else if (d.trong == 'bung') { if (i < d.o - 1) for (let j = 0; j < 8; j++) tram(t + j * P / 2, hz(g), P * .3, .22 + .02 * i, 1); }
        else if (donk) for (const [k, q8, l] of [[.5, 0, .3], [.75, 0, .18], [1.5, 12, .3], [1.75, 0, .18], [2.5, 0, .3], [2.75, 7, .18], [3.5, 12, .22], [3.75, 7, .2]]) tram(t + k * P, hz(g + q8), l * P, .5, 1); // trầm nảy giữa hai tiếng thùng
        else if (to) for (let j = 0; j < 8; j++) tram(t + j * P / 2 + (j % 2 ? 0 : P / 4), hz(g + (j == 7 ? 12 : 0)), P * (j % 2 ? .42 : .2), .4, 1);
        else for (const [k, l] of [[0, 1.2], [1.5, .4], [2, .9], [3, .45], [3.5, .45]]) tram(t + k * P, hz(g + (k == 3.5 ? 7 : 0)), l * P, .4, sung > .7);
        // rải và gõ hợp âm
        if (em) [0, 1, 2, 1, 2, 1, 2, 1].forEach((k, j) => day(t + j * P / 2, hz(q[k] + nang), P, .12, j % 2 ? .4 : -.4, .5, .35));
        else if (sung >= .8) for (const k of to ? [.5, 1.5, 2.5, 3.5] : [0, .75, 1.5, 2.5, 3.25]) for (const c of q) nhieuSaw(t + k * P, hz(c + nang + 12), P * .2, .055, {so: 2, xoe: .01, mo: 2600, nhu: 2600, ra: .08, lech: .4, tat: 6});
        else for (let j = 0; j < 8; j++) if (j % 2) for (const c of q) day(t + j * P / 2, hz(c + nang), P * .4, .06, .3);
      }
      const donkD = d.trong == 'vina' || d.trong == 'hoi4'; // đoạn bùng: câu móc phải nổi trên trống
      for (const [k, s] of d.dan || []) {
        const L = doc(s), dai = L.reduce((a, x) => a + x[1], 0);
        for (let lan = 0; lan * dai < d.o * 4 - .01; lan++) {
          let u = lan * dai;
          for (const [c, l] of L) {
            const t = dem + (d.p0 + u) * P, e = l * P;
            if (c != null && u < d.o * 4) {
              const f = cao(c, nang), phu = d.hat ? .5 : 1;
              if (k == 'tranh') { day(t, f, e, .5 * phu, .15); if (l >= 1) day(t + P / 2, cao(c + 1, nang), P / 4, .2 * phu, .3), day(t + P * .75, f, P / 4, .24 * phu, .3); if (l >= 2) for (let j = 0; j < 6; j++) day(t + e - P * .5 + j * .035, cao(c - 3 + j, nang), .3, .1 * phu, .4); }
              else if (k == 'sao') sao(t, f * (c < 5 ? 2 : 1), e * .94, .34 * phu);
              else if (k == 'bau') bau(t, f, e, .5);
              else if (k == 'ken') for (const m of [.5, 1]) nhieuSaw(t, f * m, e * .82, .16 * phu, {so: 3, xoe: .005, mo: 1500, nhu: 2600, vao: .018, ra: .07, lech: .3, vang: .3});
              else if (k == 'cat') { const am = 'aeoa'[Math.round(u * 2) % 4]; giong(t, f, e * .55, .42, am, 0, -.3, 1.3); giong(t + .01, f * 2, e * .45, .16, am, 0, .35, 1.1); } // giọng chibi cắt vụn
              else if (k == 'nhay') { nhieuSaw(t, f, e * .7, donkD ? .4 : .26, {so: 5, xoe: .011, mo: 4200, nhu: 3000, vao: .004, ra: .08, lech: .45, vang: .25}); nhieuSaw(t, f * 2, e * .6, .09, {so: 3, xoe: .013, mo: 5200, vao: .004, ra: .08, lech: .45, vang: .3}); }
            }
            u += l;
          }
        }
      }
    }
    let truoc = 0, het = -9;
    for (const c of b.loi || []) {
      const dong = b.id == 'banh' || b.id == 'giaothua', d = b.doan.find(d => c.p0 >= d.p0 && c.p0 < d.p1), day_ = d.luc >= .85 || dong;
      for (const x of c.tieng) {
        const f = cao(x.k, x.nang), t = dem + x.p * P, e = x.dai * P * .96, am = nguyenAm(x.t), v = x.p - het < .01 ? truoc : 0;
        giong(t, f, e, .62, am, v);
        if (day_) { giong(t + .012, f * 1.004, e, .2, am, v, -.6, 1.4); giong(t + .02, f * .996, e, .2, am, v, .6, 1.4); giong(t + .008, f / 2, e, .2, am, 0, .25, .8); }
        if (d.luc >= .6 && x.dai >= 1) giong(t + .01, cao(x.k + 2, x.nang), e, .15, am, 0, .5, 1.2); // bè quãng ba
        truoc = f; het = x.p + x.dai;
      }
    }

    // ---- phòng vang ngoài trời, tiếng dội giọng, ghép và nén
    const V = kenh();
    [[[1557, 1617, 1491, 1422], 0], [[1277, 1356, 1188, 1116], 1]].forEach(([D, k]) => {
      const o = V[k];
      for (const d0 of D) {
        const d = Math.round((d0 + (k ? 23 : 0)) * SR / 32000 * 1.35), B = new Float32Array(d);
        let j = 0, l = 0;
        for (let i = 0; i < n; i++) { const y = B[j]; l += (y - l) * .62; B[j] = VA[i] + l * .81; if (++j == d) j = 0; o[i] += y * .16; }
      }
      for (const d0 of [225, 556]) { const d = Math.round(d0 * SR / 32000 * 1.4), B = new Float32Array(d); let j = 0; for (let i = 0; i < n; i++) { const y = B[j], x = o[i]; B[j] = x + y * .5; o[i] = y - x * .5; if (++j == d) j = 0; } }
    });
    const doi = Math.round(P * .75 * SR);
    for (let i = doi; i < n; i++) { V[0][i] += GI[1][i - doi] * .2; if (i >= doi * 2) V[1][i] += GI[0][i - doi * 2] * .14; }
    const L = new Float32Array(n), R = new Float32Array(n), KH = Math.ceil(n / SR * 30), nen = new Float32Array(KH * 2);
    let hx = [0, 0], hy = [0, 0], bt = 0, g = 1;
    for (let i = 0; i < n; i++) {
      const m = ne[i];
      let a = TR[0][i] * CAN[0] + NH[0][i] * m * CAN[1] + GI[0][i] * CAN[2] + V[0][i] * .8, c = TR[1][i] * CAN[0] + NH[1][i] * m * CAN[1] + GI[1][i] * CAN[2] + V[1][i] * .8;
      // bỏ phần quá trầm loa không phát được
      hy[0] = a - hx[0] + .9965 * hy[0]; hx[0] = a; hy[1] = c - hx[1] + .9965 * hy[1]; hx[1] = c;
      a = hy[0]; c = hy[1];
      const p = Math.max(Math.abs(a), Math.abs(c)), dich = p > .75 ? .75 / p : 1;
      g += (dich - g) * (dich < g ? .02 : .00012);
      L[i] = Math.tanh(a * g * 1.18) * .92; R[i] = Math.tanh(c * g * 1.18) * .92;
      const x = (L[i] + R[i]) / 2, k = i * 30 / SR | 0;
      bt += (x - bt) * .025;
      nen[k * 2] += bt * bt; nen[k * 2 + 1] += x * x;
    }
    for (let k = 0; k < KH * 2; k++) nen[k] = Math.min(1, Math.sqrt(nen[k] / (SR / 30)) * (k % 2 ? 2.6 : 4));
    const tat = SR * 2.5 | 0;
    for (let i = 0; i < tat; i++) { const k = i / tat; L[n - 1 - i] *= k; R[n - 1 - i] *= k; }
    return {L, R, nen, SR, nhom: b.do ? [TR, NH, GI].map((K, j) => [K[0], CAN[j]]) : null};
  };
}
