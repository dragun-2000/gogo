# Bản đồ xã Thạch Quảng

Xã dựng theo địa giới hiện nay (sau sáp nhập, gồm Thạch Lâm và Thạch Tượng cũ), lấy từ OpenStreetMap, quan hệ 19521090: 123 km², khoảng 5.900 nhà ngoài trung tâm, 165 km đường.

## Ba mức chi tiết

| Khu | Dựng bằng gì | Mức |
|---|---|---|
| Phố trung tâm và dọc đường Hồ Chí Minh (dải rộng 960 m) | cảnh 1, `scenes/stage-1/` | dựng tay từng nhà mặt đường ở phố trung tâm (bảng `data/street-fronts.js`) và Thạch Lâm; hàng quán, cột điện, vỉa hè |
| Hai bên đường từ nhà hàng Sơn Xinh tới bến xe (870 tới 400 m phía nam) | `data/south-street.js`, `scenes/stage-1/south-street.js` | dựng tay từng nhà theo ảnh đường phố 7/2024, 8/2025 |
| Chợ, trạm y tế xã Thạch Quảng | `scenes/stage-1/public-places.js` | dựng tay: cổng và nhà chính theo ảnh khách chụp 2024, 2025; nhà phụ theo vệ tinh 2026 |
| Bệnh viện Thạch Quảng | `scenes/stage-1/public-places.js` | khối nhà, mái theo vệ tinh 2026; mặt trước là ước đoán vì Google không có ảnh |
| Nhà thờ Giáo điểm Thạch Quảng và nhà dân quanh lối vào | `scenes/stage-1/church.js` | dựng tay: vị trí, khối nhà, mái theo vệ tinh 25/6/2026; mặt trước, thềm, sân gạch theo ảnh khách chụp 11/2024. Hai bên hông, tường sau, nhà xứ, cổng, mặt trước nhà dân là phỏng theo |
| Tiệm nail Trang Hyn, đầu ngõ vào nhà thờ | `scenes/common/trang-hyn-shop.js` | dựng tay: vị trí theo ảnh vệ tinh người dùng khoanh, mặt nhà theo ảnh đường phố 7/2024. Biển hiệu, tranh dán, đồ trong tiệm là phỏng theo |
| Ngõ phía tây ngã tư trung tâm, 100 m đầu | `scenes/stage-1/west-lane.js` | dựng tay: đầu ngõ theo ảnh 7/2024, 8/2025; trong ngõ theo ảnh 9/2017 và vệ tinh 2026 |
| Ngã tư vào trường mầm non | cảnh 3, ghép bằng `scenes/stage-1/kindergarten-road.js` | dựng tay theo ảnh |
| Quán xe đạp điện Trịnh Tình ở ngã tư | `scenes/common/trinh-tinh-shop.js` | mặt tiền và biển theo ảnh đường phố 5/2022; đồ nghề, xe bày là thêm vào |
| Thác Mây | cảnh 2, ghép bằng `scenes/stage-1/may-waterfall.js` | dựng tay theo ảnh |
| Bến xe, cây xăng Dũng Thủy, Điện Máy Xanh, nhà mái vòm | `scenes/stage-1/real-places.js` | dựng tay theo ảnh đường phố 7/2024, 8/2025 và ảnh vệ tinh |
| Uỷ ban xã Thạch Lâm cũ, nhà văn hoá, sân bóng cạnh bến xe | `scenes/stage-1/real-places.js` | vị trí, khối nhà, màu mái theo ảnh vệ tinh; mặt tiền uỷ ban là ước đoán vì Google không có ảnh gần |
| Còn lại trong địa giới | `village/region/` đọc `data/village.json` | vị trí nhà, đường, sông theo dữ liệu bản đồ; kiểu nhà, màu mái, sân, cây là ước đoán |

## Nguồn dữ liệu

| Thứ | Nguồn |
|---|---|
| Địa giới, đường, sông, địa danh | © OpenStreetMap contributors (ODbL) |
| Hình nhà | Overture Maps (ODbL) |
| Rừng, ruộng, đất trống | ESA WorldCover 2021 (CC BY 4.0) |
| Độ cao | Terrain Tiles trên AWS (SRTM) |

Dòng ghi nguồn ở cuối bản đồ lớn là điều kiện dùng dữ liệu, đừng bỏ. Google Earth chỉ dùng để nhìn và so, không lấy ảnh vào game.

## Dựng lại dữ liệu

```
cd game
node tools/map/build-village.mjs     # ghi src/data/village.json, cần mạng ở lần đầu
npm run build
```

Toạ độ: gốc ở 20,302002° B, 105,521226° Đ; x về đông, y về bắc, tính bằng mét. Trong cảnh 3D thì z = -y.

## Cách chạy

- Đất, đường, nhà của cả xã dựng một lần lúc mở trang. Cây, cỏ, lúa, sân, tường rào, cột điện nạp dần theo ô 120 m quanh người chơi (`village/region/index.js`).
- Mép hai vùng: độ cao khớp trong `data.js`, màu đất loang trong `ground.js`, đường Hồ Chí Minh được nối ở `data.js`.
