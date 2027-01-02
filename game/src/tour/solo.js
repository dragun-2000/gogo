// Dạo xã một mình: dựng xã như online.js nhưng không có đường dây nào tới máy chủ.
import {xa as dungXa} from '../village/index.js';
import {manXa} from '../village/screens.js';

const KHONG_MANG = {dangNoi: false, gui() {}, nhi() {}};

export function motMinh(game) {
  const xa = game.xa = dungXa(game, {noi: KHONG_MANG}), man = manXa(game, KHONG_MANG, xa, {motMinh: true}), {$} = game;
  $('xa-doi').textContent = 'Về trang đầu';
  $('xa-doi').after(Object.assign(document.createElement('a'), {id: 'tq-tin', href: '/thong-tin', textContent: 'Thông tin'}));
  game.choDau = () => xa.choDau();
  game.tick = dt => {
    game.tg += dt;
    xa.tick(dt);
  };
  game.ve = dt => xa.ve(dt);
  game.khiXong.push(() => man.moTrang());
  window.MANG = {noi: KHONG_MANG, xa, man}; // cho công cụ kiểm tra đọc
}
