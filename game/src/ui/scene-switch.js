// Cảnh đang mở nằm trong địa chỉ trang (#c=1..3)
export const CHG = +(/(?:^|[#&])c=([123])/.exec(location.hash)?.[1] || 3);
