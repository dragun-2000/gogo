---
name: build-3d-models
description: Dựng hoặc sửa hình 3D cho game Lạc Hồng (linh sủng, vật cưỡi, nhân vật) trên máy cá nhân bằng AI miễn phí, và cài lại bộ công cụ khi chuyển sang máy khác (Windows hoặc Ubuntu). Dùng khi người dùng nói "linh sủng", "vật cưỡi", "dựng hình 3D", "vẽ tranh mẫu", "sửa nhân vật 3D", "chuyển máy", "cài lại công cụ", hoặc khi cần tạo tệp .model trong game/src/models/mounts.
---

# Dựng hình 3D cho Lạc Hồng

Trả lời người dùng bằng tiếng Việt, dễ hiểu. Đọc `docs/STRUCTURE.md`; làm nhân vật thì đọc thêm `docs/HEROES-3D.md`.
Trong bài này `CC` là `.claude/skills/build-3d-models/tools`.

## Dùng những gì

| Bước | Công cụ | Giấy phép | Thời gian (CPU i7-11700K, 32 GB RAM, không card rời) |
|---|---|---|---|
| Vẽ tranh mẫu | Stable Diffusion XL, bản DreamShaper XL v2 Turbo SFW | openrail++ | 4 đến 5 phút một tranh |
| Tranh thành khối | TripoSG | MIT | 10 phút (18 bước), nhân vật 15 đến 20 phút (25 bước) |
| Tách nền | rembg, isnet-general-use | MIT | vài giây |
| Rút lưới, phủ màu, gắn xương | `build-model.py`, `pack.py` trong `CC` | của dự án | 1 phút |
| Nhân vật: khung xương, động tác | Blender 4.5, skill `video-to-3d-character` | GPL | xem skill đó |
| Hiện trong game | three.js | MIT | |

Không dùng RMBG, FlashVDM, diso (giấy phép hạn chế). Tham khảo ảnh trên mạng thì chỉ nhìn để lấy ý, tự vẽ lại, không chép hình hay mô hình của người khác.

## Chuyển sang máy khác

Xem `docs/SETUP.md` để lấy mã. Nguồn hình (tranh, khối gốc) ở nhánh `nguon-hinh`: `npm run art-source` trong `game/`, ra thư mục `art-source/`.
**Tải lại bằng lệnh:** mô hình AI, khoảng 15 GB (hoặc chép thẳng `~/video-to-3d/models`). Thư mục `venv`, `venv-draw`, `tools` không chép giữa Windows và Ubuntu được, phải cài lại.

Cần: Python 3.12, Node 22 trở lên, git, Chrome hoặc Edge, 25 GB ổ trống, RAM 32 GB trở lên.

Windows (PowerShell):
```powershell
cd game; npm install; cd ..
py -3.12 .claude/skills/build-3d-models/tools/run.py cai-dat
py -3.12 .claude/skills/video-to-3d-character/scripts/run.py setup
```
Ubuntu 24.04 (có sẵn Python 3.12; bản 22.04 chỉ có 3.10, phải cài thêm 3.12):
```bash
sudo apt install python3.12-venv curl ffmpeg libgl1 libegl1 libxi6 libxkbcommon0 libsm6 libxrender1 google-chrome-stable   # Chrome cần thêm kho của Google
(cd game && npm ci)
python3.12 .claude/skills/build-3d-models/tools/run.py cai-dat
python3.12 .claude/skills/video-to-3d-character/scripts/run.py setup
```
Hỏi người dùng trước khi tải. Xong thì chạy `run.py kiem-tra`, rồi `npm run build` và `npm run test` trong `game/`. Đừng chép `game/node_modules` sang hệ điều hành khác.

**Đã thử tới đâu trên Ubuntu:** cài đủ thư viện và vẽ tranh (cả vẽ lại từ tranh có sẵn) đã chạy được trên Ubuntu 24.04, i7-6700T, 31 GB RAM: tranh 1024x1024 mất 7 đến 8 phút. Dựng khối bằng TripoSG trên Ubuntu CHƯA thử.
- Máy thiếu `python3.12-venv` mà không có quyền sudo: `python3.12 -m venv --without-pip DIR` rồi `python3.12 -m pip --python DIR/bin/python install -U pip`.
- Kết quả vẽ có thể khác đôi chút giữa các máy dù cùng số `--seed`.
- Có card NVIDIA: các tệp ở đây đang ép chạy CPU. Muốn dùng card phải cài torch bản CUDA và sửa `draw.py`, `make-mesh.py`, `low-memory-run.py`; khi đó có thể cân nhắc mô hình mạnh hơn (Hunyuan3D, TRELLIS), đọc giấy phép trước. TRELLIS.2: xem `docs/TRELLIS2.md`.
- Biến môi trường: `V3D_HOME` nơi cài công cụ, `CAN_GB` bộ nhớ trống tối thiểu mới chạy (4.5), `SAN_GB` ngưỡng tự dừng (0.6), `LUONG` số luồng CPU, `NOI_GOI` nơi ghi tệp .model, `GAME` thư mục game khi soi, `TAM` nơi để ảnh soi.

## Dựng một linh sủng

Đứng trong thư mục làm việc, thường là `art-source/linh-sung`. Máy mới thì tạo thư mục rồi chép ba tệp trong `templates/` vào: `prompts.json` (lời tả tranh), `config.json` (hướng, góc máy), `bones.py` (bảng xương). Gọi `python CC/run.py ...`

1. **Xem hình tham khảo** trước, chốt dáng và màu.
2. **Tả tranh** trong `prompts.json`: `"ten": ["con vật, chất liệu, màu", "góc nhìn"]`, tiếng Anh, dưới 77 từ. Thú bốn chân: nhìn ngang, bốn chân tách nhau. Chim: nhìn thẳng, xoè cánh. Đầu: vẽ riêng, nhìn nghiêng quay phải.
3. `run.py ve TEN` rồi **mở tranh ra xem**. Sai chân, thừa đầu thì đổi `--seed`. Phần thừa (tháp trên lưng voi, đuôi thứ hai) xoá trên tranh trước khi dựng.
4. `run.py khoi TEN`. Tính dở mà bị dừng thì chạy lại chỉ mất bước cuối (đã lưu `khoi/TEN.npy`).
5. `run.py phu TEN`: tự tìm góc máy, in `khớp` và `q [...]`. Xem `khoi/TEN-khop.png`. Khớp dưới 0.85 là sai góc.
6. `run.py truc TEN x z dai=2.7 "q=[...]"`: (x, z) là hướng đầu con vật nhìn trong trục của khối, `dai` là chiều dài mét. Rồi `phu` lại, `run.py xem TEN` ra sáu góc kèm lưới mét để đọc toạ độ.
7. Thêm `dat('TEN', [...])` vào `bones.py`, chạy `run.py xuong`, rồi `run.py goi TEN`. Tệp ra `game/src/models/mounts/TEN.model`, khoảng 400 KB, 9.000 tam giác.
   Đầu nát thì vẽ riêng một tranh đầu, dựng khối, `phu`, khai `ghep` trong `bones.py`, chạy `run.py ghep THAN DAU` rồi `goi THAN`. Mẫu: phượng (đầu từ tranh), hạc (đầu dựng bằng mã, `dau_hac.py`). `phu` lại thân thì xoá `khoi/THAN-goc.npz` trước khi ghép.
8. **Soi trong cảnh:** `node CC/preview.mjs ten 6 gan,gansau,dau 1.3,1.5 640 0` (6 là số thứ tự anh hùng, xem đầu tệp). Soi cả gần, sau lưng và nhiều thời điểm khi chạy.
9. `npm run build`, `npm run test`, `npm run test:memory`. Chơi chung phải ở dưới 220 MB.

Trục trong game: x tới trước, y lên, z sang phải, chân chạm 0. Một xương: `[tên, cha, [gốc], [ngọn], bán kính, {x:[từ,đến], z:±1, duoi: chỉ dưới độ cao này}]`.
Tên xương phải đúng thì mã mới cử động: `than than_ co dau d1 d2` (đuôi), chân `tp1 tp2 tt1 tt2 sp1 sp2 st1 st2` (trước/sau, phải/trái), voi thêm `v1 v2` (vòi), chim `duoi cp1 cp2 ct1 ct2`, rùa `tp tt sp st`.

Mã trong game: `game/src/race/skills/effects/mount-models.js` (nạp .model, dáng phi), `mounts.js` (từng con).

### Mục riêng trong `config.json`
- `chep` thay một chân hỏng bằng chân bên kia lật lại (ngựa).
- `uon` chim dẹt: làm dày thân, dựng cổ, xoay đầu nhìn trước (phượng, hạc).
- `mai` vẽ lại ô mai ngọc viền vàng (rùa). `than_trang` trả lông trắng cho mảng đen lọt từ cánh (hạc).
- `tam` dời mặt đối xứng khi màu lật bên lệch.

### Bài học
- Khối làm mất lông cánh mỏng, kéo theo khớp ảnh sai góc: giữ thân, dựng cánh từ đường viền ảnh (`crane-wings.py`).
- `q` tính theo ảnh đã thu về cạnh dài 600, không phải ảnh gốc.
- Mặt sau và bên khuất chỉ là đoán: chép màu từ bên thấy được, rồi soi lại. Nói rõ điều này với người dùng.
- Rồng: dựng cả con từ một tranh toàn thân, đừng ghép đầu vào thân ống vẽ bằng mã (người dùng chê giống con sâu). Cho người dùng chọn tranh trước khi dựng khối.
- Tranh máy vẽ hay thừa chân: đếm chân trước khi dựng, xoá chân thừa trong `khoi/TEN.png` (mẫu: `mau-rong/bo-chan.py`).
- Khoá `canh` trong `config.json`: lật cánh phía thấy trong tranh sang bên kia. Khoá `mui`: chỉnh màu chót mũi khi khối thò quá tranh. `phu` con phức tạp: 14000 mặt, ảnh 1024.
- Đầu chim trong tranh toàn thân quá nhỏ nên nát: vẽ và dựng đầu riêng rồi gắn vào cổ.
- Mắt dễ bỏ sót: chân chổng lên lưng, mảng đen ở sườn, chân dính mảng màu của bờm. Phải soi gần.
- Đừng chạy vẽ, dựng khối và bài kiểm tra trình duyệt cùng lúc. Với 32 GB RAM, Chrome mở nhiều thẻ là đủ làm máy hết bộ nhớ giữa chừng. Trước khi đổ lỗi cho công cụ, xem dòng "máy hết bộ nhớ".
- Lần chạy lại chỉ có ích khi có bộ nhớ trống hơn; thử ba lần vẫn hỏng thì báo người dùng đóng bớt ứng dụng.

## Nhân vật

Quy trình và bài học ở `docs/HEROES-3D.md`. Công cụ nằm ở `hero-tools/` (bản cũ, tên tiếng Việt, còn ở `art-source/mau-8/dung-3d/cong-cu/`). Đường dẫn nằm hết trong `env.sh`; đặt biến `S` là thư mục làm việc. Bản này mới kiểm tra cú pháp sau khi bỏ đường dẫn cứng, chưa chạy lại trọn quy trình: thử với một nhân vật trước. Ubuntu gọi thẳng bằng bash; Windows dùng Git Bash.

**Sửa màu mặt, mũ mà giữ nguyên khối:** `art-source/mau-8/dep-nhat/dau.py` (đã làm với Trưng Trắc). Vẽ lại đầu cắt từ tranh gốc ở cỡ 512 rồi 1024 (strength 0.42), dán theo góc máy cũ, chụp khối ở hai góc chéo, vẽ lại (0.45), dán tiếp, rồi chấm vệt nhỏ bằng `dau/sua.json`. Vẽ thẳng từ ảnh nhoè ở 1024 thì mắt vẫn nhoè, phải qua lượt 512. Người khác Trưng Trắc thì dùng `hero-tools/polish-head.py` (`mo`, `nhin`, `dan`, `sua`, `goi`; cách dùng ở đầu tệp, thứ tự lệnh ở cuối `docs/HERO-BEAUTY-PLAN.md`). Vùng vẽ phải trùm cả cằm và cổ, không thì đường nối cắt ngang miệng; tranh thường tối hơn thân, chỉnh bằng `ID/sang.txt`.

## Quy tắc với người dùng
- Cho xem ảnh cũ và mới cạnh nhau, chờ đồng ý rồi mới đưa lên web.
- Không hứa "giống 100%" hay "đẹp gấp 100 lần"; đưa ảnh và số đo.
- Không sửa `game.html`.
