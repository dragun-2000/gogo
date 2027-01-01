// Tay giơ lên rồi vung ra khi ra chiêu; màn chọn tướng (ui/hero-select) cũng dùng
export const vungTay = game => {
  const {cl, lp} = game;
  return (o, r) => {
    const x = game.tDua - r.ra.t0,
      a = x < .5 ? cl(x / .25, 0, 1) : 1 - cl((x - .55) / .15, 0, 1), len = x < .5;
    for (const [s, co] of [[o.R, true], [o.L, r.ra.c.kieu != 'duoi']])
      if (co) {
        s[0].rotation.x = lp(s[0].rotation.x, len ? -2.8 : -1.45, a);
        s[1].rotation.x = lp(s[1].rotation.x, len ? -.4 : -.05, a);
      }
  };
};
