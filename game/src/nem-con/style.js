// Khung màn hình của ném còn. Phần chung (bản đồ nhỏ, máu, xe, màn vào chơi, cài đặt) lấy của đấu súng ở ../shooter/style.js.
import {KIEU as KIEU_CHUNG, MAN_PHU, bangPhim, manChao, nutTay, thanhSo} from '../shooter/style.js';
import {hinh} from '../shooter/icons.js';
import {hinhChieu} from './hud.js';
import {matThu} from './zodiac.js';
import {khungSanh} from '../shooter/lobby.js';
import {ANH, CHAN_DUNG} from '../ui/zodiac/index.js';

export const KIEU = KIEU_CHUNG + `
#bs{--d0:#ff7a4d;--d1:#5cb4ff}
#bs[data-doi=do]{--sang:#ffb04a;--mau:#c8361f}#bs[data-doi=xanh]{--sang:#6fd6ff;--mau:#1d5fae}
#bs-tam i:nth-child(1){left:-18px}#bs-tam i:nth-child(2){left:9px}#bs-tam i:nth-child(3){top:-18px}#bs-tam i:nth-child(4){top:9px}
/* thanh lực: chia mười vạch, vạch trắng là lực của lần ném trước */
#nc-luc{position:absolute;left:50%;top:70%;width:min(300px,34vw);height:18px;transform:translateX(-50%);border-radius:6px;border:2px solid rgba(0,0,0,.55);overflow:hidden;opacity:0;background:rgba(13,17,24,.72);transition:opacity .12s}
#nc-luc u{position:absolute;inset:0;transform-origin:0 0;transform:scaleX(0);background:linear-gradient(90deg,#ffe45c,#ff9a2e 60%,#ff3a28)}
#nc-luc::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 calc(10% - 1.5px),rgba(0,0,0,.45) 0 10%)}
#nc-luc i{position:absolute;z-index:1;top:0;bottom:0;width:4px;margin-left:-2px;background:#fff;box-shadow:0 0 0 1px #000}
#nc-luc.day{border-color:var(--nhan)}
#nc-goc{position:absolute;left:50%;top:calc(70% + 23px);transform:translateX(-50%);font:700 17px/1.2 var(--day);white-space:nowrap;opacity:0}#bs.cam #nc-goc{font-size:14px;top:calc(70% - 20px)}
#nc-con{position:absolute;right:calc(16px + var(--ar));bottom:calc(16px + var(--ab));padding:12px 14px;border-radius:12px;background:var(--nen);overflow:hidden}
#nc-con>div{display:flex;gap:4px}
#nc-con i{width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3cf 0 12%,var(--sang) 34%,var(--mau) 80%);box-shadow:0 0 0 1px rgba(0,0,0,.5)}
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
.nc-o:not(.san)>.ic,#bs-tay :is([data-n=c0],[data-n=c1],[data-n=c2]):not(.san)>.ic{opacity:.3}
#bs.ngoi:not(.lai) #nc-chieu{opacity:.35}#bs.lai #nc-chieu,#bs.lai #nc-con,#bs.lai #nc-luc,#bs.xem #nc-chieu,#bs.xem #nc-con,#bs.cam #nc-chieu{display:none}
#bs.ngoi #nc-chieu{bottom:calc(150px + var(--ab))}#bs:not(.cam) button#bs-xe{bottom:calc(108px + var(--ab))}#bs.ngoi:not(.cam) button#bs-xe{bottom:calc(88px + var(--ab))}
#bs-phim{bottom:calc(112px + var(--ab))}
#bs #bs-tay>button{overflow:hidden}
#bs[data-doi=xanh] #bs-tay>[data-n=ban]{background:rgba(29,95,174,.85)}
#bs-tay>button b{position:absolute;inset:0;height:auto;border-radius:0;background:none;color:#fff;display:grid;place-items:center;font:700 23px/1 var(--day)}
#bs #bs-tay [data-n=c0]{right:calc(226px + var(--ar));bottom:calc(28px + var(--ab))}
#bs #bs-tay [data-n=c1]{right:calc(230px + var(--ar));bottom:calc(104px + var(--ab))}
#bs #bs-tay [data-n=c2]{right:calc(58px + var(--ar));bottom:calc(172px + var(--ab))}
#bs #bs-tay button.san:not(.an){border-color:var(--sang);background:linear-gradient(rgba(13,17,24,.45),var(--mau))}
#bs.ngoi #bs-tay :is([data-n=c0],[data-n=c1],[data-n=c2]){display:none}
#bs.cam #nc-con{left:calc(138px + var(--al));right:auto;top:calc(12px + var(--at));bottom:auto;padding:8px 10px}
#bs.cam #nc-con>div{gap:3px}#bs.cam #nc-con i{width:11px;height:11px}
#bs #bs-tay [data-n=do]{right:calc(144px + var(--ar));bottom:calc(186px + var(--ab))}
#bs.ngoi #bs-tay [data-n=do]{display:none}#bs #bs-tay [data-n=do]:not(.san){opacity:.4}
.nc-o[data-o=c2].san,#bs #bs-tay [data-n=c2].san{box-shadow:0 0 0 2px var(--nhan),0 0 20px rgba(255,210,63,.6)}
.nc-o[data-o=c2] b{font-size:22px;top:14px}#bs-tay [data-n=c2] b{font-size:17px}
#nc-gio{display:flex;align-items:center;gap:7px;padding:3px 11px;border-radius:10px;background:var(--nen);font-weight:700;font-size:14px}
#nc-gio svg{width:20px;height:20px}#nc-gio.ta{color:#7dff9a}#nc-gio.dich{color:#ff8a78}
#bs.cam #nc-gio{font-size:12px;padding:2px 8px}#bs.cam #nc-gio svg{width:16px;height:16px}
#bs.cam #bs-nut2{flex-direction:column-reverse}
.nc-dich{position:absolute;left:0;top:0;width:13px;height:10px;background:#ff3b2b;clip-path:polygon(0 0,100% 0,50% 100%);filter:drop-shadow(0 0 1px #000)}
#bs #bs-tay [data-n=kieu]{right:calc(138px + var(--ar));bottom:calc(96px + var(--ab));width:76px;height:76px;align-content:center;gap:2px}#bs.lai [data-n=kieu]{display:none!important}
#bs #bs-tay [data-n=kieu] .ic{width:30px;height:30px}#bs-tay [data-n=kieu] small{font:700 11px/1.1 var(--day);white-space:nowrap}
#bs #bs-tay [data-n=kieu].bat{background:var(--nhan);color:#1a1405}
#bs #nc-kieu{position:absolute;right:calc(16px + var(--ar));bottom:calc(66px + var(--ab));display:flex;align-items:center;gap:9px;min-height:40px;padding:6px 12px;border:0;border-radius:12px;background:var(--nen);color:#fff;font:700 15px/1 var(--day)}#nc-kieu small{font-size:15px}#bs #nc-kieu .ic{width:22px;height:22px}#bs #nc-kieu.bat{background:var(--nhan);color:#1a1405}#bs #nc-kieu.bat kbd{color:#1a1405;border-color:#1a1405;background:none}#bs.cam #nc-kieu,#bs.lai #nc-kieu{display:none}
/* mặt thú con giáp: màu sáng trên nền tối của chính con đó */
.cg{fill:var(--c);flex:none}.cg .n{fill:var(--t)}
.nc-o.chieu .cg,#bs-tay button.chieu .cg{position:absolute;right:3px;top:3px;width:22px;height:22px}
.nc-o.chieu,#bs #bs-tay button.chieu{border-color:color-mix(in srgb,var(--cg) 45%,transparent)}
.nc-o.chieu.san,#bs #bs-tay button.chieu.san:not(.an){border-color:var(--cg);background:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--cg) 62%,var(--cg2)),var(--cg2) 78%)}
.nc-o.chieu:not(.san) .cg,#bs-tay button.chieu:not(.san) .cg{opacity:.45}
#bs-tay button.chieu .cg{right:50%;top:-1px;width:19px;height:19px;translate:50% 0}
/* chiêu lớn: mặt thú to làm nền sau hình chiêu */
.nc-o[data-o=c2] .cg,#bs-tay [data-n=c2].chieu .cg{inset:3px;width:auto;height:auto;translate:0 0;opacity:.16}.nc-o[data-o=c2].san .cg,#bs-tay [data-n=c2].chieu.san .cg{opacity:.38}
.nc-o.chieu.san,#bs-tay button.chieu.san{--sang:var(--cg)}
/* thẻ ai vừa ra chiêu */
/* mọi lời báo xếp một cột nhỏ ở góc phải trên, chừa trống giữa màn hình lúc giao tranh */
#nc-tin{position:absolute;right:calc(14px + var(--ar));top:calc(62px + var(--at));display:grid;justify-items:end;gap:3px;max-width:min(240px,30vw);pointer-events:none}
#bs #nc-tin>*{position:static;transform:none}#bs #bs-tin,#nc-ai{display:grid;justify-items:end;gap:3px}#bs #bs-tin{font-size:12px}#bs #bs-tin p{padding:2px 7px;gap:5px}#bs #bs-tin p:nth-last-child(n+4){display:none}
#bs #bs-bao{width:auto;text-align:right;font-size:15px;line-height:1.2}#bs #bs-ha{font-size:13px;padding:2px 9px 2px 5px;gap:5px;border-radius:9px}#bs #bs-ha:not(.hien){display:none}#bs #bs-ha .ic{width:17px;height:17px}
#nc-ai p{display:flex;align-items:center;gap:7px;margin:0;padding:2px 9px 2px 3px;border-radius:14px;background:rgba(13,17,24,.84);border:2px solid var(--d0);font-size:12px;line-height:1.1;white-space:nowrap;animation:nc-the .22s ease-out}
#nc-ai p[data-d="1"]{border-color:var(--d1)}#nc-ai .cg{width:20px;height:20px}#nc-ai b{font-weight:600}#nc-ai span{font:700 14px/1.1 var(--day);color:var(--c)}
#nc-ai p.trung{background:rgba(120,16,12,.92)}@keyframes nc-the{from{opacity:0;scale:.8}}
#bs.cam #nc-tin{right:calc(62px + var(--ar));top:calc(8px + var(--at));max-width:26vw}#bs.cam #nc-ai p{font-size:11px;border-width:1.500px}#bs.cam #nc-ai .cg{width:16px;height:16px}#bs.cam #nc-ai span{font-size:12px}#bs.cam #bs-bao{font-size:13px}#bs.cam #bs-tin{font-size:11px}#bs.cam #bs-tin p:nth-last-child(n+3){display:none}
.bs-ten .cg{width:17px;height:17px;margin-right:4px;vertical-align:-4px}
#bs-ai i{display:block;position:absolute;right:calc(100% + 6px);top:-1px}#bs-ai i .cg{width:28px;height:28px}
#bs #bs-phe{translate:12vw 0}#bs #nc-the{display:flex;gap:14px;width:auto;max-width:min(460px,40vw);border-color:var(--c,var(--net))}#nc-the>div{min-width:0}#nc-the>img{width:clamp(96px,13vw,170px);align-self:stretch;min-height:0;object-fit:cover;object-position:50% 20%;border-radius:10px;border:2px solid var(--c)}#nc-the p{margin:5px 0 clamp(5px,1.2vh,10px);font-size:13px;color:#c3ccd9}#bs #nc-the li .ic{background:var(--t);color:var(--c)}#bs #nc-the li:last-child .ic{background:var(--c);color:var(--t)}
#bs #nc-nv button{position:relative}#nc-nv img{width:clamp(38px,6.2vw,76px);height:clamp(38px,6.2vw,76px);border-radius:10px}#nc-nv .cg{position:absolute;right:5px;top:5px;width:clamp(15px,2vw,24px);height:clamp(15px,2vw,24px);padding:2px;border-radius:50%;background:#15131c;--t:#15131c}
/* màn vào chơi: hai nửa màn là hai đội, dải dưới là tám nhân vật, thẻ bên trái là chiêu của người đang chọn */
#bs #bs-phe>button{align-items:flex-start;justify-content:flex-end;padding:calc(clamp(58px,13vh,104px) + var(--at)) 8px 0}#bs #bs-phe>button:last-child{justify-content:flex-start}
.bs-the{width:auto;padding:8px 16px}#bs-phe [aria-pressed=true] .bs-the{translate:0 0}
#nc-the{position:absolute;left:calc(clamp(14px,3vw,40px) + var(--al));top:calc(clamp(58px,13vh,104px) + var(--at));width:min(300px,31vw);padding:clamp(8px,1.8vh,16px);border-radius:16px;background:rgba(13,17,24,.78);border:2px solid var(--net)}
#nc-the h2{margin:0;font:700 clamp(20px,2.6vw,30px)/1 var(--day)}#nc-the h2 small{margin-left:8px;font:600 14px/1 var(--chu);color:var(--nhan)}
#nc-the>p{margin:5px 0 clamp(5px,1.2vh,10px);font-size:13px;color:#c3ccd9}
#nc-the ul{display:grid;gap:clamp(4px,1vh,10px);margin:0;padding:0;list-style:none}
#nc-the li{display:grid;grid-template-columns:36px 1fr;gap:10px;align-items:center;font-weight:700;font-size:14.500px;line-height:1.15}
#bs #nc-the li .ic{width:36px;height:36px;padding:7px;border-radius:10px;background:rgba(255,255,255,.12)}#bs #nc-the li:last-child .ic{background:var(--nhan);color:#1a1405}
#nc-the li small{display:block;margin-top:2px;font-size:12.500px;font-weight:500;color:#c3ccd9}
#nc-nv{position:absolute;left:0;right:0;bottom:calc(clamp(74px,13.500vh,106px) + var(--ab));display:flex;justify-content:center;gap:clamp(3px,.6vw,8px);pointer-events:none}
#bs #nc-nv button{display:grid;justify-items:center;gap:2px;width:clamp(58px,7.300vw,108px);padding:6px 2px;border:2px solid var(--net);background:rgba(13,17,24,.82);font-size:clamp(13px,1.300vw,16px);font-weight:700;line-height:1.1}
#nc-nv small{font-size:clamp(10.500px,1vw,12.500px);font-weight:500;color:#c3ccd9}
#bs #nc-nv [aria-pressed=true]{background:#fff;border-color:var(--nhan);color:#10151e}#nc-nv [aria-pressed=true] small{color:#3c4656}
/* phòng chờ qua mạng: 12 con giáp, con nào có người chọn thì mờ đi và ghi tên người đó */
#nc-chon{display:grid;grid-template-columns:repeat(12,1fr);gap:5px;margin:10px 0}
#bs #nc-chon button{display:grid;justify-items:center;gap:1px;min-width:0;padding:4px 1px;border:2px solid var(--net);font-size:14px;font-weight:700;line-height:1.15}
#nc-chon img{width:100%;max-width:50px;aspect-ratio:1;object-fit:cover;border-radius:8px}
#nc-chon small{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;font-weight:500;color:var(--mo)}#nc-chon small:empty{display:none}
#nc-chon button:disabled:not([aria-pressed=true]) img{filter:grayscale(1)}
#bs #nc-chon [aria-pressed=true]{background:#fff;border-color:var(--nhan);color:#10151e;opacity:1}#nc-chon [aria-pressed=true] small{color:#3c4656}
#bs-doi2 li img{width:26px;height:26px;object-fit:cover;border-radius:7px;flex:none}#bs-doi2 li{min-height:32px;padding-top:2px;padding-bottom:2px;flex-wrap:nowrap}#bs #bs-doi2 li em{flex:none}
@media(max-width:620px){#nc-chon{grid-template-columns:repeat(6,1fr)}}
@media(orientation:landscape) and (max-height:480px){#nc-chon{margin-top:6px;gap:3px}#nc-chon img{max-width:36px}#nc-chon small{display:none}#bs-doi2 li img{width:26px;height:26px}#bs-doi2 li{min-height:30px}}
@media(max-height:480px){#nc-nv small{display:none}#bs #nc-the{gap:9px;max-width:38vw}#nc-the>img{width:92px}#nc-the{padding:8px 10px}#nc-the li{grid-template-columns:26px 1fr;gap:8px;font-size:13px}#bs #nc-the li .ic{width:26px;height:26px;padding:4px;border-radius:7px}#nc-the li small{font-size:11.500px;margin-top:0}#nc-the>div>p,#nc-the>p{margin:2px 0 4px;font-size:11.500px}#nc-the h2{font-size:19px}#nc-the ul{gap:3px}#nc-the li small{white-space:nowrap}#bs #nc-the{padding:6px 10px;top:calc(50px + var(--at))}#bs #nc-nv button{min-height:44px;padding:3px 2px}}
`;

const o = n => `<div class="nc-o" data-o="${n}"></div>`, nut = (n, h, t) => nutTay(n, 'c-' + h, t);
const PHIM = bangPhim([['W A S D', 'Đi'], ['trai', 'Giữ: ném'], ['E', 'Câu xa, ném thẳng'], ['phai', 'Giữ: ngắm bổng'], ['1 2 3', 'Giữ lấy lực, thả: chiêu'], ['G', 'Đồ nghề'], ['Shift', 'Đi bộ'], ['Space', 'Nhảy'], ['C', 'Ngồi trốn'], ['F', 'Lên xe'], ['Q', 'Đổi ghế'], ['V', 'Nhập vai, sau vai'], ['M', 'Bản đồ']]);
const PHIM_NHANH = bangPhim([['W A S D', 'Đi'], ['trai', 'Giữ: ném'], ['E', 'Câu xa, ném thẳng'], ['1 2 3', 'Chiêu'], ['G', 'Đồ nghề']]);
// thẻ của một nhân vật ở màn vào chơi
export const theNhanVat = v => `<img src="${ANH[v.giap]}" alt=""><div><h2>${v.n}<small>${v.vai}</small></h2><p>${v.mau} máu, sát thương ${v.con.st}, ném xa ${v.con.xa} m</p><ul>${v.chieu.map(c => `<li>${hinhChieu(c.k)}<span>${c.n}<small>${c.ta}</small></span></li>`).join('')}</ul></div>`;
export const khungMan = NV => {
  return `
<div id="bs-choi" hidden>
<div id="bs-dau"></div><div id="bs-nhan"></div><div id="bs-dich"></div><div id="bs-nhin" hidden></div>
<div id="bs-tren"><div id="bs-so"><b></b><span></span><b></b></div><div id="nc-gio"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V4M5.500 10.500L12 4l6.500 6.500"/></svg><span></span></div><div id="bs-bo" hidden></div></div><canvas id="bs-map" role="img" aria-label="Bản đồ nhỏ"></canvas><button id="bs-xe" hidden></button><div id="bs-cho" hidden></div>
<div id="bs-tam"><i></i><i></i><i></i><i></i></div><div id="nc-luc"><u></u><i></i></div><div id="nc-goc"></div>
<div id="bs-ai" hidden><b></b><i></i><span><u></u></span></div><div id="bs-trung"></div><div id="bs-diem"></div><div id="bs-huong"></div>
<div id="bs-mau">${hinh('tim')}<b></b><div><span><u></u></span><span><u></u></span></div></div><div id="nc-con" role="img"><div></div><u></u></div><button id="nc-kieu"></button>
<div id="nc-chieu">${['c0', 'c1', 'c2', 'do'].map(o).join('')}</div>
<div id="nc-tin"><div id="bs-tin"></div><div id="nc-ai"></div><div id="bs-ha"></div><div id="bs-bao" role="status"></div></div><div id="bs-dem"></div><div id="bs-phim" hidden>${PHIM_NHANH}</div>
<div id="bs-tay" hidden><div id="bs-can"><i></i></div>${nut('ban', 'con', 'Ném')}<button data-n="kieu"></button>${nutTay('nhay', 'nhay', 'Nhảy')}${nutTay('cui', 'cui', 'Ngồi')}<button data-n="c0"></button><button data-n="c1"></button><button data-n="c2"></button><button data-n="do"></button><div id="bs-doi"><button data-n="ghe" aria-label="Đổi ghế" hidden>${hinh('ghe')}</button></div></div>
<div id="bs-nut2"><button id="nc-mat"></button><button id="bs-dung" aria-label="Dừng">${hinh('dung')}</button></div>
</div>
${manChao('Loạn 12 <b>Linh Thú</b>', [{d: 1, ten: 'Đội Xanh', than: ''}, {d: 0, ten: 'Đội Đỏ', than: ''}], `<button id="bs-mang" class="bs-lon" hidden>${hinh('nhom')}Chơi đội qua mạng</button>`).replace('<header>', `<div id="nc-the"></div><div id="nc-nv" role="group" aria-label="Chọn nhân vật">${Object.entries(NV).map(([k, v]) => `<button data-nv="${k}"><img src="${CHAN_DUNG[v.giap]}" alt="">${matThu(v.giap)}${v.n}<small>${v.vai}</small></button>`).join('')}</div><header>`)}
${MAN_PHU(PHIM)}${khungSanh({nhanh: 'Vào phòng nhanh', them: `<div id="nc-chon" role="group" aria-label="Chọn con giáp">${Object.entries(NV).map(([k, v]) => `<button data-giap="${k}"><img src="${CHAN_DUNG[v.giap]}" alt=""><b>${v.n}</b><small></small></button>`).join('')}</div>`})}`;
};
