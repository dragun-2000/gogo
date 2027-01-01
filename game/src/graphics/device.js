// Sức máy: 0 máy tính; 1 điện thoại, máy bảng và máy tính từ 4 GB bộ nhớ trở xuống;
// 2 siêu nhẹ: điện thoại từ 4 GB trở xuống, hoặc lần tải trước bị trình duyệt tắt giữa chừng.
// Trình duyệt điện thoại tắt trang dùng quá nhiều bộ nhớ rồi tự mở lại: không giảm thì người chơi thấy tải mãi không vào.
// Chỉ đổi độ nét ảnh và những món nhỏ ở xa đường, không đụng luật chơi.
const KHOA = 'chaybay.napdo'; // số lần liền nhau tải dở
const doc = () => { try { return +sessionStorage.getItem(KHOA) || 0; } catch { return 0; } };
const ghi = n => { try { n ? sessionStorage.setItem(KHOA, n) : sessionStorage.removeItem(KHOA); } catch {} };

// màn tải và game là hai gói mã riêng, mỗi gói có một bản của tệp này: đọc một lần rồi dùng chung,
// không thì gói sau đọc phải số mà batDauNap của gói trước vừa ghi
export const LAN_SAP = window.LAN_SAP ??= doc();
// history.state.ve: ui/loading đang tự tải lại vì hỏng WebGL. deviceMemory: trình duyệt báo số GB bộ nhớ của máy (Safari và Firefox không báo)
const YEU = navigator.deviceMemory <= 4;
// đấu súng, ném còn: máy nào cũng dùng mức của điện thoại (shooter/light-render.js)
const DAU_SUNG = /[#&]ban=1/.test(location.hash) ? 1 : 0;
export const SUC = Math.min(2, Math.max(DAU_SUNG, (matchMedia('(pointer:coarse)').matches ? 1 : 0) + (YEU ? 1 : 0) + (LAN_SAP || history.state?.ve ? 1 : 0)));
export const batDauNap = () => ghi(LAN_SAP + 1);
export const napXong = () => {
  window.KHOE = 1;
  ghi(0);
};
// tự rời trang hay tự tải lại thì không phải bị sập
addEventListener('pagehide', () => window.MAT_VE || ghi(0));
// sắp chủ động trả card đồ họa để sang cảnh khác, đừng tính là mất bộ vẽ
export const roiDi = () => { window.ROI = 1; };

// Trình duyệt thu lại bộ vẽ 3D. Lưới gốc đã bỏ (xem mesh-packing.js) nên phải tải lại trang để dựng lại.
// Mỗi lần mất tính là một lần sập, nên lần sau vào mức nhẹ; ba lần liền thì dừng, không thì trang tải lại mãi.
export function canhBoVe(canvas) {
  let hen, lan = 0;
  canvas.addEventListener('webglcontextlost', () => {
    if (window.ROI)
      return;
    window.MAT_VE = 1;
    ghi(lan = window.KHOE ? 1 : LAN_SAP + 1);
    hen = setTimeout(baoHet, 10000); // trình duyệt chặn hẳn, không trả lại nữa
  });
  canvas.addEventListener('webglcontextrestored', () => {
    if (window.ROI)
      return;
    clearTimeout(hen);
    lan < 3 ? location.reload() : baoHet();
  });
}

// Dừng lại và báo người chơi. Bấm tải lại thì vào mức nhẹ.
export function baoHet() {
  window.MAT_VE = 1;
  ghi(1);
  window.TAI.hetNho();
}

// số điểm ảnh tối đa của một tấm vẽ (biển hiệu, tường...)
export const DIEM_ANH = [Infinity, 160 << 10, 96 << 10][SUC];
// món cỡ nhỏ còn được giữ tới bao xa so với đường, nhân với số này
export const GAN_HON = [1, .4, .25][SUC];
