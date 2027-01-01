// Trang chọn của bản web, hiện trước khi tải bất cứ dữ liệu hay mã 3D nào: chọn gì thì trang chỉ tải phần đó.
// Bước một chọn Tham quan, Học tập hay Giải trí; Học tập hỏi tiếp trường nào, Giải trí hỏi tiếp trò nào.
// Tất cả cùng một bản đồ xã Thạch Quảng, khác nhau ở chỗ được đưa tới. Lựa chọn ghi trong địa chỉ trang:
//   #hoc, #choi    đang ở bước hai của trang chọn, chưa tải gì; #hoc-tieu-hoc: chọn vào lớp học hay thăm trường
//   #bai=<mã>      một bài học trong lớp riêng (main-learn.js), không tải bản đồ xã
//   #xa=1          tham quan: cả xã, đi tới đâu nạp tới đó
//   #xa=1&noi=thcs như trên, đứng luôn trước một trường (village/region/schools.js)
//   #xa=1&tet=1    như trên, đứng luôn giữa phố trước sân khấu đêm hội Tết (concert/)
//   #m=1&ban=1     chiến trường, đấu súng: chỉ khu quanh ngã tư trung tâm (shooter/); thêm &phong=TK01 thì vào thẳng phòng đó
//   #m=1&ban=1&con=1  chiến trường, ném còn: cùng khu và cùng luật với đấu súng (nem-con/)
//   #dua=1&m=<số>  chiến trường, chạy đua: vào thẳng phòng, chỉ tải bản đồ của phòng
//   #m=<số>        đang ở trong xã rồi vào trận đua; xong thì về lại xã
import anhBan from '../maps/shooter.webp';
import anhCon from '../maps/nem-con.webp';
import {CO_HOI} from '../../concert/on.js';
import anhTet from '../maps/tet.webp';
import anhMamNon from '../maps/school-kindergarten.webp';
import anhTieuHoc from '../maps/school-primary.webp';
import anhThcs from '../maps/school-lower-secondary.webp';
import anhThpt from '../maps/school-high-school.webp';
import {TRUONG} from '../../village/region/schools.js';
import anhLop from '../maps/classroom.webp';
import {BAI} from '../../learn/lessons/index.js';
import {daXong} from '../../learn/notebook.js';
import {nhacCai} from './app-mode.js';

const H = location.hash, ANH_TRUONG = {'mam-non': anhMamNon, 'tieu-hoc': anhTieuHoc, thcs: anhThcs, thpt: anhThpt};
export const DUA = /[#&]dua=1/.test(H), BAN = /[#&]ban=1/.test(H), CON = BAN && /[#&]con=1/.test(H), HOC = /[#&]bai=/.test(H);
const doc = k => { try { return localStorage.getItem('chaybay.' + k); } catch { return null; } };
const ghi = (k, v) => { try { localStorage.setItem('chaybay.' + k, v); } catch {} };
// XUAT: tools/bake-village.mjs cần cả xã. Mở thẳng địa chỉ phòng đua mà chưa có tên thì vẫn phải qua màn này để nhập tên
export const DA_CHON = DUA ? doc('dk') == 1 && !!doc('ten') : BAN || /[#&](xa=1|m=\d|bai=)/.test(H) || !!window.XUAT;
const di = h => { window.ROI = 1; location.hash = h; location.reload(); };

const KIEU = `
#cd{position:fixed;inset:0;z-index:60;overflow:auto;display:grid;padding:calc(14px + var(--at)) calc(16px + var(--ar)) calc(14px + var(--ab)) calc(16px + var(--al));background:rgba(20,12,8,.86)}
#cd>div{margin:auto;width:min(1080px,100%)}
#cd h1{margin:0 0 2px;font:700 clamp(30px,5vw,58px)/1.1 var(--tua);color:#fff}
#cd p{margin:0;font-size:clamp(14px,1.5vw,17px);line-height:1.45;color:var(--mo)}
#cd section[hidden]{display:none}
#cd section>div{margin-top:clamp(12px,3vh,28px);display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:clamp(12px,2vw,24px)}
#cd .the{position:relative;display:flex;min-height:clamp(110px,46vh,380px);padding:0;overflow:hidden;text-align:left;border-radius:18px;border-color:rgba(255,255,255,.18);background:var(--go);touch-action:manipulation;transition:transform .15s}
#cd .the i{position:absolute;inset:0;background:linear-gradient(transparent 35%,rgba(13,8,6,.94)),var(--a) center/cover;transition:transform .3s}
#cd .the span{position:relative;align-self:end;padding:12px 16px 15px;text-shadow:0 1px 4px #000}
#cd .the b{display:block;font-size:clamp(18px,2vw,25px);line-height:1.2;color:#fff}
#cd .the small{display:block;margin-top:3px;font-size:clamp(14px,1.35vw,16px);line-height:1.35;color:#f0e4cc}
#cd .the:hover{border-color:#ffe6a6}
#cd .the:hover i{transform:scale(1.05)}
#cd .the:active{transform:scale(.97)}
#cd form{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin-top:18px;padding:14px;border:1px solid var(--vien);border-radius:8px;background:var(--go)}
#cd label{flex:1 1 220px;font-size:15px}
#cd input{display:block;width:100%;margin-top:4px;padding:9px 12px;font:inherit;font-size:17px;color:#fff;border:1px solid var(--vien);border-radius:4px;background:rgba(0,0,0,.35)}
#cd form button,#cd-dong,#cd-lui{min-height:44px;padding:6px 20px;font-size:16px;font-weight:600}
#cd-dong{margin-top:16px}
#cd-lui{margin-bottom:10px}
#cd-lui[hidden]{display:none}
#cd-app{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px;padding:10px 14px;border:1px solid var(--vien);border-radius:8px;background:var(--go)}
#cd-app p{flex:1 1 240px}
#cd-app b{display:block;color:var(--vang)}
#cd-app button{min-height:44px;padding:6px 16px}
#cd-app button[hidden]{display:none}
#cd #cd-cai{background:var(--vang);color:#2a1708;font-weight:600}
#cd.hoi-ten section,#cd.hoi-ten #cd-app,#cd.hoi-ten #cd-lui{display:none}
@media(orientation:portrait) and (max-width:700px){#cd section>div{grid-auto-flow:row;grid-template-columns:1fr 1fr;gap:12px}#cd [data-buoc=""]>div{grid-template-columns:1fr}#cd .the{min-height:clamp(120px,24vh,240px)}#cd.nho #cd-dua{grid-column:1/-1}#cd .the span{padding:9px 12px 11px}}
@media(orientation:landscape) and (max-height:480px){#cd{padding-top:calc(8px + var(--at))}#cd h1{font-size:26px}#cd .the{min-height:54vh}#cd .the span{padding:8px 11px 10px}#cd .the b{font-size:17px}#cd .the small{font-size:13px}#cd section>div{gap:8px;margin-top:8px}#cd-lui{float:right;margin:0}}
`;

const the = (id, anh, ten, ta) => `<button type="button" class="the" id="${id}"><i style="--a:url('${anh}')"></i><span><b>${ten}</b><small>${ta}</small></span></button>`;
const TEN_BUOC = {
  '': ['Lạc Hồng', 'Hôm nay bạn muốn làm gì ở xã Thạch Quảng?'],
  hoc: ['Học tập', 'Chọn trường của bạn. Tiểu học đã có bài tiếng Anh đầu tiên, ba trường kia mới tới thăm được.'],
  'hoc-tieu-hoc': ['Tiểu học', 'Vào lớp học tiếng Anh, hoặc ra thăm trường.'],
  choi: ['Giải trí', 'Chọn một trò để vào chơi.']
};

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
  e.setAttribute('aria-label', chiTran ? 'Chọn loại chiến trường' : 'Chọn nơi muốn vào');
  const tro = the('cd-con', anhCon, 'Loạn 12 Linh Thú', 'Hai đội 6 con giáp ném còn. Đấu với máy')
    + the('cd-ban', anhBan, 'Shoot', 'Đội Sấm và Đội Hổ. Đấu với máy hoặc mọi người')
    + the('cd-dua', A[2], 'Chạy đua', '<span id="cd-phong" style="padding:0">Hai đội, 8 người thật cùng đua</span>');
  e.innerHTML = `<div>${chiTran ? `<h1>Vào chiến trường</h1><section><div>${tro}</div></section>` : `<button type="button" id="cd-lui" hidden>Quay lại</button><h1></h1><p></p>
<section data-buoc=""><div>${the('cd-xa', A[1], 'Tham quan', '<span id="cd-dong-nguoi" style="padding:0">Dạo quanh xã, gặp người khác</span>')}${the('cd-hoc', anhTieuHoc, 'Học tập', 'Bốn trường, từ mầm non tới cấp 3')}${the('cd-choi', anhCon, 'Giải trí', 'Loạn 12 Linh Thú, Shoot, chạy đua' + (CO_HOI ? ', đêm hội Tết' : ''))}</div></section>
<section data-buoc="hoc"><div>${TRUONG.map(t => the('cd-' + t.ma, ANH_TRUONG[t.ma], t.cap, `${t.lop}<br>${t.n}`)).join('')}</div></section>
<section data-buoc="hoc-tieu-hoc"><div>${BAI.map(b => the('cd-bai-' + b.ma, anhLop, b.ten, `${b.lop}, ${b.phut} phút${daXong(b.ma) ? '. Đã có dấu' : ''}<br>${b.taVi}`)).join('')}${the('cd-tham-tieu-hoc', anhTieuHoc, 'Thăm trường', 'Đi dạo trước cổng trường, gặp bạn bè')}</div></section>
<section data-buoc="choi"><div>${tro}${CO_HOI ? the('cd-tet', anhTet, 'Đêm hội Tết 2027', 'Nhảy múa, nhặt lì xì. Lên đèn từ 18 giờ') : ''}</div></section>`}
<form hidden><label>Tên của bạn<input maxlength="14" autocomplete="off" spellcheck="false"></label><button>Vào phòng</button></form>
${chiTran ? '<button type="button" id="cd-dong">Ở lại xã</button>' : ''}</div>`;
  document.body.append(e);
  if (!chiTran)
    document.getElementById('tai-hop').style.visibility = 'hidden'; // chưa tải gì nên chưa có tiến độ để xem
  const $ = q => e.querySelector(q), dong = () => { e.remove(); removeEventListener('keydown', phim, true); };
  // phím bấm ở đây không được lọt xuống nhân vật đang đứng trong xã
  const phim = ev => {
    if (ev.code == 'Escape')
      chiTran ? dong() : $('#cd-lui').hidden || $('#cd-lui').click();
    ev.stopPropagation();
  };
  addEventListener('keydown', phim, true);

  // ---- hai bước của trang chọn; bước nằm trong địa chỉ nên nút Quay lại của điện thoại cũng dùng được
  let daSang = false;
  const veBuoc = () => {
    const b = /^#(hoc-tieu-hoc|hoc|choi)$/.exec(location.hash)?.[1] || '';
    [$('h1').textContent, $('p').textContent] = TEN_BUOC[b];
    $('#cd-lui').hidden = !b;
    $('form').hidden = true;
    e.querySelectorAll('section').forEach(s => { s.hidden = s.dataset.buoc != b; });
    $('section:not([hidden]) .the').focus({preventScroll: true});
    e.scrollTop = 0;
  };
  const sang = b => {
    daSang = true;
    history.pushState(null, '', '#' + b);
    veBuoc();
  };

  // hỏi máy chủ có bao nhiêu người, và phòng đua đang ở bản đồ nào để tải đúng bản đồ đó
  let man = 1;
  const hoi = fetch('/status').then(r => r.json()).then(x => {
    man = x.man ?? 1;
    if (x.trongPhong)
      $('#cd-phong').textContent = `${x.trongPhong} người trong phòng${x.pha == 'dua' ? ', trận đang chạy' : ''}`;
    if (x.trongXa && !chiTran)
      $('#cd-dong-nguoi').textContent = `${x.trongXa} người đang dạo trong xã`;
  }).catch(() => {});
  const vaoDua = async () => {
    await Promise.race([hoi, new Promise(r => setTimeout(r, 1200))]);
    di('dua=1&m=' + man);
  };
  if (!chiTran) {
    $('#cd-xa').onclick = () => di('xa=1');
    if (CO_HOI)
      $('#cd-tet').onclick = () => di('xa=1&tet=1');
    $('#cd-hoc').onclick = () => sang('hoc');
    $('#cd-choi').onclick = () => sang('choi');
    for (const t of TRUONG)
      $('#cd-' + t.ma).onclick = () => BAI.some(b => b.truong == t.ma) ? sang('hoc-' + t.ma) : di('xa=1&noi=' + t.ma);
    for (const b of BAI)
      $('#cd-bai-' + b.ma).onclick = () => di('bai=' + b.ma);
    $('#cd-tham-tieu-hoc').onclick = () => di('xa=1&noi=tieu-hoc');
    $('#cd-lui').onclick = () => {
      if (daSang)
        return history.back();
      history.replaceState(null, '', location.hash.startsWith('#hoc-') ? '#hoc' : location.pathname);
      veBuoc();
    };
    addEventListener('popstate', () => {
      if (window.ROI)
        return;
      daSang = false;
      /[#&]\w+=/.test(location.hash) ? location.reload() : veBuoc(); // lùi về một chế độ đã chọn thì tải lại để vào đó
    });
  }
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
    $('input').value ||= 'Khách ' + (100 + Math.random() * 900 | 0); // có sẵn tên, ngại gõ thì bấm vào luôn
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
  else {
    veBuoc();
    nhacCai(e.firstElementChild);
  }
  $('section:not([hidden]) .the').focus({preventScroll: true});
  // tới từ nút Chạy đua của bản một tệp hay đường dẫn bạn bè gửi: đã chọn chế độ rồi, chỉ còn hỏi tên
  if (DUA && !chiTran) {
    e.classList.add('hoi-ten');
    $('#cd-dua').click();
  }
}

window.CHE_DO = {chon, ve: () => di(BAN || DUA ? 'choi' : HOC ? 'hoc-tieu-hoc' : '')}; // ve: về trang này để đổi chế độ, chơi xong thì về chỗ chọn trò
