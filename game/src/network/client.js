// Chơi chung, phía máy người chơi. Thay nhịp trận bằng dữ liệu máy chủ gửi về:
// - Mình: đoán trước ngay khi bấm phím, rồi chạy lại từ vị trí máy chủ xác nhận (tuaLai).
// - Người khác: chạy tiếp theo tốc độ đang có cho kịp giờ của mình, lệch thì kéo về từ từ.
// - Bẫy, đạn, chiêu: máy chủ báo thời điểm bắt đầu, hình tính ra từ đó.
import * as T from 'three';
import {ANH_HUNG, soKieu} from '../data/heroes.js';
import {docPhim, DOI, doiCua, DT, ganPhim, MAN_XA, moViTri, moXa, NHAY, SO_NGUOI, tinhDiem, VAT} from './protocol.js';
import {MAN} from '../data/tracks.js';
import {goiPhim} from './protocol.js';
import {ketNoi} from './connection.js';
import {cacMan} from './lobby.js';
import {xa as dungXa} from '../village/index.js';

export function khach(game) {
  const {RC, me, VJ, GG, W, cl, keu, P, ganAnhHung, buocDi, capBay, capPhuc, hienMo, hienDinh, toeChieu, datY, CHO, nhan, cham, huong, $} = game;
  const DON_BAY = 10; // tốc độ kéo hình về đúng chỗ, càng lớn càng nhanh
  const SOM = 3; // muốn phím tới máy chủ sớm mấy nhịp

  let gheToi = -1;
  let dangDua = false;
  let n = 0, nThuc = 0; // nhịp đang hiện ở máy này, luôn đi trước máy chủ một chút
  let nChu = 0; // nhịp mới nhất đã nhận
  let doiGio = 0; // tDua = n * DT + doiGio
  let chinh = 1; // nhanh chậm vài phần trăm cho phím tới đúng lúc
  let somNhat = 99, demSom = 0;
  let gioTruoc = 0;
  let phimDa = [], phimGui = [];
  let vat = {};
  let roi = []; // RC theo số ghế
  let coMat = []; // các ghế có mặt trong trận, đúng thứ tự trong gói vị trí
  const DU = [...RC]; // đủ 8 hình nhân vật; RC chỉ giữ những người có mặt trong trận
  const lech = RC.map(() => ({m: 0, t: 0, h: 0}));

  document.body.classList.add('mang');
  const canh = game.chiMan; // bản đồ trang này đã dựng
  game.M = MAN[canh];

  // ---- ghế trong phòng → chỗ trong RC: RC[0] luôn là mình
  const xepGhe = L => {
    let k = 1;
    roi = [];
    coMat = L;
    RC.length = 0;
    RC.push(...DU.slice(0, L.length));
    DU.forEach((r, j) => {
      cham[j].hidden = j >= L.length;
      if (j >= L.length)
        r.o.g.visible = r.o.bong.visible = r.o.cot.visible = false;
    });
    $('tl').lastChild.textContent = '/' + L.length;
    for (const i of L) {
      const j = i == Math.max(0, gheToi) ? 0 : k++, r = RC[j], d = doiCua(i);
      roi[i] = r;
      r.ghe = i;
      r.doi = d + 1;
      r.nguoi = !j;
      r.mau = DOI[d].mau;
      cham[j].style.background = r.mau;
      if (j)
        nhan[j - 1].style.setProperty('--m', r.mau);
    }
  };
  me.phim = {};

  // ---- nhận vật trên đường
  const doiKieu = (loai, d) => {
    if ('r' in d && loai != 'BAY')
      d.r = roi[d.r];
    if (loai == 'DON_CHIEU') {
      if (d.q != null)
        d.q = roi[d.q];
      if (d.kieu)
        d.k = soKieu(d.kieu, W);
      if ('c' in d)
        d.c = d.r.anh.chieu[d.c];
    }
    if (loai == 'GOI' && 'mat' in d)
      d.an = d.mat ? 1e6 : 0;
    if (loai == 'LINH' && d.x)
      d.x = choNap(d.x);
    return d;
  };
  // Lính ở cửa sổ phải dùng đúng ô cửa đã dựng trên máy này thì cánh cửa mới mở
  const choNap = x => {
    const q = CHO.find(c => c.k == x.k && c.s == x.s && Math.abs(c.m - x.m) < .3);
    if (q)
      return Object.assign(q, {hh: x.hh});
    const p = x.k == 'bui' ? datY(x.m, x.s * x.d) : P(x.m, x.s * x.d);
    if (x.k == 'cua' || x.k == 'lau')
      p.y = P(x.m, 0).y + x.hh;
    return {...x, p, n: new T.Vector3().subVectors(P(x.m, 0), p).setY(0).normalize()};
  };

  const nhanVat = (loai, {them, doi, bo}, dau) => {
    const so = vat[loai] ??= new Map(), L = game[loai];
    for (const [id, d] of them) {
      const o = doiKieu(loai, d);
      if (loai == 'LINH' || loai == 'CB')
        o.ban = 0;
      so.set(id, o);
      L.push(o);
      if (dau)
        continue;
      if (loai == 'BAY' && (o.mo || o.di))
        hienMo(o);
      if (loai == 'DAN' && o.k == 'cung' && Math.abs(o.a[0] - me.m) < 45)
        keu(900, .13, 'triangle', .05, 260);
      if (loai == 'LINH' && Math.abs(o.x.m - me.m) < 40)
        keu(o.x.k == 'cua' || o.x.k == 'lau' ? 190 : 320, .1, 'square', .06, o.x.k == 'bui' ? 200 : 90);
    }
    for (const [id, d] of doi) {
      const o = so.get(id);
      if (!o)
        continue;
      Object.assign(o, doiKieu(loai, d));
      if (loai == 'BAY' && (d.mo || d.di)) {
        o.cham = 0;
        hienMo(o);
      }
    }
    for (const id of bo) {
      const i = L.indexOf(so.get(id));
      so.delete(id);
      if (i >= 0)
        L.splice(i, 1);
    }
  };

  const nhanNguoi = (L, dau) => {
    let doiAnh = false;
    for (const [i, d] of L) {
      const r = roi[i];
      if (d.anh) {
        ganAnhHung(r, ANH_HUNG.find(a => a.id == d.anh));
        delete d.anh;
        doiAnh = true;
        if (r == me)
          game.chonAnhHung(me.anh.id);
      }
      if (d.ra)
        d.ra = {i: d.ra[0], c: r.anh.chieu[d.ra[0]], t0: d.ra[1]};
      delete d.nguoi; // ở máy này chỉ có mình là người cầm lái
      if (!dau && (d.troi > r.troi || d.cham > r.cham))
        toeChieu(r, d.mauDinh || r.mauDinh);
      if (!dau && d.xong && r == me) {
        keu(660, .15, 'triangle', .1);
        setTimeout(() => keu(880, .3, 'triangle', .1), 150);
      }
      if (r == me)
        d.ten = 'Bạn';
      Object.assign(r, d);
    }
    if (doiAnh)
      game.dungSanChieu();
  };

  const nhanThayDoi = (d, dau) => {
    if (d.nguoi)
      nhanNguoi(d.nguoi, dau);
    for (const loai in VAT)
      if (d[loai])
        nhanVat(loai, d[loai], dau);
  };

  // ---- giờ của trận
  const datGio = nhip => {
    const t = nhip * DT + doiGio;
    if (t < DT / 2) {
      game.pha = 'dem';
      game.tDua = 0;
      game.dem = .6 - t + DT;
    } else {
      game.pha = 'chay';
      game.tDua = t;
      game.dem = Math.max(0, .6 - t);
    }
  };

  // ---- một nhịp của mình và của người khác
  const nhayDuoc = r => !(r.troi > game.tDua) && r.h <= 0 && r.st <= 0 && game.pha == 'chay' && !r.xong;
  const buocMinh = b => {
    ganPhim(me.phim, b);
    if (b & NHAY && nhayDuoc(me)) {
      me.vh = VJ;
      me.h = .001;
      keu(320, .14, 'sine', .07, 560);
    }
    if (game.pha == 'chay')
      buocDi(me, DT);
  };
  const buocNguoi = r => {
    if (game.pha != 'chay')
      return;
    if (r.st > 0) {
      r.st -= DT;
      if (r.st <= 0) {
        r.st = 0;
        r.inv = 2.2;
        r.cotT = 1;
      }
      r.pha = 0;
      return;
    }
    r.inv = Math.max(0, r.inv - DT);
    r.toc = Math.max(0, r.toc - DT);
    if (r.troi > game.tDua)
      r.v = r.vt = 0;
    r.m += r.v * DT;
    r.t = cl(r.t + r.vt * DT, -W + .2, W - .2);
    if (r.h > 0 || r.vh > 0) {
      r.h += r.vh * DT;
      r.vh -= GG * DT;
      if (r.h <= 0)
        r.h = r.vh = 0;
    }
    r.pha += r.v * DT * 2.25;
  };

  // ---- gói vị trí: đặt mọi người về nhịp máy chủ vừa báo rồi chạy bù tới nhịp đang hiện
  const nhanViTri = buf => {
    if (!dangDua)
      return;
    const g = moViTri(buf);
    nChu = g.nhip;
    doiGio = g.pha == 'chay' ? g.tDua - g.nhip * DT : DT - (g.nhip + Math.max(1, Math.ceil((g.dem - .6) / DT - .01))) * DT;
    if (!nThuc || nThuc - nChu > 60 || nChu - nThuc > 25) {
      // mới vào, hoặc vừa quay lại sau khi ẩn trang
      nThuc = n = nChu + SOM + Math.min(25, Math.ceil(noi.tre / 1000 / DT));
      phimDa = [];
      phimGui = [];
      chinh = 1;
      somNhat = 99;
      demSom = 0;
    } else {
      somNhat = Math.min(somNhat, g.som);
      if (++demSom >= 12) {
        const e = SOM - somNhat;
        chinh = 1 + cl(e * .006, -.03, .05);
        somNhat = 99;
        demSom = 0;
      }
    }
    phimDa = phimDa.filter(q => q[0] > g.nhip);
    game.phatLai = true;
    const giu = RC.map(r => [r.m, r.t, r.h, r.pha, r.cotT, r.st]);
    g.nguoi.forEach((q, i) => {
      const r = roi[coMat[i]];
      if (q.st > 0 && !(r.st > 0) && !(r.inv > 2)) {
        r.m = q.m;
        r.t = q.t;
        hienDinh(r, r.kieu);
      }
      Object.assign(r, q);
    });
    for (const [k, b] of phimDa) {
      if (k > n)
        break;
      datGio(k);
      buocMinh(b);
    }
    for (let k = g.nhip + 1; k <= n; k++) {
      datGio(k);
      for (const r of RC)
        if (r != me)
          buocNguoi(r);
    }
    datGio(n);
    game.phatLai = false;
    RC.forEach((r, i) => {
      const [m, t, h, pha, cotT, st] = giu[i], e = lech[i];
      if (!i)
        window.MANG.khiSua?.(m - r.m, t - r.t); // công cụ kiểm tra đo sai số đoán trước
      r.pha = pha;
      r.cotT = st > 0 && r.st <= 0 ? 1 : cotT;
      e.m += m - r.m;
      e.t += t - r.t;
      e.h += h - r.h;
      if (!Number.isFinite(e.m + e.t + e.h) || Math.abs(e.m) > 4)
        e.m = e.t = e.h = 0;
    });
  };

  // ---- mỗi khung hình
  let muonNhay = false;
  const doc = () => {
    const b = docPhim(game.phim) | (muonNhay ? NHAY : 0);
    muonNhay = false;
    return b;
  };

  game.tick = dt => {
    game.tg += dt;
    if (xa?.dung)
      xa.tick(dt);
    const nay = performance.now(), troi = Math.min(.5, (nay - gioTruoc) / 1000);
    gioTruoc = nay;
    if (!dangDua || !nThuc)
      return;
    // mất liên lạc quá lâu thì đứng hình chờ, không tự chạy tiếp
    if (n - nChu > 60)
      return;
    nThuc += troi / DT * chinh;
    while (n < Math.floor(nThuc)) {
      n++;
      const cu = game.dem;
      datGio(n);
      if (cu > .6 || game.pha == 'dem') {
        const a = Math.ceil(cu - .6), c = Math.ceil(game.dem - .6);
        if (a != c)
          keu(c > 0 ? 440 : 880, c > 0 ? .13 : .35, 'triangle', .05);
      }
      const b = doc();
      phimDa.push([n, b]);
      phimGui.push(b);
      buocMinh(b);
      for (const r of RC)
        if (r != me)
          buocNguoi(r);
      capBay(DT);
      capPhuc(DT);
      for (const r of RC)
        if (r.ra && (r.st > 0 || game.tDua - r.ra.t0 > .7))
          r.ra = null;
    }
    game.DON_CHIEU = game.DON_CHIEU.filter(e => game.tDua - e.t0 < Math.max(e.no ?? 0, e.het ?? 0) + .05);
    for (; phimGui.length; phimGui = phimGui.slice(20))
      noi.nhi(goiPhim(n - phimGui.length + 1, phimGui.slice(0, 20)));
    hienDiem();
  };

  const veThat = game.ve;
  game.ve = dt => {
    if (xa?.dung)
      return xa.ve(dt);
    const k = Math.exp(-dt * DON_BAY);
    RC.forEach((r, i) => {
      const e = lech[i];
      e.m *= k;
      e.t *= k;
      e.h *= k;
      r.m += e.m;
      r.t += e.t;
      r.h += e.h;
    });
    veThat(dt);
    RC.forEach((r, i) => {
      const e = lech[i];
      r.m -= e.m;
      r.t -= e.t;
      r.h -= e.h;
    });
  };

  // ---- điều khiển: gửi yêu cầu, máy chủ quyết
  game.nhay = r => { if (r == me) muonNhay = true; };
  game.tung = (r, i) => { if (dangDua) noi.gui({k: 't', i}); };

  // ---- tin riêng cho mình
  const SU_KIEN = {suong: 'Sương mù kéo đến!', ten: 'Mưa tên!', trong: 'Trống trận dồn dập!', coc: 'Bạch Đằng dậy cọc!', nom: 'Coi chừng trên đầu!'};
  const nhanTin = L => {
    for (const [k, ...a] of L) {
      if (k == 'b')
        game.bao(...a);
      else if (k == 'k')
        keu(...a);
      else if (k == 'h')
        game.hieu(a[0]);
      else if (k == 'r')
        game.rung = Math.max(game.rung, a[0]);
      else if (k == 'e') {
        if (a[0] == 'suong')
          game.suong = 11;
        game.bao(SU_KIEN[a[0]], 'bien');
        game.hieu(a[0]);
        keu(90, .7, 'sine', .2, 70);
        setTimeout(() => keu(90, .7, 'sine', .2, 70), 330);
      }
    }
  };

  // ---- điểm hai đội, tính theo thứ hạng lúc này
  const diemE = document.createElement('div');
  diemE.id = 'diem2';
  diemE.innerHTML = DOI.map((d, i) => `<span style="--m:${d.mau}"><em></em> <b></b></span>`).join('');
  $('bang').append(diemE);
  let diemCu = '';
  const hienDiem = () => {
    const d = tinhDiem(RC), s = d.join() + me.doi;
    if (s == diemCu)
      return;
    diemCu = s;
    diemE.hidden = new Set(RC.map(r => r.doi)).size < 2; // chỉ một đội thì khỏi tính điểm đội
    [...diemE.children].forEach((e, i) => {
      e.children[0].textContent = DOI[i].ten + (i == me.doi - 1 ? ' (bạn)' : '');
      e.children[1].textContent = String(d[i]).replace('.', ',');
    });
  };

  // ---- vào trận, rời trận
  const vaoTran = ({ds, suong}) => {
    xepGhe(ds.nguoi.map(x => x[0]));
    vat = {};
    for (const loai in VAT)
      game[loai] = [];
    game.HAT.length = 0;
    RC.forEach((r, i) => {
      Object.assign(r, {
        m: game.M.a - 2, t: 0, v: 0, vt: 0, h: 0, vh: 0, st: 0, inv: 0, toc: 0, kh: 0, cham: 0, troi: 0, nhanh: 0, mien: 0,
        cd: [0, 0, 0], ra: null, mauDinh: '', xong: 0, pha: i, hg: i + 1, cotT: 0, ham: 0, kieu: '', gH: huong(game.M.a)
      });
      Object.assign(lech[i], {m: 0, t: 0, h: 0});
    });
    nhanThayDoi(ds, true);
    n = nThuc = nChu = 0;
    gioTruoc = performance.now();
    muonNhay = false;
    dangDua = true;
    game.dem = 3.6;
    game.pha = 'dem';
    game.suong = suong;
    game.rung = 0;
    game.cy0 = null;
    game.veCong();
    man.den('dua');
    document.body.dataset.p = 'choi';
    window.TAI.tha();
  };
  const roiTran = () => {
    if (!dangDua)
      return;
    dangDua = false;
    game.veMenu();
    for (const loai in VAT)
      game[loai] = [];
  };

  // giữ mã người chơi theo từng thẻ, để rớt mạng hay đổi bản đồ còn về đúng chỗ
  const maGiu = v => {
    try { return v === undefined ? sessionStorage.getItem('chaybay.ghe') : sessionStorage.setItem('chaybay.ghe', v); } catch { return null; }
  };
  const noi = ketNoi({
    nhi(b) {
      if (new Uint8Array(b, 0, 1)[0] == 4)
        xa?.nhanCho(moXa(b));
      else
        nhanViTri(b);
    },
    chu(x) {
      if (x.k == 'chao') {
        idToi = x.id;
        maGiu(x.ve);
        xa?.guiLai();
        man.chao(x, canh);
      } else if (x.k == 'tran') {
        if (x.man == canh)
          vaoTran(x);
      } else if (x.k == 'sk') {
        if (dangDua)
          nhanThayDoi(x.d);
      } else if (x.k == 'tin')
        nhanTin(x.d);
      else if (x.k == 'phong') {
        const i = x.ghe.findIndex(g => g?.id == idToi);
        if (!dangDua)
          gheToi = i;
        if (x.pha != 'dua' || !x.ghe[i]?.dua)
          roiTran();
        man.phongMoi(x, canh);
      } else if (x.k == 'kq') {
        roiTran();
        man.den('phong');
        man.ketQua(x);
      } else if (x.k == 'xa') {
        xa?.nhanTen(idToi, x.d);
        man.xaDoi(x);
      } else if (x.k == 'roi') {
        roiTran();
        man.roi(x);
      } else if (x.k == 'loi')
        man.loi(x);
    },
    mat() {
      roiTran();
      xa?.matMang();
      man.mat();
    }
  });
  let idToi = 0;
  const DUA = /[#&]dua=1/.test(location.hash); // vào thẳng phòng đua, trang này không dựng xã để đi lại
  const xa = canh == MAN_XA && !DUA ? dungXa(game, {noi, khiCong: () => man.vaoPhong()}) : null;
  game.xa = xa;
  const man = cacMan(game, noi, xa);
  noi.chaoHoi = () => ({...man.chaoHoi(canh), ve: maGiu()});
  // tải lại trang để đổi bản đồ thì điện thoại thoát toàn màn hình; chạm lần đầu trong trận là mở lại
  addEventListener('click', () => { if (dangDua && !document.fullscreenElement) game.ngang?.(); });
  xepGhe([...Array(SO_NGUOI).keys()]);
  if (!xa)
    window.TAI.giu(); // bản đồ đua: giữ màn tải tới khi mọi người tới đủ
  game.khiXong.push(() => {
    man.moTrang();
    noi.mo();
  });

  // cho công cụ kiểm tra đọc
  window.MANG = {noi, lech, xa, man, get n() { return n; }, get nChu() { return nChu; }, get chinh() { return chinh; }, get dangDua() { return dangDua; }, get ghe() { return gheToi; }};
}
