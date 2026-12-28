// Bảng thông tin khi chạy, tên trên đầu đối thủ
export function hud(game) {
  const {RC, $, veNut, me, gio, cl} = game;

  // ---- giao diện
  const nhan = RC.slice(1).map(r => {
    const e = document.createElement('div');
    e.className = 'ten';
    e.style.setProperty('--m', r.mau);
    $('nhan').append(e);
    return e;
  });
  const cham = RC.map(r => {
    const e = document.createElement('i');
    e.style.background = r.mau;
    if (!r.i)
      e.className = 'toi';
    $('duong').append(e);
    return e;
  });
  game.hu = '';

  const veHud = f => {
    veNut();
    const s = [me.hg, me.bay, me.kh, Math.ceil(me.toc * 4), Math.floor(game.tDua * 10), Math.ceil(me.st * 10), game.pha].join();
    if (s == game.hu && !f)
      return;
    game.hu = s;
    $('hg').textContent = me.hg;
    $('gio2').textContent = gio(game.tDua);
    $('sb').textContent = me.bay;
    document.querySelectorAll('.sl').forEach(e => e.textContent = me.bay);
    $('nhan').classList.toggle('tat', game.pha == 'dem' || me.st > 0);
    document.querySelectorAll('.dat').forEach(b => b.disabled = !me.bay);
    $('ht').hidden = me.toc <= 0;
    $('ht').style.setProperty('--p', me.toc / 4);
    $('hk').hidden = !me.kh;
    $('conl').textContent = Math.max(0, Math.round(game.M.b - me.m)) + ' m';
    cham.forEach((e, i) => e.style.left = cl((RC[i].m - game.M.a) / (game.M.b - game.M.a), 0, 1) * 100 + '%');
    const g = $('giua');
    if (game.pha == 'dem') {
      const n = Math.ceil(game.dem - .6);
      g.className = 'choi so';
      g.innerHTML = '<b></b>';
      g.firstChild.textContent = n > 0 ? n : 'Chạy!';
    } else if (me.st > 0) {
      g.className = 'choi so xau';
      g.innerHTML = '<b></b><span>Hồi sinh sau</span>';
      g.firstChild.textContent = Math.ceil(me.st);
    } else {
      g.className = 'choi';
      if (g.firstChild)
        g.textContent = '';
    }
  };

  game.veHud = veHud;
  Object.assign(game, {nhan, cham});
}
