# Việc đang dở và quyết định của người dùng

Ghi ngày 30/12/2026. Chỉ giữ việc còn mở. Việc đã xong, số đo và lý do: `CHANGELOG.md`.

## Đang ở đâu

- Trên web là bản `develop` tối 30/12/2026 (v1.0.0 thêm đấu súng vòng bo, luật chiêu đua mới), đang được **thử theo `TEST-PLAN.md`**. Người dùng chốt thử xong mới triển khai chuẩn theo `DEPLOYMENT.md`.
- `develop` đã dọn mã và đổi tên tệp (`CLEANUP-PLAN.md`, bước 1 đến 4), đưa lên web tối 30/12/2026 cùng đấu súng mới và luật chiêu đua mới. Lỗi gấp trong lúc thử thì sửa trên `dev/release/v1.0.0` rồi ghép về.

## Chờ người dùng quyết

- **Đấu súng "Truy Kích"** (`SHOOTER.md`) làm xong, đã đưa lên web tối 30/12/2026 theo lời người dùng. Người dùng chơi thử, báo xe bị mắc, khó lái, khe hẹp không lọt và muốn đánh tới khi một đội chết hết: đã sửa, đưa lên web 31/12/2026 (`CHANGELOG.md`). Còn cần người dùng xem lại: tay lái ô tô, độ khó, điện thoại thật.
- Lần deploy sau: vẫn phải hỏi trước.
- Bước 5 của `CLEANUP-PLAN.md`: đổi tên biến và hàm sang tiếng Anh. Nên đợi thử xong v1.0.0.
- Đăng nhập bằng Facebook: `FACEBOOK-LOGIN-PLAN.md`.
- Duyệt hình: mặt và mũ của tám anh hùng (`HERO-BEAUTY-PLAN.md`), màn chọn tướng, dãy phố trung tâm, ngõ bê tông phía tây, cầu Quảng Công, quán Trịnh Tình.
- Nhạc Tết đang nổi: cần tệp được phép dùng, bỏ vào `game/src/music`. Hiện dùng bốn bài tự soạn.
- Tên Lạc Hồng mới chỉ tìm trên mạng, chưa tra nhãn hiệu (ipvietnam.gov.vn).

## Chưa làm hoặc chưa thử

- Thử trên điện thoại thật: độ mượt, âm thanh trên iPhone, đấu súng, mạng chậm. Người dùng mới xác nhận điện thoại của mình vào được game (bản `84f63dd`).
- Chơi trọn màn hình (`ui/loading/app-mode.js`): chưa thử trên Android và iPhone thật, nhất là chỗ tai thỏ và thanh giờ khi mở từ biểu tượng.
- Đấu súng qua mạng.
- Dốc phía nam, chợ, trạm y tế, bệnh viện, phòng khám 115: đã dựng ngày 31/12/2026, chưa đưa lên web. Bệnh viện cần ảnh thật mặt trước.
- Các đường đua ngoài phố trung tâm vẫn tự dựng cảnh riêng.
- Điện thoại yếu chưa tới 30 hình mỗi giây; tự chỉnh đồ họa vẫn giảm độ nét dù nghẽn ở bộ xử lý.
- Hình: vết rách của Âu Cơ, Lê Lợi; ngón tay và nét mặt không cử động.
- Mức Vừa và Khó vẫn khó hơn mong muốn.
- `npm run export-cover` đang hỏng: nó mở trang bằng `file://`, còn bản web cần máy chủ; mở qua máy chủ thì báo `G is not defined`, chưa tìm ra vì sao. Vì vậy chưa đo lại chỗ nấp sau khi thêm quán Trịnh Tình.

## Quyết định cần nhớ

- Người dùng chỉ làm việc với nhánh `develop`.
- Tối đa 8 người chơi, hai đội, không trùng tướng trong phòng; đi trong xã thì được trùng.
- Nhảy không né được chiêu, chỉ để qua bẫy.
- Chiêu trúng cả đồng đội. Chiêu 2 (giữ chân) chỉ trói một người gần nhất, trước hay sau. Chiêu 1 (làm chậm) chặn cả hai phía, từ người xa nhất vào gần; không có ai trong phạm vi vẫn ra chiêu, rơi trước mặt người gần nhất.
- Một bản đồ duy nhất, ba chế độ tách nhau, mỗi chế độ chỉ tải phần cần.
- Tên game là Lạc Hồng, còn địa danh và lời chào trong tham quan giữ "Xã Thạch Quảng".
- Con hổ của Nguyễn Huệ giữ nguyên, không sửa nữa. Rồng dựng cả con từ một tranh, không ghép đầu vào thân ống.
- Chữ trên biển và số điện thoại trong cảnh: chỉ dùng thứ người dùng cho phép.
