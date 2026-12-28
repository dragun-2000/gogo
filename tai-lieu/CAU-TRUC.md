# Cấu trúc mã nguồn game

## Đường đi của chương trình

```
chinh.js ─► canh/chang-N/index.js ─► canh/vao-tran.js ─► tran/index.js
            dựng đường và cảnh       nối cảnh với trận    chạy trận đua
```

Mỗi lần mở trang chỉ dựng một cảnh, ghi trong địa chỉ (`#c=1`, `#c=2`, `#c=3`). Đổi sang đường ở cảnh khác thì trang tải lại.

## Thư mục `game/src`

| Thư mục | Việc |
|---|---|
| `do-hoa/` | Ánh sáng, vật liệu, cây, ảnh hậu kỳ, gộp lưới, mức đồ họa. Không biết gì về luật chơi |
| `canh/chung/` | Thứ nhiều cảnh dùng chung: tuyến đường, tạo lưới, đồ vật, hoa tiết, khu phố Thạch Quảng |
| `canh/chang-1..3/` | Phần riêng từng cảnh |
| `tran/` | Luật trận, người chạy, bẫy, phục kích, chiêu, vòng lặp |
| `giao-dien/` | Khung trang, kiểu dáng, bảng thông tin, nút bấm, menu |
| `mang/` | Chơi chung: dữ liệu gửi qua mạng, phòng chờ. Máy chủ nằm ở `game/may-chu/`. Xem `CHOI-CHUNG.md` |
| `du-lieu/` | Bảy đường chạy, ba mức khó, dữ liệu bản đồ |
| `mo-hinh/` | Mô hình nhân vật đã đóng gói |

## Muốn sửa gì thì mở tệp nào

| Muốn sửa | Tệp |
|---|---|
| Tốc độ, nhảy, máy điều khiển, về đích | `tran/tran-dau.js` |
| Luật bẫy, sự kiện bất ngờ | `tran/bay.js`; hình bẫy: `tran/vat-pham.js` |
| Quân phục kích | `tran/phuc-kich.js` |
| Anh hùng, tên chiêu, màu, thời gian hồi, tầm đánh | `du-lieu/anh-hung.js` |
| Luật chiêu, cách máy ra chiêu và né chiêu | `tran/chieu-luat.js` (người và máy dùng chung) |
| Dấu báo né và hình chiêu đơn giản (khi ở xa) | `tran/chieu-hinh.js` |
| Hình riêng của từng chiêu | `tran/chieu/`, mỗi anh hùng một tệp; quy ước ghi ở `index.js` |
| Số hình chiêu vẽ đầy đủ cùng lúc | `tran/chieu/kho.js` |
| Biểu tượng chiêu | `giao-dien/bieu-tuong/` (ảnh gốc ở `thiet-ke/chieu-24/bieu-tuong/`) |
| Nút chiêu, chọn anh hùng | `tran/nut-chieu.js` |
| Người chạy, màu áo | `tran/nguoi-chay.js`, `tran/trang-thai.js` |
| Máy quay | `tran/khung-hinh.js` |
| Chữ, nút, menu | `giao-dien/khung.html`, `kieu.css`, `menu.js`, `hud.js`, `dieu-khien.js` |
| Đường chạy, độ khó | `du-lieu/duong-chay.js` |
| Mức đồ họa Nhẹ, Vừa, Đẹp | `do-hoa/chat-luong.js` |
| Nhà cửa một cảnh | tệp cùng tên địa danh trong `canh/chang-N/` |

## Thêm một anh hùng

Thêm một mục vào `ANH_HUNG` trong `du-lieu/anh-hung.js`: tên, `mau` (áo và nút), `sang` (hiệu ứng), ba chiêu theo thứ tự chậm, giữ, nhanh, mỗi chiêu một `id`. `sang` phải khác mọi anh hùng khác. Rồi thêm hình của ba `id` đó vào `tran/chieu/` và ba biểu tượng vào `giao-dien/bieu-tuong/`. Menu, nút, máy và bài kiểm tra tự nhận. Chỉ khi cần kiểu ra đòn mới thì mới sửa `KIEU`, `chieu-luat.js` và `chieu-hinh.js`.

## Tệp đang để dành

`tran/nga-mi-*.js`, `tran/phai-*.js` và `mo-hinh/nga-mi.json` là chiêu và mô hình cũ. Game không còn dùng; giữ lại để lấy mẫu hiệu ứng và cách nạp mô hình 3D, dọn ở bước 3 của kế hoạch.

## Quy ước

1. **Một đối tượng chung cho mỗi khu:** `dh` (đồ họa), `canh` (cảnh), `game` (trận). Mỗi tệp xuất một hàm nhận đối tượng đó: lấy thứ mình cần ở dòng đầu, ghi thêm thứ mình làm ra ở cuối.
2. **Biến đổi theo thời gian luôn viết đầy đủ** `game.tDua`, `game.pha`. Đừng tách ra biến riêng ở đầu hàm, vì sẽ giữ giá trị cũ.
3. **Thứ tự nằm ở `index.js`** của từng khu. Phần sau dùng kết quả phần trước.
4. **Cảnh dùng số ngẫu nhiên cố định** (`rnd`, `rr`) để lần nào cũng ra cùng một cảnh. Thêm lời gọi ở giữa sẽ làm cây cối phía sau đổi chỗ.
5. Giống nhau từ hai cảnh trở lên thì đưa vào `canh/chung/`.
6. Không vá chuỗi trong mã đã dựng. Cần đổi thì sửa thẳng trong `src`.

## Giữ bộ nhớ thấp

- **Lưới gốc là đồ tạm.** `do-hoa/dong-goi.js` gộp cảnh rồi thả hết lưới gốc. Đừng để hàm sống suốt trận (vật liệu, vòng lặp, nút bấm) nằm chung hàm với danh sách lưới gốc: nó giữ lại tất cả.
- **Dựng nhiều món rời thì gọi `gopDan(các nhóm)` giữa chừng**, xem `chang-1/ven-duong.js`. Chỉ gọi khi mọi món đã đặt xong vị trí.
- `flat(nhóm, scene)` làm rỗng nhóm sau khi gộp và bỏ món nhỏ ở xa đường (`do-hoa/cat-xa.js`).
- Khối đã gộp chỉ còn dữ liệu trên card đồ họa: sau khi vào trận, `geometry.attributes.*.array` có thể là `null`. Mất card đồ họa thì trang tự tải lại.
- Sửa cảnh xong chạy `npm run kiem-tra-bo-nho`.

## Vài tên viết tắt hay gặp

| Tên | Nghĩa |
|---|---|
| `me`, `RC` | người chơi ở máy này; danh sách người chạy (6, hoặc 14 khi chơi chung) |
| `r.nguoi`, `r.doi` | người thật cầm lái; đội (chỉ có khi chơi chung) |
| `rieng(r, f)` | làm `f` chỉ cho người `r` thấy, nghe |
| `game.khach` | máy người chơi khi chơi chung: chỉ vẽ, không quyết luật |
| `r.m`, `r.t`, `r.h` | mét dọc đường, lệch ngang, độ cao khi nhảy |
| `r.st`, `r.inv` | giây còn đứng vì dính bẫy; giây còn bất tử sau hồi sinh |
| `r.anh`, `r.ra` | anh hùng của người chạy; chiêu đang ra |
| `game.DON_CHIEU` | các đòn chiêu đang diễn ra |
| `r.cham`, `r.troi`, `r.nhanh`, `r.mien` | thời điểm hết chậm, hết trói, hết tăng tốc, hết miễn chiêu |
| `game.tDua`, `game.pha` | giờ của trận; giai đoạn: menu, dem, chay, xong |
| `D`, `Pt(f,t)`, `P(m,t)` | dữ liệu đường; đổi vị trí trên đường ra toạ độ 3D |
| `DP` | thư viện đồ họa của cảnh |

## Công cụ `game/cong-cu`

- `dung.mjs`: dựng game. Thêm `--de-doc` để mã không bị nén khi dò lỗi.
- `kiem-tra/bo-nho.mjs`: đo bộ nhớ từng cảnh, báo hỏng nếu phình.
- `kiem-tra/kiem-tra.mjs` (cả 7 đường), `chieu.mjs` (từng chiêu), `can-bang.mjs` (độ khó): chạy ẩn Edge hoặc Chrome.
- `dong-goi-nhan-vat/`: chạy `node goi.cjs` để đóng gói lại Nga Mi vào `src/mo-hinh/nga-mi.json`; `giam.py` rút gọn lưới (cần Blender).
