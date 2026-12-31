// Nhạc của đêm hội: mỗi bài tính ra ở luồng phụ (synth.js) rồi phát đúng chỗ đang diễn, nên ai vào lúc nào cũng nghe cùng một câu.
// Thêm tiếng cả phố vỗ tay, reo hò và tiếng pháo hoa nổ xa. Không tải tệp nhạc nào.
import {SUC} from '../graphics/device.js';
import {BAI} from './songs.js';
import {mayNhac} from './synth.js';

const SR = SUC ? 24000 : 32000, GIU = SUC ? 2 : 3; // giữ sẵn mấy bài trong máy
const {PI, sin, random, min, max, exp} = Math;

export function nhacHoi(game) {
  const {nho} = game, co = new Map(); // số bài → AudioBuffer
  let w = null, dangTinh = -1, ac = null, ra, loc, src = null, srcI = -1, batLuc = 0, to = nho.get('tet.to') == null ? .85 : +nho.get('tet.to'), gan = 1, moc = '', hong = 0;
  let voTay = null, reoHo = null, no = null;

  // ---- tính nhạc ở luồng phụ
  const tinh = i => {
    if (dangTinh >= 0 || co.has(i) || hong > 2) return;
    dangTinh = i;
    try {
      if (!w) {
        const u = URL.createObjectURL(new Blob([`const f=(${mayNhac})();onmessage=e=>{const r=f(e.data.b,e.data.SR);postMessage({i:e.data.i,L:r.L,R:r.R},[r.L.buffer,r.R.buffer])}`], {type: 'text/javascript'}));
        w = new Worker(u);
        w.onmessage = ({data: {i, L, R}}) => {
          dangTinh = -1;
          const b = ac.createBuffer(2, L.length, SR);
          b.copyToChannel(L, 0);
          b.copyToChannel(R, 1);
          co.set(i, b);
        };
        w.onerror = e => { console.warn('Không tính được nhạc', e.message); hong++; dangTinh = -1; };
      }
      w.postMessage({i, SR, b: JSON.parse(JSON.stringify(BAI[i]))});
    } catch (e) { console.warn(e); hong = 9; dangTinh = -1; }
  };

  // ---- tiếng người: một tràng vỗ tay, một tràng reo; làm một lần rồi dùng lại
  const lamTieng = () => {
    const S = 22050, tao = (giay, f) => { const b = ac.createBuffer(1, giay * S, S); f(b.getChannelData(0)); return b; };
    voTay = tao(4, A => {
      for (let k = 0; k < 1500; k++) { const i0 = random() * (A.length - 900) | 0, h = .3 + random() * .7, d = 90 + random() * 160; let y = 0; for (let i = 0; i < 800; i++) { y += (random() * 2 - 1 - y) * .55; A[i0 + i] += y * h * exp(-i / d) * .32; } }
    });
    reoHo = tao(4, A => {
      for (let k = 0; k < 34; k++) { // nhiều giọng "ô, á" lên cao rồi hạ
        const f0 = 230 + random() * 330, t0 = random() * 1.6, d = 1 + random() * 1.4, r = 5 + random() * 2; let p = 0;
        for (let i = t0 * S | 0, n = min(A.length, (t0 + d) * S | 0), i0 = i; i < n; i++) { const u = (i - i0) / (n - i0); p += (f0 * (1 + .35 * sin(u * PI)) * (1 + .012 * sin(i / S * r * 2 * PI))) / S; const x = (p % 1) * 2 - 1; A[i] += (x * .35 + sin(p * 2 * PI) * .5) * sin(u * PI) ** .7 * .045; }
      }
      let y = 0; for (let i = 0; i < A.length; i++) { y += (A[i] - y) * .34; A[i] = y + (random() * 2 - 1) * .012 * sin(i / A.length * PI); }
    });
    no = tao(1.6, A => { let y = 0, z = 0; for (let i = 0; i < A.length; i++) { const u = i / S; y += (random() * 2 - 1 - y) * (.10 + .3 * exp(-u * 26)); z += (y - z) * .5; A[i] = z * exp(-u * 4.2) * 1.5; } });
  };
  const keu = (b, v, tre = 0, toc = 1) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = toc; g.gain.value = v; s.connect(g).connect(ra); s.start(ac.currentTime + tre); };

  const ngung = () => { if (src) { const s = src; src = null; srcI = -1; try { s.stop(); } catch {} } };
  const datTo = () => { if (ra) { ra.gain.setTargetAtTime(game.cam_ ? 0 : to * gan, ac.currentTime, .12); loc.frequency.setTargetAtTime(500 + 19000 * gan ** 1.5, ac.currentTime, .2); } };

  return {
    // o: dangO; gan_: 1 ngay tại chỗ, 0 ở quá xa thì thôi phát
    nhip(o, gan_, phao) {
      if (!game.ac || game.ac.state != 'running') return;
      if (ac != game.ac) {
        ac = game.ac;
        const nen = ac.createDynamicsCompressor();
        ra = ac.createGain(); loc = ac.createBiquadFilter();
        ra.gain.value = 0; loc.type = 'lowpass';
        nen.threshold.value = -8; nen.ratio.value = 4;
        ra.connect(loc).connect(nen).connect(ac.destination);
        src = null; srcI = -1;
        lamTieng();
      }
      gan = gan_;
      datTo();
      if (gan <= 0) return ngung();
      // bài đang diễn trước, sắp hết thì tính bài sau
      const i = o.i, sau = (i + 1) % BAI.length, con = o.bai.dai - o.t;
      if (con > 12 || co.has(i)) tinh(i);
      if (dangTinh < 0) tinh(sau);
      if (co.size > GIU) for (const k of co.keys()) if (k != i && k != sau && k != srcI) { co.delete(k); break; }
      // phát đúng chỗ; lệch quá thì đặt lại kim
      const tre = ac.outputLatency || ac.baseLatency || 0, b = co.get(i);
      if (o.t < 0) { if (src && srcI == i) ngung(); }
      else if (b) {
        const o_ = o.t + tre, lech = src && srcI == i ? ac.currentTime - batLuc - o_ : 9;
        if (Math.abs(lech) > .18 && o_ < b.duration - .1) {
          ngung();
          src = ac.createBufferSource(); src.buffer = b; srcI = i;
          const g = ac.createGain(); g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(1, ac.currentTime + (o.t < .3 ? .01 : .5));
          src.connect(g).connect(ra);
          src.start(ac.currentTime, max(0, o_));
          batLuc = ac.currentTime - o_;
        }
      }
      // cả phố hưởng ứng: hết bài thì vỗ tay, vào điệp khúc thì reo
      const m = o.i + (o.doan ? '.' + o.bai.doan.indexOf(o.doan) : o.k);
      if (m != moc) {
        if (moc && o.k == 'nghi') { keu(voTay, .5); keu(voTay, .4, 1.7, .93); keu(reoHo, .8, .1); }
        else if (moc && o.doan && o.luc > .85) keu(reoHo, .55, 0, 1.05);
        moc = m;
      }
      for (const q of phao) if (q.t > 0 && q.t < .3 && !q.keu) { const k = q.x.toFixed(2) + q.y.toFixed(2); if (!nghe.has(k)) { nghe.add(k); if (nghe.size > 40) nghe.delete(nghe.values().next().value); keu(no, q.kieu == 'so' ? .8 : .28 + .2 * random(), .12 + .15 * random(), .8 + .5 * random()); } }
    },
    vo() { if (ac && voTay) keu(voTay, .3, 0, 1.05 + random() * .1); },
    tat() { ngung(); if (ra) ra.gain.setTargetAtTime(0, ac.currentTime, .1); moc = ''; },
    // rời đêm hội hẳn: trả bộ nhớ của các bài đã tính
    bo() { this.tat(); co.clear(); },
    get to() { return to; },
    set to(v) { to = v; nho.set('tet.to', v.toFixed(2)); datTo(); },
    get dangTinh() { return !co.has(srcI) && dangTinh >= 0; },
    get phat() { return {i: srcI, co: [...co.keys()], dangTinh}; }
  };
}
const nghe = new Set();
