// Khung màn hình và kiểu dáng của khu đấu. Ném còn (../nem-con/style.js) dùng lại các mảnh `manChao`, `CAI_DAT`, `MAN_PHU` ở đây.
// Nạp từ mã để không đụng tới style.css chung.
import {hinh} from './icons.js';

export const KIEU = `
body.bs>*:not(canvas):not(#tai):not(#bs):not(.xh):not(#xh-bang){display:none!important}
body.bs{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
body.bs.choi>canvas{cursor:none}
.bs-khoa{position:absolute;left:50%;top:64%;transform:translateX(-50%);padding:10px 18px;border-radius:999px;background:rgba(12,18,28,.72);color:#fff;font:600 17px/1.2 var(--day);white-space:nowrap;pointer-events:none}.bs-khoa[hidden]{display:none}
#bs{position:fixed;inset:0;z-index:5;pointer-events:none;font:500 15px/1.3 var(--chu);color:#fff;--d0:#ff8a45;--d1:#58a9ff;--than:#0d1118;--nen:rgba(13,17,24,.66);--net:rgba(255,255,255,.16);--mo:#aeb8c6;--nhan:#ffd23f;--chu:"Bahnschrift","Segoe UI","Roboto Condensed","Roboto","Helvetica Neue",Arial,sans-serif;--day:"Bahnschrift Condensed","Bahnschrift","Roboto Condensed","sans-serif-condensed","Arial Narrow",Arial,sans-serif;text-shadow:0 1px 2px rgba(0,0,0,.7)}
#bs [hidden]{display:none!important}
#bs .ic{display:inline-block;width:1.25em;height:1.25em;flex:none;vertical-align:-.25em}
#bs button{pointer-events:auto;text-shadow:none;font-family:inherit;border-radius:10px;border:1px solid var(--net);background:var(--nen);color:#fff}
#bs button:hover{background:rgba(48,58,76,.9)}
#bs button:focus-visible{outline:3px solid var(--nhan);outline-offset:2px}
#bs [data-d="0"]{color:var(--d0)}#bs [data-d="1"]{color:var(--d1)}

/* ---- trong trận */
#bs-tren{position:absolute;left:50%;top:calc(8px + var(--at));transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px}
#bs-so{display:flex;align-items:center;gap:12px;padding:5px 12px;border-radius:12px;background:var(--nen)}
#bs-so>b{display:flex;gap:2px;color:var(--d0)}#bs-so>b:last-child{color:var(--d1)}
#bs-so>b .ic{width:17px;height:20px}#bs-so>b .ic.mat{color:#fff;opacity:.2}
#bs-so>span{min-width:58px;text-align:center;font:700 22px/1 var(--day);font-variant-numeric:tabular-nums}
#bs-bo{padding:3px 12px;border-radius:8px;font-size:14px;font-weight:700;background:var(--nen)}
#bs-bo.ngoai{background:#d1301f;font-size:16px}
#bs-map{position:absolute;left:calc(14px + var(--al));top:calc(12px + var(--at));width:168px;height:168px;border-radius:14px;border:2px solid rgba(255,255,255,.4);pointer-events:auto;cursor:pointer;z-index:2}
#bs-map.to{left:50%;top:50%;transform:translate(-50%,-50%);width:min(86vh,86vw);height:min(86vh,86vw)}
#bs button#bs-xe{position:absolute;left:50%;bottom:calc(92px + var(--ab));transform:translateX(-50%);min-height:46px;padding:6px 16px;font-weight:700;font-size:16px;white-space:nowrap;background:rgba(13,17,24,.8);border-color:#fff}
#bs-cho{position:absolute;left:50%;bottom:calc(20px + var(--ab));transform:translateX(-50%);display:flex;align-items:center;gap:12px;padding:8px 14px;border-radius:12px;background:var(--nen);font-weight:600;font-size:14px;white-space:nowrap}
#bs-cho b{font:700 30px/1 var(--day);font-variant-numeric:tabular-nums}
#bs-cho span{display:block;width:110px;height:7px;margin-top:3px;border-radius:4px;overflow:hidden;background:rgba(255,255,255,.18)}
#bs-cho i{font-style:normal}
#bs-cho u{display:block;height:100%;background:var(--nhan);transform-origin:0 0}
#bs-bao{position:absolute;left:50%;top:20%;transform:translateX(-50%);width:min(90vw,640px);text-align:center;font:700 clamp(20px,3vw,32px)/1.15 var(--day);transition:opacity .3s}
#bs-dem{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font:700 120px/1 var(--day);text-shadow:0 4px 30px #000}
#bs-dem.nhip{animation:bs-dem .9s ease-out}@keyframes bs-dem{0%{opacity:0;scale:1.9}18%{opacity:1;scale:1}80%{opacity:1}100%{opacity:.2;scale:.9}}
#bs-ha{position:absolute;left:50%;top:66%;transform:translateX(-50%);display:flex;align-items:center;gap:8px;padding:6px 16px 6px 10px;border-radius:12px;background:linear-gradient(90deg,#c22a1a,rgba(194,42,26,.25));font:700 21px/1.2 var(--day);white-space:nowrap;opacity:0}
#bs-ha .ic{width:28px;height:28px}
#bs-ha.hien{animation:bs-ha 1.7s ease-out}@keyframes bs-ha{0%{opacity:0;scale:1.5}10%{opacity:1;scale:1}78%{opacity:1}100%{opacity:0}}
#bs-tam{position:absolute;left:50%;top:50%;width:0;height:0}
#bs-tam i{position:absolute;background:#fff;border-radius:1px;box-shadow:0 0 0 1px rgba(0,0,0,.45)}
#bs-tam i:nth-child(-n+2){width:9px;height:2px;top:-1px}#bs-tam i:nth-child(n+3){width:2px;height:9px;left:-1px}
#bs-tam::after{content:"";position:absolute;left:-1px;top:-1px;width:2px;height:2px;background:#fff}
#bs-tam.dich i,#bs-tam.dich::after{background:#ff4b3a}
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
#bs-cho-roi { position: absolute; left: 50%; top: calc(50% - 76px); transform: translateX(-50%); font-weight: 700; font-size: 15px; color: #ffd9cf; text-shadow: 0 1px 3px #000, 0 0 6px #000; white-space: nowrap; pointer-events: none }
#bs-cho-roi[hidden] { display: none }
#bs-cho-roi.co { color: #8dff9e }
#bs-ai{position:absolute;left:50%;top:calc(50% + 34px);transform:translateX(-50%);text-align:center;font-weight:700;font-size:15px;color:#ffc4ba;white-space:nowrap}
#bs-ong:not([hidden])~#bs-ai{top:calc(50% + min(46vh,40vw)*.66);padding:2px 10px;border-radius:6px;background:rgba(0,0,0,.55)}
#bs-ai span{display:block;width:84px;height:5px;margin:3px auto 0;border-radius:3px;overflow:hidden;background:rgba(0,0,0,.6)}
#bs-ai u{display:block;height:100%;background:#ff5540;transform-origin:0 0}
#bs-khoanh i{position:absolute;left:0;top:0;border:2px solid #ff4b3a;border-radius:4px;opacity:.8}
#bs-trung{position:absolute;left:50%;top:50%;width:30px;height:30px;margin:-15px;opacity:0;rotate:45deg;background:linear-gradient(#fff,#fff) 50% 0/3px 9px,linear-gradient(#fff,#fff) 50% 100%/3px 9px,linear-gradient(#fff,#fff) 0 50%/9px 3px,linear-gradient(#fff,#fff) 100% 50%/9px 3px;background-repeat:no-repeat;filter:drop-shadow(0 0 1px #000)}
#bs-trung.dau{--m:#ffc21f;scale:1.2;background-image:linear-gradient(var(--m),var(--m)),linear-gradient(var(--m),var(--m)),linear-gradient(var(--m),var(--m)),linear-gradient(var(--m),var(--m))}
#bs-trung.xong{--m:#ff3a28;scale:1.5;background-image:linear-gradient(var(--m),var(--m)),linear-gradient(var(--m),var(--m)),linear-gradient(var(--m),var(--m)),linear-gradient(var(--m),var(--m))}
.bs-diem{position:absolute;left:50%;top:50%;font:700 22px/1 var(--day);text-shadow:0 0 3px #000,0 1px 2px #000;opacity:0;animation:bs-diem .75s ease-out}
.bs-diem.dau{font-size:29px;color:#ffc21f}@keyframes bs-diem{0%{opacity:1;translate:0 0;scale:1.35}20%{scale:1}60%{opacity:1}100%{opacity:0;translate:14px -44px}}
#bs-huong{position:absolute;left:50%;top:50%;width:0;height:0;opacity:0}
#bs-huong::before{content:"";position:absolute;left:-46px;top:-136px;width:92px;height:20px;background:linear-gradient(#ff3a28,rgba(255,58,40,.15));clip-path:polygon(50% 0,100% 100%,50% 55%,0 100%)}
#bs-dau{position:absolute;inset:0;opacity:0;background:radial-gradient(ellipse at 50% 50%,transparent 52%,rgba(190,16,6,.72))}
#bs-loa{position:absolute;inset:0;background:#fff;opacity:0}
#bs-mau{position:absolute;left:calc(16px + var(--al));bottom:calc(16px + var(--ab));display:flex;align-items:center;gap:10px;padding:9px 14px;border-radius:12px;background:var(--nen)}
#bs-mau>.ic{width:24px;height:24px;color:#6fe07a}
#bs-mau>b{min-width:46px;font:700 30px/1 var(--day);font-variant-numeric:tabular-nums}
#bs-mau span{display:block;width:170px;height:12px;border-radius:4px;overflow:hidden;background:rgba(255,255,255,.16)}
#bs-mau u{display:block;height:100%;background:#6fe07a;transform-origin:0 0;transition:transform .15s}
#bs-mau.it u,#bs-mau.it>.ic{background:#ff5540}#bs-mau.it>.ic{background:none;color:#ff5540;animation:bs-dap .7s infinite}@keyframes bs-dap{50%{scale:1.25}}
#bs-mau span+span{margin-top:4px;height:6px}#bs-mau span+span u{background:#7cc0ff}
#bs-dan{position:absolute;right:calc(16px + var(--ar));bottom:calc(16px + var(--ab));display:flex;align-items:center;gap:14px;padding:8px 16px;border-radius:12px;background:var(--nen)}
#bs-dan img{width:128px;height:46px;object-fit:contain}
#bs-dan>b{min-width:44px;text-align:right;font:700 38px/1 var(--day);font-variant-numeric:tabular-nums}
#bs-dan>b.it{color:#ff6a55}
#bs-dan>small{margin-left:-8px;font:600 17px/1 var(--day);color:var(--mo)}
#bs-dan>i{display:flex;gap:3px;font-style:normal;color:#ffb347}#bs-dan>i .ic{width:19px;height:19px}#bs-dan>i .mat{color:#fff;opacity:.2}
#bs-dan>u{position:absolute;left:0;right:0;bottom:0;height:4px;border-radius:0 0 12px 12px;background:var(--nhan);transform-origin:0 0;transform:scaleX(0)}
#bs-tin{position:absolute;right:calc(14px + var(--ar));top:calc(62px + var(--at));display:grid;justify-items:end;gap:4px;font-size:14px;font-weight:700}
#bs-tin p{display:flex;align-items:center;gap:7px;margin:0;padding:4px 10px;border-radius:8px;background:var(--nen)}
#bs-tin p.toi{background:rgba(13,17,24,.85);box-shadow:inset 0 0 0 1.5px var(--nhan)}
#bs-tin img{width:52px;height:18px;object-fit:contain;filter:brightness(0) invert(1)}
#bs-tin .ic{color:#ffc21f}
#bs-dich{position:absolute;left:0;top:0;text-align:center;font-weight:700;font-size:14px;line-height:1.25;white-space:nowrap}
#bs-dich::before{content:"";display:block;width:12px;height:12px;margin:0 auto 3px;background:var(--nhan);transform:rotate(45deg);box-shadow:0 0 0 2px rgba(0,0,0,.6)}
.bs-ten{position:absolute;left:0;top:0;font-size:13px;font-weight:700;color:#cfe6ff;white-space:nowrap}
.bs-ten::after{content:"";display:block;width:0;margin:1px auto 0;border:5px solid transparent;border-top-color:currentColor;border-bottom:0}
#bs-nut2{position:absolute;right:calc(12px + var(--ar));top:calc(10px + var(--at));display:flex;gap:8px}
#bs-nut2 button{display:flex;align-items:center;justify-content:center;gap:7px;min-width:44px;height:42px;padding:0 11px;font-weight:700}
#bs kbd{display:inline-grid;place-items:center;min-width:1.9em;height:1.75em;padding:0 .42em;border-radius:6px;border:1px solid rgba(255,255,255,.45);border-bottom-width:3px;background:rgba(255,255,255,.1);font:700 13px/1 var(--chu);color:#fff}
#bs-nhin{position:absolute;inset:0;pointer-events:auto;touch-action:none}
#bs-can{position:absolute;left:calc(34px + var(--al));bottom:calc(30px + var(--ab));width:128px;height:128px;border-radius:50%;border:2px solid rgba(255,255,255,.4);background:rgba(13,17,24,.25)}
#bs-can i{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px;border-radius:50%;background:rgba(255,255,255,.8);box-shadow:0 2px 10px rgba(0,0,0,.4)}
#bs #bs-tay>button{position:absolute;display:grid;place-items:center;touch-action:none;border-radius:50%;padding:0;border:2px solid rgba(255,255,255,.55);background:rgba(13,17,24,.45);color:#fff;font-weight:700;font-size:14px;width:62px;height:62px}
#bs-tay>button>.ic{width:52%;height:52%}
#bs #bs-tay button.an{background:rgba(255,210,63,.85);color:#1a1405}
#bs #bs-tay [data-n=ban]{right:calc(34px + var(--ar));bottom:calc(64px + var(--ab));width:92px;height:92px;background:rgba(206,48,30,.78)}
#bs #bs-tay [data-n=ngam]{right:calc(138px + var(--ar));bottom:calc(96px + var(--ab));width:76px;height:76px}
#bs #bs-tay [data-n=ngam].bat{background:var(--nhan);color:#1a1405}
#bs #bs-tay [data-n=nhay]{right:calc(146px + var(--ar));bottom:calc(20px + var(--ab))}
/* nút ngồi: bên cần lái, tay trái bấm để tay phải vẫn ngắm */
#bs #bs-tay [data-n=cui]{left:calc(18px + var(--al));bottom:calc(168px + var(--ab))}#bs #bs-tay [data-n=cui].bat{background:var(--nhan);color:#1a1405}#bs.ngoi #bs-tay [data-n=cui]{display:none}
#bs #bs-tay [data-n=bom]{right:calc(48px + var(--ar));bottom:calc(170px + var(--ab))}
#bs-tay>button b{position:absolute;right:-2px;bottom:-2px;min-width:22px;height:22px;border-radius:11px;background:#fff;color:#111;font:700 14px/22px var(--chu)}
#bs-tay button.het{opacity:.35}
#bs-doi{position:absolute;display:flex;gap:6px;left:calc(138px + var(--al));top:calc(62px + var(--at))}
#bs #bs-doi button{display:grid;place-items:center;width:48px;height:44px;padding:0;touch-action:none}
#bs-doi .ic{width:24px;height:24px}
#bs.cam #bs-mau{left:50%;bottom:calc(8px + var(--ab));transform:translateX(-50%);padding:5px 10px;gap:7px}
#bs.cam #bs-mau>b{min-width:34px;font-size:21px}#bs.cam #bs-mau>.ic{width:19px;height:19px}
#bs.cam #bs-mau span{width:92px}
#bs.cam #bs-map:not(.to){width:112px;height:112px}
#bs.cam #bs-xe{bottom:calc(66px + var(--ab))}
#bs.cam #bs-bao{font-size:20px;top:33%}#bs.cam #bs-ha{top:64%;font-size:17px}
#bs.cam.ngoi #bs-mau{left:calc(50% - 86px)}#bs.cam #bs-cho{left:calc(50% + 88px);bottom:calc(8px + var(--ab));font-size:13px;padding:4px 10px}#bs.cam #bs-cho b{font-size:20px}#bs.cam #bs-cho span{width:86px}
#bs.cam #bs-so{padding:4px 9px;gap:8px}#bs.cam #bs-so>b .ic{width:13px;height:16px}#bs.cam #bs-so>span{font-size:18px;min-width:44px}#bs.cam #bs-bo{font-size:12px}
#bs.lai #bs-tam,#bs.lai [data-n=ban],#bs.lai [data-n=ngam],#bs.lai #bs-dan,#bs.lai [data-n=nap],#bs.ngoi [data-n=nhay],#bs.ngoi [data-n=bom],#bs.xem #bs-tay,#bs.xem #bs-dan,#bs.xem #bs-mau{display:none!important}
#bs.lai [data-n=nhay]{display:grid!important}
#bs.cam #bs-dan{left:calc(138px + var(--al));right:auto;top:calc(8px + var(--at));bottom:auto;padding:4px 10px;gap:10px}
#bs.cam #bs-dan>b{font-size:25px;min-width:30px}#bs.cam #bs-dan>small{font-size:13px}#bs.cam #bs-dan img,#bs.cam #bs-dan>i{display:none}
#bs.cam #bs-tin{font-size:12px}
#bs-kim{display:flex;align-items:center;gap:2px;margin-left:4px;font-style:normal;color:#3dff8f}#bs-kim .ic{width:21px;height:21px}#bs-kim .mat{color:#fff;opacity:.2}#bs #bs-kim kbd{margin-left:4px}
#bs-kim.nen .ic:first-child,#bs #bs-tay button.nen{animation:bs-dap .7s infinite}
#bs-dan>i .khoi{color:#d3d8dc;margin-left:3px}
#bs-viec{position:absolute;left:50%;top:62%;transform:translateX(-50%);display:grid;gap:6px;min-width:min(260px,60vw);padding:9px 16px 11px;border-radius:12px;background:var(--nen);font-weight:700;text-align:center;white-space:nowrap}#bs-viec[hidden]{display:none}
#bs-viec span{display:block;height:8px;border-radius:4px;overflow:hidden;background:rgba(255,255,255,.18)}#bs-viec u{display:block;height:100%;transform-origin:0 0;background:#3dff8f}#bs-viec.guc u{background:#ff5540}
.bs-ten.guc{color:#ff8a78}
#bs #bs-tay [data-n=khoi]{right:calc(122px + var(--ar));bottom:calc(186px + var(--ab));width:54px;height:54px}
#bs #bs-tay [data-n=tiem]{right:calc(228px + var(--ar));bottom:calc(118px + var(--ab));width:60px;height:60px;border-color:#3dff8f;color:#3dff8f}
#bs.cam #bs-kim{display:none}#bs.cam #bs-viec{top:calc(56px + var(--at));min-width:176px;padding:6px 12px 8px;font-size:13px}
#bs.guc #bs-tay>button,#bs.guc #bs-doi,#bs.guc #bs-dan,#bs.guc #bs-tam,#bs.guc #bs-xe,#bs.ngoi [data-n=khoi],#bs.ngoi [data-n=doi]{display:none!important}
#bs-phim{position:absolute;left:50%;bottom:calc(96px + var(--ab));transform:translateX(-50%)}

/* ---- màn vào chơi: cảnh phố thật ở phía sau, hai người đứng đó, chạm vào ai là vào đội ấy */
#bs-menu{position:absolute;inset:0;background:linear-gradient(0deg,rgba(9,12,18,.94),rgba(9,12,18,.5) 15%,transparent 36%),linear-gradient(180deg,rgba(9,12,18,.45),transparent 20%)}
#bs-menu header,#bs-menu footer{margin:0;padding:0;border:0;background:none}
#bs-menu header{position:absolute;left:calc(clamp(14px,3vw,40px) + var(--al));right:calc(clamp(14px,3vw,40px) + var(--ar));top:calc(clamp(10px,2.6vh,26px) + var(--at));display:flex;align-items:center;gap:10px}
#bs-menu h1{flex:1;margin:0;font:700 clamp(28px,5.4vw,60px)/1 var(--day);letter-spacing:-.01em;text-shadow:0 3px 18px rgba(0,0,0,.6)}
#bs-menu h1 b{color:var(--d0)}
#bs .bs-tron{display:grid;place-items:center;width:46px;height:46px;padding:0;border-radius:50%}
.bs-tron .ic{width:23px;height:23px}
#bs-phe{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr}
#bs #bs-phe>button{display:flex;align-items:flex-end;padding:0 clamp(14px,3vw,40px) calc(clamp(86px,17vh,122px) + var(--ab));border:0;border-radius:0;background:none;color:#fff;text-align:left;text-shadow:0 1px 3px rgba(0,0,0,.8)}
#bs #bs-phe>button:last-child{justify-content:flex-end}
#bs #bs-phe>button:focus-visible{outline-offset:-6px}
.bs-the{--m:var(--d1);display:grid;gap:clamp(4px,1vh,9px);width:min(300px,25vw);padding:clamp(8px,1.8vh,15px) clamp(10px,1.4vw,17px);border-radius:16px;border:2px solid rgba(255,255,255,.14);background:rgba(13,17,24,.55);opacity:.72;transition:opacity .2s,border-color .2s,translate .2s}
[data-doi="0"] .bs-the{--m:var(--d0)}
#bs-phe button:hover .bs-the{opacity:.92}
#bs-phe [aria-pressed=true] .bs-the{opacity:1;border-color:var(--m);background:rgba(13,17,24,.82);translate:0 -6px}
.bs-the>b{display:flex;align-items:center;gap:8px;font:700 clamp(21px,2.7vw,31px)/1 var(--day)}
.bs-the>b .ic{margin-left:auto;width:26px;height:26px;padding:4px;border-radius:50%;background:var(--m);color:#0d1118;opacity:0;stroke-width:3.4}
[aria-pressed=true] .bs-the>b .ic{opacity:1}
.bs-the>img{width:100%;height:clamp(38px,10vh,84px);object-fit:contain;filter:drop-shadow(0 4px 8px rgba(0,0,0,.5))}
.bs-the ul{display:grid;gap:5px;margin:0;padding:0;list-style:none;font-size:13px;color:#d6dde8}
.bs-the li{display:grid;grid-template-columns:20px 74px 1fr;gap:6px;align-items:center}
.bs-the li .ic{width:17px;height:17px;color:var(--m)}
.bs-the li i{height:7px;border-radius:4px;background:linear-gradient(90deg,var(--m) calc(var(--v)*100%),rgba(255,255,255,.2) 0)}
.bs-the>small{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:700}.bs-the>small img{width:54px;height:30px;object-fit:contain}
#bs-menu footer{position:absolute;left:calc(clamp(14px,3vw,40px) + var(--al));right:calc(clamp(14px,3vw,40px) + var(--ar));bottom:calc(clamp(12px,2.6vh,24px) + var(--ab));display:flex;align-items:stretch;justify-content:center;gap:clamp(8px,1.2vw,16px);pointer-events:none}
#bs-muc{display:flex;gap:4px;padding:4px;border-radius:14px;background:rgba(13,17,24,.82);pointer-events:auto}
#bs #bs-muc button{display:grid;place-items:center;gap:3px;min-width:clamp(58px,6.4vw,82px);padding:5px 8px;border:0;background:none;font-size:14px;font-weight:700;color:var(--mo)}
#bs-muc button i{display:flex;gap:3px;align-items:flex-end;height:15px}
#bs-muc button i::before,#bs-muc button i::after,#bs-muc button i u{content:"";width:6px;border-radius:2px;background:currentColor;opacity:.28}
#bs-muc button i::before{height:6px;opacity:1}#bs-muc button i u{height:10px}#bs-muc button i::after{height:15px}
#bs-muc [data-muc=vua] u,#bs-muc [data-muc=kho] u,#bs-muc [data-muc=kho] i::after{opacity:1!important}
#bs #bs-muc [aria-pressed=true]{background:#fff;color:#10151e}
#bs .bs-lon{display:flex;align-items:center;justify-content:center;gap:10px;min-height:56px;padding:6px clamp(16px,2.6vw,36px);border:0;border-radius:14px;font:700 clamp(17px,1.9vw,23px)/1.1 var(--day);background:rgba(255,255,255,.14)}
#bs .bs-lon:hover{background:rgba(255,255,255,.26)}
#bs .bs-lon.to{background:var(--nhan);color:#1a1405}#bs .bs-lon.to:hover{background:#ffe07a}

/* ---- các bảng phụ */
.bs-mh{position:absolute;inset:0;overflow:auto;pointer-events:auto;display:grid;padding:calc(14px + var(--at)) calc(14px + var(--ar)) calc(14px + var(--ab)) calc(14px + var(--al));background:rgba(9,12,18,.62);text-shadow:none}
.bs-mh>div{margin:auto;width:min(720px,100%);padding:clamp(14px,2.4vw,28px);border:1px solid var(--net);border-radius:20px;background:rgba(17,22,32,.95)}
.bs-mh.hep>div{width:min(560px,100%)}
.bs-mh h2{margin:0 0 14px;font:700 clamp(25px,3.6vw,38px)/1.1 var(--day);color:#fff}
.bs-mh p{margin:0 0 12px;font-size:16px;line-height:1.45}
.bs-mh h3{margin:14px 0 6px;font-size:15px;color:var(--mo)}
.bs-hang{display:flex;flex-wrap:wrap;gap:8px}
#bs .bs-hang button{display:flex;align-items:center;justify-content:center;gap:9px;flex:1 1 120px;min-height:48px;padding:6px 14px;font-size:16px;font-weight:700}
#bs .bs-hang button.to{background:var(--nhan);border-color:var(--nhan);font-size:18px;min-height:52px;color:#1a1405}#bs .bs-hang button.to:hover{background:#ffe07a}
.bs-hang.cuoi{position:sticky;bottom:calc(-1*clamp(14px,2.4vw,28px));margin:14px calc(-1*clamp(14px,2.4vw,28px)) calc(-1*clamp(14px,2.4vw,28px));padding:12px clamp(14px,2.4vw,28px);background:#111620;border-radius:0 0 20px 20px}
#bs .bs-hang [aria-pressed=true]{background:#fff;border-color:#fff;color:#10151e}
#bs-cai{display:grid;gap:12px;margin-bottom:16px}
#bs-cai label{display:flex;align-items:center;gap:12px;font-weight:600}#bs-cai label .ic{width:24px;height:24px;color:var(--mo)}
#bs-cai input{flex:1;min-width:0;height:32px;accent-color:var(--nhan)}
.bs-phim{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px 14px;margin:2px 0 0;padding:12px 0 0;border-top:1px solid var(--net);list-style:none;font-size:14px}
.bs-phim li{display:flex;align-items:center;gap:8px}
.bs-phim .chuot{width:21px;height:28px}
#bs-phim .bs-phim{display:flex;gap:16px;margin:0;padding:10px 18px;border:0;border-radius:14px;background:var(--nen);white-space:nowrap}
#bs.cam .bs-phim{display:none}
#bs-het h2{display:flex;align-items:center;gap:14px;margin-bottom:10px;font-size:clamp(30px,5vw,52px)}
#bs-het[data-kq=thang] h2{color:var(--nhan)}#bs-het[data-kq=thua] h2{color:#ff7d6b}
#bs-het p{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;font-weight:600;color:var(--mo)}#bs-het p b{font:700 20px/1 var(--day)}
.bs-mh table{width:100%;border-collapse:collapse;font-size:16px;margin:0 0 14px}
.bs-mh td,.bs-mh th{padding:5px 8px;text-align:right;border-bottom:1px solid var(--net);font-variant-numeric:tabular-nums;font-weight:600}
.bs-mh th{color:var(--mo)}.bs-mh td .ic{color:#ff7d6b}
.bs-mh td:first-child,.bs-mh th:first-child{text-align:left}
.bs-mh tr.toi td{background:rgba(255,210,63,.14)}.bs-mh tr.toi td:first-child{border-radius:8px 0 0 8px}.bs-mh tr.toi td:last-child{border-radius:0 8px 8px 0}
.bs-mh tr.mat{opacity:.55}
@media(max-height:480px){.bs-mh{padding:calc(6px + var(--at)) calc(12px + var(--ar)) calc(6px + var(--ab)) calc(12px + var(--al))}.bs-mh>div{padding:12px 18px}.bs-hang.cuoi{margin:8px -18px -12px;padding:8px 18px;bottom:-12px}.bs-mh .bs-hang button.to{min-height:46px!important}.bs-mh table{font-size:14px;margin-bottom:8px}.bs-mh td,.bs-mh th{padding:1px 8px}.bs-mh h2{margin-bottom:8px}#bs-het p{margin-bottom:6px}
.bs-the{width:min(236px,27vw)}.bs-the ul{grid-template-columns:1fr 1fr;gap:4px 12px}.bs-the li{grid-template-columns:18px 1fr}.bs-the li span{display:none}.bs-the>img{height:46px}.bs-the>small{font-size:13px}
#bs .bs-lon{min-height:50px}#bs #bs-phe>button{padding-bottom:calc(80px + var(--ab))}}
#bs-doc{position:absolute;inset:0;display:none;place-items:center;text-align:center;font-size:22px;font-weight:700;background:rgba(9,12,18,.94);pointer-events:auto}
@media(orientation:portrait){#bs.cam #bs-doc{display:grid}}
`;

const CHUOT = n => `<svg class="chuot" viewBox="0 0 21 28" aria-hidden="true" fill="none" stroke="#fff" stroke-width="1.8"><rect x="1.500" y="1.500" width="18" height="25" rx="9"/><path d="${n ? 'M10.500 1.500a9 9 0 0 1 9 9v1h-9z' : 'M10.500 1.500a9 9 0 0 0-9 9v1h9z'}" fill="#ffd23f" stroke="none"/><path d="M1.500 11.500h18M10.500 1.500v10"/></svg>`;
// bảng phím bằng hình: [phím, việc]; phím 'trai', 'phai' là nút chuột
export const bangPhim = L => `<ul class="bs-phim">${L.map(([p, t]) => `<li>${p.split(' ').map(q => q == 'trai' ? CHUOT(0) : q == 'phai' ? CHUOT(1) : `<kbd>${q}</kbd>`).join('')}<span>${t}</span></li>`).join('')}</ul>`;

// Một bộ cài đặt duy nhất, mở từ nút bánh răng ở màn vào chơi hay từ màn dừng thì chuyển sang đó
export const CAI_DAT = phim => `<div id="bs-cai"><div class="bs-hang"><button data-goc="mat">${hinh('mat')}Nhập vai</button><button data-goc="vai">${hinh('vai')}Sau vai</button></div>
<label>${hinh('ngam')}<span>Độ nhạy</span><input id="bs-nhay" type="range" min="3" max="25" aria-label="Độ nhạy khi xoay nhìn"></label>
<div class="bs-hang"><button id="bs-tieng"></button><button id="bs-tu"></button></div>${phim}</div>`;

// doi: [{d, ten, anh, so: [[hình, chữ, 0..1]], phu}] theo thứ tự trái, phải
export const manChao = (ten, doi, them = '') => `<div id="bs-menu"><div id="bs-phe">${doi.map(q => `<button data-doi="${q.d}"><span class="bs-the"><b>${q.ten}${hinh('san')}</b>${q.than}</span></button>`).join('')}</div>
<header><h1>${ten}</h1><button id="bs-ra" class="bs-tron">${hinh('ve')}</button><button id="bs-mo-cai" class="bs-tron" aria-label="Cài đặt" title="Cài đặt">${hinh('banh')}</button></header>
<footer><div id="bs-muc" role="group" aria-label="Máy đấu ở mức nào">${[['de', 'Dễ'], ['vua', 'Vừa'], ['kho', 'Khó']].map(([k, n]) => `<button data-muc="${k}"><i><u></u></i>${n}</button>`).join('')}</div>
<button id="bs-vao" class="bs-lon to">${hinh('choi')}Đấu với máy</button>${them}</footer></div>`;
export const thanhSo = L => `<ul>${L.map(([h, t, v]) => `<li>${hinh(h)}<span>${t}</span><i style="--v:${v.toFixed(2)}"></i></li>`).join('')}</ul>`;

export const MAN_PHU = phim => `<div id="bs-chinh" class="bs-mh hep" hidden><div><h2>Cài đặt</h2>${CAI_DAT(phim)}<div class="bs-hang"><button id="bs-xongcai" class="to">Xong</button></div></div></div>
<div id="bs-nghi" class="bs-mh hep" hidden><div><h2>Tạm dừng</h2><div class="bs-hang" id="bs-nghi-cuoi"><button id="bs-tiep" class="to">${hinh('choi')}Chơi tiếp</button><button id="bs-thoat">${hinh('ve')}Bỏ trận</button></div></div></div>
<div id="bs-het" class="bs-mh" hidden><div><h2></h2><p></p><table></table><div class="bs-hang"><button id="bs-lai" class="to"></button><button id="bs-chon"></button></div></div></div>
<div id="bs-doc">Xoay ngang điện thoại để chơi</div>`;
export const nutTay = (n, h, t, them = '') => `<button data-n="${n}" aria-label="${t}">${hinh(h)}${them}</button>`;

const PHIM = bangPhim([['W A S D', 'Đi'], ['trai', 'Bắn'], ['phai', 'Ngắm'], ['Shift', 'Đi bộ'], ['Space', 'Nhảy'], ['C', 'Ngồi trốn'], ['R', 'Nạp đạn'], ['Q', 'Đổi súng, ghế'], ['G', 'Ném bom'], ['T', 'Ném khói'], ['E', 'Bơm máu'], ['F', 'Nhặt, lên xe'], ['M', 'Bản đồ']]);
const PHIM_NHANH = bangPhim([['W A S D', 'Đi'], ['trai', 'Bắn'], ['phai', 'Ngắm'], ['E', 'Bơm máu'], ['Q', 'Đổi súng'], ['G', 'Bom'], ['T', 'Khói'], ['F', 'Nhặt, lên xe']]);
// sung: số liệu từng đội từ rules.js; ảnh vũ khí gắn vào sau (data-anh) khi đã chụp xong
export const khungMan = (SUNG, BOM) => {
  const the = k => { const s = SUNG[k]; return `<img alt="${s.n}" data-anh="${k}-dai">${thanhSo([['soc', 'Sát thương', s.st / 14.5], ['nhanh', 'Tốc độ', .074 / s.nhip * 1.3], ['on', 'Ổn định', 1.25 - s.giat * 70], ['dan', 'Băng đạn', s.bang / 45]].map(([h, t, v]) => [h, t, Math.max(.1, Math.min(1, v))]))}<small><img alt="" data-anh="${k}-bom">${BOM[k].n}</small>`; };
  return `
<div id="bs-choi" hidden>
<div id="bs-ong" hidden><i></i><u></u><b></b></div><div id="bs-khoanh"></div>
<div id="bs-loa"></div><div id="bs-dau"></div>
<div id="bs-nhan"></div><div id="bs-dich"></div>
<div id="bs-nhin" hidden></div>
<div id="bs-tren"><div id="bs-so"><b></b><span></span><b></b></div><div id="bs-bo" hidden></div></div><canvas id="bs-map" role="img" aria-label="Bản đồ nhỏ"></canvas><button id="bs-xe" hidden></button><div id="bs-cho" hidden></div>
<div id="bs-tam"><i></i><i></i><i></i><i></i></div><div id="bs-ai" hidden><b></b><span><u></u></span></div><div id="bs-cho-roi" hidden></div><div id="bs-trung"></div><div id="bs-diem"></div><div id="bs-huong"></div>
<div id="bs-mau">${hinh('tim')}<b></b><div><span><u></u></span><span><u></u></span></div><i id="bs-kim"></i></div><div id="bs-viec" hidden><b></b><span><u></u></span></div><div id="bs-dan"><i></i><img alt=""><b></b><small></small><u></u></div>
<div id="bs-tin"></div><div id="bs-bao" role="status"></div><div id="bs-ha"></div><div id="bs-dem"></div><div id="bs-phim" hidden>${PHIM_NHANH}</div>
<div id="bs-tay" hidden><div id="bs-can"><i></i></div>${nutTay('ban', 'dan', 'Bắn')}${nutTay('ngam', 'ngam', 'Ngắm')}${nutTay('nhay', 'nhay', 'Nhảy')}${nutTay('cui', 'cui', 'Ngồi')}${nutTay('bom', 'bom', 'Bom', '<b></b>')}${nutTay('khoi', 'khoi', 'Lựu đạn khói', '<b></b>')}${nutTay('tiem', 'tiem', 'Bơm máu', '<b></b>')}<div id="bs-doi">${nutTay('nap', 'nap', 'Nạp đạn')}${nutTay('doi', 'doi', 'Đổi súng')}<button data-n="ghe" aria-label="Đổi ghế" hidden>${hinh('ghe')}</button></div></div>
<div id="bs-nut2"><button id="bs-dung" aria-label="Dừng">${hinh('dung')}</button></div>
</div>
${manChao('<b>Shoot</b>', [{d: 1, ten: 'Đội Sấm', than: the('canh-sat')}, {d: 0, ten: 'Đội Hổ', than: the('ke-trom')}], `<button id="bs-mang" class="bs-lon" hidden>${hinh('nhom')}Chơi online</button>`)}
${MAN_PHU(PHIM)}`;
};
