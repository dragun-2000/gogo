# Dựng trailer dọc 1080x1920, khoảng một phút: cắt cảnh theo nhịp trống của bài hát, chữ lớn, tiếng động tự tạo.
#   python tools/film/trailer.py THƯ_MỤC_CẢNH BÀI_HÁT.mp3 RA.mp4 [--xem=giây,giây]     (cần biến FFMPEG, numpy, opencv, Pillow, scipy)
# Bài hát: "The Old Ways Know" của MoonpetalMedia, pixabay.com/music/orchestral-the-old-ways-know-cinematic-celtic-folk-song-560844/
# (Pixabay Content License: dùng miễn phí trong phim; không được phát tán riêng tệp nhạc nên tệp nhạc không lên git).
# --xem: chỉ ghi các khung ở những giây đó thành RA-<giây>.jpg.
import math, os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FF, FPS, W, H, DAI_DEN = os.environ['FFMPEG'], 24, 1080, 1920, 96
P = .6282  # một phách của bài hát
em = lambda x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, x)))

# ---- đoạn nhạc: (phách bắt đầu trong phim, giây bắt đầu trong bài, giây kết thúc, vào êm, ra êm)
NHAC = [(0, 41.3, 49.9, .5, .5), (14, 238.05, 260.66, .01, .03), (50, 285.78, 300.86, .03, .05), (75, 301.9, 315., .05, 3.)]
HET = 75 * P + 13.1

# ---- cảnh: (số phách, tên, giây đầu, giây cuối trong cảnh gốc, [phóng đầu, phóng cuối], [tâm x, tâm y], kiểu)
# kiểu: f chớp trắng, r rung mạnh, n nghiêng, v vụt ngang, g mờ tỏa từ tâm
C = [
    (4, 'nui', 0, 6, [1.0, 1.16], [.5, .4], 'vao'), (3, 'song', 0, 5, [1.22, 1.04], [.5, .5], ''),
    (4, 'tienxuong', 1.8, 7.6, [1.05, 1.32], [.5, .42], ''), (2, 'dauchan', 5.6, 10.3, [1.1, 1.5], [.5, .5], 'r'), (1, None, 0, 0, [1, 1], [.5, .5], ''),
    (4, 'thac', .3, 4.6, [1.42, 1.0], [.5, .42], 'fr'), (2, 'nuoc', .3, 3.3, [1.0, 1.2], [.5, .6], 'v'),
    (1, 'guong', .5, 2.5, [1.18, 1.3], [.5, .3], 'n'), (1, 'cau', 1, 3, [1.3, 1.12], [.45, .5], 'n'), (1, 'thac', 6, 8, [1.75, 1.95], [.5, .55], 'r'), (1, 'nuoc', 3, 5, [1.9, 1.65], [.35, .75], 'r'),
    (2, 'nhasan', .5, 4.5, [1.3, 1.08], [.5, .45], 'fg'), (2, 'bannha', .3, 4.3, [1.02, 1.24], [.5, .6], 'v'), (1, 'cong', .2, 2, [1.75, 1.55], [.5, .52], 'fr'), (1, 'cong', 2.5, 4.5, [1.1, 1.25], [.5, .5], 'rn'),
    (2, 'det', .3, 4, [1.35, 1.1], [.45, .5], 'v'), (2, 'mamcom', .2, 4, [1.5, 1.12], [.5, .45], 'g'), (1, 'chosap', .3, 2.5, [1.15, 1.4], [.5, .5], 'n'), (3, 'con', 2.1, 4.2, [1.25, 1.75], [.36, .36], ''),
    (2, 'ban', 0, 4.4, [1.0, 1.25], [.5, .6], 'f'), (2, 'troixuong', .2, 2.95, [1.0, 1.1], [.5, .5], 'g'), (3, 'pho', 0, 2.95, [1.0, 1.0], [.5, .5], 'g'), (3, 'nga', .2, 5.3, [1.0, 1.12], [.55, .4], 'fr'),
    (2, 'cho', .2, 4, [1.3, 1.08], [.35, .42], 'v'), (2, 'vuon', .2, 5, [1.05, 1.32], [.45, .6], 'v'), (2, 'nhatho', .2, 4, [1.32, 1.04], [.5, .35], 'v'), (2, 'benxe', .2, 4, [1.06, 1.25], [.5, .42], 'v'),
    (1, 'vuoncong', .3, 3.5, [1.05, 1.4], [.5, .45], 'g'), (1, 'vuonhoa', .5, 3.5, [1.4, 1.2], [.55, .5], 'n'),
    (1, 'tieuhoc', .3, 3, [1.3, 1.15], [.5, .45], 'f'), (1, 'truong', .3, 3, [1.15, 1.3], [.45, .45], 'n'), (1, 'thcs', .3, 3, [1.35, 1.2], [.5, .45], 'n'),
    (1, 'benhvien', .3, 3, [1.0, 1.05], [.5, .45], 'f'), (1, 'yte', .3, 3, [1.35, 1.2], [.55, .4], 'n'), (1, 'phongkham', .3, 3, [1.05, 1.18], [.45, .5], 'n'),
    (1, 'nvh', .3, 3, [1.4, 1.25], [.5, .45], 'f'), (1, 'thachlam', .3, 3, [1.15, 1.3], [.55, .42], 'n'), (2, 'uyban', .3, 5, [1.4, 1.05], [.5, .42], 'fr')]
DON = ['thac', 'cong', 'mamcom', 'con', 'guong', 'det', 'nga', 'bannha', 'nuoc', 'vuonhoa', 'chosap', 'troixuong']
C += [(.5, n, [1.5, 1, 2.6, 2.9][i % 4] if n != 'troixuong' else 1.5, ([1.5, 1, 2.6, 2.9][i % 4] if n != 'troixuong' else 1.5) + .8, [1.25 + .02 * i, 1.42 + .02 * i], [.36, .36] if n == 'con' else [.5, .45], 'r' if i % 2 else 'fr') for i, n in enumerate(DON)]
C += [(1, None, 0, 0, [1, 1], [.5, .5], ''), (None, 'ket', .5, 13.4, [1.0, 1.14], [.5, .4], 'den')]
L, t = [], 0
for c in C:
    d = HET - t if c[0] is None else c[0] * P
    L.append((round(t * FPS), round((t + d) * FPS), *c[1:]))
    t += d
N = L[-1][1]

# ---- chữ: (phách vào, phách ra, kiểu, dòng chính, dòng phụ)
b = lambda q: q * P
K0 = 75 * P
CHU = [(.8, 3.8, 'ke', 'Có một miền đất…', ''), (4.2, 6.8, 'ke', 'mây ngủ trên vai núi', ''), (7.4, 12.6, 'ke', 'Chín nàng tiên xuống trần', ''),
       (14.2, 18, 'to', 'THÁC|MÂY', 'Chín bậc tình yêu'), (24, 30, 'to', 'HỒN|MƯỜNG', ''), (38, 42, 'to', 'NHỊP SỐNG|HÔM NAY', ''),
       (45.2, 48, 'noi', 'Ngã Ba Thạch Quảng', ''), (48, 50, 'noi', 'Chợ Thạch Quảng', ''), (50, 52, 'noi', 'Vườn Hoa Doanh Thu', ''), (52, 54, 'noi', 'Nhà thờ Giáo điểm', ''), (54, 56, 'noi', 'Bến xe khách', ''),
       (58, 61, 'nhip', 'Nơi con chữ lớn lên', ''), (61, 64, 'nhip', 'Nơi người chăm người', ''), (64, 68, 'nhip', 'Nơi làng xóm chung tay', '')]
CHU = [(b(a), b(z), *r) for a, z, *r in CHU] + [(K0 + 1.3, K0 + 5.3, 'ke', 'Miền mây chín bậc', ''), (K0 + 6.04, HET, 'ten', 'THẠCH|QUẢNG', 'Hẹn bạn về đây')]
PH = 'C:/Windows/Fonts/'


def ve_chu(kieu, chinh, phu, gian_them=0.):  # một tấm chữ trong suốt, có bóng
    a = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(a)
    KEM, VANG = (255, 248, 232, 255), (248, 205, 116, 255)

    def dong(y, s, font, co, gian, mau=KEM):
        f = ImageFont.truetype(PH + font, co)
        rong = lambda: sum(d.textlength(c, font=f) + gian for c in s) - gian
        while rong() > W - (230 if kieu in ('to', 'ten') else 130):
            co -= 2
            f = ImageFont.truetype(PH + font, co)
        x = W / 2 - rong() / 2
        for c in s:
            d.text((x, y), c, font=f, fill=mau, anchor='ls')
            x += d.textlength(c, font=f) + gian
    if kieu == 'ke':
        dong(1400, chinh, 'palabi.ttf', 78, 2 + gian_them)
    elif kieu in ('to', 'ten'):
        D = chinh.split('|')
        co = 236 if max(map(len, D)) < 7 else 150
        y = (900 if kieu == 'to' else 760) - (len(D) - 1) * co * .55
        for i, s in enumerate(D):
            dong(y + i * co * 1.12, s, 'palab.ttf', co, 10 + gian_them)
        y += (len(D) - 1) * co * 1.12
        if phu:
            d.rectangle([W / 2 - 150, y + 66, W / 2 + 150, y + 69], fill=VANG)
            dong(y + 156, phu, 'palabi.ttf', 70, 3)
        if kieu == 'ten':
            for i, s in enumerate(['Hình ảnh dựng bằng đồ họa 3D từ trò chơi Lạc Hồng', 'và tranh minh họa vẽ bằng AI.', 'Nhạc: The Old Ways Know · MoonpetalMedia (Pixabay)']):
                dong(1500 + i * 44 + (i == 2) * 14, s, 'pala.ttf', 31, .5, (255, 248, 232, 215))
    elif kieu == 'noi':
        dong(1420, chinh, 'palab.ttf', 78, 1)
        d.rectangle([W / 2 - 90, 1452, W / 2 + 90, 1457], fill=VANG)
    else:
        dong(1420, chinh, 'palabi.ttf', 84, 1)
    al = a.getchannel('A')
    n = np.zeros((H, W), np.float32)
    for r, k in [(34, 1.5), (10, 1.), (3, .7)]:
        n = 1 - (1 - n) * (1 - np.clip(np.asarray(al.filter(ImageFilter.GaussianBlur(r)), np.float32) / 255 * k, 0, 1))
    a = np.asarray(a, np.float32) / 255
    al = a[..., 3:]
    nen = n[..., None] * .7
    tong = al + nen * (1 - al)
    mau = (a[..., 2::-1] * al + np.array([.05, .04, .03], np.float32) * nen * (1 - al)) / np.maximum(tong, 1e-4)
    return mau, tong


def chu_ky():
    a = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(a).text((W - 60, DAI_DEN + 92), 'Pickgunny', font=ImageFont.truetype(PH + 'segoesc.ttf', 50), fill=(255, 255, 255, 190), anchor='rs')
    bong = a.getchannel('A').filter(ImageFilter.GaussianBlur(5))
    x = np.asarray(a, np.float32) / 255
    al = x[..., 3:]
    n = np.asarray(bong, np.float32)[..., None] / 255 * .7
    tong = al + n * (1 - al)
    return al / np.maximum(tong, 1e-4) * np.ones((1, 1, 3), np.float32), tong


def nguon(vao, ten, a, z, n):  # lấy n khung của cảnh gốc trong khoảng [a, z] giây, chạy nhanh dần rồi chậm lại một chút
    u = np.linspace(0, 1, n)
    u = u + .09 * np.sin(2 * np.pi * u) / (2 * np.pi) * 4
    idx = np.clip(np.round((a + (z - a) * np.clip(u, 0, 1)) * 24).astype(int), 0, None)
    i0, i1 = idx.min(), idx.max()
    p = subprocess.Popen([FF, '-loglevel', 'error', '-ss', f'{max(0, i0 / 24 - .001):.3f}', '-i', f'{vao}/{ten}.mp4', '-frames:v', str(i1 - i0 + 1), '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    can, kho, k = set(idx - i0), {}, 0
    while (s := p.stdout.read(W * H * 3)) and len(s) == W * H * 3:
        if k in can:
            kho[k] = np.frombuffer(s, np.uint8).reshape(H, W, 3)
        k += 1
    p.wait()
    cuoi = max(kho)
    return [kho.get(i, kho[cuoi]) for i in idx - i0]


Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
TOI = np.repeat(np.clip(1.08 - .55 * (((X - W / 2) / W) ** 2 * 1.5 + ((Y - H / 2) / H) ** 2 * 2.1), 0, 1)[..., None], 3, 2)

HAT = cv2.GaussianBlur(np.random.default_rng(1).normal(0, .024, (H, W)).astype(np.float32), (0, 0), .8)


def _bang(k):  # đường cong màu của một kênh (0 lam, 1 lục, 2 đỏ): tương phản mạnh, bóng ngả xanh, sáng ngả ấm
    v = np.linspace(0, 1, 256, dtype=np.float32)
    a = np.clip(v * .97 - .012, 0, 1)
    return a * a * (3 - 2 * a) * .55 + a * .45 + (1 - v) ** 2 * (.030, .008, -.012)[k] + v * v * (-.012, 0, .012)[k]


BANG = np.stack([_bang(k) for k in range(3)], -1).reshape(1, 256, 3).astype(np.float32)
DAM = {k: (np.eye(3) * k + (1 - k) * np.array([[.11, .59, .30]])).astype(np.float32) for k in (1., 1.12)}


def mau_phim(a, dem):  # đậm màu, đường cong màu, quầng sáng
    a = cv2.LUT(cv2.convertScaleAbs(np.maximum(cv2.transform(a, DAM[1. if dem else 1.12]), 0), alpha=255), BANG)
    nho = np.clip(cv2.resize(a, (W // 8, H // 8), interpolation=cv2.INTER_AREA) - .74, 0, 1)
    return cv2.scaleAdd(cv2.resize(cv2.GaussianBlur(nho, (0, 0), 9), (W, H)), .3, a)


def ve_canh(viec):
    i, vao, ra, xem = viec
    f0, f1, ten, a, z, (z0, z1), tam, kieu = L[i]
    can = [f for f in range(f0, f1) if xem is None or f in xem]
    if not can or (xem is None and os.path.exists(f'{ra}/{i:03}.mp4')):
        return
    cv2.setNumThreads(2)
    hinh = nguon(vao, ten, a, z, f1 - f0) if ten else None
    ong = None if xem is not None else subprocess.Popen([FF, '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '9', '-pix_fmt', 'yuv420p', '-threads', '2', f'{ra}/{i:03}.tam.mp4'], stdin=subprocess.PIPE)
    ky, tam_chu, rng, dem = chu_ky(), {}, np.random.default_rng(i), ten in ('tienxuong', 'dauchan')
    huong = 1 if i % 2 else -1
    for f in can:
        k, n = f - f0, f1 - f0
        if hinh is None:
            o = np.zeros((H, W, 3), np.float32)
        else:
            o = np.zeros((H, W, 3), np.float32)
            for s in (0, .25, .5):  # ba lát trong một khung: nhòe chuyển động
                u = (k + s) / max(1, n)
                dap = math.exp(-(k + s) / 2.2)
                zz = z0 + (z1 - z0) * (u if n < 20 else .6 * u + .4 * em(u)) + (.16 * dap if kieu and kieu != 'vao' and kieu != 'den' else 0)
                g = (huong * (2.4 - 2.2 * u) if 'n' in kieu else 0) + (huong * 1.6 * dap * math.sin(k * 2.1 + s) if 'r' in kieu else 0)
                rx, ry = (26 * dap * math.sin(k * 2.7 + s * 2), 34 * dap * math.cos(k * 3.3 + s * 2)) if 'r' in kieu else (0, 0)
                if 'v' in kieu:
                    rx += huong * W * .42 * math.exp(-(k + s) / 1.15)
                zz = max(zz, 1.0 + abs(g) * .033)
                cx, cy = tam[0] * W, tam[1] * H
                M = cv2.getRotationMatrix2D((cx, cy), g, zz)
                M[:, 2] += (rx + (W / 2 - cx) * (1 - 1 / zz) * .5, ry + (H / 2 - cy) * (1 - 1 / zz) * .5)
                o += cv2.warpAffine(hinh[k], M, (W, H), flags=cv2.INTER_LINEAR if zz < 1.25 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101).astype(np.float32)
            o /= 765.
            if 'g' in kieu and k < 5:  # lao tới: mờ tỏa từ tâm
                q = o
                for s in range(1, 5):
                    M = cv2.getRotationMatrix2D((W / 2, H / 2), 0, 1 + s * .035 * (1 - k / 5))
                    q = q + cv2.warpAffine(o, M, (W, H))
                o = q / 5
            o = mau_phim(o, dem)
            if 'f' in kieu and k < 5:
                o = o + np.array([.78, .92, 1.], np.float32) * (.85 if n > 20 else .4) * math.exp(-k / 1.5)
            if kieu == 'vao':
                o = o * em(k / 26)
            if kieu == 'den':
                o = o * em((k / FPS - .3) / .5) * (1 - .45 * em((k / FPS - 5.95) / .25))
            hat = np.roll(HAT, tuple(rng.integers(0, 1000, 2)), (0, 1))
            o = cv2.add(cv2.multiply(o, TOI), cv2.merge([hat] * 3))
        t = f / FPS
        if f > N - 30:
            o = o * (1 - em((f - N + 30) / 26))
        o[:DAI_DEN] = 0
        o[-DAI_DEN:] = 0
        for j, (v, r, kc, chinh, phu) in enumerate(CHU):
            if not v <= t < r:
                continue
            if j not in tam_chu:
                tam_chu[j] = ve_chu(kc, chinh, phu)
            m, al = tam_chu[j]
            q, con = t - v, r - t
            if kc in ('to', 'ten'):
                phong, mo = 1 + .05 * min(q, 5) * .6 + .55 * math.exp(-q / .055), min(1, q / .09)
            elif kc == 'ke':
                phong, mo = 1 + .02 * q, em(q / .45)
            else:
                phong, mo = 1 + .03 * q + .22 * math.exp(-q / .05), min(1, q / .07)
            if kc != 'ten':
                mo *= em(con / (.3 if kc == 'ke' else .1))
            else:
                mo *= 1 - em((f - N + 30) / 26)
            M = cv2.getRotationMatrix2D((W / 2, H * (.45 if kc in ('to', 'ten') else .73)), 0, phong)
            y0, y1 = (0, H) if kc == 'ten' else (260, 1420) if kc == 'to' else (1180, 1640)
            M[1, 2] -= y0
            al = cv2.warpAffine(al, M, (W, y1 - y0))[..., None] * np.float32(mo)
            m = cv2.warpAffine(m, M, (W, y1 - y0), borderMode=cv2.BORDER_REPLICATE)
            o[y0:y1] += (m - o[y0:y1]) * al
        mo = min(1, t / 1.2) * (1 - em((f - N + 30) / 26)) * (hinh is not None) * (em((k / FPS - .3) / .5) if kieu == 'den' else 1)
        o[:260] += (ky[0][:260] - o[:260]) * ky[1][:260] * np.float32(mo)
        o = cv2.convertScaleAbs(np.maximum(o, 0), alpha=255)
        if ong:
            ong.stdin.write(o.tobytes())
        else:
            cv2.imwrite(f'{ra}-{t:05.2f}.jpg', o)
    if ong:
        ong.stdin.close()
        if ong.wait() == 0:
            os.replace(f'{ra}/{i:03}.tam.mp4', f'{ra}/{i:03}.mp4')


def am_thanh(bai, ra):
    from scipy.io import wavfile
    from scipy.signal import butter, sosfilt
    SR = 48000
    x = np.zeros((int(SR * (N / FPS)) + SR, 2), np.float32)
    s = np.frombuffer(subprocess.run([FF, '-loglevel', 'error', '-i', bai, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)
    rng = np.random.default_rng(5)
    loc = lambda v, f, k: sosfilt(butter(2, f, k, fs=SR, output='sos'), v)

    def dat(t, v, to=1., pan=0.):
        i = max(0, int(t * SR))
        v = v[:len(x) - i]
        x[i:i + len(v)] += (v[:, None] * [math.cos((pan + 1) * math.pi / 4) * 1.4, math.sin((pan + 1) * math.pi / 4) * 1.4] if v.ndim == 1 else v) * to
    for p0, a, z, vao, het in NHAC:
        d = s[int(a * SR):int(z * SR)].copy()
        n = len(d)
        u = np.arange(n) / SR
        d *= (np.minimum(1, u / vao) * np.clip((n / SR - u) / het, 0, 1))[:, None]
        dat(p0 * P, d, 1.15 if p0 == 0 else 1.)

    def bum(d=2.2, f=36):  # tiếng đấm trầm
        u = np.arange(int(SR * d)) / SR
        v = np.sin(2 * np.pi * (f * u + 3.2 * (1 - np.exp(-u * 22)))) * np.exp(-u * 2.1)
        return np.tanh(v * 1.6) + loc(rng.normal(size=len(u)), 1400, 'low') * np.exp(-u * 26) * .9

    def vut(d=.42):  # tiếng vụt gió
        u = np.arange(int(SR * d)) / SR
        v = rng.normal(size=len(u))
        return (loc(v, [500, 2600], 'band') * (u / d) + loc(v, [1800, 7000], 'band') * (u / d) ** 3) * np.sin(np.pi * np.minimum(1, u / d)) ** .7

    def dang(d=2.6):  # tiếng dâng lên trước cú nổ
        u = np.arange(int(SR * d)) / SR
        v = loc(rng.normal(size=len(u)), [900, 6000], 'band') * (u / d) ** 3
        return v + np.sin(2 * np.pi * np.cumsum(90 + 420 * (u / d) ** 2.5) / SR) * (u / d) ** 2.4 * .22
    for q, to in [(14, .62), (24, .42), (38, .46), (45, .34), (50, .3), (66, .4), (74, .7)]:
        dat(q * P, bum(), to)
    dat(K0 + 6.04, bum(3.4, 32), .72)
    for q, to, d in [(13.6, .26, 2.9), (38, .12, 1.6), (74, .22, 3.2)]:
        dat(q * P - d, dang(d), to)
    dat(K0 + 6.04 - 1.5, dang(1.5), .13)
    for i, (f0, f1, ten, *_r, kieu) in enumerate(L):
        if ten and i > 5 and ('v' in kieu or 'g' in kieu or kieu == 'n'):
            dat(f0 / FPS - .26, vut(), .1, .5 if i % 2 else -.5)
    x = x[:int(SR * N / FPS)]
    x = np.tanh(x * .92)
    x *= .93 / np.abs(x).max()
    wavfile.write(ra, SR, (x * 32767).astype(np.int16))


if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if not a.startswith('--')]
    vao, bai, ra = A
    xem = next((a[6:] for a in sys.argv if a.startswith('--xem=')), None)
    print(f'{N / FPS:.1f} giây, {len(L)} cảnh')
    if xem:
        xem = {round(float(q) * FPS) for q in xem.split(',')}
    tmp = ra + '.canh'  # cảnh đã dựng nằm đây để lần sau dựng tiếp; đổi kịch bản thì xóa thư mục này
    os.makedirs(tmp, exist_ok=True)
    with ProcessPoolExecutor(4) as e:
        list(e.map(ve_canh, [(i, vao, ra if xem else tmp, xem) for i in range(len(L))]))
    if not xem:
        am_thanh(bai, f'{tmp}/am.wav')
        open(f'{tmp}/ds.txt', 'w').write(''.join(f"file '{i:03}.mp4'\n" for i in range(len(L))))
        subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/ds.txt', '-i', f'{tmp}/am.wav', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-maxrate', '16M', '-bufsize', '24M', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-c:a', 'aac', '-b:a', '224k', '-shortest', '-movflags', '+faststart', ra], check=True)
