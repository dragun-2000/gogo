"""Vuốt lại ảnh tóc rời trong src/models/heroes/*.json: bịt lỗ thủng, làm trơn mép, tách ngọn tóc thành lọn nhọn.
Chạy sau add-extras.py, vì tệp đó cắt tóc từ tranh nên mép hay nham nhở.
  python tools/hero/smooth-hair.py au-co [--view=TỆP.png]      (bản hiện tại chỉ áp cho Âu Cơ)"""
import sys, json, base64, glob, os
import numpy as np, cv2
from scipy import ndimage as nd
GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'models', 'heroes')
ids = [a for a in sys.argv[1:] if not a.startswith('--')]; xem = next((a[7:] for a in sys.argv if a.startswith('--view=')), None); L = []
for f in sorted(glob.glob(GOC + '/*.json')):
    k = os.path.basename(f)[:-5]; s = open(f, encoding='utf8', newline='').read(); h = json.loads(s).get('hair')
    if not h or ids and k not in ids: continue
    a = cv2.imdecode(np.frombuffer(base64.b64decode(h['img'].split(',')[1]), 'uint8'), -1); H, W = a.shape[:2]; m = a[..., 3] > 127
    if h.get('smooth'): print(k, 'đã vuốt rồi'); continue
    p = 40; M = np.pad(m, p); r = max(5, W // 28); y, x = np.mgrid[:2 * r + 1, :2 * r + 1] - r; el = x * x + y * y <= r * r
    M = nd.binary_fill_holes(nd.binary_closing(M, el)); M = nd.gaussian_filter(M.astype(float), r * .55) > .5
    lab, n = nd.label(M); M = lab == 1 + np.argmax(nd.sum(M, lab, range(1, n + 1)))
    d = nd.distance_transform_edt(M)[p:-p, p:-p]; yy, xx = np.mgrid[:H, :W]
    # lọn tóc: vân mảnh theo chiều chảy (xuống và hơi lệch ra ngoài), ăn vào mép dưới sâu dần
    rnd = np.random.default_rng(3); u = xx + (yy - H * .5) * np.interp(xx, [0, W * .6, W], [.55, .1, -.35])
    v = lambda w, c: np.interp(u / w, np.arange(-400, 800), rnd.random(1200)) * c
    an = (v(W / 26, .6) + v(W / 60, .4)) ** 1.6 * np.clip((yy / H - .35) / .5, 0, 1) * W * .2
    # chỉ ăn vào từ phía dưới: khoảng cách xuống mép dưới của tóc theo cột
    t = np.where(M[p:-p, p:-p], yy, -1).max(0); t = nd.gaussian_filter1d(t.astype(float), W / 60); duoi = np.clip(t[None] - yy, 0, None)
    A = np.clip(np.minimum(d - 1, (duoi - an) * .8) / 3.2, 0, 1); A[0] = 0; A[-1] = 0; A[:, 0] = A[:, -1] = 0
    # màu cho chỗ vừa lấp: lấy từ phần tóc thật bên trong, bỏ mép ám màu nền
    tin = nd.binary_erosion(m, iterations=6); i = nd.distance_transform_edt(~tin, return_distances=False, return_indices=True)
    c = a[..., :3][tuple(i)]; c = np.where(tin[..., None], c, cv2.GaussianBlur(c, (0, 0), 3))
    out = np.dstack([c, (A * 255).astype('uint8')]); b = cv2.imencode('.webp', out, [cv2.IMWRITE_WEBP_QUALITY, 88])[1].tobytes()
    moi = 'data:image/webp;base64,' + base64.b64encode(b).decode(); assert s.count(h['img']) == 1
    open(f, 'w', encoding='utf8', newline='').write(s.replace('"' + h['img'] + '"', '"' + moi + '","smooth":1')); print(k, len(h['img']), '->', len(moi))
    for q in (a, out):
        al = q[..., 3:] / 255.; L.append(cv2.resize((q[..., :3] * al + np.array([150, 60, 200]) * (1 - al)).astype('uint8'), (330, 420)))
if xem and L: cv2.imwrite(xem, np.hstack(L))
