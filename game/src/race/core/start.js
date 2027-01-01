// Khởi động: nối các phần, chạy vòng lặp
import {doanDung, MAN} from '../../data/tracks.js';
import {ANH_HUNG, KHOA_DAU, KIEU, LOAI_CHIEU, MIEN} from '../../data/heroes.js';
import {DONGGOI} from '../../graphics/mesh-packing.js';
import {quanLy} from '../../village/baked/load.js';
import * as T from 'three';
import {NGHI} from '../../ui/idle-pause.js';
import {CHATLUONG} from '../../graphics/quality.js';
import {veNhe} from '../../shooter/light-render.js';


export async function khoiDong(game) {
  const {cl, chg, RC, me, batdau, tick, ve, nhay, phim, V0, W, TRUNG, NGUY, TBAY, CO, EV, taoBay, tung, chonAnhHung, DON, CHO, phai, veHud, dinh, goiM, LOAI, scene, P, INS, TRUOC, tranh, tam, R, sun, HET, nho, veMenu} = game;

  const hh = new URLSearchParams(location.hash.slice(1));
  game.man = cl(+(hh.get('man') ?? MAN.findIndex(q => q.c == chg)), 0, MAN.length - 1);
  game.M = MAN[game.man].c == chg ? MAN[game.man] : MAN.find(q => q.c == chg);

  const G = {
    auto: false,
    RC,
    me,
    batdau,
    tick,
    ve,
    nhay,
    phim,
    V0,
    W,
    MAN,
    BAN: {
      TRUNG, NGUY, TBAY, CO, EV, taoBay, tung, chonAnhHung, ANH_HUNG, KIEU, LOAI_CHIEU, MIEN, KHOA_DAU,
      get DON_CHIEU() { return game.DON_CHIEU; } , DON,
      CHO, phai, im() { game.nhip = game.henEV = game.henPK = 99; } , get LINH() { return game.LINH; } ,
      get DAN() { return game.DAN; } , get CB() { return game.CB; } , get BO() { return game.BO; }
    },
    get BAY() { return game.BAY; } ,
    set BAY(v) { game.BAY = v; } ,
    get GOI() { return game.GOI; } ,
    set GOI(v) { game.GOI = v; } ,
    get pha() { return game.pha; } ,
    get tDua() { return game.tDua; } ,
    get M() { return game.M; } ,
    veHud,
    dinh,
    treo: false,
    tran: game // cho công cụ kiểm tra
  };

  game.G = G;
  document.querySelectorAll('.pt i').forEach((e, i) => e.style.background = 'center/cover url(' + goiM[LOAI[i]].material.map.image.toDataURL() + ')');
  if (window.XUAT)
    window.XUAT.game = game;
  const DGC = game.san ? quanLy(game.san, {scene, R}) : DONGGOI({
    T,
    scene,
    IM: window.DBG.IM,
    P,
    INS,
    ms: doanDung(chg, game.vung ? null : game.chiMan),
    // trong xã người ta còn đi trên đường vào trường mầm non và quanh Thác Mây
    themTuyen: game.ghep?.c3.D.L.flatMap(([x, y]) => [x + game.ghep.dx, -y - game.ghep.dy]).concat(game.thacMay?.tuyen || []),
    truoc: TRUOC,
    tranh
  });
  game.DGC = DGC;
  window.DGC = DGC;
  NGHI.gan(() => { if (game.pha == 'chay' && !game.dung)
    tam(true); } );
  const nhe = window.VE_NHE && veNhe({canh: game, DGC, cam: game.cam, camUng: matchMedia('(pointer:coarse)').matches, dua: true});
  if (nhe) {
    document.querySelector('.dh').hidden = true; // một mức cho mọi máy, không có gì để chọn
    addEventListener('resize', nhe.co);
    game.FG[0] = scene.fog.near;
    game.FG[1] = scene.fog.far;
    game.FG[2].copy(scene.fog.color);
  }
  const CL = window.CL = nhe || (/hq/.test(location.hash) ? null : CHATLUONG({R, sun, HET, TY: window.DBG.TY, DGC, nho}));
  await DGC.cho?.(game.san.mat, 300); // máy quay chưa tới chỗ người chơi, phải chờ đúng chỗ sẽ đứng
  const donMau = DGC.mauThu?.();
  await HET.bienDich();
  await HET.napDan();
  donMau?.();
  window.G = G; // có G nghĩa là trận đã sẵn sàng chạy
  for (let i = INS.length; i--; )
    if (!INS[i].parent)
      INS.splice(i, 1);
  veMenu();
  if (hh.get('choi'))
    batdau(game.man);
  game.last = performance.now();
  game.nf = 0;

  (function f(now) {
    const dt = Math.min(.1, Math.max(0, (now - game.last) / 1e3));
    const ms = now - game.last;
    game.last = now;
    if (!G.treo && (game.khach ? !document.hidden : !NGHI.bo())) {
      if (!NGHI.xa)
        CL?.do(ms);
      tick(dt);
      ve(game.dung ? 0 : dt);
      game.tieng();
      veHud();
    }
    if (++game.nf == 4)
      window.ready2 = 1;
    requestAnimationFrame(f);
  })(game.last);
}
