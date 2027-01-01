// Tiếng ném còn, trống, chuông, pháo hoa... tổng hợp bằng WebAudio, không cần tải tệp âm thanh nào
export function amThanh(nho) {
  let A = null, ra, on, tat = nho.get('tat') == 1;
  const mo = () => {
    if (A)
      return A.state == 'suspended' && A.resume();
    try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    ra = A.createDynamicsCompressor();
    const g = A.createGain();
    g.gain.value = .8;
    ra.connect(g).connect(A.destination);
    const b = on = A.createBuffer(1, A.sampleRate, A.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++)
      d[i] = Math.random() * 2 - 1;
  };
  // to: độ lớn, lech: -1 trái .. 1 phải
  const ngo = (to, lech) => {
    const g = A.createGain(), p = A.createStereoPanner?.();
    g.gain.value = to;
    p ? (p.pan.value = Math.max(-1, Math.min(1, lech)), g.connect(p).connect(ra)) : g.connect(ra);
    return g;
  };
  const nhieu = (o, t, dai, to, loai, f0, f1, q = .7) => {
    const s = A.createBufferSource(), l = A.createBiquadFilter(), g = A.createGain();
    s.buffer = on;
    l.type = loai;
    l.Q.value = q;
    l.frequency.setValueAtTime(f0, t);
    l.frequency.exponentialRampToValueAtTime(f1, t + dai);
    g.gain.setValueAtTime(to, t);
    g.gain.exponentialRampToValueAtTime(.001, t + dai);
    s.connect(l).connect(g).connect(o);
    s.start(t, Math.random() * .5, dai + .02);
  };
  const am = (o, t, dai, to, f0, f1, kieu = 'sine') => {
    const s = A.createOscillator(), g = A.createGain();
    s.type = kieu;
    s.frequency.setValueAtTime(f0, t);
    s.frequency.exponentialRampToValueAtTime(f1, t + dai);
    g.gain.setValueAtTime(to, t);
    g.gain.exponentialRampToValueAtTime(.001, t + dai);
    s.connect(g).connect(o);
    s.start(t);
    s.stop(t + dai + .02);
  };
  const KEU = {
    nem: (o, t) => { nhieu(o, t, .16, .5, 'bandpass', 500, 2400, 1.2); am(o, t, .05, .2, 260, 150, 'triangle'); },
    nang: (o, t) => { nhieu(o, t, .28, .9, 'bandpass', 350, 3200, 1.4); am(o, t, .12, .35, 180, 90); },
    gio: (o, t) => { nhieu(o, t, .55, 1.1, 'bandpass', 300, 2600, 2.5); nhieu(o, t + .06, .5, .5, 'bandpass', 900, 5200, 3); },
    sen: (o, t) => [392, 523, 659, 988].forEach((f, i) => am(o, t + i * .05, .7, .16, f, f)),
    suong: (o, t) => { nhieu(o, t, 1.1, .7, 'lowpass', 1600, 260); am(o, t, .9, .10, 330, 247); },
    phao: (o, t) => { nhieu(o, t, .7, 1.2, 'lowpass', 3200, 160); am(o, t, .28, 1.0, 130, 42); for (let i = 0; i < 6; i++) nhieu(o, t + .12 + i * .06, .05, .35, 'highpass', 3000, 5000); },
    no: (o, t) => { nhieu(o, t, .3, .8, 'lowpass', 2200, 180); am(o, t, .16, .7, 150, 55); },
    doi: (o, t) => { am(o, t, .10, .5, 240, 520, 'triangle'); nhieu(o, t, .06, .4, 'bandpass', 1200, 700, 3); },
    trong: (o, t) => { for (let i = 0; i < 3; i++) { am(o, t + i * .13, .28, .9, 140, 52); nhieu(o, t + i * .13, .08, .4, 'lowpass', 1200, 200); } }, // trống gọi linh thú
    roi: (o, t) => { am(o, t, .08, .35, 170, 80); nhieu(o, t, .07, .25, 'lowpass', 1400, 300); },
    bat: (o, t) => { nhieu(o, t, .05, .7, 'lowpass', 1500, 400); am(o, t + .02, .18, .35, 784, 1175, 'triangle'); am(o, t + .10, .28, .3, 1175, 1568, 'triangle'); },
    do_: (o, t) => { am(o, t, .5, .35, 988, 990); am(o, t, .35, .25, 1480, 1470); nhieu(o, t, .05, .5, 'highpass', 2500, 4000); },
    nap: (o, t) => nhieu(o, t, .18, .28, 'bandpass', 900, 1800, 2),
    napxong: (o, t) => { am(o, t, .06, .22, 520, 700, 'triangle'); },
    san: (o, t) => { am(o, t, .09, .18, 880, 880, 'triangle'); am(o, t + .07, .16, .16, 1320, 1320, 'triangle'); },
    can: (o, t) => am(o, t, .06, .12, 240, 200, 'triangle'),
    trung: (o, t) => am(o, t, .05, .25, 1500, 900, 'triangle'),
    dau: (o, t) => { am(o, t, .09, .32, 2300, 1500, 'triangle'); },
    ha: (o, t) => { am(o, t, .08, .3, 700, 700, 'triangle'); am(o, t + .09, .16, .3, 1050, 1050, 'triangle'); },
    dinh: (o, t) => nhieu(o, t, .10, .5, 'lowpass', 900, 200),
    gianh: (o, t) => [523, 659, 784].forEach((f, i) => am(o, t + i * .11, .22, .25, f, f, 'triangle')),
    mat: (o, t) => [440, 349, 262].forEach((f, i) => am(o, t + i * .13, .24, .25, f, f, 'triangle')),
    dem: (o, t) => am(o, t, .12, .22, 520, 520, 'triangle'),
    va: (o, t) => { nhieu(o, t, .22, 1, 'lowpass', 1800, 160); am(o, t, .16, .6, 110, 45, 'square'); },
    cua: (o, t) => { nhieu(o, t, .07, .5, 'lowpass', 900, 250); am(o, t, .06, .3, 140, 70); },
    nhat: (o, t) => { am(o, t, .08, .28, 660, 880, 'triangle'); am(o, t + .08, .14, .28, 990, 1180, 'triangle'); },
    bo: (o, t) => { for (let i = 0; i < 3; i++) am(o, t + i * .28, .22, .3, 620, 400, 'sawtooth'); },
    buoc: (o, t) => nhieu(o, t, .05, .16, 'lowpass', 700, 200)
  };
  let dc = null; // tiếng máy ô tô: hai sóng răng cưa qua bộ lọc, chạy liên tục, chỉ đổi cao độ và độ lớn
  const taoMay = () => {
    const g = A.createGain(), l = A.createBiquadFilter(), S = [1, 1.51].map(k => { const s = A.createOscillator(); s.type = 'sawtooth'; s.k = k; s.connect(l); s.start(); return s; });
    l.type = 'lowpass';
    g.gain.value = 0;
    l.connect(g).connect(ra);
    return {g, l, S};
  };
  return {
    mo,
    // mỗi khung hình: v là phần tốc độ 0..1, to là độ lớn, tho: máy trầm hay thanh
    may(v, to, thanh = 1) {
      if (!A || A.state != 'running' || !dc && !to)
        return;
      dc ??= taoMay();
      const t = A.currentTime, so = v * 3.6 % 1, f = (46 + 34 * v + 52 * (v < .95 ? so : 1)) * thanh;
      for (const s of dc.S) s.frequency.setTargetAtTime(f * s.k, t, .05);
      dc.l.frequency.setTargetAtTime(260 + 900 * v, t, .08);
      dc.g.gain.setTargetAtTime(tat ? 0 : to * (.10 + .10 * v), t, .08);
    },
    get tat() { return tat; },
    doi() { tat = !tat; nho.set('tat', tat ? 1 : 0); return tat; },
    keu(k, to = 1, lech = 0) {
      if (A && !tat && A.state == 'running' && to > .02)
        KEU[k](ngo(to, lech), A.currentTime);
    }
  };
}
