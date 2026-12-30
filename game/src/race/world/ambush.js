// Quân phục kích trong nhà dân, đạn, cảnh báo
import * as T from 'three';
import {MAN} from '../../data/tracks.js';
import {timChoNap} from './cover-finder.js';
import {hinhPhucKich} from './ambush-models.js';
import {veQuan} from './ambush-draw.js';


export function phucKich(game) {
  const {P, gy, W, chg, lp, me, keu, cl, ra, RC, buiDat, hat} = game;

  // ===== phục kích: chỗ nấp trên tường nhà thật, lính, đạn =====
  // Máy chủ không dựng nhà cửa, nên lấy số đo có sẵn trong `game.choNap` (do tools/export-cover-spots.mjs ghi ra)
  // xã dựng sẵn cũng chưa có nhà cửa lúc này: chỗ nấp ghi trong tệp, còn chọn chỗ nào là việc của máy chủ
  const choNap = game.choNap ?? (game.san && {CHO: game.san.cho, doT: () => null});
  const duong = MAN.filter((q, i) => q.c == chg && (game.chiMan == null || i == game.chiMan));
  const datY = choNap?.datY ?? ((m, t, h = 0) => {
    const v = P(m, t, 0);
    v.y = Math.max(gy(v.x, -v.z), -99) + h;
    return v;
  });

  const {CHO, doT} = timChoNap(game, {choNap, duong});
  const {NB} = hinhPhucKich(game);
  // ---- đạn: bay thẳng hoặc vòng cung trong toạ độ đường (m, t, h)
  game.LINH = [];
  game.DAN = [];
  game.CB = [];
  const viD = (q, t) => {
    const k = (t - q.t0) / q.du;
    return [lp(q.a[0], q.b[0], k), lp(q.a[1], q.b[1], k), lp(q.a[2], q.b[2], k) + 4 * q.c * k * (1 - k)];
  };
  const banTen = (x, m, t, h) => {
    const a = [x.m, x.s * (x.d - .4), x.hh], L = Math.hypot(a[0] - m, a[1] - t, a[2] - h);
    game.DAN.push({k: 'cung', a, b: [m, t, h], c: .02 * L, du: L / 21, t0: game.tDua});
    if (Math.abs(x.m - me.m) < 45)
      keu(900, .13, 'triangle', .05, 260);
  };
  const nemNoi = (x, m, t) => game.DAN.push({k: 'noi', a: [x.m, x.s * (x.d - .3), x.hh + .5], b: [m, t, .05], c: 2.2, du: 1, t0: game.tDua});
  const TD = () => game.K.tell;
  const nhamT = (r, du, le = 0) => [r.m + Math.max(r.st > 0 ? 0 : 4, r.v) * du, cl(r.t + r.vt * du * .45 + le, -W + .2, W - .2)];

  const timCho = (r, ng = 0) => {
    const a = r.m + r.v * TD() + (ng ? 1 : 3.5),
      b = a + 15,
      L = CHO.filter(q => q.m > a && q.m < b && !game.LINH.some(l => l.x == q) && (!ng || q.s == ng));
    if (L.length && Math.random() < .9)
      return L[Math.random() * L.length | 0];
    for (let i = 0; i < 6; i++) {
      const s = ng || (Math.random() < .5 ? -1 : 1), m = ra(a, b), d = W + ra(1.7, 2.8);
      if (!doT(m, s, 1, d - W + 1)) {
        const p = datY(m, s * d);
        return {k: 'bui', m, s, d, p, n: new T.Vector3().subVectors(P(m, 0), p).setY(0).normalize()};
      }
    }
    return null;
  };

  const phai = (r, kieu, n = 1, o = {}) => {
    const x = timCho(r, o.ng);
    if (!x)
      return false;
    const p0 = P(x.m, 0).y;
    x.hh = x.k == 'cua' ? 1.55 : x.k == 'lau' ? 4.5 : x.p.y - p0 + 1.35;
    game.LINH.push({x, r, kieu, n, t0: game.tDua, ban: 0, gian: o.gian || .24, quat: o.quat, cham: o.cham || 0});
    if (Math.abs(x.m - me.m) < 40)
      keu(x.k == 'cua' || x.k == 'lau' ? 190 : 320, .1, 'square', .06, x.k == 'bui' ? 200 : 90);
    return true;
  };

  // ---- các đòn của đạo diễn
  const DON = {
    ten: ['Cung thủ cửa sổ', r => phai(r, 'cung', 1 + (Math.random() < .5))],
    lien: ['Nỏ liên châu', r => phai(r, 'cung', 3, {gian: .42})],
    quat: ['Tên xòe quạt', r => phai(r, 'cung', 1, {quat: 1})],
    cheo: [
      'Phục kích hai bên',
      r => {
        const a = phai(r, 'cung', 1, {ng: -1}), b = phai(r, 'cung', 1, {ng: 1, cham: .42});
        return a || b;
      }
    ],
    noi: ['Hũ lửa', r => phai(r, 'nem', 1 + (Math.random() < .4), {gian: .5})],
    da: [
      'Máy bắn đá',
      r => {
        const s = Math.random() < .5 ? -1 : 1,
          m = r.m + r.v * 2.2 + ra(2, 9),
          g = doT(m, s, 1.5, 15),
          d = g ? W + g.d + ra(8, 11) : W + ra(9, 13),
          n = 1 + (Math.random() < .45) + (r.cang > 16);
        game.CB.push({m, s, d, t0: game.tDua, r, n, ban: 0});
        return true;
      }
    ],
    trau: [
      'Trâu xổng chuồng',
      r => {
        const s = [-1, 1].sort(() => Math.random() - .5).find(s => {
          const m = r.m + 12;
          return !doT(m, s, 1, 8.5);
        });
        if (!s)
          return false;
        const v = 8.5, xa = W + 7.5, tt = (xa + s * r.t) / v, m = r.m + Math.max(5, r.v) * tt;
        if (m > game.M.b - 4)
          return false;
        game.BAY.push({k: 'trau', m, t: 0, s, v, xa, t1: game.tDua, r: 1});
        if (Math.abs(m - me.m) < 40)
          keu(150, .7, 'sawtooth', .1, 95);
        return true;
      }
    ]
  };

  game.DB = [];
  game.nhip = 0;
  const bocDon = () => {
    const b = ['ten', 'lien', 'quat', 'cheo', 'noi', 'da', 'trau'].sort(() => Math.random() - .5);
    game.DB = [...b.slice(0, 5), b[0], b[1]];
    game.LINH = [];
    game.DAN = [];
    game.CB = [];
    game.nhip = ra(3, 4.5);
    RC.forEach(r => r.cang = 0);
  };
  game.bocDon = bocDon;

  const daoDien = dt => {
    if (game.pha != 'chay')
      return;
    for (const r of RC)
      r.cang = r.st > 0 || r.xong ? 0 : (r.cang || 0) + dt;
    if ((game.nhip -= dt) > 0)
      return;
    const con = game.M.b - me.m, cuoi = con < 130 && con > 12;
    game.nhip = ra(4.6, 7.4) * game.K.nh * (cuoi ? .62 : 1);
    const S = RC.filter(r => !r.xong && r.st <= 0 && r.v > 4 && r.inv < .5 && r.cang > 2.8 && game.M.b - r.m > 16);
    if (!S.length)
      return;
    const dau = game.hang.find(r => !r.xong), q = Math.random();
    let r = q < .36 ? me : q < .62 ? dau : S[Math.random() * S.length | 0];
    if (!S.includes(r))
      r = S[Math.random() * S.length | 0];
    let n = 1 + (r.cang > 13) + (r.cang > 22 && Math.random() < .75) + (cuoi && Math.random() < .4);
    while (n--) {
      const L = [...game.DB].sort(() => Math.random() - .5);
      for (const k of L.slice(0, 3))
        if (DON[k][1](r))
          break;
    }
  };

  game.cuoiB = 0;

  const capPhuc = dt => {
    if (!game.khach)
      daoDien(dt);
    if (!game.khach && game.pha == 'chay' && !game.cuoiB && game.M.b - me.m < 130 && game.M.b - game.M.a > 300) {
      game.cuoiB = 1;
      game.bao('Quân canh đích xuất hiện!', 'bien');
      game.hieu('canh');
      keu(90, .7, 'sine', .2, 70);
    }
    for (const l of[...game.LINH]) {
      const e = game.tDua - l.t0 - TD() - l.cham;
      if (l.ban < l.n && e > l.ban * l.gian) {
        const i = l.ban++, r = l.r;
        if (game.khach)
          continue;
        if (l.kieu == 'cung') {
          const D0 = Math.hypot(l.x.m - r.m, l.x.d);
          for (const o of l.quat ? [-1.5, 0, 1.5] : [0]) {
            let du = D0 / 21, m, t;
            for (let k = 0; k < 3; k++) {
              [m, t] = nhamT(r, du, o + (l.quat ? 0 : (i ? (Math.random() < .5 ? -1 : 1) * ra(.5, 1.2) : ra(-.15, .15))));
              du = Math.hypot(l.x.m - m, l.x.s * l.x.d - t, l.x.hh - .7) / 21;
            }
            if (!l.quat || Math.abs(r.t + o) < W)
              banTen(l.x, m, t, .72);
          }
        } else {
          const [m, t] = nhamT(r, 1, i ? ra(-1.2, 1.2) : 0);
          nemNoi(l.x, m, t);
        }
      }
      if (e > l.n * l.gian + .7)
        game.LINH.splice(game.LINH.indexOf(l), 1);
    }
    for (const c of[...game.CB]) {
      const e = game.tDua - c.t0;
      if (c.ban < c.n && e > .75 + c.ban * .8) {
        c.ban++;
        const [m, t] = nhamT(c.r, 1.35, c.ban > 1 ? ra(-1.3, 1.3) : 0);
        if (!game.khach)
          game.DAN.push({k: 'da', a: [c.m, c.s * c.d, 3.6], b: [m, t, .45], c: 7, du: 1.35, t0: game.tDua});
        if (Math.abs(c.m - me.m) < 50)
          keu(95, .4, 'square', .09, 50);
      }
      if (e > c.n * .8 + 2.4)
        game.CB.splice(game.CB.indexOf(c), 1);
    }
    for (const q of[...game.DAN]) {
      const k = (game.tDua - q.t0) / q.du;
      if (q.k == 'cung') {
        if (q.dinh) {
          if (game.tDua > q.dinh + 2.5)
            game.DAN.splice(game.DAN.indexOf(q), 1);
          continue;
        }
        const [m, t, h] = viD(q, game.tDua);
        if (k > .2 && !game.khach)
          for (const r of RC)
            if (!r.xong && r.st <= 0 && Math.abs(m - r.m) < .42 && Math.abs(t - r.t) < .33 && h > r.h && h < r.h + 1.75) {
              game.DAN.splice(game.DAN.indexOf(q), 1);
              game.dinh(r, {k: 'cung'});
              break;
            }
        if (h < .12 || k > 2.4)
          q.dinh = game.tDua;
      } else if (k >= 1) {
        game.DAN.splice(game.DAN.indexOf(q), 1);
        const [m, t] = q.b;
        if (q.k == 'noi') {
          if (!game.khach)
            game.BAY.push({k: 'lua', m, t, r: 1.05, het: game.tDua + 2.8});
          buiDat(m, t, 5, '#4a4038');
          for (let i = 0; i < 22; i++)
            hat(P(m, t, .2), new T.Vector3(ra(-2, 2), ra(1, 3.5), ra(-2, 2)), .35, 1.1, ra(.3, .6), '#ff7a1a', true);
          if (Math.abs(m - me.m) < 40)
            keu(420, .25, 'sawtooth', .07, 90);
        } else {
          buiDat(m, t, 22, '#a8957a', 1.3);
          if (Math.abs(m - me.m) < 45) {
            keu(60, .45, 'square', .16, 34);
            game.rung = Math.max(game.rung, .3);
          }
          if (game.khach)
            continue;
          for (const r of RC)
            if (!r.xong && Math.hypot(r.m - m, r.t - t) < 1.25)
              game.dinh(r, {k: 'da'});
          game.BAY.push({k: 'da', m, t, r: .75, het: game.tDua + 3.2, x: ra(0, 6)});
        }
      } else if (q.k == 'noi' && Math.random() < dt * 30) {
        const [m, t, h] = viD(q, game.tDua);
        hat(P(m, t, h), new T.Vector3(0, .4, 0), .25, .5, .35, '#ff8a2a', true);
      }
    }
  };

  const NGD = (r) => {
    const V = [];
    for (const q of game.DAN) {
      if (q.dinh)
        continue;
      const tl = q.t0 + q.du - game.tDua;
      if (tl < -.05 || tl > 1.1)
        continue;
      const x = r.m + r.v * tl;
      if (Math.abs(q.b[0] - x) < (q.k == 'cung' ? 1.3 : 2.6))
        V.push([q, Math.max(.1, q.b[0] - r.m), q.b[1], q.k == 'cung' ? .6 : q.k == 'da' ? 1.6 : 1.4]);
    }
    return V;
  };

  const {vO, vePhuc} = veQuan(game, {CHO, NB, TD, datY, viD});
  Object.assign(game, {CHO, doT, datY, NB, phai, DON, capPhuc, NGD, vO, vePhuc});
}
