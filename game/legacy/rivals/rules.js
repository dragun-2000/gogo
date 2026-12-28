// Đối thủ: chọn mục tiêu, ra chiêu, né chiêu
import * as T from 'three';


export function phaiLuat(game) {
  const {RC, ra, me, keu, P, hat, PH8, cl, W, MN} = game;


  // ===== đối thủ mang chiêu 7 phái =====
  // kiểu: dan (bay thẳng tới làn), con (quét gậy), roi (rơi xuống một vòng tròn), hang (hàng người, chừa khe), tuong (tường lửa), vet (vệt dọc đường), song (sóng lan tròn)
  const KM = {
    'Thiếu Lâm': ['#ffcf5a', {h: 'con', v: 'con'}, {h: 'roi', v: 'chuong', bk: .95, du: .62, on: .12}, {h: 'song', v: 'vang'}],
    'Võ Đang': [
      '#dfe9f5', {h: 'dan', v: 'may'}, {h: 'roi', v: 'thaicuc', bk: 1.5, du: .5, on: 1.5, dat: 1},
      {h: 'roi', v: 'kiem', bk: 1.55, du: .6, on: .9}
    ],
    'Cái Bang': [
      '#a8d06a', {h: 'con', v: 'tre'}, {h: 'vet', v: 'ruou', sau: 1, L: 2.4, w: .95, on: 4, dat: 1},
      {h: 'hang', v: 'detu', on: 2.6}
    ],
    'Hoa Sơn': [
      '#ff9ec4', {h: 'dan', v: 'nguyet'}, {h: 'roi', v: 'mai', bk: 1.5, du: .5, on: 1.5},
      {h: 'vet', v: 'chem', L: 13, w: 1.15, du: .12, on: .3}
    ],
    'Côn Lôn': [
      '#8fdcff', {h: 'dan', v: 'bang'}, {h: 'vet', v: 'bang', sau: 1, L: 9, w: .95, on: 4, dat: 1},
      {h: 'roi', v: 'tuyet', bk: 1.6, du: .7, on: .7}
    ],
    'Minh Giáo': ['#ff8a4a', {h: 'dan', v: 'lua'}, {h: 'tuong', v: 'lua', on: 2.4}, {h: 'dan', v: 'doi'}],
    'Đường Môn': [
      '#c39bff', {h: 'dan', v: 'tieu'}, {h: 'vet', v: 'luoi', sau: 1, L: 2, w: 1.05, on: 9, dat: 1, mot: 1},
      {h: 'song', v: 'tim'}
    ]
  };

  const TP = Object.keys(KM);
  game.CC = [];
  game.nhamMe = 0;
  const VC = {con: .42, dan: .36, roi: .34, hang: .4, tuong: .4, vet: .34, song: .46};
  const NHIP = {de: [5, 9], vua: [2.4, 5.5], kho: [1, 3.2]};
  const CACH = {
    con: 'nhảy', dan: 'nhảy hoặc đổi làn', roi: 'đổi làn', hang: 'lách qua khe', tuong: 'nhảy',
    vet: 'đổi làn', song: 'nhảy đúng lúc'
  };
  const chiaPhai = () => {
    game.CC = [];
    game.nhamMe = 0;
    const a = [...TP];
    for (const r of RC) {
      Object.assign(r, {mp: null, rc: null, kc: '', dy: 0, dao: 0, hk: ra(3, 8), kn8: 0, dt8: 0});
      if (!r.i || !me.phai)
        continue;
      r.mp = a.splice(Math.random() * a.length | 0, 1)[0];
    }
  };
  const chon8 = r => {
    const x = Math.random();
    r.kn8 = x < .42 ? 0 : x < .72 ? 1 : 2;
  };
  const hopLe = (r, q) => q != r && !q.xong && q.st <= 0 && q.mien < game.tDua && q.inv <= 0;

  const tim8 = (r, c) => {
    const D = RC.filter(q => hopLe(r, q) && (q.i || game.tDua > game.nhamMe)).map(q => [q.m - r.m, q]),
      f = d => d < -.6 ? 50 - d : d;
    if (c.ai == 'vung')
      return D.filter(d => Math.abs(d[0]) <= c.tam * .9).length >= (Math.random() < .03 ? 1 : 2) ? D[0][1] : null;
    const S = D.filter(([d]) => c.ai == 'truoc' || c.ai == 'duong' ? d > .8 && d <= c.tam : c.ai == 'sau' ? d < -1 && d >= -c.tam : Math.abs(d) <= c.tam);
    return S.sort((a, b) => f(a[0]) - f(b[0]))[0]?.[1] || null;
  };

  const trung8 = (q, e) => {
    if (!hopLe(e.r, q) || e.da.has(q))
      return false;
    e.da.add(q);
    const c = e.c;
    if (q.kh) {
      q.kh = 0;
      q.mien = game.tDua + 1.5;
      if (!q.i) {
        game.bao('Khiên đã chắn ' + c.n, 'tot');
        keu(500, .2, 'triangle', .09, 900);
      }
      return true;
    }
    if (c.dung) {
      q.troi = game.tDua + c.dung;
      q.v *= .2;
    }
    if (c.ch) {
      q.cham = game.tDua + c.dung + c.tg;
      q.pc = 1 - c.ch / 100;
    }
    if (c.lui)
      q.dy = -c.lui;
    if (c.doi) {
      const d = Math.min(c.doi, Math.max(0, q.m - e.r.m));
      q.dy = -d;
      e.r.dy = d;
    }
    if (e.v == 'tim')
      q.dao = game.tDua + 1;
    q.kc = e.v;
    q.mien = game.tDua + c.dung + c.tg + 3;
    const p = P(q.m, q.t, .8);
    for (let i = 0; i < 12; i++)
      hat(p.clone(), new T.Vector3(ra(-2, 2), ra(.2, 2.6), ra(-2, 2)), .17, .04, ra(.25, .5), e.mau, true);
    if (!q.i) {
      game.nhamMe = game.tDua + {de: 8, vua: 5.5, kho: 4}[game.kho];
      game.bao('Trúng ' + c.n + ': ' + CACH[e.h] + (e.v == 'tim' ? ', đang đảo trái phải' : ''), 'xau');
      keu(240, .25, 'sawtooth', .07, 110);
      game.rung = .2;
    }
    return true;
  };

  const ra8 = r => {
    const {k, q} = r.rc,
      c = PH8[r.mp][k],
      o = KM[r.mp][k + 1],
      e = {...o, r, c, k, mau: KM[r.mp][0], t0: game.tDua, da: new Set(), q};
    if (q && q.st > 0 && e.h != 'song' && !e.sau)
      return;
    e.du ??= .0;
    if (e.h == 'con' || e.h == 'dan') {
      if (!q || Math.abs(q.m - r.m) > c.tam * 1.3)
        return;
      e.t = q.t;
      e.du = e.h == 'con' ? .2 : cl(Math.hypot(q.m - r.m, q.t - r.t) / 30, .3, .6);
      e.p0 = P(r.m, r.t, 1.15);
      e.m0 = r.m;
    } else if (e.h == 'roi') {
      e.m = q.m + q.v * e.du * (q.troi > game.tDua ? 0 : 1) + .4;
      e.t = cl(q.t, -W + .5, W - .5);
    } else if (e.h == 'hang') {
      e.m = q.m + q.v * .45 + 7;
      e.du = .3;
      e.t = cl(q.t + (q.t > 0 ? -1 : 1) * ra(.9, 1.9), -W + .75, W - .75);
    } else if (e.h == 'tuong') {
      e.m = q.m + q.v * .4 + 5.5;
      e.du = .3;
    } else if (e.h == 'vet') {
      e.t = r.t;
      if (e.sau) {
        e.m = r.m - .8;
        e.a = e.m - e.L * (e.L > 5 ? 0 : 1);
        e.b = e.m;
        e.keo = e.L > 5 ? e.L : 0;
      } else {
        e.a = r.m + .6;
        e.b = r.m + e.L;
      }
    } else if (e.h == 'song') {
      e.m = r.m + 1;
      e.t = r.t;
      e.vt = 22;
      e.du = 0;
      e.on = c.tam / 22;
    }
    if (e.m > game.M.b - 4 || e.b > game.M.b - 1)
      return;
    if (c.tien)
      r.dy = c.tien;
    game.CC.push(e);
    if (Math.abs(r.m - me.m) < 30)
      ({
        con: () => keu(420, .14, 'triangle', .05, 200), dan: () => keu(900, .16, 'sine', .05, 500),
        roi: () => keu(700, .4, 'sine', .05, 180), hang: () => keu(330, .25, 'square', .03, 440),
        tuong: () => keu(140, .5, 'sawtooth', .05, 90), vet: () => keu(520, .25, 'sine', .05, 260),
        song: () => keu(e.v == 'vang' ? 110 : 180, .6, 'sawtooth', .08, 70)
      })[e.h]();
  };

  const cap8 = dt => {
    for (const r of RC) {
      if (r.dy) {
        const s = Math.sign(r.dy) * Math.min(Math.abs(r.dy), 24 * dt);
        r.m = Math.max(game.M.a - 2, r.m + s);
        r.dy -= s;
        if (Math.abs(r.dy) < .001 || r.st > 0)
          r.dy = 0;
      }
      if (!r.mp || game.pha != 'chay')
        continue;
      r.mana = Math.min(MN.max, r.mana + MN.hoi * dt);
      if (r.st > 0 || r.xong) {
        r.rc = null;
        continue;
      }
      if (r.rc) {
        const x = game.tDua - r.rc.t0;
        if (!r.rc.ban && x >= VC[KM[r.mp][r.rc.k + 1].h]) {
          r.rc.ban = 1;
          ra8(r);
        }
        if (x > .8)
          r.rc = null;
        continue;
      }
      if (r.troi > game.tDua || game.tDua < r.hk || game.tDua < r.dt8)
        continue;
      r.dt8 = game.tDua + .12;
      const k = r.kn8, c = PH8[r.mp][k];
      if (r.mana < c.gia || r.cd[k] > game.tDua || k == 2 && r.m > game.M.b - (game.M.b - game.M.a) * .05) {
        if (game.tDua > r.hk + 9) {
          chon8(r);
          r.hk = game.tDua;
        }
        continue;
      }
      const q = tim8(r, c);
      if (!q) {
        if (game.tDua > r.hk + 5) {
          chon8(r);
          r.hk = game.tDua;
        }
        continue;
      }
      r.mana -= c.gia;
      r.cd[k] = game.tDua + c.cd;
      r.rc = {k, q, t0: game.tDua, ban: 0};
      r.dem8 = (r.dem8 || 0) + 1;
      const [a, b] = NHIP[game.kho];
      r.hk = game.tDua + ra(a, b);
      chon8(r);
      if (!q.i || Math.abs(r.m - me.m) < c.tam && c.ai == 'vung') {
        game.nhamMe = Math.max(game.nhamMe, game.tDua + 1.6);
        game.bao(r.ten + ': ' + c.n + '!', 'chieu');
        keu(620, .12, 'square', .035, 820);
      }
    }
    for (const e of[...game.CC]) {
      const x = game.tDua - e.t0;
      if (e.keo) {
        e.b = Math.max(e.b, Math.min(e.m + e.keo, e.r.m - .8));
        if (e.r.m > e.m + e.keo || x > 2)
          e.keo = 0;
      }
      if (e.h == 'con' || e.h == 'dan') {
        if (!e.xg && x >= e.du) {
          e.xg = 1;
          const q = e.q;
          if (q.h <= .3 && Math.abs(q.t - e.t) < .75)
            trung8(q, e);
          else if (!q.i)
            game.bao('Bạn né được ' + e.c.n, 'tot');
        }
        if (x > e.du + .25)
          game.CC.splice(game.CC.indexOf(e), 1);
        continue;
      }
      if (x >= e.du)
        for (const q of RC) {
          if (q == e.r || e.da.has(q) || q.xong)
            continue;
          const d = q.m - e.m;
          let t = false;
          if (e.h == 'roi')
            t = Math.hypot(d, q.t - e.t) < e.bk && !(e.dat && q.h > .3);
          else if (e.h == 'hang')
            t = Math.abs(d) < .45 && Math.abs(q.t - e.t) > .72;
          else if (e.h == 'tuong')
            t = Math.abs(d) < .4 && q.h < .35;
          else if (e.h == 'vet')
            t = q.m > e.a && q.m < e.b && Math.abs(q.t - e.t) < e.w && !(e.dat && q.h > .25);
          else if (e.h == 'song') {
            const R0 = (x - e.du) * e.vt, k = Math.abs(d);
            if (k <= R0 && k > R0 - 1.6) { if (q.h > .25)
              e.da.add(q);
            else
              t = true; }
          }
          if (t && trung8(q, e) && (e.mot || e.v == 'chuong')) {
            e.het = 1;
            break;
          }
        }
      if (e.v == 'chuong' ? x > e.du + (e.da.size ? 1.5 : .5) : e.het || x > e.du + e.on + (e.h == 'song' ? .15 : 0))
        game.CC.splice(game.CC.indexOf(e), 1);
    }
  };

  // đối thủ né: thêm vùng tránh vào V hoặc nhảy
  const ne8 = (r, V) => {
    if (!game.CC.length || r.mien > game.tDua)
      return;
    for (const e of game.CC) {
      if (e.r == r || e.da.has(r))
        continue;
      if ((e.h == 'con' || e.h == 'dan') && e.q != r)
        continue;
      if (!r.ne.has(e))
        r.ne.set(e, Math.random() < (1 - e.c.p) * 1.15 * r.kn / .82);
      if (!r.ne.get(e))
        continue;
      const x = game.tDua - e.t0, d = (e.m ?? r.m) - r.m;
      if (e.h == 'con' || e.h == 'dan') { if (e.du - x < .24)
        game.nhay(r); }
      else if (e.h == 'song') {
        const w = (Math.abs(d) - (x - e.du) * e.vt) / e.vt;
        if (w < .14 && w > -.05)
          game.nhay(r);
      } else if (e.h == 'tuong') { if (d > 0 && d < 2.4)
        game.nhay(r); }
      else if (e.h == 'hang') {
        if (d > -.5 && d < 14) {
          const L = (e.t - .8 + W) / 2, R_ = (W - e.t - .8) / 2;
          V.push([Math.max(0, d), -W + L, L], [Math.max(0, d), W - R_, R_]);
        }
      } else if (e.h == 'roi') { if (d > -e.bk && d < 14)
        V.push([Math.max(0, d), e.t, e.bk + .25]); }
      else if (e.b > r.m && e.a - r.m < 12)
        V.push([Math.max(0, e.a - r.m), e.t, e.w + .25]);
    }
  };

  Object.assign(game, {KM, VC, chiaPhai, cap8, ne8});
}
