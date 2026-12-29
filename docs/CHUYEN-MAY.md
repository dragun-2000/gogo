# Làm tiếp trên máy khác

## Các nhánh

| Nhánh | Chứa gì |
|---|---|
| `develop` | Bản đầy đủ nhất, gồm cả việc dở. **Người dùng chỉ làm việc với nhánh này**: mọi thay đổi commit và đẩy vào đây |
| `chuan-bi-render` | Bản để đưa lên web. Render lấy mã từ nhánh này; chỉ ghép vào khi người dùng đã duyệt |
| `nguon-hinh` | Tranh, khối gốc, khung xương để sửa hình 3D (khoảng 600 MB). Không cần khi chỉ sửa game |
| `main` | Bản đầu, không dùng để làm tiếp |

## Bắt đầu

Cần git, Node.js 22 trở lên, Chrome hoặc Edge. Ổ trống 2 GB.

```
git clone --single-branch -b develop https://github.com/dragun-2000/gogo.git
cd gogo/game
npm ci
npm run build
npm run test
npm run play-online
```

Lệnh cuối in ra địa chỉ để mở game. Mở Claude trong thư mục `gogo` rồi nói "đọc docs/CHUYEN-MAY.md và làm tiếp". Claude tự nhận `CLAUDE.md` và hai skill trong `.claude/skills/`; không cần chép gì từ máy cũ.

**Muốn sửa hình 3D** thì thêm:
1. `npm run nguon-hinh` lấy nguồn hình về `thiet-ke/`. Thư mục này là cây làm việc riêng của nhánh `nguon-hinh`: sửa xong phải commit và đẩy ngay trong đó.
2. Cài công cụ vẽ và dựng khối theo skill `dung-hinh-3d` (tải khoảng 15 GB, cần 25 GB trống, RAM 32 GB trở lên).

## Không theo git

- **Đăng nhập GitHub và Render**: phải tự đăng nhập lại trên máy mới.
- **Lịch sử trò chuyện với Claude**: ở lại máy cũ. Những gì cần nhớ đã ghi vào `docs/`.
- `luu-tru/`, `nhan-vat-3d/`: bản cũ, đã không còn trên máy đang làm và không phần nào cần tới.
- Mô hình AI và thư viện: tải lại bằng lệnh trong skill.

## Đưa lên web

Trang: https://play-fun.onrender.com. Tên dịch vụ trên Render: `play-fun`, gói miễn phí, lấy nhánh `chuan-bi-render`. Bản web dựng sẵn nằm trong `game/server/public` nên phải `npm run build` rồi commit cả thư mục đó.

1. Người dùng đồng ý. Ghép `develop` vào `chuan-bi-render`, dựng, kiểm tra đủ, đẩy lên.
2. Mở https://play-fun.onrender.com/tinh-trang: `pha` khác `dua` nghĩa là không có trận nào đang đua.
3. Trong trang quản lý Render, chọn dịch vụ `play-fun`, Manual Deploy, Deploy latest commit. Khoảng 40 giây.
4. Mở lại trang, xem tên tệp `main-*.js` đã đổi chưa.

## Khi nào phải chạy `npm run bake`

Sửa tệp trong `src/scenes`, `src/graphics` (trừ quality, post-processing, device) hoặc `src/data` (trừ `heroes.js`) thì chạy `npm run bake` rồi `npm run build`. Quên thì lệnh dựng in dòng CHÚ Ý và trang web tự quay về cách dựng cũ, vào xã chậm hơn.

## Kiểm tra

Chạy song song được: `tracks`, `skills`, `online`. Chạy từng bài một: `test:mobile`, `test:flow`, `test:memory` (mỗi bài mở nhiều trang nặng). Không chạy khi máy đang vẽ hoặc dựng khối. Trình duyệt ở chỗ lạ thì đặt biến `TRINH_DUYET`.

Đã thử trên Windows ngày 29/12/2026: tải nhánh `develop` về thư mục trống, cài, dựng ra đúng bản đã lưu, sáu bài kiểm tra đều đạt. Trên Ubuntu chưa chạy trọn bộ kiểm tra.
