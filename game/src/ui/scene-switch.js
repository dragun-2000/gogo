// Cảnh đang mở nằm trong địa chỉ trang (#c=1..3). Đổi cảnh là tải lại trang để giải phóng bộ nhớ.
export const chuyen = (c, x = '') => {
  window.TAI.den(+(/man=(\d)/.exec(x)?.[1] ?? 0), true);
  location.hash = 'c=' + c + x;
  location.reload();
};

export const CHG = +(/(?:^|[#&])c=([123])/.exec(location.hash)?.[1] || 3);
