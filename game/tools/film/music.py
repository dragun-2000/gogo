# Nhạc phim: tự soạn, tự tổng hợp từng nhạc cụ (đàn tranh, đàn bầu, sáo, dàn dây, trống, cồng chiêng, tiếng suối, chim), không dùng bản thu của ai.
# python tools/film/music.py RA.wav
import sys
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt
from scipy.io import wavfile

SR, DAI = 44100, 178.
N = int(SR * DAI)
rng = np.random.default_rng(7)
kho = np.zeros((N, 2))   # tiếng khô
vang = np.zeros((N, 2))  # phần đưa vào tiếng vang
P = 0.775                # một phách; ô nhịp 4 phách = 3,1 giây
B, C, D, E, F = 14.2, 32.8, 57.6, 88.6, 163.  # mốc đổi cảnh trong phim

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
tg = lambda d: np.arange(int(SR * d)) / SR
loc = lambda x, f, kieu='low', bac=2: sosfilt(butter(bac, f, kieu, fs=SR, output='sos'), x)


def dat(t, x, to=1., pan=0., v=.35):
    i = int(t * SR)
    if i >= N or i < 0:
        return
    x = x[:N - i]
    s = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * to
    kho[i:i + len(x)] += s
    vang[i:i + len(x)] += s * v


def tranh(m, d=2.6, nhan=0.):  # dây sắt: nhiều bồi âm tắt dần, nhấn dây rung nhẹ
    t = tg(d)
    f = hz(m) * 2 ** ((nhan * .9 * np.exp(-((t - .28) / .13) ** 2) + .13 * nhan * np.sin(35 * t) * (t > .3)) / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph * (1 + .00012 * k * k)) * np.exp(-t * (1.3 + .62 * k)) * abs(np.sin(k * np.pi * .13)) / k ** .75 for k in range(1, 15) if k * hz(m) < 15000)
    x += loc(rng.normal(size=len(t)), 3200, 'high') * np.exp(-t * 260) * .25
    return x * np.minimum(1, t * 900) * np.minimum(1, (d - t) * 12) * .42


def sao(L, to=1.):  # L: [(nốt, số giây)], nối liền hơi; None là nghỉ
    out = []
    truoc = None
    for m, d in L:
        t = tg(d)
        if m is None:
            out.append(np.zeros(len(t)))
            truoc = None
            continue
        tu = truoc if truoc else m - .7
        cao = m + (tu - m) * np.exp(-t * 26) + .17 * np.sin(2 * np.pi * 5.1 * t) * np.clip((t - .32) * 2.4, 0, 1)
        ph = 2 * np.pi * np.cumsum(hz(cao)) / SR
        x = np.sin(ph) + .34 * np.sin(2 * ph) + .13 * np.sin(3 * ph) + .04 * np.sin(4 * ph)
        hoi = loc(rng.normal(size=len(t)), [1500, 5200], 'band') * (.07 + .22 * np.exp(-t * 22))
        a = np.minimum(1, t / .07) if truoc is None else np.minimum(1, .55 + t / .12)
        a = a * np.minimum(1, (d - t) / .06 * .5 + .5) * (.86 + .14 * np.sin(np.pi * np.minimum(1, t / d)))
        out.append((x * .5 + hoi) * a)
        truoc = m
    x = np.concatenate(out)
    im = np.ones(len(x))
    i = 0
    for k, (m, d) in enumerate(L):  # tắt hơi trước chỗ nghỉ và ở cuối
        j = i + int(SR * d)
        if m is not None and (k == len(L) - 1 or L[k + 1][0] is None):
            n = min(int(.35 * SR), j - i)
            im[j - n:j] = np.linspace(1, 0, n) ** 1.5
        i = j
    return x * im[:len(x)] * .42 * to


def bau(m, d, tu=0.):  # đàn bầu: gần như tiếng sin, vuốt từ xa tới, rung sâu
    t = tg(d)
    cao = m + tu * np.exp(-t * 7) + .28 * np.sin(2 * np.pi * 4.6 * t) * np.clip((t - .3) * 1.6, 0, 1) * np.exp(-t * .35)
    ph = 2 * np.pi * np.cumsum(hz(cao)) / SR
    x = np.sin(ph) + .3 * np.sin(2 * ph) * np.exp(-t * 1.5) + .16 * np.sin(3 * ph) * np.exp(-t * 3)
    return x * np.exp(-t * .75) * np.minimum(1, t * 220) * np.minimum(1, (d - t) * 6) * .5


def day(ms, d, vao=1.1, sang=1900):  # dàn dây trải hai bên tai
    t = tg(d + 1.2)
    a = np.minimum(1, t / vao) ** 1.4 * np.clip((d + 1.2 - t) / 1.3, 0, 1) ** 1.3
    hai = []
    for ben in range(2):
        x = np.zeros(len(t))
        for m in ms:
            for _ in range(4):
                ph = (hz(m + rng.normal() * .055) * t + rng.random() + .0016 * np.sin(2 * np.pi * (4.6 + rng.random()) * t + rng.random() * 6) * hz(m) / 40)
                x += 2 * (ph % 1) - 1
        hai.append(loc(x, sang, bac=2) * a)
    return np.stack(hai, 1) * .035


def dat2(t, x, to=1., v=.45):
    i = int(t * SR)
    x = x[:N - i] * to
    kho[i:i + len(x)] += x
    vang[i:i + len(x)] += x * v


def cong(f, d=6., am=1.):  # cồng núm: bồi âm lệch, đập nhau rung rung
    t = tg(d)
    x = sum(a * np.sin(2 * np.pi * f * r * t + p) * np.exp(-t * g) for r, a, g, p in
            [(1, 1, .55, 0), (1.007, .6, .6, 1), (2.01, .5, 1, 2), (2.74, .32, 1.6, 0), (3.02, .22, 1.9, 1), (4.13, .16, 2.8, 2), (5.43, .1, 4, 0)])
    return x * np.minimum(1, t * 130) * np.minimum(1, (d - t) * 3) * .34 * am


def trong(f=62, d=.9):
    t = tg(d)
    x = np.sin(2 * np.pi * (f * t + 26 * (1 - np.exp(-t * 26)) / 26)) * np.exp(-t * 5.2)
    return (x + loc(rng.normal(size=len(t)), 900) * np.exp(-t * 60) * .9) * .8


def tang():  # gõ tang trống, tiếng tre
    t = tg(.16)
    return (np.sin(2 * np.pi * 1150 * t) + .6 * np.sin(2 * np.pi * 1890 * t)) * np.exp(-t * 55) * .22


def tram(m, d):
    t = tg(d)
    p = 2 * np.pi * hz(m) * t
    return (np.sin(p) + .35 * np.sin(2 * p) + .12 * np.sin(3 * p)) * np.minimum(1, t * 22) * np.exp(-t * .45) * np.minimum(1, (d - t) * 7) * .34


def chuong(m, d=3.2):
    t = tg(d)
    return sum(a * np.sin(2 * np.pi * hz(m) * r * t) * np.exp(-t * g) for r, a, g in [(1, 1, 1.5), (2.76, .35, 3.4), (5.4, .14, 6)]) * np.minimum(1, t * 500) * np.minimum(1, (d - t) * 6) * .22


# hòa âm: rê, si thứ, sol, la
HA = {'D': (38, [50, 57, 62, 66]), 'Bm': (35, [47, 54, 59, 62]), 'G': (31, [43, 50, 59, 62]), 'A': (33, [45, 52, 57, 64])}
VONG = ['D', 'Bm', 'G', 'A', 'D', 'Bm', 'G', 'A']
DIEU = [(69, 1.5), (71, .5), (74, 2), (78, 1.5), (76, .5), (74, 1), (71, 1), (74, 1.5), (76, .5), (71, 2), (69, 3), (69, .5), (71, .5),
        (74, 1.5), (76, .5), (78, 1), (81, 1), (83, 1.5), (81, .5), (78, 2), (76, 1), (78, .5), (76, .5), (74, 1), (71, 1), (76, 2), (74, 2)]


def gay(t0, ten, kieu, to):  # đàn tranh rải theo hòa âm
    g = HA[ten][1]
    L = [g[0] + 12, g[1] + 12, g[2] + 12, g[3] + 12]
    for i, k in enumerate(kieu):
        if k is not None:
            dat(t0 + i * P / 2 + rng.normal() * .006, tranh(L[k % 4] + 12 * (k // 4), 1.9), to * (1.12 if i % 4 == 0 else .85), -.35 + .1 * (i % 5), .4)


def luot(t0, len_, to=.3, n=15, len_t=1.1):  # vuốt dây đàn tranh
    S = [62, 64, 66, 69, 71]
    L = [S[i % 5] + 12 * (i // 5) for i in range(n)]
    for i, m in enumerate(L if len_ else L[::-1]):
        dat(t0 + len_t * (i / n) ** .85, tranh(m, 1.8), to * (.5 + .5 * i / n), -.5 + i / n, .6)


# ---- A 0–14,2: sương sớm, sáo gọi núi
dat(.5, cong(73.4, 9), .55, 0, .8)
dat2(.6, day([38, 50, 57], 7, 3, 700), 1.2)
dat2(7.4, day([35, 47, 54, 62], 6.4, 2.4, 900), 1.2)
dat(2.2, sao([(69, .5), (74, 1.5), (76, .35), (74, .35), (71, .5), (69, 2.1), (None, .7), (71, .4), (74, .5), (78, 1.7), (76, .4), (74, .4), (71, 2.2)]), .62, .15, .9)
for t, m, k in [(3.9, 62, 1), (6.1, 69, 0), (6.5, 66, 0), (9.6, 59, 1), (11.9, 66, 1), (12.4, 62, 0)]:
    dat(t, tranh(m, 3.2, k), .42, -.4, .7)
dat(7.6, cong(55, 7), .35, .2, .8)
luot(13., 1, .2)

# ---- B 14,2–32,8: chuyện chín nàng tiên
for i, h in enumerate(['Bm', 'G', 'D', 'Bm', 'G', 'A']):
    t0 = B + i * 4 * P
    dat2(t0, day(HA[h][1] + [HA[h][1][2] + 12], 4 * P, 1.2, 1100 + 130 * i), .85 + .06 * i, .7)
    gay(t0, h, [0, 2, 4, 3, 5, 3, 4, 2], .2 + .012 * i)
    dat(t0, tram(HA[h][0] + 12, 3.2), .32, 0, .2)
for k, (m, d, tu, t) in enumerate([(78, 2.6, -2, 1), (76, 1.4, 2, 4), (74, 3, -3, 6), (71, 2, 0, 9.5), (74, 1.4, 0, 12), (76, 2.4, -2, 14), (78, 2.8, 0, 16)]):
    dat(B + t * P, bau(m, d + .8, tu), .36, .2, .8)
for i, m in enumerate([74, 76, 78, 81, 83, 86, 88, 90, 93]):  # chín dấu chân sáng lên: khớp hình
    dat(22.6 + .7 + i * .62, chuong(m), .62, -.6 + i * .15, 1.)
    dat(22.6 + .7 + i * .62, tranh(m, 2.6), .22, -.6 + i * .15, .8)
for i in range(20):  # trống dồn vào thác
    dat(C - 2.6 + 2.6 * (i / 20) ** .8, trong(70, .5), .1 + .4 * (i / 20) ** 2, 0, .4)
luot(C - 1.1, 1, .4, 18)


# ---- C 32,8–57,6: Thác Mây, giai điệu chính; D: tiếng cồng xứ Mường; E: nhịp sống hôm nay
def hop(t0, i, h, luc, sang):
    dat2(t0, day(HA[h][1] + [HA[h][1][1] + 12], 4 * P, .35, sang), luc, .5)
    for b, m, d in [(0, 12, 1.9), (2.5, 12, .8), (3, 19 if h != 'A' else 12, .8)]:
        dat(t0 + b * P, tram(HA[h][0] + m, d * P + .2), .62, 0, .1)


def cadieu(t0, f, to, L=DIEU, len_=0):
    t = t0
    for m, d in L:
        dat(t + rng.normal() * .006, f(m + len_, d * P), to, 0, .5)
        t += d * P


dat(C, cong(55, 9), .9, 0, .8)
dat(C, trong(50, 1.4), .95, 0, .5)
for i, h in enumerate(VONG):
    t0 = C + i * 4 * P
    hop(t0, i, h, 1.0, 2100)
    gay(t0, h, [0, 2, 3, 4, 6, 4, 3, 2], .3)
    for b, f, to in [(0, 58, .5), (1.5, 74, .22), (2, 66, .36), (3.5, 74, .24)]:
        dat(t0 + b * P, trong(f), to, .1, .35)
dat(C, sao([(m, d * P) for m, d in DIEU]), .72, .1, .6)
luot(C + 16 * P - .6, 0, .24, 13, .8)
luot(D - .9, 1, .3, 16, .9)

# giờ của tiếng thiên nhiên viết theo bản phim 158 giây đầu tiên; các đoạn sau đã dài thêm
doi = lambda q: q if q < 60 else q + E - 82.4 if q < 140 else q + F - 144.4
CH = [146.8, 164.8, 185., 220., 246.9]  # năm chiêng
dat(D, cong(55, 9), .85, 0, .8)
VD = VONG + VONG[6:]
KIEU = [(0, 0), (.5, 2), (1, 1), (1.5, 3), (2, 0), (2.5, 4), (3, 3), (3.5, 1)]
for i, h in enumerate(VD):
    t0 = D + i * 4 * P
    for b, k in KIEU:
        dat(t0 + b * P, cong(CH[k], 1.7, .8), .30 if b % 1 == 0 else .2, -.5 + .22 * k, .5)
    dat(t0, cong(73.4, 4), .42, 0, .5)
    for b, f, to in [(0, 56, .62), (1, 72, .2), (1.5, 72, .26), (2, 60, .5), (3, 72, .28), (3.5, 72, .3)]:
        dat(t0 + b * P, trong(f), to, .12, .3)
    for b in (.5, 1.25, 1.5, 2.5, 3.25, 3.5):
        dat(t0 + b * P, tang(), .34, .45, .35)
    dat(t0, tram(HA[h][0] + 12, 3), .5, 0, .1)
    dat2(t0, day(HA[h][1], 4 * P, .6, 1300), .55 + .03 * i, .5)
DAN = [(74, .5), (76, .5), (78, 1), (76, .5), (74, .5), (71, 1), (69, .5), (71, .5), (74, 1), (71, 2), (74, .5), (76, .5), (78, .5), (81, .5), (78, 1), (76, 1), (74, .5), (71, .5), (69, 1), (76, 2)]
cadieu(D, lambda m, d: tranh(m, max(1.6, d + .8), 1 if d > .7 else 0), .6, DAN)
cadieu(D + 16 * P, lambda m, d: tranh(m, max(1.6, d + .8), 1 if d > .7 else 0), .55, DAN)
cadieu(D + 32 * P, lambda m, d: tranh(m, max(1.6, d + .8), 1 if d > .7 else 0), .55, DAN[10:])
dat(D + 16 * P, sao([(m, d * P) for m, d in DAN]), .5, .25, .6)
luot(E - 1, 1, .4, 18, 1)

dat(E, cong(55, 9), .9, 0, .8)
dat(E, trong(50, 1.4), .9, 0, .5)
VE = VONG + ['G', 'A']
NOI = VONG[4:]  # bốn ô nối giữa hai lượt
E2 = E + (len(VE) + len(NOI)) * 4 * P  # lượt hai: thêm cồng chiêng, sáo dẫn
for i, h in enumerate(VE + NOI + VE):
    t0 = E + i * 4 * P
    if i >= 14:
        for b, k in KIEU[::2]:
            dat(t0 + b * P, cong(CH[k], 1.6, .8), .17, -.5 + .22 * k, .5)
    hop(t0, i, h, 1.15, 2600 if i >= 14 else 2100)
    dat2(t0, day([HA[h][1][2] + 12, HA[h][1][3] + 12], 4 * P, .3, 3200), .55, .6)
    gay(t0, h, [0, 4, 2, 4, 3, 6, 4, 3], .32)
    for b, f, to in [(0, 56, .66), (1, 76, .24), (1.5, 72, .3), (2, 60, .55), (2.5, 76, .2), (3, 72, .34), (3.5, 72, .3)]:
        dat(t0 + b * P, trong(f), to, .1, .3)
    for b in (.5, 1.5, 2.5, 3.5):
        dat(t0 + b * P, tang(), .26, .45, .3)
KET = [(74, 1), (76, 1), (78, 1), (81, 1), (83, 1), (81, 1), (78, 1), (76, 1)]
# lượt một: đàn bầu và đàn tranh dẫn, êm như dòng suối; lượt hai: sáo hát lại, cả dàn cùng lên
cadieu(E, lambda m, d: bau(m, max(1.4, d + .6), -1.5 if d > 1.4 else 0), .42, DIEU + KET)
cadieu(E, lambda m, d: tranh(m, max(1.6, d + .8), 1 if d > 1.4 else 0), .4, DIEU + KET)
dat(E + 16 * P, sao([(m - 5 if m > 78 else m, d * P) for m, d in DAN]), .3, .3, .7)
cadieu(E + 40 * P, lambda m, d: tranh(m, max(1.6, d + .8), 1 if d > .7 else 0), .5, DAN)
dat(E + 40 * P, sao([(m, d * P) for m, d in DAN]), .42, .25, .6)
luot(E2 - .9, 1, .4, 18, .9)
dat(E2, cong(55, 9), .85, 0, .8)
dat(E2, trong(50, 1.4), .85, 0, .5)
dat(E2, sao([(m, d * P) for m, d in DIEU + KET]), .78, .15, .6)
cadieu(E2, lambda m, d: bau(m, max(1.2, d + .4), 0), .28, DIEU + KET)
cadieu(E2, lambda m, d: tranh(m + 12, max(1.4, d + .5)), .2, DIEU + KET)
for i in range(16):
    dat(F - 2 + 2 * (i / 16) ** .85, trong(66, .5), .1 + .42 * (i / 16) ** 2, 0, .4)
luot(F - 1.1, 1, .4, 18)

# ---- F đến hết: hoàng hôn, lời mời
dat(F, cong(55, 11), 1., 0, .9)
dat(F, trong(46, 1.6), .9, 0, .6)
dat2(F, day([38, 50, 57, 62, 66, 74], 4.6, .5, 2300), 1.25, .8)
dat2(F + 4.4, day([31, 43, 55, 59, 62, 71], 3.4, .9, 1700), 1.1, .8)
dat2(F + 7.6, day([38, 50, 57, 62, 66], 5.2, 1., 1300), 1.1, .9)
dat(F + .3, sao([(81, 1.6), (83, .5), (81, .5), (78, 1.7), (76, .5), (74, 1.5), (71, .9), (74, 3.4)]), .62, .1, .9)
for t, m, k in [(1.2, 74, 1), (2.2, 78, 0), (4.5, 71, 1), (6., 69, 0), (7.7, 62, 1), (8.1, 66, 0), (8.5, 69, 0), (8.9, 74, 0), (9.3, 78, 0), (9.9, 86, 0)]:
    dat(F + t, tranh(m, 3.4, k), .42, -.3, .8)
dat(F + 7.7, cong(73.4, 7), .6, 0, .9)

# ---- tiếng thiên nhiên: gió, suối, chim, dế
t = np.arange(N) / SR
ben = lambda L: np.interp(t, [doi(a) for a, _ in L], [b for _, b in L])
gio = np.stack([loc(rng.normal(size=N), [180, 700], 'band') for _ in range(2)], 1) * (.6 + .4 * np.sin(t * .7) * np.sin(t * .23 + 1))[:, None]
suoi = np.stack([loc(rng.normal(size=N), [700, 5200], 'band') * (1 + .25 * loc(rng.normal(size=N), 9) * 60 * .1) for _ in range(2)], 1)
kho += gio * (ben([(0, .0), (2, .10), (13, .06), (16, .02), (143, .0), (146, .06), (157, .05), (159, 0)]))[:, None]
kho += suoi * (ben([(0, 0), (9, .008), (15, .012), (31, .022), (33.4, .055), (42, .045), (44, .06), (47, .035), (56, .035), (59, .006), (93, .004), (96, .03), (105, .03), (108, .0), (143, .0), (145, .022), (151, .008), (158, 0)]))[:, None]


def chim(t0, kieu, to, pan):
    for i in range(rng.integers(2, 6)):
        d = rng.uniform(.06, .16)
        s = tg(d)
        f = kieu + rng.uniform(-250, 250) + np.sin(np.pi * s / d) * rng.uniform(300, 900)
        dat(t0 + i * rng.uniform(.14, .2), np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * s / d) ** 2, to, pan, 1.)


for a, b, n in [(doi(a), doi(b), n) for a, b, n in [(1, 13.5, 9), (34, 57, 9), (58, 80, 5), (92, 108, 6), (145, 152, 4)]]:
    for x in rng.uniform(a, b, n):
        chim(x, rng.choice([2600, 3300, 4100]), .035, rng.uniform(-.9, .9))
de = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 17 * t) > .2) * (np.sin(2 * np.pi * .8 * t) > -.2) * .006
kho += np.stack([de, np.roll(de, 9000) * .7], 1) * (ben([(14, 0), (16, 1), (31, 1), (33, 0)]))[:, None]

# ---- tiếng vang thung lũng rồi hòa lại
n = int(3.6 * SR)
q = np.arange(n) / SR
ir = np.stack([loc(rng.normal(size=n), 5200) * np.exp(-q * 1.75) * np.minimum(1, q * 60) for _ in range(2)], 1)
ir /= np.sqrt((ir ** 2).sum(0))
uot = np.stack([fftconvolve(loc(vang[:, k], 160, 'high'), ir[:, k])[:N] for k in range(2)], 1)
x = kho + uot * .62
x = loc(x.T, 28, 'high').T
x /= np.percentile(np.abs(x), 99.7)
x = np.tanh(x * .85)
x *= (np.minimum(1, t / .6) * np.clip((DAI - .2 - t) / 3.2, 0, 1) ** 1.2)[:, None]
x *= .89 / np.abs(x).max()
wavfile.write(sys.argv[1], SR, (x * 32767).astype(np.int16))
for a, b in zip([0, B, C, D, E, F], [B, C, D, E, F, DAI]):
    print(f'{a:6.1f}s  to {20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean())):.1f} dB')
