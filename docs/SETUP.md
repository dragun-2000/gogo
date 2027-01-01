# Làm tiếp trên máy khác

## Các nhánh

| Nhánh | Chứa gì |
|---|---|
| `develop` | Bản đầy đủ nhất, gồm cả việc dở. **Người dùng chỉ làm việc với nhánh này**: mọi thay đổi commit và đẩy vào đây |
| `chuan-bi-render` | Bản để đưa lên web. Render lấy mã từ nhánh này; chỉ ghép vào khi người dùng đã duyệt |
| `nguon-hinh` | Tranh, khối gốc, khung xương để sửa hình 3D (khoảng 600 MB). Không cần khi chỉ sửa game |
| `main` | Bản đầu, không dùng để làm tiếp |

## Bắt đầu

Cần git, Node.js 22 trở lên, Chrome hoặc Edge. Ổ trống 2 GB.

```
git clone --single-branch -b develop https://github.com/dragun-2000/gogo.git
cd gogo/game
npm ci
npm run build
npm run test
npm run play-online
```

Lệnh cuối in ra địa chỉ để mở game. Mở Claude trong thư mục `gogo` rồi nói "đọc docs/SETUP.md và làm tiếp". Claude tự nhận `CLAUDE.md` và hai skill trong `.claude/skills/`; không cần chép gì từ máy cũ.

**Muốn sửa hình 3D** thì thêm:
1. `npm run art-source` lấy nguồn hình về `art-source/`. Thư mục này là cây làm việc riêng của nhánh `nguon-hinh`: sửa xong phải commit và đẩy ngay trong đó.
2. Cài công cụ vẽ và dựng khối theo skill `build-3d-models` (tải khoảng 15 GB, cần 25 GB trống, RAM 32 GB trở lên).

## Khóa Firebase (lưu tài khoản)

Không có khóa thì game trên máy mình vẫn chạy, tài khoản nằm trong tệp `game/server/data/accounts.json`. Muốn dùng kho thật, và **bắt buộc khi đưa lên web**:

1. Mở https://console.firebase.google.com/project/pick-info/settings/serviceaccounts/adminsdk, bấm Generate new private key. Để tệp tải về ngoài thư mục dự án. Không gửi cho ai, không dán vào khung chat.
2. Trên máy mình: chép `game/.env.example` thành `game/.env`, điền `FIREBASE_KEY_FILE=C:/đường/dẫn/tệp-khóa.json`.
3. Trên Render, dịch vụ `play-fun`, mục Environment: thêm Secret File tên `firebase.json` với nội dung tệp khóa, rồi thêm biến `FIREBASE_KEY_FILE` = `/etc/secrets/firebase.json`.
4. Thử kho thật: trong `game` chạy `node tools/tests/firestore.mjs --that`.

## Kho Postgres (máy chủ riêng chạy Ubuntu)

Dùng thay Firebase. Có `DATABASE_URL` thì máy chủ game dùng Postgres và bỏ qua khóa Firebase. Tài khoản đang ở kho cũ **không tự chuyển sang**.

Máy chủ của người dùng đã có Postgres 15 trong Docker, chứa database của một ứng dụng khác. Game dùng chung database đó: mọi bảng của game nằm trong lược đồ riêng `lac_hong`, tự tạo lúc mở lần đầu, không đụng bảng của ứng dụng kia. Tài khoản database phải có quyền tạo lược đồ.

1. Trên máy chủ, tạo `game/.env` (không lên git) rồi `chmod 600 game/.env`:

```
DATABASE_URL=postgres://TÊN_ĐĂNG_NHẬP@127.0.0.1:5432/TÊN_DATABASE
PGPASSWORD='mật khẩu'
```

Mật khẩu để riêng ở `PGPASSWORD` thì có dấu đặc biệt cũng không sao; nhớ bọc trong dấu nháy đơn. Nếu chạy game trong Docker thì thay `127.0.0.1` bằng tên dịch vụ `postgres` và cho vào cùng mạng Docker với nó.

2. Trong `game`: `npm ci`, rồi `npm run test:postgres -- --that`. Bài này dùng lược đồ `lac_hong_bai_thu` rồi xóa, không đụng tài khoản thật.
3. Mở máy chủ game: `node server/index.mjs`. Dòng đầu phải ghi `tài khoản: Postgres`.
4. Đặt sau Caddy hoặc Nginx thì thêm `TIN_PROXY=1` vào `.env`, không thì mọi người chơi bị tính chung một địa chỉ mạng. Khi đó phải chặn cổng 8090 từ bên ngoài, và máy trung gian phải **ghi đè** `X-Forwarded-For` (Nginx: `proxy_set_header X-Forwarded-For $remote_addr;`), kẻo người ta tự khai địa chỉ giả.
5. Đừng mở cổng 5432 ra ngoài Internet.
6. **Sao lưu mỗi ngày và chép sang máy khác**: `docker exec TÊN_CONTAINER pg_dump -U TÊN_ĐĂNG_NHẬP -n lac_hong -Fc TÊN_DATABASE > lac_hong.dump`. Nên thử lấy lại một lần vào kho trống bằng `pg_restore`.

Cập nhật bản mới: `git pull` nhánh `develop`, `npm ci` trong `game`, mở lại máy chủ. Bản web đã dựng sẵn trong git nên không phải dựng lại.

## Người quản trị

Người quản trị: đăng kí một tài khoản trên web như người chơi thường, **rồi mới** điền tên đăng nhập đó vào `QUAN_TRI` (trong `game/.env` trên máy, mục Environment trên Render) và mở lại máy chủ. Vào trang `/quan-tri`. Tên đã khai trong `QUAN_TRI` thì không ai đăng kí được nữa. Nên dùng mật khẩu dài, riêng cho tài khoản này.

## Không theo git

- **Đăng nhập GitHub và Render**: phải tự đăng nhập lại trên máy mới.
- **Lịch sử trò chuyện với Claude**: ở lại máy cũ. Những gì cần nhớ đã ghi vào `docs/`.
- Mô hình AI và thư viện: tải lại bằng lệnh trong skill.

## Đưa lên web

Trang: https://play-fun.onrender.com. Tên dịch vụ trên Render: `play-fun`, gói miễn phí, lấy nhánh `chuan-bi-render`. Bản web dựng sẵn nằm trong `game/server/public` nên phải `npm run build` rồi commit cả thư mục đó.

1. Người dùng đồng ý. Ghép `develop` vào `chuan-bi-render`, dựng, kiểm tra đủ, đẩy lên.
2. Mở https://play-fun.onrender.com/status (bản `dce7d31` đang chạy còn dùng địa chỉ cũ `/tinh-trang`): `pha` khác `dua` nghĩa là không có trận nào đang đua.
3. Trong trang quản lý Render, chọn dịch vụ `play-fun`, Manual Deploy, Deploy latest commit. Khoảng 40 giây.
4. Mở lại trang, xem tên tệp `main-*.js` đã đổi chưa.

## Khi nào phải chạy `npm run bake`

Sửa tệp trong `src/scenes`, `src/graphics` (trừ quality, post-processing, device, sharpen, lean-ground) hoặc `src/data` (trừ `heroes.js`) thì chạy `npm run bake` rồi `npm run build`. Quên thì lệnh dựng in dòng CHÚ Ý và trang web tự quay về cách dựng cũ, vào xã chậm hơn.

## Kiểm tra

Chạy song song được: `tracks`, `skills`, `online`. Các bài khác: máy 32 GB chạy được ba bài một lúc; `test:memory`, `test:speed` phải chạy một mình thì số đo mới đúng. Không chạy khi máy đang vẽ hoặc dựng khối. Trình duyệt ở chỗ lạ thì đặt biến `BROWSER_PATH`.

Đã thử trên Windows ngày 29/12/2026: tải nhánh `develop` về thư mục trống, cài, dựng ra đúng bản đã lưu, sáu bài kiểm tra đều đạt. Trên Ubuntu chưa chạy trọn bộ kiểm tra.
