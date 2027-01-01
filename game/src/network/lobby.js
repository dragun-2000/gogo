// Các màn ngoài trận: chào, tạo nhân vật, đi trong xã, khách ngắm từ trên cao, phòng, kết quả.
// Luồng và lý do: docs/FLOW.md. Lúc nào cũng chỉ có một màn, `den(tên)` là chỗ duy nhất đổi màn.
import {roiDi} from '../graphics/device.js';
import {DOI, doiCua, MAN_PHONG, MAN_XA, PHIEN_BAN, SO_NGUOI} from './protocol.js';
import {ANH_HUNG} from '../data/heroes.js';
import {MAN} from '../data/tracks.js';
import {ANH_MAN} from '../ui/maps/index.js';
import {CHAN_DUNG} from '../ui/portraits/index.js';

const MO = {chao: 'chao', nv: 'nv', xa: 'xa', khach: 'xa', phong: 'pc'}; // màn → khung hiện ra
const NHIN = {chao: 'nen', nv: 'soi', xa: 'di', khach: 'cao', phong: 'di'}; // màn → cách nhìn xã

// Mỗi lần mở trang chỉ dựng một cảnh. Đổi bản đồ là tải lại trang; máy chủ giữ chỗ trong lúc đó.
const DUA = /[#&]dua=1/.test(location.hash); // vào phòng đua từ màn chọn chế độ, không qua xã (ui/loading/modes.js)
const taiCanh = (man, dua) => {
  if (DUA && !dua)
    return window.CHE_DO.ve(); // rời phòng thì về màn chọn chế độ
  window.TAI.den(man, dua);
  location.hash = DUA ? 'dua=1&m=' + man : man == MAN_XA ? 'xa=1' : 'm=' + man;
  roiDi();
  window.G?.tran?.R?.forceContextLoss(); // trả card đồ họa ngay, không thì máy yếu có thể không mở được cảnh sau
  location.reload();
};

export function cacMan(game, noi, xa) {
  const {$, nho, gio} = game;
  const tao = (the, chu, lop) => {
    const e = document.createElement(the);
    if (chu != null) e.textContent = chu;
    if (lop) e.className = lop;
    return e;
  };
  let phongXa = null;
  const daCo = () => nho.get('dk') == 1; // đã tạo nhân vật
  // khách chưa tạo nhân vật vẫn xuống phố đi lại được: mượn một anh hùng và cái tên tạm, chỉ trong lần mở trang này
  let tam = '';
  const coNguoi = () => daCo() || !!tam, tenDung = () => daCo() ? nho.get('ten') : tam;
  const muonNguoi = () => {
    if (coNguoi())
      return;
    tam = 'Khách ' + (100 + Math.random() * 900 | 0);
    game.chonAnhHung(ANH_HUNG[Math.random() * ANH_HUNG.length | 0].id);
    guiNv();
    xa?.guiLai();
  };
  const anhHung = () => ANH_HUNG.find(a => a.id == nho.get('nv')) || ANH_HUNG[0];
  let man = '', idToi = 0, P = null, truocNv = 'chao', anhCu = '', henNhac = 0;
  $('pc-choi').append(document.querySelector('#menu .pt'), document.querySelector('#menu .kb'), ...document.querySelectorAll('#menu .tch'));
  $('pc-dh').append(document.querySelector('#menu .dh'));

  const nhac = t => {
    $('nhac').textContent = t;
    $('nhac').hidden = false;
    clearTimeout(henNhac);
    henNhac = setTimeout(() => { $('nhac').hidden = true; }, 3500);
  };

  // ---- đổi màn
  const den = m => {
    if (!xa && m != 'phong' && m != 'dua')
      return;
    man = m;
    for (const id of new Set(Object.values(MO)))
      $(id).hidden = id != MO[m];
    if (m == 'dua') {
      $('pc-kq').hidden = true;
      xa?.tat();
      return;
    }
    if (xa) {
      xa.mo(NHIN[m]);
      xa.khoa = m != 'xa' && m != 'khach';
    }
    if (m == 'nv' || m == 'xa' || m == 'phong')
      game.napTuong();
    if (m == 'nv' || m == 'phong')
      $(m == 'nv' ? 'nv-anh' : 'pc-anh').append($('anh'), $('mtc'));
    if (m == 'xa' || m == 'khach')
      veXa();
    if (m == 'phong') {
      moChieu(0);
      ve();
    }
  };

  // ---- màn chào, tạo nhân vật
  const moNv = tu => {
    truocNv = tu;
    anhCu = anhHung().id;
    const co = daCo();
    $('nv-td').textContent = co ? 'Nhân vật của bạn' : 'Chọn anh hùng';
    $('nv-xong').textContent = co ? 'Lưu' : 'Vào xã';
    $('nv-ten').value = co ? nho.get('ten') : '';
    $('nv-loi').hidden = true;
    den('nv');
  };
  $('chao-tao').onclick = () => moNv('chao');
  $('chao-khach').onclick = () => den('khach');
  $('nv-thoi').onclick = () => {
    game.chonAnhHung(anhCu); // không lưu thì giữ anh hùng cũ
    den(truocNv);
  };
  $('nv').firstElementChild.onsubmit = e => {
    e.preventDefault();
    const t = $('nv-ten').value.replace(/\s+/g, ' ').trim();
    if (!t) {
      $('nv-loi').textContent = 'Bạn chưa nhập tên.';
      $('nv-loi').hidden = false;
      $('nv-ten').focus();
      return;
    }
    const lanDau = !daCo();
    tam = '';
    nho.set('ten', t);
    nho.set('dk', 1);
    document.activeElement?.blur?.();
    guiNv();
    xa?.guiLai();
    den('xa');
    nhac(lanDau ? `Chào mừng ${t} đến Xã Thạch Quảng!` : 'Đã lưu nhân vật.');
  };
  const guiNv = () => noi.gui({k: 'nv', ten: tenDung(), anh: anhHung().id});
  $('anh').addEventListener('click', e => {
    if (e.target.closest('[data-nv]') && daCo() && man != 'nv')
      guiNv();
    if (man == 'phong')
      moChieu(0);
  });
  // trong phòng: ba chiêu xếp ngang, bấm chiêu nào thì hiện mô tả chiêu đó
  const moChieu = i => [...$('mtc').children].forEach((e, k) => {
    e.classList.toggle('mo', k == i);
    e.tabIndex = 0;
    e.setAttribute('role', 'button');
  });
  const chamChieu = e => {
    const o = man == 'phong' && e.target.closest('#mtc>div');
    if (o)
      moChieu([...$('mtc').children].indexOf(o));
    return o;
  };
  $('mtc').addEventListener('click', chamChieu);
  $('mtc').addEventListener('keydown', e => {
    if ((e.code == 'Enter' || e.code == 'Space') && chamChieu(e))
      e.preventDefault();
  });
  // bấm ra ngoài thì đóng bảng cách chơi
  $('pc').addEventListener('click', e => {
    const d = $('pc').querySelector('details');
    if (d.open && !d.contains(e.target))
      d.open = false;
  });
  // ---- trong xã
  const veXa = () => {
    if (!xa)
      return;
    const co = coNguoi(), a = anhHung(), n = xa.dong || 0;
    $('xa-ten').hidden = !co;
    $('xa-ten').querySelector('b').textContent = tenDung() || '';
    $('xa-ten').querySelector('small').textContent = a.ten;
    $('xa-ten').querySelector('img').src = CHAN_DUNG[a.id];
    $('xa-dong').textContent = (daCo() || tam ? '' : 'Khách tham quan · ') + (noi.dangNoi ? `Xã Thạch Quảng · ${n} người` : 'chưa nối được máy chủ');
    $('xa-tran').textContent = !daCo() ? 'Tạo nhân vật' : P ? 'Mở lại phòng chờ' : 'Tham gia chiến trường';
    $('xa-pc').textContent = !co || !phongXa?.so ? '' : phongXa.pha == 'cho' ? `${phongXa.so} người trong phòng` : `Đang đua, ${phongXa.so} người trong phòng`;
    $('xa-pc').hidden = !$('xa-pc').textContent;
    $('xa-cao').querySelector('span').textContent = man == 'khach' ? co ? 'Về nhân vật' : 'Xuống đi dạo' : 'Từ trên cao';
    const ta = document.body.classList.contains('ta');
    $('xa-phim').textContent = man == 'khach' ? ta ? 'Kéo để di chuyển, hai ngón để phóng to và xoay' : 'Kéo chuột để di chuyển, lăn để phóng to, chuột phải để xoay'
      : 'W A S D để đi, Shift chạy nhanh, Space nhảy. Phím 1, 2 ra chiêu, 3 bay, đang bay bấm Space để lên cao';
    $('xa-phim').hidden = man == 'xa' && ta;
  };
  $('xa-ten').onclick = () => moNv(man);
  $('xa-cao').onclick = () => {
    $('xa-cao').blur();
    muonNguoi();
    den(man == 'khach' ? 'xa' : 'khach');
  };
  $('xa-tran').onclick = () => {
    $('xa-tran').blur();
    if (!daCo())
      moNv(man);
    else
      vaoPhong();
  };
  // Cả xã có một phòng: bấm nút hoặc bước vào cổng là vào thẳng, người vào đầu tiên làm chủ
  const vaoPhong = () => {
    if (P)
      den('phong');
    else if (noi.dangNoi)
      noi.gui({k: 'vaophong'});
    else
      nhac('Chưa nối được máy chủ, bạn thử lại sau ít giây.');
  };
  const veAm = () => {
    $('xa-am').setAttribute('aria-label', game.cam_ ? 'Bật tiếng' : 'Tắt tiếng');
    $('xa-am').classList.toggle('tat', !!game.cam_);
  };
  $('xa-am').onclick = () => {
    $('am').click(); // nút tiếng của trận đua giữ trạng thái
    $('xa-am').blur();
    veAm();
  };

  // ---- phòng
  const laChu = () => P?.chu == idToi;
  const gheToi = () => P ? P.ghe.findIndex(g => g?.id == idToi) : -1;
  const trong = d => P.ghe.filter((g, i) => !g && doiCua(i) == d).length;
  const datMay = (d, n) => {
    if (!P || P.pha != 'cho' || !laChu())
      return;
    P.may[d] = Math.max(0, Math.min(trong(d), n));
    noi.gui({k: 'may', d, n: P.may[d]});
    ve();
  };
  document.querySelectorAll('[data-may]').forEach(b => b.onclick = () => {
    const [d, v] = b.dataset.may.split(',').map(Number);
    if (P)
      datMay(d, P.may[d] + v);
  });
  $('pc-0may').onclick = () => [0, 1].forEach(d => datMay(d, 0));
  $('pc-du').onclick = () => [0, 1].forEach(d => datMay(d, SO_NGUOI));
  $('pc-doi').onclick = () => noi.gui({k: 'doi'});
  $('pc-roi').onclick = () => noi.gui({k: 'roi'});
  $('pc-dao').onclick = () => den('xa');
  $('pc-dao').hidden = !xa;
  $('pc-san').onclick = () => {
    game.mo?.();
    game.ngang?.(); // điện thoại: mở toàn màn hình và xoay ngang
    if (laChu())
      noi.gui({k: 'bd'});
    else
      noi.gui({k: 'san', v: !P?.ghe[gheToi()]?.san});
  };
  for (const i of MAN_PHONG) {
    const q = MAN[i], b = tao('button'), h = new Image();
    h.src = ANH_MAN[i];
    h.alt = '';
    b.dataset.man = i;
    b.append(h, tao('b', q.n));
    b.onclick = () => noi.gui({k: 'man', man: i});
    $('pc-man').append(b);
  }

  // Anh hùng người khác trong phòng đã chọn thì mờ đi, không bấm được
  const khoaTuong = () => {
    for (const b of $('anh').querySelectorAll('[data-nv]')) {
      const g = P?.ghe.find(g => g && g.id != idToi && g.anh == b.dataset.nv);
      b.disabled = !!g;
      g ? b.dataset.cua = g.ten : delete b.dataset.cua;
      b.title = g ? `${g.ten} đã chọn` : '';
    }
  };
  const ve = () => {
    if (!P)
      return;
    const chu = laChu(), toi = P.ghe[gheToi()], N = P.ghe.filter(Boolean), so = N.length, may = P.may[0] + P.may[1], cho = P.pha == 'cho';
    $('pc').classList.toggle('chu', chu);
    const q = MAN[P.man];
    $('pc').style.setProperty('--nen', `url("${ANH_MAN[P.man]}")`);
    if ($('pc-to').getAttribute('src') != ANH_MAN[P.man])
      $('pc-to').src = ANH_MAN[P.man];
    $('pc-ten').textContent = q.n;
    $('pc-ta').textContent = `${q.d}, dài ${q.b - q.a} m`;
    $('pc-mtd').textContent = chu ? 'Bạn chọn bản đồ' : `${N.find(g => g.id == P.chu)?.ten ?? 'Chủ phòng'} chọn bản đồ`;
    for (const b of $('pc-man').children) {
      b.setAttribute('aria-pressed', b.dataset.man == P.man);
      b.disabled = !chu || !cho;
    }
    [0, 1].forEach(d => {
      const u = $('pc-d' + d);
      u.textContent = '';
      P.ghe.forEach((g, i) => {
        if (!g || doiCua(i) != d) return;
        const e = tao('li', null, g.id == idToi ? 'toi' : ''), laC = g.id == P.chu;
        const h = new Image(), ten = tao('div'), sanSang = P.pha == 'tai' ? g.tai && !g.mat : g.san || laC;
        h.src = CHAN_DUNG[g.anh];
        h.alt = '';
        ten.append(tao('b', g.ten), tao('span', ANH_HUNG.find(a => a.id == g.anh).ten));
        e.append(h, ten);
        e.append(tao('em', g.mat ? P.pha == 'tai' ? 'đang tải' : 'mất mạng' : P.pha == 'tai' ? g.tai ? 'đã tới' : 'đang tải' : g.dua ? 'đang đua' : laC ? 'chủ phòng' : g.san ? 'sẵn sàng' : 'đang chọn', sanSang ? 'ok' : ''));
        if (chu && !laC && cho) {
          const b = tao('button', 'Mời ra');
          b.setAttribute('aria-label', `Mời ${g.ten} ra khỏi phòng`);
          b.onclick = () => noi.gui({k: 'moira', id: g.id});
          e.append(b);
        }
        u.append(e);
      });
      // đủ bốn chỗ mỗi đội: người, máy, rồi chỗ trống
      for (let i = u.children.length, may = P.may[d]; i < SO_NGUOI / 2; i++, may--) {
        const e = tao('li', null, may > 0 ? 'may' : 'trong');
        e.append(tao('i'), tao('b', may > 0 ? 'Máy' : 'Trống'));
        u.append(e);
      }
      $('pc-m' + d).textContent = P.may[d];
      document.querySelector(`[data-may="${d},-1"]`).disabled = !cho || !P.may[d];
      document.querySelector(`[data-may="${d},1"]`).disabled = !cho || P.may[d] >= trong(d);
    });
    $('pc-0may').disabled = !cho || !may;
    $('pc-du').disabled = !cho || so + may >= SO_NGUOI;
    $('pc-doi').disabled = !cho || !P.ghe.some((g, i) => !g && doiCua(i) != doiCua(gheToi()));
    const chua = N.filter(g => g.id != P.chu && !g.san && !g.mat);
    $('pc-san').textContent = chu ? 'Bắt đầu' : toi?.san ? 'Chờ thêm đã' : 'Sẵn sàng';
    $('pc-san').disabled = !cho || chu && chua.length > 0;
    $('pc-roi').disabled = P.pha == 'tai';
    $('pc-so').textContent = `${so} người, ${may} máy`;
    $('pc-bao').textContent = !noi.dangNoi ? 'Mất kết nối, đang nối lại...'
      : P.pha == 'tai' ? N.length > 1 ? `Đang vào trận, đã tới ${N.filter(g => g.tai && !g.mat).length}/${N.length} người` : 'Đang vào trận...'
        : P.pha == 'dua' ? 'Trận đang chạy. Bạn sẽ vào trận kế tiếp.'
          : chu ? chua.length ? `Chờ ${chua.length} người bấm Sẵn sàng` : so + may > 1 ? '' : 'Bấm + để thêm máy, hoặc bắt đầu chạy một mình' : toi?.san ? 'Chờ chủ phòng bắt đầu' : 'Bấm Sẵn sàng để chủ phòng bắt đầu.';
  };

  // rời giữa trận: bấm hai lần để khỏi lỡ tay, máy chạy thay
  const roi = $('tr-roi');
  let henRoi = 0;
  $('tph').append(roi);
  const thoiRoi = () => {
    clearTimeout(henRoi);
    roi.textContent = 'Rời trận';
    roi.classList.remove('chac');
  };
  roi.onclick = () => {
    roi.blur();
    if (roi.classList.contains('chac')) {
      thoiRoi();
      noi.gui({k: 'roi'});
      return;
    }
    roi.textContent = 'Bấm lần nữa để rời';
    roi.classList.add('chac');
    henRoi = setTimeout(thoiRoi, 3000);
  };

  // ---- kết quả
  const dongKq = () => { $('pc-kq').hidden = true; };
  $('pc-dong').onclick = dongKq;
  $('pc-xa').onclick = () => {
    dongKq();
    noi.gui({k: 'roi'});
  };

  veAm();
  return {
    den, vaoPhong, moTrang() {
      if (/[#&](tet=1|noi=)/.test(location.hash))
        muonNguoi(); // từ ô Đêm hội Tết hay một trường học: đứng ngay ở đó, khỏi qua màn chào
      den(coNguoi() ? 'xa' : 'chao');
    },
    get man() { return man; },
    get phong() { return P; },
    chaoHoi: canh => ({ten: tenDung(), anh: anhHung().id, khach: !coNguoi(), canh}),
    chao(x, canh) {
      if (x.pb != PHIEN_BAN) {
        noi.thoi();
        nhac('Game vừa được cập nhật. Hãy tải lại trang.');
        return;
      }
      idToi = x.id;
      if (!x.phong) {
        const cu = P;
        P = null;
        khoaTuong();
        if (DUA)
          return noi.gui({k: 'vaophong'});
        if (canh != MAN_XA)
          return taiCanh(MAN_XA); // cảnh đua chỉ dành cho người đang ở trong phòng
        if (cu && man == 'phong')
          den('xa');
      }
      if (man == 'xa' || man == 'khach')
        veXa();
    },
    xaDoi(x) {
      phongXa = x.phong;
      if (man == 'xa' || man == 'khach')
        veXa();
    },
    // Trả true nếu phải tải lại trang để sang bản đồ khác
    phongMoi(x, canh) {
      const moiVao = !P, toi = x.ghe.find(g => g?.id == idToi);
      P = x;
      khoaTuong();
      if (toi && man != 'nv' && toi.anh != anhHung().id)
        game.chonAnhHung(toi.anh); // máy chủ quyết định ai được dùng anh hùng nào
      if (x.man != canh)
        window.KHO?.truocBanDo(MAN[x.man].c); // chủ phòng vừa chọn: lấy sẵn trong lúc chờ mọi người
      const dua = x.pha == 'dua' && toi?.dua;
      if ((x.pha == 'tai' || dua) && x.man != canh) {
        taiCanh(x.man, true);
        return true;
      }
      if (dua)
        return false;
      if (x.pha == 'tai') {
        const N = x.ghe.filter(Boolean), ok = g => g.tai && !g.mat;
        window.TAI.cho(`Chờ mọi người, đã tới ${N.filter(ok).length}/${N.length}`, N.length > 1 ? N.map(g => ({ten: g.ten, anh: CHAN_DUNG[g.anh], ok: ok(g)})) : []);
      } else
        window.TAI.tha();
      if (moiVao || x.pha == 'tai' || man == 'dua' || man == 'phong')
        den('phong');
      else
        veXa();
      return false;
    },
    roi(x) {
      window.TAI.tha();
      P = null;
      khoaTuong();
      dongKq();
      if (x.vi)
        nhac(x.vi);
      if (!xa)
        return x.vi ? setTimeout(taiCanh, 1500, MAN_XA) : taiCanh(MAN_XA);
      den('xa');
    },
    loi(x) { nhac(x.t); },
    mat() {
      window.TAI.tha();
      if (man == 'phong' || man == 'dua') {
        den('phong');
        ve();
      } else
        veXa();
    },
    ketQua(x) {
      const toi = x.hang.findIndex(h => h.ghe == gheToi()), d = doiCua(gheToi());
      $('pc-kq').hidden = false;
      const n = x.hang.length, haiDoi = new Set(x.hang.map(h => doiCua(h.ghe))).size > 1, so = v => String(v).replace('.', ',');
      $('pc-kqt').textContent = !haiDoi ? toi < 0 ? 'Trận đã xong' : n > 1 ? `Bạn về thứ ${toi + 1}/${n}` : 'Bạn đã về đích' : toi < 0 ? `${DOI[x.thang].ten} thắng` : d == x.thang ? 'Đội bạn thắng!' : 'Đội bạn thua';
      const lechDoi = x.hang.filter(h => doiCua(h.ghe) == 0).length * 2 != n;
      $('pc-kqd').textContent = !haiDoi ? 'Chỉ có một đội nên không tính điểm đội.'
        : `${DOI[0].ten} ${so(x.diem[0])} điểm, ${DOI[1].ten} ${so(x.diem[1])} điểm${lechDoi ? ' (trung bình mỗi người, vì hai đội lệch số)' : ''}.` + (toi < 0 ? '' : ` Bạn về thứ ${toi + 1}/${n}.`);
      const b = $('pc-kqb');
      b.textContent = '';
      x.hang.forEach((h, i) => {
        const e = tao('tr', null, i == toi ? 'toi' : '');
        e.style.setProperty('--m', DOI[doiCua(h.ghe)].mau);
        for (const c of [i + 1, h.ten + (h.nguoi ? '' : ' (máy)'), h.anh, h.xong ? gio(h.xong) : 'chưa tới', '+' + (n - i)]) e.append(tao('td', c));
        b.append(e);
      });
    }
  };
}
