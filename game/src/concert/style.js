// Khung và kiểu dáng màn xem đêm hội, theo bản thiết kế đã duyệt (docs/CONCERT.md).
const I = {
  mat: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z', loa: 'M4 9v6h4l5 4V5L8 9H4ZM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12', to: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', dong: 'M6 6l12 12M18 6L6 18',
  tay: 'M7 12V6.500a1.500 1.500 0 0 1 3 0V11M10 10V4.500a1.500 1.500 0 0 1 3 0V11M13 10.500V6a1.500 1.500 0 0 1 3 0v6M16 9.500a1.500 1.500 0 0 1 3 0V14a7 7 0 0 1-7 7 7 7 0 0 1-6-3.400L3.600 13.500a1.500 1.500 0 0 1 2.600-1.500L7 13',
  tim: 'M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200C20 15 12 20 12 20Z', giay: 'M4 20l5-12 7 7-12 5ZM14 4v3M19 6l-2 2M20 12h-3', den: 'M8 4h8l2 12H6L8 4ZM9 16v2h6v-2M12 18v3', anh: 'M4 8h4l2-3h4l2 3h4v11H4V8ZM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7Z',
  gui: 'M4 12l16-8-6 16-3-6-7-2Z', may: 'M3 7h12v10H3V7ZM15 11l6-3v8l-6-3', que: 'M9 21l1-7h4l1 7H9ZM10 14V5a2 2 0 0 1 4 0v9', chat: 'M4 5h16v11H10l-5 4v-4H4V5Z', choi: 'M8 5l11 7-11 7V5Z', mua: 'M13 3.500a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600ZM5 5l4 4.500 3.500.500M12.500 10l4.500-1 2.500-4M12.500 10v5l-4 2.500L7 21M12.500 15l4 2 .500 4'
};
export const MAU_TEN = ['#ff9ac0', '#8fd4ff', '#ffd77a', '#9be8a8', '#ffb08a', '#d9b3ff'];
export const ic = (k, c = 24) => `<svg aria-hidden="true" width="${c}" height="${c}" viewBox="0 0 24 24"><path d="${I[k]}"/></svg>`;
const SAO = Array.from({length: 28}, (_, i) => { const a = i / 14 * Math.PI, r = i % 2 ? 5 : 13; return `${i ? 'L' : 'M'}${(24 + Math.sin(a) * r).toFixed(1)} ${(24 - Math.cos(a) * r).toFixed(1)}`; }).join('') + 'Z';
const TRONG = `<svg class="tt-trong" aria-hidden="true" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22.5" style="fill:#7d1512;stroke-width:2"/><circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="15.5"/><circle cx="24" cy="24" r="20.2" style="stroke-dasharray:1 2.17;stroke-width:2.2"/><path d="${SAO}" style="fill:#e9c477;stroke:none"/></svg>`;
export const QUE = [['#ff4f93', 'hồng'], ['#ffd34d', 'vàng'], ['#ff4a2e', 'đỏ'], ['#4ac8ff', 'xanh dương'], ['#5fe07a', 'xanh lá']];
const CAM = [['tay', 'Vỗ tay'], ['tim', 'Thả tim'], ['giay', 'Giấy màu'], ['den', 'Đèn trời']];
const nut = (lop, k, ten, them = '') => `<button type="button" class="tt-tron ${lop}" aria-label="${ten}" title="${ten}" ${them}>${ic(k)}</button>`;
const gio = s => `${s / 60 | 0}:${String(Math.round(s) % 60).padStart(2, '0')}`;

export const CUA = (anh, BAI, coNhac) => `<div class="tt-cua" role="dialog" aria-label="Đêm hội Tết Đinh Mùi 2027"><img class="tt-anhcua" src="${anh}" alt=""><div class="tt-trongcua">
<p class="tt-hieu">${TRONG}<span>Ngã Ba Thạch Quảng lên đèn</span></p>
<h1>Đêm hội Tết<br><em>Đinh Mùi 2027</em></h1>
<p class="tt-ta">Hát, múa, trống hội và pháo hoa ngay giữa phố. Vào lúc nào cũng có tiết mục, cả phố cùng xem một lúc.</p>
<div class="tt-hang"><button type="button" class="tt-vao">${ic('choi')}<span>Vào xem</span></button><button type="button" class="tt-dao">Đi dạo trong phố</button></div>
<ol>${BAI.map(b => `<li><span>${b.n}</span><small>${gio(b.dai)}</small></li>`).join('')}</ol>
${coNhac ? `<p class="tt-nhacloa">${ic('loa', 22)}<span>Bật loa hoặc đeo tai nghe để nghe trọn tiếng trống.</span></p>` : ''}</div></div>
<div class="tt-cho" role="status">${TRONG}<p>Đang dựng sân khấu và thắp đèn…</p></div>`;

export const KHUNG = (ANH, TEN, BAI, coMang, coNhac, LOI) => `<div class="tt-xemman">
<div class="tt-san"></div><div class="tt-toi"></div><i class="tt-chopsang"></i>
<header>${TRONG}<div class="tt-td"><h2><span class="tt-dai">Đêm hội Tết Đinh Mùi 2027</span><span class="tt-gon tt-ten2"></span></h2><p><i></i><span class="tt-dai tt-dang"></span><span class="tt-gon tt-xem2" hidden></span></p></div>
<div class="tt-phai"><div class="tt-xem" hidden>${ic('mat')}<span></span></div>${coNhac ? nut('tt-loa', 'loa', 'Âm lượng') + '<label class="tt-to-nho" hidden>Âm lượng<input type="range" min="0" max="100"></label>' : ''}${nut('tt-chup', 'anh', 'Chụp ảnh kỷ niệm')}${nut('tt-to', 'to', 'Toàn màn hình')}${nut('tt-ra', 'dong', 'Rời đêm hội')}</div></header>
<div class="tt-cam">${CAM.map(([k, n], i) => `<div>${nut('', k, n, `data-cam="${i}"`)}<span>${n}</span></div>`).join('')}<div class="tt-gon">${nut('tt-chup2', 'anh', 'Chụp ảnh kỷ niệm')}</div></div>
<div class="tt-bay" aria-hidden="true"></div>
${coMang ? `<section class="tt-chuc" aria-label="Lời chúc đầu năm"><h3>${ic('chat', 22)}<span>Lời chúc đầu năm</span></h3><ul aria-live="polite"></ul><div class="tt-nhanh">${LOI.map(t => `<button type="button" data-loi="${t}">${t}</button>`).join('')}</div><form><input maxlength="80" autocomplete="off" aria-label="Viết lời chúc" placeholder="Viết lời chúc">${nut('tt-gui', 'gui', 'Gửi lời chúc').replace('type="button"', 'type="submit"')}</form></section>` : ''}
<div class="tt-loi" hidden><p class="tt-cau"></p><p class="tt-cau2"></p></div>
<div class="tt-que"><span>Que<br>sáng</span>${QUE.map(([c, n], i) => `<button type="button" data-que="${i}" aria-label="Que sáng màu ${n}" style="--c:${c}"></button>`).join('')}</div>
<div class="tt-nutduoi"><button type="button" class="tt-vay">${ic('que', 26)}<span>Vẫy que sáng</span></button>${nut('tt-nutmay', 'may', 'Chọn góc máy')}${coMang ? nut('tt-nutchat', 'chat', 'Viết lời chúc') : ''}</div>
<div class="tt-may"><div class="tt-daumay"><h3>Chọn góc máy</h3>${nut('tt-dongtam', 'dong', 'Đóng')}</div><button type="button" class="tt-tudong" data-may="-1">${ic('may', 28)}<span>Đạo diễn tự chọn</span></button>${TEN.map((n, i) => `<button type="button" data-may="${i}" aria-label="Máy ${i + 1}: ${n}"><img src="${ANH[i]}" alt=""><span>${i + 1}. ${n}</span></button>`).join('')}
<div class="tt-que2"><h3>Màu que sáng của bạn</h3><div>${QUE.map(([c, n], i) => `<button type="button" data-que="${i}" aria-label="Que sáng màu ${n}" style="--c:${c}"></button>`).join('')}</div></div></div>
<div class="tt-tien">${BAI.map(b => `<div style="flex:${Math.round(b.dai)}"><i></i><span>${b.n}</span></div>`).join('')}</div><p class="tt-sau"></p>
<div class="tt-quecam" aria-hidden="true"><i></i></div><p class="tt-bao" role="status" hidden></p></div>`;

const KINH = 'background:rgba(26,10,14,.74);border:1px solid rgba(233,196,119,.34)';
export const KIEU = `
#tet{position:fixed;inset:0;z-index:40;overflow:hidden;color:#fbf1dc;font-size:16px;line-height:1.45;--que:#ff4f93;--phach:1s}
#tet[hidden],#tet [hidden]{display:none!important}
#tet h1,#tet h2,#tet h3,#tet p,#tet ul,#tet ol{margin:0;padding:0;list-style:none}
#tet button{color:#fbf1dc;font-weight:600;cursor:pointer}
#tet button:focus-visible,#tet input:focus-visible{outline:3px solid #fff;outline-offset:2px}
#tet svg{display:block;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#tet .tt-trong{width:64px;height:64px;stroke:#e9c477;stroke-width:1.4}
#tet>div{position:absolute;inset:0;display:none}
#tet[data-man=cua]>.tt-cua,#tet[data-man=cho]>.tt-cho,#tet[data-man=xem]>.tt-xemman{display:block}
body[data-tet] #xa,body[data-tet] #menu,body[data-tet] #nhan,body[data-tet] #xa-noi,body[data-tet] #xa-moc,body[data-tet] .choi,body[data-tet] footer,body[data-tet] #chao,body[data-tet] #at{display:none!important}
#xa #xa-tet,#vao-tet{background:linear-gradient(#ffe08a,#efab3c)!important;color:#3a1206!important;border-color:#efab3c!important;font-weight:700!important}
#xa #xa-tet{min-height:48px;padding:6px 24px;font-size:17px;box-shadow:0 0 24px rgba(255,170,60,.5)}
/* cổng vào */
.tt-cua{background:#14060c;overflow:auto!important}
.tt-anhcua{position:fixed;inset:0;width:100%;height:100%;object-fit:cover}
.tt-cua::before{content:"";position:fixed;inset:0;z-index:1;background:linear-gradient(90deg,rgba(20,6,12,.95),rgba(20,6,12,.86) 34%,rgba(20,6,12,0) 66%)}
.tt-trongcua{position:relative;z-index:2;min-height:100%;width:min(620px,100%);padding:calc(28px + var(--at)) 24px calc(28px + var(--ab)) calc(clamp(24px,5vw,80px) + var(--al));display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.tt-hieu{display:flex;align-items:center;gap:14px;font-size:18px;font-weight:600;color:#e9c477}
.tt-hieu .tt-trong{width:52px!important;height:52px!important}
#tet h1{margin-top:clamp(10px,2.4vh,22px);font:700 clamp(38px,7.4vh,68px)/1.12 var(--tua);text-shadow:0 3px 14px rgba(0,0,0,.6)}
#tet h1 em{font-style:normal;color:#ffd06a}
#tet .tt-ta{margin-top:clamp(8px,2vh,20px);max-width:470px;font-size:clamp(16px,2.2vh,20px);color:#efe0c4}
.tt-hang{display:flex;flex-wrap:wrap;gap:14px;margin-top:clamp(14px,3vh,30px)}
#tet .tt-vao{display:flex;align-items:center;justify-content:center;gap:10px;min-height:58px;padding:0 30px;border:0;border-radius:30px;background:linear-gradient(#ffe08a,#efab3c);color:#3a1206;font-size:20px;font-weight:700;box-shadow:0 0 34px rgba(255,170,60,.45)}
#tet .tt-dao{min-height:58px;padding:0 26px;border-radius:30px;border:1px solid rgba(233,196,119,.6);background:rgba(20,6,12,.4);font-size:18px}
#tet ol{width:100%;max-width:430px;margin-top:clamp(12px,3vh,28px);counter-reset:n;font-size:clamp(15px,2vh,18px)}
.tt-cua li{display:flex;align-items:center;gap:14px;padding:clamp(5px,1.1vh,11px) 0;border-top:1px solid rgba(233,196,119,.26);counter-increment:n}
.tt-cua li::before{content:counter(n);width:22px;color:#e9c477}
.tt-cua li span{flex:1}.tt-cua li small{font-size:15px;color:#d8c9ab}
.tt-nhacloa{display:flex;gap:10px;margin-top:16px!important;color:#d8c9ab}
.tt-cho{background:radial-gradient(circle at 50% 45%,#4b1218,#14060c 70%)}
#tet[data-man=cho]>.tt-cho{display:grid;place-content:center;justify-items:center;gap:18px;font-size:19px}
.tt-cho .tt-trong{width:110px!important;height:110px!important;animation:tt-xoay 9s linear infinite}
@keyframes tt-xoay{to{transform:rotate(1turn)}}
/* màn xem */
.tt-san,.tt-toi{position:absolute;inset:0}
.tt-san{touch-action:none;cursor:grab}.tt-san:active{cursor:grabbing}
.tt-toi{pointer-events:none;background:linear-gradient(rgba(18,4,12,.78),rgba(18,4,12,0) 17%,rgba(18,4,12,0) 58%,rgba(18,4,12,.92) 88%),linear-gradient(90deg,rgba(18,4,12,.6),rgba(18,4,12,0) 16%)}
.tt-xemman header{position:absolute;left:calc(32px + var(--al));right:calc(32px + var(--ar));top:calc(22px + var(--at));display:flex;align-items:center;gap:16px;pointer-events:none}
.tt-xemman header button,.tt-to-nho{pointer-events:auto}
.tt-td{flex:1;min-width:0}
#tet h2{font:700 clamp(20px,1.6vw,30px)/1.25 var(--tua);text-shadow:0 2px 8px #14040a}
.tt-td p{display:flex;align-items:center;gap:10px;font-size:17px;color:#efe0c4;text-shadow:0 1px 5px #14040a}
.tt-td p i{width:10px;height:10px;border-radius:50%;background:#ff4a3a;box-shadow:0 0 10px #ff4a3a}
.tt-phai{display:flex;align-items:center;gap:12px}
.tt-xem{display:flex;align-items:center;gap:10px;height:50px;padding:0 20px;border-radius:26px;font-size:17px;font-weight:600;${KINH}}
.tt-xem svg{color:#e9c477}
#tet .tt-tron{width:52px;height:52px;min-height:0;padding:0;display:grid;place-items:center;border-radius:50%;${KINH}}
#tet .tt-tron:hover{background:#4a1a1c}
.tt-to-nho{position:absolute;right:120px;top:62px;display:flex;align-items:center;gap:12px;padding:12px 18px;border-radius:14px;${KINH}}
.tt-gon{display:none!important}
.tt-cam{position:absolute;left:calc(32px + var(--al));top:max(130px,23vh);display:flex;flex-direction:column;gap:clamp(8px,1.6vh,16px)}
.tt-cam>div{display:flex;flex-direction:column;align-items:center;gap:5px;font-size:15px;font-weight:600;text-shadow:0 1px 4px #1a060c}
.tt-bay{position:absolute;left:calc(80px + var(--al));bottom:30vh;pointer-events:none}
.tt-bay i{position:absolute;left:var(--x);animation:tt-bay var(--d) ease-out both}
.tt-bay svg{width:34px!important;height:34px!important;fill:currentColor!important;fill-opacity:.35!important;filter:drop-shadow(0 0 8px currentColor)}
@keyframes tt-bay{0%{transform:scale(.4);opacity:0}12%{transform:translateY(-6vh) scale(1.1);opacity:1}100%{transform:translate(calc(var(--x)*.6),-46vh) scale(.9) rotate(14deg);opacity:0}}
.tt-chuc{position:absolute;right:calc(32px + var(--ar));top:calc(112px + var(--at));width:330px;padding:16px 18px 18px;border-radius:18px;${KINH}}
#tet h3{display:flex;align-items:center;gap:10px;font-size:19px;color:#e9c477}
.tt-chuc ul{display:flex;flex-direction:column;gap:9px;max-height:min(30vh,250px);margin-top:10px!important;overflow:auto;overflow-wrap:anywhere;scrollbar-width:thin;scrollbar-color:rgba(233,196,119,.4) transparent}
.tt-chuc ul:empty::after{content:"Bạn gửi lời chúc đầu tiên nhé.";color:#d8c9ab}
.tt-nhanh{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
#tet .tt-nhanh button{min-height:34px;padding:2px 12px;border-radius:17px;border:1px solid rgba(233,196,119,.4);background:rgba(0,0,0,.3);font-size:14px;font-weight:400}
.tt-chuc form{display:flex;gap:10px;margin-top:12px}
.tt-chuc input{flex:1;min-width:0;height:48px;padding:0 18px;border-radius:24px;border:1px solid rgba(233,196,119,.4);background:rgba(0,0,0,.35);color:#fbf1dc;font:inherit;user-select:text;-webkit-user-select:text}
#tet .tt-gui{width:48px;height:48px;background:#efab3c;color:#3a1206;border-color:#efab3c}
.tt-loi{position:absolute;left:18%;right:18%;bottom:calc(232px + var(--ab));text-align:center;pointer-events:none}
#tet .tt-cau{--p:0%;display:inline;font-size:clamp(24px,2.4vw,44px);line-height:1.3;font-weight:700;background:linear-gradient(90deg,#ffd45a var(--p),#fff var(--p));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 3px rgba(40,4,10,.95)) drop-shadow(0 0 14px rgba(120,10,40,.7))}
.tt-cau2{min-height:1.4em;font-size:clamp(16px,1.3vw,24px);font-weight:600;color:#f3dfc6;text-shadow:0 2px 5px #1a060c}
.tt-que{position:absolute;left:calc(32px + var(--al));bottom:calc(214px + var(--ab));display:flex;align-items:center;gap:12px;padding:10px 16px;border-radius:18px;font-size:15px;line-height:1.3;font-weight:600;${KINH}}
#tet [data-que]{width:28px;height:44px;min-height:0;padding:0;border:2px solid transparent;border-radius:14px;background:var(--c);box-shadow:0 0 16px var(--c)}
#tet [data-que][aria-pressed=true]{border-color:#fff}
.tt-may{position:absolute;left:calc(32px + var(--al));right:calc(32px + var(--ar));bottom:calc(92px + var(--ab));display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:12px}
.tt-daumay,.tt-que2{display:none!important}
#tet .tt-may>button{position:relative;aspect-ratio:16/9;min-height:0;padding:0;overflow:hidden;border-radius:10px;border:3px solid rgba(233,196,119,.32);background:#1a0a0e}
#tet .tt-may>button[aria-pressed=true]{border-color:#ffd06a}
#tet .tt-may>button.phat{border-color:#ff4a3a}
.tt-may img{display:block;width:100%;height:100%;object-fit:cover}
.tt-may>button:not(.tt-tudong) span{position:absolute;left:0;right:0;bottom:0;padding:14px 8px 4px;background:linear-gradient(transparent,rgba(18,4,10,.92));font-size:14px;line-height:1.3;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#tet .tt-tudong{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:linear-gradient(#7d1a16,#4a0d10)!important;font-size:13px;line-height:1.15}#tet .tt-tudong svg{width:22px;height:22px}
.tt-tudong svg{color:#e9c477}
.tt-tien{position:absolute;left:calc(32px + var(--al));right:calc(32px + var(--ar));bottom:calc(34px + var(--ab));display:flex;gap:10px}
.tt-tien>div{--p:0;min-width:0;font-size:15px;color:#d8c9ab;white-space:nowrap}
.tt-tien i{display:block;height:6px;margin-bottom:6px;border-radius:3px;background:linear-gradient(90deg,#efab3c calc(var(--p)*100%),rgba(255,240,210,.28) calc(var(--p)*100%))}
.tt-tien span{display:block;overflow:hidden;text-overflow:ellipsis}
.tt-tien .dang{color:#ffe9b8;font-weight:700}
.tt-sau,.tt-nutduoi{display:none!important}
/* que sáng của mình, vẫy ở mép dưới màn hình */
.tt-quecam{position:absolute;left:50%;bottom:-40px;width:0;height:0;pointer-events:none;opacity:0;transition:opacity .3s}
.vay .tt-quecam{opacity:1}
.tt-quecam i{position:absolute;left:-17px;bottom:0;width:34px;height:min(300px,38vh);border-radius:17px;transform-origin:50% 130%;background:linear-gradient(90deg,var(--que),#fff 50%,var(--que));box-shadow:0 0 30px 8px var(--que),0 0 90px 20px var(--que);animation:tt-vay var(--phach) ease-in-out infinite alternate}
@keyframes tt-vay{from{transform:rotate(-24deg)}to{transform:rotate(24deg)}}
.tt-chopsang{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
.chop .tt-chopsang{animation:tt-chop .5s ease-out}
@keyframes tt-chop{from{opacity:.85}to{opacity:0}}
.tt-bao{position:absolute;left:50%;top:calc(96px + var(--at));transform:translateX(-50%);max-width:calc(100% - 40px);padding:9px 20px!important;border-radius:22px;text-align:center;${KINH}}
/* ngồi yên thì nút mờ đi, chỉ còn sân khấu và chữ hát */
.tt-xemman header,.tt-cam,.tt-chuc,.tt-que,.tt-may,.tt-nutduoi,.tt-toi{transition:opacity .6s}
#tet.nghi header,#tet.nghi .tt-cam,#tet.nghi .tt-chuc,#tet.nghi .tt-que,#tet.nghi .tt-may,#tet.nghi .tt-nutduoi{opacity:0}
#tet.nghi .tt-toi{opacity:.55}
@media(max-height:760px) and (min-width:1101px){.tt-chuc ul{max-height:20vh}.tt-nhanh{display:none}.tt-cam{top:112px;gap:8px}.tt-cam span{display:none}}
/* màn hẹp hay thấp: nút gọn lại, góc máy nằm trong tấm trượt */
@media(max-width:1100px),(max-height:620px){
.tt-gon{display:block!important}.tt-gon[hidden]{display:none!important}.tt-dai,.tt-xem,#tet .tt-chup,#tet .tt-to{display:none!important}
.tt-xemman header{left:calc(14px + var(--al));right:calc(14px + var(--ar));top:calc(12px + var(--at));gap:10px}
.tt-xemman header .tt-trong{width:42px!important;height:42px!important}
#tet h2{font:700 16px/1.3 "Segoe UI",Arial,sans-serif}.tt-td p{font-size:14px}
#tet .tt-tron{width:48px;height:48px}
.tt-to-nho{right:60px;top:52px}
.tt-cam{left:auto;right:calc(14px + var(--ar));top:auto;bottom:calc(248px + var(--ab));gap:9px}.tt-cam span{display:none}
.tt-bay{left:auto;right:calc(60px + var(--ar));bottom:calc(260px + var(--ab))}
.tt-que{display:none}
.tt-nutduoi{position:absolute;left:calc(14px + var(--al));right:calc(14px + var(--ar));bottom:calc(48px + var(--ab));display:flex!important;gap:10px}
#tet .tt-nutduoi .tt-tron{width:58px;height:58px}
#tet .tt-vay{flex:1;display:flex;align-items:center;justify-content:center;gap:10px;min-height:58px;border:0;border-radius:30px;background:var(--que);color:#2a0612;font-size:18px;font-weight:700;box-shadow:0 0 26px var(--que)}
.tt-tien{left:calc(14px + var(--al));right:calc(14px + var(--ar));bottom:calc(34px + var(--ab));gap:5px}.tt-tien span{display:none}.tt-tien i{height:5px;margin:0}
#tet .tt-sau{display:block!important;position:absolute;left:calc(14px + var(--al));bottom:calc(10px + var(--ab));font-size:14px;color:#d8c9ab}
.tt-loi{left:14px;right:14px;bottom:calc(120px + var(--ab))}#tet .tt-cau{font-size:clamp(20px,5.6vw,26px)}.tt-cau2{font-size:15px}
.tt-chuc{left:calc(14px + var(--al));right:auto;top:auto;bottom:calc(222px + var(--ab));width:min(250px,64vw);padding:0;border:0;background:none;pointer-events:none}
#tet .tt-chuc h3,.tt-chuc form,.tt-nhanh{display:none}
.tt-chuc ul{max-height:88px;gap:3px;margin:0!important;padding:7px 12px!important;border-radius:14px;background:rgba(26,10,14,.66);font-size:14px;line-height:1.4;overflow:hidden;justify-content:flex-end}
.tt-chuc ul:empty{display:none}
#tet.viet .tt-chuc{z-index:3;right:calc(14px + var(--ar));width:auto;bottom:calc(12px + var(--ab));padding:12px;border-radius:18px;pointer-events:auto;background:rgba(26,10,14,.94);border:1px solid rgba(233,196,119,.5)}
#tet.viet .tt-chuc h3,#tet.viet .tt-chuc form{display:flex}#tet.viet .tt-nhanh{display:flex}
.tt-may{z-index:4;left:0;right:0;bottom:0;max-height:calc(100% - 60px);overflow:auto;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:12px calc(16px + var(--ar)) calc(16px + var(--ab)) calc(16px + var(--al));border-radius:26px 26px 0 0;border-top:1px solid rgba(233,196,119,.5);background:#210c12;transform:translateY(102%);visibility:hidden;transition:transform .3s,visibility .3s}
#tet.tam .tt-may{transform:none;visibility:visible}
.tt-daumay{display:flex!important;grid-column:1/-1;align-items:center;justify-content:space-between}
#tet .tt-may>.tt-tudong{grid-column:1/-1;aspect-ratio:auto;flex-direction:row;min-height:48px;gap:10px;font-size:16px}
.tt-que2{display:block!important;grid-column:1/-1}.tt-que2>div{display:flex;gap:10px;margin-top:8px}
#tet .tt-que2 [data-que]{flex:1;height:46px;border-width:3px;border-radius:23px}
}
@media(max-width:700px){.tt-cua::before{background:linear-gradient(rgba(20,6,12,.15),rgba(20,6,12,.55) 16%,rgba(20,6,12,.96) 52%)}.tt-trongcua{justify-content:flex-end;align-items:center;text-align:center;padding-left:24px;padding-right:24px}.tt-hang{flex-direction:column;width:100%}#tet h1{font-size:min(11vw,52px)}#tet ol{text-align:left}.tt-hieu{text-shadow:0 1px 4px #14060c}.tt-hieu span{font-size:16px}}
/* điện thoại nằm ngang */
@media(max-height:480px) and (orientation:landscape){.tt-may{grid-template-columns:repeat(5,minmax(0,1fr))}.tt-nutduoi{left:auto;width:330px}.tt-cam{bottom:calc(118px + var(--ab));gap:6px}#tet .tt-cam .tt-tron{width:42px;height:42px}#tet .tt-cam .tt-gon{display:none!important}.tt-loi{right:350px;text-align:left;bottom:calc(50px + var(--ab))}.tt-chuc{bottom:calc(124px + var(--ab))}.tt-sau{display:none!important}.tt-nutduoi{bottom:calc(46px + var(--ab))}.tt-bay{bottom:120px}}
@media(prefers-reduced-motion:reduce){.tt-quecam i,.tt-cho .tt-trong{animation-duration:6s}}
`;
