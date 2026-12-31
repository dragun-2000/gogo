# Kế hoạch dọn mã và đổi tên sang tiếng Anh

Ghi ngày 30/12/2026, rà trên `develop` bản `cac5c2f`. **Người dùng duyệt bước 1 đến 4, đã làm xong cùng ngày; chưa đưa lên web. Bước 5 chưa làm.** Bảng số đo bên dưới là lúc chưa dọn.

## Nhận xét chung

Khung chính tốt: chia khu rõ (`graphics`, `scenes`, `race`, `village`, `shooter`, `network`, `ui`), máy chủ dùng chung luật với trình duyệt, có bảy bài kiểm tra tự động. Không cần viết lại.

| Chỗ chưa gọn | Số đo |
|---|---|
| Tệp game không dùng nằm trong nhánh chính | `game/legacy` 33 MB, `nhan-vat-ban-sung` 44 MB |
| Khai báo không ai dùng | 214 chỗ trong 52 tệp; nhiều nhất `stage-1/street-fronts.js` (46). Một phần là tham số bỏ trống, để lại cũng không sao |
| Hàm xuất ra mà không ai gọi | 1: `chuyen` trong `ui/scene-switch.js` |
| Thuộc tính ghi ra mà tệp khác không nhắc tới | 6: `loaChinh`, `phatTieng`, `solo`, `rail`, `bus`, `truck` (phải xem lại từng cái) |
| Tệp chép lại | `stage-2/decode.js` và `stage-3/decode.js` chỉ khác một dòng chú thích |
| Tệp quá dài | `village/index.js` 951 dòng, `real-places.js` 654, `ambush.js` 602, `kindergarten.js` 581 |
| Tên tệp, thư mục còn tiếng Việt | Hai skill, nguồn hình, 3 tài liệu, 10 mô hình `.linh`, lệnh và cờ của công cụ |
| Tài liệu cũ | `IN-PROGRESS.md` 174 dòng, phần lớn đã xong; vài chỗ nhắc `luu-tru/`, `nhan-vat-3d/` không còn tồn tại |

Không có tệp mã nào trong `game/src` bị bỏ quên. Không có bộ chọn CSS nào thừa.

## Làm sao biết logic không đổi

1. **Đổi tên:** so gói mã trước và sau theo từng từ tố, mỗi biến phải trỏ về đúng khai báo cũ. Đã thử trên bản sao: đổi 4.926 khai báo ở 21.740 chỗ, 673.516 từ tố khớp hết. Tên thuộc tính (`game.tDua`) phép này chưa phủ, phải có bảng đổi tên riêng.
2. **Cảnh 3D:** dựng sẵn lại xã rồi so mã nội dung của các tệp `.khu` với bản trước. Trước khi bắt đầu phải dựng hai lần trên mã cũ để biết tệp nào tự đổi dù mã không đổi.
3. **Chơi được:** đủ bảy bài kiểm tra sau mỗi bước. Mỗi bước một commit, hỏng thì lùi đúng bước đó.

**Bẫy đã thấy:** không được xoá biến thừa một cách máy móc. Ví dụ `GA = crown(74, .86)` trong `stage-1/plants.js` không ai đọc, nhưng nếu lời gọi có rút số ngẫu nhiên thì bỏ đi sẽ làm cây phía sau đổi chỗ. Loại này chỉ xoá khi mã nội dung `.khu` vẫn như cũ.

## Các bước

### 1. Bỏ thứ không dùng (rủi ro thấp)

- Xoá `game/legacy`. Lịch sử git vẫn còn, lấy lại được.
- Chuyển `nhan-vat-ban-sung` sang nhánh `nguon-hinh`, **không xoá**: đây là nguồn để sửa cảnh sát, kẻ trộm và súng.
- Xoá 1 hàm chết, 6 thuộc tính sau khi xem lại, các biến và import thừa.
- Gộp hai tệp `decode.js` thành `scenes/common/decode.js`.

### 2. Đổi tên tệp, thư mục sang tiếng Anh (rủi ro thấp)

| Hiện tại | Tên mới |
|---|---|
| `.claude/skills/dung-hinh-3d/` (`cong-cu`, `cong-cu-nhan-vat`, `mau`) | `build-3d-models/` (`tools`, `hero-tools`, `templates`), cùng khoảng 55 tệp bên trong |
| `thiet-ke/` (chỗ lấy nhánh nguồn hình về) | `art-source/` |
| `nhan-vat-ban-sung/` (`anh`, `ma`) | `art-source/fighters/` (`images`, `code`) |
| `docs/CHUYEN-MAY.md`, `THU-NGHIEM.md`, `TRIEN-KHAI.md` | `SETUP.md`, `TEST-PLAN.md`, `DEPLOYMENT.md` |
| `mounts/hac, ho, ngua, phuong, rong, rua, voi` | `crane, tiger, horse, phoenix, dragon, turtle, elephant` |
| `fighters/canh-sat, ke-trom, vu-khi` | `police, thief, weapons` |
| Đuôi `.linh`, `.khu` | `.model`, `.chunk` |
| Gói `chay-bay-thach-quang`; lệnh `nguon-hinh` | `lac-hong`; `art-source` |
| Cờ `--mang`, `--de-doc`, `--theo-doi`, `--khong-xa`, `--ra`, `--anh`, `--tep`, `--xem` | `--online`, `--readable`, `--watch`, `--no-village`, `--out`, `--shots`, `--file`, `--view` |
| Biến `CONG`, `TRINH_DUYET` | `PORT`, `BROWSER_PATH` |

**Giữ nguyên, có lý do:**
- Tên riêng: tám anh hùng, 24 chiêu, địa danh. Từ 01/01/2027 tên **tệp** đã đổi hết sang tiếng Anh (`wren.json`, `town.js`, `lane-*.js`...), tên biến vẫn giữ.
- Khoá lưu trên máy người chơi (`chaybay.*`): đổi là người chơi mất tên, nhân vật và cài đặt đã lưu.
- Nhánh `chuan-bi-render`: Render đang lấy mã từ đó. Muốn đổi thì phải sửa cài đặt trên Render cùng lúc.
- Địa chỉ `/tinh-trang`: thêm `/status`, giữ địa chỉ cũ chạy song song.
- Thư mục con trong `art-source/` (`linh-sung`, `mau-8`...): tranh và khối nhắc nhau bằng đường dẫn cũ, nằm ở nhánh riêng, game không dùng.
- Tên nhánh `nguon-hinh`: máy khác đang lấy nguồn hình theo tên này.

### 3. Sắp lại tài liệu (không đụng mã)

- `IN-PROGRESS.md` chỉ giữ việc đang dở; phần đã xong chuyển sang `CHANGELOG.md`.
- Sửa mọi đường dẫn theo tên mới trong `CLAUDE.md`, `README.md`, `docs/`, hai skill. Chữ trong tài liệu vẫn là tiếng Việt.

### 4. Tách tệp quá dài (rủi ro vừa)

`village/index.js` trước, rồi `ambush.js`, `real-places.js`, `kindergarten.js`. Chỉ chuyển chỗ, không viết lại. Đã tách: 4 tệp (2.750 dòng) thành 20 tệp, dài nhất 315 dòng. Phần đất và cây của ba cảnh chỉ giống nhau 7 tới 20% số dòng nên không gộp: lợi ít, dễ lệch cảnh.

### 5. Đổi tên biến, hàm trong mã sang tiếng Anh (tuỳ chọn, việc lớn nhất)

Khoảng 1.950 tên khai báo và 400 thuộc tính dùng chung trong 28.900 dòng. Làm từng khu: `server` và `network`, `race`, `shooter`, `ui`, `village`, `graphics`, `scenes`. Tên trong tin gửi qua mạng và khoá lưu giữ nguyên.

Được: lập trình viên khác đọc được. Mất: mọi tài liệu nhắc tên hàm phải sửa theo, và nhánh nào tách trước lúc đổi sẽ rất khó ghép lại.

## Thời điểm

Bản `dce7d31` trên web đang được thử theo `THU-NGHIEM.md`. Làm trên `develop`, **không deploy** cho tới khi thử xong. Lỗi gấp trong lúc thử thì sửa trên `dev/release/v1.0.0` rồi ghép về. Không để phiên khác sửa mã trong lúc làm bước 2, 4 và 5.
