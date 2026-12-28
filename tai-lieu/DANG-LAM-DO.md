# Việc đang làm dở: 8 nhân vật 3D theo ảnh mẫu

Ghi ngày 28/12/2026. Xong hết thì xoá tệp này và dòng dẫn tới nó trong `README.md`.

## Yêu cầu

> Tạo nhân vật 3D theo ảnh mẫu đã đưa, thay cho nhân vật 3D tạm đang dùng. Xong phải kiểm tra lại hiệu ứng, hoạt ảnh nhân vật trong game thành phẩm: phải chuẩn ảnh mẫu, không được méo mó, quá xấu sau khi đưa từ ảnh sang 3D.

- Ảnh mẫu: `thiet-ke/mau-8/anh-mau.webp`; từng người ở `thiet-ke/mau-8/*.png`, bản cắt ở `thiet-ke/mau-8/cat/`.
- Nam không mặc kiểu váy nữ, không theo kiểu phái Nga Mi của Trung Quốc.

## Đã biết

- **Không nặn hình bằng mã nữa.** Bộ `thiet-ke/anh-hung/` làm kiểu đó đã bị chê xấu.
- Ảnh mẫu chỉ có mặt trước, trong khi máy quay của game đứng sau lưng. Mặt sau phải dựng thêm, đây là chỗ dễ xấu nhất.
- Có sẵn bộ xương và động tác chạy, nhảy, đứng, ra chiêu trong `nhan-vat-3d/du_an/ba_phai_3d/*/*.glb` và `nga_mi_3d_v2/nga_mi.glb`; công cụ đóng gói vào game ở `game/cong-cu/dong-goi-nhan-vat/`.
- Máy: 32 GB RAM, không có card đồ họa rời, chưa có Blender và torch.
- Công cụ dựng khối 3D từ ảnh chạy trên máy: TripoSG (giấy phép MIT, khoảng 8 GB), Hunyuan3D-2mini-turbo (khoảng 4,3 GB, giấy phép riêng của Tencent), TripoSR (MIT, 1,7 GB, hình thô). Chưa tải cái nào, chưa thử tốc độ.

## Bước tiếp theo

1. Người dùng chọn cách dựng và cho phép tải (hoặc tự tải tệp 3D từ dịch vụ trên mạng).
2. Làm trọn một người trước, đặt cạnh ảnh mẫu để so.
3. Làm đủ 8 người, gắn xương và động tác, giảm lưới, đưa vào game thay `nguoi-chay.js`. Dáng cưỡi ngựa và lướt rồng (`r.dangC`) phải có cả trên nhân vật mới.
4. Chụp từng người trong game: đứng, chạy, nhảy, ra chiêu, nhiều góc; sửa chỗ méo.
5. Chạy lại mọi bài kiểm tra. Bộ nhớ chơi chung chỉ còn dư khoảng 12 MB so với mức 170 MB.

## Phần trước: 24 chiêu, đã xong

Hình, biểu tượng, menu đã vào game. Chưa thử trên điện thoại thật. Mức Vừa và Khó vẫn khó hơn mong muốn.
