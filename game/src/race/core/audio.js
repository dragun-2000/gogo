// Âm thanh
// Tiếng báo hiệu, thay cho chữ khi chơi trên điện thoại: mỗi loại tin một tiếng dễ phân biệt.
// Loa điện thoại gần như không phát được tiếng dưới 200 Hz. Mỗi nốt: [trễ, cao độ, dài, kiểu, to, cao độ cuối]
export const HIEU = {
  nham: [[0, 520, .1, 'square', .07, 780], [.12, 780, .17, 'square', .07, 1250]], // hai tiếng vút lên: đang bị nhắm
  lach: [[0, 950, .09, 'square', .06], [.12, 600, .09, 'square', .07], [.24, 950, .11, 'square', .06]], // cao, thấp, cao: lách
  dinh: [[0, 420, .32, 'sawtooth', .1, 90]],
  trung: [[0, 520, .12, 'sawtooth', .08, 260], [.12, 330, .18, 'sawtooth', .08, 160]],
  chan: [[0, 500, .16, 'triangle', .1, 900], [.12, 1400, .25, 'sine', .08]],
  ha: [[0, 980, .16, 'triangle', .09, 420]],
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
    const ta = document.body.classList.contains('ta');
    if (ta && f < 200) { // loa điện thoại không phát được tiếng trầm: nâng lên cho nghe thấy
      f *= 2.4;
      f2 *= 2.4;
      k = 'triangle';
    }
    const t = game.ac.currentTime + tre, o = game.ac.createOscillator(), g = game.ac.createGain();
    o.type = k;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d);
    g.gain.setValueAtTime(v * (ta ? 1.8 : 1), t); // loa điện thoại nhỏ
    g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(game.loa);
    o.start(t);
    o.stop(t + d);
  };

  const hieu = id => {
    for (const [tre, f, d, k, v, f2] of HIEU[id] ?? [])
      keu(f, d, k, v, f2, tre);
  };

  // Mở loa. Phải gọi đúng lúc người chơi vừa chạm, trình duyệt mới cho kêu.
  // iPhone coi tiếng của trang web là tiếng phụ nên gạt nút im lặng bên hông là mất hết; báo cho máy biết đây là
  // tiếng chính thì vẫn nghe được. Máy cũ chưa có audioSession thì phát kèm một tệp im lặng, tác dụng như nhau.
  const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1;
  let im = null;
  const loaChinh = () => {
    try {
      if (navigator.audioSession) {
        navigator.audioSession.type = game.cam_ ? 'ambient' : 'playback';
        return;
      }
    } catch {}
    if (!IOS || game.cam_)
      return im?.pause();
    if (!im) {
      const n = 4000, v = new DataView(new ArrayBuffer(44 + n)), chu = (p, s) => [...s].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0)));
      chu(0, 'RIFF'); v.setUint32(4, 36 + n, true); chu(8, 'WAVEfmt ');
      v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
      chu(36, 'data'); v.setUint32(40, n, true);
      for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
      im = new Audio(URL.createObjectURL(new Blob([v], {type: 'audio/wav'})));
      im.loop = true;
      im.setAttribute('playsinline', '');
    }
    im.play().catch(() => {});
  };
  const mo = () => {
    loaChinh();
    if (!game.ac || game.ac.state == 'closed')
      try {
        const ac = new (window.AudioContext || window.webkitAudioContext)(), nen = ac.createDynamicsCompressor(), to = ac.createGain();
        // ép bớt lúc nhiều tiếng chồng nhau rồi mới nâng chung, để loa nhỏ nghe rõ mà không rè
        nen.threshold.value = -20;
        nen.ratio.value = 5;
        nen.attack.value = .004;
        nen.release.value = .18;
        to.gain.value = 1.5;
        game.loa = ac.createGain();
        game.loa.connect(nen).connect(to).connect(ac.destination);
        game.ac = ac;
      } catch {}
    game.ac?.resume?.().catch?.(() => {});
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      im?.pause();
      game.ac?.suspend?.();
    } else if (game.ac)
      mo();
  });

  Object.assign(game, {keu, hieu, mo, loaChinh});
}
