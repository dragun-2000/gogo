// Hai nút của xã bản web: "Tham gia chiến trường" hỏi chơi trò nào, "Đổi chế độ" về trang chọn.
// Để riêng khỏi shooter/ để người đi dạo không phải tải mã bắn súng.
const $ = id => document.getElementById(id);

export function nutCheDo() {
  // đang có phòng thì nút chiến trường mở lại phòng như cũ
  const xa = $('xa-tran');
  let qua = false;
  xa?.addEventListener('click', e => {
    if (qua || xa.textContent != 'Tham gia chiến trường')
      return;
    e.stopImmediatePropagation();
    xa.blur();
    window.CHE_DO.chon({chiTran: true, khiDua() { qua = true; xa.click(); qua = false; }});
  }, true);
  const d = document.createElement('button');
  d.id = 'xa-doi';
  d.textContent = 'Đổi chế độ';
  d.onclick = window.CHE_DO.ve;
  $('xa-trai')?.append(d);
}
