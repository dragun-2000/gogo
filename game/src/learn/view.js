// Khung chữ và nút của bài học: thanh trên, lời nói, khối từ, lựa chọn. Chữ to, nút to, sáng màu.
const HINH = {
  loa: 'M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11',
  cham: 'M4 16c0-5 3-8 7-8s7 3 7 8M2 16h18M18 14c3 0 4-1.500 4-3.500S20.500 8 19.500 9M6 16v3M16 16v3',
  ve: 'M15 5l-7 7 7 7', chu: 'M4 6h16v10H10l-4 4v-4H4zM8 10h8M8 13h5', mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4'
};
export const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${HINH[k]}"/></svg>`;

const KIEU = `
body.hb{background:#bfe3f5}
body.hb>*:not(canvas):not(#tai):not(#hb){display:none!important}
body.hb>canvas{position:fixed;inset:0;cursor:default}
#hb{--muc:#2b2340;position:fixed;inset:0;z-index:5;pointer-events:none;font:600 18px/1.35 "Segoe UI",Arial,sans-serif;color:var(--muc);user-select:none;-webkit-user-select:none}
#hb [hidden]{display:none!important}
#hb button{min-height:48px;padding:8px 18px;border:0;border-radius:16px;background:#fff;color:var(--muc);font-weight:700;font-size:inherit;box-shadow:0 4px 0 rgba(43,35,64,.2);touch-action:manipulation;pointer-events:auto;transition:transform .1s}
#hb button:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(43,35,64,.2)}
#hb button:focus-visible{outline:4px solid #ffb300;outline-offset:2px}
#hb button:disabled{opacity:.45;cursor:default}
#hb button.chinh{background:#1f9d57;color:#fff;font-size:20px;padding:10px 28px;box-shadow:0 4px 0 #12683a}
#hb svg{width:26px;height:26px;display:block}
#hb-tren{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;gap:12px;padding:calc(10px + var(--at,0px)) calc(12px + var(--ar,0px)) 8px calc(12px + var(--al,0px))}
#hb-tren button{padding:8px 11px;flex:none}
#hb-buoc{flex:1;display:flex;gap:6px;max-width:440px;margin:0 auto}
#hb-buoc i{flex:1;height:12px;border-radius:6px;background:rgba(255,255,255,.94);box-shadow:inset 0 0 0 2px rgba(43,35,64,.14);overflow:hidden}
#hb-buoc i::after{content:"";display:block;height:100%;border-radius:6px;background:#ffb300;transform:scaleX(var(--k,0));transform-origin:0 50%;transition:transform .4s}
#hb-duoi{position:absolute;left:0;right:0;bottom:0;display:grid;justify-items:center;gap:10px;padding:0 calc(14px + var(--ar,0px)) calc(14px + var(--ab,0px)) calc(14px + var(--al,0px))}
#hb-viec{margin:0;padding:5px 16px;border-radius:14px;background:#ffdf7e;font-size:17px;text-align:center}
#hb-loi{display:flex;align-items:center;gap:12px;max-width:min(760px,100%);padding:10px 12px 10px 18px;border-radius:20px;background:#fff;box-shadow:0 4px 18px rgba(43,35,64,.18);pointer-events:auto}
#hb-loi div{min-width:0}
#hb-loi small{display:block;font-size:14px;color:#c2476a}
#hb-loi b{display:block;font-size:clamp(20px,2.5vw,27px);line-height:1.2}
#hb-loi em{display:block;font:500 16px/1.3 inherit;font-style:normal;font-size:16px;color:#6a6280}
#hb-loi span{display:flex;gap:6px}
#hb-loi button{padding:9px;min-width:46px;background:#e9f4ff;box-shadow:none}
#hb-lam{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;max-width:860px}
#hb-lam:empty{display:none}
#hb-o{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;padding:8px;border-radius:18px;background:rgba(255,255,255,.72)}
#hb-o [lang],#hb-kho [lang]{font-size:clamp(18px,2.3vw,23px);padding:8px 16px;color:#fff;background:var(--m);box-shadow:0 4px 0 var(--d)}
#hb-o>i{display:grid;place-items:center;min-width:84px;height:48px;border:3px dashed var(--m);border-radius:16px;opacity:.75}
#hb-kho{display:flex;flex-wrap:wrap;justify-content:center;gap:9px;width:100%}
#hb .dong{--m:#d8403c;--d:#982724}#hb .vat{--m:#2a72cf;--d:#1b4d90}#hb .cho{--m:#a66a00;--d:#6f4700}#hb .tu{--m:#6b4fc0;--d:#473386}
#hb .nhac{animation:hb-nhun .7s infinite alternate}
#hb .lac{animation:hb-lac .35s}
@keyframes hb-nhun{to{transform:translateY(-7px) scale(1.05)}}
@keyframes hb-lac{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
#hb-nhan{position:absolute;left:0;top:0;padding:4px 14px;border-radius:14px;background:#fff;font-size:24px;box-shadow:0 3px 10px rgba(43,35,64,.25);text-align:center;white-space:nowrap}
#hb-nhan small{display:block;font-size:15px;font-weight:500;color:#6a6280}
#hb-to{position:absolute;inset:0;display:grid;place-items:safe center;overflow:auto;padding:16px;background:rgba(43,35,64,.35);pointer-events:auto}
#hb-to>div{width:min(560px,100%);padding:24px;border-radius:26px;background:#fffaf0;text-align:center;box-shadow:0 12px 40px rgba(43,35,64,.35)}
#hb-to h1{margin:0 0 4px;font-size:clamp(28px,5vw,40px);line-height:1.1}
#hb-to p{margin:6px 0 14px;font-weight:500}
#hb-to .nho{font-size:15px;color:#6a6280}
#hb-dau{display:inline-grid;place-items:center;width:132px;height:132px;margin:4px 0 10px;border:6px double #d8403c;border-radius:50%;color:#d8403c;font-size:19px;line-height:1.15;transform:rotate(-9deg);animation:hb-dong .45s both}
@keyframes hb-dong{from{transform:rotate(10deg) scale(2.4);opacity:0}}
#hb-tu{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:0 0 14px;padding:0;list-style:none}
#hb-tu li{padding:5px 13px;border-radius:12px;background:#dff5e6}
#hb-tu li.on{background:#ffe7b3}
#hb-tu small{display:block;font-size:13px;font-weight:500}
#hb-nut{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
@media(max-width:600px){#hb-o [lang],#hb-kho [lang]{font-size:17px;padding:8px 11px}#hb-o>i{min-width:62px}#hb-o{gap:4px}}
@media(max-height:480px) and (orientation:landscape){#hb-duoi{left:55%;top:0;align-content:safe center;overflow-y:auto;padding-left:0;padding-top:8px}#hb-buoc{margin:0 50% 0 0}#hb-o>i{min-width:54px}#hb-o [lang],#hb-kho [lang]{font-size:17px;padding:4px 10px;min-height:38px}#hb #hb-loi button{min-height:40px;padding:7px}}
@media(max-height:480px){#hb{font-size:16px}#hb-duoi{gap:6px;padding-bottom:calc(8px + var(--ab,0px))}#hb-loi{padding:5px 8px 5px 14px}#hb-loi b{font-size:20px}#hb-viec{font-size:15px;padding:3px 12px}#hb button{min-height:42px;padding:6px 14px}#hb-o{padding:4px}#hb-o>i{height:42px}#hb-to>div{padding:14px 20px}#hb-to{padding:6px}#hb-to h1{font-size:25px}#hb-dau{float:left;width:84px;height:84px;margin:0 0 0 8px;font-size:14px}#hb-tu{clear:both}#hb-kho,#hb-lam{gap:7px}#hb-to p{margin:4px 0 8px}#hb-tu{margin-bottom:8px}}
@media(max-height:480px) and (orientation:landscape){#hb-loi{gap:6px}#hb-loi b{font-size:18px}#hb-loi small{display:none}#hb-duoi:has(#hb-o:not([hidden])) em{display:none}}
@media(prefers-reduced-motion:reduce){#hb .nhac{outline:4px solid #ffb300}#hb *{animation:none!important}}
`;

export function khungHoc({thoat, ngheLai}) {
  const s = document.createElement('style'), e = document.createElement('div');
  s.textContent = KIEU;
  document.head.append(s);
  document.body.classList.add('hb');
  e.id = 'hb';
  e.innerHTML = `<div id="hb-tren"><button id="hb-thoat" aria-label="Thoát bài học">${svg('ve')}</button><div id="hb-buoc" role="progressbar" aria-label="Tiến độ bài học" aria-valuemin="0" aria-valuemax="6">${'<i></i>'.repeat(6)}</div></div>
<div id="hb-nhan" hidden></div>
<div id="hb-duoi"><p id="hb-viec" hidden></p><div id="hb-loi" hidden><div aria-live="polite"><small></small><b lang="en"></b><em></em></div><span><button id="hb-chu" aria-label="Xem chữ">${svg('chu')}</button><button id="hb-nghe" aria-label="Nghe lại">${svg('loa')}</button><button id="hb-cham" aria-label="Nghe chậm">${svg('cham')}</button></span></div><div id="hb-o" hidden></div><div id="hb-kho" hidden></div><div id="hb-lam"></div></div>
<div id="hb-to" role="dialog" hidden><div></div></div>`;
  document.body.append(e);
  const $ = q => e.querySelector(q);
  $('#hb-thoat').onclick = thoat;
  $('#hb-nghe').onclick = () => ngheLai();
  $('#hb-cham').onclick = () => ngheLai(true);
  const hienChu = co => { $('#hb-loi b').textContent = co ? loi.t : 'Nghe nhé...'; $('#hb-loi em').textContent = co && loi.vi || ''; $('#hb-chu').hidden = co; };
  let loi = {t: ''}, dangO = -1, cao = 0;
  $('#hb-chu').onclick = () => hienChu(true);
  const o = {
    e, $, hienChu,
    viec(t) { $('#hb-viec').textContent = t || ''; $('#hb-viec').hidden = !t; },
    buoc(i, k = 0) { if (i != dangO) { dangO = i; cao = 0; } e.querySelectorAll('#hb-buoc i').forEach((b, j) => b.style.setProperty('--k', j < i ? 1 : j == i ? k : 0)); $('#hb-buoc').setAttribute('aria-valuenow', i); },
    loi(t, {ten = '', vi = '', an = false} = {}) {
      loi = {t, vi};
      $('#hb-loi').hidden = !t;
      $('#hb-loi small').textContent = ten;
      hienChu(!an);
    },
    nhan(vt, t, vi) { // chữ nổi cạnh món đồ
      const n = $('#hb-nhan');
      n.hidden = !vt;
      if (!vt) return;
      n.innerHTML = '<b lang="en"></b><small></small>';
      n.firstChild.textContent = t;
      n.lastChild.textContent = vi;
      const w = n.offsetWidth, h = n.offsetHeight;
      n.style.transform = `translate(${Math.max(6, Math.min(innerWidth - w - 6, vt[0] - w / 2))}px,${Math.max(64, vt[1] - h - 14)}px)`;
    },
    // các nút chọn; trả về chỉ số nút được bấm
    chon: (L, lop = '') => new Promise(r => {
      const g = $('#hb-lam');
      g.innerHTML = '';
      L.forEach((t, i) => {
        const b = document.createElement('button');
        b.textContent = t;
        b.className = lop;
        b.onclick = () => r(i);
        g.append(b);
      });
    }),
    donLam() { $('#hb-lam').innerHTML = ''; $('#hb-o').hidden = $('#hb-kho').hidden = true; },
    to(html) { $('#hb-to').hidden = !html; $('#hb-to>div').innerHTML = html || ''; return $('#hb-to>div'); },
    // phần màn hình bị che. Trong một bước chỉ tăng, không giảm: câu dài câu ngắn mà cảnh to nhỏ theo thì rối mắt, khó chạm
    cho() {
      const d = $('#hb-duoi'), ben = innerHeight <= 480 && innerWidth > innerHeight;
      if (ben) return {tren: 0, duoi: 0, phai: innerWidth * .45};
      cao = Math.max(cao, d.offsetHeight);
      return {tren: $('#hb-tren').offsetHeight, duoi: cao + 6, phai: 0};
    }
  };
  return o;
}

// Bảng ghép khối từ. L: khối đã trộn; khuon: loại của từng ô, để tô màu ô trống; phu: nút thêm cạnh nút chính
export function ghepKhoi(K, L, khuon, nut, phu = []) {
  const o = K.$('#hb-o'), kho = K.$('#hb-kho'), xep = Array(khuon.length).fill(null);
  let xong;
  const b = document.createElement('button');
  b.className = 'chinh';
  b.textContent = nut;
  const ve = () => {
    o.hidden = kho.hidden = false;
    o.replaceChildren(...xep.map((q, i) => {
      const e = document.createElement(q ? 'button' : 'i');
      e.className = q ? q.k : khuon[i];
      if (q) {
        e.textContent = q.t;
        e.lang = 'en';
        e.onclick = () => { xep[i] = null; ve(); };
      }
      return e;
    }), b, ...phu);
    kho.replaceChildren(...L.filter(q => !xep.includes(q)).map(q => {
      const e = document.createElement('button');
      e.className = q.k + (q == nhac ? ' nhac' : '');
      e.textContent = q.t;
      e.lang = 'en';
      e.onclick = () => {
        const i = xep.indexOf(null);
        if (i < 0) return;
        xep[i] = q;
        if (q == nhac) nhac = null;
        ve();
      };
      return e;
    }));
    b.disabled = xep.includes(null);
  };
  let nhac = null;
  let som = null; // bấm lúc nhân vật còn đang nói: giữ lại, nói xong là làm
  b.onclick = () => { if (xong) { const r = xong; xong = null; r([...xep]); } else som = [...xep]; };
  ve();
  return {
    cho: () => new Promise(r => { if (som) { r(som); som = null; } else xong = r; }),
    khoa(k) { o.style.pointerEvents = kho.style.pointerEvents = k ? 'none' : ''; o.querySelectorAll('button').forEach(e => { e.disabled = k; }); kho.querySelectorAll('button').forEach(e => { e.disabled = k; }); for (const e of [b, ...phu]) e.hidden = k; },
    sai(i) { // giữ phần đúng, trả phần sai về kho
      som = null;
      for (let j = i; j < xep.length; j++) xep[j] = null;
      ve();
      o.children[i]?.classList.add('lac');
    },
    xoa() { som = null; xep.fill(null); ve(); },
    nhac(can) { const i = xep.indexOf(null); nhac = can && L.find(q => q.t == can[i < 0 ? 0 : i]?.t && !xep.includes(q)) || null; ve(); }
  };
}
