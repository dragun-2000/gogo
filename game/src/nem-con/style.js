// Khung màn hình của màn ném còn. Phần khung chung (bản đồ nhỏ, máu, xe, bảng chọn) lấy kiểu dáng của PickGunny ở ../shooter/style.js.
import {KIEU as KIEU_CHUNG} from '../shooter/style.js';

export const KIEU = KIEU_CHUNG + `
#bs{--dem:rgba(24,16,10,.62)}
#bs[data-doi=do]{--sang:#ffb04a;--mau:#c8361f}#bs[data-doi=xanh]{--sang:#6fd6ff;--mau:#1d5fae}
#bs-tam i:nth-child(1){left:-18px}#bs-tam i:nth-child(2){left:8px}#bs-tam i:nth-child(3){top:-18px}#bs-tam i:nth-child(4){top:8px}
#nc-luc{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px;opacity:0;transition:opacity .12s}
#nc-luc svg{width:100%;height:100%;transform:rotate(-90deg);overflow:visible}
#nc-luc circle{fill:none;stroke-width:4;stroke:rgba(0,0,0,.4)}
#nc-luc circle+circle{stroke:#fff;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:100}
#nc-luc.day circle+circle{stroke:#ffd23f;stroke-width:6}
#nc-con{position:absolute;right:calc(16px + var(--ar));bottom:calc(16px + var(--ab));padding:9px 14px;border-radius:6px;background:var(--dem);text-align:right;font-weight:700;font-size:16px}
#nc-con>div{display:flex;gap:6px;justify-content:flex-end;margin-top:6px;min-height:16px}
#nc-con i{width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3cf 0 12%,var(--sang) 34%,var(--mau) 80%);box-shadow:0 0 0 1px rgba(0,0,0,.5)}
#nc-con i.trong{background:rgba(255,255,255,.14)}
#nc-con.lua{outline:2px solid #ffd23f}#nc-con.lua>b{color:#ffd23f}
#nc-chieu{position:absolute;left:50%;bottom:calc(16px + var(--ab));transform:translateX(-50%);display:flex;gap:10px}
.nc-o{position:relative;overflow:hidden;width:78px;height:78px;border-radius:8px;background:rgba(24,16,10,.72);border:2px solid rgba(255,255,255,.28);color:rgba(255,255,255,.55)}
.nc-o.san{border-color:var(--sang);color:#fff;background:linear-gradient(rgba(24,16,10,.45),var(--mau))}
.nc-o svg,#bs-tay button svg{display:block;width:34px;height:34px;margin:9px auto 0;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.nc-o u,#bs-tay button u{position:absolute;inset:0;background:rgba(0,0,0,.55);transform-origin:50% 100%;transform:scaleY(0)}
.nc-o b{position:absolute;inset:8px 0 auto;text-align:center;font-size:27px;font-variant-numeric:tabular-nums;color:#fff}
.nc-o span{position:absolute;inset:auto 0 5px;text-align:center;font-size:13px;font-weight:600;color:#fff}
.nc-o kbd{position:absolute;left:5px;top:3px;font:700 13px/1.2 inherit;color:#ffe9b0}
#bs.ngoi:not(.lai) #nc-chieu{opacity:.35}#bs.lai #nc-chieu,#bs.lai #nc-con,#bs.lai #nc-luc,#bs.xem #nc-chieu,#bs.xem #nc-con,#bs.cam #nc-chieu{display:none}
#bs.ngoi #nc-chieu{bottom:calc(150px + var(--ab))}#bs:not(.cam) button#bs-xe{bottom:calc(112px + var(--ab))}
#bs-tay button{overflow:hidden}
#bs-tay>button[data-n=ban]{background:rgba(179,39,28,.72)}#bs[data-doi=xanh] #bs-tay>button[data-n=ban]{background:rgba(29,95,174,.8)}
#bs-tay button svg{margin:0 auto}
#bs-tay button b{position:absolute;inset:0;display:grid;place-items:center;font-size:22px}
#bs-tay [data-n=bat]{right:calc(48px + var(--ar));bottom:calc(170px + var(--ab))}
#bs-tay [data-n=c0]{right:calc(226px + var(--ar));bottom:calc(28px + var(--ab))}
#bs-tay [data-n=c1]{right:calc(230px + var(--ar));bottom:calc(104px + var(--ab))}
#bs-tay [data-n=c2]{right:calc(130px + var(--ar));bottom:calc(186px + var(--ab))}
#bs-tay button.san{border-color:var(--sang)}
#bs.ngoi #bs-tay :is([data-n=c0],[data-n=c1],[data-n=c2],[data-n=bat]){display:none}
#bs.cam #nc-con{left:calc(138px + var(--al));right:auto;top:calc(8px + var(--at));bottom:auto;text-align:left;padding:5px 10px;font-size:13px}
#bs.cam #nc-con>div{justify-content:flex-start;gap:4px;margin-top:3px}#bs.cam #nc-con i{width:12px;height:12px}
#nc-bai{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:6px 16px;margin:6px 0 12px;padding:0;list-style:none;font-size:14.5px;line-height:1.35}
#nc-bai li{display:flex;gap:9px;align-items:center}#nc-bai svg{flex:none;width:26px;height:26px;fill:none;stroke:var(--vang);stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
`;

const o = n => `<div class="nc-o" data-o="${n}"></div>`, nut = (n, t = '') => `<button data-n="${n}">${t}</button>`;
export const KHUNG = `
<div id="bs-choi" hidden>
<div id="bs-dau"></div><div id="bs-nhan"></div><div id="bs-dich"></div><div id="bs-nhin" hidden></div>
<div id="bs-tren"><div id="bs-so"><b></b><span></span><b></b></div><div id="bs-bo"></div></div><canvas id="bs-map" role="img" aria-label="Bản đồ nhỏ"></canvas><button id="bs-xe" hidden></button><div id="bs-cho" hidden></div>
<div id="bs-tam"><i></i><i></i><i></i><i></i></div><div id="nc-luc"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28"/><circle cx="32" cy="32" r="28" pathLength="100"/></svg></div>
<div id="bs-ai" hidden><b></b><span><u></u></span></div><div id="bs-trung"></div><div id="bs-huong"></div>
<div id="bs-mau"><b></b><div><span><u></u></span><span><u></u></span></div></div><div id="nc-con"><b></b><div></div></div>
<div id="nc-chieu">${['c0', 'c1', 'c2', 'bat'].map(o).join('')}</div>
<div id="bs-tin"></div><div id="bs-bao" role="status"></div><div id="bs-dem"></div>
<div id="bs-tay" hidden><div id="bs-can"><i></i></div>${nut('ban', 'Ném')}${nut('ngam', 'Tụ lực')}${nut('nhay', 'Nhảy')}${nut('bat')}${nut('c0')}${nut('c1')}${nut('c2')}<div id="bs-doi">${nut('nap', 'Lấy còn')}<button data-n="ghe" hidden>Đổi ghế</button></div></div>
<div id="bs-nut2"><button id="bs-dung">Dừng</button></div>
</div>
<div id="bs-menu" class="bs-mh"><div><h2>Đại Chiến Ném Còn</h2>
<p><b>Ngã Ba sinh tử.</b> Hai đội xuất phát ở hai đầu phố, đấu bằng quả còn và chiêu thức. Vòng an toàn thu dần về Ngã Ba, đứng ngoài thì mất máu. Mỗi người chỉ có một mạng, đội nào hết người trước thì thua. Ô tô đậu sẵn, lại gần là lái được.</p>
<h3>Bạn vào đội nào</h3><div class="bs-hang phe" id="bs-phe">
<button data-doi="1">Đội Xanh<small>Ném nhanh, giỏi đỡ đòn và che chở đồng đội.</small></button>
<button data-doi="0">Đội Đỏ<small>Ném đau, giỏi phá chỗ nấp và đánh cả vùng.</small></button></div>
<ul id="nc-bai"></ul>
<h3>Máy đấu ở mức nào</h3><div class="bs-hang" id="bs-muc"><button data-muc="de">Dễ</button><button data-muc="vua">Vừa</button><button data-muc="kho">Khó</button></div>
<h3>Góc nhìn</h3><div class="bs-hang"><button data-goc="mat">Nhập vai</button><button data-goc="vai">Nhìn từ sau vai</button></div>
<h3>Đồ họa</h3><div class="bs-hang"><button data-dh="tu">Tự động</button><button data-dh="nhe">Nhẹ</button><button data-dh="vua">Vừa</button><button data-dh="dep">Đẹp</button></div>
<h3>Điều khiển</h3><p id="bs-cach"></p>
<div class="bs-hang cuoi"><button id="bs-vao" class="to">Vào trận với máy</button><button id="bs-ra">Về game chính</button></div></div></div>
<div id="bs-nghi" class="bs-mh" hidden><div><h2>Đang tạm dừng</h2><h3>Độ nhạy khi xoay nhìn</h3><p><input id="bs-nhay" type="range" min="3" max="25" style="width:100%" aria-label="Độ nhạy khi xoay nhìn"></p>
<div class="bs-hang" style="margin-bottom:10px"><button data-goc="mat">Nhập vai</button><button data-goc="vai">Sau vai</button></div>
<div class="bs-hang"><button id="bs-tiep" class="to">Chơi tiếp</button><button id="bs-tieng"></button><button id="bs-tu"></button><button id="bs-thoat">Bỏ trận</button></div></div></div>
<div id="bs-het" class="bs-mh" hidden><div><h2></h2><p></p><table></table><div class="bs-hang"><button id="bs-lai" class="to">Đấu lại</button><button id="bs-chon">Đổi đội, đổi mức</button></div></div></div>
<div id="bs-doc">Xoay ngang điện thoại để chơi</div>`;
