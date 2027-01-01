# Đêm hội Tết 2027 ở Ngã Ba

**Đang tạm ẩn từ 01/01/2027 vì quá lag.** Mở lại: đổi `CO_HOI` thành `true` ở `game/src/concert/on.js`. Lúc ẩn, trời đêm của xã do `night-only.js` lo. Không còn nút đổi ngày đêm.

Sân khấu đứng giữa giao lộ, năm tiết mục nối nhau không nghỉ, ai vào lúc nào cũng xem cùng một câu hát. Mã ở `game/src/concert/`, phần chung nhiều người ở `game/server/concert.js`.

## Ngày và đêm
- Xã tự tối lúc 18 giờ, tự sáng lúc 6 giờ theo giờ Việt Nam, không theo múi giờ của máy (`gioVN` trong `index.js`). Người đang ở trong xã thấy trời tối dần trong 7 giây, đèn đường thắp từ hai đầu phố dồn về Ngã Ba.
- Nút Ban đêm / Ban ngày trong xã đổi tay được, chỉ đổi trên máy mình; tới 18 giờ hay 6 giờ kế tiếp thì lại theo giờ.
- Chạy đua, đấu súng, ném còn, phòng đua luôn là ban ngày.
- Ban ngày trả lại đúng từng con số như trước khi có đêm hội (`tools/tests/concert.mjs` so từng số).

## Đi hội ngay trong xã (cách chính, người dùng yêu cầu 31/12/2026)
- Thẻ "Đêm hội Tết 2027" ở màn chọn chế độ (hay đường dẫn `#xa=1&tet=1`) mở ra là đứng ở lối đi giữa đám đông, nhìn vào sân khấu. Đang ở nơi khác trong xã thì có nút "Tới sân khấu đêm hội Tết". Vào ban ngày bằng thẻ này thì trời đổi sang đêm trên máy mình.
- Khách chưa tạo nhân vật được mượn một anh hùng và cái tên "Khách 123", chỉ trong lần mở trang đó (`muonNguoi` trong `network/lobby.js`). Khách đang nhìn từ trên cao bấm "Xuống đi dạo" cũng vậy.
- Hai cách xem: đi lại bằng nhân vật, hoặc nút "Từ trên cao". Nhảy (hay nút F ở mép sàn tròn) là lên được sân khấu, đứng cạnh nghệ sĩ.
- Phím 4 vỗ tay, 5 thả tim, 6 giấy màu, 7 đèn trời, 8 nhảy múa (bấm lại hay bước đi thì thôi), 9 que sáng, Enter viết lời chúc, F làm việc với thứ đứng gần: chào bà con rồi rủ đi cùng, xin lì xì Ông Địa, múa cùng lân, đánh trống hội. Điện thoại dùng nút.
- Nhân vật của mình và của người khác làm động tác thật, tim, giấy, đèn trời bay ra từ tay; khán giả và bà con đứng gần làm theo. Lời chúc hiện trên đầu người nói. Ai cũng thấy (`tetcam`, `tetloi` ở máy chủ), lời chúc dài nhất 80 chữ, ba giây một lời, bỏ câu có địa chỉ web, số điện thoại, chữ tục (`sachLoi` trong `server/names.js`).
- Đoàn rước (Ông Địa, đôi lân, trống, cờ) đi vòng qua đám đông, dọc phố và đầu các ngả đường, tính theo giờ chung nên ai cũng thấy ở cùng chỗ. Bà con đi dạo thì mỗi máy tự cho đi. Lì xì đặt dọc phố, chạm vào là nhặt, đếm trên máy mình.
- Nút hưởng ứng, chữ hát chỉ hiện khi cách sân khấu dưới 95 m (nhìn từ trên cao: 171 m).

## Đèn phố, nhà sáng đèn, pháo hoa
- Cột đèn hai bên đường, cách nhau 8 m, tới 170 m quanh Ngã Ba (`CACH`, `XA_DEN` trong `place.js`): cứ bốn cột có một cột lớn treo đèn lồng, còn lại là cột sen thấp. Cột nào rơi vào trong nhà thì bỏ.
- Ô cửa sáng: `windows.json` ghi chỗ gắn trên tường thật, do `node tools/concert/find-windows.mjs` dò ra. Thêm, bớt, dời nhà khu trung tâm thì dựng game rồi chạy lại lệnh này. Kiểu cửa, màu đèn ở `homes.js`; tệp này cũng bật sáng gian hàng mặt phố và trả lại đúng số cũ khi trời sáng.
- Pháo hoa: lịch bắn ở `lichPhao` trong `show.js` (cách nhau mấy giây, bắn chỗ nào), hình từng kiểu ở `KIEU` trong `fire.js`. Máy yếu bắn thưa hơn.

## Đo độ nặng

`node tools/concert/measure.mjs toc | dem | tat | anh | tai`, cách dùng ở đầu tệp.

## Màn xem theo góc máy (phần thêm)
- Nút máy quay ở cuối hàng nút hưởng ứng; bản một tệp thì có nút ở menu. Chín góc máy, hoặc để đạo diễn tự chọn theo nhạc. Phím 1 đến 9 chọn máy, 0 trả cho đạo diễn, Space vẫy que sáng, Esc về lại chỗ đang đứng.

## Nhạc
- Năm bài do dự án tự soạn, phối remix sàn nhảy (104 đến 136 phách một phút) pha trống hội, đàn tranh, kèn, sáo. Không lấy bản nhạc nào trên mạng.
- **Đang ghép tạm** theo lời người dùng ngày 31/12/2026, người dùng sẽ chỉnh sau. Bản nghe thử: `docs/new-year-songs/`.
- Sửa nốt, lời, thứ tự, nhịp ở `songs.js`; sửa tiếng nhạc cụ và kiểu trống ở `synth.js` (`vina`, `hoi4`, `lac`, `bung` là các kiểu remix). Đèn, múa, máy quay, chữ hát tự theo. Thêm kiểu đoạn mới thì khai vũ đạo trong bảng `VO` của `cast.js`.
- Nghe và đo không cần mở game: `node tools/concert/hear.mjs THƯ_MỤC` ghi ra wav.
- Tắt nhạc của riêng đêm hội: `CO_NHAC` trong `index.js`.

## Tệp
| Tệp | Việc |
|---|---|
| `index.js` | ngày đêm, dựng lúc cần, vào ra màn xem |
| `night.js`, `street.js`, `homes.js` | trời đêm; đèn đường và dây đèn lồng; cửa sổ, gian hàng sáng đèn |
| `place.js` | đặt sân khấu vào Ngã Ba, chỗ đứng được và chỗ chặn, cắt dây điện cành cây vướng |
| `show.js`, `kit.js`, `lights.js`, `decor.js`, `cast.js`, `dancer.js`, `crowd.js` | sân khấu, đèn, nghệ sĩ, khán giả, pháo hoa |
| `songs.js`, `synth.js`, `music.js` | bài hát, máy nhạc, phát đúng giờ chung |
| `live.js` | nút hưởng ứng, chữ hát, việc của phím F, bong bóng lời nói trong xã |
| `hands.js` | dáng hưởng ứng của nhân vật và hình bay ra từ tay; `village/draw.js` gọi cho từng người |
| `townsfolk.js`, `walks.js` | bà con, đoàn rước, lì xì, trống hội; tìm đường đi quanh Ngã Ba |
| `camera.js`, `hud.js`, `style.js` | màn xem theo góc máy |

## Cần nhớ
- Sân khấu chỉ dựng khi có người tới gần (450 m, máy yếu nhất 170 m) hoặc mở màn xem.
- Phím bấm: `ui/controls.js` của trận đua chặn mọi phím sau nó, nên đêm hội nhận phím qua `game.tet.phim`, gọi từ `village/controls.js`.
- Sàn gương (`floor.js`) vẽ lại những gì ở lớp 1. Đừng cho đám đông, pháo hoa vào lớp đó: tốn thêm hơn 20 ms một hình.
- Khán giả là lưới nhẹ; vài người ở trước mặt máy quay được thay bằng hình đầy đủ (`gan` trong `crowd.js`). Ai chắn giữa máy quay và người chơi thì ẩn đi.
- Đừng sửa `src/graphics/` cho đêm hội: xã dựng sẵn tính theo nội dung thư mục đó, sửa là phải `npm run bake`. Trời đêm được thêm lúc khởi động trong `night.js`.
- Đèn thật của sân khấu nằm ngoài nhóm sân khấu: ẩn đi làm đổi số đèn thì cả xã phải tính lại vật liệu, khựng một lúc.
- Kiểm tra: `npm run test:concert`, thêm `-- --shots=THƯ_MỤC` để chụp hình, `--phone` cho cỡ điện thoại.
- Đo tốc độ: `node tools/concert/measure.mjs toc`, thêm `--muc=2 --net=.7` cho mức Mượt. Đo lúc máy rảnh; các lần lệch nhau khoảng 5 ms. Ba mức vẽ ở `datMuc` trong `index.js`; mỗi khán giả có ba lưới: đầy đủ, thưa, và lưới 1.500 tam giác (`luoiXa` trong `crowd.js`).
