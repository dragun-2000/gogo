// Nga Mi: luật ba chiêu, mana, hồi chiêu
import * as T from 'three';


export function ngaMiChieu(game) {
  const {MN, me, RC, CHIEU, keu, RA, cl, NM, P, hat, ra} = game;

  // ---- luật chiêu
  game.DC = [];
  game.SEN = null;
  const datLai = r => Object.assign(r, {cham: 0, troi: 0, mien: 0, nhanh: 0, ra: null, cd: [0, 0, 0], mana: MN.dau, neC: 0});
  const khoaT = () => me.m > game.M.b - (game.M.b - game.M.a) * .05;
  const muc = (r, tam) => RC.filter(q => q != r && !q.xong && q.st <= 0 && q.mien < game.tDua && Math.abs(q.m - r.m) <= tam).sort((a, b) => {
    const f = q => q.m - r.m > -.6 ? q.m - r.m : 50 + r.m - q.m;
    return f(a) - f(b);
  })[0];

  const tung = (r, i) => {
    if (!r.phai || game.pha != 'chay' || game.dung || r.st > 0 || r.xong || r.ra)
      return false;
    const c = CHIEU[i], no = t => {
        if (!r.i) {
          game.bao(t);
          keu(200, .08, 'square', .04);
        }
        return false;
      };
    if (i == 2 && khoaT())
      return no('Gần đích: tuyệt chiêu bị khóa');
    if (r.cd[i] > game.tDua)
      return no(c.n + ': còn ' + Math.ceil(r.cd[i] - game.tDua) + ' giây');
    if (r.mana < c.gia)
      return no('Thiếu mana: cần ' + c.gia + ', đang có ' + Math.floor(r.mana));
    const q = i < 2 ? muc(r, c.tam) : null;
    if (i < 2 && !q)
      return no('Không có đối thủ trong ' + c.tam + ' m');
    r.cd[i] = game.tDua + c.cd;
    r.mana -= c.gia;
    r.ra = {i, t0: game.tDua, q, ban: 0};
    if (!r.i)
      keu(i == 2 ? 520 : 760, .25, 'triangle', .07, i == 2 ? 1040 : 1100);
    return true;
  };

  const capChieu = dt => {
    for (const r of RC) {
      if (r.neC && game.tDua > r.neC) {
        r.neC = 0;
        game.nhay(r);
      }
      if (!r.phai)
        continue;
      if (game.pha == 'chay' && !r.xong)
        r.mana = Math.min(MN.max, r.mana + MN.hoi * dt);
      const a = r.ra;
      if (!a)
        continue;
      if (r.st > 0) {
        r.ra = null;
        continue;
      }
      const x = game.tDua - a.t0;
      if (!a.ban && x >= RA) {
        a.ban = 1;
        if (a.i < 2) {
          const q = a.q, L = Math.hypot(q.m - r.m, q.t - r.t), du = a.i ? cl(L / 30, .2, .45) : cl(L / 42, .14, .42);
          game.DC.push({i: a.i, r, q, t0: game.tDua, du, p0: NM.tay(a.i ? 'RightHand' : 'LeftHand').getWorldPosition(new T.Vector3())});
          if (Math.random() < q.kn * .3)
            q.neC = game.tDua + Math.max(.01, du - .2);
          if (!r.i)
            keu(a.i ? 480 : 1500, a.i ? .35 : .12, a.i ? 'sine' : 'triangle', .07, a.i ? 900 : 600);
        } else {
          game.SEN = {r, t0: game.tDua, an: 0};
          r.cham = r.troi = 0;
          r.nhanh = game.tDua + 2;
          if (!r.i) {
            keu(392, .9, 'sine', .1, 784);
            keu(588, .9, 'sine', .07, 1176);
          }
        }
      }
      if (x > 1.05)
        r.ra = null;
    }
    for (const d of[...game.DC]) {
      const x = game.tDua - d.t0;
      if (!d.trung && x >= d.du) {
        d.trung = 1;
        const q = d.q;
        if (q.h > .3 || q.st > 0 || q.xong) {
          d.hut = 1;
          if (!d.r.i && q.h > .3)
            game.bao(q.ten + ' nhảy né được!');
        } else {
          const gi = d.i ? 1.5 : 2;
          if (d.i) {
            q.troi = game.tDua + gi;
            q.kc = 'lua0';
          } else {
            q.cham = game.tDua + gi;
            q.pc = .5;
          }
          q.mien = game.tDua + gi + 3;
          if (!d.r.i) {
            game.bao(d.i ? q.ten + ' bị lụa trói chân!' : q.ten + ' trúng thích, chạy chậm!', 'tot');
            keu(d.i ? 260 : 980, .16, 'triangle', .08, d.i ? 130 : 420);
          }
          const p = P(q.m, q.t, .7);
          for (let i = 0; i < 14; i++)
            hat(p.clone(), new T.Vector3(ra(-2, 2), ra(.2, 2.4), ra(-2, 2)), .16, .04, ra(.25, .45), d.i ? '#ff8fb0' : '#cfe6ff', true);
        }
      }
      if (x > d.du + (d.i && !d.hut ? 1.5 : .25))
        game.DC.splice(game.DC.indexOf(d), 1);
    }
    if (game.SEN) {
      const x = game.tDua - game.SEN.t0;
      if (!game.SEN.an && x > .2) {
        game.SEN.an = 1;
        let n = 0;
        for (const q of RC)
          if (q != game.SEN.r && !q.xong && q.mien < game.tDua && Math.abs(q.m - game.SEN.r.m) <= 11) {
            q.cham = game.tDua + 3;
            q.pc = .5;
            q.mien = game.tDua + 6;
            n++;
          }
        if (!game.SEN.r.i)
          game.bao(n ? 'Phật quang làm chậm ' + n + ' đối thủ' : 'Phật quang: bạn nhanh thêm 15%', 'tot');
      }
      if (x > 2.4)
        game.SEN = null;
    }
  };

  Object.assign(game, {datLai, khoaT, tung, capChieu});
}
