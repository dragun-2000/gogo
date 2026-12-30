// Tiếng súng, nổ, thay đạn... tổng hợp bằng WebAudio, không cần tải tệp âm thanh nào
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
    'canh-sat-dai': (o, t) => { nhieu(o, t, .09, .55, 'bandpass', 1900, 500); am(o, t, .06, .5, 190, 70); nhieu(o, t + .035, .03, .12, 'highpass', 4000, 5000); },
    'ke-trom-dai': (o, t) => { nhieu(o, t, .16, 1, 'lowpass', 5200, 420); am(o, t, .11, .9, 150, 45); nhieu(o, t + .05, .22, .16, 'bandpass', 900, 300); },
    'canh-sat-ngan': (o, t) => { nhieu(o, t, .12, .9, 'lowpass', 6500, 700); am(o, t, .07, .6, 240, 80); },
    'ke-trom-ngan': (o, t) => { nhieu(o, t, .22, 1.1, 'lowpass', 4600, 300); am(o, t, .15, 1, 130, 38); },
    no: (o, t) => { nhieu(o, t, 1.3, 1.6, 'lowpass', 2200, 60); am(o, t, .5, 1.5, 90, 24); },
    choang: (o, t) => { nhieu(o, t, .35, 1.4, 'highpass', 900, 2500); am(o, t + .05, 1.6, .10, 3300, 3200); },
    nap: (o, t) => { nhieu(o, t, .04, .35, 'bandpass', 2400, 1500, 4); nhieu(o, t + .42, .05, .4, 'bandpass', 1500, 900, 4); },
    napxong: (o, t) => { nhieu(o, t, .03, .45, 'bandpass', 3000, 1800, 4); nhieu(o, t + .09, .04, .45, 'bandpass', 1900, 1200, 4); },
    can: (o, t) => nhieu(o, t, .025, .3, 'bandpass', 3500, 3000, 5),
    trung: (o, t) => am(o, t, .05, .25, 1500, 900, 'triangle'),
    dau: (o, t) => { am(o, t, .09, .32, 2300, 1500, 'triangle'); },
    ha: (o, t) => { am(o, t, .08, .3, 700, 700, 'triangle'); am(o, t + .09, .16, .3, 1050, 1050, 'triangle'); },
    dinh: (o, t) => nhieu(o, t, .10, .5, 'lowpass', 900, 200),
    gianh: (o, t) => [523, 659, 784].forEach((f, i) => am(o, t + i * .11, .22, .25, f, f, 'triangle')),
    mat: (o, t) => [440, 349, 262].forEach((f, i) => am(o, t + i * .13, .24, .25, f, f, 'triangle')),
    dem: (o, t) => am(o, t, .12, .22, 520, 520, 'triangle'),
    buoc: (o, t) => nhieu(o, t, .05, .16, 'lowpass', 700, 200)
  };
  return {
    mo,
    get tat() { return tat; },
    doi() { tat = !tat; nho.set('tat', tat ? 1 : 0); return tat; },
    keu(k, to = 1, lech = 0) {
      if (A && !tat && A.state == 'running' && to > .02)
        KEU[k](ngo(to, lech), A.currentTime);
    }
  };
}
