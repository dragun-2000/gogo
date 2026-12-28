// Âm thanh
export function amThanh(game) {
  const {nho} = game;

  // ---- âm thanh
  game.ac = null;
  game.cam_ = nho.get('tat') == '1';

  const keu = (f, d = .12, k = 'square', v = .05, f2 = f) => {
    if (game.cam_ || game.phatLai || !game.ac)
      return;
    const t = game.ac.currentTime, o = game.ac.createOscillator(), g = game.ac.createGain();
    o.type = k;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(game.ac.destination);
    o.start(t);
    o.stop(t + d);
  };

  Object.assign(game, {keu});
}
