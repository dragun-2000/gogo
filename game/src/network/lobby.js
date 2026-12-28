// Màn hình phòng chờ và bảng kết quả
import {DOI, doiCua, PHIEN_BAN, SO_NGUOI} from './protocol.js';
import {ANH_HUNG} from '../data/heroes.js';

export function phongCho(game, noi) {
  const {$, nho, mo, gio, chonAnhHung} = game;
  const tao = (the, chu, lop) => {
    const e = document.createElement(the);
    if (chu != null) e.textContent = chu;
    if (lop) e.className = lop;
    return e;
  };
  let ghe = -1, P = null, han = 0, sanSang = false;

  // dùng lại phần chọn anh hùng, đồ họa và cách chơi của menu
  $('pc-anh').append($('anh'), $('mtc'));
  $('pc-choi').append(document.querySelector('#menu .pt'), document.querySelector('#menu .kb'), ...document.querySelectorAll('#menu .tch'));
  $('pc-dh').append(document.querySelector('#menu .dh'));

  const o = $('pc-ten');
  o.value = nho.get('ten') || 'Khách ' + (100 + Math.random() * 900 | 0);
  o.onchange = () => {
    nho.set('ten', o.value);
    noi.gui({k: 'ten', ten: o.value});
  };
  o.onkeydown = e => { if (e.key == 'Enter') o.blur(); };
  $('anh').addEventListener('click', e => {
    const id = e.target.dataset?.nv;
    if (id) noi.gui({k: 'anh', id});
  });

  // giữ mã ghế theo từng thẻ, để rớt mạng còn vào lại đúng chỗ
  const maGhe = v => {
    try { return v === undefined ? sessionStorage.getItem('chaybay.ghe') : sessionStorage.setItem('chaybay.ghe', v); } catch { return null; }
  };
  noi.chaoHoi = () => ({ten: o.value, anh: nho.get('nv'), ve: maGhe()});

  $('pc-san').onclick = () => {
    moTieng();
    sanSang = !sanSang;
    if (sanSang)
      game.ngang?.(); // điện thoại: mở toàn màn hình và xoay ngang
    noi.gui({k: 'san', v: sanSang});
  };
  // thêm, bớt máy: ai trong phòng cũng chỉnh được
  const trong = d => P.ghe.filter((g, i) => !g && doiCua(i) == d).length;
  const datMay = (d, n) => {
    if (!P || P.pha == 'dua')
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
  $('pc-14').onclick = () => [0, 1].forEach(d => datMay(d, SO_NGUOI));
  $('pc-doi').onclick = () => noi.gui({k: 'doi'});
  $('pc-dong').onclick = () => { $('pc-kq').hidden = true; };
  const moTieng = () => game.mo?.();
  addEventListener('pointerdown', moTieng, {once: true});

  const bao = t => { $('pc-bao').textContent = t; };
  const ve = () => {
    if (!P) return;
    const toi = P.ghe[ghe], so = P.ghe.filter(Boolean).length, may = P.may[0] + P.may[1], khoa = P.pha == 'dua';
    sanSang = !!toi?.san;
    [0, 1].forEach(d => {
      const u = $('pc-d' + d);
      u.textContent = '';
      P.ghe.forEach((g, i) => {
        if (!g || doiCua(i) != d) return;
        const e = tao('li', null, i == ghe ? 'toi' : '');
        e.append(tao('b', g.ten));
        e.append(tao('span', ANH_HUNG.find(a => a.id == g.anh).ten), tao('em', g.mat ? 'mất mạng' : P.pha == 'cho' ? g.san ? 'sẵn sàng' : 'đang chọn' : ''));
        u.append(e);
      });
      if (P.may[d] || !u.children.length) {
        const e = tao('li', null, 'may');
        e.append(tao('b', P.may[d] ? `${P.may[d]} máy` : 'Chưa có ai'));
        u.append(e);
      }
      $('pc-m' + d).textContent = P.may[d];
      document.querySelector(`[data-may="${d},-1"]`).disabled = khoa || !P.may[d];
      document.querySelector(`[data-may="${d},1"]`).disabled = khoa || P.may[d] >= trong(d);
    });
    $('pc-0may').disabled = khoa || !may;
    $('pc-14').disabled = khoa || so + may >= SO_NGUOI;
    $('pc-doi').disabled = P.pha == 'dua' || !P.ghe.some((g, i) => !g && doiCua(i) != doiCua(ghe));
    $('pc-san').disabled = P.pha != 'cho';
    $('pc-san').textContent = P.pha == 'cho' && sanSang ? 'Chờ thêm đã' : 'Sẵn sàng';
    dem();
    $('pc-so').textContent = `${so} người, ${may} máy. ` + (so + may > 1 ? `Trận có ${so + may} người chạy.` : 'Bấm + để thêm máy, hoặc Sẵn sàng để chạy một mình.');
  };
  const khoaHet = () => document.querySelectorAll('#pc-san,#pc-doi,#pc-0may,#pc-14,[data-may]').forEach(b => { b.disabled = true; });
  const dem = () => {
    if (!P) return;
    const s = Math.max(0, Math.ceil((han - performance.now()) / 1000));
    if (P.pha == 'dua') bao('Trận đang chạy. Bạn sẽ vào trận kế tiếp.');
    else if (P.pha == 'kq') bao('Trận vừa xong, phòng mở lại sau vài giây.');
    else if (han) bao(`Trận bắt đầu sau ${s} giây`);
    else bao('Bấm Sẵn sàng để bắt đầu.');
  };
  setInterval(() => { if (!$('pc').hidden && noi.dangNoi && P) dem(); }, 250);

  return {
    an() { $('pc').hidden = $('pc-kq').hidden = true; },
    chao(x) {
      if (x.pb != PHIEN_BAN) {
        noi.thoi();
        bao('Game vừa được cập nhật. Hãy tải lại trang.');
        return;
      }
      ghe = x.ghe;
      maGhe(x.ve);
      ve();
    },
    phong(x) {
      P = x;
      han = x.con == null ? 0 : performance.now() + x.con * 1000;
      if (x.pha != 'dua' || !game.pha || game.pha == 'menu') $('pc').hidden = false;
      ve();
    },
    day() {
      P = null;
      $('pc').hidden = false;
      bao(`Phòng đã đủ ${SO_NGUOI} người. Hãy tải lại trang sau ít phút.`);
      khoaHet();
    },
    mat() {
      P = null;
      $('pc').hidden = false;
      khoaHet();
      bao('Mất kết nối, đang nối lại...');
    },
    ketQua(x) {
      const toi = x.hang.findIndex(h => h.ghe == ghe), d = doiCua(ghe);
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
