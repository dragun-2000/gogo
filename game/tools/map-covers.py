# Đổi ảnh chụp của map-covers.mjs ra webp và ghi vào src/ui/maps
#   python tools/map-covers.py THƯ_MỤC_ẢNH [THƯ_MỤC_ẢNH khác ...]     ảnh cùng tên ở thư mục sau đè thư mục trước
import glob, os, sys
from PIL import Image
RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'ui', 'maps')
L = {}
for d in sys.argv[1:]:
    for p in glob.glob(os.path.join(d, '[!_]*.png')):
        L[os.path.splitext(os.path.basename(p))[0]] = p
for k, p in sorted(L.items()):
    a = Image.open(p).convert('RGB').resize((1600, 900), Image.LANCZOS)
    r = os.path.join(RA, k + '.webp')
    a.save(r, quality=80, method=6)
    print(k, os.path.getsize(r) // 1024, 'KB')
