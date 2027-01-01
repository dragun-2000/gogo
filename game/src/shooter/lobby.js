// Sảnh và phòng chờ của Shoot và Loạn 12 Linh Thú (../nem-con) qua mạng: bốn phòng có sẵn, tạo phòng, nhập mã, mời bạn, sẵn sàng, bắt đầu, ghép trận nhanh.
// Chỉ vẽ theo lời máy chủ (server/shooter-lobby.js, shooter-room.js), mọi luật nằm bên đó.
import {docMa, doiGhe, MA_PHONG, SO_GHE} from './net-protocol.js';
import {DOI} from './rules.js';
import {hinh} from './icons.js';

export const KIEU_SANH = `
.bs-mh input[type=text]{width:100%;min-height:44px;padding:8px 12px;font:inherit;font-size:17px;color:#fff;border:1px solid var(--net);border-radius:10px;background:rgba(255,255,255,.07);user-select:text;-webkit-user-select:text}
.bs-mh label{display:block;font-size:15px;color:var(--mo)}
.bs-mh label input{margin-top:4px}
#bs-sanh .bs-hang.lon{margin-top:12px}
#bs-sanh .bs-hang.lon button{flex:1 1 200px;min-height:62px;font:700 21px/1.1 var(--day)}#bs-sanh .bs-hang.lon .ic{width:28px;height:28px}
.bs-mh button small{display:block;font-size:14px;font-weight:400;line-height:1.35}
#bs-dangtim{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:12px;padding:12px 14px;border:1px solid var(--nhan);border-radius:12px}
#bs-dangtim b{font:700 20px/1.1 var(--day);color:var(--nhan)}
#bs-dangtim span{flex:1 1 160px;height:10px;border-radius:5px;overflow:hidden;background:rgba(255,255,255,.16)}
#bs-dangtim u{display:block;height:100%;background:var(--nhan);transform-origin:0 0;transition:transform .3s}
#bs-dangtim small{flex:1 0 100%;font-size:14px;color:var(--mo)}
#bs-dangtim button{min-height:44px;padding:4px 18px}
#bs-ds{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
#bs-ds button{padding:10px 12px;text-align:left;font-weight:600}
#bs-ds b{display:flex;justify-content:space-between;font:700 22px/1.1 var(--day)}
#bs-ds b small{font:600 14px/1.6 var(--chu);color:var(--mo)}
#bs-ds em{display:flex;flex-wrap:wrap;max-width:126px;gap:3px;margin:7px 0 5px;color:var(--nhan)}
#bs-ds em .ic{width:15px;height:17px}#bs-ds em .mat{color:#fff;opacity:.18}
#bs-ds>button>small{color:var(--mo)}
#bs-nhapma{display:flex;gap:8px;margin:10px 0 14px}
#bs-nhapma input{flex:1;min-width:0;text-transform:uppercase}
#bs-nhapma button{min-height:44px;padding:4px 18px;font-weight:600;white-space:nowrap}
.bs-mh .bs-loi{min-height:1.5em;margin:10px 0;color:#ffb3a8}
#bs-moi{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;margin-bottom:12px;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.07)}
#bs-moi b{font:700 clamp(30px,5vw,44px)/1 var(--day);letter-spacing:.05em;color:#fff;user-select:text;-webkit-user-select:text}
#bs-moi span{flex:1 1 180px;font-size:15px;line-height:1.4;color:var(--mo)}
#bs-moi button{min-height:44px;padding:4px 18px;font-weight:600}
#bs-doi2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#bs-doi2 h3{margin:0 0 6px;font-size:17px}
#bs-doi2 ul{margin:0;padding:0;list-style:none;display:grid;gap:5px}
#bs-doi2 li{display:flex;flex-wrap:wrap;gap:2px 8px;align-items:center;min-height:44px;padding:5px 12px;border-radius:10px;background:rgba(255,255,255,.09);font-weight:600}
#bs-doi2 li.trong{color:var(--mo);font-weight:400;background:none;border:1px dashed var(--net)}
#bs-doi2 li.toi{outline:2px solid var(--nhan)}
#bs-doi2 li span{flex:1 1 90px;min-width:0;overflow:hidden;text-overflow:ellipsis}
#bs-doi2 li i{font-style:normal;font-size:14px;color:#ffcf8a}
#bs-doi2 li.san i{color:#8fe07f}
#bs-doi2 li em{flex:1 0 100%;font-style:normal;font-size:13px;font-weight:600;color:var(--nhan)}
#bs-doi2 li button{min-height:36px;padding:2px 10px;font-size:14px}
#bs-vuong{margin:12px 0!important}
.bs-mh button:disabled{opacity:.45}
@media(orientation:landscape) and (max-height:480px){#bs-doi2 li{min-height:33px;padding:2px 10px}#bs-doi2 li em{flex:none}#bs-doi2 h3{margin:0 0 3px}#bs-doi2 ul{gap:4px}#bs-moi{padding:3px 12px;margin-bottom:6px}#bs-moi b{font-size:26px}#bs-moi button{min-height:38px}#bs-vuong{margin:6px 0!important;font-size:14px}.bs-mh .bs-loi{min-height:0;margin:6px 0}.bs-mh .bs-loi:empty{margin:3px 0}#bs-sanh h2{display:none}#bs-sanh label{display:flex;align-items:center;gap:12px;white-space:nowrap}#bs-sanh .bs-hang.lon{margin-top:8px}#bs-sanh .bs-hang.lon button{min-height:48px}#bs-nhapma{margin:8px 0}#bs-ds em{margin:4px 0 2px}#bs-ds button{padding:7px 12px}}
`;
// nhanh: chữ trên nút vào nhanh; them: phần riêng của trò chơi, nằm trên hai đội ở phòng chờ
export const khungSanh = ({nhanh = 'Ghép trận nhanh', them = ''} = {}) => `
<div id="bs-sanh" class="bs-mh" hidden><div><h2>Chơi với mọi người</h2>
<label>Tên của bạn<input type="text" placeholder="Nhập tên" id="bs-tenmang" maxlength="14" autocomplete="off" spellcheck="false"></label>
<div class="bs-hang lon"><button id="bs-tim" class="to">${hinh('nhanh')}${nhanh}</button><button id="bs-tao">${hinh('nhom')}Tạo phòng</button></div>
<div id="bs-dangtim" hidden><b></b><span><u></u></span><button id="bs-thoitim">Thôi tìm</button><small></small></div>
<p class="bs-loi" role="alert"></p>
<div id="bs-ds"></div>
<form id="bs-nhapma"><input type="text" maxlength="8" autocomplete="off" spellcheck="false" placeholder="Mã phòng" aria-label="Mã phòng"><button>Vào phòng</button></form>
<div class="bs-hang cuoi"><button id="bs-sanhra">${hinh('ve')}Quay lại</button></div></div></div>
<div id="bs-phong" class="bs-mh" hidden><div>
<div id="bs-moi"><b></b><span></span><button id="bs-chep">${hinh('moi')} Mời bạn bè</button></div>
${them}<div id="bs-doi2"><section><h3></h3><ul></ul></section><section><h3></h3><ul></ul></section></div>
<p id="bs-vuong" role="status"></p><p class="bs-loi" role="alert"></p>
<div class="bs-hang cuoi"><button id="bs-san" class="to"></button><button id="bs-batdau" class="to">Bắt đầu</button><button id="bs-sang"></button><button id="bs-roi">Rời phòng</button></div></div></div>`;

const TIN = {trong: 'Trống', cho: 'Đang chờ', tran: 'Đang đánh'};

// mo(màn), man(): đổi và hỏi màn đang mở. Mấy thứ riêng của trò chơi: cacMa, soGhe, doiCua(ghế), cacDoi, ten, duong: phần sau dấu # của đường dẫn mời,
// kho: tên ngăn nhớ phòng, them: {dau(người): hình đứng trước tên, ve(net)}
export function sanhMang({$, net, nho, mo, man, quayVe, cacMa = MA_PHONG, soGhe = SO_GHE, doiCua = doiGhe, cacDoi = DOI, tro = 'Shoot', duong = 'm=1&ban=1', kho = 'chaybay.banphong', them = null}) {
  const phien = v => { try { return v === undefined ? sessionStorage.getItem(kho) : v ? sessionStorage.setItem(kho, v) : sessionStorage.removeItem(kho); } catch { return null; } };
  const ten = $('bs-tenmang'), oMa = $('bs-nhapma').firstElementChild, dt = $('bs-dangtim'), loi = [...document.querySelectorAll('#bs .bs-loi')];
  let henLoi = 0, sau = null; // sau: việc làm ngay khi nối xong
  const noi = (t, lau = 6) => {
    for (const e of loi) e.textContent = t;
    clearTimeout(henLoi);
    if (t && lau) henLoi = setTimeout(() => noi(''), lau * 1000);
  };
  const el = (loai, chu, lop) => { const e = document.createElement(loai); if (chu != null) e.textContent = chu; if (lop) e.className = lop; return e; };
  ten.value = nho.get('ten') || '';

  // tên phải có trước khi vào phòng hay tìm trận
  const coTen = () => {
    const t = ten.value.replace(/\s+/g, ' ').trim();
    if (!t) {
      noi('Bạn nhập tên trước nhé.');
      ten.focus();
      return false;
    }
    nho.set('ten', t);
    if (t != net.ten) net.gui({k: 'ten', ten: t});
    return true;
  };
  const vao = ma => {
    if (!coTen()) return;
    if (!net.noi) { sau = () => vao(ma); return; }
    noi('');
    net.gui(ma ? {k: 'vaophong', ma} : {k: 'tao'});
  };

  const o = cacMa.map(ma => {
    const b = el('button');
    b.type = 'button';
    b.append(el('b', ma), el('em'), el('small'));
    b.firstChild.append(el('small'));
    b.onclick = () => vao(ma);
    $('bs-ds').append(b);
    return b;
  });
  const veSanh = () => {
    const {ds} = net;
    o.forEach((b, i) => {
      const p = ds?.d[i];
      b.disabled = !p || !net.noi || p.so >= soGhe;
      const n = p?.so || 0, t = !p ? '' : p.pha == 'tran' ? TIN.tran : n ? n >= soGhe ? 'Đã đủ người' : TIN.cho : TIN.trong;
      b.children[0].lastChild.textContent = p ? `${n}/${soGhe}` : '…';
      if (b.n !== n) b.children[1].innerHTML = Array.from({length: soGhe}, (_, i) => hinh('nguoi', i < n ? '' : 'mat')).join('');
      b.n = n;
      b.children[2].textContent = t;
      b.setAttribute('aria-label', `Phòng ${cacMa[i]}, ${n}/${soGhe} người, ${t}`);
    });
    dt.hidden = !net.tim;
    $('bs-tim').disabled = !net.noi || net.tim;
    $('bs-tao').disabled = !net.noi;
    if (net.tim) {
      const n = Math.min(soGhe, ds?.tim || 1);
      dt.children[0].textContent = `Đang tìm trận: ${n}/${soGhe} người`;
      dt.children[1].firstChild.style.transform = `scaleX(${n / soGhe})`;
      dt.children[3].textContent = n >= soGhe && ds.hetPhong ? 'Đã đủ người, đang chờ một phòng trống.' : 'Đủ người là trận tự bắt đầu.';
    }
  };

  const veHang = (g, toiLaChu, chu) => {
    if (!g) return el('li', 'Chỗ trống', 'trong');
    const li = el('li', null, (g.san ? 'san' : '') + (g.id == net.id ? ' toi' : ''));
    const d = them?.dau(g);
    if (d) li.append(d);
    li.append(el('span', g.ten), el('i', g.mat ? 'Mất mạng' : g.danh ? 'Đang đánh' : g.san ? 'Sẵn sàng' : 'Chưa sẵn sàng'));
    if (toiLaChu && g.id != net.id && !g.danh && !g.san) {
      const b = el('button', 'Mời ra');
      b.onclick = () => net.gui({k: 'duoi', id: g.id});
      li.append(b);
    }
    if (g.id == chu) li.append(el('em', 'Đội trưởng'));
    return li;
  };
  const vePhong = () => {
    const p = net.phong;
    if (!p) return;
    const i = p.ghe.findIndex(g => g?.id == net.id), toi = p.ghe[i], laChu = p.chu == net.id, n = p.ghe.filter(Boolean).length;
    $('bs-moi').children[0].textContent = p.ma;
    $('bs-moi').children[1].textContent = `${n}/${soGhe} người`;
    [...$('bs-doi2').children].forEach((e, d) => {
      const L = p.ghe.filter((g, k) => doiCua(k) == d);
      e.children[0].textContent = `${cacDoi[d].n} ${L.filter(Boolean).length}/${soGhe / 2}`;
      e.children[0].style.color = cacDoi[d].mau;
      e.children[1].replaceChildren(...L.map(g => veHang(g, laChu, p.chu)));
    });
    const tran = p.pha == 'tran';
    $('bs-vuong').textContent = tran ? 'Trận đang diễn ra, bạn vào trận sau.' : p.vuong ? p.vuong : laChu ? 'Mọi người đã sẵn sàng, bạn bấm Bắt đầu.' : 'Mọi người đã sẵn sàng, chờ đội trưởng bắt đầu.';
    $('bs-san').textContent = toi?.san ? 'Bỏ sẵn sàng' : 'Sẵn sàng';
    $('bs-san').classList.toggle('to', !toi?.san);
    $('bs-san').disabled = $('bs-sang').disabled = !!toi?.danh;
    $('bs-batdau').hidden = !laChu;
    $('bs-batdau').disabled = !!p.vuong;
    $('bs-sang').textContent = `Sang ${cacDoi[1 - doiCua(Math.max(0, i))].n}`;
    them?.ve(net);
  };

  const chep = async () => {
    const {ma} = net.phong, u = `${location.origin}${location.pathname}#${duong}&phong=${ma}`, t = `Vào đấu ${tro} với mình, phòng ${ma}: ${u}`;
    if (matchMedia('(pointer:coarse)').matches && navigator.share)
      try { return await navigator.share({text: t}); } catch (e) { if (e.name == 'AbortError') return; }
    try {
      await navigator.clipboard.writeText(t);
      noi('Đã chép lời mời, bạn dán vào tin nhắn gửi cho bạn bè nhé.');
    } catch { noi(`Gửi cho bạn bè đường dẫn này: ${u}`, 0); }
  };

  $('bs-tim').onclick = () => { if (coTen()) { net.tim = true; net.gui({k: 'tim'}); noi(''); veSanh(); } };
  $('bs-thoitim').onclick = () => { net.tim = false; net.gui({k: 'thoitim'}); veSanh(); };
  $('bs-tao').onclick = () => vao();
  $('bs-nhapma').onsubmit = e => {
    e.preventDefault();
    const ma = docMa(oMa.value, cacMa);
    ma ? vao(ma) : noi(`Mã phòng gồm ${cacMa.join(', ')}.`);
  };
  $('bs-sanhra').onclick = () => { if (net.tim) $('bs-thoitim').onclick(); quayVe(); };
  $('bs-san').onclick = () => net.gui({k: 'san', v: !net.phong.ghe.find(g => g?.id == net.id)?.san});
  $('bs-sang').onclick = () => net.gui({k: 'doi'});
  $('bs-batdau').onclick = () => net.gui({k: 'batdau'});
  $('bs-roi').onclick = () => net.gui({k: 'roi'});
  $('bs-chep').onclick = chep;

  return {
    // ma: mã phòng trong đường dẫn mời
    mo(ma) {
      mo('sanh');
      net.mo();
      noi(net.noi ? '' : 'Đang nối tới máy chủ…', 0);
      veSanh();
      if (!ma) return;
      oMa.value = ma;
      if (ten.value.trim()) vao(ma);
      else {
        noi(`Bạn được mời vào phòng ${ma}. Nhập tên rồi bấm Vào phòng.`, 0);
        ten.focus();
      }
    },
    // có đường dẫn mời, hoặc vừa tải lại trang khi đang ở trong phòng
    tuMo() {
      const ma = docMa(/[#&]phong=(\w+)/.exec(location.hash)?.[1], cacMa), cu = phien();
      if (cu) this.mo();
      else if (ma) this.mo(ma);
    },
    noi,
    nghe(x) {
      if (x.k == 'mat') noi(x.khac ? 'Bạn vừa mở game ở một thẻ khác, thẻ này dừng lại.' : 'Mất kết nối, đang nối lại…', 0);
      if (x.k == 'loi') noi(x.t);
      if (x.k == 'chao') {
        noi('');
        if (!x.phong) {
          phien(null);
          if (man() == 'phong') mo('sanh');
          if (ten.value.trim() && ten.value.trim() != x.ten) coTen();
          sau?.();
          sau = null;
        }
      }
      if (x.k == 'phong') {
        phien(x.ma);
        if (['menu', 'sanh'].includes(man())) { noi(''); mo('phong'); }
      }
      if (x.k == 'roi') {
        phien(null);
        mo('sanh');
        noi(x.t || '');
      }
      veSanh();
      vePhong();
    }
  };
}
