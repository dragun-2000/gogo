// Các mốc có tên trên đường
export function mocDuong(canh) {
  const {D} = canh;

  const mk = D.mark;

  const PO = [
    [D.S, 'Điểm đầu', 'Điểm bạn gửi'], [mk.bx, 'Bến xe', 'Bến xe khách Thạch Quảng'],
    [D.ih, 'Ngã ba', 'Ngã ba trung tâm Thạch Quảng'],
    [D.ih + 9, 'Cầu Quảng Công', 'Cầu Quảng Công, Km 513+379'],
    [mk.nsach, 'Phố bắc', 'Dãy phố Nhà sách Thạch Quảng'], [D.BR[0][0], 'Cầu suối', 'Cầu qua suối'],
    [mk.r1, 'Cánh đồng', 'Đoạn ruộng có lan can hai bên'], [mk.cn, 'Cương Nhàn', 'Nhà hàng Cương Nhàn'],
    [mk.nui, 'Chân núi', 'Đoạn chân núi'], [mk.da, 'Vách đá', 'Đoạn đường cắt qua vách đá'],
    [mk.yte, 'Y tế', 'Trạm y tế Thạch Lâm cũ'], [D.BR[1][0], 'Sông Ngang', 'Cầu Sông Ngang'],
    [D.Z, 'Thạch Lâm', 'Trung tâm Thạch Lâm cũ']
  ];

  Object.assign(canh, {PO});
}
