// Anh hùng và chiêu. Thêm anh hùng là thêm một mục ở đây, không phải sửa luật.

// Ba loại chiêu, ai cũng mạnh như nhau. `he` nhân vào tốc độ, thời gian tính bằng giây.
export const LOAI_CHIEU = {
  cham: {ten: 'Làm chậm', he: .7, giay: 3, hoi: 10},
  giu: {ten: 'Giữ chân', he: 0, giay: 1.5, hoi: 16},
  nhanh: {ten: 'Tăng tốc', he: 1.35, giay: 4, hoi: 15}
};

export const MIEN = 3; // hết chậm hoặc hết trói thì được miễn chiêu bấy nhiêu giây
export const KHOA_DAU = 5; // đầu trận cả đoàn đứng sát nhau nên chưa ai được ra chiêu

// Kiểu ra đòn. `bao` là giây báo trước, `tam` là tầm theo mét.
// Nhảy không né được chiêu, nhảy chỉ để qua bẫy. `ne` có ở những chiêu phủ một vùng đường: đứng ngoài vùng thì không dính.
// Không có `ne` là đã nhắm thì trúng, chỉ khiên chắn được.
// Ai cũng dính, trước hay sau, kể cả đồng đội; chỉ người ra chiêu không dính.
// Chiêu giữ chân: đúng một người gần nhất trong `tam` mét, trước hay sau.
// Chiêu làm chậm: chặn trước mặt người xa nhất rồi tới người gần. Không có ai trong `tam` mét thì rơi trước mặt người gần nhất.
//   duoi: phóng tới mục tiêu. Làm chậm thì quét từ người xa nhất vào gần, nhanh `lan` mét mỗi giây. `nhom` là cỡ trận pháp dưới chân mục tiêu
//   vong: vòng sóng quanh người ra chiêu, khép từ ngoài vào trong
//   mua: phủ `dai` mét đường, rộng `rong` phần lòng đường
//   bay: vùng bầu dục nằm lại trên đường, nửa rộng `bk`, nửa dài `dai`. Đường hẹp thì thu lại (soKieu)
// `mua` và `bay` rơi trước người chạy đầu ở mỗi phía: những người sau tự chạy vào. Đứng im trên đường nên người xa dính trước, người gần dính sau
export const KIEU = {
  duoi: {ai: 'mọi người trong 48 m trước và sau bạn, từ xa vào gần,', bao: .5, bay: .35, tam: 48, nhom: 4, lan: 80},
  vong: {ai: 'mọi người trong 22,5 m trước và sau bạn, từ xa vào gần,', bao: .5, tam: 22.5, lan: 28},
  mua: {ai: 'chặn trước người chạy đầu ở phía trước và phía sau bạn, ai vào vùng mưa', ne: 'chạy ra mép đường', bao: .85, tam: 54, dai: 22.5, rong: .74, giay: 2.4},
  bay: {ai: 'chặn trước người chạy đầu ở phía trước và phía sau bạn, ai chạy vào', ne: 'tránh sang bên', bao: .5, tam: 48, bk: 2.2, dai: 5.4, giay: 8}
};
// Vùng nứt phải chừa lối tránh trên đường hẹp. W là nửa bề rộng lòng đường
export const soKieu = (kieu, W) => kieu == 'bay' ? {...KIEU.bay, bk: Math.min(KIEU.bay.bk, W * .74)} : KIEU[kieu];

// `id` của chiêu dùng để tìm hình riêng (src/race/skills/effects/) và biểu tượng (src/ui/icons/).
// `hieu`, `tich` là danh hiệu và sự tích ngắn ở màn chọn tướng.
// `sang` phải khác nhau giữa các anh hùng: nhìn màu đang dính là biết ai ra chiêu.
export const ANH_HUNG = [
  {
    id: 'trung-trac', ten: 'Trưng Trắc', mau: '#B3202A', sang: '#ff2f24',
    hieu: 'Nữ vương Mê Linh', tich: 'Mùa xuân năm 40, cùng em gái Trưng Nhị dựng cờ khởi nghĩa, giành lại 65 thành.',
    chieu: [
      {id: 'hong-vu', ten: 'Hồng Vũ', loai: 'cham', kieu: 'mua', ta: 'mưa lông vũ đỏ'},
      {id: 'song-khoa', ten: 'Song Khóa', loai: 'giu', kieu: 'duoi', ta: 'hai vòng đồng khóa chân'},
      {id: 'hong-phi', ten: 'Hồng Phi', loai: 'nhanh', ta: 'cưỡi chim lạc lửa bay lên'}
    ]
  },
  {
    id: 'son-tinh', ten: 'Sơn Tinh', mau: '#4F7A35', sang: '#86d11c',
    hieu: 'Thần núi Tản Viên', tich: 'Dâng núi cao ngăn dòng nước lũ của Thủy Tinh, rước nàng Mỵ Nương về núi.',
    chieu: [
      {id: 'thach-ham', ten: 'Thạch Hãm', loai: 'cham', kieu: 'bay', ta: 'mặt đường nứt lún'},
      {id: 'son-phong', ten: 'Sơn Phong', loai: 'giu', kieu: 'duoi', ta: 'vách núi vây kín'},
      {id: 'son-bo', ten: 'Sơn Bộ', loai: 'nhanh', ta: 'cưỡi voi chín ngà'}
    ]
  },
  {
    id: 'lac-long-quan', ten: 'Lạc Long Quân', mau: '#1A6FA8', sang: '#22c8ff',
    hieu: 'Cha Rồng biển cả', tich: 'Giống rồng ở miền nước, diệt yêu quái giúp dân, cùng Âu Cơ sinh trăm người con.',
    chieu: [
      {id: 'long-uy', ten: 'Long Uy', loai: 'cham', kieu: 'vong', ta: 'rồng nước gầm'},
      {id: 'long-troi', ten: 'Long Trói', loai: 'giu', kieu: 'duoi', ta: 'rồng nước quấn thân'},
      {id: 'long-hanh', ten: 'Long Hành', loai: 'nhanh', ta: 'cưỡi rồng nước'}
    ]
  },
  {
    id: 'thanh-giong', ten: 'Thánh Gióng', mau: '#946200', sang: '#ffb02e',
    hieu: 'Phù Đổng Thiên Vương', tich: 'Lên ba vươn vai thành tráng sĩ, cưỡi ngựa sắt, nhổ tre làng đánh tan giặc Ân.',
    chieu: [
      {id: 'thiet-ky', ten: 'Thiết Kỵ', loai: 'cham', kieu: 'mua', ta: 'ngựa sắt phun lửa'},
      {id: 'dap-son', ten: 'Đạp Sơn', loai: 'giu', kieu: 'duoi', ta: 'dậm chân, tre vàng mọc thành lồng'},
      {id: 'than-ma', ten: 'Thần Mã', loai: 'nhanh', ta: 'cưỡi ngựa sắt bay trên lửa'}
    ]
  },
  {
    id: 'au-co', ten: 'Âu Cơ', mau: '#14807A', sang: '#5fe8d0',
    hieu: 'Mẹ Tiên non cao', tich: 'Dòng tiên sinh bọc trăm trứng, đưa năm mươi con lên núi dựng nước Văn Lang.',
    chieu: [
      {id: 'may-tien', ten: 'Mây Tiên', loai: 'cham', kieu: 'vong', ta: 'mây ngũ sắc và chim hạc'},
      {id: 'boc-trung', ten: 'Bọc Trăm Trứng', loai: 'giu', kieu: 'duoi', ta: 'trăm trứng ngọc kết thành vỏ'},
      {id: 'canh-tien', ten: 'Cánh Tiên', loai: 'nhanh', ta: 'cưỡi hạc ngọc'}
    ]
  },
  {
    id: 'le-loi', ten: 'Lê Lợi', mau: '#3F48B0', sang: '#7f9bff',
    hieu: 'Bình Định Vương', tich: 'Phất cờ ở Lam Sơn, mười năm đuổi quân Minh, rồi trả gươm thần cho Rùa Vàng.',
    chieu: [
      {id: 'thuan-thien', ten: 'Thuận Thiên', loai: 'cham', kieu: 'duoi', ta: 'ba vầng gươm xanh'},
      {id: 'rua-vang', ten: 'Rùa Vàng', loai: 'giu', kieu: 'duoi', ta: 'Rùa Vàng trồi lên úp mai'},
      {id: 'kiem-quang', ten: 'Kiếm Quang Bộ', loai: 'nhanh', ta: 'đứng trên Rùa Vàng, gươm thần hộ hai bên'}
    ]
  },
  {
    id: 'nguyen-hue', ten: 'Nguyễn Huệ', mau: '#BC4710', sang: '#ff7a2a',
    hieu: 'Hoàng đế Quang Trung', tich: 'Hành quân thần tốc ra Bắc, đại phá quân Thanh mồng 5 Tết Kỷ Dậu 1789.',
    chieu: [
      {id: 'hoa-ho', ten: 'Hỏa Hổ', loai: 'cham', kieu: 'mua', ta: 'đầu hổ lửa'},
      {id: 'trong-tran', ten: 'Trống Trận', loai: 'giu', kieu: 'duoi', ta: 'sáu trống trận dội tiếng'},
      {id: 'than-toc', ten: 'Thần Tốc', loai: 'nhanh', ta: 'cưỡi hổ lửa'}
    ]
  },
  {
    id: 'hung-dao', ten: 'Hưng Đạo', mau: '#1F5A48', sang: '#ffd36a',
    hieu: 'Quốc công Tiết chế', tich: 'Viết Hịch tướng sĩ, cắm cọc sông Bạch Đằng, cùng nhà Trần đánh thắng quân Nguyên.',
    chieu: [
      {id: 'hich', ten: 'Hịch Tướng Sĩ', loai: 'cham', kieu: 'vong', ta: 'lời hịch vàng'},
      {id: 'bach-dang', ten: 'Cọc Bạch Đằng', loai: 'giu', kieu: 'duoi', ta: 'bãi cọc nhọn trồi lên'},
      {id: 'dong-a', ten: 'Hào Khí Đông A', loai: 'nhanh', ta: 'cưỡi rồng lửa nhà Trần'}
    ]
  }
];
