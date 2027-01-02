// Lời chỉ dẫn từng màn, hiện cho người vào lần đầu. Mỗi câu chỉ một việc, nói bằng chữ thường ngày.
//   ma: tên để nhớ đã xem; o: phần tử cho biết đang ở màn này; nut: chỗ đặt nút "?" để xem lại
//   doi: chưa thấy phần tử này thì khoan tự hiện
//   b: [chỗ chỉ vào (null: không chỉ vào đâu; có dấu ? ở cuối: không thấy chỗ đó vẫn nói), câu cho máy tính, câu cho điện thoại nếu khác]
//   tran: đang đánh trận, không bấm chuột được nên câu tự sang sau vài giây
// Chỗ nào không có trên màn hình thì câu đó tự bỏ qua. Xếp màn nằm trên lên trước.
export const MAN = [
  {ma: 'chon', o: '#cd section[data-buoc=""]', nut: 'body', b: [
    ['#cd-xa', 'Bấm vào đây để dạo quanh xã Thạch Quảng và gặp mọi người.'],
    ['#cd-hoc', 'Vào đây để học tiếng Anh qua trò chơi, từ mầm non tới cấp 3.'],
    ['#cd-choi', 'Muốn chơi game thì vào đây, có thể đấu với máy hoặc với bạn bè.'],
    ['#xh-toi:not(.co)>button', 'Đăng nhập để chơi online và trò chuyện. Chỉ xem thì không cần.'],
    ['#xh-chat>button', 'Bấm đây để nhắn tin cho mọi người đang online.']
  ]},
  {ma: 'nhan-vat', o: '#nv', b: [
    ['#nv-go', 'Chọn anh hùng và gõ tên bạn thích.'],
    ['#nv-xong', 'Xong thì bấm đây để lưu lại.']
  ]},
  {ma: 'dao', o: 'body[data-xa=di] #xa', nut: '#xa-trai', b: [
    ['#xa-can?', 'Bấm W A S D để đi, giữ Shift để chạy, kéo chuột để nhìn quanh.', 'Đẩy cần này để đi. Kéo bên phải màn hình để nhìn quanh.'],
    ['#xa-nho', 'Bấm vào bản đồ để tìm trường học, chợ, thác rồi tới đó.'],
    ['#xh-on>button', 'Đây là những người đang online. Bấm vào tên để mời chơi cùng.'],
    ['#xh-chat>button', 'Lời bạn nhắn sẽ hiện trên đầu nhân vật cho mọi người thấy.'],
    ['#xa-cao', 'Bấm đây để nhìn cả xã từ trên cao.']
  ]},
  {ma: 'xem', o: '#xa', nut: '#xa-trai', b: [
    [null, 'Kéo chuột để di chuyển, lăn chuột để phóng to, giữ chuột phải để xoay.', 'Một ngón để di chuyển, hai ngón để phóng to và xoay.'],
    ['#xa-nhap', 'Bấm Nhập vai để hóa thành nhân vật và đi trong xã.'],
    ['#xa-bd', 'Mở bản đồ để tìm nhanh một địa điểm.'],
    ['#xa-doi', 'Bấm đây để quay về trang chọn.']
  ]},
  {ma: 'phong-dua', o: '#pc', nut: '#pc-dau', b: [
    ['#pc-cho', 'Đây là phòng bạn đang đứng. Bấm vào để sang phòng khác.'],
    ['#pc-anh', 'Chọn anh hùng bạn thích.'],
    ['#pc-moi', 'Bấm đây để rủ bạn bè vào cùng phòng.'],
    ['#pc-doi', 'Muốn sang đội kia thì bấm đây.'],
    ['#pc-san', 'Xong thì bấm nút này để chơi.']
  ]},
  {ma: 'dua', o: '#menu', nut: '#mn-nut', b: [
    ['#anh', 'Chọn anh hùng. Mỗi người có ba chiêu riêng.'],
    ['#ds', 'Chọn đường chạy.'],
    ['#mn-kho', 'Mới chơi thì chọn Dễ.'],
    ['#bd', 'Bấm đây để đua với máy.'],
    ['#mn-mang', 'Hoặc chơi online với mọi người.']
  ]},
  {ma: 'dua-tran', o: '#chieu, #chieu button', tran: 1, b: [
    ['#can?', 'Nhân vật tự chạy. Bấm A, D để lách, Space để nhảy.', 'Nhân vật tự chạy. Đẩy cần sang hai bên để lách.'],
    ['#nhay', '', 'Gặp vật cản thấp thì bấm Nhảy.'],
    ['#chieu, #chieu button', 'Phím 1, 2, 3 để ra chiêu. Ô sáng lên là dùng được.', 'Bấm ba nút tròn này để ra chiêu. Ô sáng lên là dùng được.']
  ]},
  {ma: 'sanh', o: '#bs-sanh', b: [
    ['#bs-tim', 'Bấm đây để vào chơi nhanh nhất.'],
    ['#bs-ds', 'Hoặc chọn phòng có bạn bè của bạn.'],
    ['#bs-nhapma', 'Có mã phòng bạn gửi thì gõ vào đây.']
  ]},
  {ma: 'phong', o: '#bs-phong', b: [
    ['#nc-chon', 'Chọn con giáp của bạn.'],
    ['#bs-moi', 'Rủ thêm bạn bè vào phòng này.'],
    ['#bs-doi2', 'Muốn sang đội kia thì bấm đây.'],
    ['#bs-san', 'Xong thì bấm Sẵn sàng rồi chờ vào trận.']
  ]},
  {ma: 'con', o: '#nc-nv', nut: '#bs-menu>header', b: [
    ['#nc-nv', 'Chọn con giáp. Mỗi con có ba chiêu riêng.'],
    ['#bs-phe button', 'Chọn đội bạn muốn vào.'],
    ['#bs-muc', 'Mới chơi thì chọn Dễ.'],
    ['#bs-vao', 'Bấm đây để đấu với máy.'],
    ['#bs-mang', 'Hoặc chơi online cùng mọi người.']
  ]},
  {ma: 'ban', o: '#bs-menu', nut: '#bs-menu>header', b: [
    ['#bs-phe button', 'Chọn đội. Mỗi đội có súng riêng.'],
    ['#bs-muc', 'Mới chơi thì chọn Dễ.'],
    ['#bs-vao', 'Bấm đây để đấu với máy.'],
    ['#bs-mang', 'Hoặc chơi online cùng mọi người.'],
    ['#bs-mo-cai', 'Xem các phím và chỉnh âm thanh, hình ảnh ở đây.']
  ]},
  {ma: 'con-tran', o: '#nc-chieu, #bs-tay [data-n=c0]', tran: 1, b: [
    ['#bs-can?', 'Bấm W A S D để đi, di chuột để nhìn quanh.', 'Đẩy cần bên trái để đi, kéo bên phải để nhìn quanh.'],
    ['#bs-tay [data-n=ban]?', 'Giữ chuột trái để ném còn liên tục.', 'Giữ nút này để ném còn liên tục.'],
    ['#nc-chieu', 'Phím 1, 2, 3 là ba chiêu: giữ để lấy lực, thả ra để ném.', ''],
    ['#bs-tay [data-n=c0]', '', 'Nút này và hai nút bên cạnh là chiêu: giữ để lấy lực, thả ra để ném.'],
    ['#bs-mau', 'Đây là máu của bạn. Nhặt trái tim để hồi máu.']
  ]},
  {ma: 'ban-tran', o: '#bs-choi', tran: 1, b: [
    ['#bs-can?', 'Bấm W A S D để đi, di chuột để nhìn quanh.', 'Đẩy cần bên trái để đi, kéo bên phải để nhìn quanh.'],
    ['#bs-tay [data-n=ban]?', 'Chuột trái để bắn, chuột phải để ngắm.', 'Giữ nút này để bắn.'],
    ['#bs-mau', 'Đây là máu của bạn. Sắp hết thì bấm E để bơm.', 'Đây là máu của bạn. Sắp hết thì bấm nút bơm máu.'],
    ['#bs-map', 'Nhìn bản đồ nhỏ để biết đồng đội ở đâu.']
  ]},
  {ma: 'bai-hoc', o: '#hb-duoi', doi: '#hb-nghe', nut: '#hb-tren', b: [
    ['#hb-viec', 'Dòng này cho biết bạn cần làm gì.'],
    ['#hb-nghe', 'Chưa nghe kịp thì bấm đây để nghe lại.'],
    ['#hb-cham', 'Bấm đây để nghe chậm hơn.'],
    ['#hb-chu', 'Bấm đây để xem chữ.']
  ]},
  {ma: 'xo', o: '#xo-bang', b: [
    ['#xo-luat', 'Ném quân vào ô, xếp đủ năm quân thẳng hàng là thắng.'],
    ['#xo-hai', 'Chọn đấu với máy, hoặc hai người chơi chung một máy.'],
    ['#xo-vao', 'Bấm đây để bắt đầu.']
  ]}
];
