// Các màn của Chạy đua ở bản web: phòng chờ, đang đua, kết quả. Luồng: docs/FLOW.md.
// Lúc nào cũng chỉ có một màn, `den(tên)` là chỗ duy nhất đổi màn.
import {roiDi} from '../graphics/device.js';
import {DOI, doiCua, MAN_PHONG, PHIEN_BAN, SO_NGUOI} from './protocol.js';
import {ANH_HUNG} from '../data/heroes.js';
import {MAN} from '../data/tracks.js';
import {ANH_MAN} from '../ui/maps/index.js';
import {CHAN_DUNG} from '../ui/portraits/index.js';

// Mỗi lần mở trang chỉ dựng một cảnh. Đổi bản đồ là tải lại trang; máy chủ giữ chỗ trong phòng lúc đó.
const taiCanh = man => {
  window.TAI.den(man, true);
  location.hash = 'dua=1&m=' + man;
  roiDi();
  window.G?.tran?.R?.forceContextLoss(); // trả card đồ họa ngay, không thì máy yếu có thể không mở được cảnh sau
  location.reload();
};

export function cacMan(game, noi) {
  const {$, nho, gio} = game;
  const tao = (the, chu, lop) => {
    const e = document.createElement(the);
    if (chu != null) e.textContent = chu;
    if (lop) e.className = lop;
    return e;
  };
  const anhHung = () => ANH_HUNG.find(a => a.id == nho.get('nv')) || ANH_HUNG[0];
  let man = '', idToi = 0, P = null, DS = [], henNhac = 0;
  let maMoi = /[#&]phong=(\w+)/.exec(location.hash)?.[1]; // phòng trong lời mời hoặc đường dẫn bạn gửi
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
    man = m;
    $('pc').hidden = m != 'phong';
    window.TK.dang({o: 'dua', dau: m == 'dua', phong: P?.ma});
    if (m == 'dua') {
      $('pc-kq').hidden = true;
      return;
    }
    game.napTuong();
    $('pc-anh').append($('anh'), $('mtc'));
    moChieu(0);
    ve();
  };
  const guiNv = () => noi.gui({k: 'nv', anh: anhHung().id});
  $('anh').addEventListener('click', e => {
    if (e.target.closest('[data-nv]'))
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
    for (const d of $('pc').querySelectorAll('details'))
      if (d.open && !d.contains(e.target))
        d.open = false;
  });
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
  $('pc-roi').onclick = () => P ? noi.gui({k: 'roi'}) : window.CHE_DO.ve();
  $('pc-moi').onclick = async () => {
    const u = `${location.origin}${location.pathname}#dua=1&m=${P?.man ?? game.chiMan}&phong=${P?.ma}`, t = `Chạy đua với mình, phòng ${P?.ma}: ${u}`;
    if (matchMedia('(pointer:coarse)').matches && navigator.share)
      try { return await navigator.share({text: t}); } catch (e) { if (e.name == 'AbortError') return; }
    try {
      await navigator.clipboard.writeText(t);
      nhac('Đã chép lời mời, bạn dán vào tin nhắn gửi cho bạn bè nhé.');
    } catch { nhac('Mã phòng của bạn: ' + P?.ma); }
  };
  // sáu phòng đua: bấm để sang phòng khác
  const TIN = {cho: 'Đang chờ', tai: 'Sắp đua', dua: 'Đang đua'};
  const veDs = () => $('pc-ds').replaceChildren(...DS.map(p => {
    const b = tao('button'), co = p.ma == P?.ma;
    b.append(tao('b', 'Phòng ' + p.ma), tao('small', `${p.so}/${SO_NGUOI} người. ${p.so ? TIN[p.pha] : 'Trống'}`));
    b.setAttribute('aria-pressed', co);
    b.disabled = co || p.so >= SO_NGUOI;
    b.onclick = () => {
      $('pc-cho').open = false;
      noi.gui({k: 'vaophong', ma: p.ma});
    };
    return b;
  }));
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
    $('pc-cho').firstElementChild.textContent = 'Phòng ' + P.ma;
    veDs();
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

  return {
    den,
    get man() { return man; },
    get phong() { return P; },
    chao(x) {
      if (x.pb != PHIEN_BAN) {
        noi.thoi();
        window.TAI.tha();
        return nhac('Game vừa được cập nhật. Hãy tải lại trang.');
      }
      idToi = x.id;
      if (x.phong && !maMoi)
        return; // còn chỗ trong phòng cũ, máy chủ sẽ gửi phòng ngay sau đây
      P = null;
      noi.gui({k: 'vaophong', ma: maMoi});
    },
    dsPhong(d) {
      DS = d;
      veDs();
    },
    // Trả true nếu phải tải lại trang để sang bản đồ khác
    phongMoi(x, canh) {
      if (maMoi) {
        maMoi = null;
        history.replaceState(history.state, '', `#dua=1&m=${canh}`); // tải lại trang thì về phòng đang đứng, không theo lời mời cũ
      }
      const toi = x.ghe.find(g => g?.id == idToi);
      P = x;
      khoaTuong();
      if (toi && toi.anh != anhHung().id)
        game.chonAnhHung(toi.anh); // máy chủ quyết định ai được dùng anh hùng nào
      if (x.man != canh)
        window.KHO?.truocBanDo(MAN[x.man].c); // chủ phòng vừa chọn: lấy sẵn trong lúc chờ mọi người
      const dua = x.pha == 'dua' && toi?.dua;
      if ((x.pha == 'tai' || dua) && x.man != canh) {
        taiCanh(x.man);
        return true;
      }
      if (dua)
        return false;
      if (x.pha == 'tai') {
        const N = x.ghe.filter(Boolean), ok = g => g.tai && !g.mat;
        window.TAI.cho(`Chờ mọi người, đã tới ${N.filter(ok).length}/${N.length}`, N.length > 1 ? N.map(g => ({ten: g.ten, anh: CHAN_DUNG[g.anh], ok: ok(g)})) : []);
      } else
        window.TAI.tha();
      den('phong');
      return false;
    },
    roi(x) {
      window.TAI.tha();
      P = null;
      khoaTuong();
      dongKq();
      if (x.vi)
        nhac(x.vi);
      setTimeout(window.CHE_DO.ve, x.vi ? 1500 : 0); // rời phòng thì về chỗ chọn trò
    },
    loi(x) {
      nhac(x.t);
      if (P)
        return;
      if (maMoi) { // phòng được mời không vào được: vào phòng nào còn chỗ
        maMoi = null;
        return noi.gui({k: 'vaophong'});
      }
      setTimeout(window.CHE_DO.ve, 2500);
    },
    mat(ma) {
      window.TAI.tha();
      den('phong');
      if (ma == 4001)
        nhac('Bạn vừa mở Chạy đua ở một thẻ khác, thẻ này dừng lại.');
      if (ma == 4003) // phiên đã hết hạn
        window.TK.hoi().then(() => window.TK.can('Đăng nhập để chơi online.')).then(co => co ? noi.mo() : window.CHE_DO.ve());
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
