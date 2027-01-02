# Bản công khai an toàn: chỉ tham quan

Ghi ngày 02/01/2027, người dùng chọn sau khi đánh giá pháp lý. Nằm ở nhánh `ban-tham-quan-an-toan`, **chưa đưa lên web**.

## Vì sao

Chơi nhiều người qua máy chủ là game G1 (Nghị định 147/2024, Điều 37): chỉ doanh nghiệp có giấy phép mới được phát hành. Game chơi một mình cũng cần giấy chứng nhận (G2 tới G4). Mức phạt ở Nghị định 174/2026, Điều 98 và 99; dữ liệu trẻ em ở Nghị định 330/2026, Điều 60. Trong lúc chưa có giấy phép, bản công khai chỉ cho dạo xã một mình.

Bản này giảm rủi ro, không bảo đảm hết rủi ro: chưa có cơ quan nào trả lời rằng dạo xã 3D một mình không bị coi là trò chơi điện tử.

## Hai cách bật

**Cách thường dùng: trang quản trị.** Vào `/quan-tri`, phần "Mở, tắt trò chơi", bật "Chỉ cho tham quan". Có tác dụng ngay, khởi động lại máy chủ vẫn nhớ, tắt đi là mở lại các trò đang bật. Khi đang bật, chỉ người có tên trong `QUAN_TRI` đăng nhập được, và chỉ qua trang đó. Để dùng cách này thì **đừng** khai `CHI_THAM_QUAN`.

**Cách khóa cứng: `CHI_THAM_QUAN=1`.** Không mở kho tài khoản, không có cả trang quản trị; muốn mở lại phải sửa `.env` trên máy chủ.

Cả hai cách đều cần người liên hệ. Trong `game/.env` trên máy chủ:

```
LIEN_HE_TEN=tên người chịu trách nhiệm
LIEN_HE_EMAIL=email nhận yêu cầu gỡ, sửa
```

Khởi động lại máy chủ. Bật theo cách nào thì mở `/status` cũng phải thấy `{"che":"tham-quan"}`. Không bật cách nào thì máy chủ vẫn mở **đủ mọi trò như cũ**.

## Có gì, chặn gì

| | |
|---|---|
| Còn | Dạo xã một mình, bay, bản đồ, xem từ trên cao, trang `/thong-tin` (giới thiệu, quyền riêng tư, liên hệ, nguồn dữ liệu) |
| Chặn ở máy chủ | Đăng kí, đăng nhập, chat, đường dây `/noi`, mọi phòng chơi. Trang quản trị chỉ còn khi bật từ chính trang đó |
| Không phát | Mã và ảnh của các trò chơi, lớp học. Chỉ phát tệp có tên trong `server/public/tour.json` |
| Không có | Cookie, kết nối ra trang khác (trình duyệt tự chặn theo `content-security-policy`) |

## Tệp

| Tệp | Việc |
|---|---|
| `server/tour-page.mjs` | Trang tham quan và trang Thông tin, chung cho cả hai cách bật |
| `server/tour.mjs` | Máy chủ khóa cứng, `index.mjs` mở khi có `CHI_THAM_QUAN` |
| `server/switches.mjs` | Công tắc của trang quản trị |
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
