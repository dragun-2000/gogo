// Âm thanh
// Tiếng báo hiệu, thay cho chữ khi chơi trên điện thoại: mỗi loại tin một tiếng dễ phân biệt.
// Loa điện thoại gần như không phát được tiếng dưới 200 Hz. Mỗi nốt: [trễ, cao độ, dài, kiểu, to, cao độ cuối]
export const HIEU = {
  nhay: [[0, 520, .1, 'square', .07, 780], [.12, 780, .17, 'square', .07, 1250]], // hai tiếng vút lên: nhảy
  lach: [[0, 950, .09, 'square', .06], [.12, 600, .09, 'square', .07], [.24, 950, .11, 'square', .06]], // cao, thấp, cao: lách
  dinh: [[0, 420, .32, 'sawtooth', .1, 90]],
  trung: [[0, 520, .12, 'sawtooth', .08, 260], [.12, 330, .18, 'sawtooth', .08, 160]],
  chan: [[0, 500, .16, 'triangle', .1, 900], [.12, 1400, .25, 'sine', .08]],
  ne: [[0, 1200, .07, 'sine', .08], [.08, 1650, .12, 'sine', .08]],
  ha: [[0, 980, .16, 'triangle', .09, 420]],
  truot: [[0, 480, .14, 'triangle', .06, 340]],
  khong: [[0, 230, .08, 'square', .05]],
  toc: [[0, 520, .08, 'triangle', .1], [.07, 700, .08, 'triangle', .1], [.14, 1040, .16, 'triangle', .1]],
  khien: [[0, 700, .14, 'sine', .11], [.1, 1050, .35, 'sine', .1]],
  go: [[0, 1100, .08, 'triangle', .1], [.08, 880, .08, 'triangle', .1], [.16, 660, .14, 'triangle', .1]],
  // sự kiện bất ngờ
  suong: [[0, 700, 1, 'sine', .08, 280]],
  ten: [[0, 1900, .22, 'sine', .07, 900], [.18, 1900, .22, 'sine', .07, 900], [.36, 1900, .26, 'sine', .07, 900]],
  trong: [[0, 300, .1, 'square', .09, 200], [.16, 300, .1, 'square', .09, 200], [.32, 300, .16, 'square', .1, 180]],
  coc: [[0, 240, .4, 'sawtooth', .07, 760]],
  nom: [[0, 1500, .45, 'triangle', .1, 380]],
  canh: [[0, 392, .14, 'sawtooth', .07], [.17, 392, .14, 'sawtooth', .07], [.34, 523, .32, 'sawtooth', .07]]
};

export function amThanh(game) {
  const {nho} = game;

  // ---- âm thanh
  game.ac = null;
  game.cam_ = nho.get('tat') == '1';

  const keu = (f, d = .12, k = 'square', v = .05, f2 = f, tre = 0) => {
    if (game.cam_ || game.phatLai || !game.ac)
      return;
    const t = game.ac.currentTime + tre, o = game.ac.createOscillator(), g = game.ac.createGain();
    o.type = k;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d);
    g.gain.setValueAtTime(v * (document.body.classList.contains('ta') ? 1.8 : 1), t); // loa điện thoại nhỏ
    g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(game.ac.destination);
    o.start(t);
    o.stop(t + d);
  };

  const hieu = id => {
    for (const [tre, f, d, k, v, f2] of HIEU[id] ?? [])
      keu(f, d, k, v, f2, tre);
  };

  Object.assign(game, {keu, hieu});
}
