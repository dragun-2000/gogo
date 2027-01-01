// Nối xã với máy chủ (server/world.js): gửi chỗ mình đứng, nhận người đang đi lại và nhân vật vắng mặt.
import {ketNoi} from '../network/connection.js';
import {MAN_XA, moXa, PHIEN_BAN} from '../network/protocol.js';
import {xa as dungXa} from './index.js';
import {manXa} from './screens.js';

export function khachXa(game) {
  const {TK} = window, q = TK?.q;
  // chỗ đứng lần trước, hướng máy chủ giữ bằng một byte
  const choCu = q => q?.cho && {...q.cho, huong: q.cho.huong / 255 * 2 * Math.PI};
  game.choCu = choCu(q);
  const noi = game.noi = ketNoi({
    nhi(b) {
      if (new Uint8Array(b, 0, 1)[0] == 4)
        xa.nhanCho(moXa(b));
    },
    chu(x) {
      if (x.k == 'chao') {
        if (x.pb != PHIEN_BAN) {
          noi.thoi();
          return man.nhac('Game vừa được cập nhật. Hãy tải lại trang.');
        }
        id = x.id;
        xa.guiLai();
        game.tet?.noiLai(x.id);
        man.ve();
      } else if (x.k == 'xa') {
        xa.nhanTen(id, x);
        man.ve();
      } else if (x.k == 'vang')
        xa.nhanVang(x.d);
      else if (x.k == 'ten')
        man.doiTen(x);
      else if (x.k == 'tet')
        game.tet?.tin(x);
      else if (x.k == 'loi')
        man.nhac(x.t);
    },
    mat(ma) {
      xa.matMang();
      man.ve();
      if (ma == 4001)
        man.nhac('Bạn vừa mở game ở một thẻ khác, thẻ này dừng lại.');
    }
  });
  let id = 0;
  const xa = game.xa = dungXa(game, {noi}), man = manXa(game, noi, xa);
  noi.chaoHoi = () => ({canh: MAN_XA});
  game.choDau = () => xa.choDau();
  game.tick = dt => {
    game.tg += dt;
    xa.tick(dt);
  };
  game.ve = dt => xa.ve(dt);
  game.khiXong.push(() => {
    man.moTrang();
    noi.mo();
    if (TK)
      TK.khiNoi = xa.nghe; // chat chung hiện lên đầu nhân vật
  });
  // vừa đăng nhập ngay trong xã: nhân vật của mình vào thay khách
  TK?.khiDoi(q => {
    if (!q)
      return;
    game.chonAnhHung(q.anh);
    if (!xa.vt.dat)
      game.choCu = choCu(q);
    noi.lai();
    man.den('xa');
  });
  window.MANG = {noi, xa, man}; // cho công cụ kiểm tra đọc
}
