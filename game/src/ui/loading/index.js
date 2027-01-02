// Màn tải. Chạy trước mọi mã khác (build.mjs đặt ngay đầu trang) nên hiện ra khi trang mới về được một ít.
// Tiến độ là thật: TAI.tep do các mốc giữa trang gọi khi dữ liệu về tới đó, TAI.buoc do từng phần dựng cảnh gọi.
// Dựng cảnh làm trang đứng hình, nên thanh, ảnh nền và mẹo chơi đều chạy bằng transform, opacity: trình duyệt tự vẽ tiếp được.
import {MAN} from '../../data/tracks.js';
import {MAC_DINH} from './default-times.js';
import {truongTrongDiaChi} from '../../village/region/schools.js';
import m0 from '../maps/0.webp';
import m1 from '../maps/1.webp';
import m2 from '../maps/2.webp';
import m3 from '../maps/3.webp';
import m4 from '../maps/4.webp';
import anhBan from '../maps/shooter.webp';
import anhCon from '../maps/nem-con.webp';
import anhDua from '../maps/race.webp';
import docBan from '../maps/shooter-tall.webp';
import docCon from '../maps/nem-con-tall.webp';
import docDua from '../maps/race-tall.webp';
import anhXo from '../maps/tic-tac-toe.webp';
import docXo from '../maps/tic-tac-toe-tall.webp';
import anhLop from '../maps/classroom.webp';
import {baiTrongDiaChi} from '../../learn/lessons/index.js';

const ANH = window.ANH_MAN = {0: m0, 1: m1, 2: m2, 3: m3, 4: m4}; // phòng chiến trường dùng lại (ui/maps/index.js)
const $ = id => document.getElementById(id), hash = new URLSearchParams(location.hash.slice(1));
const cham = matchMedia('(pointer:coarse)').matches;
const BAN = /[#&]ban=1/.test(location.hash); // khu đấu quanh ngã tư: bắn súng (shooter/) hay ném còn (nem-con/)
const CON = /[#&]con=1/.test(location.hash); // ném còn
const XO = /[#&]xo=1/.test(location.hash); // Cờ X O (tic-tac-toe/)
const DOC = innerHeight > innerWidth; // điện thoại cầm dọc dùng áp phích dọc
const TEP = .3; // phần thanh dành cho việc tải dữ liệu, còn lại là dựng cảnh

const MEO = {
  con: [
    'Mỗi trận chỉ có một mạng. Đội nào hết người trước thì thua.',
    cham ? 'Ném thẳng để đánh gần. Chạm nút bên cạnh để đổi sang câu xa: giữ lấy lực rồi thả.' : 'Ném thẳng để đánh gần. Bấm E để đổi sang câu xa: giữ lấy lực rồi thả.',
    'Yếu máu thì tìm trái tim: dấu cộng xanh trên bản đồ nhỏ.',
    cham ? 'Chạm nút Ngồi để trốn: ngồi yên ở xa thì địch khó thấy.' : 'Bấm C để ngồi trốn: ngồi yên ở xa thì địch khó thấy.',
    'Vòng sáng dưới đất là chỗ còn sắp rơi. Thấy dưới chân thì chạy ngay.',
    'Đánh trúng địch thì chiêu cuối mau đầy. Đầy rồi thì gọi linh thú ra trận.',
    'Linh thú bị ném trúng nhiều thì tan sớm.',
    'Ném lọt vòng trên cây còn thì cả đội hồi máu và chuộc được một bạn.'
  ],
  ban: [
    'Mỗi trận chỉ có một mạng. Đội nào chết hết trước thì thua.',
    'Vòng bo thu dần về Ngã Ba. Đứng ngoài thì mất máu, càng về sau càng nhanh.',
    'Người lái không bắn được, người ngồi cùng xe thì bắn được.',
    'Thùng tiếp tế cho giáp và bom. Thùng thả dù thì được gấp đôi.',
    'Đứng sau rào chắn hay ô tô: đạn không xuyên qua được.',
    'Bắn trúng đầu mạnh gấp đôi.',
    'Năm giây không trúng đạn thì máu tự hồi.'
  ],
  hoc: [
    'Bi làm đúng từng chữ em nói. Nói nhầm thì vui lắm đấy!',
    'Nghe chưa rõ? Bấm hình con rùa để cô nói chậm.',
    'Sai không bị trừ điểm. Cứ thử!',
    'Nói to theo cô, từ mới sẽ nhớ lâu hơn.'
  ],
  xo: [
    'Bàn cờ không có điểm dừng: đánh tới đâu, phiến đá nổi lên tới đó.',
    'Tạo hai đường ba quân cùng lúc, đối thủ chỉ chặn được một.',
    'Thấy ba quân hở hai đầu thì chặn ngay, đừng đợi đủ bốn.',
    cham ? 'Kéo một ngón để dời bàn, chụm hai ngón để phóng to, thu nhỏ.' : 'Kéo chuột để dời bàn, lăn chuột để phóng to, thu nhỏ.',
    'Thắng ván thì linh thú của bạn chạy ra ăn mừng.'
  ],
  tq: [
    cham ? 'Đẩy cần bên trái để đi, kéo bên phải để nhìn quanh.' : 'Bấm W A S D để đi, giữ Shift để chạy, kéo chuột để nhìn quanh.',
    cham ? 'Chạm nút Bay để ngắm xã từ trên cao, rồi Bay cao để vượt qua mái nhà.' : 'Bấm 3 để bay, rồi bấm Space để vượt qua mái nhà.',
    'Mở Bản đồ, chọn một nơi rồi bấm Tới đây để tới thẳng đó.',
    'Bấm Xem từ trên cao để ngắm cả xã.'
  ],
  xa: [
    cham ? 'Chạm nút Bay để cưỡi vật bay, rồi Bay cao để vượt qua mái nhà.' : 'Bấm 3 để cưỡi vật bay, rồi bấm Space để vượt qua mái nhà.',
    'Bấm vào một tên ở góc phải để mời bạn ấy chơi cùng.',
    'Nghỉ chơi thì nhân vật của bạn đứng đợi đúng chỗ đó.',
    'Câu bạn nói trong bảng Trò chuyện hiện ngay trên đầu nhân vật.',
    'Mở Bản đồ, chọn một nơi rồi bấm Tới đây để tới thẳng đó.'
  ],
  dua: [
    'Dính bẫy thì đứng lại 1 giây rồi chạy tiếp.',
    'Đang bị làm chậm mà ra chiêu tăng tốc thì hết chậm ngay.',
    'Khiên chắn được một bẫy. Thấy trên đường thì nhặt.',
    cham ? 'Kéo cần xuống để chạy chậm lại, chờ bẫy qua rồi hãy đi.' : 'Giữ S để chạy chậm lại, chờ bẫy qua rồi hãy đi.',
    'Nhảy chỉ để qua bẫy. Chiêu thì phải có khiên mới chắn được.',
    'Chiêu làm chậm trúng cả đồng đội trước và sau bạn. Nhìn quanh trước khi ra chiêu.',
    'Chiêu giữ chân chỉ trói người gần bạn nhất, trước hay sau.'
  ]
};

let khoa = '', cu = {}, moi = {}, tong = 1, qua = 0, buocCu = '', luc = 0, nghi = 0, giu = false, xongRoi = false;

// không ghi số phần trăm: lúc trang đứng hình chữ không đổi được, còn thanh thì vẫn chạy
const dat = (k, giay = .25, so = k) => {
  const i = $('tai-day');
  if (!i)
    return;
  i.style.transition = `transform ${giay}s ${giay > .3 ? 'linear' : 'ease-out'}`;
  i.style.transform = `translateX(${(Math.min(1, k) - 1) * 100}%)`;
  $('tai-thanh').setAttribute('aria-valuenow', Math.round(so * 100));
};
const doc = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };

// i: số bản đồ; dua: đang ra chiến trường hay về xã
const ve = (i, dua) => {
  const q = MAN[i] || MAN[1];
  $('tai-anh').style.backgroundImage = `url("${dua ? DOC ? docDua : anhDua : ANH[i] || ANH[q.c == 2 ? 4 : 2]}")`;
  $('tai-loai').textContent = dua ? 'Chạy đua' : 'Đang vào';
  $('tai-ten').textContent = dua ? q.n : 'Xã Thạch Quảng';
  $('tai-ta').textContent = dua ? q.d : 'Ngã Ba, chợ, núi và Thác Mây, đi đâu cũng được';
  const L = MEO[/[#&]bai=/.test(location.hash) ? 'hoc' : XO ? 'xo' : CON ? 'con' : BAN ? 'ban' : dua ? 'dua' : window.BANG?.tq ? 'tq' : 'xa'], dau = Math.floor(Date.now() / 1000) % L.length;
  if (BAN) {
    $('tai-loai').textContent = CON ? 'Đội Xanh và Đội Đỏ' : 'Đội Sấm và Đội Hổ';
    $('tai-ten').textContent = CON ? 'Loạn 12 Linh Thú' : 'Shoot';
    $('tai-ta').textContent = 'Ngã Ba sinh tử';
    $('tai-anh').style.backgroundImage = `url("${CON ? DOC ? docCon : anhCon : DOC ? docBan : anhBan}")`;
  }
  const truong = !dua && !BAN && truongTrongDiaChi();
  if (truong) {
    $('tai-loai').textContent = 'Đang tới';
    $('tai-ten').textContent = truong.n;
    $('tai-ta').textContent = truong.lop;
  }
  if (XO) {
    $('tai-loai').textContent = 'Sân cờ hồ sen';
    $('tai-ten').textContent = 'Cờ X O';
    $('tai-ta').textContent = 'Ném còn vào ô, năm quân thẳng hàng là thắng';
    $('tai-anh').style.backgroundImage = `url("${DOC ? docXo : anhXo}")`;
  }
  const bai = baiTrongDiaChi();
  if (bai) {
    $('tai-loai').textContent = `Tiếng Anh ${bai.lop.toLowerCase()}`;
    $('tai-ten').textContent = bai.ten;
    $('tai-ta').textContent = bai.taVi;
    $('tai-anh').style.backgroundImage = `url("${anhLop}")`;
  }
  $('tai-meo').textContent = '';
  L.forEach((_, k) => {
    const e = document.createElement('span');
    e.textContent = L[(k + dau) % L.length];
    e.style.animationDelay = k * 5 + 's';
    e.style.animationDuration = L.length * 5 + 's';
    e.style.animationName = 'meo' + L.length;
    $('tai-meo').append(e);
  });
};

const TAI = window.TAI = {
  // sắp tải lại trang sang bản đồ khác: hiện sẵn màn này để không chớp
  den(i, dua) {
    if (!$('tai'))
      document.body.append(TAI.khung);
    TAI.khung.className = '';
    $('tai-nguoi').textContent = '';
    ve(i, dua);
    dat(0, 0);
    $('tai-viec').textContent = 'Đang chuyển bản đồ';
  },
  tep(k) {
    dat(k * TEP);
    $('tai-viec').textContent = k < 1 ? 'Đang tải dữ liệu' : 'Chuẩn bị dựng cảnh';
  },
  // Bắt đầu một phần dựng cảnh, `t` là mã của phần đó, `viec` là chữ hiện ra (bỏ trống thì giữ chữ cũ)
  async buoc(t, viec) {
    const nay = Date.now();
    if (buocCu)
      moi[buocCu] = nay - luc;
    qua += cu[buocCu] ?? 0;
    buocCu = t;
    const ms = cu[t] ?? 0, k0 = TEP + (1 - TEP) * Math.min(1, qua / tong), k1 = TEP + (1 - TEP) * Math.min(1, (qua + ms) / tong);
    if (viec)
      $('tai-viec').textContent = viec;
    dat(k1, Math.max(.1, ms / 1000), k0);
    // nhường cho trình duyệt vẽ, nhưng đừng nhường quá dày; trang bị che thì khỏi nhường
    if (!document.hidden && (viec || nay - nghi > 60)) {
      await new Promise(r => setTimeout(r, 16));
      nghi = Date.now();
    }
    luc = Date.now();
  },
  // giữ màn này lại sau khi dựng xong, chờ người khác
  giu() {
    giu = true;
    setTimeout(TAI.tha, 60000);
  },
  cho(chu, L) { // L: [{ten, anh, ok}]
    if (!giu)
      return;
    if (xongRoi)
      $('tai-viec').textContent = chu;
    const u = $('tai-nguoi');
    u.textContent = '';
    for (const g of L) {
      const e = document.createElement('li'), h = new Image(), b = document.createElement('b'), s = document.createElement('small');
      h.src = g.anh;
      h.alt = '';
      b.textContent = g.ten;
      s.textContent = g.ok ? 'đã tới' : 'đang tải';
      e.className = g.ok ? 'ok' : '';
      e.append(h, b, s);
      u.append(e);
    }
  },
  tha() {
    giu = false;
    if (xongRoi)
      TAI.dong();
  },
  xong() {
    if (buocCu)
      moi[buocCu] = Date.now() - luc;
    try { localStorage.setItem(khoa, JSON.stringify(moi)); } catch {}
    xongRoi = true;
    if (history.state?.ve)
      history.replaceState(null, '');
    dat(1);
    if (!giu)
      TAI.dong();
  },
  dong() {
    const e = TAI.khung;
    e.classList.add('tan');
    setTimeout(() => { if (e.classList.contains('tan')) e.remove(); }, 600);
  },
  // hết bộ nhớ nhiều lần liền: hiện lại màn này và dừng
  hetNho() {
    TAI.khung.classList.remove('tan');
    document.body.append(TAI.khung);
    TAI.hong(Error('WebGL'), true);
  },
  hong(e, thoi) {
    console.error(e);
    // Máy cạn bộ nhớ thì bộ vẽ 3D của trình duyệt sập rồi mở lại sau vài giây: tự tải lại ba lần.
    // Trình duyệt đã chặn hẳn trang (khoảng hai phút) thì tải lại không ăn thua, nên báo người chơi đóng bớt thứ khác
    const lan = history.state?.ve || 0;
    if (/WebGL/.test(e?.message) && lan < 3 && !thoi) {
      history.replaceState({ve: lan + 1}, '');
      $('tai-viec').textContent = 'Máy đang bận, tự thử lại sau vài giây';
      setTimeout(() => location.reload(), 2000 << lan);
      return;
    }
    $('tai-viec').textContent = /WebGL/.test(e?.message) ? 'Máy hết bộ nhớ để vẽ 3D. Hãy đóng bớt trang và ứng dụng khác, rồi mở lại game.' : 'Không dựng được cảnh.';
    if ($('tai-duoi').querySelector('button'))
      return;
    const b = document.createElement('button');
    b.textContent = 'Tải lại trang';
    b.onclick = () => location.reload();
    $('tai-duoi').append(b);
  }
};
TAI.khung = $('tai');

{
  // bản web: #m=<bản đồ>, không có là vào xã. Bản một người: #c=<cảnh>&man=<bản đồ>
  const m = hash.get('m'), web = TAI.khung.dataset.ban == 'mang', c = +(hash.get('c') || 3);
  const i = web ? +(m ?? 1) : +(hash.get('man') ?? MAN.findIndex(q => q.c == c));
  khoa = 'chaybay.tai.' + (XO ? 'xo' : BAN ? 'ban' : (web ? 'm' : 'c') + i);
  cu = doc(khoa);
  if (!Object.keys(cu).length)
    cu = MAC_DINH[XO ? 'xo' : web ? 'm' + i : 'c' + c] || MAC_DINH.m1;
  tong = Object.values(cu).reduce((a, b) => a + b, 0) || 1;
  ve(BAN ? 1 : i, !web || m != null);
}
