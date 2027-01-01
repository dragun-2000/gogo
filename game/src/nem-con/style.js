// Khung màn hình của ném còn. Phần chung (bản đồ nhỏ, máu, xe, màn vào chơi, cài đặt) lấy của đấu súng ở ../shooter/style.js.
import {KIEU as KIEU_CHUNG, MAN_PHU, bangPhim, manChao, nutTay, thanhSo} from '../shooter/style.js';
import {hinh} from '../shooter/icons.js';
import {hinhChieu} from './hud.js';

export const KIEU = KIEU_CHUNG + `
#bs{--d0:#ff7a4d;--d1:#5cb4ff}
#bs[data-doi=do]{--sang:#ffb04a;--mau:#c8361f}#bs[data-doi=xanh]{--sang:#6fd6ff;--mau:#1d5fae}
#bs-tam i:nth-child(1){left:-18px}#bs-tam i:nth-child(2){left:9px}#bs-tam i:nth-child(3){top:-18px}#bs-tam i:nth-child(4){top:9px}
#nc-luc{position:absolute;left:50%;top:50%;width:72px;height:72px;margin:-36px;opacity:0;transition:opacity .12s}
#nc-luc svg{width:100%;height:100%;transform:rotate(-90deg);overflow:visible}
#nc-luc circle{fill:none;stroke-width:5;stroke:rgba(0,0,0,.4)}
#nc-luc circle+circle{stroke:#fff;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:100}
#nc-luc.day circle+circle{stroke:var(--nhan);stroke-width:7}#nc-luc.day{animation:nc-day .3s infinite alternate}@keyframes nc-day{to{scale:1.1}}
#nc-con{position:absolute;right:calc(16px + var(--ar));bottom:calc(16px + var(--ab));padding:12px 14px;border-radius:12px;background:var(--nen);overflow:hidden}
#nc-con>div{display:flex;gap:6px}
#nc-con i{width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3cf 0 12%,var(--sang) 34%,var(--mau) 80%);box-shadow:0 0 0 1px rgba(0,0,0,.5)}
#nc-con i.trong{background:rgba(255,255,255,.14)}
#nc-con u{position:absolute;left:0;right:0;bottom:0;height:4px;background:var(--nhan);transform-origin:0 0;transform:scaleX(0)}
#nc-con.lua{box-shadow:0 0 0 2px var(--nhan),0 0 18px rgba(255,210,63,.55)}#nc-con.lua i:not(.trong){background:radial-gradient(circle at 35% 30%,#fff,#ffd23f 45%,#e08a00)}
#nc-chieu{position:absolute;left:50%;bottom:calc(16px + var(--ab));transform:translateX(-50%);display:flex;gap:9px}
.nc-o{position:relative;overflow:hidden;width:76px;height:76px;border-radius:14px;background:var(--nen);border:2px solid var(--net);color:rgba(255,255,255,.5)}
.nc-o.san{border-color:var(--sang);color:#fff;background:linear-gradient(rgba(13,17,24,.35),var(--mau))}
#bs .nc-o>.ic{display:block;width:34px;height:34px;margin:11px auto 0}
.nc-o u,#bs-tay button u{position:absolute;inset:0;background:rgba(0,0,0,.55);transform-origin:50% 100%;transform:scaleY(0)}
.nc-o b{position:absolute;inset:10px 0 auto;text-align:center;font:700 30px/1.1 var(--day);color:#fff}
.nc-o span{position:absolute;inset:auto 0 6px;text-align:center;font-size:12.500px;line-height:1;font-weight:600;color:#fff}
#bs .nc-o kbd{position:absolute;left:4px;top:4px;min-width:17px;height:17px;padding:0 3px;border-width:1px;border-radius:5px;font-size:11px;background:rgba(0,0,0,.45)}
.vua{animation:nc-vua .45s ease-out}@keyframes nc-vua{0%{scale:1}35%{scale:1.16;box-shadow:0 0 22px var(--sang)}100%{scale:1}}
.nc-o:not(.san)>.ic,#bs-tay :is([data-n=c0],[data-n=c1],[data-n=c2],[data-n=bat]):not(.san)>.ic{opacity:.3}
#bs.ngoi:not(.lai) #nc-chieu{opacity:.35}#bs.lai #nc-chieu,#bs.lai #nc-con,#bs.lai #nc-luc,#bs.xem #nc-chieu,#bs.xem #nc-con,#bs.cam #nc-chieu{display:none}
#bs.ngoi #nc-chieu{bottom:calc(150px + var(--ab))}#bs:not(.cam) button#bs-xe{bottom:calc(108px + var(--ab))}#bs.ngoi:not(.cam) button#bs-xe{bottom:calc(88px + var(--ab))}
#bs-phim{bottom:calc(112px + var(--ab))}
#bs #bs-tay>button{overflow:hidden}
#bs[data-doi=xanh] #bs-tay>[data-n=ban]{background:rgba(29,95,174,.85)}
#bs-tay button b{position:absolute;inset:0;display:grid;place-items:center;font:700 23px/1 var(--day)}
#bs #bs-tay [data-n=bat]{right:calc(48px + var(--ar));bottom:calc(170px + var(--ab))}
#bs #bs-tay [data-n=c0]{right:calc(226px + var(--ar));bottom:calc(28px + var(--ab))}
#bs #bs-tay [data-n=c1]{right:calc(230px + var(--ar));bottom:calc(104px + var(--ab))}
#bs #bs-tay [data-n=c2]{right:calc(130px + var(--ar));bottom:calc(186px + var(--ab))}
#bs #bs-tay button.san:not(.an){border-color:var(--sang);background:linear-gradient(rgba(13,17,24,.45),var(--mau))}
#bs.ngoi #bs-tay :is([data-n=c0],[data-n=c1],[data-n=c2],[data-n=bat]){display:none}
#bs.cam #nc-con{left:calc(138px + var(--al));right:auto;top:calc(12px + var(--at));bottom:auto;padding:8px 10px}
#bs.cam #nc-con>div{gap:4px}#bs.cam #nc-con i{width:14px;height:14px}
.bs-the{width:min(286px,25vw)}
#bs .nc-ba{gap:clamp(4px,1vh,9px);margin-top:clamp(1px,.6vh,5px);padding-top:clamp(5px,1.1vh,10px);border-top:1px solid var(--net)}
#bs .nc-ba li{grid-template-columns:38px 1fr;gap:10px;font-weight:700;font-size:14.500px;line-height:1.15;color:#fff}
#bs .nc-ba li .ic{width:36px;height:36px;padding:7px;border-radius:10px;background:rgba(255,255,255,.1)}
#bs .nc-ba small{display:block;margin-top:2px;font-size:12.500px;font-weight:500;color:#c3ccd9}
@media(max-height:480px){#bs .nc-ba{grid-template-columns:repeat(3,1fr);gap:6px;padding-top:6px}#bs .nc-ba li{grid-template-columns:1fr;justify-items:center;gap:3px;font-size:11.500px;text-align:center}#bs .nc-ba li span{display:block}#bs .nc-ba small{display:none}#bs .nc-ba li .ic{width:32px;height:32px;padding:6px}.bs-the{width:min(246px,28vw)}}
`;

const o = n => `<div class="nc-o" data-o="${n}"></div>`, nut = (n, h, t) => nutTay(n, 'c-' + h, t);
const PHIM = bangPhim([['W A S D', 'Đi'], ['trai', 'Ném'], ['phai', 'Giữ: tụ lực'], ['1 2 3', 'Chiêu'], ['E', 'Bắt còn'], ['R', 'Lấy còn'], ['Shift', 'Đi bộ'], ['Space', 'Nhảy'], ['C', 'Núp'], ['F', 'Lên xe'], ['Q', 'Đổi ghế'], ['M', 'Bản đồ']]);
const PHIM_NHANH = bangPhim([['W A S D', 'Đi'], ['trai', 'Ném'], ['phai', 'Giữ: tụ lực'], ['1 2 3', 'Chiêu'], ['E', 'Bắt còn']]);
// CON, CHIEU: số liệu hai đội từ rules.js
export const khungMan = (CON, CHIEU) => {
  const the = k => { const s = CON[k]; return `${thanhSo([['soc', 'Sức ném', s.st / 32], ['nhanh', 'Tốc độ', (.38 / s.nhip) * .95]])}<ul class="nc-ba">${CHIEU[k].map(c => `<li>${hinhChieu(c.k)}<span>${c.n}<small>${c.ta}</small></span></li>`).join('')}</ul>`; };
  return `
<div id="bs-choi" hidden>
<div id="bs-dau"></div><div id="bs-nhan"></div><div id="bs-dich"></div><div id="bs-nhin" hidden></div>
<div id="bs-tren"><div id="bs-so"><b></b><span></span><b></b></div><div id="bs-bo" hidden></div></div><canvas id="bs-map" role="img" aria-label="Bản đồ nhỏ"></canvas><button id="bs-xe" hidden></button><div id="bs-cho" hidden></div>
<div id="bs-tam"><i></i><i></i><i></i><i></i></div><div id="nc-luc"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28"/><circle cx="32" cy="32" r="28" pathLength="100"/></svg></div>
<div id="bs-ai" hidden><b></b><span><u></u></span></div><div id="bs-trung"></div><div id="bs-diem"></div><div id="bs-huong"></div>
<div id="bs-mau">${hinh('tim')}<b></b><div><span><u></u></span><span><u></u></span></div></div><div id="nc-con" role="img"><div></div><u></u></div>
<div id="nc-chieu">${['c0', 'c1', 'c2', 'bat'].map(o).join('')}</div>
<div id="bs-tin"></div><div id="bs-bao" role="status"></div><div id="bs-ha"></div><div id="bs-dem"></div><div id="bs-phim" hidden>${PHIM_NHANH}</div>
<div id="bs-tay" hidden><div id="bs-can"><i></i></div>${nut('ban', 'con', 'Ném')}${nut('ngam', 'luc', 'Tụ lực')}${nutTay('nhay', 'nhay', 'Nhảy')}<button data-n="bat"></button><button data-n="c0"></button><button data-n="c1"></button><button data-n="c2"></button><div id="bs-doi">${nutTay('nap', 'nap', 'Lấy còn')}<button data-n="ghe" aria-label="Đổi ghế" hidden>${hinh('ghe')}</button></div></div>
<div id="bs-nut2"><button id="bs-dung" aria-label="Dừng">${hinh('dung')}</button></div>
</div>
${manChao('Đại Chiến <b>Ném Còn</b>', [{d: 1, ten: 'Đội Xanh', than: the('xanh')}, {d: 0, ten: 'Đội Đỏ', than: the('do')}])}
${MAN_PHU(PHIM)}`;
};
