// Luật chiêu dùng chung cho mọi người: chọn mục tiêu, báo trước, trúng, né, hồi chiêu.
// Số liệu nằm ở data/heroes.js. Hình nằm ở skill-visuals.js.
import {ANH_HUNG, KHOA_DAU, KIEU, LOAI_CHIEU, MIEN} from '../../data/heroes.js';


export function chieuLuat(game) {
  const {RC, me, W, cl, ra, keu, setHero, doiThu, rieng, hieu} = game;

  // Đòn đang diễn ra: {r, c, kieu, k, t0, da, ...}. `da` là những người đã xét xong.
  game.DON_CHIEU = [];
  const NGHI_ME = {de: 8, vua: 5.5, kho: 4}; // máy nhắm trúng người thật rồi thì tha bấy nhiêu giây
  const CHO_MAY = {de: [4, 9], vua: [1.5, 5], kho: [.3, 2.5]}; // hồi xong máy còn chần chừ bao lâu
  const TI_LE_NE = .55; // máy tay nghề 0,82 né được chừng này

  const datLai = r => Object.assign(r, {
    cham: 0, troi: 0, nhanh: 0, mien: 0, ra: null, mauDinh: '', nham: 0,
    cd: [KHOA_DAU, KHOA_DAU, KHOA_DAU],
    nghiC: [0, 1, 2].map(() => KHOA_DAU + ra(...CHO_MAY[game.kho]))
  });

  const ganAnhHung = (r, a) => {
    if (r.anh == a)
      return;
    r.anh = a;
    setHero(r.o, a.id);
  };

  // Mỗi anh hùng xuất hiện ít lần nhất có thể
  const chiaAnhHung = () => {
    game.DON_CHIEU = [];
    let kho = [];
    for (const r of RC) {
      datLai(r);
      if (r.nguoi)
        continue;
      if (!kho.length)
        kho = ANH_HUNG.filter(a => a != me.anh || ANH_HUNG.length < 6 && r.i > 1);
      ganAnhHung(r, kho.splice(Math.random() * kho.length | 0, 1)[0]);
    }
  };

  const dinhDuoc = q => !q.xong && q.st <= 0 && q.inv <= 0 && q.mien < game.tDua;

  const nguoiTruoc = (r, tam, dk = () => true) => {
    let tot = null;
    for (const q of RC)
      if (doiThu(r, q) && dinhDuoc(q) && dk(q) && q.m - r.m > .3 && q.m - r.m <= tam && (!tot || q.m < tot.m))
        tot = q;
    return tot;
  };

  // Trả {q} nếu ra chiêu được, hoặc {vi} là lý do
  const mucTieu = (r, c, dk) => {
    if (c.loai == 'nhanh')
      return {};
    const {tam} = KIEU[c.kieu];
    if (c.kieu == 'bay') {
      const q = nguoiTruoc(r, tam, dk);
      return q || RC.some(q => doiThu(r, q) && !q.xong && r.m - q.m > 1 && r.m - q.m <= tam) ? {q} : {vi: 'không có ai ở gần'};
    }
    if (c.kieu == 'vong')
      return RC.some(q => doiThu(r, q) && dinhDuoc(q) && Math.abs(q.m - r.m) <= tam) ? {} : {vi: `không có ai trong ${tam} m`};
    const q = nguoiTruoc(r, tam, dk);
    return q ? {q} : {vi: `không có ai phía trước trong ${tam} m`};
  };

  const tung = (r, i, dk) => {
    if (game.pha != 'chay' || game.dung || r.st > 0 || r.xong || r.ra)
      return false;
    const c = r.anh.chieu[i], L = LOAI_CHIEU[c.loai];
    const khong = t => {
      rieng(r, () => {
        game.bao(c.ten + ': ' + t);
        hieu('khong');
      });
      return false;
    };
    if (r.cd[i] > game.tDua)
      return khong('còn ' + Math.ceil(r.cd[i] - game.tDua) + ' giây');
    if (c.loai == 'nhanh' && r.troi > game.tDua)
      return khong('đang bị giữ chân');
    const {q, vi} = mucTieu(r, c, dk);
    if (vi)
      return khong(vi);

    r.cd[i] = game.tDua + L.hoi;
    r.ra = {i, c, t0: game.tDua};
    if (c.loai == 'nhanh') {
      r.nhanh = game.tDua + L.giay;
      r.cham = 0;
      rieng(r, () => keu(420, .35, 'triangle', .08, 1100));
      return true;
    }
    const k = KIEU[c.kieu], e = {r, c, kieu: c.kieu, k, q, t0: game.tDua, da: new Set(RC.filter(q => !doiThu(r, q)))};
    if (c.kieu == 'duoi')
      e.no = k.bao + k.bay;
    else if (c.kieu == 'vong')
      e.het = k.bao + k.tam / k.lan;
    else if (c.kieu == 'mua') {
      e.a = q.m + q.v * k.bao - 1;
      e.b = e.a + k.dai;
      e.w = W * k.rong;
      e.het = k.bao + k.giay;
    } else {
      // trước mặt đối thủ, đủ xa để họ kịp thấy; không có ai phía trước thì chặn sau lưng mình
      e.m = q ? q.m + q.v * k.bao + k.dai + 1 : r.m - k.dai;
      e.t = cl((q || r).t, -W + .5, W - .5);
      e.q = null;
      e.het = k.bao + k.giay;
    }
    game.DON_CHIEU.push(e);

    rieng(r, () => keu(760, .25, 'triangle', .07, 1100));
    for (const p of RC)
      if (p.nguoi && doiThu(r, p) && nguyCho(p, e)) {
        p.nham = Math.max(p.nham, game.tDua + 1.6);
        rieng(p, () => {
          game.bao(`${c.ten}: ${k.ne}!`, 'chieu');
          hieu(k.nhay ? 'nhay' : 'lach');
        });
      }
    return true;
  };

  // chiêu nhắm trúng cả nhóm quanh mục tiêu, nhưng không trúng người ở sau lưng người ra chiêu
  const trongNhom = (p, e) => p == e.q || Math.abs(p.m - e.q.m) <= e.k.nhom && p.m > e.r.m;
  const nguyCho = (p, e) => dinhDuoc(p) && (
    e.kieu == 'duoi' ? trongNhom(p, e) : e.kieu == 'vong' ? Math.abs(p.m - e.r.m) <= e.k.tam + 1
      : e.kieu == 'mua' ? p.m < e.b && e.a - p.m < 16
        : e.m > p.m && e.m - p.m < 16);

  const trongHo = (q, e) => Math.hypot((q.m - e.m) / e.k.dai, (q.t - e.t) / e.k.bk) < 1;

  const trung = (q, e) => {
    const {r, c} = e, L = LOAI_CHIEU[c.loai], het = game.tDua + L.giay;
    if (q.kh) {
      q.kh = 0;
      q.mien = game.tDua + 1.5;
      rieng(q, () => {
        game.bao('Khiên đã chắn ' + c.ten, 'tot');
        hieu('chan');
      });
      return;
    }
    if (c.loai == 'giu') {
      q.troi = het;
      q.v = 0;
    } else
      q.cham = het;
    q.mien = het + MIEN;
    q.mauDinh = r.anh.sang;
    game.toeChieu(q, r.anh.sang);
    if (q.nguoi)
      q.nham = game.tDua + NGHI_ME[game.kho];
    rieng(q, () => {
      game.bao(`Trúng ${c.ten} của ${r.anh.ten}`, 'xau');
      hieu('trung');
      game.rung = .2;
    });
    rieng(r, () => {
      game.bao(`${q.ten} ${c.loai == 'giu' ? 'bị giữ chân' : 'bị chậm lại'}!`, 'tot');
      hieu('ha');
    });
  };

  const neDuoc = (q, e) => {
    rieng(q, () => {
      game.bao('Bạn né được ' + e.c.ten, 'tot');
      hieu('ne');
    });
    rieng(e.r, () => {
      game.bao(q.ten + ' né được!');
      hieu('truot');
    });
  };

  const xetDon = e => {
    const x = game.tDua - e.t0;
    if (e.kieu == 'duoi') {
      if (x < e.no)
        return true;
      for (const q of RC)
        if (!e.da.has(q) && dinhDuoc(q) && trongNhom(q, e)) {
          if (q.h > .3)
            neDuoc(q, e);
          else
            trung(q, e);
        }
      return false;
    }
    if (x < e.k.bao)
      return true;
    for (const q of RC) {
      if (e.da.has(q) || !dinhDuoc(q))
        continue;
      if (e.kieu == 'vong') {
        // mỗi người chỉ bị sóng quét qua một lần
        const d = Math.abs(q.m - e.r.m);
        if (d > e.k.tam || d > (x - e.k.bao) * e.k.lan)
          continue;
        e.da.add(q);
        if (q.h > .25)
          neDuoc(q, e);
        else
          trung(q, e);
      } else if (e.kieu == 'mua' ? q.m > e.a && q.m < e.b && Math.abs(q.t) < e.w
        : q.h < .25 && trongHo(q, e)) {
        e.da.add(q);
        trung(q, e);
      }
    }
    return x < e.het;
  };

  // ---- máy ra chiêu
  const duongTrong = r => !game.BAY.some(b => b.mo && b.m > r.m && b.m - r.m < 14);
  const thaMe = q => !q.nguoi || game.tDua > q.nham;
  const mayRaChieu = r => {
    for (let i = 0; i < 3; i++) {
      if (r.cd[i] > game.tDua || r.nghiC[i] > game.tDua)
        continue;
      const c = r.anh.chieu[i];
      let nen = true;
      if (c.loai == 'nhanh')
        nen = r.troi < game.tDua && (r.cham > game.tDua || duongTrong(r));
      else if (c.kieu == 'bay')
        nen = RC.some(q => doiThu(r, q) && !q.xong && r.m - q.m > 4 && r.m - q.m < 14) || !!nguoiTruoc(r, 20, thaMe);
      else if (c.kieu == 'vong')
        nen = RC.some(q => doiThu(r, q) && dinhDuoc(q) && thaMe(q) && Math.abs(q.m - r.m) < 11);
      if (!nen || !tung(r, i, thaMe)) {
        r.nghiC[i] = game.tDua + .3;
        continue;
      }
      r.nghiC[i] = r.cd[i] + ra(...CHO_MAY[game.kho]);
      return;
    }
  };

  const capChieu = () => {
    for (const r of RC) {
      if (r.ra && (r.st > 0 || game.tDua - r.ra.t0 > .7))
        r.ra = null;
      if (game.pha == 'chay' && !r.ra && r.st <= 0 && !r.xong && (!r.nguoi || game.G.auto))
        mayRaChieu(r);
    }
    game.DON_CHIEU = game.DON_CHIEU.filter(xetDon);
  };

  // Máy né chiêu: nhảy, hoặc thêm vùng cần tránh [cách, tâm, nửa bề rộng] vào V
  const neChieu = (r, V) => {
    for (const e of game.DON_CHIEU) {
      if (e.da.has(r) || !dinhDuoc(r) || e.kieu == 'duoi' && !trongNhom(r, e))
        continue;
      if (!r.ne.has(e))
        r.ne.set(e, Math.random() < TI_LE_NE * r.kn / .82);
      if (!r.ne.get(e))
        continue;
      const x = game.tDua - e.t0;
      if (e.kieu == 'duoi') {
        if (e.no - x < .25)
          game.nhay(r);
      } else if (e.kieu == 'vong') {
        const d = Math.abs(r.m - e.r.m), con = e.k.bao + d / e.k.lan - x;
        if (d < e.k.tam + .5 && con < .2 && con > -.05)
          game.nhay(r);
      } else if (e.kieu == 'mua') {
        if (r.m < e.b && e.a - r.m < 14)
          V.push([Math.max(0, e.a - r.m), 0, e.w + .2]);
      } else if (e.m > r.m - e.k.dai && e.m - r.m < 14)
        V.push([Math.max(0, e.m - e.k.dai - r.m), e.t, e.k.bk + .25]);
    }
  };

  // Chiêu thứ i của r lúc này có ai để đánh không: để sáng nút và chỉ mục tiêu
  const coMuc = (r, i) => {
    const c = r.anh.chieu[i];
    if (c.loai == 'nhanh' || r.cd[i] > game.tDua || game.pha != 'chay' || r.xong)
      return null;
    const {q, vi} = mucTieu(r, c);
    return vi ? null : q || r;
  };

  // Hệ số tốc độ do chiêu và vật phẩm. Hai thứ tăng tốc không cộng dồn, lấy cái mạnh hơn.
  const heSoToc = r => {
    if (r.xong)
      return 1;
    if (r.troi > game.tDua)
      return 0;
    return Math.max(r.toc > 0 ? 1.5 : 1, r.nhanh > game.tDua ? LOAI_CHIEU.nhanh.he : 1)
      * (r.cham > game.tDua ? LOAI_CHIEU.cham.he : 1);
  };

  Object.assign(game, {ganAnhHung, chiaAnhHung, coMuc, tung, capChieu, neChieu, heSoToc});
}
