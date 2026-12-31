# Đêm hội Tết 2027 ở Ngã Ba

Sân khấu đứng giữa giao lộ, năm tiết mục nối nhau không nghỉ, ai vào lúc nào cũng xem cùng một câu hát. Mã ở `game/src/concert/`, phần chung nhiều người ở `game/server/concert.js`.

## Ngày và đêm
- Xã tự tối lúc 18 giờ, tự sáng lúc 6 giờ theo giờ Việt Nam, không theo múi giờ của máy (`gioVN` trong `index.js`). Người đang ở trong xã thấy trời tối dần trong 7 giây, đèn đường thắp từ hai đầu phố dồn về Ngã Ba.
- Nút Ban đêm / Ban ngày trong xã đổi tay được, chỉ đổi trên máy mình; tới 18 giờ hay 6 giờ kế tiếp thì lại theo giờ.
- Chạy đua, đấu súng, ném còn, phòng đua luôn là ban ngày.
- Ban ngày trả lại đúng từng con số như trước khi có đêm hội (`tools/tests/concert.mjs` so từng số).

## Vào xem
- Màn chọn chế độ có thẻ "Đêm hội Tết 2027"; trong xã ban đêm có nút "Vào xem đêm hội Tết"; bản một tệp có nút ở menu. Đường dẫn thẳng: `#xa=1&tet=1`. Ban ngày vào xem thì chỉ màn xem là đêm.
- Chín góc máy, hoặc để đạo diễn tự chọn theo nhạc. Kéo để ngó quanh, lăn chuột hay chụm hai ngón để gần xa. Phím 1 đến 9 chọn máy, 0 trả cho đạo diễn, Space vẫy que sáng, Esc rời.
- Vỗ tay, thả tim, giấy màu, đèn trời, lời chúc: mọi người đang xem cùng thấy. Lời chúc dài nhất 80 chữ, ba giây một lời, bỏ câu có địa chỉ web, số điện thoại, chữ tục (`sachLoi` trong `server/names.js`). Máy chủ chỉ giữ 12 lời gần nhất trong bộ nhớ, tắt máy chủ là mất.

## Nhạc
- Năm bài do dự án tự soạn, phối remix sàn nhảy (104 đến 136 phách một phút) pha trống hội, đàn tranh, kèn, sáo. Không lấy bản nhạc nào trên mạng.
- **Đang ghép tạm** theo lời người dùng ngày 31/12/2026, người dùng sẽ chỉnh sau. Bản nghe thử: `docs/tet-2027-nhac/`.
- Sửa nốt, lời, thứ tự, nhịp ở `songs.js`; sửa tiếng nhạc cụ và kiểu trống ở `synth.js` (`vina`, `hoi4`, `lac`, `bung` là các kiểu remix). Đèn, múa, máy quay, chữ hát tự theo. Thêm kiểu đoạn mới thì khai vũ đạo trong bảng `VO` của `cast.js`.
- Nghe và đo không cần mở game: `node tools/concert/hear.mjs THƯ_MỤC` ghi ra wav.
- Tắt nhạc của riêng đêm hội: `CO_NHAC` trong `index.js`.

## Tệp
| Tệp | Việc |
|---|---|
| `index.js` | ngày đêm, dựng lúc cần, vào ra màn xem |
| `night.js`, `street.js` | trời đêm; đèn đường và dây đèn lồng |
| `place.js` | đặt sân khấu vào Ngã Ba, chặn đi xuyên, cắt dây điện cành cây vướng |
| `show.js`, `kit.js`, `lights.js`, `decor.js`, `cast.js`, `dancer.js`, `crowd.js` | sân khấu, đèn, nghệ sĩ, khán giả, pháo hoa |
| `songs.js`, `synth.js`, `music.js` | bài hát, máy nhạc, phát đúng giờ chung |
| `camera.js`, `hud.js`, `style.js` | góc máy, nút bấm, kiểu dáng |

## Cần nhớ
- Sân khấu chỉ dựng khi có người tới gần (450 m) hoặc mở màn xem. Máy yếu nhất không dựng khi đi dạo, chỉ dựng khi vào xem.
- Đừng sửa `src/graphics/` cho đêm hội: xã dựng sẵn tính theo nội dung thư mục đó, sửa là phải `npm run bake`. Trời đêm được thêm lúc khởi động trong `night.js`.
- Đèn thật của sân khấu nằm ngoài nhóm sân khấu: ẩn đi làm đổi số đèn thì cả xã phải tính lại vật liệu, khựng một lúc.
- Kiểm tra: `npm run test:concert`, thêm `-- --shots=THƯ_MỤC` để chụp hình, `--phone` cho cỡ điện thoại.
