# Cắt ảnh 12 con giáp từ tờ tranh của người dùng: <tên>.webp là cả người cho thẻ nhân vật, <tên>-face.webp là chân dung cho nút chọn.
#   python tools/nem-con-people/crop-portraits.py        (cần Pillow, chạy trong thư mục game)
# Toạ độ đo trên tờ 1536 x 1024; khung cả người chừa bảng tên ra ngoài.
from PIL import Image
TO = Image.open('../docs/con-giap/mau/12-con-giap.webp').convert('RGB')
# tên: (trái, trên, phải, dưới) cả người, (trái, trên, cạnh) chân dung
KHUNG = {
    'mouse': ((132, 4, 387, 347), (150, 6, 178)), 'ox': ((485, 4, 740, 347), (497, 6, 180)), 'tiger': ((853, 4, 1108, 347), (870, 6, 178)), 'rabbit': ((1225, 8, 1480, 347), (1228, 10, 184)),
    'dragon': ((129, 352, 371, 672), (158, 352, 172)), 'snake': ((498, 352, 740, 672), (524, 352, 172)), 'horse': ((854, 352, 1106, 672), (868, 352, 172)), 'goat': ((1225, 356, 1467, 672), (1242, 360, 188)),
    'monkey': ((133, 676, 388, 1012), (186, 677, 178)), 'rooster': ((497, 676, 752, 1012), (506, 678, 178)), 'dog': ((861, 676, 1116, 1012), (874, 678, 178)), 'pig': ((1224, 680, 1479, 1012), (1242, 682, 188)),
}
for ten, (ca, (x, y, c)) in KHUNG.items():
    TO.crop(ca).save(f'src/ui/zodiac/{ten}.webp', quality=86, method=6)
    TO.crop((x, y, x + c, y + c)).resize((144, 144), Image.LANCZOS).save(f'src/ui/zodiac/{ten}-face.webp', quality=86, method=6)
