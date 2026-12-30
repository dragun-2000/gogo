// Âm thanh của khung cảnh: nhìn trạng thái trận hoặc xã mỗi khung hình rồi phát tiếng hợp với việc vừa xảy ra.
// Chỉ nghe, không sửa gì của luật, nên chơi một mình và chơi chung dùng chung. Tiếng báo hiệu riêng (bị nhắm, lách...) ở audio.js.
import {khoTieng} from './sound-bank.js';
import {KHI} from '../skills/effects/aura.js';

const SR = 22050; // giống sound-bank.js
const XA = 36; // xa hơn chừng này mét thì không nghe
const TOI_DA = 10; // số tiếng cùng lúc, kẻo đông người thì thành ồn
const NEN = ['lang', 'gioBay', 'nhac']; // các vòng lặp

export function tiengCanh(game) {
  const {RC, me} = game, kho = {}, vong = {}, cuoi = {}, nho = new WeakMap();
  let da = null, dang = 0, dem = null, buocXa = 0, hXa = 0, thu = 0;

  // Sóng âm tính ở luồng phụ để không khựng hình; máy không cho mở luồng phụ thì tính dần từng tiếng
  const deu = {}; // hệ số cho các tiếng nghe to ngang nhau
  const nap = ac => {
    da = ac;
    for (const k in vong) // loa mới thì vòng lặp cũ thuộc loa đã đóng
      delete vong[k];
    const nhan = (k, a) => {
      const b = ac.createBuffer(1, a.length, SR);
      b.copyToChannel(a, 0);
      let e = 0;
      for (const x of a)
        e += x * x;
      deu[k] = Math.max(.4, Math.min(1.5, .13 / Math.sqrt(e / a.length)));
      kho[k] = b;
    };
    const tai = () => {
      const K = khoTieng(), L = Object.keys(K);
      const f = () => { const k = L.shift(); if (k) { nhan(k, K[k]()); setTimeout(f, 60); } };
      f();
    };
    try {
      const u = URL.createObjectURL(new Blob([`const __name=f=>f,K=(${khoTieng})();for(const k in K){const a=K[k]();postMessage([k,a],[a.buffer])}postMessage(0)`], {type: 'text/javascript'})), w = new Worker(u);
      const xong = () => { w.terminate(); URL.revokeObjectURL(u); };
      w.onmessage = e => e.data ? nhan(...e.data) : xong();
      w.onerror = () => { xong(); tai(); };
    } catch { tai(); }
  };

  const phat = (k, to = 1, lech = 0, cao = 1) => {
    const ac = game.ac, b = kho[k];
    if (!b || game.cam_ || ac.state != 'running' || dang >= TOI_DA || ac.currentTime - (cuoi[k] ?? -1) < .05 || to < .02)
      return;
    cuoi[k] = ac.currentTime;
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = b;
    s.playbackRate.value = cao;
    g.gain.value = to * deu[k];
    s.connect(g);
    if (lech && ac.createStereoPanner) {
      const p = ac.createStereoPanner();
      p.pan.value = Math.max(-.8, Math.min(.8, lech));
      g.connect(p).connect(game.loa);
    } else
      g.connect(game.loa);
    dang++;
    s.onended = () => { dang--; };
    s.start();
  };
  const datNen = (k, to, cao = 1) => {
    const ac = game.ac;
    let v = vong[k];
    if (!v) {
      if (!kho[k] || to <= 0)
        return;
      const s = ac.createBufferSource(), g = ac.createGain();
      s.buffer = kho[k];
      s.loop = true;
      g.gain.value = 0;
      s.connect(g).connect(game.loa);
      s.start();
      v = vong[k] = {s, g, to: 0};
    }
    if (Math.abs(v.to - to) > .004) {
      v.to = to;
      v.g.gain.setTargetAtTime(to, ac.currentTime, .35);
    }
    if (v.s.playbackRate.value != cao)
      v.s.playbackRate.value = cao;
    if (to <= 0 && !v.tat) // im hẳn rồi thì bỏ, khỏi tốn sức tính
      v.tat = setTimeout(() => { v.s.stop(); delete vong[k]; }, 2500);
    else if (to > 0 && v.tat) {
      clearTimeout(v.tat);
      v.tat = 0;
    }
  };

  const chieu = (a, c, to, lech) => {
    phat(KHI[a.id].chat, .75 * to, lech, c.loai == 'giu' ? .85 : 1);
    if (c.loai == 'nhanh')
      phat('vut', .6 * to, lech, .8);
  };

  // ---- trong trận
  const tran = () => {
    const chay = game.pha == 'chay', gan = chay && !me.xong && game.M.b - me.m < 120;
    datNen('lang', .1);
    datNen('nhac', chay && !me.xong ? .3 : 0, gan ? 1.12 : 1); // sắp tới đích thì trống dồn
    datNen('gioBay', chay && me.nhanh > game.tDua && !me.xong ? .3 : 0);
    if (game.pha == 'dem' || dem != null && chay) {
      const c = Math.max(0, Math.ceil(game.dem - .6));
      if (dem != null && c != dem)
        phat('trong', .9), c || phat('chieng', .6);
      dem = chay ? null : c;
    }
    for (const r of RC) {
      const cu = nho.get(r), toi = r == me, xa = Math.abs(r.m - me.m), moi = {ra: r.ra?.t0 ?? null, st: r.st > 0, troi: r.troi, cham: r.cham, h: r.h > 0, buoc: Math.floor(r.pha / Math.PI), xong: !!r.xong};
      nho.set(r, moi);
      if (!cu || xa > XA || game.pha == 'dem')
        continue;
      const to = toi ? 1 : .8 / (1 + xa / 7), lech = toi ? 0 : (r.t - me.t) / 7;
      if (moi.ra != null && moi.ra != cu.ra)
        chieu(r.anh, r.ra.c, to, lech);
      if (moi.troi > cu.troi && r.troi > game.tDua)
        phat('khoa', .7 * to, lech);
      else if (moi.cham > cu.cham && r.cham > game.tDua)
        phat('trung', .7 * to, lech);
      if (moi.st && !cu.st)
        phat('nga', .8 * to, lech);
      if (!toi)
        continue;
      if (moi.h != cu.h)
        moi.h ? phat('vut', .3, 0, 1.25) : phat('dap', .5);
      else if (chay && !moi.h && !moi.st && moi.buoc != cu.buoc && r.v > 1)
        phat(moi.buoc & 1 ? 'buoc1' : 'buoc2', .3, 0, .94 + Math.random() * .12);
      if (moi.xong && !cu.xong)
        phat('mung', .8);
    }
  };

  // ---- đi lại trong xã
  const xaChung = () => {
    const v = game.xa?.vt;
    dem = null;
    datNen('nhac', 0);
    datNen('lang', game.imNen ? 0 : .32); // nút tắt ở bảng Âm thanh (village/music)
    if (!v)
      return;
    const bay = v.cuoi || v.dap;
    datNen('gioBay', bay ? .08 + .3 * Math.min(1, v.toc / 40) : 0);
    if (hXa > 0 && v.h <= 0 && !bay)
      phat('dap', .45);
    hXa = v.h;
    const b = Math.floor(v.di / (v.toc > 6 ? 1.7 : .85));
    if (b != buocXa && !bay && v.h <= 0 && v.toc > .6)
      phat(b & 1 ? 'buoc1' : 'buoc2', .28, 0, .94 + Math.random() * .12);
    buocXa = b;
  };

  // Mỗi khung hình một lần, sau khi vẽ (start.js)
  const tieng = () => {
    const ac = game.ac;
    if (!ac || !game.loa)
      return;
    if (ac != da)
      nap(ac);
    const im = game.cam_ || game.dung ? 0 : 1;
    if (im != thu) {
      thu = im;
      game.loa.gain.setTargetAtTime(im, ac.currentTime, .05);
    }
    if (game.pha != 'menu')
      tran();
    else if (game.xa?.dung)
      xaChung();
    else
      for (const k of NEN)
        datNen(k, 0);
  };

  // trong xã: ai đó ra chiêu
  Object.assign(game, {tieng, phatTieng: phat, tiengChieu: chieu});
  window.TIENG = {kho, vong, phat, get loa() { return game.loa; }, get so() { return dang; }}; // cho công cụ kiểm tra đọc
}
