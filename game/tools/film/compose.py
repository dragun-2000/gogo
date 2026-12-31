# Tranh AI vẽ theo khung 3D hay sai chữ biển, quốc kỳ, tượng, huy hiệu: ghép lại phần thật từ khung 3D, chỉnh theo ánh sáng của tranh.
#   python tools/film/compose.py THƯ_MỤC_TRANH THƯ_MỤC_KHUNG [tên,tên]      (cần numpy, opencv; khung: frame.mjs)
# Chỗ sửa khai trong compose.json, tính theo điểm ảnh của tranh dọc 768x1344:
#   lay: [đa giác, ...] lấy từ khung; giu: phần giữ màu của khung (0..1); xoa: [đa giác, ...] xóa rồi vá bằng chỗ xung quanh;
#   guong: [[x0, y0, x1, y1, trục x, độ nhòe], ...] lấp bằng hình soi gương qua trục; mau: chỉnh màu [lam, lục, đỏ]
import json, os, sys
import cv2
import numpy as np

O = os.path.dirname(os.path.abspath(__file__))
TRANH, KHUNG = sys.argv[1:3]
CHON = sys.argv[3].split(',') if len(sys.argv) > 3 else None
mo = lambda f: cv2.imdecode(np.fromfile(f, np.uint8), cv2.IMREAD_COLOR).astype(np.float32) / 255


def mat_na(a, L, nhoe):
    m = np.zeros(a.shape[:2], np.float32)
    for q in L:
        if len(q) == 3 and not isinstance(q[0], list):  # hình tròn [x, y, bán kính]
            cv2.circle(m, (round(q[0]), round(q[1])), round(q[2]), 1., -1, cv2.LINE_AA)
        else:
            cv2.fillPoly(m, [np.int32(q)], 1., cv2.LINE_AA)
    return cv2.GaussianBlur(m, (0, 0), nhoe)[..., None] if nhoe else m


for ten, c in json.load(open(f'{O}/compose.json', encoding='utf8')).items():
    if CHON and ten not in CHON:
        continue
    f = f"{TRANH}/{c['tranh']}.png"
    if not os.path.exists(f):
        continue
    a = mo(f)
    for x0, y0, x1, y1, truc, nh in c.get('guong', []):
        X, Y = np.meshgrid(np.arange(a.shape[1], dtype=np.float32), np.arange(a.shape[0], dtype=np.float32))
        b = cv2.GaussianBlur(cv2.remap(a, 2 * truc - X, Y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT), (0, 0), nh)
        m = mat_na(a, [[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]], 5)
        a = a * (1 - m) + b * m
    if c.get('xoa'):
        m = (mat_na(a, c['xoa'], 0) > .02).astype(np.uint8)
        b = cv2.inpaint((a * 255).astype(np.uint8), m, 5, cv2.INPAINT_TELEA).astype(np.float32) / 255
        n = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1)[..., None]
        a = a * (1 - n) + b * n
    if c.get('lay'):
        k, g = mo(f"{KHUNG}/{c['khung']}.png"), c.get('giu', .5)
        r = cv2.GaussianBlur(a, (0, 0), 40) / np.maximum(cv2.GaussianBlur(k, (0, 0), 40), .02)  # ánh sáng của tranh so với khung
        k = np.clip(k * (g + (1 - g) * np.clip(r, .4, 1.8)), 0, 1)
        m = mat_na(a, c['lay'], c.get('nhoe', 1.2))
        a = a * (1 - m) + k * m
    a = np.clip(a * np.array(c.get('mau', [1, 1, 1]), np.float32), 0, 1)
    cv2.imencode('.webp', (a * 255).astype(np.uint8), [64, 92])[1].tofile(f'{O}/pictures/{ten}.webp')
    print(ten)
