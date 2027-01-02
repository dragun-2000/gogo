// Khung chữ và nút của Cờ X O: màn chuẩn bị, thanh điểm, lời báo, bảng hết trận. Màu và chữ lấy của cả trang (ui/style.css).
import {CHAN_DUNG} from '../ui/zodiac/index.js';
import {GIAP, KGIAP} from '../nem-con/zodiac.js';
import {MUC} from './rules.js';

const HINH = {
  ve: 'M15 5l-7 7 7 7', mat: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  loa: 'M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', cam: 'M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5', x: 'M5 5l14 14M19 5L5 19', o: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16'
};
const svg = k => `<svg class="h-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${HINH[k]}"/></svg>`;

const KIEU = `
body.xo>*:not(canvas):not(#tai):not(#xo){display:none!important}
body.xo>canvas{position:fixed;inset:0;touch-action:none}
#xo{--x:#3fe0b8;--o:#ffc860;--nen:rgba(14,18,34,.78);position:fixed;inset:0;z-index:5;pointer-events:none;font-size:16px;line-height:1.35;color:var(--kem);user-select:none;-webkit-user-select:none}
#xo [hidden]{display:none!important}
#xo svg{width:24px;height:24px;display:block;flex:none}
#xo .h-x{color:var(--x);stroke-width:4}#xo .h-o{color:var(--o);stroke-width:4}
#xo button{min-height:48px;border-radius:12px;pointer-events:auto;touch-action:manipulation;font-size:16px;font-weight:600;transition:transform .12s,background .15s}
#xo button:active{transform:scale(.96)}
#xo button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#xo .tron{width:48px;padding:0;display:grid;place-items:center;background:var(--nen)}
#xo .chinh{background:linear-gradient(#ffe09a,#e5ad45);border-color:#ffeec4;color:#2a1708;font:700 21px/1.1 var(--tua);padding:12px 30px}
#xo-tren{position:absolute;inset:0 0 auto;display:flex;align-items:flex-start;gap:8px;padding:calc(10px + var(--at)) calc(12px + var(--ar)) 0 calc(12px + var(--al))}
#xo-diem{flex:1;display:flex;justify-content:center;gap:8px;min-width:0}
.xo-ben{position:relative;display:flex;align-items:center;gap:9px;min-width:0;padding:5px 14px 5px 5px;border-radius:30px;background:var(--nen);border:2px solid transparent;opacity:.72;transition:opacity .25s,border-color .25s,box-shadow .25s}
.xo-ben:last-child{flex-direction:row-reverse;padding:5px 5px 5px 14px;text-align:right}
.xo-ben.luot{opacity:1;border-color:var(--c);box-shadow:0 0 20px color-mix(in srgb,var(--c) 55%,transparent)}
.xo-ben img{width:42px;height:42px;border-radius:50%;object-fit:cover;background:#2b3358}
.xo-ben b{display:block;font-size:16px;line-height:1.15;white-space:nowrap}
.xo-ben i{display:inline-block;width:11px;height:11px;margin:3px 3px 0 0;border-radius:50%;background:rgba(255,255,255,.2)}
.xo-ben i.co{background:var(--c);box-shadow:0 0 8px var(--c)}
#xo-bao{position:absolute;left:50%;top:calc(76px + var(--at));transform:translateX(-50%);margin:0;padding:5px 18px;border-radius:20px;background:var(--nen);font-size:17px;font-weight:600;white-space:nowrap}
#xo-lon{position:absolute;left:0;right:0;top:20%;text-align:center;font:700 clamp(40px,8.5vw,92px)/1.1 var(--tua);color:#fff;text-shadow:0 3px 0 rgba(20,20,60,.8),0 0 40px var(--c,#ffc860);animation:xo-lon .6s cubic-bezier(.2,1.5,.4,1) both}
@media(orientation:landscape){#xo-lon.thap{top:auto;bottom:max(76px,15%);font-size:clamp(34px,6vw,76px)}}
#xo-lon small{display:block;margin-top:6px;font:600 clamp(16px,2.2vw,22px)/1.3 "Segoe UI",Arial,sans-serif;text-shadow:0 1px 6px #000}
@keyframes xo-lon{from{opacity:0;transform:scale(.5)}}
#xo-phim{position:absolute;right:calc(16px + var(--ar));bottom:calc(12px + var(--ab));margin:0;font-size:14px;color:#efe6d4;text-shadow:0 1px 4px #000;white-space:nowrap}
#xo-bang{position:absolute;inset:0;overflow:auto;display:grid;align-items:center;justify-items:end;padding:calc(12px + var(--at)) calc(3.5vw + var(--ar)) calc(12px + var(--ab)) calc(12px + var(--al))}
#xo-bang>div{width:min(460px,46vw);box-sizing:border-box;padding:20px 22px;border-radius:20px;background:rgba(14,18,34,.84);border:1px solid rgba(233,196,119,.35);pointer-events:auto}
#xo-bang h1{margin:0;font:700 clamp(34px,4.4vw,54px)/1.05 var(--tua);color:#fff}
#xo-bang h1 svg{display:inline-block!important;width:.78em!important;height:.78em!important;vertical-align:-.08em}
#xo-bang .ta{margin:4px 0 14px;color:var(--mo)}
#xo-hai{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#xo-hai button{display:flex;align-items:center;gap:9px;padding:5px 10px 5px 6px;text-align:left;background:rgba(255,255,255,.06);color:var(--kem);border:2px solid transparent}
#xo-hai button[aria-pressed=true]{border-color:var(--c);background:rgba(255,255,255,.12)}
#xo-hai img{width:46px;height:46px;border-radius:50%;object-fit:cover}
#xo-hai span{flex:1;min-width:0}#xo-hai small{display:block;font-size:14px;font-weight:500;color:var(--mo)}
#xo-giap{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:10px 0 14px}
#xo-giap button{position:relative;min-height:0;aspect-ratio:1;padding:0;overflow:hidden;background:#2b3358;border:2px solid transparent}
#xo-giap img{width:100%;height:100%;object-fit:cover;display:block}
#xo-giap button[aria-pressed=true]{border-color:var(--c);box-shadow:0 0 14px var(--c)}
#xo-giap button.kia{opacity:.4}
.xo-hang{display:flex;gap:4px;padding:4px;margin-bottom:8px;border-radius:15px;background:rgba(255,255,255,.07)}
.xo-hang button{flex:1;min-height:44px!important;padding:4px 6px;border:0;background:none;color:var(--kem)}
.xo-hang button[aria-pressed=true]{background:var(--vang);color:#2a1708}
#xo-luat{margin:4px 2px 12px;font-size:15px;color:var(--mo)}
#xo-bang .chinh{width:100%}
#xo-het{position:absolute;inset:0;display:grid;align-content:end;justify-items:center;padding:0 12px calc(26px + var(--ab))}
#xo-het>div{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
#xo-het button:not(.chinh){background:var(--nen);padding:8px 20px}
@media(orientation:portrait){#xo-bang{align-items:end;justify-items:center;padding-left:10px;padding-right:10px}#xo-bang>div{width:min(520px,100%);padding:14px}#xo-bang .ta{margin-bottom:10px}#xo-giap{margin:8px 0 10px}#xo-lon{top:17%}}
@media(max-width:600px){#xo-tren{gap:6px}.xo-ben{padding-right:10px;gap:6px}.xo-ben:last-child{padding-left:10px}.xo-ben b{font-size:14px;overflow:hidden;text-overflow:ellipsis;max-width:17vw}.xo-ben img{width:36px;height:36px}.xo-ben i{width:9px;height:9px}#xo .xo-ben svg{position:absolute;bottom:1px;left:29px;width:17px;height:17px;padding:2px;border-radius:50%;background:#10152a}#xo .xo-ben:last-child svg{left:auto;right:29px}}
@media(max-height:480px) and (orientation:landscape){#xo-bang>div{width:min(460px,56vw);padding:10px 14px}#xo-bang h1{font-size:25px}#xo-bang .ta,#xo-luat{display:none}#xo-giap{grid-template-columns:repeat(12,1fr);gap:3px;margin:7px 0}#xo-giap button{border-radius:8px;min-height:0!important}.xo-hang{margin-bottom:6px;padding:2px}.xo-hang button{min-height:40px!important}#xo-hai img{width:36px;height:36px}#xo .chinh{padding:8px 20px}#xo-bao{top:calc(64px + var(--at));font-size:15px;padding:3px 14px}#xo-het{padding-bottom:calc(12px + var(--ab))}#xo-bang{padding-top:6px;padding-bottom:6px}#xo-hai{margin-top:6px}}
@media(prefers-reduced-motion:reduce){#xo *{animation:none!important;transition:none!important}}
`;
const tenGiap = k => GIAP[k].n;

/* chon: lựa chọn đang có {ai: [giáp, giáp], che: may|hai, muc}, sửa thẳng vào đó rồi gọi doi(chỗ vừa đổi) */
export function khungXO({chon, doi, vao, lui, nhin, tieng, lai, ve}) {
  const s = document.createElement('style'), e = document.createElement('div');
  s.textContent = KIEU;
  document.head.append(s);
  document.body.classList.add('xo');
  e.id = 'xo';
  const hang = (ten, id, L) => `<div class="xo-hang" role="group" aria-label="${ten}" data-k="${id}">${L.map(([v, t]) => `<button type="button" data-v="${v}">${t}</button>`).join('')}</div>`;
  const ben = i => `<div class="xo-ben" style="--c:var(--${'xo'[i]})"><img alt=""><div><b></b><span><i></i><i></i></span></div>${svg('xo'[i])}</div>`;
  e.innerHTML = `<div id="xo-bang" role="dialog" aria-label="Chuẩn bị chơi Cờ X O"><div><h1>Cờ ${svg('x')} ${svg('o')}</h1><p class="ta">Ném quân vào ô, xếp năm quân thẳng hàng: ngang, dọc hoặc chéo.</p>
${hang('Đối thủ', 'che', [['may', 'Đấu với máy'], ['hai', 'Hai người một máy']])}${hang('Mức máy', 'muc', Object.entries(MUC))}<p id="xo-luat">Bàn cờ không giới hạn: đánh tới đâu, phiến đá nổi lên tới đó.</p>
<div id="xo-hai">${[0, 1].map(i => `<button type="button" data-b="${i}" style="--c:var(--${'xo'[i]})"><img alt=""><span><small></small><b></b></span>${svg('xo'[i])}</button>`).join('')}</div>
<div id="xo-giap" role="group" aria-label="Chọn nhân vật">${KGIAP.map(k => `<button type="button" data-g="${k}" aria-label="${tenGiap(k)}" title="${tenGiap(k)}"><img src="${CHAN_DUNG[k]}" alt=""></button>`).join('')}</div>
<button type="button" class="chinh" id="xo-vao">Vào chơi</button></div></div>
<div id="xo-tren"><button type="button" class="tron" id="xo-ve" aria-label="Quay lại">${svg('ve')}</button><div id="xo-diem" hidden>${ben(0)}${ben(1)}</div><button type="button" class="tron" id="xo-nhin" aria-label="Đổi góc nhìn: sau lưng hoặc từ trên cao" hidden>${svg('mat')}</button><button type="button" class="tron" id="xo-am"></button></div>
<p id="xo-bao" role="status" hidden></p><div id="xo-lon" aria-live="polite" hidden></div><p id="xo-phim" hidden>Kéo: dời bàn. Lăn chuột: phóng to, thu nhỏ. Chuột phải: nhìn quanh. V: đổi góc nhìn</p>
<div id="xo-het" hidden><div><button type="button" class="chinh" id="xo-lai">Đấu lại</button><button type="button" id="xo-doi">Đổi nhân vật</button></div></div>`;
  document.body.append(e);
  const $ = q => e.querySelector(q);
  let dang = 0; // đang chọn nhân vật cho bên nào
  const veBang = () => {
    for (const g of e.querySelectorAll('.xo-hang'))
      for (const b of g.children) b.setAttribute('aria-pressed', chon[g.dataset.k] == b.dataset.v);
    $('[data-k=muc]').hidden = chon.che != 'may';
    for (const b of $('#xo-hai').children) {
      const i = +b.dataset.b;
      b.setAttribute('aria-pressed', i == dang);
      b.querySelector('img').src = CHAN_DUNG[chon.ai[i]];
      b.querySelector('small').textContent = chon.che == 'may' ? ['Bạn', 'Máy'][i] : ['Người 1', 'Người 2'][i];
      b.querySelector('b').textContent = tenGiap(chon.ai[i]);
    }
    $('#xo-giap').style.setProperty('--c', `var(--${'xo'[dang]})`);
    for (const b of $('#xo-giap').children) {
      b.setAttribute('aria-pressed', b.dataset.g == chon.ai[dang]);
      b.classList.toggle('kia', b.dataset.g == chon.ai[1 - dang]);
    }
  };
  $('#xo-bang').onclick = ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.id == 'xo-vao') return vao();
    const {v, g, b: i} = b.dataset;
    if (v) chon[b.parentNode.dataset.k] = v;
    if (i) dang = +i;
    if (g) {
      if (g == chon.ai[1 - dang]) chon.ai[1 - dang] = chon.ai[dang]; // trùng thì hai bên đổi cho nhau
      chon.ai[dang] = g;
    }
    veBang();
    doi(dang);
  };
  $('#xo-ve').onclick = lui;
  $('#xo-nhin').onclick = nhin;
  $('#xo-lai').onclick = lai;
  $('#xo-doi').onclick = ve;
  const veAm = tat => { $('#xo-am').innerHTML = svg(tat ? 'cam' : 'loa'); $('#xo-am').setAttribute('aria-label', tat ? 'Bật tiếng' : 'Tắt tiếng'); };
  $('#xo-am').onclick = () => veAm(tieng());
  const ten = i => chon.che == 'may' ? ['Bạn', `Máy ${MUC[chon.muc].toLowerCase()}`][i] : tenGiap(chon.ai[i]);
  veBang();
  const may = matchMedia('(hover:hover) and (pointer:fine)').matches;
  return {
    veAm, ten,
    get moBang() { return !$('#xo-bang').hidden; },
    get dang() { return dang; },
    bang(mo) {
      $('#xo-bang').hidden = !mo;
      $('#xo-diem').hidden = $('#xo-nhin').hidden = mo;
      $('#xo-phim').hidden = mo || !may;
      if (mo) { dang = 0; veBang(); $('#xo-het').hidden = $('#xo-bao').hidden = $('#xo-lon').hidden = true; }
    },
    diem(d, luot) {
      [...$('#xo-diem').children].forEach((b, i) => {
        b.classList.toggle('luot', i == luot);
        b.querySelector('img').src = CHAN_DUNG[chon.ai[i]];
        b.querySelector('b').textContent = ten(i);
        b.querySelectorAll('i').forEach((q, k) => q.classList.toggle('co', k < d[i]));
      });
    },
    bao(t) { $('#xo-bao').hidden = !t; $('#xo-bao').textContent = t || ''; },
    lon(t, nho = '', c = '#ffc860', thap = false) { // thap: màn ngang thì để chữ phía dưới cho khỏi che mặt người thắng
      const q = $('#xo-lon');
      q.classList.toggle('thap', thap);
      q.hidden = !t;
      if (!t) return;
      q.style.setProperty('--c', c);
      q.innerHTML = '<span></span><small></small>';
      q.firstChild.textContent = t;
      q.lastChild.textContent = nho;
      q.style.animation = 'none';
      void q.offsetWidth;
      q.style.animation = '';
    },
    het(mo) { $('#xo-het').hidden = !mo; if (mo) { $('#xo-phim').hidden = true; $('#xo-lai').focus({preventScroll: true}); } },
    // phần màn hình bị bảng chuẩn bị che: [bên phải, bên dưới]
    che() { const o = $('#xo-bang>div').getBoundingClientRect(); return innerHeight > innerWidth ? [0, innerHeight - o.top] : [innerWidth - o.left, 0]; }
  };
}
