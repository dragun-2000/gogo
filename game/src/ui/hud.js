// Bảng thông tin khi chạy, tên trên đầu đối thủ
import {CHAN_DUNG} from './portraits/index.js';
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
    e.style.setProperty('--m', r.mau);
    if (!r.i)
      e.className = 'toi';
    $('duong').append(e);
    return e;
  });
  game.hu = '';

  const veHud = f => {
    veNut();
    const s = [me.hg, me.kh, Math.ceil(me.toc * 4), Math.floor(game.tDua * 10), Math.ceil(me.st * 10), game.pha].join();
    if (s == game.hu && !f)
      return;
    game.hu = s;
    $('hg').textContent = me.hg;
    $('gio2').textContent = gio(game.tDua);
    $('nhan').classList.toggle('tat', game.pha == 'dem' || me.st > 0);
    $('ht').hidden = me.toc <= 0;
    $('ht').style.setProperty('--p', me.toc / 4);
    $('hk').hidden = !me.kh;
    $('conl').textContent = Math.max(0, Math.round(game.M.b - me.m)) + ' m';
    RC.forEach((r, i) => {
      cham[i].style.left = cl((r.m - game.M.a) / (game.M.b - game.M.a), 0, 1) * 100 + '%';
      if (r.anh && cham[i].anh != r.anh.id)
        cham[i].style.backgroundImage = `url("${CHAN_DUNG[cham[i].anh = r.anh.id]}")`;
    });
    $('duong').style.setProperty('--p', cl((me.m - game.M.a) / (game.M.b - game.M.a), 0, 1));
    const g = $('giua');
    if (game.pha == 'dem') {
      const n = Math.ceil(game.dem - .6);
      g.className = 'choi so';
      const so = n > 0 ? n + '' : 'Chạy!';
      if (g.textContent != so) { // chỉ dựng lại khi đổi số, để chữ bật ra đúng một lần
        g.innerHTML = '<b></b>';
        g.firstChild.textContent = so;
      }
    } else if (me.st > 0) {
      g.className = 'choi so xau';
      const so = Math.ceil(me.st) + '';
      if (g.firstChild?.textContent != so || g.childNodes.length < 2) {
        g.innerHTML = '<b></b><span>Hồi sinh sau</span>';
        g.firstChild.textContent = so;
      }
    } else {
      g.className = 'choi';
      if (g.firstChild)
        g.textContent = '';
    }
  };

  game.veHud = veHud;
  Object.assign(game, {nhan, cham, chanDung: CHAN_DUNG});
}
