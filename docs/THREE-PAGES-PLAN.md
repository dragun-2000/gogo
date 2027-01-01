# Thiết kế ba trang: Tham quan, Giải trí, Học tập

> Chat, tài khoản và tách gói đã làm ngày 02/01/2027: xem `ONLINE-PLAN.md`.

Ghi ngày 01/01/2027. **Đã làm (01/01/2027, chưa đưa lên web): trang chọn ba thể loại, bốn trường ở trung tâm xã, mỗi trò một gói mã.** Phần còn lại chờ duyệt.

## 1. Chốt ý chính

- Web có ba trang riêng, mỗi trang có địa chỉ riêng và chỉ tải phần của mình. Nhân vật, tên và bạn bè đang online dùng chung.
- **Tham quan** đã có phần lớn. Việc chính là thêm chat trên đầu nhân vật và tải nhẹ hơn.
- **Giải trí** gom các trò đang có vào một trang, mở nhiều phòng thay vì một phòng đua.
- **Học tập** là phần mới hoàn toàn. Người học đi tới cổng trường, vào lớp. Mỗi lớp là một căn phòng nhỏ tải riêng, không kéo theo bản đồ xã.
- Làm trước **một bài học mẫu hoàn chỉnh** rồi mới nhân ra các cấp.

## 2. Đang có gì, thiếu gì

| Phần | Đã có | Còn thiếu |
|---|---|---|
| Bản đồ xã | 123 km², hơn 30 địa danh, đi bộ, cưỡi vật bay, bản đồ lớn, tới nhanh | Trường Tiểu học đã dựng nhưng không có trong danh sách nơi tới nhanh |
| Nhiều người | Thấy nhau đi lại, tối đa 240 kết nối, người ở xa vẽ đơn giản | Chia khu khi đông |
| Chat | Lời chúc ở đêm hội Tết, có lọc chữ tục, link, số điện thoại | Chat thường ngày, chữ trên đầu, chặn và báo xấu |
| Trò chơi | Chạy đua, PickGunny, Ném còn, đêm hội Tết | Đua chỉ có một phòng 8 người; Ném còn chưa chơi qua mạng |
| Trường học | Mầm non và Tiểu học dựng theo ảnh; có dựng THCS Thạch Lâm | THPT Thạch Thành IV mới có tên và vị trí; chưa trường nào có lớp học bên trong để vào |
| Học tập | Một bài mẫu lớp 3 | Thêm bài, giọng người thật |

Đo ngày 01/01/2027, trình duyệt máy tính 1280×720, lần vào đầu tiên:

| Chế độ | Tải về | Trong đó bản đồ | Vào mất |
|---|---|---|---|
| Tham quan | 12,0 MB | 9,2 MB | 9,9 giây |
| PickGunny | 12,7 MB | 10,4 MB | 6,5 giây |
| Ném còn | 15,1 MB | 10,4 MB | 11,5 giây |

Số giây đo trên máy này, không tính mạng chậm. Bản đồ chiếm khoảng ba phần tư lượng tải, nên đó là chỗ phải giảm. Mã của mọi chế độ hiện nằm chung một tệp (0,61 MB): người đi dạo vẫn tải cả mã bắn súng và đêm hội.

## 3. Trang chủ và địa chỉ

```
                 Xã Thạch Quảng 3D
   ┌───────────────┬───────────────┬───────────────┐
   │   THAM QUAN   │    HỌC TẬP    │    GIẢI TRÍ   │
   │  ảnh ngã ba   │   ảnh trường  │  ảnh ném còn  │
   │ 23 người đang │  Tiếp tục:    │  3 phòng đang │
   │     ở đây     │  Lớp 3, bài 2 │      chờ      │
   └───────────────┴───────────────┴───────────────┘
        nhân vật của bạn · tên · cài đặt
```

| Trang | Địa chỉ | Tải những gì |
|---|---|---|
| Trang chủ | `/` | Khung trang và ảnh, chưa tải 3D |
| Tham quan | `/tham-quan`, thêm `?noi=cho` để tới thẳng | Mã đi lại, khu quanh chỗ đứng |
| Giải trí | `/giai-tri`, `/giai-tri/dua`, `/pickgunny`, `/nem-con` | Danh sách phòng trước, chọn trò rồi mới tải trò đó |
| Học tập | `/hoc-tap`, `/hoc-tap/tieu-hoc/lop-3/bai-1` | Một lớp học và một bài |

- **Đang dùng:** một trang chọn duy nhất, lựa chọn nằm sau dấu #: `#hoc`, `#choi`, `#xa=1&noi=thcs`... (`ui/loading/modes.js`). Địa chỉ đẹp như bảng trên để sau, không cần cho việc tải riêng.
- Địa chỉ cũ (`#xa=1`, `#m=1&ban=1`...) tự chuyển sang địa chỉ mới, để đường dẫn đã gửi bạn bè không hỏng.
- Điện thoại cầm dọc: ba thẻ xếp dọc. Một chạm là vào.
- `game.html` chơi không cần mạng giữ nguyên, không có Học tập và chat.

## 4. Trang Tham quan

**Vào xã.** Chọn một trong các điểm nổi bật (Ngã Ba, chợ, trường học, nhà thờ, Thác Mây, vườn hoa) hoặc bấm "Đi dạo luôn". Trang chỉ tải khu quanh điểm đó, đi tới đâu tải tiếp tới đó.

**Điểm tham quan.** Lại gần thì hiện thẻ nhỏ: tên, một ảnh, hai ba câu giới thiệu. Ở trường học có thêm nút "Vào lớp". Nội dung giới thiệu cần người dùng duyệt.

**Chat trên đầu nhân vật**

| Việc | Cách làm |
|---|---|
| Mở | Nút chat trên điện thoại, phím Enter trên máy tính |
| Hiện | Bong bóng trên đầu, 6 tới 8 giây rồi mờ. Tối đa 8 bong bóng gần nhất để đỡ rối và đỡ nặng |
| Ai thấy | Người đứng trong 40 mét |
| Gõ nhanh | Sáu câu sẵn ("Xin chào", "Đi chợ không?") và biểu cảm vẫy tay, vỗ tay |
| Giới hạn | 80 chữ, hai câu cách nhau 2 giây, lọc ở máy chủ bằng bộ lọc đêm hội đang dùng |
| An toàn | Chạm vào người để ẩn hoặc báo xấu. Có nút tắt toàn bộ chat |
| Lưu | Không lưu lịch sử chat. Khi có báo xấu thì giữ vài câu gần nhất của người bị báo |

Chat gửi riêng khi có người nói, không đi kèm gói vị trí, nên hầu như không tăng lượng mạng.

**Khi đông.** Mỗi khu tối đa 100 người; đủ thì mở "Xã 2", "Xã 3" cùng bản đồ. Bạn bè vào cùng khu bằng đường dẫn mời.

## 5. Trang Giải trí

- Mỗi trò một thẻ: ảnh, số người đang chơi, nút **Chơi ngay** (vào phòng còn chỗ, không có thì mở phòng mới) và **Mời bạn** (đường dẫn có mã phòng).
- Chạy đua: từ một phòng lên tối đa 10 phòng. Luật và 8 người một phòng giữ nguyên.
- Ném còn: trước mắt đấu với máy. Chơi qua mạng làm sau.
- Đêm hội Tết diễn ra trong xã nên mở từ Tham quan, trang này chỉ để thẻ dẫn sang.
- Chơi xong về lại Giải trí. Đi từ trong xã thì về lại xã.

## 6. Trang Học tập: Tiếng Anh

**Nội dung và trò chơi cho từng cấp: `ENGLISH-GAMES.md`.** Mục này giữ phần khung và kỹ thuật; chỗ nào khác nhau thì theo tệp kia.

### Hành trình

Người học có một **Sổ học tập**. Mỗi bài xong được một con dấu; đủ dấu thì làm một nhiệm vụ ngoài xã và lên lớp. Vào đúng cấp của mình ngay, không bắt học lại từ mầm non.

| Cấp | Trường trong xã | Học gì | Cách học hợp tuổi |
|---|---|---|---|
| Mầm non (4 tới 5 tuổi) | Mầm non Thạch Quảng | Màu, số, con vật, chào hỏi | Không cần đọc chữ. Cô nói, bé chạm vào đồ vật hoặc làm theo. Học cùng bố mẹ, 3 phút |
| Tiểu học | Tiểu học Thạch Quảng | Đồ dùng, gia đình, trường lớp, thời gian. Hướng tới bậc 1 (A1) | Nhặt đồ theo lời, xếp câu, hỏi đáp ngắn, 5 tới 7 phút |
| THCS | THCS Thạch Quảng | Kể chuyện, chỉ đường, mua bán. Hướng tới bậc 2 (A2) | Đóng vai, tìm đồ, làm theo cặp, 8 tới 10 phút |
| THPT | THPT Thạch Thành IV | Giới thiệu quê hương, nghề nghiệp, ôn thi. Hướng tới bậc 3 (B1) | Làm hướng dẫn viên, tranh luận, luyện đề, 10 tới 15 phút |

Danh sách bài phải đối chiếu với chương trình của Bộ và được một giáo viên tiếng Anh duyệt. Không chép sách giáo khoa vì có bản quyền. Quyết định 2371/QĐ-TTg đặt mục tiêu dạy tiếng Anh bắt buộc từ lớp 1 trong giai đoạn 2025 tới 2030, nên bài lớp 1 và 2 cũng cần có.

### Một bài học diễn ra thế nào

Ví dụ: Tiểu học, lớp 3, bài "My school things".

1. **Vào lớp.** Đi qua cổng trường, cửa mở vào lớp: bảng, bàn ghế, cô giáo, trống trường. Ngồi vào chỗ.
2. **Nghe và nhìn.** Cô cầm từng món: "This is a ruler." Món đồ sáng lên, có chữ và tiếng. Sáu từ mới.
3. **Làm theo.** "Pick up the red pen and put it on the desk." Người học điều khiển nhân vật làm thật trong lớp. Làm sai thì cô nói chậm lại và gợi ý, không trừ điểm.
4. **Nói.** Nghe mẫu, thu giọng mình, nghe lại so với mẫu. Không có micro thì chọn câu trả lời.
5. **Dùng thật.** Bạn cùng bàn hỏi mượn đồ: "Can I borrow your ruler?" Chọn hoặc ghép câu để trả lời.
6. **Kết thúc.** Đóng dấu vào sổ, xem lại từ hay sai. Từ sai tự quay lại sau 1, 3 và 7 ngày.

### Điều làm cho khác một trang trắc nghiệm

- **Học bằng hành động:** nghe rồi đi, nhặt, đưa, chỉ. Đây là thứ bản 3D làm được mà sách không làm được.
- **Xã là lớp học ngoài trời:** mua rau ở chợ, tả triệu chứng ở trạm y tế, chỉ đường tới bến xe, giới thiệu Thác Mây bằng tiếng Anh.
- **Học cùng bạn:** tới lượt hai thì hai người mỗi người giữ một nửa thông tin, phải hỏi nhau bằng tiếng Anh mới xong.
- **Không trò chuyện tự do trong lớp:** chỉ có câu sẵn của bài học và biểu cảm, vì người học là trẻ em.

### Kỹ thuật

- Mỗi bài là một tệp nội dung (từ, câu, hành động, đáp án) trong `game/src/learn/lessons/`. Thêm bài không phải viết mã.
- Bốn phòng học dùng chung một bộ bàn ghế, đồ vật; khác màu, tranh và cách bày. Giáo viên và học sinh là nhân vật mới, không dùng anh hùng có chiêu.
- Giọng đọc dựng sẵn thành tệp âm thanh ngắn để máy nào cũng nghe giống nhau. Giọng máy trên trình duyệt chỉ để dự phòng vì mỗi máy một giọng.
- **Chấm phát âm tự động để sau.** Trình duyệt hỗ trợ không đều, và Chrome gửi tiếng nói lên máy chủ bên ngoài để nhận dạng. Với trẻ em cần phụ huynh đồng ý. Bản đầu thu và nghe lại ngay trên máy, không gửi đi đâu.
- Tiến độ lưu trên máy trước, có mã chuyển sang máy khác. Tài khoản và trang cho giáo viên, phụ huynh làm sau.

## 7. Tải riêng để nhẹ khi đông người

| Việc | Hiện nay | Đích |
|---|---|---|
| Mã | Một tệp cho mọi chế độ | Phần 3D dùng chung một gói, mỗi trang một gói riêng |
| Tham quan, lần đầu | 12,0 MB | Dưới 6 MB để bắt đầu đi, phần còn lại tải nền |
| Lớp học, lần đầu | chưa có | Dưới 3 MB, không đụng tới bản đồ xã |
| Lần vào sau | Trình duyệt giữ tệp cũ | Giữ nguyên |
| Máy chủ | Một chương trình vừa phát tệp vừa giữ người chơi | Tệp phát từ Cloudflare; máy chủ chỉ lo vị trí, chat, phòng |
| Học một mình | | Không nối máy chủ, nên đông người học không tốn sức máy chủ |

Cách giảm phần bản đồ:

1. Tải theo thứ tự: mặt đất và nhà trong khoảng 300 mét trước, vào đi được ngay; nhà xa và cây tải sau.
2. Ảnh bề mặt chia theo khu, khu nào cần mới lấy.
3. Dữ liệu Thác Mây và khu trường mầm non chỉ tải khi tới gần.

Các đích là mục tiêu, chưa chứng minh được. Mỗi bước đo trước và sau bằng `tests/speed.mjs`, `tests/crowd.mjs`. Lần đo trước, 200 người cùng đi lại thì máy chủ gửi 1,27 MB mỗi giây và dùng 15% một nhân, nên nghẽn sẽ ở lượng tải trang chứ không ở vị trí người chơi. Cách đặt máy chủ: `DEPLOYMENT.md`.

## 8. Thứ tự làm

Mỗi đợt dùng được ngay và được duyệt riêng. Lên web thì hỏi trước.

| Đợt | Làm gì | Xong khi |
|---|---|---|
| 1. Tách trang (**xong**) | Trang chọn ba thẻ, bốn trường, mỗi trò một gói mã, đường dẫn cũ vẫn chạy | Mọi bài thử cũ đạt; Tham quan không tải mã bắn súng |
| 2. Chat | Bong bóng, câu sẵn, biểu cảm, lọc, ẩn, báo xấu | Bài thử 100 người cùng nói không làm hụt hình; thử hai điện thoại thật |
| 3. Bài học mẫu | Một lớp Tiểu học, bài "My school things" đủ sáu bước | 3 tới 5 em học thử, tự làm hết bài không cần người lớn chỉ |
| 4. Tải nhẹ | Thứ tự tải mới, chia ảnh theo khu, chia "Xã 2, Xã 3" | Đạt đích ở mục 7, hình không kém bản cũ |
| 5. Giải trí | Nhiều phòng, Chơi ngay, Mời bạn | 50 người chơi giả ở nhiều phòng, không ai rớt |
| 6. Đủ bốn cấp | Lớp học mầm non, THCS, THPT; mỗi cấp 5 bài; nhiệm vụ ngoài xã | Giáo viên duyệt bài; có ảnh các trường |
| 7. Mở rộng | Học theo cặp, tài khoản, trang giáo viên, chấm phát âm, môn khác | Bàn lại sau khi có người học thật |

Đợt 3 đứng trước đợt 4 và 5 vì Học tập là phần chưa ai kiểm chứng: cần biết sớm trẻ có thích không. Bài mẫu chọn Tiểu học vì trường đã dựng và các em tự điều khiển được; mầm non cần người lớn ngồi cùng.

## 9. Rủi ro

- **Pháp lý.** Nghị định 147/2024 yêu cầu người chơi game trên mạng xác thực bằng số điện thoại Việt Nam, và có giới hạn giờ chơi cho trẻ. Các nguồn báo chí nói khác nhau về tuổi và số phút, lại đang có dự thảo sửa. Phải hỏi luật sư hoặc cơ quan quản lý trước khi mở công khai, nhất là khi có trẻ em và chat.
- **Trẻ em gặp người lạ.** Bộ lọc không chặn hết được. Nên mặc định chỉ bật câu sẵn, gõ tự do phải tự mở.
- **Học tập cạnh game bắn súng.** Phụ huynh và nhà trường có thể ngại. Trang Học tập không đặt quảng bá hay nút sang PickGunny.
- **Tên và hình trường thật.** Nên xin phép từng trường trước khi gắn bài học.
- **Điện thoại yếu.** Chưa đo trên máy thật, phải thử ở mỗi đợt.

## 10. Cần người dùng quyết

1. Đồng ý thứ tự ở mục 8, làm bài học mẫu Tiểu học trước?
2. Chat mặc định chỉ câu sẵn, hay cho gõ tự do ngay?
3. ~~Cấp THCS dùng trường nào?~~ Người dùng chốt 01/01/2027: cả bốn trường ở trung tâm xã. THCS Thạch Quảng lấy vị trí trên Google Maps.
4. Có ảnh cổng, sân, lớp học của các trường không? Cần nhất là THCS Thạch Quảng và THPT Thạch Thành IV: trong game mới là khối nhà đọc trên ảnh vệ tinh, chưa có cổng và biển.
5. Có giáo viên tiếng Anh nào duyệt bài giúp không?

## Nguồn

- Tiếng Anh trong trường học: [Quyết định 2371/QĐ-TTg](https://luatvietnam.vn/giao-duc/quyet-dinh-2371-qd-ttg-2025-phe-duyet-de-an-tieng-anh-thanh-ngon-ngu-thu-hai-trong-truong-hoc-416990-d1.html), [mục tiêu bắt buộc từ lớp 1](https://luatvietnam.vn/tin-van-ban-moi/100-co-so-giao-duc-pho-thong-tren-ca-nuoc-day-tieng-anh-bat-buoc-tu-lop-1-186-105019-article.html)
- Trò chơi trên mạng: [Nghị định 147/2024, bản tóm tắt của KPMG](https://assets.kpmg.com/content/dam/kpmg/vn/pdf/Legal-Update/2025/02/decree-147-on-internet-services-vi.pdf), [giới hạn giờ chơi](https://news.laodong.vn/cong-nghe/nguoi-duoi-18-tuoi-khong-duoc-choi-game-qua-180-phut-1420478.ldo)
- Nhận dạng tiếng nói: [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API), [Can I use](https://caniuse.com/speech-recognition)
- Các bậc A1, A2, B1 theo cấp học ghi theo hiểu biết chung về chương trình 2018, chưa đối chiếu văn bản gốc.
