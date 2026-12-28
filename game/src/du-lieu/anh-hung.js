// Anh hùng và chiêu. Thêm anh hùng là thêm một mục ở đây, không phải sửa luật.
// Tên và hình ảnh chiêu: nhan-vat-3d/du_an/co_trang/thiet_ke_14_nhan_vat.md và thiet-ke/chieu-24/

// Ba loại chiêu, ai cũng mạnh như nhau. `he` nhân vào tốc độ, thời gian tính bằng giây.
export const LOAI_CHIEU = {
  cham: {ten: 'Làm chậm', he: .7, giay: 3, hoi: 10},
  giu: {ten: 'Giữ chân', he: 0, giay: 1.5, hoi: 16},
  nhanh: {ten: 'Tăng tốc', he: 1.35, giay: 4, hoi: 15}
};

export const MIEN = 3; // hết chậm hoặc hết trói thì được miễn chiêu bấy nhiêu giây
export const KHOA_DAU = 5; // đầu trận cả đoàn đứng sát nhau nên chưa ai được ra chiêu

// Kiểu ra đòn. `bao` là giây báo trước, `tam` là tầm theo mét.
export const KIEU = {
  duoi: {ai: 'người gần nhất phía trước', ne: 'nhảy đúng lúc', bao: .5, bay: .35, tam: 20},
  vong: {ai: 'mọi người ở gần', ne: 'nhảy', bao: .5, tam: 8, lan: 20},
  mua: {ai: 'một khoảng đường phía trước', ne: 'chạy ra mép đường', bao: .85, tam: 28, dai: 8, rong: .55, giay: 2},
  bay: {ai: 'người chạy sau giẫm phải', ne: 'tránh sang làn khác', bao: .5, tam: 30, bk: 1, giay: 8}
};

// `id` của chiêu dùng để tìm hình riêng (src/tran/chieu/) và biểu tượng (src/giao-dien/bieu-tuong/).
// `sang` phải khác nhau giữa các anh hùng: nhìn màu đang dính là biết ai ra chiêu.
export const ANH_HUNG = [
  {
    id: 'trung-trac', ten: 'Trưng Trắc', mau: '#B3202A', sang: '#ff2f24',
    chieu: [
      {id: 'hong-vu', ten: 'Hồng Vũ', loai: 'cham', kieu: 'mua', ta: 'mưa lông vũ đỏ'},
      {id: 'song-khoa', ten: 'Song Khóa', loai: 'giu', kieu: 'duoi', ta: 'hai vòng đồng khóa chân'},
      {id: 'hong-phi', ten: 'Hồng Phi', loai: 'nhanh', ta: 'cánh chim lạc đỏ'}
    ]
  },
  {
    id: 'son-tinh', ten: 'Sơn Tinh', mau: '#4F7A35', sang: '#86d11c',
    chieu: [
      {id: 'thach-ham', ten: 'Thạch Hãm', loai: 'cham', kieu: 'bay', ta: 'mặt đường nứt lún'},
      {id: 'son-phong', ten: 'Sơn Phong', loai: 'giu', kieu: 'duoi', ta: 'vách núi vây kín'},
      {id: 'son-bo', ten: 'Sơn Bộ', loai: 'nhanh', ta: 'bậc đá đẩy chân'}
    ]
  },
  {
    id: 'lac-long-quan', ten: 'Lạc Long Quân', mau: '#1A6FA8', sang: '#22c8ff',
    chieu: [
      {id: 'long-uy', ten: 'Long Uy', loai: 'cham', kieu: 'vong', ta: 'rồng nước gầm'},
      {id: 'long-troi', ten: 'Long Trói', loai: 'giu', kieu: 'duoi', ta: 'rồng nước quấn thân'},
      {id: 'long-hanh', ten: 'Long Hành', loai: 'nhanh', ta: 'lướt lưng rồng'}
    ]
  },
  {
    id: 'thanh-giong', ten: 'Thánh Gióng', mau: '#946200', sang: '#ffb02e',
    chieu: [
      {id: 'thiet-ky', ten: 'Thiết Kỵ', loai: 'cham', kieu: 'mua', ta: 'ngựa sắt phun lửa'},
      {id: 'dap-son', ten: 'Đạp Sơn', loai: 'giu', kieu: 'duoi', ta: 'dậm chân, tre vàng mọc thành lồng'},
      {id: 'than-ma', ten: 'Thần Mã', loai: 'nhanh', ta: 'cưỡi ngựa sắt'}
    ]
  },
  {
    id: 'au-co', ten: 'Âu Cơ', mau: '#14807A', sang: '#5fe8d0',
    chieu: [
      {id: 'may-tien', ten: 'Mây Tiên', loai: 'cham', kieu: 'vong', ta: 'mây ngũ sắc và chim hạc'},
      {id: 'boc-trung', ten: 'Bọc Trăm Trứng', loai: 'giu', kieu: 'duoi', ta: 'trăm trứng ngọc kết thành vỏ'},
      {id: 'canh-tien', ten: 'Cánh Tiên', loai: 'nhanh', ta: 'đôi cánh trắng nâng người'}
    ]
  },
  {
    id: 'le-loi', ten: 'Lê Lợi', mau: '#3F48B0', sang: '#7f9bff',
    chieu: [
      {id: 'thuan-thien', ten: 'Thuận Thiên', loai: 'cham', kieu: 'duoi', ta: 'ba vầng gươm xanh'},
      {id: 'rua-vang', ten: 'Rùa Vàng', loai: 'giu', kieu: 'duoi', ta: 'Rùa Vàng trồi lên úp mai'},
      {id: 'kiem-quang', ten: 'Kiếm Quang Bộ', loai: 'nhanh', ta: 'người gươm hợp một'}
    ]
  },
  {
    id: 'nguyen-hue', ten: 'Nguyễn Huệ', mau: '#BC4710', sang: '#ff7a2a',
    chieu: [
      {id: 'hoa-ho', ten: 'Hỏa Hổ', loai: 'cham', kieu: 'mua', ta: 'đầu hổ lửa'},
      {id: 'trong-tran', ten: 'Trống Trận', loai: 'giu', kieu: 'duoi', ta: 'sáu trống trận dội tiếng'},
      {id: 'than-toc', ten: 'Thần Tốc', loai: 'nhanh', ta: 'vệt lửa và cờ đào'}
    ]
  },
  {
    id: 'hung-dao', ten: 'Hưng Đạo', mau: '#1F5A48', sang: '#ffd36a',
    chieu: [
      {id: 'hich', ten: 'Hịch Tướng Sĩ', loai: 'cham', kieu: 'vong', ta: 'lời hịch vàng'},
      {id: 'bach-dang', ten: 'Cọc Bạch Đằng', loai: 'giu', kieu: 'duoi', ta: 'bãi cọc nhọn trồi lên'},
      {id: 'dong-a', ten: 'Hào Khí Đông A', loai: 'nhanh', ta: 'đoàn quân ánh sáng'}
    ]
  }
];
