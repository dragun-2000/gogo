// Luật chiêu dùng chung cho mọi người: chọn mục tiêu, báo trước, trúng, hồi chiêu.
// Giữ chân: một người gần nhất, trước hay sau. Làm chậm: chặn cả hai phía, người xa dính trước rồi tới người gần;
// không có ai trong phạm vi thì rơi trước mặt người gần nhất. Đồng đội cũng dính, chỉ người ra chiêu không dính.
// Nhảy không né được chiêu. Chiêu đuổi và sóng đã nhắm là trúng; mưa và vùng nứt thì chạy ra ngoài vùng mới thoát.
// Số liệu nằm ở data/heroes.js. Hình nằm ở skill-visuals.js.
import {ANH_HUNG, KHOA_DAU, KIEU, LOAI_CHIEU, MIEN, soKieu} from '../../data/heroes.js';


export function chieuLuat(game) {
  const {RC, me, W, V0, cl, ra, keu, setHero, doiThu, rieng, hieu} = game;

  // Đòn đang diễn ra: {r, c, kieu, k, t0, da, ...}. `da` là những người đã xét xong.
  game.DON_CHIEU = [];
  const NGHI_ME = {de: 8, vua: 5.5, kho: 4}; // máy nhắm trúng người thật rồi thì tha bấy nhiêu giây
  const CHO_MAY = {de: [4, 9], vua: [1.5, 5], kho: [.3, 2.5]}; // hồi xong máy còn chần chừ bao lâu
  const TAM_MAY = {duoi: 32, vong: 15, mua: 36, bay: 20}; // máy đợi đối thủ gần chừng này mới ra chiêu làm chậm
  const CHO_SAU = 2.5; // phía sau chạy tới vùng chặn phía trước trong bấy nhiêu giây thì khỏi đặt thêm vùng nữa
  const TI_LE_NE = .55; // máy tay nghề 0,82 tránh được vùng chiêu trên đường chừng này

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

  // Máy lấy những anh hùng chưa có người thật dùng, không trùng nhau (chỉ trùng khi số người chạy nhiều hơn số anh hùng)
  const chiaAnhHung = () => {
    game.DON_CHIEU = [];
    let kho = [];
    for (const r of RC) {
      datLai(r);
      if (r.nguoi)
        continue;
      if (!kho.length)
        kho = ANH_HUNG.filter(a => a != me.anh && !RC.some(q => q.nguoi && q.anh == a));
      ganAnhHung(r, kho.splice(Math.random() * kho.length | 0, 1)[0]);
    }
  };

  const dinhDuoc = q => !q.xong && q.st <= 0 && q.inv <= 0 && q.mien < game.tDua;

  const cach = (r, q) => Math.abs(q.m - r.m);
  const quanhDay = (r, tam) => RC.filter(q => q != r && dinhDuoc(q) && cach(r, q) <= tam);
  const quanhCaMien = (r, tam) => RC.filter(q => q != r && !q.xong && cach(r, q) <= tam); // kể cả người đang được miễn chiêu
  const truocMat = (r, q) => q.m - r.m > -1; // người chạy ngang mình cũng tính là phía trước
  const nhat = (L, f) => L.reduce((a, q) => !a || f(q) > f(a) ? q : a, null);
  const ganNhat = (r, L) => nhat(L, q => -cach(r, q));
  // không có ai trong phạm vi: người gần nhất còn chạy, ưu tiên người chưa được miễn chiêu
  const ganNgoai = r => {
    const con = RC.filter(q => q != r && !q.xong), L = con.filter(dinhDuoc);
    return ganNhat(r, L.length ? L : con);
  };

  // Trả {q} nếu ra chiêu được, hoặc {vi} là lý do. `trong` là những người trong phạm vi của chiêu làm chậm
  const mucTieu = (r, c, dk) => {
    if (c.loai == 'nhanh')
      return {};
    const {tam} = KIEU[c.kieu], coThe = quanhDay(r, tam), trong = coThe.length ? coThe : quanhCaMien(r, tam);
    if (c.loai == 'giu') {
      const q = ganNhat(r, dk ? coThe.filter(dk) : coThe);
      return q ? {q} : {vi: trong.length ? 'người ở gần đang được miễn chiêu' : `không có ai trong ${tam} m`};
    }
    const q = nhat(trong, q => cach(r, q)) ?? ganNgoai(r);
    return q ? {q, trong} : {vi: 'không còn ai đang chạy'};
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
    const {q, vi, trong} = mucTieu(r, c, dk);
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
    const L_ = donCua(r, c, q, trong);
    game.DON_CHIEU.push(...L_);

    rieng(r, () => keu(760, .25, 'triangle', .07, 1100));
    for (const p of RC) {
      const e = p.nguoi && p != r && L_.find(e => nguyCho(p, e));
      if (e) {
        p.nham = Math.max(p.nham, game.tDua + 1.6);
        rieng(p, () => {
          game.bao(e.k.ne ? `${c.ten}: ${e.k.ne}!` : `${c.ten} đang nhắm vào bạn!`, 'chieu');
          hieu(e.k.ne ? 'lach' : 'nham');
        });
      }
    }
    return true;
  };

  // Những đòn sinh ra khi r ra chiêu c. q: người gần nhất (giữ chân) hoặc xa nhất (làm chậm)
  const donCua = (r, c, q, trong) => {
    const k = soKieu(c.kieu, W), e = {r, c, kieu: c.kieu, k, q: null, t0: game.tDua, da: new Set([r])};
    const toi = p => p.m + p.v * k.bao; // chỗ của p lúc chiêu bắt đầu trúng
    if (c.kieu == 'duoi') {
      e.q = q;
      e.no = k.bao + k.bay;
      e.xa = c.loai == 'cham' ? cach(r, q) : 0;
      e.het = e.no + e.xa / k.lan;
      return [e];
    }
    if (c.kieu == 'vong') {
      e.het = k.bao + k.tam / k.lan;
      if (!trong.length) {
        e.m = toi(q) + 1;
        e.t = q.t;
      }
      return [e];
    }
    // Vùng nằm im trên đường nên chỉ cần đặt trước người chạy đầu của mỗi phía, những người sau tự chạy vào
    const vung = L => {
      const p = nhat(L, z => z.m), v = {...e, da: new Set([r])};
      if (c.kieu == 'mua') {
        v.b = toi(p) + k.dai / 3;
        v.a = v.b - k.dai;
        v.w = W * k.rong;
        v.het = k.bao + cl((v.a - Math.min(...L.map(toi))) / V0 + .3, k.giay, k.giay + 2); // mưa đủ lâu cho người chạy sau cùng tới nơi
      } else {
        v.m = toi(p) + k.dai + 1;
        v.t = cl(p.t, -W + .5, W - .5);
        v.het = k.bao + k.giay;
      }
      return v;
    };
    if (!trong.length)
      return [vung([q])];
    const truoc = trong.filter(p => truocMat(r, p)), sau = trong.filter(p => !truocMat(r, p));
    if (!truoc.length || !sau.length)
      return [vung(trong)];
    const a = vung(truoc), dau = nhat(sau, p => p.m);
    return ((a.a ?? a.m - k.dai) - toi(dau)) / V0 < CHO_SAU ? [a] : [a, vung(sau)];
  };

  // Chiêu đuổi: mục tiêu đã bị nhắm thì chạy khỏi tầm cũng không thoát; làm chậm thì trúng thêm mọi người trong tầm
  const biDuoi = (p, e) => p == e.q || e.c.loai == 'cham' && cach(e.r, p) <= e.k.tam;
  const cachTam = (p, e) => Math.abs(p.m - (e.m ?? e.r.m));
  const nguyCho = (p, e) => dinhDuoc(p) && (
    e.kieu == 'duoi' ? biDuoi(p, e) : e.kieu == 'vong' ? cachTam(p, e) <= e.k.tam + 1
      : e.kieu == 'mua' ? p.m < e.b && e.a - p.m < 24
        : e.m > p.m && e.m - p.m < 24);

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

  const xetDon = e => {
    const x = game.tDua - e.t0;
    if (e.kieu == 'duoi') {
      if (x < e.no)
        return true;
      for (const q of RC)
        if (!e.da.has(q) && dinhDuoc(q) && biDuoi(q, e) && (q == e.q || x >= e.no + (e.xa - cach(e.r, q)) / e.k.lan)) {
          e.da.add(q);
          trung(q, e);
        }
      return x < e.het;
    }
    if (x < e.k.bao)
      return true;
    for (const q of RC) {
      if (e.da.has(q) || !dinhDuoc(q))
        continue;
      if (e.kieu == 'vong') {
        // sóng khép từ ngoài vào, mỗi người chỉ bị quét qua một lần
        const d = cachTam(q, e);
        if (d > e.k.tam || d < e.k.tam - (x - e.k.bao) * e.k.lan)
          continue;
        e.da.add(q);
        trung(q, e);
      } else if (e.kieu == 'mua' ? q.m > e.a && q.m < e.b && Math.abs(q.t) < e.w
        : trongHo(q, e)) {
        e.da.add(q);
        trung(q, e);
      }
    }
    return x < e.het;
  };

  // ---- máy ra chiêu
  const duongTrong = r => !game.BAY.some(b => b.mo && b.m > r.m && b.m - r.m < 14);
  const thaMe = q => !q.nguoi || game.tDua > q.nham;
  // Máy chỉ nhắm đối thủ. Chiêu làm chậm trúng cả vùng, nên có người thật đang được tha đứng trong tầm thì máy khoan ra.
  const mayNham = r => q => doiThu(r, q) && thaMe(q);
  const conTha = (r, tam) => quanhDay(r, tam).some(q => !thaMe(q));
  const mayRaChieu = r => {
    for (let i = 0; i < 3; i++) {
      if (r.cd[i] > game.tDua || r.nghiC[i] > game.tDua)
        continue;
      const c = r.anh.chieu[i];
      let nen = true;
      if (c.loai == 'nhanh')
        nen = r.troi < game.tDua && (r.cham > game.tDua || duongTrong(r));
      else if (c.loai == 'cham')
        nen = quanhDay(r, TAM_MAY[c.kieu]).some(mayNham(r)) && (!!KIEU[c.kieu].ne || !conTha(r, KIEU[c.kieu].tam));
      if (!nen || !tung(r, i, mayNham(r))) {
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

  // Máy tránh vùng chiêu trên mặt đường: thêm vùng cần tránh [cách, tâm, nửa bề rộng] vào V
  const neChieu = (r, V) => {
    for (const e of game.DON_CHIEU) {
      if (!e.k.ne || e.da.has(r) || !dinhDuoc(r))
        continue;
      if (!r.ne.has(e))
        r.ne.set(e, Math.random() < TI_LE_NE * r.kn / .82);
      if (!r.ne.get(e))
        continue;
      if (e.kieu == 'mua') {
        if (r.m < e.b && e.a - r.m < 14)
          V.push([Math.max(0, e.a - r.m), 0, e.w + .2]);
      } else if (e.m > r.m - e.k.dai && e.m - r.m < 14)
        V.push([Math.max(0, e.m - e.k.dai - r.m), e.t, e.k.bk + .25]);
    }
  };

  // Những người sẽ dính chiêu thứ i của r: để sáng nút và chỉ mục tiêu
  const trongTam = (r, i) => {
    const c = r.anh.chieu[i];
    if (c.loai == 'nhanh' || r.cd[i] > game.tDua || game.pha != 'chay' || r.xong)
      return [];
    const L = quanhDay(r, KIEU[c.kieu].tam);
    return c.loai == 'giu' && L.length ? [ganNhat(r, L)] : L;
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

  Object.assign(game, {ganAnhHung, chiaAnhHung, trongTam, tung, capChieu, neChieu, heSoToc});
}
