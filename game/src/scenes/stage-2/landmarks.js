// Các mốc có tên trên đường
export function mocDuong(canh) {
  const {D} = canh;

  const km = m => Math.round(D.S + m / 4);

  const PO = [
    [D.S, 'Rời trung tâm', 'Đường vào Thác Mây, qua trường THCS'],
    [km(1050), 'Ven sông', 'Đoạn đường sát sông'], [km(2840), 'Chân núi', 'Đoạn men chân núi'],
    [km(4000), 'Taluy đất', 'Đoạn đường cắt sườn đồi'],
    [km(5330), 'Nhà sàn', 'Xóm nhà sàn đầu tiên trong thung lũng'],
    [km(6330), 'Ruộng bậc thang', 'Đoạn qua ruộng bậc thang'], [km(7550), 'Bờ suối', 'Khúc cua gần suối'],
    [km(8620), 'Xóm gần thác', 'Xóm cách thác chưa đến 1 km'],
    [D.Z, 'Thác Mây', 'Cuối đường xe, sát chân thác']
  ];

  Object.assign(canh, {PO});
}
