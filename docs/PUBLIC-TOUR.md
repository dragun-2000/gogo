# Bản công khai an toàn: chỉ tham quan

Ghi ngày 02/01/2027, người dùng chọn sau khi đánh giá pháp lý. Nằm ở nhánh `ban-tham-quan-an-toan`, **chưa đưa lên web**.

## Vì sao

Chơi nhiều người qua máy chủ là game G1 (Nghị định 147/2024, Điều 37): chỉ doanh nghiệp có giấy phép mới được phát hành. Game chơi một mình cũng cần giấy chứng nhận (G2 tới G4). Mức phạt ở Nghị định 174/2026, Điều 98 và 99; dữ liệu trẻ em ở Nghị định 330/2026, Điều 60. Trong lúc chưa có giấy phép, bản công khai chỉ cho dạo xã một mình.

Bản này giảm rủi ro, không bảo đảm hết rủi ro: chưa có cơ quan nào trả lời rằng dạo xã 3D một mình không bị coi là trò chơi điện tử.

## Bật

Trong `game/.env` trên máy chủ:

```
CHI_THAM_QUAN=1
LIEN_HE_TEN=tên người chịu trách nhiệm
LIEN_HE_EMAIL=email nhận yêu cầu gỡ, sửa
```

Khởi động lại máy chủ. Nhật ký phải ghi "Bản công khai: chỉ tham quan"; mở `/status` phải thấy `{"che":"tham-quan"}`. Không có dòng `CHI_THAM_QUAN` thì máy chủ vẫn mở **đủ mọi trò như cũ**.

## Có gì, chặn gì

| | |
|---|---|
| Còn | Dạo xã một mình, bay, bản đồ, xem từ trên cao, trang `/thong-tin` (giới thiệu, quyền riêng tư, liên hệ, nguồn dữ liệu) |
| Chặn ở máy chủ | Tài khoản, trang quản trị, chat, đường dây `/noi`, mọi phòng chơi. Kho tài khoản không được mở |
| Không phát | Mã và ảnh của các trò chơi, lớp học. Chỉ phát tệp có tên trong `server/public/tour.json` |
| Không có | Cookie, kết nối ra trang khác (trình duyệt tự chặn theo `content-security-policy`) |

## Tệp

| Tệp | Việc |
|---|---|
| `server/tour.mjs` | Máy chủ của bản này, `index.mjs` mở khi có `CHI_THAM_QUAN` |
| `server/info.html` | Trang Thông tin. Đổi cách thu thập dữ liệu thì phải sửa lời ở đây |
| `server/files.mjs` | Phát tệp, dùng chung với máy chủ chơi online |
| `src/main-tour.js`, `src/tour/` | Trang đầu và xã không có mạng. Đừng thêm phần mạng, tài khoản hay trò chơi vào đây |
| `tools/build.mjs` | Dựng `tour.html`, `tour.json` cùng lúc với bản online |
| `tools/tests/tour.mjs` | Bài thử: `npm run test:tour` |

## Còn phải làm trước khi mở

- Điền người liên hệ.
- Biển hiệu, nhãn hiệu và số điện thoại thật trong cảnh: xin phép bằng văn bản hoặc đổi sang tên tự đặt. Bản này **chưa đổi**.
- Hỏi Cục Phát thanh, truyền hình và thông tin điện tử xem dạo 3D một mình có phải trò chơi điện tử không.
- Tài khoản đã đăng kí ở bản thử vẫn nằm trong Postgres: quyết định giữ hay xóa.
- Tắt bản cũ trên Render, nơi các phòng đấu vẫn mở.
