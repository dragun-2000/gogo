# Cho tranh chuyển động: máy quay lướt trong tranh có độ sâu, mây trôi, thác đổ, mặt nước gợn, cánh hoa và bụi nắng bay.
#   python tools/film/picture.py THƯ_MỤC_RA [--doc] [--xem] [cảnh,cảnh]      (cần biến FFMPEG, numpy, opencv)
# Từng cảnh khai trong pictures.json; tranh ở pictures/. --xem: chỉ ghi ba ảnh đầu, giữa, cuối.
import json, math, os, subprocess, sys
import cv2
import numpy as np

O = os.path.dirname(os.path.abspath(__file__))
FPS, DOC, XEM = 24, '--doc' in sys.argv, '--xem' in sys.argv
W, H = (1080, 1920) if DOC else (1920, 804)
A = [a for a in sys.argv[1:] if not a.startswith('--')]
RA, CHON = A[0], A[1].split(',') if len(A) > 1 else None
CAU = json.load(open(f'{O}/pictures.json', encoding='utf8'))
em = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))


def doc_anh(ten, xam=False):
    a = cv2.imdecode(np.fromfile(f'{O}/pictures/{ten}', np.uint8), cv2.IMREAD_COLOR)
    return a[..., 0].astype(np.float32) / 255 if xam else a.astype(np.float32) / 255


def phu(a, rong, cao):  # phóng cho phủ kín khung, giữ tỉ lệ, cắt giữa
    h, w = a.shape[:2]
    k = max(rong / w, cao / h)
    b = cv2.resize(a, (math.ceil(w * k), math.ceil(h * k)), interpolation=cv2.INTER_CUBIC)
    y, x = (b.shape[0] - cao) // 2, (b.shape[1] - rong) // 2
    return b[y:y + cao, x:x + rong]


class Canh:
    def __init__(s, c):
        s.c, le = c, 1.12  # le: phần dư quanh khung để máy đi mà không lộ mép
        s.w, s.h = int(W * le), int(H * le)
        a0 = doc_anh(c['tranh'])
        s.co = a0.shape[:2]
        a = phu(a0, s.w, s.h)
        td, bh = c.get('sac', [1, 1])  # tương phản, đậm màu
        xam = a.mean(2, keepdims=True)
        a = np.clip((xam + (a - xam) * bh - .45) * td + .45, 0, 1)
        if c.get('xanhTroi'):  # trời phía trên ngả xanh, chân trời giữ ấm: [mạnh, hết ở cao 0..1]
            k = (em(1 - np.linspace(0, 1, s.h) / c['xanhTroi'][1]) * c['xanhTroi'][0])[:, None, None].astype(np.float32)
            a = a * (1 - k) + a * np.array([1.08, .81, .63], np.float32) * k
        s.nen = np.clip(a + (a - cv2.GaussianBlur(a, (0, 0), 1.6)) * .35, 0, 1)  # bù độ nét khi phóng to
        s.Y, s.X = np.mgrid[0:H, 0:W].astype(np.float32)
        s.X0, s.Y0 = s.X + (s.w - W) / 2, s.Y + (s.h - H) / 2
        gan = lambda k: phu(doc_anh(c[k], True), s.w, s.h) if c.get(k) else None
        s.sau = gan('sau')  # 1 gần, 0 xa
        if s.sau is None:
            s.sau = np.linspace(.15, .6, s.h, dtype=np.float32)[:, None].repeat(s.w, 1)
        if c.get('mem'):  # đồ vật cạnh gọn (chiêng, cột nhà): làm mượt độ sâu cho khỏi méo
            s.sau = cv2.GaussianBlur(s.sau, (0, 0), c['mem'] * s.w)
        # nơi mây trôi: [{tep: ảnh mặt nạ | hinh: đa giác 0..1 trên tranh, mo: độ nhòe, huong: [ngang, dọc] điểm ảnh mỗi giây}]
        s.troi = [(phu(doc_anh(q['tep'], True), s.w, s.h) if 'tep' in q else s.hinh(a0, q['hinh'], q.get('mo', .01)), q['huong']) for q in c.get('troi', [])]
        r = np.random.default_rng(c.get('hat', 5))
        s.canh = r.random((c.get('hoa', 0), 6))
        s.bui = r.random((c.get('bui', 0), 6))
        s.tia0, s.tia1 = r.random(120), r.random(200)
        s.qua = r.random((c.get('con', 0), 6))
        s.chim = r.random((c.get('chim', 0), 4))
        s.suong = None
        if c.get('suong'):  # [đậm, giữa ở cao 0..1, dày]
            q = sum(cv2.resize(np.pad(z := r.random((n, n)).astype(np.float32), ((0, 1), (0, 1)), 'wrap'), (1024, 1024), interpolation=cv2.INTER_CUBIC) * a for n, a in [(4, .5), (9, .28), (19, .15), (41, .07)])
            s.suong = (q - q.min()) / (q.max() - q.min())
        s.dung_nuoc(a, r)
        s.dung_dem(a, r)
        s.nhieu = [r.normal(0, 1, (H // 2, W // 2)).astype(np.float32) for _ in range(6)]

    def tren_tranh(s, P):  # điểm 0..1 trên tranh gốc -> điểm ảnh trên tấm đã phóng cho phủ khung
        (h, w), k = s.co, max(s.w / s.co[1], s.h / s.co[0])
        return np.float32([[x * w * k - (math.ceil(w * k) - s.w) // 2, y * h * k - (math.ceil(h * k) - s.h) // 2] for x, y in P])

    def dung_nuoc(s, a, r):
        # thac: [[mép trên, chân]] mỗi bậc là hai đường gấp khúc từ trái sang phải; mat: đa giác mặt nước nằm ngang.
        # Tranh đứng yên, chỉ vệt sáng tối của nước chạy qua, nên không có hai lớp hình đè nhau.
        c, s.thac, s.mat = s.c, None, None
        if not c.get('thac') and not c.get('mat'):
            return
        b, g, d = a[..., 0], a[..., 1], a[..., 2]
        la = cv2.GaussianBlur(np.clip((g - np.maximum(b, d * .96) - .015) * 14, 0, 1), (0, 0), 2)  # lá cây: không cho nước chảy qua
        Y, X = np.mgrid[0:s.h, 0:s.w].astype(np.float32)
        if c.get('thac'):
            m, U, V, chan = np.zeros((s.h, s.w), np.float32), np.zeros((s.h, s.w), np.float32), np.zeros((s.h, s.w), np.float32), np.zeros((s.h, s.w), np.float32)
            for i, (tren, duoi) in enumerate(c['thac']):
                A, B = s.tren_tranh(tren), s.tren_tranh(duoi)
                x = np.arange(s.w)
                ya = np.interp(x, A[:, 0], A[:, 1]).astype(np.float32)
                cheo = len(A) == len(B)  # hai đường cùng số điểm: nước rơi chéo từ điểm này sang điểm kia
                yb = np.interp(x, A[:, 0] if cheo else B[:, 0], B[:, 1]).astype(np.float32)
                lech = np.interp(x, A[:, 0], B[:, 0] - A[:, 0]).astype(np.float32) if cheo else 0 * ya
                cao = max(8., float(np.median((yb - ya)[int(max(A[0, 0], 0)):int(min(A[-1, 0], s.w - 1))])))
                v = (Y - ya) / np.maximum(yb - ya, 1)
                Xg = X - np.clip(v, 0, 1.2) * lech  # chỗ giọt nước rời mép
                x0, x1 = (A[0, 0], A[-1, 0]) if cheo else (max(A[0, 0], B[0, 0]), min(A[-1, 0], B[-1, 0]))
                x0, x1, ria = -99 if x0 <= 1 else x0, s.w + 99 if x1 >= s.w - 2 else x1, max(4., cao * .10)
                trong = np.clip(v * cao / 5 + .3, 0, 1) * np.clip((1.04 - v) * 9, 0, 1) * np.clip((Xg - x0) / ria, 0, 1) * np.clip((x1 - Xg) / ria, 0, 1)
                hon = trong > m
                m = np.maximum(m, trong)
                tl = np.clip(cao / 105, .34, 1.5)  # bậc xa: vệt nước nhỏ lại
                U = np.where(hon, Xg / tl + i * 331, U)
                V = np.where(hon, np.sqrt(np.clip(v, 0, 1.1) + .02), V)  # rơi nhanh dần: quãng đường theo bình phương thời gian
                chan = np.maximum(chan, np.exp(-((v - .97) * cao / (cao * .13 + 3)) ** 2) * np.clip((Xg - x0) / ria, 0, 1) * np.clip((x1 - Xg) / ria, 0, 1))
            if c.get('loc'):  # tranh có đá xen giữa: chỉ chỗ nào đã trắng nước mới chảy
                m = m * np.clip((cv2.GaussianBlur(a.min(2), (0, 0), 4) - c['loc']) * 7, 0, 1)
            s.thac = [m * (1 - la), U.astype(np.float32), V.astype(np.float32), cv2.GaussianBlur(chan * (1 - la * .7), (0, 0), 3).astype(np.float32)]
            muot = cv2.blur(cv2.GaussianBlur(s.nen, (0, 0), .8), (1, 31))  # bớt vệt nước vẽ cứng trong tranh, nhường chỗ cho vệt chạy
            k = (s.thac[0] * .55)[..., None]
            s.nen = s.nen * (1 - k) + muot * k
        if c.get('mat'):
            m = np.zeros((s.h, s.w), np.float32)
            for p in c['mat']:
                cv2.fillPoly(m, [np.int32(s.tren_tranh(p))], 1)
            m = cv2.GaussianBlur(cv2.erode(m, np.ones((7, 7))), (0, 0), 5) * (1 - la) * (1 - cv2.GaussianBlur(np.clip((d - b - .10) * 8, 0, 1), (0, 0), 2))  # chừa cọc tre, gỗ
            if s.thac is not None:
                m = m * (1 - np.clip(s.thac[0] * 1.5, 0, 1))
            cr = c.get('chanTroi', .45) * s.h  # càng gần chân trời gợn càng dày, nhỏ
            xa = np.clip((Y - cr) / s.h, .03, 1)
            doc = -np.cumsum(np.minimum(60 / xa[:, :1] ** 2 / s.h, .16), 0) * np.ones((1, s.w))  # gợn xa không nhỏ hơn vài điểm ảnh, kẻo thành vạch ngang
            s.mat = [m, ((X - s.w / 2) / np.maximum(xa, .16) * .22).astype(np.float32), doc.astype(np.float32), xa.astype(np.float32)]
        # nền vệt nước rơi: mảnh theo ngang, dài theo dọc; và nền gợn: tròn
        def nen(n, sx, sy):
            q = r.normal(0, 1, (n, n)).astype(np.float32)
            q = np.tile(q, (3, 3))[n // 2:n // 2 + 2 * n, n // 2:n // 2 + 2 * n]
            q = cv2.GaussianBlur(q, (0, 0), sigmaX=sx, sigmaY=sy)[n // 2:n // 2 + n, n // 2:n // 2 + n]
            q = (q - q.mean()) / q.std()
            return np.pad(q, ((0, 1), (0, 1)), 'wrap')
        s.mauNuoc = np.array([1.05, .80, .62] if c.get('dem') else [.98, .97, .94], np.float32)
        s.vet = nen(1024, 1.5, 20) * .62 + nen(1024, 5, 42) * .6 + nen(1024, .9, 9) * .25
        s.song = nen(1024, 9, 6) * .7 + nen(1024, 3.5, 2.5) * .45

    lay_vet = staticmethod(lambda a, x, y: cv2.remap(a, np.mod(x, 1024).astype(np.float32), np.mod(y, 1024).astype(np.float32), cv2.INTER_LINEAR))

    def gon(s, px, py, t):  # mặt nước lung linh: bóng soi lay nhẹ vài điểm ảnh
        m, u, v, xa = [cv2.remap(q, px, py, cv2.INTER_LINEAR) for q in s.mat]
        n = s.lay_vet(s.song, u + t * 16, v * 8 + t * 38) - s.lay_vet(s.song, u * 1.3 - t * 13 + 400, v * 9.7 + t * 24)
        s.n_mat = m, n
        bien = np.clip(m * 2 - 1, 0, 1) * np.clip(xa * 3, .3, 1)
        return (px + n * bien * 1.6).astype(np.float32), (py + n * bien * 1.1).astype(np.float32)

    def nuoc_chay(s, ra, px, py, t):
        sang = s.c.get('sangNuoc', 1)
        if s.mat is not None:
            m, n = s.n_mat
            ra = ra * (1 + (m * n * .045))[..., None] + (m * np.clip(n - 1.7, 0, 1) * .16 * sang)[..., None] * np.array([1, .98, .92], np.float32)
        if s.thac is not None:
            m, u, v, chan = [cv2.remap(q, px, py, cv2.INTER_LINEAR) for q in s.thac]
            n = s.lay_vet(s.vet, u, (v - t / 1.25) * 300) * .75 + s.lay_vet(s.vet, u * .8 + 517, (v - t / 1.02) * 300 + 211) * .55
            do = ra.mean(2)
            ra = ra * (1 + m * np.clip(n, -1.6, 1.6) * .17)[..., None]
            bot = m * np.clip(n - .35, 0, 1.6) * (.07 + .26 * np.clip(do * 1.3, 0, 1)) * (.65 + .5 * v)
            ra = ra * (1 - bot[..., None]) + s.mauNuoc * sang * bot[..., None]
            k = s.lay_vet(s.song, px * 1.1 + t * 9, py * 1.5 + t * 46) * .5 + s.lay_vet(s.song, px * .7 - t * 13 + 300, py * .9 + t * 30) * .5  # hơi nước bốc ở chân thác
            hoi = (chan * np.clip(.42 + .30 * k, 0, .85))[..., None]
            ra = ra * (1 - hoi) + s.mauNuoc * sang * hoi
        return ra

    def dung_dem(s, a, r):  # dem: tranh ban ngày đổi sang đêm trăng, trời đầy sao
        s.sao = None
        if not s.c.get('dem'):
            return
        nen = s.nen
        muot = cv2.GaussianBlur(a, (0, 0), 1)
        cao = np.linspace(0, 1, s.h, dtype=np.float32)[:, None] < s.c['dem'].get('chan', .4)  # trời: phần xanh sáng nằm trên đường chân trời này
        troi = np.clip((muot[..., 0] - muot[..., 2] * 1.03) * 12, 0, 1) * np.clip((muot[..., 0] - .42) * 9, 0, 1) * cao
        if s.c['dem'].get('hinh'):  # trời mây xám: khoanh tay rồi lấy phần sáng
            troi = s.hinh(np.zeros((*s.co, 1)), s.c['dem']['hinh'], .004) * np.clip((muot.min(2) - .36) * 9, 0, 1)
        troi = cv2.GaussianBlur(cv2.dilate(troi, np.ones((5, 5))), (0, 0), 1.2)[..., None]
        xam = nen.mean(2, keepdims=True)
        toi = (nen * .45 + xam * .55) ** 1.45 * np.array([.92, .60, .40], np.float32) * s.c['dem'].get('sang', 1.15)
        doc = np.linspace(0, 1, s.h, dtype=np.float32)[:, None, None]
        nenTroi = np.array([.20, .085, .04], np.float32) * (1 - doc) + np.array([.50, .27, .15], np.float32) * doc * 1.3
        sao = np.zeros((s.h, s.w), np.float32)
        for x, y, z, _ in r.random((420, 4)):
            cv2.circle(sao, (int(x * s.w * 16), int(y * s.h * .6 * 16)), int((.7 + 1.5 * z ** 6) * 16), float(.25 + .75 * z ** 2), -1, cv2.LINE_AA, 4)
        s.nen = (toi * (1 - troi) + nenTroi * troi).astype(np.float32)
        s.sao = cv2.GaussianBlur(sao, (0, 0), .7) * troi[..., 0]
        s.lap = r.random((8, 8)).astype(np.float32)

    def ra_man(s, P, u):  # điểm 0..1 trên tranh -> chỗ của nó trên màn hình lúc này
        x, y, z = s.may(u)
        cx, cy = s.w * s.c.get('tam', [.5, .5])[0], s.h * s.c.get('tam', [.5, .5])[1]
        qx, qy = s.tren_tranh([P])[0]
        g = float(s.sau[int(np.clip(qy, 0, s.h - 1)), int(np.clip(qx, 0, s.w - 1))])
        k = 1 + (z - 1) * (.35 + 1.3 * g)
        return cx + (qx - cx - x * W * (g - .3)) * k - (s.w - W) / 2, cy + (qy - cy - y * W * (g - .3)) * k - (s.h - H) / 2

    def ve_tien(s, ra, t):  # chín nàng tiên là chín đốm sáng kéo đuôi; 'buoc': chín chỗ đặt chân trên tranh
        MAU = [(.62, .88, 1.), (1., .86, .66), (.86, .74, 1.), (.80, 1., .80), (.76, .94, 1.), (1., .80, .76), (.66, .84, 1.), (.94, 1., .74), (.92, .82, 1.)]
        q, u = s.c['tien'], t / s.c['dai']
        S, B = (H / 804 if not DOC else 1.45), [s.ra_man(p, u) for p in q['buoc']]
        nho = 2
        L = np.zeros((H // nho, W // nho, 3), np.float32)
        def cho(i, tt):
            bx, by = B[i]
            if q['kieu'] == 'xuong':  # từ trời cao lượn xuống
                k, g = float(em((tt - .3 - i * .2) / 7.6)), i * .698 + tt * .85
                R = W * (.20 if not DOC else .30) * (1 - k) + W * .03
                x0, y0 = W * q['tu'][0], H * q['tu'][1]
                return x0 + (bx - x0) * k + math.cos(g) * R, y0 + (by - 26 * S - y0) * k ** 1.25 + math.sin(g) * R * .32, float(em((tt - i * .18) / 1.2))
            c0, g = .7 + i * .62, i * .7 + tt * 1.3
            k, bay = float(em((tt - c0 + 1.6) / 1.6)), float(em((tt - 8 - i * .1) / 2.9))
            R = W * (.10 * (1 - k) + .05 * bay)
            return bx + math.cos(g) * R, by - 12 * S - H * .22 * (1 - k) - H * 1.1 * bay * bay + math.sin(g) * R * .35, 1 - float(em((tt - 10) / 1))
        yy, xx = np.mgrid[0:H // nho, 0:W // nho].astype(np.float32)
        if q['kieu'] == 'dau':  # dấu chân sáng: soi lên mặt nước quanh đó, dẹt theo phối cảnh
            for i in range(9):
                v = t - (.7 + i * .62)
                if v < 0:
                    continue
                r = (24 + 105 * float(em(v / 1.6))) * S * (1.15 - .085 * i) / nho
                d2 = ((xx - B[i][0] / nho) / r) ** 2 + ((yy - B[i][1] / nho) / (r * .34)) ** 2
                a = min(1, v * 3) * (.62 + .5 * math.exp(-v * .9)) * (1 + .08 * math.sin(t * 2.3 + i))
                s_ = cv2.resize(np.exp(-d2 * 1.1), (W, H), interpolation=cv2.INTER_LINEAR)[..., None] * a
                loi = cv2.resize(np.exp(-d2 * 14), (W, H), interpolation=cv2.INTER_LINEAR)[..., None] * a
                mau = np.array(MAU[i], np.float32)
                ra = ra * (1 + s_ * mau * 2.4) + s_ * mau * .10 + loi * mau * .55
        for i in range(9):
            truoc = None
            for j in range(46, -1, -1):
                x, y, a = cho(i, t - j * .035)
                k, d = 1 - j / 47, (int(x / nho * 16), int(y / nho * 16))
                if a > .01 and truoc:
                    cv2.line(L, truoc, d, tuple(float(z * a * (.05 + .95 * k ** 2.4)) for z in MAU[i]), max(1, round((.6 + 3.2 * k ** 2) * S / nho * 1.6)), cv2.LINE_AA, 4)
                truoc = d
            if a > .01:
                cv2.circle(L, truoc, int(5.5 * S / nho * 16), tuple(float(a * (z + 1) * .9) for z in MAU[i]), -1, cv2.LINE_AA, 4)
        Q = cv2.GaussianBlur(L, (0, 0), 1.0) * 1.2 + cv2.GaussianBlur(L, (0, 0), 6 * S) * 2.6 + cv2.GaussianBlur(L, (0, 0), 24 * S) * 7
        Q = cv2.resize(Q, (W, H), interpolation=cv2.INTER_LINEAR)
        return 1 - (1 - np.clip(ra, 0, 1)) * np.exp(-Q)

    @staticmethod
    def hinh(a, L, mo):
        h, w = a.shape[:2]
        m = np.zeros((h, w), np.float32)
        for p in (L if isinstance(L[0][0], list) else [L]):
            cv2.fillPoly(m, [np.int32([[x * w, y * h] for x, y in p])], 1)
        return phu(cv2.GaussianBlur(m, (0, 0), max(1, mo * w)), int(W * 1.12), int(H * 1.12))

    def ve_qua(s, ra, t):  # quả còn thổ cẩm tung qua khung hình, tua dải năm màu bay theo
        MAU = [(.16, .16, .82), (.85, .45, .12), (.20, .72, .95), (.30, .62, .16), (.62, .30, .90)]
        S = (H / 804 if not DOC else 1.35)
        for i, (a, b, d, e, f, g) in enumerate(s.qua):
            T0, bay = i * s.c['dai'] / len(s.qua) - .6, 1.7 + .5 * e
            u = (t - T0) / bay
            if not -.05 < u < 1.05:
                continue
            huong = 1 if i % 2 else -1
            P = lambda v: np.array([W * (.5 + huong * (v - .5) * (.75 + .3 * a)), H * (s.c.get('conCao', .4) - (1.1 + .4 * b) * v * (1 - v) * (.95 if not DOC else .8))])
            r = (13 + 17 * d) * S
            lop = np.zeros((H, W, 4), np.float32)
            p, q = P(u), P(u - .02)
            v = (p - q) / (np.hypot(*(p - q)) + 1e-6)
            n = np.array([-v[1], v[0]])
            for k in range(5):  # dải lụa
                L = [p - v * r * .8 + n * (k - 2) * r * .20]
                for j in range(1, 15):
                    L.append(P(u - .012 * j) - v * r + n * ((k - 2) * r * (.2 + .035 * j) + math.sin(t * 15 + j * .55 + k * 1.3) * r * .05 * j))
                for j in range(14):
                    cv2.line(lop, tuple(np.int32(L[j] * 16)), tuple(np.int32(L[j + 1] * 16)), (*MAU[k], 1), max(1, int(r * .24 * (1 - j / 19))), cv2.LINE_AA, 4)
            goc = t * 260 * huong
            for k in range(8):
                cv2.ellipse(lop, tuple(np.int32(p * 16)), (int(r * 16),) * 2, goc, k * 45, k * 45 + 46, (*MAU[k % 5], 1), -1, cv2.LINE_AA, 4)
            cv2.circle(lop, tuple(np.int32(p * 16)), int(r * .34 * 16), (.55, .85, .98, 1), -1, cv2.LINE_AA, 4)
            y0, y1, x0, x1 = [int(np.clip(z, 0, m)) for z, m in ((p[1] - r, H), (p[1] + r, H), (p[0] - r, W), (p[0] + r, W))]
            if y1 > y0 and x1 > x0:  # khối tròn: sáng phía trên, tối phía dưới
                yy, xx = np.mgrid[y0:y1, x0:x1]
                sg = np.clip(1.12 - .55 * np.hypot((xx - p[0]) / r + .35, (yy - p[1]) / r + .45), .3, 1.15).astype(np.float32)
                lop[y0:y1, x0:x1, :3] *= sg[..., None]
            lop = cv2.GaussianBlur(lop, (0, 0), .9 + 1.6 * abs(d - .5))
            ra = ra * (1 - lop[..., 3:]) + lop[..., :3] * (.92 if d < .5 else 1)
        return ra

    def may(s, u):  # đường máy: [ngang, dọc (phần bề ngang), phóng]
        a, b = s.c.get('may', [[-.012, 0, 1.0], [.012, 0, 1.05]])
        v = u + (em(u) - u) * .5
        return [p + (q - p) * v for p, q in zip(a, b)]

    def tim(s, d, u, mx, my):  # điểm trên tranh ứng với từng điểm của khung hình
        x, y, z = s.may(u)
        cx, cy = s.w * s.c.get('tam', [.5, .5])[0], s.h * s.c.get('tam', [.5, .5])[1]
        px, py = s.X0, s.Y0
        for _ in range(4):
            g = cv2.remap(d, px, py, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            k = 1 + (z - 1) * (.35 + 1.3 * g)
            px = (cx + (s.X0 - cx) / k + x * W * (g - .3) + mx).astype(np.float32)
            py = (cy + (s.Y0 - cy) / k + y * W * (g - .3) + my).astype(np.float32)
        return px, py

    def ve(s, t):
        c, dai = s.c, s.c['dai']
        u, mx, my = t / dai, 0, 0
        lay_ = lambda a, x, y: cv2.remap(a, x, y, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        px, py = s.tim(s.sau, u, 0, 0)
        hau = s.nen
        gx, gy = s.gon(px, py, t) if s.mat is not None else (px, py)
        ra = lay_(hau, gx, gy)
        if s.thac is not None or s.mat is not None:
            ra = s.nuoc_chay(ra, px, py, t)
        for mat, (vx, vy) in s.troi:  # trôi: hai pha chồng mờ nối nhau nên không bao giờ giật
            q = np.clip(cv2.remap(mat, px, py, cv2.INTER_LINEAR), 0, 1)
            T, tong = 2.8, 0
            for k in (0, .5):
                f = (t / T + k) % 1
                tong = tong + lay_(hau, px - vx * T * (f - .5) * q, py - vy * T * (f - .5) * q) * (1 - abs(2 * f - 1))
            m = np.minimum(q * 3, 1)[..., None]
            ra = ra * (1 - m) + tong * m
        if s.suong is not None:  # sương mỏng trôi trong thung lũng, hai lớp nhanh chậm khác nhau
            g = cv2.remap(s.sau, px, py, cv2.INTER_LINEAR)
            vung = np.exp(-((py / s.h - c['suong'][1]) / c['suong'][2]) ** 2) * np.clip(1.25 - g, 0, 1)
            m = sum(cv2.remap(s.suong, (px * k + t * v * 40) % 1023, (py * 2.2 * k + i * 300) % 1023, cv2.INTER_LINEAR) for i, (k, v) in enumerate([(.55, .5), (.9, .9)]))
            m = (np.clip(m - .75, 0, 1) * vung * c['suong'][0])[..., None]
            ra = ra * (1 - m) + np.array(c.get('suongMau', [.80, .88, .98]), np.float32) * m
        if s.sao is not None:
            sao = cv2.remap(s.sao, px, py, cv2.INTER_LINEAR)
            ra = ra + (sao * (.75 + .25 * np.sin(s.X * .07 + s.Y * .11 + t * 2.6)))[..., None] * np.array([1., .95, .88], np.float32)
        if c.get('tien'):
            ra = s.ve_tien(ra, t)
        if len(s.qua):
            ra = s.ve_qua(ra, t)
        s.hat_bay(ra, t)
        if c.get('nang'):  # quầng nắng thở nhẹ từ góc [x, y], mạnh
            x, y, k = c['nang']
            r = np.hypot((s.X / W - x) * W / H, s.Y / H - y)
            g = np.exp(-(r / .75) ** 2) * k * (1 + .12 * math.sin(t * .9))
            if c.get('tia'):  # tia nắng xòe từ mặt trời
                goc = np.arctan2(s.Y / H - y, (s.X / W - x) * W / H)
                tia = np.interp(goc * 14 + 60, np.arange(120), s.tia0 + 0) * .6 + np.interp(goc * 31 + 50 + t * .22, np.arange(200), s.tia1) * .4
                g = g + np.clip(tia - .42, 0, 1) * np.exp(-r * 1.15) * np.clip(r * 5, 0, 1) * c['tia']
            g = g.astype(np.float32)
            ra = 1 - (1 - np.clip(ra, 0, 1)) * (1 - g[..., None] * np.array([.42, .72, 1.], np.float32))
        n = cv2.resize(s.nhieu[int(t * FPS) % 6], (W, H)) * .006
        return np.clip(ra + n[..., None], 0, 1)

    def hat_bay(s, ra, t):
        L = np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32)
        S = H / 804 if not DOC else 1.4
        for a, b, d, e, f, g in s.canh:  # cánh hoa: to thì ở gần, mờ hơn
            r = (3 + 10 * d ** 3) * S
            x = ((a + t * (.02 + .05 * d)) % 1.1 - .05) * W + math.sin(t * (1 + e) + f * 6) * 22 * S
            y = ((b + t * (.05 + .09 * d)) % 1.15 - .08) * H
            goc, det = (t * (60 + 120 * e) + f * 360) % 360, .35 + .6 * abs(math.sin(t * (1.3 + g) + f * 6))
            mau = [(.80, .70, 1.), (.95, .92, 1.), (.66, .58, .98)][int(g * 3)] if s.c.get('hoaMau', 'hong') == 'hong' else [(.35, .72, 1.), (.55, .85, 1.), (.85, .95, 1.)][int(g * 3)]
            cv2.ellipse(L[1], (int(x * 16), int(y * 16)), (int(r * 16), int(r * det * .62 * 16)), goc, 0, 360, .92, -1, cv2.LINE_AA, 4)
            cv2.ellipse(L[0], (int(x * 16), int(y * 16)), (int((r + 3) * 16), int((r * det * .62 + 3) * 16)), goc, 0, 360, mau, -1, cv2.LINE_AA, 4)
        if len(s.canh):
            al = cv2.GaussianBlur(L[1], (0, 0), 1.1)[..., None]
            ra *= 1 - al
            ra += L[0] * al
        for i, (a, b, d, e) in enumerate(s.chim):  # đàn cò trắng bay hàng chữ V
            (x0, y0), (x1, y1) = s.c['chimDuong']
            u, h = t / s.c['dai'], (i + 1) // 2
            r = (5 + 1.5 * e) * S * s.c.get('chimTo', 1)
            x = (x0 + (x1 - x0) * u) * W - np.sign(x1 - x0) * h * 3.1 * r + a * r
            y = (y0 + (y1 - y0) * u) * H + (h * 1.35 * r if i % 2 else -h * 1.15 * r) + b * r
            v = math.sin(t * 8 + a * 6) * .55
            for q in (-1, 1):
                L = np.array([[x, y], [x + q * r * .62, y - r * (.32 + v * .45)], [x + q * r * 1.35, y - r * v * .9]])
                cv2.polylines(ra, [np.int32(L * 16)], False, (.97, .98, 1.), max(1, int(r * .22)), cv2.LINE_AA, 4)
        if len(s.bui):  # bụi nắng: đốm sáng nhòe
            B = np.zeros((H // 2, W // 2), np.float32)
            for a, b, d, e, f, g in s.bui:
                x, y = ((a + t * .008 * (1 + d)) % 1) * W / 2, ((b - t * .012 * (1 + e)) % 1) * H / 2
                cv2.circle(B, (int(x * 16), int(y * 16)), int((1 + 5 * d ** 4) * S * 16), float((.25 + .75 * abs(math.sin(t * (.6 + g) + f * 6))) * (.5 if d > .8 else .8)), -1, cv2.LINE_AA, 4)
            B = cv2.resize(cv2.GaussianBlur(B, (0, 0), 1.2), (W, H))[..., None]
            ra += B * np.array([.45, .75, 1.], np.float32) * .5


def phim(c):  # một cảnh, hoặc nhiều đoạn nối nhau bằng chuyển mờ nhanh ('doan')
    L, t0 = [], 0
    for d in c.get('doan', [c]):
        L.append((t0, Canh(d)))
        t0 += d['dai']

    def ve(t):
        i = max(k for k, (a, _) in enumerate(L) if a <= t + 1e-6)
        a, s = L[i]
        ra = s.ve(t - a)
        if i and t - a < .16:
            b, truoc = L[i - 1]
            k = (t - a) / .16
            ra = ra * k + truoc.ve(t - b) * (1 - k)
        return ra
    return ve


for ten, ca in CAU.items():
    if CHON and ten not in CHON:
        continue
    c = {**ca, **ca.get('doc' if DOC else 'ngang', {})}
    if 'tranh' not in c and 'doan' not in c:
        continue
    ve, dai = phim(c), c['dai']
    os.makedirs(RA, exist_ok=True)
    if XEM:
        for k in (0, .5, 1):
            cv2.imencode('.jpg', (ve(dai * k) * 255).astype(np.uint8), [1, 92])[1].tofile(f'{RA}/{ten}_{int(k * 10)}.jpg')
    else:
        f = subprocess.Popen([os.environ['FFMPEG'], '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264',
                              '-preset', 'veryfast', '-crf', '11', '-pix_fmt', 'yuv444p', f'{RA}/{ten}.mp4'], stdin=subprocess.PIPE)
        for i in range(round(dai * FPS)):
            f.stdin.write((ve(i / FPS) * 255).astype(np.uint8).tobytes())
        f.stdin.close()
        f.wait()
    print(ten, flush=True)
