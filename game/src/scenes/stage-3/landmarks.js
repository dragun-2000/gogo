// Các mốc có tên trên đường
export function mocDuong(canh) {
  const {D} = canh;

  const km = m => Math.round(D.S + m / 4);

  const PO = [
    [D.S, 'Ngã tư', 'Ngã tư trung tâm Thạch Quảng'], [km(62), 'Phố nhỏ', 'Đoạn phố đầu đường'],
    [km(168), 'Trường tiểu học', 'Ngã ba Trường Tiểu học Thạch Quảng'],
    [km(232), 'Tường vàng', 'Đoạn tường vàng, hàng cây'],
    [km(292), 'Cổng trụ đỏ', 'Cổng trụ đỏ có băng rôn'], [km(395), 'Tường trắng', 'Đoạn tường trắng dài'],
    [km(470), 'Khúc cua', 'Khúc cua cuối phố'], [km(520), 'Bãi mía', 'Đoạn cạnh bãi mía'],
    [D.Z, 'Trường mầm non', 'Cổng Trường Mầm non Thạch Quảng']
  ];

  Object.assign(canh, {PO});
}
