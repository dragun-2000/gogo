// Luật bẫy: đặt, giấu, dính, sự kiện bất ngờ
import * as T from 'three';


export function bay(game) {
  const {LC2, W, cl, lp, cv, IMG, me, ra, TAU, P, keu, RC, scene, nho, cuaPhe} = game;


  // ---- luật từng loại bẫy. t dương là bên phải đường
  const TBAY = {
    ho: ['Hố chông', 'nắp vừa sập là nhảy hoặc lách'], coc: ['Cọc Bạch Đằng', 'cọc vừa bật là nhảy'],
    chuy: ['Chùy gai', 'lách ngược hướng đang văng'],
    xoay: ['Đao xoay', 'nhảy qua hoặc chạy sau lưng đao'], trong: ['Trống đồng lăn', 'đổi làn thật nhanh'],
    rong: ['Rồng đá phun lửa', 'lao sang lề đối diện'], nom: ['Nơm tre sập', 'lách hoặc phanh gấp'],
    ten: ['Mưa tên', 'nhìn tên rơi mà lách'], dat: ['Bẫy sen đồng', 'sen vừa nở là nhảy'],
    cung: ['Tên phục kích', 'đổi làn khi nghe cửa bật'], lua: ['Hũ lửa', 'nhảy qua hoặc vòng tránh'],
    da: ['Đá máy bắn', 'nhìn đá bay rồi lách'], trau: ['Trâu xổng chuồng', 'phanh lại hoặc tăng tốc']
  };

  const CO = ['ho', 'coc', 'chuy', 'xoay', 'trong', 'rong', 'nom'];
  const E = b => b.mo ? game.tDua - b.mo : -1;
  const gChuy = b => b.s * 1.42 * Math.cos(E(b) * b.w) * Math.exp(-.22 * E(b));
  const xChuy = b => LC2 * Math.sin(gChuy(b));
  const tamG = (x, L) => {
    const u = ((x / L) % 2 + 2) % 2;
    return u < 1 ? u : 2 - u;
  };
  const xXoay = (b, e = E(b)) => b.s * (W + .5 - (2 * W + 1) * tamG(Math.max(0, e - .12) * b.v, 2 * W + 1));
  const RD = .42;
  const phun = (b, e = E(b)) => e > RD && e < RD + 1.25;
  const mTrong = (b, t) => b.di ? b.m0 - Math.max(0, t - b.di - .35) * b.v : b.m;
  const tTrong = (b, t) => {
    if (!b.di)
      return b.t;
    const k = cl((t - b.di) / .6, 0, 1);
    return lp((b.s || 1) * (W + 4.5), b.t, 1 - (1 - k) ** 2) + Math.sin((t - b.di) * 1.1 + b.f) * b.lac * k;
  };
  const xTrau = b => b.s * (b.xa - (game.tDua - b.t1) * b.v);

  const TRUNG = {
    ho: (b, r, d) => E(b) > .16 && Math.hypot(d, b.t - r.t) < b.r - .08 && r.h < .16,
    coc: (b, r, d) => E(b) > .05 && E(b) < 2.4 && Math.abs(d) < .3 && r.h < .4,
    chuy: (b, r, d) => b.mo && E(b) < 3.4 && Math.abs(d) < .55 && Math.abs(xChuy(b) - r.t) < .6 && 4.75 - LC2 * Math.cos(gChuy(b)) < r.h + 1.75,
    xoay: (b, r, d) => E(b) > .1 && E(b) < 3 && Math.abs(d) < .45 && Math.abs(xXoay(b) - r.t) < .68 && r.h < .55,
    trong: (b, r) => b.di && Math.abs(mTrong(b, game.tDua) - r.m) < .75 && Math.abs(tTrong(b, game.tDua) - r.t) < .72,
    rong: (b, r, d) => Math.abs(d) < .6 && b.mo && phun(b) && b.s * r.t > -W * .22,
    nom: (b, r, d) => E(b) > .68 && E(b) < 1.05 && Math.hypot(d, b.t - r.t) < .95,
    ten: (b, r, d) => game.tDua > b.no - .05 && game.tDua < b.no + .1 && Math.hypot(d, b.t - r.t) < .5,
    dat: (b, r, d) => E(b) > .1 && Math.hypot(d, b.t - r.t) < b.r - .03 && r.h < .16,
    lua: (b, r, d) => Math.hypot(d, b.t - r.t) < b.r - .1 && r.h < .45,
    da: (b, r, d) => Math.hypot(d, b.t - r.t) < b.r && r.h < .75,
    trau: (b, r, d) => Math.abs(d) < .62 && Math.abs(xTrau(b) - r.t) < 1.45
  };

  // chỉ thấy được thứ đã lộ ra: [tâm, bán kính né]; trả 'nhay' nếu phải nhảy
  const NGUY = (b, d, r) => {
    const te = Math.max(0, d) / Math.max(4, r.v), e = E(b), nh = d > 0 && d < r.v * .3 + .3;
    if (b.k != 'trong' && b.k != 'ten' && b.k != 'lua' && b.k != 'da' && b.k != 'trau' && !b.mo)
      return [];
    switch (b.k) {
      case 'ho':
        return [[b.t, b.r + .3]];
      case 'coc':
        return nh ? 'nhay' : [];
      case 'chuy':
        {
          const g = b.s * 1.42 * Math.cos((e + te) * b.w) * Math.exp(-.22 * (e + te));
          return [[LC2 * Math.sin(g), 1]];
        }
      case 'xoay':
        return nh ? 'nhay' : [[xXoay(b, e + te), .9]];
      case 'trong':
        return b.di ? [[tTrong(b, game.tDua + te), 1.05]] : [];
      case 'rong':
        return phun(b, e + te) || phun(b, e + te + .25) || phun(b, e + te - .2) ? [[b.s * W * .45, W * .72]] : [];
      case 'nom':
        return [[b.t, 1.2]];
      case 'ten':
        return b.no - game.tDua < .6 ? [[b.t, .75]] : [];
      case 'lua':
        return nh ? 'nhay' : [[b.t, b.r + .3]];
      case 'da':
        return [[b.t, b.r + .4]];
      case 'trau':
        {
          const x = b.s * (b.xa - (game.tDua + te - b.t1) * b.v);
          return Math.abs(x) < W + 1.4 ? [[x, 1.7]] : [];
        }
      default :
        return nh ? 'nhay' : [[b.t, b.r + .42]];
    }
  };

  // ---- hạt bụi, lửa
  const hatT = cv(64, 64, (c, w) => {
    const g = c.createRadialGradient(32, 32, 1, 32, 32, 31);
    g.addColorStop(0, '#fff');
    g.addColorStop(.4, '#888');
    g.addColorStop(1, '#000');
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
  });
  const HAT = [];
  const hatI = (n, o) => {
    const e = IMG(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({transparent: true, depthWrite: false, alphaMap: hatT, fog: false, ...o}), n);
    e.renderOrder = 5;
    return e;
  };
  const luaI = hatI(420, {blending: T.AdditiveBlending, opacity: .8});
  const buiI = hatI(300, {opacity: .5});
  const hat = (p, v, s, s2, tl, c, lua) => {
    if (HAT.length < 680)
      HAT.push({p, v, s, s2, t: 0, tl, c: new T.Color(c), lua});
  };
  const buiDat = (m, t, n, c = '#b59a72', r = .8) => {
    if (Math.abs(m - me.m) > 70)
      return;
    for (let i = 0; i < n; i++) {
      const a = ra(0, TAU);
      hat(
        P(m + Math.sin(a) * r * Math.random(), t + Math.cos(a) * r * Math.random(), .1),
        new T.Vector3(ra(-1.2, 1.2), ra(.5, 2.2), ra(-1.2, 1.2)), .35, 1.5, ra(.5, 1), c
      );
    }
  };
  const gan = b => Math.abs(b.m - me.m) < 26;
  const XA = {
    ho: r => r.v * (game.K.tell + .14) + .7, coc: r => r.v * (game.K.tell - .02) + .3, chuy: r => r.v * (game.K.tell + .3),
    xoay: r => r.v * (game.K.tell + .22), rong: r => r.v * (game.K.tell + .34), nom: r => r.v * .7 + .6,
    dat: r => r.v * (game.K.tell - .04) + .3
  };
  const HET_ = {ho: 2.6, coc: 2.9, chuy: 3.9, xoay: 3.4, rong: 2.3};
  const keuGan = (b, ...a) => { if (gan(b))
    keu(...a); } ;

  // Bụi và tiếng lúc bẫy vừa bật
  const hienMo = b => {
    if (b.k == 'trong') {
      buiDat(b.m, b.s * (W + 2), 12);
      if (b.m - me.m < 46)
        keu(70, .5, 'sine', .2, 55);
    } else if (b.k == 'coc') {
      for (let i = 0; i < 6; i++)
        buiDat(b.m, -W + W * 2 * (i + .5) / 6, 4);
      keuGan(b, 150, .3, 'sawtooth', .07, 50);
    } else if (b.k == 'ho') {
      buiDat(b.m, b.t, 16, '#8c7a4a', 1);
      keuGan(b, 120, .3, 'sawtooth', .06, 50);
    } else if (b.k == 'nom')
      keuGan(b, 900, .55, 'sine', .06, 250);
    else if (b.k == 'chuy')
      keuGan(b, 240, .45, 'sawtooth', .05, 90);
    else if (b.k == 'xoay') {
      buiDat(b.m, b.s * W, 8);
      keuGan(b, 1500, .5, 'sawtooth', .03, 700);
    } else if (b.k == 'rong') {
      buiDat(b.m, b.s * (W + 1), 16, '#7d786c', 1);
      keuGan(b, 130, .6, 'sawtooth', .08, 60);
    } else {
      buiDat(b.m, b.t, 6);
      keuGan(b, 1100, .1, 'square', .05, 500);
    }
  };

  // `game.khach`: máy người chơi khi chơi chung. Bẫy bật hay không do máy chủ quyết, ở đây chỉ còn hình và tiếng.
  const capBay = dt => {
    for (const b of[...game.BAY]) {
      const xo = () => game.BAY.splice(game.BAY.indexOf(b), 1);
      if (XA[b.k]) {
        if (!b.mo) {
          if (game.khach || b.luc > game.tDua || b.ngu > game.tDua)
            continue;
          for (const r of RC) {
            const d = b.m - r.m;
            if (cuaPhe(b, r) || r.xong || r.st > 0 || d <= .2 || d > XA[b.k](r) * (b.lech || 1))
              continue;
            b.mo = game.tDua;
            b.cham = 0;
            if (b.k == 'ho' || b.k == 'nom')
              b.t = cl(r.t + r.vt * .25 + ra(-.35, .35), -W + .7, W - .7);
            if ('chuy xoay rong'.includes(b.k))
              b.s = b.k == 'rong' && Math.abs(r.t) > W * .25 ? Math.sign(r.t) : Math.random() < .5 ? -1 : 1;
            hienMo(b);
            break;
          }
        } else {
          const e = E(b);
          if (b.k == 'nom') {
            if (e > .7 && !b.cham) {
              b.cham = 1;
              buiDat(b.m, b.t, 12);
              keuGan(b, 110, .25, 'square', .08, 45);
            }
            if (e > 2)
              xo();
          } else if (b.k == 'rong') {
            if (phun(b) && Math.abs(b.m - me.m) < 75) {
              if (!b.cham) {
                b.cham = 1;
                keuGan(b, 160, 1, 'sawtooth', .07, 70);
              }
              const ox = P(b.m, b.s * (W + .35), 1.45), dir = P(b.m, -b.s * W, 1).sub(P(b.m, b.s * W, 1)).normalize();
              for (let i = Math.floor(dt * 110 + Math.random()); i--; ) {
                const q = dir.clone().multiplyScalar(W * 3.1 * ra(.75, 1.1));
                q.y += ra(-1.5, .3);
                q.x += ra(-.5, .5);
                q.z += ra(-.5, .5);
                hat(ox.clone(), q, .35, 1.35, ra(.34, .46), ['#ff7a1a', '#ff4a0c', '#ffc04a'][Math.random() * 3 | 0], true);
              }
            }
          } else if (b.k == 'xoay' && e < 3 && Math.random() < dt * 40 && gan(b))
            hat(P(b.m, xXoay(b), .1), new T.Vector3(ra(-2, 2), ra(1, 3), ra(-2, 2)), .1, .05, .3, '#ffd27a', true);
          if (e > HET_[b.k]) {
            b.mo = 0;
            b.ngu = game.tDua + .4;
            b.lech = ra(.94, 1.1);
          }
        }
      } else if (b.k == 'trong') {
        if (!b.di) {
          if (!game.khach && RC.some(r => !r.xong && r.st <= 0 && b.m - r.m < 26 + r.v * (game.K.tell - .4) && b.m - r.m > 9)) {
            b.di = game.tDua;
            b.m0 = b.m;
            b.s = Math.random() < .5 ? -1 : 1;
            hienMo(b);
          }
        } else {
          const m = mTrong(b, game.tDua);
          if (Math.random() < dt * 9)
            buiDat(m + .6, tTrong(b, game.tDua), 1);
          if (m < game.M.a + 4 || RC.every(r => r.m > m + 22))
            xo();
        }
      } else if (b.k == 'ten') {
        if (game.tDua > b.no && !b.cham) {
          b.cham = 1;
          buiDat(b.m, b.t, 3);
        }
        if (game.tDua > b.no + 3)
          xo();
      } else if (b.k == 'lua') {
        if (game.tDua > b.het)
          xo();
        else if (Math.abs(b.m - me.m) < 60)
          for (let i = Math.floor(dt * 34 + Math.random()); i--; ) {
            const a = ra(0, TAU), q = b.r * Math.sqrt(Math.random()) * .9;
            hat(P(b.m + Math.sin(a) * q, b.t + Math.cos(a) * q, .1), new T.Vector3(ra(-.2, .2), ra(1, 2), ra(-.2, .2)), .55, .2, ra(.35, .6), ['#ff7a1a', '#ff4a0c', '#ffc04a'][Math.random() * 3 | 0], true);
          }
      } else if (b.k == 'da') {
        if (game.tDua > b.het) {
          buiDat(b.m, b.t, 8);
          xo();
        }
      } else if (b.k == 'trau') {
        if (Math.random() < dt * 14)
          buiDat(b.m, xTrau(b) + b.s * 1.2, 1);
        if ((game.tDua - b.t1) * b.v > b.xa * 2 + 3)
          xo();
      }
    }
  };

  // ---- bốc bộ bẫy và biến cố cho từng lượt
  const EV = {
    ten: [
      'Mưa tên!',
      () => {
        const m = me.m + 16;
        for (let i = 0; i < 26; i++)
          game.BAY.push({k: 'ten', m: m + ra(0, 34), t: ra(-W + .3, W - .3), r: .6, no: game.tDua + .8 + i * .085 + ra(0, .1), x: ra(-1, 1)});
      }
    ],
    trong: [
      'Trống trận dồn dập!',
      () => {
        const L = [-.62, .62, 0].sort(() => Math.random() - .5);
        L.forEach((t, i) => game.BAY.push({k: 'trong', m: me.m + 36 + i * 13, t: t * (W - .7), v: 6, f: 0, lac: 0, r: .8}));
      }
    ],
    coc: [
      'Bạch Đằng dậy cọc!',
      () => {
        for (let i = 0; i < 2; i++)
          game.BAY.push({k: 'coc', m: me.m + 18 + i * 13, t: 0, r: W, nhin: 9});
      }
    ],
    nom: [
      'Coi chừng trên đầu!',
      () => {
        for (const r of RC)
          if (!r.xong)
            for (let i = 0; i < 2; i++)
              game.BAY.push({k: 'nom', m: r.m + 15 + i * 9 + ra(-1, 1), t: cl(r.t + ra(-.9, .9), -W + .7, W - .7), r: .95});
      }
    ],
    suong: ['Sương mù kéo đến!', () => { game.suong = 11; } ]
  };

  game.BO = [];
  game.suong = 0;
  game.sg = 0;
  game.henEV = 0;
  game.henPK = 0;
  game.evc = [];
  const fg = scene.fog;
  const FG = [fg.near, fg.far, fg.color.clone()];
  const FC = new T.Color('#c3ccd0');

  const bocBo = () => {
    const cu = (nho.get('bo') || '').split(',');
    let L;
    for (let i = 0; i < 9; i++) {
      L = [...CO].sort(() => Math.random() - .5).slice(0, 5);
      if (L.filter(k => cu.includes(k)).length < 4)
        break;
    }
    nho.set('bo', L.join());
    game.BO = L;
    game.evc = Object.keys(EV).sort(() => Math.random() - .5);
    game.henEV = ra(9, 15);
    game.henPK = ra(5, 9);
    game.suong = 0;
    HAT.length = 0;
  };

  const taoBay = (k, m) => {
    const x = W - .75, a = ra(-x, x), l = ra(.92, 1.12);
    return k == 'ho' ? {k, m, t: a, r: 1, lech: l}
      : k == 'coc' ? {k, m, t: 0, r: W, lech: l}
      : k == 'chuy' ? {k, m, t: 0, r: W, w: ra(1.75, 2.45), s: 1, lech: l}
      : k == 'xoay' ? {k, m, t: 0, r: W, v: ra(5, 8), s: 1, lech: l}
      : k == 'trong' ? {k, m, t: a, r: .8, v: ra(5, 7.5), f: 0, lac: W > 3 ? ra(0, .9) : 0} : k == 'rong' ? {k, m, t: 0, r: W, s: 1, lech: l} : {k: 'nom', m, t: a, r: .95};
  };

  const sinh = () => {
    bocBo();
    game.bocDon();
    game.cuoiB = 0;
    game.BAY = [];
    game.GOI = [];
    let m = game.M.a + 34, n = 0, tr = '', tui = [];
    while (m < game.M.b - 16) {
      if (!tui.length)
        tui = [...game.BO, ...game.BO.slice(0, 2)].sort(() => Math.random() - .5);
      let k = tui.pop();
      if (k == tr && tui.length) {
        tui.unshift(k);
        k = tui.pop();
      }
      tr = k;
      n++;
      if (k == 'trong')
        game.BAY.push(taoBay(k, Math.min(game.M.b - 6, m + 14)));
      else
        game.BAY.push(taoBay(k, m));
      if ('ho coc nom'.includes(k) && Math.random() < .4)
        game.BAY.push(taoBay(['ho', 'coc', 'nom'][Math.random() * 3 | 0], m + ra(6.5, 8.5)));
      const gap = game.K.g * ra(.85, 1.3);
      if (n % 2 == 0) {
        const x = W - .55, c = Math.random() < .45 && W > 2.2 ? 2 : 1, a = ra(-x, x);
        for (let i = 0; i < c; i++) {
          const q = Math.random(), lo = q < .34 ? 'toc' : q < .68 ? 'bay' : q < .86 ? 'khien' : 'go';
          game.GOI.push({k: lo, m: m + gap * .5, t: i ? (a > 0 ? a - x - .2 : a + x + .2) : a, an: 0});
        }
      }
      m += gap;
    }
  };

  const batngo = dt => {
    if (game.pha != 'chay')
      return;
    if ((game.henEV -= dt) < 0 && game.M.b - me.m > 75 && me.st <= 0 && !me.xong) {
      game.henEV = ra(13, 20);
      const k = game.evc.shift();
      game.evc.push(k);
      keu(90, .7, 'sine', .2, 70);
      setTimeout(() => keu(90, .7, 'sine', .2, 70), 330);
      if (k != 'suong')
        game.BAY = game.BAY.filter(b => b.k == 'dat' || b.m < me.m + 13 || b.m > me.m + (k == 'trong' ? 30 : 52));
      EV[k][1]();
    }
    if ((game.henPK -= dt) < 0) {
      game.henPK = ra(5, 10) * (game.K.g / 23);
      const r = Math.random() < .35 ? me : RC[1 + Math.random() * (RC.length - 1) | 0],
        k = ['ho', 'nom', 'coc', 'ho', 'nom'][Math.random() * 5 | 0],
        m = r.m + r.v * 1.55 + ra(1, 3);
      if (!r.xong && r.st <= 0 && r.v > 5 && m < game.M.b - 9 && !game.BAY.some(b => Math.abs(b.m - m) < 6.5) && !game.GOI.some(g => Math.abs(g.m - m) < 1.2))
        game.BAY.push({...taoBay(k, m), t: k == 'coc' ? 0 : cl(r.t + ra(-.4, .4), -W + .75, W - .75), pk: 1});
    }
  };

  Object.assign(game, {
    TBAY, CO, E, gChuy, xXoay, mTrong, tTrong, xTrau, TRUNG, NGUY, HAT, luaI, buiI, hat, buiDat,
    capBay, hienMo, EV, fg, FG, FC, taoBay, sinh, batngo
  });
}
