# Bàn giao: giảm lag đêm hội Tết

Viết đêm 31/12/2026 để một tài khoản Claude khác làm tiếp. Xong việc thì xóa tệp này và thư mục `docs/dem-hoi-truoc/`, chuyển phần đáng giữ sang `CONCERT.md` và `CHANGELOG.md`.

## Câu mở đầu cho tài khoản mới

> Đọc docs/HANDOFF.md rồi làm tiếp đợt 1 và đợt 2 giảm lag đêm hội Tết. Xong gửi tôi số đo và ảnh trước, sau.

## Người dùng đã yêu cầu gì

- Nguyên văn: "Làm đợt 1 và 2. Sửa tự giảm chất lượng, vẽ lại đêm hội cho nhẹ; gửi số đo và ảnh". Đã duyệt cho sửa mã, **chưa** duyệt đưa lên web.
- Trước đó: game quá lag, muốn nhiều người cùng vào chơi và xem mà không giật. Người dùng nói "giảm 100 lần"; đã trả lời là không hứa được, cần nhanh hơn khoảng bốn lần để đạt 60 hình/giây.
- Đợt 3, 4, 5 trong `PERFORMANCE-PLAN.md` mới là đề xuất, chưa được duyệt.

## Đang dừng ở đâu

- Bản đi hội trong xã đã lên git và lên web (`d4a37ee`, trên cả `develop` và `chuan-bi-render`).
- Đợt 1 và 2: **mới đo và chọn cách làm, chưa sửa dòng nào trong `game/src`.**
- Đã có công cụ đo `game/tools/concert/measure.mjs` và ảnh gốc ở `docs/dem-hoi-truoc/` (máy tính, điện thoại).

## Đọc trước

`CLAUDE.md`, `README.md`, `STRUCTURE.md`, `CONCERT.md` (cách dựng đêm hội), `PERFORMANCE-PLAN.md` (số đo, năm đợt).

## Số đo gốc

Intel UHD 730, 1280×720, lệnh `toc`. Các lần đo lệch nhau khoảng 5 ms.

| Chỗ đứng | Một hình | Lệnh vẽ | Tam giác |
|---|---|---|---|
| Đêm, trước sân khấu | 76 ms | 669 | 3,29 triệu |
| Đêm, sát sân khấu | 74 ms | 597 | 3,01 triệu |
| Đêm, giữa phố nhìn về sân khấu | 71 ms | 736 | 2,99 triệu |
| Đêm, phố phía nam | 51 ms | 351 | 2,06 triệu |
| Đêm, giữa đám đông | 70 ms | 745 | 3,26 triệu |
| Ngày, trước sân khấu | 25 ms | 275 | 1,03 triệu |

Tam giác nằm ở đâu, lúc đứng trước sân khấu (lệnh `dem`):

| Món | Tam giác | Vì sao |
|---|---|---|
| Xã | 1,0 triệu | để dành đợt 3 |
| 24 khán giả đứng gần, dựng rõ (`slot` trong `crowd.js`) | 370 đến 570 nghìn | mỗi người dùng lưới đầy đủ hoặc lưới `thua` hơn chục nghìn tam giác |
| Khán giả còn lại | 485 nghìn | mọi người đều vẽ lưới `i` (khoảng 1.480 tam giác), kể cả ở xa và ở sau lưng máy quay |
| Bà con, đoàn rước | 190 đến 226 nghìn | lưới `thua` vẫn khoảng 9 đến 11 nghìn mỗi người |
| Đèn lồng, bóng đèn phố | 184 nghìn | `denLong()` nhiều múi, vẽ cả đèn ở xa |
| Đồ thếp vàng của sân khấu | 105 nghìn, hai lần | sàn gương vẽ lại toàn bộ |
| Nghệ sĩ | 8 đến 9 nghìn mỗi người, hai lần | như trên |

Tắt thử (gốc 73 ms, không cộng dồn được): cả sân khấu bớt 28, khán giả 16, xã 16, lóa 7, bốn đèn điểm 5, bà con 4, gương 3, pháo hoa 2, đèn phố không đo thấy. Độ nét còn một nửa thì 49 ms; màn 1920×1080 thì 119 ms. Phần tính toán ngoài khâu vẽ chỉ 2 ms.

Kết luận: nặng ở cả số tam giác lẫn số điểm ảnh, nên phải làm cả hai đợt.

## Đợt 1: máy yếu tự nhẹ đi

1. `game/src/graphics/quality.js`
   - `do(ms)` bỏ qua hình lâu hơn 250 ms, nên máy rất yếu không bao giờ được giảm. Đổi thành: kẹp về 250 rồi vẫn tính; chỉ bỏ qua khi vừa quay lại thẻ trình duyệt (`ms` trên khoảng 1.000).
   - Cho nơi khác biết đang ở bậc nào (`BAC` có sáu bậc, 0 đẹp nhất), ví dụ gán `HET.bac` trong `dat(b)`.
   - Tệp này nằm trong thư mục `graphics`. Theo `SETUP.md`, sửa `quality.js` không phải `npm run bake`. Nếu lệnh dựng in dòng CHÚ Ý thì mới phải.
2. `game/src/concert/index.js`: khi trời tối, `HET.loa` thay hẳn đường vẽ thường nên bậc "vẽ nhẹ" không có tác dụng. Thêm mức cho đêm hội, tính từ `HET.bac`:

   | Mức | Khi nào | Lóa | Sàn gương | Khán giả dựng rõ | Pháo hoa |
   |---|---|---|---|---|---|
   | Đẹp | bậc 0, 1 | có | có, vẽ cách hình | 6 mỗi loại | đủ |
   | Vừa | bậc 2, 3 | có, nhẹ hơn | không | 2 mỗi loại | đủ |
   | Mượt | bậc 4, 5 | không | không | không | thưa |

   Hàm `doTre` đang tự tắt lóa khi trên 34 ms; gộp vào mức mới, đừng để hai cơ chế chạy song song.
3. `game/src/concert/floor.js`: gương phải bật tắt được lúc đang chạy. Mã GLSL đang chọn nhánh lúc dựng bằng biến `soi`; đổi sang một uniform để tắt gương thì dùng nhánh vệt sáng sẵn có của máy yếu.
4. Nút "Đẹp / Mượt" trong xã, cạnh nút Âm thanh. Dùng lại hàm `chon(k)` của `quality.js` (`tu`, `nhe`, `vua`, `dep`), đã nhớ lựa chọn. Các nút `data-dh` có sẵn nằm ở `ui/page.html`; xem lại trong xã người chơi có mở tới được không.
5. Chú ý: `window.GIO_VN` là giờ giả của công cụ kiểm tra. `doTre` không tự tắt lóa khi có biến này, để ảnh chụp luôn giống nhau. Giữ cách đó cho mức mới.

## Đợt 2: vẽ nhẹ mà giữ hình

Theo thứ tự lợi nhiều trước. Sau mỗi bước chạy `toc` và `anh`.

1. **Khán giả ba lớp** (`crowd.js`, `tools/concert/make-crowd.mjs`)
   - Dưới khoảng 5 m: `slot` như nay. Từ 5 đến 14 m: lưới `i`. Xa hơn: lưới `i2` (khoảng 560 tam giác), nên thêm `i3` khoảng 200 đến 250 tam giác cho ngoài 22 m.
   - Bỏ người ở sau lưng máy quay. Chia lớp ở bộ xử lý, vài lần mỗi giây, bằng cách xếp lại mảng `cho, rieng, sac`. Mảng `A` đang được `doiRo` ghi 0 để ẩn người đã có `slot`; `mon()` (que sáng, nón, đèn) chép riêng ba mảng này nên phải cập nhật cùng.
   - Đã cân nhắc ảnh chụp sẵn (tấm phẳng): **bỏ**, vì điệu nhảy có 5 kiểu, 32 khung, 8 hướng, bốn nhân vật, ước chừng trên 60 MB bộ nhớ card, mà giảm khung thì cử động giật. Lưới thưa giữ được cử động và không tốn thêm bộ nhớ.
2. **Người ở xa dùng lưới của khán giả** (`dancer.js`, hàm `NgheSi.thua(co)`; gọi ở `index.js`, hàm `trongPho`)
   - Thêm mức thứ ba: dựng `BufferGeometry` từ lưới `i` trong `crowd.model` (cùng khung xương, cùng ảnh màu; vị trí nhân 1,17), dùng cho bà con xa hơn 7 m và nghệ sĩ xa hơn khoảng 14 m. Thuộc tính cần có: `position, normal, loai, uv, skinIndex, skinWeight`. Khán giả `slot` xa hơn 4,5 m cũng dùng mức này.
   - Trong màn xem theo góc máy, `veXem` đang ép nghệ sĩ dùng lưới đầy đủ. Giữ.
3. **Sàn gương** (`floor.js`, `index.js`): vẽ cách một hình; đứng xa hơn khoảng 25 m thì thôi. `Reflector.onBeforeRender` tính cả ảnh lẫn ma trận, nên bỏ qua trọn hàm ở hình lẻ là ảnh vẫn khớp.
4. **Đèn phố** (`street.js`, `decor.js`): đèn lồng treo xa dùng khối ít múi; để cho phép bỏ khối ngoài khung nhìn, đừng đặt `frustumCulled = false` cho cả phố.
5. **Lóa** (`bloom.js`): thử `samples: 2`, bắt đầu từ một phần tư cỡ màn hình. So ảnh kỹ ở viền đèn.
6. Bốn đèn điểm (`lights.js`) làm mọi vật liệu của xã nặng thêm, khoảng 5 ms. Có thể giảm còn hai ở mức Vừa, nhưng đổi số đèn thì trình duyệt phải biên dịch lại mọi vật liệu và khựng một nhịp: chỉ làm lúc đang vào cảnh.

**Đích, là ước tính chưa có gì chứng minh:** trên máy đo này, mức Đẹp dưới 45 ms, mức Mượt dưới 33 ms ở 1280×720; dưới 1,8 triệu tam giác kể cả xã. Chưa đạt thì báo đúng số, đừng nói quá.

## Cách đo

Chạy trong `game/`, máy rảnh. `toc`, `dem`, `tat` không chạy cùng lúc với việc khác, số sẽ sai.

```powershell
npm run build
node tools/concert/measure.mjs toc
node tools/concert/measure.mjs dem
node tools/concert/measure.mjs tat
node tools/concert/measure.mjs anh ../do-anh
node tools/concert/measure.mjs anh ../do-anh-dt --phone
node tools/concert/measure.mjs tai
```

So `do-anh` với `docs/dem-hoi-truoc/may-tinh`, `do-anh-dt` với `docs/dem-hoi-truoc/dien-thoai`. Bà con đi ngẫu nhiên nên chỗ đứng của họ mỗi lần một khác. Xóa hai thư mục `do-anh` khi xong.

## Bài thử phải đạt

Trong `game/`, từng tệp ở `tools/tests/`: `concert` (có `--phan=1`, `--phan=2`, `--phone`), `memory` (đêm hội dưới 235 MB, lần cuối 209), `mobile`, `flow`, `online`, `skills`, `app-mode`, `shooter`. Chạy hai nhóm song song được, mỗi nhóm lần lượt.

Hai bài hỏng sẵn từ trước, không phải do đợt này:
- `tracks`: kẹt ở cảnh 1 khi mở ba thẻ cùng lúc. Bản cũ trên web cũng vậy. Chạy riêng cảnh 1 thì đường 1 xong ở nhịp 6459, đường 2 ở nhịp 5857: hai số này phải giữ nguyên.
- `nem-con`: hỏng ở ngưỡng "máy đấu máy mà không ai ném trúng ai".

## Dễ sai

- Đừng sửa `src/graphics` (trừ `quality.js`, `post-processing.js`, `device.js`), `src/scenes`, `src/data` cho việc này: phải bake lại cả xã.
- Ban ngày phải đúng y như cũ. Mọi thứ đổi vật liệu lúc tối phải trả lại khi sáng.
- Đám đông và pháo hoa không được vào lớp 1, là lớp sàn gương soi.
- Đứng giữa đám đông: không ai được che người chơi hay dính vào máy quay (`khuat`, `chanMay`).
- Mảng hình của xã bị bỏ khỏi bộ nhớ sau khi đưa lên card, nên không đọc lại được.
- Nhân vật chỉ cười mỉm, khép môi. Chữ hiện ra ghi "Ngã Ba". Nhạc không được dính bản quyền.
- Không sửa tay `game.html` và `game/server/public`: do lệnh dựng tạo ra.

## Git và web

- **Trong thư mục có việc của phiên khác, đang làm dở, đừng lưu lẫn và đừng xóa:** `game/tools/film/*`, cùng các đoạn "Phim giới thiệu" trong `CHANGELOG.md`, `IN-PROGRESS.md`, `STRUCTURE.md`. Chỉ `git add` đúng tệp mình sửa.
- Máy chưa đặt tên người lưu: `git -c user.name="dragun-2000" -c user.email=... commit`, xem thư ở `git log -1`.
- Đẩy lên mà đứng im là GitHub đang mở cửa sổ "Select an account" chờ người dùng chọn `dragun-2000`. Bảo người dùng chọn, đừng chọn thay.
- Đưa lên web: hỏi lại người dùng trước, rồi theo mục "Đưa lên web" trong `SETUP.md` (Render, bấm Manual Deploy bằng trình duyệt đang đăng nhập sẵn).
- Trả lời người dùng bằng tiếng Việt dễ hiểu, gửi ảnh trước và sau cạnh nhau, không hứa quá.
