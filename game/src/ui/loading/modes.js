// Màn chọn chế độ của bản web, hiện trước khi tải bất cứ dữ liệu nào: chọn gì thì trang chỉ tải phần của chế độ đó.
// Tất cả cùng một bản đồ xã Thạch Quảng, khác nhau ở chỗ được đưa tới. Chế độ ghi trong địa chỉ trang:
//   #xa=1          tham quan: cả xã, đi tới đâu nạp tới đó
//   #xa=1&tet=1    như trên, đứng luôn giữa phố trước sân khấu đêm hội Tết (concert/)
//   #m=1&ban=1     chiến trường, đấu súng: chỉ khu quanh ngã tư trung tâm (shooter/); thêm &phong=TK01 thì vào thẳng phòng đó
//   #m=1&ban=1&con=1  chiến trường, ném còn: cùng khu và cùng luật với đấu súng (nem-con/)
//   #dua=1&m=<số>  chiến trường, chạy đua: vào thẳng phòng, chỉ tải bản đồ của phòng
//   #m=<số>        đang ở trong xã rồi vào trận đua; xong thì về lại xã
import anhBan from '../maps/shooter.webp';
import anhCon from '../maps/nem-con.webp';
import anhTet from '../maps/tet.webp';
import {nhacCai} from './app-mode.js';

const H = location.hash;
export const DUA = /[#&]dua=1/.test(H), BAN = /[#&]ban=1/.test(H);
const doc = k => { try { return localStorage.getItem('chaybay.' + k); } catch { return null; } };
const ghi = (k, v) => { try { localStorage.setItem('chaybay.' + k, v); } catch {} };
// XUAT: tools/bake-village.mjs cần cả xã. Mở thẳng địa chỉ phòng đua mà chưa có tên thì vẫn phải qua màn này để nhập tên
export const DA_CHON = DUA ? doc('dk') == 1 && !!doc('ten') : BAN || /[#&](xa=1|m=\d)/.test(H) || !!window.XUAT;
const di = h => { window.ROI = 1; location.hash = h; location.reload(); };

const KIEU = `
#cd{position:fixed;inset:0;z-index:60;overflow:auto;display:grid;padding:calc(14px + var(--at)) calc(16px + var(--ar)) calc(14px + var(--ab)) calc(16px + var(--al));background:rgba(20,12,8,.86)}
#cd>div{margin:auto;width:min(1080px,100%)}
#cd h1{margin:0 0 2px;font:700 clamp(30px,5vw,58px)/1.1 var(--tua);color:#fff}
#cd p{margin:0;font-size:clamp(14px,1.5vw,17px);line-height:1.45;color:var(--mo)}
#cd-hang{display:grid;grid-template-columns:2fr 3fr;gap:clamp(12px,2vw,24px);margin-top:clamp(12px,3vh,28px)}
#cd section>h2{margin:0 0 8px;font-size:clamp(17px,1.8vw,21px);color:var(--vang)}
#cd section>div{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:clamp(12px,2vw,24px)}
#cd .the{display:flex;flex-direction:column;padding:0;overflow:hidden;text-align:left;border-radius:8px;background:var(--go)}
#cd .the i{display:block;width:100%;height:clamp(84px,27vh,230px);background:center/cover}
#cd .the span{display:block;padding:10px 14px 14px}
#cd .the b{display:block;margin-bottom:3px;font-size:clamp(18px,2vw,23px);line-height:1.2;color:#fff}
#cd .the small{display:block;font-size:clamp(13px,1.35vw,16px);line-height:1.4;color:var(--mo)}
#cd .the:hover{background:#4a2817}
#cd form{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin-top:18px;padding:14px;border:1px solid var(--vien);border-radius:8px;background:var(--go)}
#cd label{flex:1 1 220px;font-size:15px}
#cd input{display:block;width:100%;margin-top:4px;padding:9px 12px;font:inherit;font-size:17px;color:#fff;border:1px solid var(--vien);border-radius:4px;background:rgba(0,0,0,.35)}
#cd form button,#cd-dong{min-height:44px;padding:6px 20px;font-size:16px;font-weight:600}
#cd-dong{margin-top:16px}
#cd-app{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px;padding:10px 14px;border:1px solid var(--vien);border-radius:8px;background:var(--go)}
#cd-app p{flex:1 1 240px}
#cd-app b{display:block;color:var(--vang)}
#cd-app button{min-height:44px;padding:6px 16px}
#cd-app button[hidden]{display:none}
#cd #cd-cai{background:var(--vang);color:#2a1708;font-weight:600}
#cd.nho #cd-hang{grid-template-columns:1fr}
@media(orientation:portrait) and (max-width:700px){#cd-hang{grid-template-columns:1fr}#cd section>div{grid-auto-flow:row}#cd .the{flex-direction:row}#cd .the i{width:36%;height:auto;min-height:96px;flex:none}}
@media(orientation:landscape) and (max-height:480px){#cd h1{font-size:26px}#cd .the i{height:26vh}#cd .the span{padding:7px 11px 9px}#cd-hang{margin-top:10px}}
`;

const the = (id, anh, ten, ta) => `<button type="button" class="the" id="${id}"><i style="background-image:url('${anh}')"></i><span><b>${ten}</b><small>${ta}</small></span></button>`;

/* chiTran: đang ở trong xã, chỉ hỏi loại chiến trường. khiDua: trong xã thì vào phòng ngay, không tải lại trang */
export function chon({chiTran = false, khiDua} = {}) {
  if (document.getElementById('cd'))
    return;
  if (!document.getElementById('cd-kieu')) {
    const s = document.createElement('style');
    s.id = 'cd-kieu';
    s.textContent = KIEU;
    document.head.append(s);
  }
  const e = document.createElement('div'), A = window.ANH_MAN;
  e.id = 'cd';
  e.className = chiTran ? 'nho' : '';
  e.setAttribute('role', 'dialog');
  e.setAttribute('aria-label', chiTran ? 'Chọn loại chiến trường' : 'Chọn chế độ chơi');
  e.innerHTML = `<div><h1>${chiTran ? 'Vào chiến trường' : 'Lạc Hồng'}</h1><p>${chiTran ? 'Chọn cách chơi, bạn được đưa tới đúng chỗ đó trong xã.' : 'Một bản đồ xã Thạch Quảng, chọn chỗ bạn muốn tới. Máy chỉ tải phần của chế độ bạn chọn.'}</p>
<div id="cd-hang">${chiTran ? '' : `<section><h2>Tham quan</h2><div>${the('cd-xa', A[1], 'Dạo xã Thạch Quảng', 'Nhập vai đi khắp xã, gặp người khác. Đi tới đâu tải bản đồ tới đó.')}${the('cd-tet', anhTet, 'Đêm hội Tết 2027', 'Xuống phố đi lại, nhảy múa, nhặt lì xì quanh sân khấu giữa Ngã Ba. Lên đèn mỗi tối từ 18 giờ.')}</div></section>`}
<section><h2>Chiến trường</h2><div>${the('cd-con', anhCon, 'Ném còn', 'Đội Xanh đấu Đội Đỏ quanh Ngã Ba bằng quả còn và chiêu thức: mỗi người một mạng, có ô tô. Đấu với máy.')}${the('cd-ban', anhBan, 'Đấu súng', 'Cảnh sát đấu trộm quanh Ngã Ba: mỗi người một mạng, có ô tô. Đấu với máy, hay lập phòng rủ bạn bè.')}${the('cd-dua', A[2], 'Chạy đua', '<span id="cd-phong" style="padding:0">Hai đội chạy đua, né bẫy, ra chiêu.</span>')}</div></section></div>
<form hidden><label>Tên của bạn trong phòng đua<input maxlength="14" autocomplete="off" spellcheck="false"></label><button>Vào phòng</button></form>
${chiTran ? '<button type="button" id="cd-dong">Ở lại xã</button>' : ''}</div>`;
  document.body.append(e);
  if (!chiTran)
    document.getElementById('tai-hop').style.visibility = 'hidden'; // chưa tải gì nên chưa có tiến độ để xem
  const $ = q => e.querySelector(q), dong = () => { e.remove(); removeEventListener('keydown', phim, true); };
  // phím bấm ở đây không được lọt xuống nhân vật đang đứng trong xã
  const phim = ev => {
    if (ev.code == 'Escape' && chiTran)
      dong();
    ev.stopPropagation();
  };
  addEventListener('keydown', phim, true);
  // hỏi máy chủ xem phòng đua đang ở bản đồ nào để tải đúng bản đồ đó
  let man = 1;
  const hoi = fetch('/status').then(r => r.json()).then(x => {
    man = x.man ?? 1;
    if (x.trongPhong)
      $('#cd-phong').textContent = `Đang có ${x.trongPhong} người trong phòng${x.pha == 'dua' ? ', trận đang chạy' : ''}. Hai đội né bẫy, ra chiêu.`;
  }).catch(() => {});
  const vaoDua = async () => {
    await Promise.race([hoi, new Promise(r => setTimeout(r, 1200))]);
    di('dua=1&m=' + man);
  };
  $('#cd-xa')?.addEventListener('click', () => di('xa=1'));
  $('#cd-tet')?.addEventListener('click', () => di('xa=1&tet=1'));
  $('#cd-con').onclick = () => di('m=1&ban=1&con=1');
  $('#cd-ban').onclick = () => di('m=1&ban=1');
  $('#cd-dua').onclick = () => {
    if (khiDua) {
      dong();
      return khiDua();
    }
    if (doc('dk') == 1 && doc('ten'))
      return vaoDua();
    $('form').hidden = false;
    $('input').focus();
    $('form').scrollIntoView({block: 'nearest'});
  };
  $('form').onsubmit = ev => {
    ev.preventDefault();
    const t = $('input').value.replace(/\s+/g, ' ').trim();
    if (!t)
      return $('input').focus();
    ghi('ten', t);
    ghi('dk', 1);
    vaoDua();
  };
  if (chiTran)
    $('#cd-dong').onclick = dong;
  else
    nhacCai(e.firstElementChild);
  $('.the').focus({preventScroll: true});
}

window.CHE_DO = {chon, ve: () => di('')}; // ve: về màn này để đổi chế độ
