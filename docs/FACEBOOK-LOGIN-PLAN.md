# Kế hoạch: đăng nhập bằng Facebook

Ghi ngày 29/12/2026. **Chờ người dùng duyệt, chưa sửa dòng mã nào.**

## 1. Tóm tắt

- Màn chào có thêm nút **Tiếp tục với Facebook**. Đăng nhập rồi thì tên và anh hùng đi theo tài khoản: đổi máy, đổi trình duyệt vẫn còn.
- **Không bắt buộc.** Tạo nhân vật không cần tài khoản và Khách tham quan giữ nguyên như hiện nay.
- Chỉ xin Facebook quyền tối thiểu `public_profile`, và chỉ lấy **mã số người dùng**. Không lấy email, ảnh, tên thật, danh sách bạn bè.
- Phải thêm một cơ sở dữ liệu. Máy chủ hiện chưa lưu gì, còn gói Render miễn phí thì mất tệp mỗi lần khởi động lại.
- `game.html` (bản chơi không cần mạng) không đổi.

**Hai việc có thể chặn việc mở cho mọi người, nên làm rõ trước khi viết mã:**

1. **Meta có thể đòi xác minh doanh nghiệp.** Tài liệu của Meta không thống nhất (mục 8). Chỉ biết chắc khi tạo ứng dụng và xem trạng thái của `public_profile`.
2. **Quy định về game trực tuyến ở Việt Nam.** Báo chí dẫn Nghị định 147/2024 rằng người chơi phải xác thực bằng số điện thoại Việt Nam. Đăng nhập Facebook không thay được việc đó (mục 9).

## 2. Hiện trạng

| Phần | Bây giờ | Ảnh hưởng tới kế hoạch |
|---|---|---|
| `game/server/index.mjs` | Tự viết bằng `node:http`, chỉ nhận GET và HEAD | Thêm vài địa chỉ mới, ba địa chỉ nhận POST |
| `game/server/world.js` | Người chơi chỉ nằm trong bộ nhớ, rớt mạng 60 giây là quên | Gắn thêm mã tài khoản cho người chơi |
| Tên, anh hùng | `localStorage`: `chaybay.dk`, `chaybay.ten`, `chaybay.nv` | Lần đăng nhập đầu thì chép lên tài khoản |
| Giữ chỗ khi tải lại trang | Mã `ve` trong `sessionStorage`, `chaybay.ghe` | Giữ nguyên, thêm luật để không lẫn người (mục 5) |
| Đường truyền `/noi` | Không kiểm tra trang nào mở nó | Phải kiểm tra `Origin`, vì sắp dùng cookie |
| Web thật | `play-fun.onrender.com`, gói miễn phí, nhánh `chuan-bi-render` | Đã có https, đủ điều kiện của Facebook |

**Mã trên máy này đang cũ.** Tính theo lần tải gần nhất, `develop` trên máy kém `origin/develop` 8 lần sửa và kém nhánh của bản web 5 lần, trong đó có `index.mjs`, `lobby.html`, `lobby.css` là các tệp kế hoạch này sẽ sửa. Trên máy lại đang có phần sửa chưa lưu (Trưng Trắc, bản đồ xã, cửa hàng, `lobby.css`). Phải xử lý trước (giai đoạn 0).

## 3. Người chơi thấy gì

```
Mở web ─► Đã đăng nhập, có nhân vật? ── có ──► vào thẳng xã
              │ không
              ▼
          Màn chào
            ├─ Tiếp tục với Facebook ─► trang Facebook ─► quay lại game
            │                                             ├─ tài khoản có nhân vật ─► vào xã
            │                                             └─ chưa có ─► màn chọn tướng ─► vào xã
            ├─ Tạo nhân vật (không cần tài khoản, như cũ)
            └─ Khách tham quan (như cũ)
```

| Màn | Thêm gì |
|---|---|
| Màn chào `#chao` | Nút Facebook, dòng nhỏ "Để giữ nhân vật khi đổi máy", liên kết Quyền riêng tư và Điều khoản |
| Nhân vật của bạn `#nv` | Chưa đăng nhập: "Lưu nhân vật bằng Facebook". Đã đăng nhập: "Đã lưu theo tài khoản Facebook", nút Đăng xuất và Xoá tài khoản |
| Phòng chờ, trong trận | Không thêm gì, để không ai lỡ tay rời trận |

Lời báo:

| Lúc | Lời báo |
|---|---|
| Bấm Huỷ ở Facebook | "Bạn chưa đăng nhập. Vẫn chơi được mà không cần tài khoản." |
| Facebook lỗi hoặc quá lâu | "Chưa đăng nhập được, bạn thử lại sau ít phút." |
| Cơ sở dữ liệu hỏng | "Chưa mở được tài khoản. Bạn vẫn chơi được, nhưng thay đổi lúc này chưa được lưu." |
| Mở cùng tài khoản ở nơi khác | "Tài khoản đang mở ở máy khác hoặc thẻ khác." |
| Xoá tài khoản | Hỏi lại một lần, nói rõ không lấy lại được |

- Đăng nhập bằng cách chuyển cả trang, không mở cửa sổ con: cửa sổ con hay bị chặn trên điện thoại và trong trình duyệt của Messenger, Zalo. Đổi lại, người chơi phải tải xã thêm một lần khi quay về.
- Tên Facebook không tự thành tên trong game. Người chơi tự đặt tên, nên không lộ tên thật.
- Đăng xuất chỉ thoát khỏi game, không thoát Facebook. Tên và anh hùng của tài khoản cũng được xoá khỏi trình duyệt đó.

## 4. Đăng nhập chạy thế nào

```
Trình duyệt            Máy chủ game                        Facebook
   │ GET /dang-nhap/facebook                                  │
   ├──────────────────────►│ tạo state, ghi cookie 10 phút     │
   │◄── chuyển hướng ──────┤                                   │
   ├───────────────── hộp thoại đăng nhập ────────────────────►│
   │◄──────────────── quay về kèm code và state ───────────────┤
   │ GET /dang-nhap/facebook/ve?code&state                     │
   ├──────────────────────►│ so state với cookie               │
   │                       ├── đổi code lấy token ────────────►│
   │                       ├── hỏi /me?fields=id ─────────────►│
   │                       │ tìm hoặc tạo tài khoản, bỏ token  │
   │◄── cookie phiên ──────┤                                   │
   │    chuyển về /#dn=ok  │                                   │
```

- Đổi code ở phía máy chủ nên khoá bí mật của ứng dụng không bao giờ xuống trình duyệt. Không cần thư viện của Facebook trong trang, trang không nặng thêm.
- Địa chỉ hộp thoại và Graph API ghi rõ phiên bản. Tài liệu Meta hiện dùng `v27.0`; để thành một hằng số, xem lại mỗi năm.
- Gọi `/me` kèm `appsecret_proof` và `appsecret_time`. Mọi lời gọi tới Facebook có hạn 5 giây.
- Token của Facebook dùng xong là bỏ, không lưu, không ghi nhật ký.
- Chuyển về luôn kèm `#dn=ok`, `#dn=huy` hoặc `#dn=loi`. Phần sau dấu `#` này đè lên đuôi `#_=_` mà Facebook hay gắn, trang đọc xong thì xoá đi. Game đang dùng dấu `#` để chọn bản đồ (`#m=`) nên không được để rác ở đó.

### Địa chỉ mới trên máy chủ

| Địa chỉ | Việc |
|---|---|
| `GET /dang-nhap/facebook` | Bắt đầu đăng nhập |
| `GET /dang-nhap/facebook/ve` | Facebook trả về đây |
| `GET /tai-khoan` | `{bat, co, ten, anh}`: có bật đăng nhập không, đã đăng nhập chưa, nhân vật nào. Không lưu đệm |
| `POST /dang-xuat` | Xoá phiên |
| `POST /tai-khoan/xoa` | Người chơi tự xoá tài khoản |
| `POST /facebook/xoa-du-lieu` | Facebook báo có người yêu cầu xoá dữ liệu; trả về địa chỉ theo dõi và mã xác nhận |
| `GET /xoa-du-lieu` | Cách xoá dữ liệu; kèm `?ma=` thì hiện tình trạng yêu cầu |
| `GET /quyen-rieng-tu`, `GET /dieu-khoan` | Hai trang Facebook cần có địa chỉ |

## 5. Nối với phần chơi chung

Trình duyệt tự gửi cookie khi mở `/noi`. Máy chủ tra phiên **trước khi** bắt tay WebSocket, chờ tối đa 2 giây; không tra được thì cho vào như người chưa đăng nhập. Làm vậy thì không có tin nào tới lúc máy chủ chưa biết người đó là ai.

`TheGioi.vao(noi, x, tk)` nhận thêm `tk` là mã tài khoản, hoặc `null`:

| Mã `ve` trỏ tới | Phiên hiện tại | Xử lý |
|---|---|---|
| Người cùng tài khoản | Đã đăng nhập | Về đúng chỗ cũ, đúng trận |
| Người chưa có tài khoản | Vừa đăng nhập | Gắn tài khoản vào người đó |
| Người của tài khoản khác | Bất kỳ | Bỏ qua `ve`, tạo người mới |
| Người có tài khoản | Đã đăng xuất | Bỏ qua `ve`, tạo khách mới |
| Không có | Tài khoản đang mở ở nơi khác | Nơi mới nhận chỗ, nơi cũ bị ngắt với mã 4001 như cách đang làm |

- Mỗi tài khoản chỉ có một nhân vật hoạt động, nên không thể tự ngồi hai ghế trong phòng.
- Lần đăng nhập đầu: tài khoản chưa có nhân vật mà trình duyệt đã có thì chép lên. Tài khoản đã có thì dùng bản của tài khoản.
- Lưu tên gốc người chơi gõ, không lưu tên bị thêm số vì trùng ("An 2").
- Đổi tên, đổi anh hùng: áp dụng ngay trong game rồi mới ghi. Ghi hỏng thì báo, không chặn chơi.
- Trong lúc đua không gọi cơ sở dữ liệu, nên không ảnh hưởng nhịp 50 lần mỗi giây.
- Tăng `PHIEN_BAN` trong `protocol.js` để trang cũ biết mà tải lại.

## 6. Lưu dữ liệu

**Đề xuất: Neon Postgres, gói miễn phí.** Hiện cho 1 GB mỗi dự án và không ghi hạn dùng thử; tự ngủ sau 5 phút nên lần gọi đầu chậm hơn. Không chọn Postgres miễn phí của Render vì hết hạn sau 30 ngày. Không chọn tệp hay SQLite trên Render vì mất khi khởi động lại; muốn giữ phải trả tiền thuê ổ đĩa.

```sql
create table tai_khoan (
  id        bigint generated always as identity primary key,
  fb_id     text not null unique,        -- mã riêng cho ứng dụng này, không phải mã Facebook công khai
  ten       text,                        -- null: chưa tạo nhân vật
  anh       text,
  tao_luc   timestamptz not null default now(),
  vao_luc   timestamptz not null default now()
);
create table phien (
  ma_bam    bytea primary key,           -- SHA-256 của mã phiên, không lưu mã thật
  tk        bigint not null references tai_khoan(id) on delete cascade,
  het_luc   timestamptz not null
);
create index on phien (tk);
create table yeu_cau_xoa (
  ma        text primary key,            -- mã xác nhận, không ghi là của ai
  luc       timestamptz not null default now(),
  xong_luc  timestamptz
);
```

- Phiên dài 90 ngày. Dọn phiên hết hạn mỗi ngày một lần và lúc máy chủ mở.
- Tài khoản không vào 24 tháng thì xoá.
- Thêm thư viện `pg`, chỉ dùng ở máy chủ, không vào trang web.
- Thành tích, số trận thắng **không nằm trong đợt này**. Sau này thêm bảng riêng, không phải sửa ba bảng trên.

## 7. An toàn

| Rủi ro | Cách chặn |
|---|---|
| Lộ khoá bí mật | Chỉ nằm ở biến môi trường của Render. `.env*` đã có trong `.gitignore`. Không in ra nhật ký |
| Kẻ xấu ép người khác đăng nhập nhầm | `state` ngẫu nhiên 32 byte, so với cookie, dùng một lần, hạn 10 phút |
| Trộm phiên | Cookie `__Host-phien`: `HttpOnly`, `Secure`, `SameSite=Lax`. Mã 32 byte ngẫu nhiên, trong kho chỉ có bản băm |
| Trang khác mượn cookie | `/noi` và các POST của người chơi chỉ nhận khi `Origin` trùng địa chỉ đang mở game, nên chơi cùng Wi-Fi vẫn được. `/noi` không có `Origin` thì vẫn nhận nhưng coi như chưa đăng nhập: trình duyệt luôn gửi `Origin`, chỉ bài kiểm tra tự động là không |
| Chuyển hướng sang trang lạ | Chỉ chuyển về địa chỉ cố định, không nhận địa chỉ từ tham số |
| Giả yêu cầu xoá của Facebook | Kiểm chữ ký `signed_request` bằng HMAC-SHA256, so sánh không lộ thời gian, thân tối đa 8 KB |
| Gọi dồn dập | Giới hạn theo địa chỉ mạng: 10 lần đăng nhập mỗi phút |
| Chèn mã qua tên | Dùng lại `sachTen`; trang vẫn ghi tên bằng `textContent`; SQL luôn dùng tham số |

Địa chỉ gốc lấy từ biến `GOC_WEB`, không lấy từ tiêu đề `Host` do người dùng gửi. Mở game bằng địa chỉ khác `GOC_WEB`, ví dụ `192.168...` khi chơi cùng Wi-Fi, thì nút Facebook tự ẩn và game chạy như cũ.

## 8. Việc trên trang Meta (người dùng làm)

**29/12/2026:** người dùng đã tạo ứng dụng, `public_profile` báo **Ready for live mode**. Chưa xem danh sách yêu cầu ở Publish, Go live. Chỉ biết chắc khi đã mở và một người không có vai trò đăng nhập được.

Claude không tự tạo tài khoản hay nhập khoá bí mật được; sẽ chỉ từng bước khi làm.

1. Vào developers.facebook.com, tạo ứng dụng, chọn mục đích **Authenticate and request data from users with Facebook Login**.
2. Chỉ giữ quyền `public_profile`, bỏ `email`.
3. **Xem ngay trạng thái của `public_profile`** và nút **Increase access**:
   - "Ready for live mode": mở cho mọi người được.
   - "Verification required": phải có tài khoản doanh nghiệp đã xác minh. Khi đó dừng lại quyết định ở mục 13.
4. Facebook Login, Settings:
   - Valid OAuth redirect URIs: `https://play-fun.onrender.com/dang-nhap/facebook/ve`
   - Bật Strict Mode và bắt buộc HTTPS. Tắt đăng nhập qua trình duyệt nhúng.
5. Settings, Basic: tên miền, địa chỉ quyền riêng tư, điều khoản, xoá dữ liệu, biểu tượng.
6. Tạo thêm một **ứng dụng thử** riêng cho máy đang làm, để không đụng ứng dụng thật.
7. Thử bằng tài khoản có vai trò trong ứng dụng. Đạt hết rồi mới chuyển sang Live.

**Chỗ tài liệu Meta chưa rõ:** một trang nói ứng dụng loại Consumer được tự duyệt `public_profile` ở mức cao, chỉ cần bấm chuyển; cũng trang đó nói mức cao đòi xác minh doanh nghiệp. Trang này chỉ áp dụng cho ứng dụng tạo theo kiểu cũ, còn ứng dụng mới tạo theo mục đích sử dụng. Vì vậy bước 3 là cách duy nhất để biết chắc.

Mỗi năm Meta có thể yêu cầu xác nhận lại cách dùng dữ liệu (Data Use Checkup). Bỏ qua thì ứng dụng có thể mất quyền.

### Biến môi trường trên Render

| Tên | Giá trị |
|---|---|
| `GOC_WEB` | `https://play-fun.onrender.com` |
| `FB_APP_ID`, `FB_APP_SECRET` | Lấy ở trang ứng dụng Meta |
| `DATABASE_URL` | Lấy ở Neon |

Thiếu một biến thì phần đăng nhập tự tắt, game chạy như hiện nay. Đây cũng là cách **tắt khẩn cấp**: xoá `FB_APP_ID`.

## 9. Quyền riêng tư và pháp lý

Trang Quyền riêng tư phải nói đúng những gì game làm: lưu mã số Facebook riêng cho ứng dụng, tên trong game, anh hùng, thời điểm vào; để làm gì; giữ bao lâu; nằm ở máy chủ nước nào; cách xem, sửa, xoá; địa chỉ liên hệ. Claude viết nháp, người dùng duyệt.

Cần người am hiểu luật xem trước khi mở rộng rãi. Các điểm dưới đây lấy từ báo và trang luật, **chưa đối chiếu văn bản gốc**:

- **Nghị định 147/2024** và mức phạt ở Nghị định 174/2026 (từ 01/7/2026): game nhiều người chơi qua máy chủ thuộc nhóm G1, cần giấy phép và xác thực người chơi bằng số điện thoại Việt Nam; dưới 16 tuổi thì phụ huynh đăng ký. Chưa tìm được câu trả lời cho game cá nhân, không thu tiền. Điểm này liên quan tới cả bản web đang chạy, không chỉ phần đăng nhập.
- **Luật Bảo vệ dữ liệu cá nhân 91/2025** (từ 01/01/2026): cần sự đồng ý, quyền xem và xoá, quy định riêng cho trẻ em và cho việc chuyển dữ liệu ra nước ngoài. Render và Neon đặt máy chủ ở nước ngoài.

## 10. Tệp cần thêm và sửa

| Tệp | Việc |
|---|---|
| `game/server/account/config.mjs` (mới) | Đọc biến môi trường, quyết định bật hay tắt |
| `game/server/account/facebook.mjs` (mới) | Tạo địa chỉ đăng nhập, đổi code, hỏi mã số, kiểm `signed_request` |
| `game/server/account/store.mjs` (mới) | Đọc ghi Postgres; kèm một bản lưu trong bộ nhớ cho bài kiểm tra |
| `game/server/account/session.mjs` (mới) | Cookie, tạo, tra, xoá phiên |
| `game/server/account/routes.mjs` (mới) | Các địa chỉ ở mục 4 |
| `game/server/account/schema.sql` (mới) | Ba bảng; chạy lại nhiều lần không hỏng |
| `game/server/pages/*.html` (mới) | Quyền riêng tư, điều khoản, xoá dữ liệu |
| `game/server/index.mjs` | Gọi `routes.mjs` trước đoạn chặn GET/HEAD; kiểm `Origin` và tra phiên trước `batTay` |
| `game/server/world.js` | `vao` nhận `tk` theo bảng ở mục 5; lưu khi đổi nhân vật |
| `game/src/network/account.js` (mới) | Gọi `/tai-khoan`, đọc `#dn=`, đăng xuất, xoá |
| `game/src/network/lobby.html`, `.css`, `.js` | Nút, lời báo, chọn màn đầu tiên |
| `game/src/network/connection.js`, `client.js` | Báo rõ khi bị ngắt với mã 4001; bỏ `chaybay.ghe` khi đăng xuất |
| `game/src/network/protocol.js` | Tăng `PHIEN_BAN` |
| `game/tools/tests/login.mjs` (mới), `game/package.json` | Bài kiểm tra `npm run test:login`, thêm `pg` |
| `docs/FLOW.md`, `MULTIPLAYER.md`, `STRUCTURE.md`, `CHUYEN-MAY.md` | Cập nhật luồng, biến môi trường, cách đưa lên web |

`/tai-khoan` được gọi song song với lúc tải xã, chờ tối đa 3 giây, nên không làm chậm việc vào game. Không sửa `scenes/`, `graphics/`, `data/` nên không phải chạy `npm run bake`.

## 11. Các giai đoạn

| # | Việc | Xong khi |
|---|---|---|
| 0 | Lưu các phần đang sửa dở, lấy mã mới từ `origin/develop`. Tạo ứng dụng Meta và xem trạng thái `public_profile`. Tạo Neon | Bộ kiểm tra cũ đạt trên mã mới; biết chắc có mở công khai được không |
| 1 | Cơ sở dữ liệu, phiên, đăng nhập Facebook ở máy chủ | Bài kiểm tra máy chủ đạt với Facebook giả |
| 2 | Gắn tài khoản vào xã và phòng, kiểm `Origin` | Năm dòng ở bảng mục 5 đều có bài thử; `test:online` vẫn đạt |
| 3 | Nút, màn hình, lời báo, đăng xuất, xoá tài khoản | Xem được trên máy tính, điện thoại ngang và dọc; người dùng duyệt hình |
| 4 | Trang quyền riêng tư, điều khoản, xoá dữ liệu | Người dùng duyệt lời; yêu cầu xoá thử chạy đúng |
| 5 | Đưa lên web, ứng dụng Meta vẫn ở chế độ thử | Người có vai trò đăng nhập được trên điện thoại thật; người khác chơi như cũ |
| 6 | Mở cho mọi người | Người ngoài ứng dụng đăng nhập được |

Giai đoạn 5 và 6 đều phải hỏi người dùng trước. Ở giai đoạn 5, nút Facebook chỉ hiện khi mở bằng địa chỉ có `#fb`, để người chơi thường không bấm vào nút chưa dùng được.

## 12. Kiểm tra

**Tự động**, `npm run test:login`: dựng một máy chủ Facebook giả trên máy, không gọi Facebook thật. Địa chỉ Facebook giả chỉ được nhận khi `GOC_WEB` là `localhost`.

- Đăng nhập lần đầu, lần sau, huỷ giữa chừng; Facebook lỗi, trả lời quá chậm.
- `state` sai, thiếu, dùng lại; phiên sai, hết hạn; `Origin` lạ mở `/noi` thì bị từ chối.
- Chép nhân vật từ trình duyệt lên; tài khoản đã có nhân vật thì không bị ghi đè.
- Hai thẻ cùng tài khoản; đăng xuất rồi vào lại không nhận nhầm người cũ; tải lại trang giữa trận về đúng trận.
- Xoá tài khoản, yêu cầu xoá có chữ ký đúng và chữ ký giả.
- Tắt cơ sở dữ liệu giữa chừng: vẫn vào xã và đua được.
- Không đặt biến môi trường: nút ẩn, mọi thứ như cũ.

**Chạy lại đủ bộ cũ**: `test`, `test:online`, `test:mobile`, `test:flow`, `test:memory`.

**Bằng tay trên máy thật**: Chrome Android, Safari iPhone, trình duyệt trong Facebook, Messenger và Zalo.

## 13. Cần người dùng quyết

| Câu hỏi | Đề xuất |
|---|---|
| Có bắt buộc đăng nhập không? | Không. Bắt buộc sẽ mất người chơi mới, và Facebook lỗi là không ai vào được |
| Lưu gì trong đợt đầu? | Chỉ tên và anh hùng |
| Lưu ở đâu? | Neon, gói miễn phí |
| Địa chỉ liên hệ ghi trên trang Quyền riêng tư? | Một email riêng cho game, vì ai cũng đọc được |
| Nếu Meta đòi xác minh doanh nghiệp? | Có doanh nghiệp thì xác minh. Không có thì chuyển sang đăng nhập Google; phần lớn mã dùng lại được, cột `fb_id` đổi thành nhà cung cấp và mã số |

## 14. Nguồn

- Meta: [Tự dựng luồng đăng nhập](https://developers.facebook.com/documentation/facebook-login/guides/advanced/manual-flow), [An toàn đăng nhập](https://developers.facebook.com/documentation/facebook-login/security), [Mức quyền](https://developers.facebook.com/documentation/development/graph-api/overview/access-levels), [Mục đích sử dụng Facebook Login](https://developers.facebook.com/documentation/development/create-an-app/facebook-login-use-case), [Yêu cầu xoá dữ liệu](https://developers.facebook.com/documentation/development/create-an-app/app-dashboard/data-deletion-callback)
- Lưu trữ: [Render, gói miễn phí](https://render.com/hosting/nodejs), [Neon, các gói](https://neon.com/docs/introduction/plans)
- Pháp lý: [Tạp chí Luật sư Việt Nam](https://lsvn.vn/mot-so-quy-dinh-dang-chu-y-lien-quan-den-hoat-dong-cung-cap-va-su-dung-dich-vu-tro-choi-dien-tu-truc-tuyen-a175748.html), [Đại Đoàn Kết](https://daidoanket.vn/tu-1-7-khong-xac-thuc-tai-khoan-game-co-the-bi-phat-den-60-trieu-dong.html), [Luật 91/2025/QH15](https://thuvienphapluat.vn/van-ban/Bo-may-hanh-chinh/Luat-Bao-ve-du-lieu-ca-nhan-2025-so-91-2025-QH15-625628.aspx)
