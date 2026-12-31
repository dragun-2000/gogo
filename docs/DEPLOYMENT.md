# Thiết kế đưa game lên web công khai

Ghi ngày 30/12/2026. **Đề xuất, chưa làm.** Người dùng chốt thử xong bản v1.0.0 trước (`TEST-PLAN.md`) rồi mới làm phần này. Mục tiêu: 1.000 người xem cùng lúc, 50 người chơi cùng lúc, điện thoại và máy tính.

Hiểu "người xem" là người mở trang và ngắm xã (nút khách), chưa phải xem trực tiếp một trận đua.

## Chốt

```
Điện thoại, máy tính
  ├─ tải trang, hình, bản đồ ──> Cloudflare (tệp tĩnh, miễn phí)      game.<tên miền>
  └─ chơi chung (WebSocket) ───> một VPS ở Việt Nam, 2 nhân, 2 GB     may.<tên miền>
```

- **Cloudflare phát tệp** vì tải trang là phần nặng nhất và ở đây miễn phí, không giới hạn lượt.
- **VPS ở Việt Nam chạy trận** vì người chơi ở Việt Nam, đường ngắn thì bấm nhạy, và vị trí máy cố định. Mã máy chủ hiện có dùng được gần như nguyên.
- `may.` nối thẳng tới VPS, không đi vòng qua Cloudflare, để trễ thấp nhất. Đổi lại địa chỉ VPS lộ ra; bị tấn công thì bật Cloudflare che phía trước (gói miễn phí có hỗ trợ WebSocket).

## Số liệu làm căn cứ

| Việc | Số | Nguồn |
|---|---|---|
| Một lần vào xã lần đầu | 16,6 MB máy tính, khoảng 11 MB điện thoại yếu | đo 29/12, `IN-PROGRESS.md` |
| 1.000 người vào lần đầu | khoảng 17 GB | tính |
| 7 phòng cùng đua, 56 người | 0,42 ms mỗi nhịp, 99% dưới 1,6 ms (được phép 20 ms) | đo 30/12 trên i3-12100, chưa tính phần gửi qua mạng |
| Bộ nhớ lúc đó | 142 MB, chưa tính tệp web và kết nối | như trên |
| Gửi cho 50 người đua | khoảng 3 Mbps | 7,4 KB mỗi giây mỗi người |
| Gửi cho 1.000 khách **theo mã hiện tại** | khoảng 76 Mbps | 50 người × 19 byte, 10 lần mỗi giây |
| Gửi cho 1.000 khách sau khi sửa | dưới 8 Mbps | 1 lần mỗi giây |

VPS chậm hơn máy đo 3 lần vẫn dư sức. Một tiến trình Node là đủ, không cần nhiều máy hay cơ sở dữ liệu.

## Chi phí mỗi tháng

| Khoản | Giá |
|---|---|
| Cloudflare tệp tĩnh | 0đ |
| VPS 2 nhân, 2 GB ở Việt Nam | khoảng 160.000 tới 300.000đ, chưa VAT |
| Tên miền | ước khoảng 25.000đ (trả theo năm, chưa tra giá) |
| **Tổng** | **khoảng 200.000 tới 330.000đ** |

Giá xem ngày 30/12/2026, kiểm lại trước khi mua:

- AZDIGI X-Platinum "Tăng Tốc 3" (2 nhân, 2 GB, 1 Gbps): trả 12 tháng 249.000đ mỗi tháng; đang giảm hóa đơn đầu còn 161.900đ tới 09/01/2027. Ít nhất 3 tháng (299.000đ, giảm còn 194.400đ).
- Tino (2 nhân, 2 GB, 200 Mbps dùng chung): giá niêm yết 299.000đ, trả 5 năm mới còn 164.450đ.

Nên mua 3 tháng để thử trước, đừng trả dài hạn ngay.

### Vì sao không chọn cách khác

| Cách | Giá mỗi tháng | Lý do |
|---|---|---|
| Giữ Render miễn phí | 0đ | Chỉ có 5 GB gửi đi, tức khoảng 300 lượt vào lần đầu. 15 phút vắng thì ngủ, mở lại mất chừng một phút |
| Render trả phí | từ 7 USD, thêm 0,15 USD mỗi GB | Đắt hơn VPS mà máy yếu hơn (0,5 nhân, 512 MB) |
| Toàn bộ trên Cloudflare (Durable Objects) | ước 6 tới 9 USD nếu 50 người chơi 2 giờ mỗi ngày | Giá ngang VPS và khỏi trông máy, nhưng không bảo đảm máy đặt gần Việt Nam, và phải viết lại phần nối mạng. Là phương án dự phòng |
| VPS Singapore (DigitalOcean) | 18 USD | Đắt hơn và xa hơn |

## Phải sửa trong game

### Bắt buộc

1. **Nhiều phòng.** Hiện cả game chỉ có một phòng 8 người; 50 người cần ít nhất 7. `world.js` giữ danh sách tối đa 10 phòng, mỗi phòng một `Phong` như cũ, luật không đổi.
   - Nút **Chơi ngay**: vào phòng đang chờ còn chỗ, không có thì mở phòng mới.
   - **Mời bạn**: đường dẫn có mã phòng.
   - Phòng vắng thì xóa.
2. **Tách khách và người chơi.** `NOI_TOI_DA` đang là 60 cho cả hai.
   - Khách: tối đa 1.200 kết nối, nhận vị trí 1 lần mỗi giây, hỏi độ trễ 10 giây một lần. Hết chỗ thì vẫn ngắm xã được, chỉ không thấy người khác.
   - Người chơi: tối đa 60, đủ thì báo chờ.
   - Danh sách người trong xã (`dsXa`) chỉ gửi phần thay đổi, hoặc gộp lại 1 lần mỗi giây cho khách.
3. **Địa chỉ máy chủ rời khỏi địa chỉ trang.** `connection.js` đang nối về chính trang web. Cho địa chỉ vào lúc `build`; chạy ở máy nhà vẫn như cũ.
4. **Máy chủ chỉ nhận kết nối từ tên miền của game**, giới hạn số kết nối mỗi địa chỉ mạng. Để mức rộng (khoảng 40): nhiều thuê bao di động dùng chung một địa chỉ.
5. **Tệp `.chunk .js .json .hero .model` nén sẵn brotli.** Khai `Content-Encoding: br` trong tệp `_headers` của Cloudflare và thử trên iPhone, Android. Không được thì đổi sang gzip và tự mở trong trang. **Đây là điểm chưa chắc nhất, làm thử đầu tiên.** Kiểm luôn `.hero`, `.model` có được nén không.
6. **Giữ tệp của bản trước khi đưa bản mới lên**, để người đang chơi vẫn tải được phần còn thiếu.

`_headers`: `/t/*` giữ mãi (`public, max-age=31536000, immutable`), trang chính luôn hỏi lại.

### Để mượt trên điện thoại

- Ghép việc đang có ở nhánh `nhe-dien-thoai`: máy tầm trung từ 16-23 lên 44-48 hình mỗi giây (giả lập).
- Máy yếu 4 GB mới được 18-20 hình mỗi giây. Việc nên làm tiếp là bớt lệnh vẽ.
- Thử trên máy thật trước khi mở: một iPhone, một Android tầm trung, một Android 4 GB; cả Wi-Fi và 4G.
- Tải nền bảy anh hùng còn lại chỉ khi vào phòng, để khách tải ít hơn.

## Cài VPS

- Ubuntu LTS, Node, **Caddy** phía trước để có https tự động, chuyển `/noi` và `/status` vào cổng 8090.
- `systemd` tự mở lại khi máy chủ lỗi. Chỉ mở cổng 80, 443 và SSH bằng khóa.
- Một dịch vụ canh miễn phí hỏi `/status` vài phút một lần và báo khi hỏng.
- Trạng thái chỉ ở trong bộ nhớ: khởi động lại là mất trận đang chạy. Vì vậy chỉ cập nhật khi không phòng nào đang đua; thêm chế độ "ngừng mở trận mới" để chờ các trận xong.

## Thứ tự làm

| Bước | Xong khi |
|---|---|
| 1. Thử tệp nén sẵn trên Cloudflare, địa chỉ thử nghiệm | iPhone và Android vào được xã |
| 2. Nhiều phòng, tách khách, địa chỉ máy chủ riêng | Các bài kiểm tra cũ đạt, thêm bài thử nhiều phòng |
| 3. Bài thử tải: 50 người chơi giả và 1.000 khách giả | Nhịp trễ nhất dưới 40 ms, không ai bị rớt, dưới 30 Mbps |
| 4. Mua VPS và tên miền, cài đặt | Chơi được qua 4G, trễ đi về dưới 60 ms |
| 5. Mời 8 tới 16 người chơi thử, máy thật | Không có lỗi chặn |
| 6. Mở công khai; giữ Render một tuần để quay lại | |

Bước 1 tới 3 không tốn tiền. Tạo tài khoản, trả tiền do người dùng tự làm. Mỗi lần đưa lên web đều hỏi trước.

## Cần người dùng lo

- **Giấy phép:** mở game trực tuyến nhiều người cho công chúng ở Việt Nam có thể cần giấy phép (Nghị định 147/2024/NĐ-CP), kể cả khi miễn phí. Chưa tra kỹ; nên hỏi cơ quan quản lý hoặc luật sư trước bước 6.
- Tên người chơi tự đặt hiện chỉ được lọc ký tự lạ, chưa chặn từ tục.

## Khi đông hơn

- Trên 100 người chơi: chia phòng cho nhiều tiến trình trên cùng VPS.
- Trên vài nghìn khách: khách không nối máy chủ nữa, chỉ xem xã tĩnh.

## Nguồn

- Cloudflare: [tệp tĩnh](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [_headers](https://developers.cloudflare.com/workers/static-assets/headers/), [Durable Objects](https://developers.cloudflare.com/durable-objects/platform/pricing/), [WebSocket](https://developers.cloudflare.com/network/websockets/)
- VPS: [AZDIGI](https://azdigi.com/x-platinum-vps), [Tino](https://tino.vn/vps-gia-re/), [DigitalOcean](https://www.digitalocean.com/pricing/droplets)
- [Render](https://render.com/pricing.md)
