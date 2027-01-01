// Menu chọn đường, mức khó, bật tắt tiếng
import {MAN} from '../data/tracks.js';
import {ANH_MAN} from './maps/index.js';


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
      b.style.setProperty('--a', `url("${ANH_MAN[i] || ANH_MAN[q.c == 2 ? 3 : 2]}")`);
      b.innerHTML = '<b></b><span></span><em></em>';
      b.children[0].textContent = q.n;
      b.children[1].textContent = (q.b - q.a >= 1000 ? ((q.b - q.a) / 1000).toFixed(1).replace('.', ',') + ' km' : (q.b - q.a) + ' m');
      if (k) {
        b.children[2].innerHTML = '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 3h10v2h4c0 4-1.500 6.500-4.600 7a5.500 5.500 0 0 1-3.400 2.700V18h3v3H8v-3h3v-3.300A5.500 5.500 0 0 1 7.600 12C4.500 11.500 3 9 3 5h4z"/></svg>';
        b.children[2].append(gio(k));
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
