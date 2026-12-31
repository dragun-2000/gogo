// Kiểu dáng của chế độ bắn súng. Nạp từ mã để không đụng tới style.css chung.
export const KIEU = `
body.bs>*:not(canvas):not(#tai):not(#bs){display:none!important}
body.bs{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
body.bs.choi>canvas{cursor:none}
#bs{position:fixed;inset:0;z-index:5;pointer-events:none;font-size:15px;color:#fff;--d0:#ff7a3d;--d1:#5aa0ff;text-shadow:0 1px 3px #000}
#bs [hidden]{display:none!important}
#bs button{pointer-events:auto;text-shadow:none}
#bs-tren{position:absolute;left:50%;top:calc(8px + var(--at));transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px}
#bs-so{display:flex;gap:16px;align-items:baseline;padding:5px 14px;border-radius:6px;background:var(--dem);font-weight:700;font-size:20px;font-variant-numeric:tabular-nums}
#bs-so b:first-child{color:var(--d0)}#bs-so b:last-child{color:var(--d1)}
#bs-bo{padding:2px 10px;border-radius:4px;font-size:14px;font-weight:600;background:var(--dem)}
#bs-bo.ngoai{background:#b5261a}
#bs-map{position:absolute;left:calc(14px + var(--al));top:calc(12px + var(--at));width:168px;height:168px;border-radius:8px;border:2px solid rgba(255,255,255,.55);pointer-events:auto;cursor:pointer;z-index:2}
#bs-map.to{left:50%;top:50%;transform:translate(-50%,-50%);width:min(86vh,86vw);height:min(86vh,86vw)}
#bs button#bs-xe{position:absolute;left:50%;bottom:calc(92px + var(--ab));transform:translateX(-50%);min-height:44px;padding:6px 18px;font-weight:700;background:rgba(20,14,10,.72);color:#fff;border:1px solid rgba(255,255,255,.6)}
#bs-cho{position:absolute;left:50%;bottom:calc(20px + var(--ab));transform:translateX(-50%);display:flex;align-items:center;gap:12px;padding:8px 14px;border-radius:6px;background:var(--dem);font-weight:700;font-size:17px;white-space:nowrap}
#bs-cho b{font-size:26px;font-variant-numeric:tabular-nums}
#bs-cho span{display:block;width:110px;height:8px;border-radius:4px;overflow:hidden;background:#3a3029}
#bs-cho u{display:block;height:100%;background:#f0c24a;transform-origin:0 0}
#bs-bao{position:absolute;left:50%;top:22%;transform:translateX(-50%);width:min(90vw,640px);text-align:center;font-weight:700;font-size:clamp(20px,3.4vw,34px);transition:opacity .3s}
#bs-dem{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font:700 90px/1 var(--tua)}
#bs-tam{position:absolute;left:50%;top:50%;width:0;height:0}
#bs-tam i{position:absolute;background:#fff;box-shadow:0 0 2px #000}
#bs-tam i:nth-child(-n+2){width:10px;height:2px;top:-1px}#bs-tam i:nth-child(n+3){width:2px;height:10px;left:-1px}
#bs-tam.dich i{background:#ff4b3a}
#bs-ong{position:absolute;inset:0;--r:min(46vh,40vw);background:radial-gradient(circle at 50% 50%,transparent calc(var(--r) - 3px),#050505 var(--r))}
#bs-ong::before,#bs-ong::after{content:"";position:absolute;left:50%;top:50%;background:rgba(0,0,0,.85)}
#bs-ong::before{width:calc(var(--r)*2);height:1.5px;margin:-.75px calc(var(--r)*-1)}
#bs-ong::after{height:calc(var(--r)*2);width:1.5px;margin:calc(var(--r)*-1) -.75px}
#bs-ong i{position:absolute;left:50%;top:50%;width:calc(var(--r)*2);height:calc(var(--r)*2);margin:calc(var(--r)*-1);border-radius:50%;box-shadow:inset 0 0 40px 12px rgba(0,0,0,.7)}
#bs-ong b{position:absolute;left:50%;top:50%;width:9px;height:9px;margin:-4.5px;border-radius:50%;background:#ff3b2b;box-shadow:0 0 6px #ff3b2b}
#bs-ong u{position:absolute;left:50%;top:calc(50% + var(--r)*.12);width:0;height:calc(var(--r)*.6)}
#bs-ong u::before{content:"";position:absolute;left:-9px;top:0;width:18px;height:100%;background:repeating-linear-gradient(rgba(0,0,0,.8) 0 1.5px,transparent 1.5px 20%)}
#bs-ong.dich::before,#bs-ong.dich::after{background:#ff3b2b}
#bs-ong.dich b{width:15px;height:15px;margin:-7.5px}
#bs-ong:not([hidden])~#bs-tam{display:none!important}
#bs-ai{position:absolute;left:50%;top:calc(50% + 34px);transform:translateX(-50%);text-align:center;font-weight:700;font-size:15px;color:#ffb3a8;white-space:nowrap}
#bs-ong:not([hidden])~#bs-ai{top:calc(50% + min(46vh,40vw)*.66);padding:2px 10px;border-radius:4px;background:rgba(0,0,0,.55)}
#bs-ai span{display:block;width:84px;height:5px;margin:3px auto 0;border-radius:3px;overflow:hidden;background:rgba(0,0,0,.6)}
#bs-ai u{display:block;height:100%;background:#ff5540;transform-origin:0 0}
#bs-khoanh i{position:absolute;left:0;top:0;border:2px solid #ff4b3a;border-radius:4px;opacity:.8}
#bs-trung{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px;opacity:0;transform:rotate(45deg);background:linear-gradient(#fff,#fff) 50% 0/3px 8px,linear-gradient(#fff,#fff) 50% 100%/3px 8px,linear-gradient(#fff,#fff) 0 50%/8px 3px,linear-gradient(#fff,#fff) 100% 50%/8px 3px;background-repeat:no-repeat}
#bs-trung.dau{filter:sepia(1) saturate(9) hue-rotate(-40deg)}
#bs-huong{position:absolute;left:50%;top:50%;width:0;height:0;opacity:0}
#bs-huong::before{content:"";position:absolute;left:-34px;top:-128px;width:68px;height:16px;background:#ff3a28;clip-path:polygon(50% 0,100% 100%,50% 62%,0 100%)}
#bs-dau{position:absolute;inset:0;opacity:0;box-shadow:inset 0 0 130px 40px #a00d05}
#bs-loa{position:absolute;inset:0;background:#fff;opacity:0}
#bs-mau{position:absolute;left:calc(16px + var(--al));bottom:calc(16px + var(--ab));display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:6px;background:var(--dem);font-weight:700;font-size:26px;font-variant-numeric:tabular-nums}
#bs-mau span{display:block;width:150px;height:10px;border-radius:5px;overflow:hidden;background:#3a3029}
#bs-mau u{display:block;height:100%;background:#7ed56f;transform-origin:0 0}
#bs-mau.it u{background:#ff5540}
#bs-mau span+span{margin-top:4px;height:6px}#bs-mau span+span u{background:#6fb0ff}
#bs-dan{position:absolute;right:calc(16px + var(--ar));bottom:calc(16px + var(--ab));padding:8px 14px;border-radius:6px;background:var(--dem);text-align:right;line-height:1.25}
#bs-dan b{font-size:32px;font-variant-numeric:tabular-nums}
#bs-dan small{display:block;font-size:14px}
#bs-tin{position:absolute;right:calc(14px + var(--ar));top:calc(58px + var(--at));display:grid;justify-items:end;gap:4px;font-size:14px;font-weight:600}
#bs-tin p{margin:0;padding:3px 9px;border-radius:4px;background:var(--dem)}
#bs-tin p.toi{outline:1px solid #fff}
#bs [data-d="0"]{color:var(--d0)}#bs [data-d="1"]{color:var(--d1)}
#bs-dich{position:absolute;left:0;top:0;text-align:center;font-weight:700;font-size:14px;line-height:1.25;white-space:nowrap}
#bs-dich::before{content:"";display:block;width:12px;height:12px;margin:0 auto 3px;background:#ffe9b0;transform:rotate(45deg);box-shadow:0 0 0 2px rgba(0,0,0,.6)}
.bs-ten{position:absolute;left:0;top:0;font-size:13px;font-weight:700;color:#c9e6ff;white-space:nowrap}
#bs-nut2{position:absolute;right:calc(12px + var(--ar));top:calc(10px + var(--at));display:flex;gap:8px}
#bs-nut2 button{min-height:40px;padding:4px 14px;font-weight:600}
#bs-nhin{position:absolute;inset:0;pointer-events:auto;touch-action:none}
#bs-can{position:absolute;left:calc(34px + var(--al));bottom:calc(30px + var(--ab));width:128px;height:128px;border-radius:50%;border:2px solid rgba(255,255,255,.55);background:rgba(20,14,10,.28)}
#bs-can i{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px;border-radius:50%;background:rgba(255,255,255,.75)}
#bs-tay>button{position:absolute;touch-action:none;border-radius:50%;padding:0;border:2px solid rgba(255,255,255,.7);background:rgba(20,14,10,.42);color:#fff;font-weight:700;font-size:14px;width:62px;height:62px}
#bs-tay button.an{background:rgba(233,196,119,.8);color:#2a1708}
#bs-tay [data-n=ban]{right:calc(34px + var(--ar));bottom:calc(64px + var(--ab));width:92px;height:92px;font-size:19px;background:rgba(179,39,28,.72)}
#bs-tay [data-n=ngam]{right:calc(138px + var(--ar));bottom:calc(96px + var(--ab));width:76px;height:76px;font-size:16px}
#bs-tay [data-n=ngam].bat{background:var(--vang);color:#2a1708}
#bs-tay [data-n=nhay]{right:calc(146px + var(--ar));bottom:calc(20px + var(--ab))}
#bs-tay [data-n=bom]{right:calc(48px + var(--ar));bottom:calc(170px + var(--ab))}
#bs-tay button.het{opacity:.35}
#bs-doi{position:absolute;display:flex;gap:6px;left:calc(138px + var(--al));top:calc(62px + var(--at))}
#bs-doi button{min-height:44px;padding:4px 14px;font-weight:600;touch-action:none;background:rgba(20,14,10,.55)}
#bs.cam #bs-mau{left:50%;bottom:calc(8px + var(--ab));transform:translateX(-50%);font-size:19px;padding:5px 10px}
#bs.cam #bs-mau span{width:92px}
#bs.cam #bs-map:not(.to){width:112px;height:112px}
#bs.cam #bs-xe{bottom:calc(66px + var(--ab))}
#bs.cam #bs-bao{font-size:20px;top:33%}
#bs.cam.ngoi #bs-mau{left:calc(50% - 86px)}#bs.cam #bs-cho{left:calc(50% + 88px);bottom:calc(8px + var(--ab));font-size:14px;padding:4px 10px}#bs.cam #bs-cho b{font-size:19px}
#bs.cam #bs-so{font-size:16px}#bs.cam #bs-bo{font-size:12px}
#bs.lai #bs-tam,#bs.lai [data-n=ban],#bs.lai [data-n=ngam],#bs.lai #bs-dan,#bs.lai [data-n=nap],#bs.ngoi [data-n=nhay],#bs.ngoi [data-n=bom],#bs.xem #bs-tay,#bs.xem #bs-dan,#bs.xem #bs-mau{display:none!important}
#bs.lai [data-n=nhay]{display:block!important}
#bs.cam #bs-dan{left:calc(138px + var(--al));right:auto;top:calc(8px + var(--at));bottom:auto;text-align:left;padding:4px 10px}
#bs.cam #bs-dan b{font-size:22px}#bs.cam #bs-dan small{font-size:12px}#bs.cam #bs-dan small:last-child{display:none}
#bs.cam #bs-tin{font-size:12px}
.bs-mh{position:absolute;inset:0;overflow:auto;pointer-events:auto;display:grid;padding:calc(14px + var(--at)) calc(14px + var(--ar)) calc(14px + var(--ab)) calc(14px + var(--al));background:rgba(20,12,8,.5);text-shadow:none}
.bs-mh>div{margin:auto;width:min(720px,100%);padding:clamp(14px,2.6vw,28px);border:1px solid var(--vien);border-radius:8px;background:rgba(27,17,12,.94)}
.bs-mh h2{margin:0 0 6px;font:700 clamp(28px,4.4vw,44px)/1.1 var(--tua);color:var(--vang)}
.bs-mh p{margin:0 0 12px;font-size:16px;line-height:1.5}
.bs-mh h3{margin:14px 0 6px;font-size:15px;color:var(--mo)}
.bs-hang{display:flex;flex-wrap:wrap;gap:8px}
.bs-hang button{flex:1 1 110px;min-height:44px;font-size:16px;font-weight:600}
.bs-hang.phe button{flex:1 1 220px;padding:10px;text-align:left}
.bs-hang.phe small{display:block;font-size:14px;font-weight:400;line-height:1.4}
.bs-hang.cuoi{position:sticky;bottom:calc(-1*clamp(14px,2.6vw,28px));margin:0 calc(-1*clamp(14px,2.6vw,28px)) calc(-1*clamp(14px,2.6vw,28px));padding:10px clamp(14px,2.6vw,28px);background:#1b110c;border-radius:0 0 8px 8px}
.bs-mh .to{background:var(--son);border-color:#e0573f;font-size:19px;min-height:52px;color:#fff}
.bs-mh table{width:100%;border-collapse:collapse;font-size:16px;margin:0 0 14px}
.bs-mh td,.bs-mh th{padding:4px 6px;text-align:right;border-bottom:1px solid var(--gach);font-variant-numeric:tabular-nums}
.bs-mh td:first-child,.bs-mh th:first-child{text-align:left}
.bs-mh tr.toi{background:rgba(233,196,119,.16)}
.bs-mh small.ng{color:var(--mo)}
#bs-doc{position:absolute;inset:0;display:none;place-items:center;text-align:center;font-size:22px;font-weight:700;background:rgba(20,12,8,.92);pointer-events:auto}
@media(orientation:portrait){#bs.cam.choi #bs-doc{display:grid}}
`;
export const KHUNG = `
<div id="bs-choi" hidden>
<div id="bs-ong" hidden><i></i><u></u><b></b></div><div id="bs-khoanh"></div>
<div id="bs-loa"></div><div id="bs-dau"></div>
<div id="bs-nhan"></div><div id="bs-dich"></div>
<div id="bs-nhin" hidden></div>
<div id="bs-tren"><div id="bs-so"><b></b><span></span><b></b></div><div id="bs-bo"></div></div><canvas id="bs-map" role="img" aria-label="Bản đồ nhỏ"></canvas><button id="bs-xe" hidden></button><div id="bs-cho" hidden></div>
<div id="bs-tam"><i></i><i></i><i></i><i></i></div><div id="bs-ai" hidden><b></b><span><u></u></span></div><div id="bs-trung"></div><div id="bs-huong"></div>
<div id="bs-mau"><b></b><div><span><u></u></span><span><u></u></span></div></div><div id="bs-dan"><b></b><small></small><small></small></div>
<div id="bs-tin"></div><div id="bs-bao" role="status"></div><div id="bs-dem"></div>
<div id="bs-tay" hidden><div id="bs-can"><i></i></div><button data-n="ban">Bắn</button><button data-n="ngam">Ngắm</button><button data-n="nhay">Nhảy</button><button data-n="bom">Bom</button><div id="bs-doi"><button data-n="nap">Nạp đạn</button><button data-n="ghe" hidden>Đổi ghế</button></div></div>
<div id="bs-nut2"><button id="bs-dung">Dừng</button></div>
</div>
<div id="bs-menu" class="bs-mh"><div><h2>PickGunny</h2>
<p><b>Ngã Ba sinh tử.</b> Hai đội xuất phát ở hai đầu phố. Vòng an toàn thu dần về Ngã Ba trung tâm, đứng ngoài thì mất máu. Mỗi người chỉ có một mạng, đội nào chết hết trước thì thua. Ô tô đậu sẵn ở nhà và trên các cung đường, lại gần là lái được.</p>
<h3>Đấu với máy: bạn vào đội nào</h3><div class="bs-hang phe" id="bs-phe">
<button data-doi="1">Cảnh sát<small>Lôi Phong bắn nhanh, êm và chuẩn. Bom choáng làm địch lóa mắt.</small></button>
<button data-doi="0">Trộm<small>Hắc Hổ băng 45 viên, bắn đau hơn nhưng giật. Bom hẹn giờ nổ mạnh.</small></button></div>
<h3>Máy đấu ở mức nào</h3><div class="bs-hang" id="bs-muc"><button data-muc="de">Dễ</button><button data-muc="vua">Vừa</button><button data-muc="kho">Khó</button></div>
<h3>Góc nhìn</h3><div class="bs-hang"><button data-goc="mat">Nhập vai, có ống ngắm</button><button data-goc="vai">Nhìn từ sau vai</button></div>
<h3>Đồ họa</h3><div class="bs-hang"><button data-dh="tu">Tự động</button><button data-dh="nhe">Nhẹ</button><button data-dh="vua">Vừa</button><button data-dh="dep">Đẹp</button></div>
<h3>Điều khiển</h3><p id="bs-cach"></p>
<div class="bs-hang cuoi"><button id="bs-mang" class="to" hidden>Chơi với mọi người</button><button id="bs-vao" class="to">Đấu với máy</button><button id="bs-ra">Về game chính</button></div></div></div>
<div id="bs-nghi" class="bs-mh" hidden><div><h2>Đang tạm dừng</h2><h3>Độ nhạy khi xoay nhìn</h3><p><input id="bs-nhay" type="range" min="3" max="25" style="width:100%" aria-label="Độ nhạy khi xoay nhìn"></p>
<div class="bs-hang" style="margin-bottom:10px"><button data-goc="mat">Nhập vai</button><button data-goc="vai">Sau vai</button></div>
<div class="bs-hang"><button id="bs-tiep" class="to">Chơi tiếp</button><button id="bs-tieng"></button><button id="bs-tu"></button><button id="bs-thoat">Bỏ trận</button></div></div></div>
<div id="bs-het" class="bs-mh" hidden><div><h2></h2><p></p><table></table><div class="bs-hang"><button id="bs-lai" class="to">Đấu lại</button><button id="bs-chon">Đổi đội, đổi mức</button></div></div></div>
<div id="bs-doc">Xoay ngang điện thoại để chơi</div>`;
