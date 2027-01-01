// Bảng đăng nhập và đăng kí. moBang() trả true khi đã đăng nhập, false khi người chơi đóng bảng.
import {ANH_HUNG} from '../data/heroes.js';
import {CHAN_DUNG} from '../ui/portraits/index.js';
import {ic} from './icons.js';

export const goiTk = async (viec, than = {}) => {
  let r;
  try {
    r = await fetch('/tai-khoan/' + viec, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(than)});
  } catch { throw Error('Chưa nối được máy chủ, bạn thử lại nhé.'); }
  const x = await r.json().catch(() => ({}));
  if (!r.ok)
    throw Error(x.loi || 'Máy chủ đang bận, bạn thử lại sau ít phút.');
  return x;
};

// Khung bảng giữa màn hình: nhớ chỗ đang đứng để trả lại tiêu điểm, Esc hoặc bấm ra ngoài là đóng
export function khungBang(ten, than, khiDong) {
  document.getElementById('xh-bang')?.dong();
  const e = document.createElement('div'), cu = document.activeElement;
  e.id = 'xh-bang';
  e.setAttribute('role', 'dialog');
  e.setAttribute('aria-modal', 'true');
  e.setAttribute('aria-label', ten);
  e.innerHTML = `<div><button type="button" class="tat" aria-label="Đóng">${ic('dong')}</button>${than}</div>`;
  const phim = ev => {
    if (ev.code == 'Escape')
      e.dong();
    else if (ev.code == 'Tab') { // giữ phím Tab trong bảng
      const L = [...e.querySelectorAll('button,input')].filter(q => !q.disabled && q.offsetParent), i = L.indexOf(document.activeElement);
      if (i < 0 || (ev.shiftKey ? !i : i == L.length - 1)) {
        ev.preventDefault();
        L.at(ev.shiftKey ? -1 : 0)?.focus();
      }
    }
    ev.stopImmediatePropagation(); // không lọt xuống nhân vật
  };
  e.dong = kq => {
    if (!e.isConnected)
      return;
    e.remove();
    removeEventListener('keydown', phim, true);
    removeEventListener('keyup', chan, true);
    cu?.focus?.({preventScroll: true});
    khiDong?.(kq);
  };
  const chan = ev => ev.stopImmediatePropagation();
  addEventListener('keydown', phim, true);
  addEventListener('keyup', chan, true);
  e.addEventListener('pointerdown', ev => { if (ev.target == e) e.dong(); });
  e.querySelector('.tat').onclick = () => e.dong();
  document.body.append(e);
  return e;
}

export const moBang = vi => new Promise(xong => {
  const {TK} = window;
  const e = khungBang('Đăng nhập', `<h2></h2><p></p>
<div role="tablist"><button type="button" role="tab" data-the="dk">Tạo tài khoản</button><button type="button" role="tab" data-the="dn">Đăng nhập</button></div>
<form class="dk" data-o="dk"><label>Tên nhân vật<input name="ten" maxlength="14" autocomplete="nickname" spellcheck="false" placeholder="Mọi người sẽ thấy tên này"></label>
<label>Tên đăng nhập<input name="dn" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Chữ không dấu và số"></label>
<label>Mật khẩu<input name="mk" type="password" maxlength="72" autocomplete="new-password" placeholder="Ít nhất 8 kí tự"></label>
<fieldset><legend>Anh hùng của bạn</legend><div>${ANH_HUNG.map(a => `<button type="button" data-anh="${a.id}" aria-label="${a.ten}" title="${a.ten}" style="--m:${a.mau}"><img src="${CHAN_DUNG[a.id]}" alt=""></button>`).join('')}</div></fieldset>
<p class="loi" role="alert"></p><button class="chinh">Tạo và vào chơi</button></form>
<form data-o="dn"><label>Tên đăng nhập<input name="dn" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false"></label>
<label>Mật khẩu<input name="mk" type="password" maxlength="72" autocomplete="current-password"></label>
<p class="loi" role="alert"></p><button class="chinh">Đăng nhập</button></form>`, kq => xong(!!kq));
  const $ = q => e.querySelector(q), doc = k => { try { return localStorage.getItem('chaybay.' + k); } catch { return null; } };
  let anh = ANH_HUNG.some(a => a.id == doc('nv')) ? doc('nv') : ANH_HUNG[Math.random() * ANH_HUNG.length | 0].id;
  const veAnh = () => e.querySelectorAll('[data-anh]').forEach(b => b.setAttribute('aria-pressed', b.dataset.anh == anh));
  e.querySelectorAll('[data-anh]').forEach(b => b.onclick = () => { anh = b.dataset.anh; veAnh(); });
  const the = k => {
    e.querySelectorAll('[data-o]').forEach(f => { f.hidden = f.dataset.o != k; });
    e.querySelectorAll('[data-the]').forEach(b => { b.setAttribute('aria-selected', b.dataset.the == k); b.setAttribute('aria-pressed', b.dataset.the == k); });
    $('h2').textContent = k == 'dk' ? 'Tạo tài khoản' : 'Đăng nhập';
    $('p').textContent = vi || 'Có tài khoản thì giữ được nhân vật, chơi online và trò chuyện với mọi người.';
    $(`[data-o=${k}] input`).focus();
  };
  e.querySelectorAll('[data-the]').forEach(b => b.onclick = () => the(b.dataset.the));
  for (const f of e.querySelectorAll('form'))
    f.onsubmit = async ev => {
      ev.preventDefault();
      const nut = f.querySelector('.chinh'), loi = f.querySelector('.loi'), d = Object.fromEntries(new FormData(f)), dk = f.dataset.o == 'dk';
      const thieu = [...f.querySelectorAll('input')].find(i => !i.value.trim());
      if (thieu) {
        loi.textContent = 'Bạn điền đủ các ô nhé.';
        return thieu.focus();
      }
      nut.disabled = true;
      loi.textContent = '';
      try {
        const x = await goiTk(dk ? 'dang-ki' : 'dang-nhap', dk ? {...d, anh} : d);
        try { localStorage.setItem('chaybay.daco', 1); } catch {}
        TK.dat(x);
        e.dong(true);
      } catch (q) {
        loi.textContent = q.message;
        nut.disabled = false;
      }
    };
  veAnh();
  the(doc('daco') ? 'dn' : 'dk'); // máy này từng đăng nhập thì mở sẵn ô đăng nhập
});
