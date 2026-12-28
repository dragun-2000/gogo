// Luật trận: xuất phát, bước chạy, máy điều khiển, về đích
import {MAN, KHO} from '../du-lieu/duong-chay.js';
import * as T from 'three';


export function tranDau(game) {
  const {RC, nho, chg, sinh, W, ra, cl, huong, P, cX, cD, chiaAnhHung, $, keu, hat, buiDat, TBAY, VJ, mTrong, NGUY, NGD, neChieu, heSoToc, lp, V0, phim, me, GG, TRUNG, TEN, doiThu, cuaPhe, rieng} = game;

  const xep = () => {
    game.hang = [...RC].sort((a, b) => a.xong && b.xong ? a.xong - b.xong : a.xong ? -1 : b.xong ? 1 : b.m - a.m);
    game.hang.forEach((r, i) => r.hg = i + 1);
  };

  // Chỗ đứng ở vạch xuất phát: ba người một hàng, đông hơn sáu người thì bốn người một hàng
  const choDung = (r, j) => {
    if (RC.length > 6) {
      const h = r.vach ?? j;
      return {m: game.M.a - 1.2 - (h / 4 | 0) * 1.7, t: ((h % 4) - 1.5) * Math.min(1.6, W * .5)};
    }
    const h = [0, 3, 1, 4, 2, 5][j];
    return {m: game.M.a - 1.2 - (h / 3 | 0) * 1.7, t: ((h % 3) - 1) * Math.min(1.7, W * .62)};
  };

  // Đưa trận về vạch xuất phát trên đường `game.M`
  const datVach = () => {
    game.K = game.luatRieng ?? KHO[game.kho];
    sinh();
    RC.forEach((r, j) => {
      Object.assign(r, {
        ...choDung(r, j), v: 0, vt: 0, h: 0, vh: 0, ty: 0, bay: 2,
        toc: 0, kh: 0, st: 0, inv: 0, pha: j, xong: 0, ne: new Map(), tt: 0, cho: ra(3, 7),
        kn: cl(game.K.k + ra(-.07, .07), .4, .97), vv: game.K.v * [j ? 1 : 0, 1.012, .995, 1.004, .985, .975][j % 6], dinh: 0, bi: 0,
        ham: 0, gH: huong(game.M.a)
      });
      r.tt = r.t;
    });
    game.pha = 'dem';
    game.dem = 3.6;
    game.tDua = 0;
    game.dung = false;
    chiaAnhHung();
    game.dungSanChieu?.(); // máy chủ chơi chung không có phần hình
    game.mocQ = new Set();
    xep();
  };

  const veCong = () => {
    for (const [cong, m] of [[cX, game.M.a], [cD, game.M.b]]) {
      cong.position.copy(P(m, 0));
      cong.rotation.y = huong(m) + Math.PI;
    }
  };

  const batdau = i => {
    game.man = i;
    game.M = MAN[i];
    nho.set('man', i);
    if (game.M.c != chg) {
      location.hash = 'c=' + game.M.c + '&man=' + i + '&choi=1';
      location.reload();
      return;
    }
    datVach();
    veCong();
    game.cy0 = null;
    document.body.dataset.p = 'choi';
    $('dg').hidden = true;
    $('kq').hidden = true;
    game.veHud(1);
  };

  game.mocQ = new Set();
  const bao = (t, c = '') => {
    const e = document.createElement('div');
    e.textContent = t;
    e.className = c;
    $('tb').prepend(e);
    while ($('tb').children.length > 3)
      $('tb').lastChild.remove();
    setTimeout(() => e.remove(), 2600);
  };
  game.bao = bao;

  // Khói hoặc bụi lúc vừa dính đòn
  const hienDinh = (r, k) => {
    if (k == 'rong')
      for (let i = 0; i < 8; i++)
        hat(P(r.m, r.t, ra(.3, 1.4)), new T.Vector3(ra(-.3, .3), ra(.6, 1.4), ra(-.3, .3)), .4, 1.2, ra(.8, 1.4), '#3c3a38');
    else
      buiDat(r.m, r.t, 7);
  };

  const dinh = (r, b) => {
    if (r.inv > 0 || r.troi > game.tDua || r.st > 0 || r.xong)
      return;
    if (b.k == 'dat' || b.k == 'nom')
      game.BAY.splice(game.BAY.indexOf(b), 1);
    if (r.kh) {
      r.kh = 0;
      r.inv = .9;
      rieng(r, () => {
        game.bao('Khiên đã chắn bẫy', 'tot');
        keu(500, .2, 'triangle', .09, 900);
      });
      return;
    }
    r.st = 3;
    r.kieu = b.k;
    r.v = 0;
    r.vt = 0;
    r.h = 0;
    r.vh = 0;
    r.toc = 0;
    r.troi = r.cham = 0;
    r.ra = null;
    r.dinh++;
    if (b.k == 'ho' || b.k == 'nom') {
      r.m = b.m;
      r.t = b.t;
    }
    hienDinh(r, b.k);
    if (b.ch && b.ch != r) {
      b.ch.bi++;
      rieng(b.ch, () => game.bao(r.ten + ' dính bẫy của bạn!', 'tot'));
    }
    rieng(r, () => {
      game.bao(b.ch ? 'Bạn dính sen đồng của ' + b.ch.ten : 'Dính ' + TBAY[b.k][0] + ': ' + TBAY[b.k][1], 'xau');
      keu(170, .35, 'sawtooth', .09, 60);
      game.rung = .35;
    });
  };

  game.dinh = dinh;
  game.rung = 0;

  const dat = (r, truoc) => {
    if (!r.bay || r.st > 0 || r.xong || game.pha != 'chay')
      return false;
    const m = truoc ? r.m + 17 : r.m - 1.1;
    if (m < game.M.a + 4 || m > game.M.b - 5)
      return false;
    r.bay--;
    game.BAY.push({
      k: 'dat', m, t: cl(r.t, -W + .3, W - .3), r: .55, ch: r, luc: game.tDua + (truoc ? .75 : .35),
      bay0: truoc ? {m: r.m, t0: game.tDua} : null
    });
    rieng(r, () => keu(truoc ? 300 : 240, .12, 'triangle', .09, truoc ? 620 : 160));
    return true;
  };

  const nhay = r => {
    if (!(r.troi > game.tDua) && r.h <= 0 && r.st <= 0 && game.pha == 'chay' && !r.xong) {
      r.vh = VJ;
      r.h = .001;
      if (!r.i)
        keu(320, .14, 'sine', .07, 560);
    }
  };
  game.nhay = nhay;

  const may = (r, dt) => {
    const nh = r.v * 1.35 + 3;
    let sap = null, sapB = null;
    const V = [];
    for (const b of game.BAY) {
      const d = (b.k == 'trong' ? mTrong(b, game.tDua) : b.m) - r.m;
      if ('ho coc chuy xoay rong nom dat'.includes(b.k) && !b.mo || b.k == 'trong' && !b.di) {
        r.ne.delete(b);
        continue;
      }
      if (d < -1.2 || d > (b.k == 'trong' ? 24 : nh) || cuaPhe(b, r))
        continue;
      if (!r.ne.has(b))
        r.ne.set(b, Math.random() < (b.k == 'dat' ? r.kn - .12 : b.pk || b.k == 'ten' ? r.kn - .08 : r.kn));
      if (!r.ne.get(b))
        continue;
      const q = NGUY(b, b.k == 'trong' && b.di ? d * r.v / (r.v + b.v) : d, r);
      if (q == 'nhay') {
        nhay(r);
        continue;
      }
      for (const [x, z] of q)
        V.push([d, x, z]);
      if ((b.k == 'dat' || b.k == 'ho') && d > 0 && (sap == null || d < sap)) {
        sap = d;
        sapB = b;
      }
    }
    for (const [q, d, x, z] of NGD(r)) {
      if (!r.ne.has(q))
        r.ne.set(q, Math.random() < r.kn - .14);
      if (r.ne.get(q)) {
        V.push([d, x, z]);
        const tl = q.t0 + q.du - game.tDua;
        if ((q.k == 'cung' && tl < .36 && tl > .2 || q.k == 'noi' && tl < .1) && Math.abs(x - r.t) < z)
          nhay(r);
      }
    }
    neChieu(r, V);
    for (const b of game.BAY)
      if (b.k == 'trau' && r.ne.get(b)) {
        const d = b.m - r.m, te = d / 8.3;
        if (d > 1 && d < 9 && Math.abs(b.s * (b.xa - (game.tDua + te - b.t1) * b.v) - r.t) < 1.9)
          r.ham = game.tDua + .25;
      }
    if ((r.nghi = (r.nghi || 0) - dt) <= 0) {
      r.nghi = .16;
      let tot = 1e9, tt = r.tt;
      const n = 11;
      for (let i = 0; i < n; i++) {
        const t = lp(-W + .35, W - .35, i / (n - 1));
        let c = Math.abs(t - r.t) * .55 + Math.abs(t) * .06;
        for (const [d, x, z] of V) {
          const k = Math.abs(x - t);
          if (k < z)
            c += (30 * (1 - k / z) + 12) * (d < nh ? 1 : .6);
          if ((r.t - x) * (t - x) < 0 && d < 3)
            c += 9;
        }
        for (const g of game.GOI) {
          const d = g.m - r.m;
          if (g.an <= 0 && d > 0 && d < nh + 6 && Math.abs(g.t - t) < .6)
            c -= 1.5;
        }
        for (const q of RC)
          if (q != r && q.m - r.m > 0 && q.m - r.m < 2.2 && Math.abs(q.t - t) < .6)
            c += 1.2;
        if (c < tot) {
          tot = c;
          tt = t;
        }
      }
      r.tt = tt;
      if (sap != null && sap < 1.7 && sap > 0 && Math.abs(sapB.t - r.t) < sapB.r + .15)
        nhay(r);
    }
    if (r.bay && (r.cho -= dt) < 0) {
      r.cho = ra(2.5, 7);
      const s = RC.some(q => doiThu(r, q) && !q.xong && r.m - q.m > 2 && r.m - q.m < 16),
        t = RC.some(q => doiThu(r, q) && !q.xong && q.m - r.m > 12 && q.m - r.m < 45);
      if (s)
        dat(r, 0);
      else if (t)
        dat(r, 1);
    }
    return cl((r.tt - r.t) * 4, -1, 1);
  };

  // Phần di chuyển: chỉ phụ thuộc phím bấm và trạng thái của chính người đó, nên máy người chơi
  // đoán trước được mà không cần chờ máy chủ. Trả false nếu đang đứng vì dính bẫy.
  const buocDi = (r, dt) => {
    if (r.st > 0) {
      const c0 = Math.ceil(r.st);
      r.st -= dt;
      if (!r.i && Math.ceil(r.st) < c0)
        keu(r.st > 0 ? 440 : 880, .12, 'square', .05);
      if (r.st <= 0) {
        r.st = 0;
        r.inv = 2.2;
        r.cotT = 1;
      }
      r.pha = 0;
      return false;
    }
    r.inv = Math.max(0, r.inv - dt);
    r.toc = Math.max(0, r.toc - dt);
    let q = 0, dich = V0;
    const tay = r.nguoi && !game.G.auto;
    if (r.xong) { dich = r.m > game.M.b + 3 + r.hg * .9 ? 0 : 4; }
    else if (game.pha != 'chay')
      dich = 0;
    else if (tay) {
      q = (r.phim.r ? 1 : 0) - (r.phim.l ? 1 : 0);
      if (r.phim.b)
        dich = V0 * .4;
    } else {
      q = may(r, dt);
      const k = me.m - r.m;
      dich = V0 * (!r.nguoi ? r.vv * (1 + cl(k / 260, -.05, .07)) : 1) * (r.ham > game.tDua ? .3 : 1);
    }
    dich *= heSoToc(r);
    if (r.troi > game.tDua)
      q = 0;
    r.v += cl(dich - r.v, -26 * dt, (r.toc > 0 || r.nhanh > game.tDua ? 22 : 11) * dt);
    r.vt += cl(q * 4.7 - r.vt, -34 * dt, 34 * dt);
    if (r.v < .6)
      r.vt *= .8;
    r.m += r.v * dt;
    r.t = cl(r.t + r.vt * dt, -W + .2, W - .2);
    if (r.h > 0 || r.vh > 0) {
      r.h += r.vh * dt;
      r.vh -= GG * dt;
      if (r.h <= 0) {
        r.h = 0;
        r.vh = 0;
      }
    }
    r.pha += r.v * dt * 2.25;
    for (const u of RC)
      if (u != r && u.st <= 0 && Math.abs(u.m - r.m) < .6 && Math.abs(u.t - r.t) < .55) {
        const k = (r.t >= u.t ? 1 : -1) * dt * 1.4;
        r.t = cl(r.t + k, -W + .2, W - .2);
      }
    return true;
  };

  const buoc = (r, dt) => {
    if (!buocDi(r, dt) || r.xong)
      return;
    for (const b of[...game.BAY]) {
      const d = b.m - r.m;
      if (b.k != 'trong' && Math.abs(d) > 2.2 || cuaPhe(b, r) || b.luc > game.tDua)
        continue;
      if (TRUNG[b.k](b, r, d)) {
        dinh(r, b);
        if (r.st > 0)
          return;
      }
    }
    for (const g of game.GOI)
      if (g.an <= 0 && Math.hypot(g.m - r.m, g.t - r.t) < .85 && r.h < 1.2) {
        g.an = 6;
        if (g.k == 'toc')
          r.toc = 4;
        else if (g.k == 'bay')
          r.bay = Math.min(9, r.bay + 2);
        else if (g.k == 'khien')
          r.kh = 1;
        else
          game.BAY = game.BAY.filter(b => b.m < r.m || b.m > r.m + 60 || cuaPhe(b, r));
        rieng(r, () => {
          game.bao(TEN[g.k], 'tot');
          keu(620, .1, 'triangle', .09, 820);
          setTimeout(() => keu(930, .14, 'triangle', .09), 90);
        });
      }
    if (r.m >= game.M.b) {
      r.xong = game.tDua;
      xep();
      if (r == me)
        ve_dich();
      else if (game.pha == 'xong')
        bang();
    }
  };

  const gio = t => Math.floor(t / 60) + ':' + (t % 60).toFixed(1).padStart(4, '0').replace('.', ',');
  const ve_dich = () => {
    keu(660, .15, 'triangle', .1);
    setTimeout(() => keu(880, .3, 'triangle', .1), 150);
    const k = 'kl' + game.man + game.kho, c = +nho.get(k), moi = !c || game.tDua < c;
    if (moi)
      nho.set(k, game.tDua.toFixed(2));
    game.tn = 1.6;
    game.kq = {moi, cu: c};
  };
  game.kq = null;

  const bang = () => {
    game.pha = 'xong';
    for (const r of game.hang)
      if (!r.xong)
        r.uoc = game.tDua + (game.M.b - r.m) / 7.6;
    $('kq').hidden = false;
    $('kqt').textContent = me.hg == 1 ? 'Về nhất!' : 'Về đích thứ ' + me.hg + '/6';
    $('kqp').textContent = (game.kq.moi ? 'Kỷ lục mới của bạn: ' : 'Thời gian: ') + gio(me.xong) + (game.kq.moi ? '' : ', kỷ lục ' + gio(game.kq.cu)) + '. Bạn dính bẫy ' + me.dinh + ' lần, làm đối thủ dính ' + me.bi + ' lần.';
    const b = $('kqb');
    b.textContent = '';
    game.hang.forEach((r, i) => {
      const e = document.createElement('tr');
      if (!r.i)
        e.className = 'toi';
      for (const x of[
        i + 1, r.ten + ' · ' + r.anh.ten, r.xong ? gio(r.xong) : 'đang chạy',
        r.dinh + ' lần dính'
      ]) {
        const d = document.createElement('td');
        d.textContent = x;
        e.append(d);
      }
      b.append(e);
    });
    $('tiepm').hidden = game.man >= 4;
    $('lai').focus();
  };

  Object.assign(game, {xep, datVach, veCong, batdau, dat, hienDinh, buocDi, buoc, gio, bang});
}
