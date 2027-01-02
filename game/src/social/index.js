// Lớp chung trên mọi trang của bản web: nút tài khoản góc trái, danh sách online góc phải, chat chung, lời mời chơi.
// Gói tải riêng sau khung trang (session.js gọi), nối tới máy chủ bằng đường dây riêng: server/social.js.
import {CHAN_DUNG} from '../ui/portraits/index.js';
import {ANH_HUNG} from '../data/heroes.js';
import {ketNoi} from '../network/connection.js';
import anhBan from '../ui/maps/shooter-small.webp';
import anhCon from '../ui/maps/nem-con-small.webp';
import anhDua from '../ui/maps/race-small.webp';
import {moHuongDan} from '../guide/index.js';
import {ic} from './icons.js';
import {goiTk, khungBang, moBang} from './login.js';
import kieu from './style.css' with {type: 'text'};

const {TK} = window;
const TRO = {
  con: {ten: 'Loạn 12 Linh Thú', anh: anhCon, h: q => `m=1&ban=1&con=1&phong=${q.phong}`},
  ban: {ten: 'Shoot', anh: anhBan, h: q => `m=1&ban=1&phong=${q.phong}`},
  dua: {ten: 'Chạy đua', anh: anhDua, h: q => `dua=1&m=${q.man ?? 1}&phong=${q.phong}`}
};
const NOI = {chon: 'Trang chọn', xa: 'Đang dạo xã', hoc: 'Đang học', dua: 'Chạy đua', ban: 'Shoot', con: 'Loạn 12 Linh Thú', xo: 'Cờ X O'};
const gon = matchMedia('(max-width:900px),(max-height:500px)');
const trongPhong = () => /dua|ban|con/.test(TK.o.o); // phòng chờ của ba trò đã kín chỗ: hai bảng đóng sẵn, bấm mới mở
const doc = k => { try { return localStorage.getItem('chaybay.xh.' + k); } catch { return null; } };
const ghi = (k, v) => { try { localStorage.setItem('chaybay.xh.' + k, v); } catch {} };
const mau = a => ANH_HUNG.find(q => q.id == a)?.sang || '#e9c477';
const tao = (the, chu, lop) => { const e = document.createElement(the); if (chu != null) e.textContent = chu; if (lop) e.className = lop; return e; };
const hinh = a => Object.assign(new Image(), {src: CHAN_DUNG[a] || CHAN_DUNG[ANH_HUNG[0].id], alt: ''});

document.head.append(Object.assign(document.createElement('style'), {textContent: kieu}));
const khung = (id, html) => { const e = tao('div', null, 'xh'); e.id = id; e.innerHTML = html; document.body.append(e); return e; };
const toi = khung('xh-toi', '<button type="button" aria-expanded="false"></button><div hidden></div>');
const on = khung('xh-on', '<button type="button"><i></i><span></span></button><div hidden><ul></ul></div>');
const chat = khung('xh-chat', `<ul aria-hidden="true"></ul><div hidden><h2>Trò chuyện chung<button type="button" aria-label="Thu bảng trò chuyện">${ic('dong')}</button></h2><ol aria-live="polite"></ol>
<form autocomplete="off"><input maxlength="80" aria-label="Viết lời nhắn cho mọi người" placeholder="Nhắn cho mọi người"><button aria-label="Gửi">${ic('gui')}</button></form><button type="button" class="hoi">Đăng nhập để trò chuyện</button></div><button type="button">${ic('noi')}<span>Trò chuyện</span><u hidden></u></button>`);
const moi = khung('xh-moi', '');
moi.setAttribute('role', 'status');

let id = null, khach = 0, noiDc = false, chuaDoc = 0, henCau = 0;
const ds = new Map(), cau = [], an = new Set((doc('an') || '').split(',').filter(Boolean).map(Number));

// ---- lời báo và lời mời
const bao = (t, giay = 4) => {
  const e = tao('article');
  e.append(tao('p', t));
  moi.append(e);
  setTimeout(() => e.remove(), giay * 1000);
  return e;
};
const vaoPhong = q => {
  const h = TRO[q.choi].h(q);
  if (location.hash.slice(1) == h && window.ROI)
    return;
  window.ROI = 1;
  location.hash = h;
  location.reload();
};
// đã đứng sẵn trong đúng phòng đó thì khỏi tải lại
const oPhong = q => TK.o.phong == q.phong;
const nhanMoi = x => {
  if (an.has(x.tu) || TK.o.dau)
    return noi.gui({k: 'tl', tu: x.tu, v: false});
  moi.querySelector(`[data-tu="${x.tu}"]`)?.remove();
  const e = tao('article'), p = tao('p'), vao = tao('button', 'Vào chơi', 'chinh'), thoi = tao('button', 'Để sau');
  e.dataset.tu = x.tu;
  p.append(tao('b', x.ten), ` mời bạn chơi ${TRO[x.choi].ten}`);
  e.append(hinh(x.anh), p, vao, thoi);
  const het = setTimeout(() => e.remove(), x.han * 1000);
  const tra = v => { clearTimeout(het); e.remove(); noi.gui({k: 'tl', tu: x.tu, v}); };
  vao.onclick = () => { tra(true); oPhong(x) || setTimeout(vaoPhong, 120, x); };
  thoi.onclick = () => tra(false);
  moi.append(e);
};
const cho = new Map(); // mình đã mời ai: id → {choi, phong, e}
const daMoi = x => {
  const e = bao(`Đã mời ${x.ten} chơi ${TRO[x.choi].ten}, đang chờ trả lời`, x.han);
  cho.set(x.id, {...x, e});
};
const traLoi = x => {
  const q = cho.get(x.id);
  q?.e.remove();
  cho.delete(x.id);
  if (!x.v)
    return q && bao(`${x.ten} chưa chơi được lúc này`);
  if (oPhong(x))
    return bao(`${x.ten} đang vào phòng`);
  if (!q)
    return; // lời mời gửi từ thẻ khác
  if (TK.o.dau) { // đang dở trận: đừng kéo đi, để tự bấm
    const e = bao(`${x.ten} đã vào phòng ${x.phong} chờ bạn`, 30), b = tao('button', 'Tới phòng', 'chinh');
    b.onclick = () => vaoPhong(x);
    return e.append(b);
  }
  bao(`${x.ten} đồng ý! Đang đưa bạn vào phòng`);
  setTimeout(vaoPhong, 900, x);
};

// bấm vào một người: chọn trò để mời, hoặc ẩn lời nhắn của người đó
const moNguoi = async (i, ten) => {
  if (!await TK.can('Đăng nhập để mời bạn chơi cùng.') || i == TK.q.id)
    return;
  const q = ds.get(i), che = an.has(i);
  const e = khungBang('Mời ' + ten, `<h2></h2><p></p><div class="tro">${Object.entries(TRO).filter(([k]) => !window.TAT?.includes(k)).map(([k, t]) => `<button type="button" data-tro="${k}" style="--a:url('${t.anh}')">${t.ten}</button>`).join('')}</div><button type="button" class="che" style="margin-top:12px;width:100%"></button>`);
  e.querySelector('h2').textContent = `Mời ${ten}`;
  e.querySelector('p').textContent = !q ? 'Bạn ấy không còn online.' : q[4] ? q[3] == 'hoc' ? 'Bạn ấy đang học bài, chờ một lát nhé.' : 'Bạn ấy đang trong trận, chờ một lát nhé.' : 'Chọn trò, hai bạn sẽ vào chung một phòng.';
  e.querySelectorAll('[data-tro]').forEach(b => { b.disabled = !q || !!q[4]; b.onclick = () => { noi.gui({k: 'moi', id: i, choi: b.dataset.tro}); e.dong(); }; });
  const b = e.querySelector('.che');
  b.textContent = che ? 'Hiện lại lời nhắn của người này' : 'Ẩn lời nhắn của người này';
  b.onclick = () => {
    che ? an.delete(i) : an.add(i);
    ghi('an', [...an].join());
    e.dong();
    veChat();
  };
};

// ---- góc phải: danh sách online
const veOn = () => {
  const L = [...ds.values()].sort((a, b) => (a[0] == id) - (b[0] == id) || a[4] - b[4] || a[1].localeCompare(b[1], 'vi'));
  on.classList.toggle('mat', !noiDc);
  on.querySelector('span').textContent = noiDc ? `${L.length} online` : 'Đang nối';
  if (on.lastElementChild.hidden)
    return;
  const u = on.querySelector('ul');
  u.replaceChildren(...L.map(([i, ten, anh, o, dau]) => {
    const li = tao('li', null, (i == id ? 'toi' : '') + (dau ? ' ban' : '')), b = tao('button'), s = tao('span');
    b.type = 'button';
    s.append(tao('b', i == id ? ten + ' (bạn)' : ten), tao('small', dau && o != 'hoc' ? 'Trong trận, ' + NOI[o] : NOI[o]));
    b.append(hinh(anh), s);
    b.disabled = i == id;
    b.setAttribute('aria-label', i == id ? ten : `Mời ${ten} chơi cùng`);
    b.onclick = () => moNguoi(i, ten);
    li.append(b);
    return li;
  }), ...(L.length ? [] : [tao('p', 'Chưa có ai đăng nhập. Bạn vào trước nhé!', 'trong')]), ...(khach ? [tao('p', `${khach} khách đang xem`, 'trong')] : []));
};
const moOn = co => {
  on.lastElementChild.hidden = !co;
  on.firstElementChild.setAttribute('aria-expanded', co);
  if (co && gon.matches)
    moChat(false);
  veOn();
};
on.firstElementChild.onclick = () => { const co = on.lastElementChild.hidden; if (!trongPhong()) ghi('on', co ? 1 : 0); moOn(co); };

// ---- chat chung
const [cauMoi, bangChat, nutChat] = chat.children, ol = chat.querySelector('ol'), nhap = chat.querySelector('input');
const dongCau = q => {
  const li = tao('li'), b = tao('button', q.ten);
  b.type = 'button';
  b.style.setProperty('--m', mau(q.anh));
  b.onclick = () => moNguoi(q.id, q.ten);
  li.append(b, ': ' + q.t);
  li.title = new Date(q.luc).toLocaleTimeString('vi', {hour: '2-digit', minute: '2-digit'});
  return li;
};
const cuoi = () => { ol.scrollTop = ol.scrollHeight; };
const veChat = () => {
  const L = cau.filter(q => !an.has(q.id));
  ol.replaceChildren(...L.map(dongCau), ...(L.length ? [] : [tao('li', 'Chưa ai nói gì. Bạn chào mọi người nhé!', 'trong')]));
  cuoi();
};
const veNut = () => {
  const u = nutChat.querySelector('u');
  u.hidden = !chuaDoc;
  u.textContent = chuaDoc > 9 ? '9+' : chuaDoc;
  nutChat.setAttribute('aria-label', chuaDoc ? `Trò chuyện chung, ${chuaDoc} câu mới` : 'Trò chuyện chung');
};
const moChat = co => {
  bangChat.hidden = !co;
  nutChat.hidden = co;
  if (!co)
    return veNut();
  if (gon.matches)
    moOn(false);
  chuaDoc = 0;
  cauMoi.replaceChildren();
  cuoi();
  henThu();
};
nutChat.onclick = () => { moChat(true); if (!gon.matches && TK.q) nhap.focus(); };
chat.querySelector('h2 button').onclick = () => moChat(false);
// không gõ, không rê chuột vào một lúc thì bảng tự thu lại, trả chỗ cho cảnh
const henThu = () => {
  clearTimeout(henCau);
  henCau = setTimeout(() => {
    if (bangChat.hidden)
      return;
    chat.matches(':hover') || chat.contains(document.activeElement) && nhap.value ? henThu() : moChat(false);
  }, 15000);
};
for (const k of ['input', 'pointerdown', 'scroll'])
  chat.addEventListener(k, () => { if (!bangChat.hidden) henThu(); }, true);
// bảng đang thu: vài câu mới nhất hiện thoáng trên cảnh rồi tan, không che và không chặn chuột
const thoangQua = q => {
  const li = tao('li'), b = tao('b', q.ten);
  b.style.setProperty('--m', mau(q.anh));
  li.append(b, ' ' + q.t);
  cauMoi.append(li);
  while (cauMoi.children.length > (gon.matches ? 2 : 3))
    cauMoi.firstChild.remove();
  setTimeout(() => li.remove(), 9000);
};
const themCau = q => {
  cau.push(q);
  if (cau.length > 80)
    cau.shift();
  if (an.has(q.id))
    return;
  const oCuoi = ol.scrollHeight - ol.scrollTop - ol.clientHeight < 40;
  ol.querySelector('.trong')?.remove();
  ol.append(dongCau(q));
  while (ol.children.length > 80)
    ol.firstChild.remove();
  if (oCuoi || q.id == id)
    cuoi();
  TK.khiNoi?.(q); // trong xã: hiện trên đầu nhân vật
  if (!bangChat.hidden)
    return henThu();
  thoangQua(q);
  if (q.id != id) {
    chuaDoc++;
    veNut();
  }
};
chat.querySelector('form').onsubmit = e => {
  e.preventDefault();
  const t = nhap.value.trim();
  if (!t)
    return nhap.blur(), moChat(false);
  if (!noiDc)
    return bao('Chưa nối được máy chủ, bạn gửi lại sau ít giây.');
  noi.gui({k: 'noi', t});
  nhap.value = '';
};
// phím gõ trong ô chat không lọt xuống nhân vật
for (const k of ['keydown', 'keyup'])
  addEventListener(k, e => {
    if (e.target != nhap)
      return k == 'keydown' && e.code == 'Enter' && document.body.dataset.xh == 'xa' && !gon.matches && TK.q && /BODY|CANVAS/.test(e.target.tagName) ? (e.preventDefault(), moChat(true), nhap.focus()) : undefined;
    e.stopImmediatePropagation();
    if (k == 'keydown' && e.code == 'Escape') {
      nhap.blur();
      moChat(false);
    }
  }, true);
chat.querySelector('.hoi').onclick = () => TK.can('Đăng nhập để trò chuyện với mọi người.');

// ---- góc trái: tài khoản
const veToi = () => {
  const {q} = TK, [nut, bang] = toi.children;
  toi.classList.toggle('co', !!q);
  bang.hidden = true;
  nut.replaceChildren();
  nut.setAttribute('aria-expanded', 'false');
  if (q)
    nut.append(hinh(q.anh), tao('b', q.ten));
  else {
    nut.innerHTML = ic('nguoi');
    nut.append(tao('b', 'Đăng nhập'));
  }
  nut.setAttribute('aria-label', q ? `Tài khoản ${q.ten}` : 'Đăng nhập hoặc tạo tài khoản');
  chat.querySelector('form').hidden = !q;
  chat.querySelector('.hoi').hidden = !!q;
};
const taiKhoan = () => {
  const {q} = TK, bang = toi.children[1], ra = tao('button', 'Đăng xuất'), xoa = tao('button', 'Xóa tài khoản');
  bang.replaceChildren(tao('p', 'Tên đăng nhập: ' + q.dn), ra, xoa);
  ra.onclick = async () => { await goiTk('dang-xuat').catch(() => {}); TK.mat(); };
  xoa.onclick = () => {
    const e = khungBang('Xóa tài khoản', `<h2>Xóa tài khoản?</h2><p>Nhân vật của bạn sẽ mất hẳn, không lấy lại được.</p><form><label>Nhập mật khẩu để xóa<input type="password" name="mk" autocomplete="current-password"></label><p class="loi" role="alert"></p><button class="chinh">Xóa vĩnh viễn</button></form>`);
    e.querySelector('input').focus();
    e.querySelector('form').onsubmit = async ev => {
      ev.preventDefault();
      try { await goiTk('xoa', {mk: e.querySelector('input').value}); TK.mat(); } catch (l) { e.querySelector('.loi').textContent = l.message; }
    };
  };
};
toi.firstElementChild.onclick = () => {
  if (!TK.q)
    return moBang();
  const b = toi.children[1];
  if (b.hidden)
    taiKhoan();
  b.hidden = !b.hidden;
  toi.firstElementChild.setAttribute('aria-expanded', !b.hidden);
};
addEventListener('pointerdown', e => { if (!toi.contains(e.target)) toi.children[1].hidden = true; });

// người quản trị vừa mở hay tắt trò: đang ở trò vừa tắt thì về trang chọn, đang ở trang chọn thì vẽ lại
const doiTat = d => {
  window.TAT = d;
  if (d.includes(TK.o.o))
    return TK.mat();
  if (TK.o.o == 'chon' && !document.getElementById('xh-bang')) {
    window.ROI = 1;
    location.reload();
  }
};

// ---- đường dây
const noi = ketNoi({
  nhi() {},
  mat(ma) {
    noiDc = false;
    if (ma == 4002)
      return TK.mat();
    veOn();
  },
  chu(x) {
    if (x.k == 'xh') {
      if (x.tat?.includes(TK.o.o)) // trang mở từ trước, lúc nối lại thì trò này đã tắt
        return TK.mat();
      noiDc = true;
      id = x.id;
      khach = x.khach;
      ds.clear();
      x.on.forEach(q => ds.set(q[0], q));
      const moiVao = !cau.length;
      cau.splice(0, cau.length, ...x.chat);
      veChat();
      if (moiVao && bangChat.hidden) // vừa vào: cho thấy mọi người đang nói gì
        cau.filter(q => !an.has(q.id) && Date.now() - q.luc < 6e5).slice(-3).forEach(thoangQua);
      veOn();
      if ((TK.q?.id ?? null) !== (id ?? null)) // phiên đã hết hạn hoặc vừa đổi ở thẻ khác
        TK.hoi();
    } else if (x.k == 'on') {
      x.them.forEach(q => ds.set(q[0], q));
      x.bot.forEach(i => ds.delete(i));
      khach = x.khach;
      veOn();
    } else if (x.k == 'noi')
      themCau(x);
    else if (x.k == 'moi')
      nhanMoi(x);
    else if (x.k == 'damoi')
      daMoi(x);
    else if (x.k == 'tl')
      traLoi(x);
    else if (x.k == 'xongmoi')
      moi.querySelector(`[data-tu="${x.tu}"]`)?.remove();
    else if (x.k == 'tat')
      doiTat(x.d);
    else if (x.k == 'loi')
      bao(x.t);
  }
});
noi.chaoHoi = () => ({xh: 1, o: TK.o.o, dau: !!TK.o.dau});

const XH = window.XH = {
  moBang, bao, lamMoi: veToi,
  get so() { return ds.size; },
  // o: {o: nơi, dau: đang đánh trận, phong}
  dat(o) {
    document.body.dataset.xh = o.dau || o.an ? 'an' : o.o;
    noi.gui({k: 'o', o: o.o, dau: !!o.dau});
  }
};
XH.dat(TK.o);
veToi();
veNut();
moOn(!gon.matches && !trongPhong() && doc('on') != 0);
moChat(false);
gon.addEventListener('change', () => { if (gon.matches) moOn(false); }); // xoay máy hoặc thu nhỏ cửa sổ
TK.khiDoi(() => { veToi(); noi.lai(); });
TK.san.then(() => { veToi(); noi.mo(); });
moHuongDan();
