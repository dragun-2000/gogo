// Menu chọn đường, mức khó, bật tắt tiếng
import {MAN} from '../data/tracks.js';


export function menu(game) {
  const {$, nho, tam, batdau, veMenu, gio, chg, mo} = game;

  const am = () => {
    $('am').setAttribute('aria-label', game.cam_ ? 'Bật tiếng' : 'Tắt tiếng');
    $('am').classList.toggle('tat', game.cam_);
  };
  document.querySelectorAll('[data-nghe]').forEach(b => b.onclick = () => {
    mo();
    game.hieu(b.dataset.nghe);
  });
  $('am').onclick = () => {
    game.cam_ = !game.cam_;
    nho.set('tat', game.cam_ ? 1 : 0);
    am();
    mo();
    $('am').blur();
  };
  am();
  $('tam').onclick = () => {
    $('tam').blur();
    tam(!game.dung);
  };
  $('chtiep').onclick = () => tam(false);
  $('lai').onclick = $('dlai').onclick = () => batdau(game.man);
  $('tiepm').onclick = () => batdau(game.man + 1);
  document.querySelectorAll('.vmenu').forEach(b => b.onclick = veMenu);

  const veDs = () => {
    const u = $('ds');
    u.textContent = '';
    MAN.forEach((q, i) => {
      const b = document.createElement('button'), k = +nho.get('kl' + i + game.kho);
      b.className = 'mn' + (q.dai ? ' dai' : '');
      b.innerHTML = '<b></b><span></span><em></em>';
      b.children[0].textContent = q.n;
      b.children[1].textContent = q.d;
      b.children[2].textContent = (q.b - q.a >= 1000 ? ((q.b - q.a) / 1000).toFixed(1).replace('.', ',') + ' km' : (q.b - q.a) + ' m');
      if (k) {
        const z = document.createElement('small');
        z.textContent = 'kỷ lục ' + gio(k);
        b.children[2].append(z);
      }
      b.setAttribute('aria-pressed', i == game.man);
      b.onclick = () => {
        game.man = i;
        if (q.c == chg) {
          game.M = q;
          game.cy0 = null;
        }
        veDs();
      };
      u.append(b);
    });
    document.querySelectorAll('[data-kho]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kho == game.kho));
  };

  game.veDs = veDs;
  document.querySelectorAll('[data-kho]').forEach(b => b.onclick = () => {
    game.kho = b.dataset.kho;
    nho.set('kho', game.kho);
    veDs();
  });
  $('bd').onclick = () => {
    mo();
    game.ngang();
    batdau(game.man);
  };
}
