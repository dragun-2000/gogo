// Âm thanh lúc tham quan: nhạc và tiếng nền (chim, gió), mỗi thứ một nút tắt riêng. Nhạc tính ra tại chỗ, không phải tải tệp nào.
// Có tệp nhạc được phép dùng thì bỏ vào game/src/music (mp3, ogg, m4a): tools/build.mjs đưa vào danh sách nhạc Tết, bản web phát dần khi tới lượt.
import {NHE, TET, trai} from './songs.js';

const KIEU = `
#at{position:fixed;z-index:8;right:calc(12px + var(--ar));top:calc(150px + var(--at));width:min(300px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;padding:12px 14px 14px;border:1px solid var(--vien);border-radius:8px;background:rgba(27,17,12,.96);font-size:15px}
#at[hidden]{display:none}
#at h3{margin:0 0 6px;font-size:15px;color:var(--vang)}
#at div{display:flex;gap:6px;margin-bottom:12px}
#at button{flex:1;min-height:44px;padding:4px 6px;font-size:14px;font-weight:600}
#at p{margin:0 0 8px;color:var(--mo)}
@media(max-height:480px){#at{top:calc(12px + var(--at));right:calc(180px + var(--ar))}}
`;

// Nhạc cụ. Mỗi cái: (ac, ra, lúc, cao độ, dài, to)
export function nhacCu(ac) {
  const N = {}, SR = 22050;
  // dây đàn gảy: làm sẵn một nốt, cao độ khác thì đổi tốc độ phát
  const day = (f, giay, mem, giu) => {
    const n = Math.round(SR / f), b = ac.createBuffer(1, giay * SR, SR), A = b.getChannelData(0), D = new Float32Array(n);
    let h = 7;
    for (let i = 0; i < n; i++) { h = h * 16807 % 2147483647; D[i] = h / 1073741824 - 1; }
    for (let lan = 0; lan < 3; lan++) for (let i = n - 1; i > 0; i--) D[i] = (D[i] + D[i - 1]) / 2; // gảy bằng thịt ngón tay, đỡ chói
    for (let i = 0, k = 0; i < A.length; i++, k = (k + 1) % n) { const q = (k + 1) % n; A[i] = D[k] * Math.min(1, i / 40) * Math.min(1, (A.length - i) / 2000); D[k] = (D[k] * mem + D[q] * (1 - mem)) * giu; }
    return [b, SR / n];
  };
  const [bT, fT] = day(294, 2.6, .5, .9985), on = ac.createBuffer(1, SR, SR), O = on.getChannelData(0);
  for (let i = 0, h = 11; i < O.length; i++) { h = h * 16807 % 2147483647; O[i] = h / 1073741824 - 1; }
  const vo = (t, to, vao, dai) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(to, t + vao); g.gain.setTargetAtTime(0, t + Math.max(vao, dai), .12); return g; };
  const song = (loai, f, t, het) => { const o = ac.createOscillator(); o.type = loai; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(het); return o; };
  const rung = (o, f, t, het, sau) => { const l = song('sine', 5.2, t, het), g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(f * sau, t + .5); l.connect(g).connect(o.frequency); };
  const loc = (kieu, f, q = .7) => { const l = ac.createBiquadFilter(); l.type = kieu; l.frequency.value = f; l.Q.value = q; return l; };
  const onNgan = (ra, t, f, q, to, tat) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = on; g.gain.setValueAtTime(to, t); g.gain.exponentialRampToValueAtTime(.0001, t + tat); s.connect(loc('bandpass', f, q)).connect(g).connect(ra); s.start(t, .1); s.stop(t + tat); };
  N.tranh = (ra, t, f, dai, to) => { const s = ac.createBufferSource(), g = vo(t, to, .004, Math.max(.5, dai * 1.4)); s.buffer = bT; s.playbackRate.value = f / fT; s.connect(g).connect(ra); s.start(t); s.stop(t + Math.max(1.2, dai * 1.4 + .6)); };
  N.sao = (ra, t, f, dai, to) => { // sáo trúc: tiếng gần như thuần, hơi rung, có chút hơi thở
    const het = t + dai + .5, o = song('triangle', f, t, het), g = vo(t, to * .5, .07, dai * .9);
    o.frequency.setValueAtTime(f * .975, t);
    o.frequency.linearRampToValueAtTime(f, t + .06);
    if (dai > .5) rung(o, f, t, het, .006);
    o.connect(loc('lowpass', f * 3)).connect(g).connect(ra);
    onNgan(g, t, f * 2, 3, .12, Math.min(.5, dai));
  };
  N.bau = (ra, t, f, dai, to) => { // đàn bầu: nhấn từ dưới lên rồi ngân rung
    const het = t + dai + .6, o = song('sine', f, t, het), o2 = song('sine', f * 2, t, het), g = vo(t, to * .36, .012, dai), g2 = ac.createGain();
    for (const [q, k] of [[o, 1], [o2, 2]]) { q.frequency.setValueAtTime(f * k * .94, t); q.frequency.exponentialRampToValueAtTime(f * k, t + .11); }
    rung(o, f, t, het, .009);
    g2.gain.value = .28;
    o.connect(g); o2.connect(g2).connect(g); g.connect(ra);
  };
  N.em = (ra, t, f, dai, to) => { const g = vo(t, to * .22, 1.1, dai * .75), l = loc('lowpass', 900); for (const k of [.997, 1.003]) song('triangle', f * k, t, t + dai + 1).connect(l); l.connect(g).connect(ra); };
  N.tram = (ra, t, f, dai, to) => { const g = vo(t, to * .45, .02, dai * .6); song('triangle', f, t, t + dai + .6).connect(g).connect(ra); };
  N.trong = (ra, t, cao, dai, to) => { const f = cao ? 150 : 96, o = song('sine', f * 2.2, t, t + .5), g = ac.createGain(); o.frequency.exponentialRampToValueAtTime(f, t + .06); g.gain.setValueAtTime(to, t); g.gain.exponentialRampToValueAtTime(.0001, t + .42); o.connect(g).connect(ra); onNgan(ra, t, 700, .8, to * .5, .06); };
  N.phach = (ra, t, f, dai, to) => onNgan(ra, t, 2300, 6, to, .05);
  N.chum = (ra, t, f, dai, to) => { for (const q of [1180, 1760, 2510]) { const o = song('sine', q, t, t + 1.6), g = ac.createGain(); g.gain.setValueAtTime(to / 3, t); g.gain.exponentialRampToValueAtTime(.0001, t + 1.5); o.connect(g).connect(ra); } };
  N.on = on;
  N.loc = loc;
  return N;
}

export function nhacXa(game) {
  const {$, nho} = game, web = window.BANG?.nhac || []; // [[tên, địa chỉ]]
  let kieu = nho.get('nhac') || 'nhe', coNen = nho.get('nen') != 0;
  let ac = null, N, loaN, loaG, bai = null, dau = 0, vi = 0, hang = [], cu = null, hen = 0, tepNhac = null, chimKe = 0;

  const s = document.createElement('style'), o = document.createElement('div');
  s.textContent = KIEU;
  o.id = 'at';
  o.hidden = true;
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-label', 'Âm thanh');
  o.innerHTML = `<h3>Nhạc</h3><div><button data-nhac="nhe">Nhẹ nhàng</button><button data-nhac="tet">Nhạc Tết</button><button data-nhac="tat">Tắt nhạc</button></div>
<p id="at-bai" role="status"></p><div id="at-doi"><button>Đổi bài khác</button></div>
<h3>Tiếng chim, gió</h3><div><button data-nen="1">Bật</button><button data-nen="0">Tắt</button></div>
<div style="margin:0"><button id="at-het"></button><button id="at-dong">Đóng</button></div>`;
  document.head.append(s);
  document.body.append(o);

  const danhSach = () => kieu == 'tet' ? [...web.map(([n, u]) => ({n, u})), ...TET] : NHE;
  const ve = () => {
    o.querySelectorAll('[data-nhac]').forEach(b => b.setAttribute('aria-pressed', b.dataset.nhac == kieu));
    o.querySelectorAll('[data-nen]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.nen == 1) == coNen));
    $('at-bai').textContent = kieu == 'tat' ? 'Nhạc đang tắt.' : game.cam_ ? 'Mọi tiếng đang tắt.' : bai ? 'Đang phát: ' + bai.n : '';
    $('at-doi').hidden = kieu == 'tat';
    $('at-doi').style.display = kieu == 'tat' ? 'none' : '';
    $('at-het').textContent = game.cam_ ? 'Bật mọi tiếng' : 'Tắt mọi tiếng';
  };

  const ngung = () => {
    if (loaN && bai) { // nhỏ dần rồi bỏ cả những nốt đã hẹn trước
      const g = loaN;
      g.gain.setTargetAtTime(0, ac.currentTime, .15);
      setTimeout(() => g.disconnect(), 1200);
      loaN = null;
    }
    tepNhac?.pause();
    tepNhac = bai = null;
  };
  // hết danh sách thì trộn lại, không phát liền hai lần một bài
  const keTiep = () => {
    if (!hang.length) {
      hang = danhSach().map(b => [Math.random(), b]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
      if (hang.length > 1 && hang[0] === cu) hang.push(hang.shift());
    }
    bai = cu = hang.shift();
    vi = 0;
    if (bai.u) {
      tepNhac = new Audio(bai.u);
      tepNhac.volume = .45;
      const a = tepNhac;
      a.onended = a.onerror = () => { if (a === tepNhac) { ngung(); } };
      a.play().catch(() => {});
    } else {
      bai.t ??= trai(bai);
      dau = ac.currentTime + .3;
      loaN = ac.createGain();
      loaN.gain.value = kieu == 'tet' ? .3 : .26;
      // vang nhẹ như ngoài trời
      const tre = ac.createDelay(1), hoi = ac.createGain(), mem = N.loc('lowpass', 2200);
      tre.delayTime.value = .31;
      hoi.gain.value = .26;
      loaN.connect(ac.destination);
      loaN.connect(tre).connect(mem).connect(hoi).connect(tre);
      hoi.connect(loaN.vang = ac.createGain()).connect(ac.destination);
      loaN.vang.gain.value = .8;
    }
    ve();
  };

  const gio = () => { // gió nền một vòng lặp êm
    const g = ac.createGain(), v = ac.createBufferSource(), l = ac.createOscillator(), k = ac.createGain();
    v.buffer = N.on; v.loop = true; v.playbackRate.value = .5;
    g.gain.value = .5; l.frequency.value = .07; k.gain.value = .25;
    l.connect(k).connect(g.gain);
    v.connect(N.loc('lowpass', 420)).connect(g).connect(loaG);
    v.start(); l.start();
  };
  const chim = t => {
    const f = 2300 + Math.random() * 1300, n = 2 + Math.random() * 4 | 0, to = .10 + Math.random() * .12;
    for (let i = 0; i < n; i++) {
      const u = t + i * .13, q = ac.createOscillator(), g = ac.createGain();
      q.frequency.setValueAtTime(f, u);
      q.frequency.exponentialRampToValueAtTime(f * (1.15 + Math.random() * .25), u + .05);
      q.frequency.exponentialRampToValueAtTime(f * .95, u + .1);
      g.gain.setValueAtTime(0, u);
      g.gain.linearRampToValueAtTime(to, u + .02);
      g.gain.linearRampToValueAtTime(0, u + .1);
      q.connect(g).connect(loaG);
      q.start(u); q.stop(u + .12);
    }
  };

  const nhip = () => {
    if (!game.ac || game.ac.state != 'running')
      return;
    if (ac != game.ac) { // loa vừa mở
      ac = game.ac;
      N = nhacCu(ac);
      bai = loaN = null;
      loaG = ac.createGain();
      loaG.gain.value = 0;
      loaG.connect(ac.destination);
      gio();
    }
    const trongXa = game.xa?.dung && game.pha == 'menu' && !game.cam_ && !document.hidden;
    loaG.gain.setTargetAtTime(trongXa && coNen ? .16 : 0, ac.currentTime, .4);
    if (trongXa && coNen && ac.currentTime > chimKe) {
      chim(ac.currentTime + .1);
      chimKe = ac.currentTime + 3 + Math.random() * 7;
    }
    if (!trongXa || kieu == 'tat')
      return bai && ngung();
    if (!bai)
      keTiep();
    if (bai.u)
      return;
    // hẹn trước 1,2 giây: máy khựng vài nhịp vẫn không vấp nhạc
    const {L, dai} = bai.t, t = ac.currentTime;
    for (; vi < L.length && dau + L[vi][0] < t + 1.2; vi++) {
      const [u, k, f, d, to] = L[vi];
      if (dau + u > t - .05)
        N[k](loaN, Math.max(t, dau + u), f, d, to);
    }
    if (t > dau + dai) {
      ngung();
      keTiep();
    }
  };
  hen = setInterval(nhip, 250);
  const mo = () => { if (game.xa?.dung && !game.cam_) game.mo?.(); };
  addEventListener('pointerup', mo);
  addEventListener('keydown', mo);

  const datKieu = k => { kieu = k; nho.set('nhac', k); hang = []; ngung(); game.mo?.(); nhip(); ve(); };
  o.querySelectorAll('[data-nhac]').forEach(b => b.onclick = () => datKieu(b.dataset.nhac));
  o.querySelectorAll('[data-nen]').forEach(b => b.onclick = () => { coNen = b.dataset.nen == 1; nho.set('nen', coNen ? 1 : 0); ve(); });
  $('at-doi').firstChild.onclick = () => { ngung(); nhip(); ve(); };
  $('at-dong').onclick = () => { o.hidden = true; };
  let qua = false;
  $('at-het').onclick = () => { qua = true; $('xa-am').click(); qua = false; nhip(); ve(); };
  // nút loa trong xã mở bảng này; tắt mọi tiếng vẫn là việc cũ của nút đó
  $('xa-am').addEventListener('click', e => {
    if (qua)
      return;
    e.stopImmediatePropagation();
    $('xa-am').blur();
    o.hidden = !o.hidden;
    ve();
  }, true);
  addEventListener('pointerdown', e => { if (!o.hidden && !o.contains(e.target) && !$('xa-am').contains(e.target)) o.hidden = true; });
  $('xa-am').setAttribute('aria-haspopup', 'dialog');
  const chuAm = $('xa-am').querySelector('span:last-child');
  if (chuAm) chuAm.textContent = 'Âm thanh';
  return window.NHAC = {datKieu, get bai() { return bai; }, get kieu() { return kieu; }, get nen() { return coNen; }, get to() { return loaG?.gain.value; }, tat() { clearInterval(hen); }};
}
