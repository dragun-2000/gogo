# Phương án giảm lag

Viết 31/12/2026. Đợt 1, 2, 4 và phần chính của đợt 3 đã làm ngày 01/01/2027, số đo sau khi làm ở `CHANGELOG.md`. Số đo bên dưới là của bản cũ. Còn lại: nhà và cây xa dùng bản đơn giản, bỏ thứ bị che khuất, bài thử tự báo khi số tam giác vượt mức.

## Số đo hiện nay

Bản `d4a37ee`, máy Intel UHD 730 (không card rời), 1280×720, giữa màn pháo hoa giao thừa. Một hình phải xong trong 16 ms mới đạt 60 hình/giây, 33 ms là 30 hình/giây.

| Chỗ đứng | Một hình | Lệnh vẽ | Tam giác |
|---|---|---|---|
| Đêm, trước sân khấu | 70 ms (14 hình/giây) | 645 | 3,2 triệu |
| Đêm, trước sân khấu, màn 1920×1080 | 109 ms (9 hình/giây) | | |
| Đêm, trước sân khấu, độ nét còn một nửa | 45 ms (22 hình/giây) | | |
| Đêm, giữa phố, quay lưng lại sân khấu | 50 ms | 361 | 2,1 triệu |
| Ngày, trước sân khấu | 27 ms | 285 | 1,0 triệu |
| Ngày, giữa phố | 23 ms | 237 | 1,0 triệu |

Phần tính toán ngoài khâu vẽ chỉ 2 ms. Nghẽn nằm ở khâu vẽ.

Tắt thử từng món ở chỗ đứng trước sân khấu (gốc 70 ms; các số không cộng dồn được, sai số vài ms):

| Tắt | Bớt |
|---|---|
| Cả sân khấu, nghệ sĩ, khán giả, pháo hoa | 27 ms |
| Riêng khán giả | 13 ms |
| Xã: nhà, cây, đường | 20 ms |
| Hiệu ứng lóa | 6 ms |
| Sàn gương | 6 ms |
| Đèn phố và cửa sáng | 4 ms |
| Pháo hoa; bà con đi dạo | mỗi thứ 3 ms |

## Nhiều người chơi

- Máy người chơi: chỉ vẽ tối đa 12 người gần nhất. Thử thêm 60 người giả cùng tướng, số đo nằm trong sai số (66 đến 72 ms). Chưa thử nhiều tướng khác nhau.
- Máy chủ: `NOI_TOI_DA = 60` trong `server/index.mjs`. Thử 150 người thì chỉ 60 vào được, còn lại bị từ chối.
- 60 người cùng đi lại: mỗi người nhận 10 KB/s, máy chủ gửi 0,59 MB/s, dùng khoảng 5% một nhân (đo trên máy này; gói miễn phí của Render yếu hơn nhiều, chưa đo).
- Ai cũng nhận vị trí của tất cả, nên lượng gửi tăng theo bình phương số người: 200 người ước chừng 6,5 MB/s.

## Lỗi trong cách tự giảm chất lượng

- Ban đêm đi đường vẽ riêng (`HET.loa`), bỏ qua mức "vẽ nhẹ". Máy yếu chỉ được giảm độ nét, mà giảm một nửa vẫn 45 ms.
- `graphics/quality.js` bỏ qua hình nào lâu hơn 250 ms, nên máy thật yếu không bao giờ được giảm.

## Các đợt làm

Mỗi đợt: đo trước và sau, chạy đủ bài thử, gửi ảnh cũ và mới, người dùng duyệt mới lên web.

1. **Máy yếu tự nhẹ đi.** Sửa hai lỗi trên. Đêm hội có ba mức; hụt hình thì tắt dần sàn gương, lóa, bớt khán giả, bớt pháo hoa. Thêm nút chọn "Đẹp / Mượt". Đích: 30 hình/giây trở lên trên máy đo này.
2. **Vẽ lại đêm hội cho nhẹ, giữ hình.** Khán giả và bà con ở xa dùng lưới thưa, bỏ người sau lưng máy quay. Sàn gương vẽ cách hình. Đèn phố ở xa ít múi hơn. Đích: dưới 1,8 triệu tam giác kể cả xã (riêng xã đã 1 triệu, để đợt 3).
3. **Xã nhẹ hơn, cả ngày lẫn đêm.** Nhà và cây xa dùng bản đơn giản, bỏ thứ bị che khuất. Đích: ban ngày 60 hình/giây, đêm hội trên 45.
4. **Nhiều người cùng vào.** Chỉ gửi vị trí những người ở gần, gói tin nhỏ lại, người đứng yên thì không gửi. Người ở xa vẽ bằng hình đơn giản để vẫn thấy đông. Nâng giới hạn lên 200, quá nữa thì chia khu. Thử tải bằng người giả lập. Có thể cần gói Render trả tiền, đo xong mới biết.
5. **Dọn mã.** Mỗi thứ vẽ có một chỗ khai báo mức nặng nhẹ; thêm bài thử tự báo hỏng khi số tam giác hay lệnh vẽ vượt mức.

## Điều không hứa

"Giảm lag 100 lần" không làm được: từ 70 ms xuống 16 ms là nhanh hơn khoảng bốn lần, và màn hình thường chỉ hiện 60 hình/giây. Các đích ở trên là ước tính, chưa có số đo chứng minh. Chưa đo trên điện thoại thật.
