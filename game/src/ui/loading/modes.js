// Trang chọn của bản web, hiện trước khi tải bất cứ dữ liệu hay mã 3D nào: chọn gì thì trang chỉ tải phần đó.
// Bước một chọn Tham quan, Học tập hay Giải trí; Học tập hỏi tiếp trường nào, Giải trí hỏi tiếp trò nào.
// Tất cả cùng một bản đồ xã Thạch Quảng, khác nhau ở chỗ được đưa tới. Lựa chọn ghi trong địa chỉ trang:
//   #hoc, #choi    đang ở bước hai của trang chọn, chưa tải gì; #hoc-tieu-hoc: chọn vào lớp học hay thăm trường
//   #bai=<mã>      một bài học trong lớp riêng (main-learn.js), không tải bản đồ xã
//   #xa=1          tham quan: cả xã, đi tới đâu nạp tới đó
//   #xa=1&noi=thcs như trên, đứng luôn trước một trường (village/region/schools.js)
//   #xa=1&tet=1    như trên, đứng luôn giữa phố trước sân khấu đêm hội Tết (concert/)
//   #m=1&ban=1     đấu súng: chỉ khu quanh ngã tư trung tâm (shooter/); thêm &phong=TK01 thì vào thẳng phòng đó
//   #m=1&ban=1&con=1  ném còn: cùng khu và cùng luật với đấu súng (nem-con/)
//   #xo=1          Cờ X O: sân cờ riêng giữa hồ sen, không tải bản đồ xã (tic-tac-toe/)
//   #dua=1&m=<số>  chạy đua online: vào thẳng phòng, chỉ tải bản đồ của phòng; thêm &phong=CD01 thì vào đúng phòng đó. Phải đăng nhập
import anhBan from '../maps/shooter-tall.webp';
import anhCon from '../maps/nem-con-tall.webp';
import rongCon from '../maps/nem-con.webp';
import rongBan from '../maps/shooter.webp';
import rongDua from '../maps/race.webp';
import anhDua from '../maps/race-tall.webp';
import {CO_HOI} from '../../concert/on.js';
import anhXo from '../maps/tic-tac-toe-tall.webp';
import rongXo from '../maps/tic-tac-toe.webp';
import anhTet from '../maps/tet.webp';
import anhMamNon from '../maps/school-kindergarten.webp';
import anhTieuHoc from '../maps/school-primary.webp';
import anhThcs from '../maps/school-lower-secondary.webp';
import anhThpt from '../maps/school-high-school.webp';
import {TRUONG} from '../../village/region/schools.js';
import anhLop from '../maps/classroom.webp';
import {BAI as MOI_BAI} from '../../learn/lessons/index.js';
import {daXong} from '../../learn/notebook.js';
import {nhacCai} from './app-mode.js';

// TAT: các trò người quản trị đang tắt, máy chủ ghi sẵn vào trang (server/switches.mjs)
const TAT = window.TAT || [], mo = k => !TAT.includes(k), BAI = mo('hoc') ? MOI_BAI : [];
const H = location.hash, ANH_TRUONG = {'mam-non': anhMamNon, 'tieu-hoc': anhTieuHoc, thcs: anhThcs, thpt: anhThpt};
export const DUA = /[#&]dua=1/.test(H), BAN = /[#&]ban=1/.test(H), CON = BAN && /[#&]con=1/.test(H), HOC = /[#&]bai=/.test(H), XO = /[#&]xo=1/.test(H);
const DONG = !mo(CON ? 'con' : BAN ? 'ban' : DUA ? 'dua' : HOC ? 'hoc' : XO ? 'xo' : ''); // địa chỉ dẫn tới trò đang tắt: về trang chọn
// XUAT: tools/bake-village.mjs cần cả xã
export const DA_CHON = /[#&](xa=1|xo=1|dua=1|m=\d|bai=)/.test(H) && !DONG || !!window.XUAT;
const di = h => { window.ROI = 1; location.hash = h; location.reload(); };

const KIEU = `
#cd{position:fixed;inset:0;z-index:60;overflow:auto;display:grid;padding:calc(72px + var(--at)) calc(20px + var(--ar)) calc(68px + var(--ab)) calc(20px + var(--al));background:#0d2029}
#cd::before{content:"";position:fixed;inset:-24px;background:linear-gradient(180deg,rgba(8,34,52,.66),rgba(8,34,52,.14) 46%,rgba(9,17,22,.72)),var(--nen) center 40%/cover;filter:blur(3px) saturate(1.1)}
#cd>div{position:relative;margin:auto;width:min(1180px,100%)}
#cd h1{margin:0;font:700 clamp(34px,5.6vw,68px)/1.08 var(--tua);color:#fff3cf;text-shadow:0 2px 0 rgba(120,24,12,.75),0 8px 26px rgba(0,0,0,.45)}
#cd p{margin:4px 0 0;font-size:clamp(15px,1.5vw,19px);font-weight:500;line-height:1.45;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.6)}
#cd section[hidden]{display:none}
#cd section>div{margin-top:clamp(12px,3vh,28px);display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:clamp(12px,2vw,24px)}
#cd .the{position:relative;display:flex;min-height:clamp(110px,44vh,420px);padding:0;overflow:hidden;text-align:left;border:0;border-radius:24px;background:#14242c;box-shadow:0 14px 34px rgba(0,0,0,.38);touch-action:manipulation;transition:transform .22s cubic-bezier(.2,.9,.3,1.2),box-shadow .22s}
#cd .the::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 2px rgba(255,255,255,.26),inset 0 2px 0 rgba(255,255,255,.3);pointer-events:none;transition:box-shadow .2s}
#cd .the i{position:absolute;inset:0;background:linear-gradient(transparent 46%,rgba(7,16,22,.55) 66%,rgba(7,16,22,.93)),var(--a) center 32%/cover;transition:transform .45s}
#cd .the span{position:relative;align-self:end;padding:14px 20px 18px;text-shadow:0 1px 4px rgba(0,0,0,.8)}
#cd .the b{display:block;font-size:clamp(19px,2.1vw,28px);font-weight:700;line-height:1.18;color:#fff}
#cd .the small{display:block;margin-top:4px;font-size:clamp(14px,1.3vw,16px);line-height:1.38;color:rgba(255,255,255,.88)}
#cd .the:hover,#cd .the:focus-visible{transform:translateY(-6px);box-shadow:0 24px 46px rgba(0,0,0,.48);outline:0}
#cd .the:hover::after,#cd .the:focus-visible::after{box-shadow:inset 0 0 0 3px #ffd76b}
#cd .the:hover i{transform:scale(1.06)}
#cd .the:active{transform:scale(.97)}
@media(prefers-reduced-motion:reduce){#cd .the,#cd .the i{transition:none}}
#cd-lui{min-height:44px;padding:6px 20px;font-size:16px;font-weight:600}
#cd-lui{margin-bottom:10px}
#cd-lui[hidden]{display:none}
#cd-app{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:18px;padding:12px 18px;border-radius:16px;background:rgba(9,17,22,.72);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}
#cd-app p{flex:1 1 240px}
#cd-app b{display:block;color:var(--vang)}
#cd-app button{min-height:44px;padding:6px 16px}
#cd-app button[hidden]{display:none}
#cd #cd-cai{background:var(--vang);color:#2a1708;font-weight:600}
@media(orientation:portrait) and (max-width:700px){#cd section>div{grid-auto-flow:row;grid-template-columns:1fr 1fr;gap:12px}#cd :is([data-buoc=""],[data-buoc=choi])>div{grid-template-columns:1fr}#cd :is([data-buoc=""],[data-buoc=choi]) .the{min-height:clamp(120px,20vh,230px)}#cd .the i{background-image:linear-gradient(transparent 42%,rgba(7,16,22,.92)),var(--r,var(--a))}#cd .the{min-height:clamp(120px,24vh,240px)}#cd .the span{padding:9px 12px 11px}}
@media(orientation:landscape) and (max-height:480px){#cd{padding-top:calc(8px + var(--at))}#cd h1{font-size:26px}#cd .the{min-height:54vh}#cd .the span{padding:8px 11px 10px}#cd .the b{font-size:17px}#cd .the small{font-size:13px}#cd section>div{gap:8px;margin-top:8px}#cd-lui{float:right;margin:0}}
`;

// rong: bản nằm ngang của áp phích, cho thẻ trải hết bề ngang điện thoại cầm dọc
const the = (id, anh, ten, ta, rong) => `<button type="button" class="the" id="${id}"><i style="--a:url('${anh}')${rong ? `;--r:url('${rong}')` : ''}"></i><span><b>${ten}</b><small>${ta}</small></span></button>`;
const TEN_BUOC = {
  '': ['Lạc Hồng', 'Hôm nay bạn muốn làm gì ở xã Thạch Quảng?'],
  hoc: ['Học tập', BAI.length ? 'Chọn trường của bạn. Tiểu học đã có bài tiếng Anh đầu tiên, ba trường kia mới tới thăm được.' : 'Chọn trường bạn muốn tới thăm.'],
  'hoc-tieu-hoc': ['Tiểu học', 'Vào lớp học tiếng Anh, hoặc ra thăm trường.'],
  choi: ['Giải trí', 'Chọn một trò để vào chơi.']
};

export function chon() {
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
  e.style.setProperty('--nen', `url('${window.ANH_MAN[3]}')`);
  e.setAttribute('role', 'dialog');
  e.setAttribute('aria-label', 'Chọn nơi muốn vào');
  const tenTro = [['con', 'Loạn 12 Linh Thú'], ['ban', 'Shoot'], ['dua', 'chạy đua'], ['xo', 'cờ X O']].filter(([k]) => mo(k)).map(q => q[1]).concat(CO_HOI ? 'đêm hội Tết' : []).join(', ');
  const tro = (mo('con') ? the('cd-con', anhCon, 'Loạn 12 Linh Thú', 'Hai đội 6 con giáp ném còn. Đấu với máy hoặc online', rongCon) : '')
    + (mo('ban') ? the('cd-ban', anhBan, 'Shoot', 'Đội Sấm và Đội Hổ. Đấu với máy hoặc online', rongBan) : '')
    + (mo('dua') ? the('cd-dua', anhDua, 'Chạy đua', '<span id="cd-phong" style="padding:0">Chơi online, hai đội 8 người</span>', rongDua) : '')
    + (mo('xo') ? the('cd-xo', anhXo, 'Cờ X O', 'Năm quân thẳng hàng, bàn không giới hạn. Đấu với máy hoặc bạn bè', rongXo) : '');
  e.innerHTML = `<div><button type="button" id="cd-lui" hidden>Quay lại</button><h1></h1><p></p>
<section data-buoc=""><div>${the('cd-xa', A[1], 'Tham quan', '<span id="cd-dong-nguoi" style="padding:0">Dạo quanh xã, gặp người khác</span>')}${the('cd-hoc', anhTieuHoc, 'Học tập', 'Bốn trường, từ mầm non tới cấp 3')}${tenTro ? the('cd-choi', mo('con') ? rongCon : mo('ban') ? rongBan : mo('dua') ? rongDua : rongXo, 'Giải trí', tenTro[0].toUpperCase() + tenTro.slice(1)) : ''}</div></section>
<section data-buoc="hoc"><div>${TRUONG.map(t => the('cd-' + t.ma, ANH_TRUONG[t.ma], t.cap, `${t.lop}<br>${t.n}`)).join('')}</div></section>
<section data-buoc="hoc-tieu-hoc"><div>${BAI.map(b => the('cd-bai-' + b.ma, anhLop, b.ten, `${b.lop}, ${b.phut} phút${daXong(b.ma) ? '. Đã có dấu' : ''}<br>${b.taVi}`)).join('')}${the('cd-tham-tieu-hoc', anhTieuHoc, 'Thăm trường', 'Đi dạo trước cổng trường, gặp bạn bè')}</div></section>
<section data-buoc="choi"><div>${tro}${CO_HOI ? the('cd-tet', anhTet, 'Đêm hội Tết 2027', 'Nhảy múa, nhặt lì xì. Lên đèn từ 18 giờ') : ''}</div></section>
</div>`;
  document.body.append(e);
  document.getElementById('tai-hop').style.visibility = 'hidden'; // chưa tải gì nên chưa có tiến độ để xem
  const $ = q => e.querySelector(q);
  addEventListener('keydown', ev => {
    if (ev.code == 'Escape' && !$('#cd-lui').hidden && !document.getElementById('xh-bang'))
      $('#cd-lui').click();
  });

  // ---- hai bước của trang chọn; bước nằm trong địa chỉ nên nút Quay lại của điện thoại cũng dùng được
  let daSang = false;
  const veBuoc = () => {
    let b = DUA && !DONG && location.hash == H ? 'choi' : /^#(hoc-tieu-hoc|hoc|choi)$/.exec(location.hash)?.[1] || '';
    if (b == 'choi' && !tenTro)
      b = '';
    if (b == 'hoc-tieu-hoc' && !BAI.length)
      b = 'hoc';
    [$('h1').textContent, $('p').textContent] = TEN_BUOC[b];
    if (DONG && location.hash == H)
      $('p').textContent = 'Trò này đang tạm đóng. Bạn chọn chỗ khác nhé.';
    $('#cd-lui').hidden = !b;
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
    man = x.dua?.nen.man ?? 1;
    if (x.dua?.so && mo('dua'))
      $('#cd-phong').textContent = `${x.dua.so} người đang ở phòng đua`;
    if (x.trongXa)
      $('#cd-dong-nguoi').textContent = `${x.trongXa} người đang dạo trong xã`;
  }).catch(() => {});
  const vaoDua = async () => {
    if (!await window.TK.can('Đăng nhập để chơi online.'))
      return;
    await Promise.race([hoi, new Promise(r => setTimeout(r, 1200))]);
    di(DUA ? H.slice(1) : 'dua=1&m=' + man); // tới từ lời mời thì vào đúng phòng được mời
  };
  $('#cd-xa').onclick = () => di('xa=1');
  if (CO_HOI)
    $('#cd-tet').onclick = () => di('xa=1&tet=1');
  $('#cd-hoc').onclick = () => sang('hoc');
  const gan = (id, f) => { const n = $(id); if (n) n.onclick = f; }; // trò đang tắt thì không có nút
  gan('#cd-choi', () => sang('choi'));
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
  gan('#cd-con', () => di('m=1&ban=1&con=1'));
  gan('#cd-ban', () => di('m=1&ban=1'));
  gan('#cd-xo', () => di('xo=1'));
  gan('#cd-dua', vaoDua);
  veBuoc();
  nhacCai(e.firstElementChild);
  // đường dẫn hay lời mời vào phòng đua mà chưa đăng nhập: hỏi luôn
  if (DUA && !DONG)
    vaoDua();
}

window.CHE_DO = {ve: () => di(BAN || DUA || XO ? 'choi' : HOC ? 'hoc-tieu-hoc' : '')}; // ve: về trang này để đổi chế độ, chơi xong thì về chỗ chọn trò
