"""Nén lại ảnh trong các tệp .model con giáp cho web tải nhanh: người ảnh màu 1024, ảnh hướng 768; linh thú 512 và 256.
    python tools/nem-con-people/shrink-images.py src/models/zodiac
Chạy một lần sau khi pack.js đóng gói; tệp nào đã nén (daNen) thì bỏ qua. Lưới giữ nguyên từng byte."""
import glob, io, json, os, struct, sys
from PIL import Image

for tep in sorted(glob.glob(os.path.join(sys.argv[1], '*.model'))):
    b = open(tep, 'rb').read()
    n = struct.unpack('<I', b[:4])[0]
    h = json.loads(b[4:4 + n])
    if h.get('daNen') or 'map' not in h['khoi']:
        continue
    nho = os.path.basename(tep).startswith(('pet-', 'prop-'))
    ra, khoi = b'', {}
    for k, (o, l) in h['khoi'].items():
        c = b[4 + n + o:4 + n + o + l]
        if k in ('map', 'huong'):
            a = Image.open(io.BytesIO(c)).convert('RGB')
            to = min(a.width, (512 if nho else 1024) if k == 'map' else (256 if nho else 768))
            if to < a.width:
                a = a.resize((to, to * a.height // a.width), Image.LANCZOS)
            e = io.BytesIO()
            a.save(e, 'WEBP', quality=84 if k == 'map' else 82, method=6)
            if e.tell() < l:
                c = e.getvalue()
        ra += b'\0' * (-len(ra) % 4)
        khoi[k] = [len(ra), len(c)]
        ra += c
    h['khoi'], h['daNen'] = khoi, 1
    j = json.dumps(h, ensure_ascii=False, separators=(',', ':')).encode()
    j += b' ' * (-(4 + len(j)) % 4)
    open(tep, 'wb').write(struct.pack('<I', len(j)) + j + ra)
    print(f'{os.path.basename(tep)}: {len(b) >> 10} -> {(4 + len(j) + len(ra)) >> 10} KB')
