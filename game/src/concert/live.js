// Đêm hội ngay trong xã: người chơi đi lại hay nhìn từ trên cao đều thấy bài đang hát, chữ hát, nút hưởng ứng, lời chúc,
// và nút F làm việc với thứ đứng gần (chào bà con, xin lì xì, múa cùng lân, đánh trống, lên sân khấu).
import {ic, MAU_TEN} from './style.js';
import {LAM} from './hands.js';
import {CHUC} from './townsfolk.js';

const HINH = ['tay', 'tim', 'giay', 'den', 'mua', 'que'], {hypot, max, min} = Math;
const GAN = 2.7; // mét: gần chừng này thì F dùng được

export function trongXa(game, o, {bat, nhac}) {
  const {nho, cam, keu} = game, xa = game.xa, $ = id => document.getElementById(id), tao = (h, cha) => { const d = document.createElement('div'); d.innerHTML = h; const e = d.firstElementChild; cha.append(e); return e; };
  const thanh = tao(`<div id="hoi-thanh"><p id="hoi-loi" hidden><b></b></p><button type="button" id="hoi-f" hidden><kbd>F</kbd><span></span></button>
<form id="hoi-viet" hidden autocomplete="off"><input maxlength="80" aria-label="Viết lời chúc" placeholder="Viết lời chúc, bấm Enter để gửi"><button aria-label="Gửi lời chúc">${ic('gui')}</button></form>
<div id="hoi-nut">${LAM.map((q, i) => `<button type="button" data-lam="${i}" aria-label="${q.n}" title="${q.n}">${ic(HINH[i])}<kbd>${i + 4}</kbd><span>${q.n}</span></button>`).join('')}<button type="button" id="hoi-chuc" aria-label="Lời chúc" title="Lời chúc">${ic('chat')}<kbd>↵</kbd><span>Lời chúc</span></button><button type="button" id="hoi-may" aria-label="Xem theo góc máy quay" title="Xem theo góc máy quay">${ic('may')}<span>Góc máy</span></button></div></div>`, $('xa-duoi'));
  $('xa-duoi').prepend(thanh);
  const tin = tao('<div id="hoi-tin"><p id="hoi-bai"></p><p id="hoi-dem"></p><ul aria-live="polite"></ul></div>', $('xa-trai')), lop = tao('<div id="hoi-noi" aria-hidden="true"></div>', document.body);
  const cauE = $('hoi-loi').firstChild, fE = $('hoi-f'), viet = $('hoi-viet'), nhap = viet.querySelector('input');
  let bat_ = false, viecF = null, doF = 0, cauCu = null, baiCu = '', guiLuc = -9, lamLuc = 0, mua = 0, soXem = 0, soLi = +nho.get('tet.lixi') || 0, lienCu = '';
  const tranChinh = $('xa-tran'), choTran = document.createComment('');
  tranChinh.before(choTran);

  // ---- bong bóng lời nói trên đầu
  const B = [], v = cam.position.clone();
  const noi = (cho, t, giay = 4.5, mau) => {
    const cu = B.findIndex(b => b.ai && b.ai == cho.ai);
    if (cu >= 0) B.splice(cu, 1)[0].e.remove();
    if (B.length > 7) B.shift().e.remove();
    const e = document.createElement('p');
    if (cho.ten) { const b = document.createElement('b'); b.textContent = cho.ten; b.style.color = mau; e.append(b); }
    e.append(t);
    lop.append(e);
    B.push({e, cho: cho.cho, ai: cho.ai, het: giay});
  };
  const veBong = dt => {
    for (let i = B.length; i--;) {
      const b = B[i];
      if ((b.het -= dt) < 0) { b.e.remove(); B.splice(i, 1); continue; }
      const q = b.cho();
      if (!q) { b.e.hidden = true; continue; }
      v.set(...q);
      const xa_ = v.distanceTo(cam.position);
      v.project(cam);
      b.e.hidden = v.z > 1 || Math.abs(v.x) > 1.1 || xa_ > (xa.kieu == 'cao' ? 260 : 34);
      if (!b.e.hidden) { b.e.style.opacity = min(1, b.het * 2); b.e.style.transform = `translate(-50%,-100%) translate(${((v.x * .5 + .5) * innerWidth).toFixed(1)}px,${((-v.y * .5 + .5) * innerHeight).toFixed(1)}px)`; }
    }
  };
  const dauVt = q => () => q.x == null ? null : [q.x, q.y + (q.h || 0) + (q.bay || 0) + 2.35, q.z], dauDan = r => () => o.cho.W(r.x, r.y + 2.15, r.z).toArray();
  const mauTen = t => MAU_TEN[[...t].reduce((s, c) => s + c.codePointAt(0), 0) % MAU_TEN.length];

  // ---- hưởng ứng
  const hieu = i => { if (i == 0) nhac?.vo(); if (xa.kieu == 'cao') { if (i == 2) bat('giay'); if (i == 3) bat('troi'); } };
  const choBay = () => o.cho.W((Math.random() - .5) * 12, 3, 6 + Math.random() * 22).toArray();
  const lam = i => {
    const t = performance.now();
    if (!bat_ || t - lamLuc < 260) return;
    lamLuc = t;
    if (xa.kieu == 'di') {
      if (xa.vt.cuoi) return bao('Bạn xuống khỏi linh thú rồi hãy hưởng ứng nhé.');
      if (i == 4 && mua) { mua = 0; o.tay.thoi(xa.vt); return veNut(); }
      o.tay.lam(xa.vt, i);
      mua = i == 4 ? 1e-3 : 0;
    } else if (i < 4) for (let k = 0; k < 3; k++) o.tay.phat(i, ...choBay(), 2.6);
    hieu(i);
    o.gui({k: 'tetcam', i});
    veNut();
  };
  const veNut = () => thanh.querySelector('[data-lam="4"]').setAttribute('aria-pressed', mua > 0);
  const bao = t => { const n = $('nhac'); n.textContent = t; n.hidden = false; clearTimeout(bao.h); bao.h = setTimeout(() => { n.hidden = true; }, 3500); };

  // ---- lời chúc
  const themTin = (ten, t) => {
    const L = tin.querySelector('ul'), l = document.createElement('li'), b = document.createElement('b');
    b.textContent = ten; b.style.color = mauTen(ten);
    l.append(b, ' ' + t); L.append(l);
    while (L.children.length > 4) L.firstChild.remove();
    setTimeout(() => l.classList.add('cu'), 14000);
  };
  const moViet = co => { viet.hidden = !co; if (co) nhap.focus(); else nhap.blur(); };
  viet.onsubmit = e => {
    e.preventDefault();
    const t = nhap.value.replace(/\s+/g, ' ').trim();
    if (!t) return moViet(false);
    if (!game.noi?.dangNoi) return bao('Chưa nối được máy chủ nên chưa gửi được lời chúc.');
    if (game.tg - guiLuc < 3) return bao('Bạn chờ vài giây rồi gửi tiếp nhé.');
    guiLuc = game.tg;
    o.gui({k: 'tetloi', t});
    nhap.value = '';
    moViet(false);
  };

  // ---- F: việc với thứ đứng gần nhất
  const tiengTrong = () => { keu(128, .5, 'sine', .5, 46); keu(300, .08, 'triangle', .16, 90); };
  const nhan_ = (n, t) => { soLi += n; nho.set('tet.lixi', soLi); keu(880, .12, 'sine', .09, 1320); keu(1320, .18, 'sine', .07, 1760, .09); veDem(); if (t) bao(t); };
  const tim = () => {
    const F = o.pho, q = o.toi;
    if (!F || xa.kieu != 'di' || xa.vt.cuoi || !q) return null;
    const L = [], them = (x, z, r, chu, lam_) => { const d = hypot(x - q.x, z - q.z); if (d < r) L.push([d, chu, lam_]); };
    if (q.san) return q.z < -5 && hypot(q.x, q.z + 9.4) < 4 ? {chu: 'Hát cùng ca sĩ', lam: () => { lam(4); noi({ai: xa.vt, cho: dauVt(xa.vt)}, 'La là la… Tết Tết Tết đến rồi!'); }} : null;
    const d = hypot(q.x, q.z), len = {chu: 'Nhảy lên sân khấu', lam: () => { const k = 1.5 / d, p = o.cho.W(q.x * k, 0, q.z * k); Object.assign(xa.vt, {x: p.x, z: p.z, y: xa.nen.cao(p.x, p.z), h: .02, vh: 4.4, toc: 0}); keu(320, .14, 'sine', .07, 560); }};
    if (d < 3.4 && d > 2.4) return len; // sát sân khấu: bà con đi ngang không giành mất nút
    them(F.dia.x, F.dia.z, GAN, 'Xin lì xì Ông Địa', () => {
      if (F.dia.cho > game.tg) return noi({ai: F.dia, cho: dauDan(F.dia)}, 'Ông vừa lì xì rồi mà, lát nữa nhé!');
      F.dia.cho = game.tg + 30; o.tay.lam(xa.vt, 0); noi({ai: F.dia, cho: dauDan(F.dia)}, 'Ông Địa lì xì cho con, hay ăn chóng lớn!'); nhan_(5); o.tay.phat(2, xa.vt.x, xa.vt.y + 2.2, xa.vt.z);
    });
    for (const l of F.lan) them(l.x, l.z, GAN + .5, 'Múa cùng lân', () => { F.vui = 9; mua = 0; lam(4); tiengTrong(); });
    for (const t of F.trong) them(t.x, t.z, 1.9, 'Đánh trống hội', () => { t.k = 1; tiengTrong(); o.tay.lam(xa.vt, 0); xa.vt.huong = Math.atan2(...(p => [p.x - xa.vt.x, p.z - xa.vt.z])(o.cho.W(t.x, 0, t.z))); });
    for (const r of F.dan) them(r.x, r.z, GAN, r.tt == 'theo' ? 'Chúc Tết' : r.quen ? 'Rủ đi chơi hội' : 'Chào hỏi', () => {
      if (r.tt == 'theo') { noi({ai: r, cho: dauDan(r)}, CHUC[Math.random() * CHUC.length | 0]); return; }
      if (r.quen) { r.quen = 0; F.ru(r); noi({ai: r, cho: dauDan(r)}, 'Đi luôn! Mình đi cùng bạn.'); return; }
      r.quen = 1; r.tt = 'chao'; r.hen = 5; r.nghi = 40; o.tay.lam(xa.vt, 0); noi({ai: r, cho: dauDan(r)}, CHUC[Math.random() * CHUC.length | 0]);
    });
    L.sort((a, b) => a[0] - b[0]);
    if (L[0]) return {chu: L[0][1], lam: L[0][2]};
    return d < 4 && d > 2.4 ? len : null;
  };
  const bamF = () => { if (!viecF) return; viecF.lam(); doF = 0; };

  // ---- phím, nút
  // trả true nếu đã nhận phím; village/controls.js hỏi trước mọi nơi khác
  const phim = e => {
    if (!bat_ || o.xem || xa.khoa || xa.xemBanDo || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.activeElement == nhap) { if (e.code == 'Escape') moViet(false); return; }
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
    const n = /^(?:Digit|Numpad)([4-9])$/.exec(e.code);
    if (n) { if (!e.repeat) lam(n[1] - 4); }
    else if (e.code == 'KeyF') { if (!e.repeat) bamF(); }
    else if (e.code == 'Enter' && document.activeElement?.tagName != 'BUTTON') moViet(true);
    else return;
    e.preventDefault();
    return true;
  };
  thanh.querySelectorAll('[data-lam]').forEach(b => { b.onclick = () => { b.blur(); lam(+b.dataset.lam); }; });
  fE.onclick = () => { fE.blur(); bamF(); };
  $('hoi-chuc').onclick = () => { $('hoi-chuc').blur(); moViet(viet.hidden); };
  $('hoi-may').onclick = () => { $('hoi-may').blur(); if (nhac) game.mo?.(); o.vao(); };

  const veDem = () => { $('hoi-dem').textContent = [soXem > 1 && `${soXem} người đang xem`, soLi && `${soLi} lì xì`].filter(Boolean).join(' · '); $('hoi-dem').hidden = !$('hoi-dem').textContent; };
  veDem();
  return {
    noi, bao, lam, phim,
    get bat() { return bat_; }, get viec() { return viecF?.chu; }, bamF,
    batTat(co) {
      if (co == bat_) return;
      bat_ = co;
      if (co) document.body.dataset.hoi = 1; else { delete document.body.dataset.hoi; moViet(false); fE.hidden = true; $('hoi-loi').hidden = true; mua = 0; B.splice(0).forEach(b => b.e.remove()); }
      // nút vào trận nhường chỗ cho nút hưởng ứng, thu nhỏ sang cột trái
      if (co) $('xa-dong').after(tranChinh); else choTran.after(tranChinh);
      lop.hidden = !co;
    },
    gan(pho) { // gắn vào bà con vừa dựng
      pho.noi = (r, t) => noi({ai: r, cho: dauDan(r)}, t);
      pho.nhat = () => { nhan_(1); o.tay.phat(1, xa.vt.x, xa.vt.y + 1.4, xa.vt.z); if (soLi % 5 == 1) bao(`Bạn nhặt được lì xì! Đã có ${soLi} bao.`); };
    },
    get lamGi() { const a = xa.vt.tet; return a ? a.i : null; },
    tin(x) {
      if (x.xem != null) { soXem = x.xem; veDem(); }
      if (x.moi) x.moi.slice(-3).forEach(q => themTin(q[0], q[1]));
      if (x.loi) {
        const [ten, t, id] = x.loi, q = id == o.idToi ? xa.vt : xa.nguoi.get(id);
        themTin(ten, t);
        if (q && bat_) noi({ai: q, cho: dauVt(q), ten: q == xa.vt ? '' : ten}, t, 7, mauTen(ten));
      }
      if (x.ai && bat_) for (const [id, i] of x.ai) {
        if (id == o.idToi) continue;
        const q = xa.nguoi.get(id);
        if (q?.hinh) o.tay.lam(q, i); else if (i < 4) o.tay.phat(i, ...choBay(), xa.kieu == 'cao' ? 2.6 : 1);
        if (i == 0 && q?.hinh) nhac?.vo();
      }
      if (x.cham) bao('Bạn gửi hơi nhanh, chờ vài giây nhé.');
    },
    ve(d, dt) {
      if (!bat_) return;
      veBong(dt);
      // đang nhảy thì cứ nhảy tiếp, thỉnh thoảng báo cho người khác; bước đi là thôi
      if (mua) {
        if (xa.kieu != 'di' || !xa.vt.tet && mua > .5) { mua = 0; veNut(); }
        else if ((mua += dt) > 6) { mua = 1; o.tay.lam(xa.vt, 4, 1); o.gui({k: 'tetcam', i: 4}); }
      }
      if ((doF -= dt) < 0) {
        doF = .12;
        viecF = tim();
        const chu = viecF?.chu || '';
        if (chu != lienCu) { lienCu = chu; fE.hidden = !chu; if (chu) fE.lastChild.textContent = chu; }
      }
      const ten = (d.k == 'nghi' ? 'Sắp diễn: ' : 'Đang diễn: ') + d.bai.n;
      if (ten != baiCu) $('hoi-bai').textContent = baiCu = ten;
      const L = d.bai.loi, c = d.doan && L.find(c => d.p < c.p1 && d.p > c.p0 - 1.5);
      if (c != cauCu) { cauCu = c; $('hoi-loi').hidden = !c; if (c) cauE.textContent = c.chu; }
      if (c) {
        let n = 0;
        for (const q of c.tieng) n += (q.t.length + 1) * max(0, min(1, (d.p - q.p) / q.dai));
        cauE.style.setProperty('--p', (min(1, n / (c.chu.length + 1)) * 100).toFixed(1) + '%');
      }
    }
  };
}

const O = 'background:rgba(26,10,14,.76);border:1px solid rgba(233,196,119,.4)';
export const KIEU_XA = `
#hoi-thanh,#hoi-tin,#hoi-noi{display:none}
[data-hoi][data-xa=di] #hoi-thanh,[data-hoi][data-xa=cao] #hoi-thanh{display:grid;gap:8px;justify-items:center}
[data-hoi][data-xa=di] #hoi-tin,[data-hoi][data-xa=cao] #hoi-tin{display:grid;gap:5px;justify-items:start;max-width:300px}
[data-hoi][data-xa=di] #hoi-noi,[data-hoi][data-xa=cao] #hoi-noi{display:block}
#xa [hidden],#hoi-noi [hidden]{display:none!important}
#hoi-nut{display:flex;gap:7px}
#xa #hoi-nut button{position:relative;width:54px;height:54px;min-height:0;padding:0;display:grid;place-items:center;border-radius:50%;color:#ffe3a6;${O}}
#xa #hoi-nut button:hover{background:#4a1a1c}
#xa #hoi-nut [aria-pressed=true]{background:linear-gradient(#ffe08a,#efab3c);color:#3a1206}
#hoi-thanh svg{display:block;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#hoi-nut span{display:none;position:absolute;left:50%;bottom:calc(100% + 6px);transform:translateX(-50%);padding:2px 10px;border-radius:6px;background:#1a0a0e;color:#fbf1dc;font-size:14px;white-space:nowrap}
#hoi-nut button:hover span,#hoi-nut button:focus-visible span{display:block}
#hoi-nut kbd,#hoi-f kbd{font:700 13px/18px inherit;font-size:13px;line-height:18px;min-width:18px;padding:0 3px;text-align:center;background:#fbfaf5;color:#1d2a30;border-radius:4px}
#hoi-nut kbd{position:absolute;right:-3px;top:-3px}
#xa #hoi-f{display:flex;align-items:center;gap:10px;min-height:46px;padding:4px 20px;border-radius:24px;border:0;background:linear-gradient(#ffe08a,#efab3c);color:#3a1206;font-size:17px;font-weight:700;box-shadow:0 0 22px rgba(255,170,60,.5)}
.ta #hoi-thanh kbd{display:none}
#hoi-loi{margin:0;text-align:center;max-width:min(860px,calc(100vw - 32px));pointer-events:none}
#hoi-loi b{--p:0%;font-size:clamp(20px,2.1vw,32px);line-height:1.3;background:linear-gradient(90deg,#ffd45a var(--p),#fff var(--p));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 2px rgba(30,4,10,.95)) drop-shadow(0 0 10px rgba(60,5,20,.8))}
#hoi-viet{display:flex;gap:8px;width:min(440px,calc(100vw - 32px))}
#hoi-viet input{flex:1;min-width:0;height:46px;padding:0 18px;border-radius:23px;color:#fbf1dc;font:inherit;font-size:16px;user-select:text;-webkit-user-select:text;${O}}
#xa #hoi-viet button{width:46px;height:46px;min-height:0;padding:0;display:grid;place-items:center;border-radius:50%;background:#efab3c;color:#3a1206;border:0}
#hoi-tin p,#hoi-tin li{margin:0;padding:3px 10px;border-radius:4px;background:var(--dem);font-size:14px;line-height:1.4;overflow-wrap:anywhere}
#hoi-bai{color:var(--vang);font-weight:700}
#hoi-tin ul{display:grid;gap:4px;margin:0;padding:0;list-style:none;justify-items:start}
#hoi-tin li{transition:opacity 1s}#hoi-tin li.cu{opacity:0}
#hoi-noi{position:fixed;inset:0;z-index:3;pointer-events:none;overflow:hidden}
#hoi-noi p{position:absolute;left:0;top:0;margin:0;max-width:230px;width:max-content;padding:6px 12px;border-radius:12px;background:#fffaf0;color:#33160c;font-size:15px;line-height:1.35;font-weight:600;text-align:center;overflow-wrap:anywhere;box-shadow:0 2px 10px rgba(0,0,0,.35)}
[data-xa=cao] #hoi-noi p{font-size:11px;padding:2px 7px;border-radius:8px;max-width:150px}[data-xa=cao] #hoi-noi p b{font-size:10px}
#hoi-noi p b{display:block;font-size:13px;filter:brightness(.55) saturate(1.6)}
#hoi-noi p::after{content:"";position:absolute;left:50%;top:100%;margin-left:-7px;border:7px solid transparent;border-top-color:#fffaf0;border-bottom:0}
[data-hoi] #xa-phim,[data-hoi] #xa-pc,[data-hoi] #xa #xa-tet{display:none}
[data-hoi] #xa #xa-tran{font-size:15px;min-height:40px;padding:4px 14px;box-shadow:none}
[data-xa=soi] #xa-tet,[data-xa=nen] #xa-tet{display:none}
@media(max-width:1000px),(max-height:500px){#xa #hoi-nut button{width:44px;height:44px}#hoi-nut{gap:5px}}
@media(max-width:700px) and (orientation:portrait){
.ta[data-hoi][data-xa=di] #xa-duoi{bottom:calc(214px + var(--ab))}
#hoi-loi b{font-size:18px}#hoi-nut{gap:4px}#xa #hoi-nut button{width:41px;height:44px}
[data-hoi] #hoi-tin{max-width:56vw}#hoi-tin li:nth-last-child(n+3){display:none}}
@media(max-height:500px){[data-hoi] #xa-duoi{bottom:calc(8px + var(--ab))}#hoi-tin li:nth-last-child(n+2){display:none}[data-hoi] #xa-trai{gap:4px}.ta[data-hoi][data-xa=di] #hoi-nut{max-width:430px}}
`;
