// Một nhịp của trận: đếm ngược, bước chạy, kiểm kết thúc
export function nhip(game) {
  const {keu, capBay, batngo, capPhuc, capChieu, RC, buoc, xep, PO, D, me, bao, bang} = game;


  const tick = dt => {
    if (game.dung || game.canXoay?.())
      return;
    game.tg += dt;
    if (game.pha == 'dem') {
      const a = Math.ceil(game.dem - .6);
      game.dem -= dt;
      const b = Math.ceil(game.dem - .6);
      if (a != b)
        keu(b > 0 ? 440 : 880, b > 0 ? .13 : .35, 'triangle', .05);
      if (game.dem <= .6)
        game.pha = 'chay';
    }
    if (game.pha == 'chay' || game.pha == 'xong') {
      let n = Math.max(1, Math.ceil(dt / .02));
      const h = dt / n;
      while (n--) {
        game.tDua += h;
        capBay(h);
        batngo(h);
        capPhuc(h);
        capChieu();
        for (const r of RC)
          buoc(r, h);
      }
      xep();
      for (const [i, , ten] of PO) {
        const m = (i - D.S) * 4;
        if (m > game.M.a + 5 && m < game.M.b - 5 && me.m > m && me.m < m + 20 && !game.mocQ.has(i)) {
          game.mocQ.add(i);
          bao(ten, 'moc');
        }
      }
      if (game.pha == 'chay' && me.xong && (game.tn -= dt) <= 0)
        bang();
    }
    if (game.dem > 0 && game.pha == 'chay')
      game.dem -= dt;
  };

  Object.assign(game, {tick});
}
