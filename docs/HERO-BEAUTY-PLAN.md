# Kế hoạch làm đẹp tám nhân vật 3D

Ghi ngày 29/12/2026. **Mặt và mũ cả tám người đã làm (xem cuối bài), chờ người dùng duyệt ảnh; chưa lên web.** Không hứa "đẹp gấp 100 lần": mỗi bước đưa ảnh cũ và mới cạnh nhau để người dùng tự chấm.

## Vì sao hiện nay chưa đẹp

Soi từ ảnh so sánh trong `art-source/mau-8/dung-3d/so-sanh/` và số đo trong tệp `game/src/models/heroes/`.

| Nguyên nhân | Thấy ở đâu |
|---|---|
| Ảnh mẫu nhỏ: cả người 1100 × 1240, riêng mặt Trưng Trắc chỉ khoảng 84 × 92 điểm ảnh | Mặt và hoa văn nhoè khi nhìn gần, cả tám người |
| Sáng tối vẽ chết vào ảnh màu, game chỉ tô đậm nhạt nhẹ, không có ảnh độ gồ ghề | Giáp, da, vải trông như cùng một chất. Chỉ Trưng Trắc có ánh kim |
| Cả người là một khối liền dựng từ một ảnh | Âu Cơ rách ở nách và vai; Lê Lợi sờn gấu áo, tay áo; mũ và lông vũ vón cục |
| Khoảng 16.000 tam giác chia đều cả người (Trưng Trắc 25.700) | Đầu và mũ gãy cạnh, rõ nhất là mũ Lê Lợi nhìn từ sau |
| Hai bên và lưng là phần đoán | Mặt nghiêng méo, vệt màu ở hông. Người chơi lại nhìn lưng suốt trận |
| 18 xương, không có ngón tay và nét mặt | Tay cứng, mặt không đổi |

## Đã có sẵn: bản "đẹp nhất" của Trưng Trắc

`art-source/mau-8/dep-nhat/` làm nét ảnh gấp bốn, vẽ lại mặt, gươm, tóc, áo choàng viền trống đồng, có ảnh chất liệu. Đã vào game cho Trưng Trắc; tài liệu trước đây không nhắc.

- Dùng lại được: cách làm tóc, áo choàng, gươm, ánh kim, khuôn mặt được nhiều chỗ hơn trong ảnh màu.
- Chưa dùng ngay được cho người khác: toạ độ mặt trong `net.py` viết riêng cho Trưng Trắc.
- Vẫn còn lỗi: nhìn gần thì má trái, cằm và ngực còn vệt; mũ còn nhoè. Vì vậy chép y nguyên cách này cho bảy người là chưa đủ.

## Các bước

### 0. Thử công cụ
Cài xong thì chạy lại trọn quy trình với một người mà không đổi hình, để biết công cụ chạy đúng trên Ubuntu và đo thời gian thật của máy này (i7-6700T, chậm hơn máy cũ).
*Đạt khi:* ra tệp nhân vật mở được trong game, không xấu hơn bản hiện tại.

### 1. Làm mẫu trọn một người: Lê Lợi
Chọn Lê Lợi vì có đủ thứ khó (giáp, mũ, tóc, áo choàng, tà áo) và lỗi lộ rõ từ phía sau. Làm được Lê Lợi thì sáu người còn lại dùng cùng cách.

1. **Tranh gốc nét hơn:** vẽ lại theo ảnh mẫu ở cỡ lớn, tách riêng: mặt, mũ, thân trước, lưng, hai bên. **Người dùng duyệt tranh trước khi dựng 3D.**
2. **Dựng từng món riêng:** đầu, mũ, thân, vũ khí. Áo choàng, tà áo, tóc là lớp mềm riêng. Hết rách ở nách, hết vón ở mũ.
3. **Chất liệu:** bỏ bớt sáng tối vẽ sẵn, thêm ảnh độ gồ ghề và ảnh kim loại, nhám. Vàng, thép, da, vải phải khác nhau khi xoay.
4. **Chia lại tam giác:** dồn cho mặt, mũ, tay; bớt ở chỗ khuất. Khoảng 25.000 khi ở gần, bản nhẹ khoảng 8.000 cho người ở xa.
5. **Ánh sáng nhân vật:** viền sáng sau lưng, bóng mềm trên da, vệt sáng trên tóc. Sửa ở `race/hero/hero-shading.js`; sân khấu chọn tướng chỉnh riêng.
6. **Cử động:** bàn tay nắm đúng cán vũ khí, chớp mắt nhẹ ở màn chọn tướng.

*Đạt khi:* người dùng duyệt ảnh cũ và mới ở bốn hướng, cận mặt, lưng khi chạy, và màn chọn tướng.

### 2. Nhân ra sáu người
Thứ tự: Âu Cơ (lỗi nặng nhất), Hưng Đạo, Nguyễn Huệ, Sơn Tinh, Lạc Long Quân, Thánh Gióng. Ba người cuối để trần, ít vải nên nhanh hơn. Xong người nào cho xem người đó.

### 3. Trưng Trắc
Sửa nốt má, cằm, ngực, mũ bằng cách mới.

### 4. Kiểm tra và đưa vào
Chạy đủ sáu bài kiểm tra, thử điện thoại thật. Chỉ đưa lên web khi người dùng đồng ý.

## Giới hạn phải giữ

| Thứ | Hiện nay | Mức cho phép |
|---|---|---|
| Bộ nhớ trang chơi chung | 178 MB (đo trên máy cũ) | 220 MB |
| Một tệp nhân vật | 0,85 tới 1,4 MB | đề xuất tối đa 2 MB |
| Ảnh màu trong trận | 1536 | 1536 trong trận, 1024 trên điện thoại, 2048 chỉ ở màn chọn tướng |

## Nếu cách chạy tại máy vẫn chưa đủ đẹp

Máy không có card đồ họa rời nên chỉ chạy được mô hình vừa phải. Hai đường nâng cao hơn, đều do người dùng quyết:
- **Thuê máy có card mạnh** để chạy mô hình lớn hơn (TRELLIS, Hunyuan3D). Tốn tiền thuê, ảnh mẫu phải gửi lên máy thuê, phải đọc giấy phép trước.
- **Thuê họa sĩ 3D** dựng theo ảnh mẫu. Chắc đẹp nhất, tốn nhất. Khung xương và mã game hiện có vẫn dùng lại được.

Quyết sau khi xem Lê Lợi bản mẫu, không phải quyết bây giờ.

## Đã làm: mặt và mũ Trưng Trắc (29/12/2026)

Người dùng chọn làm Trưng Trắc trước. Chỉ thay ảnh màu phần đầu, khối, xương và dung lượng lưới giữ nguyên. Ảnh cũ và mới: `art-source/mau-8/dung-3d/so-sanh/trung-trac-mat-mu.jpg`. Lệnh, chạy trong `art-source/mau-8/dep-nhat`:

```bash
python dau.py mau                      # cắt đầu từ tranh gốc
./ve-dau.sh truoc 7 512 5              # rồi phóng lên thành dau/vao-truoc2.png
./ve-dau.sh truoc2
python dau.py dan truoc=dau/truoc2_s7.png && python dau.py nhin phai,trai && ./ve-dau.sh phai,trai
python dau.py dan truoc=dau/truoc2_s7.png phai=dau/phai_s7.png trai=dau/trai_s7.png
cp dau/mau.png dau/mau-dan.png && python dau.py sua && ./xem-dau.sh RA.json
```

Còn lại: phía sau mũ chỉ là màu đoán; thân, váy, tay chân chưa đụng tới. Chờ người dùng duyệt, chưa lên web.

### Làm mượt khối mũ

Người dùng giữ mặt mới, chọn làm mượt mũ. `python mu.py VAO.json RA.json 12` chia cạnh dài hơn 12 mm ở mũ rồi kéo về khối gốc `nan2.glb`; mặt và thân không xê dịch. Lưới từ 25.712 lên 31.274 tam giác (mức 8 mm lên 40.282 mà nhìn gần như nhau). Ảnh: `art-source/mau-8/dung-3d/so-sanh/trung-trac-mu-muot.jpg`.

## Đã làm: mặt và mũ bảy người còn lại (30/12/2026)

Dùng chung `.claude/skills/build-3d-models/hero-tools/polish-head.py`, chạy trong `art-source/mau-8/dep-nhat`; mỗi người một thư mục. Ảnh: `art-source/mau-8/dung-3d/so-sanh/bay-nguoi-mat-mu.jpg`.

```bash
python polish-head.py mo ID GOC.json         # tách đầu, chia nhỏ lưới, chia lại ảnh màu
./ve-loat.sh a; ./ve-loat.sh a2; ./ve-loat.sh b   # vẽ mặt trước 512, 512, 768
./ve-loat.sh c                           # vẽ hai góc chéo rồi dán cả ba
python polish-head.py sua ID                 # chấm vệt theo ID/sua.json
python polish-head.py goi ID GOC.json RA.json
```

| Người | Tam giác cũ | Mới |
|---|---|---|
| Âu Cơ | 10.859 | 20.422 |
| Lê Lợi | 15.833 | 22.948 |
| Hưng Đạo | 15.996 | 31.289 |
| Nguyễn Huệ | 16.000 | 25.832 |
| Sơn Tinh | 15.998 | 22.407 |
| Lạc Long Quân | 16.000 | 22.285 |
| Thánh Gióng | 16.000 | 22.817 |

Còn lại:
- Âu Cơ: mảnh lưới xé rời ở bắp tay, nách, lưng. Lê Lợi: gấu áo rách. Đây là lỗi khối, sửa màu không hết.
- Lê Lợi: bên má trái và mũi nhìn chéo vẫn méo do khối; tóc mai còn vệt trắng vàng.
- Lông mũ Hưng Đạo, Nguyễn Huệ còn loang màu. Sau đầu vẫn là màu đoán.
