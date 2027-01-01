"""Ghép áp phích điện ảnh từ các lớp chụp bằng shoot.mjs: trời hoàng hôn, khói, tia sáng, ánh viền, tàn lửa, bóng đổ.
python tools/key-art/compose.py THƯ_MỤC_LỚP [THƯ_MỤC_RA, mặc định src/ui/maps]   (cần Pillow, numpy)
Ra mỗi trò ba tệp: TRÒ.webp 1920x1080, TRÒ-tall.webp 1080x1620 cho điện thoại cầm dọc, TRÒ-small.webp 640x360 cho thẻ mời."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

VAO = Path(sys.argv[1]); RA = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).parents[2] / "src/ui/maps"
CO = {"ngang": (1920, 1080), "doc": (1080, 1620)}
# mau: trời trên cao, trời sát chân, quầng sáng; trai, phai: màu ánh viền từng bên
KIEU = {
    "shooter": dict(cao=(.05, .08, .17), chan=(.98, .42, .16), sang=(1.0, .62, .28), trai=(.35, .68, 1.0), phai=(1.0, .42, .16), phoi=.60, lua=1.0, khoi=.75, hat=11),
    "nem-con": dict(cao=(.13, .07, .33), chan=(1.0, .50, .38), sang=(1.0, .78, .45), trai=(.45, .85, 1.0), phai=(1.0, .55, .75), phoi=.62, nguoi=.80, lua=.8, khoi=.45, hat=23),
    "race": dict(cao=(.04, .17, .25), chan=(1.0, .66, .28), sang=(1.0, .84, .50), trai=(.45, .95, .85), phai=(1.0, .72, .30), phoi=.72, lua=.55, khoi=.6, hat=37),
}

CAM, XANH, HONG, VANG, NGOC = (1, .62, .25), (.45, .78, 1), (1, .45, .62), (1, .82, .42), (.4, 1, .85)
# Lửa trận, tọa độ tính theo phần của ảnh, ăn khớp với chỗ đứng trong shoot.mjs.
# chop: [x, y, cỡ, màu] lửa đầu nòng, phép trên tay; vet: [x0, y0, x1, y1, bề dày, màu] từ đuôi tới đầu; no: [x, y, cỡ, màu] vụ nổ phía sau
LUA = {
    ("shooter", "ngang"): dict(chop=[(.660, .395, 1.25, CAM), (.216, .408, 1.0, XANH), (.617, .53, .5, CAM), (.345, .52, .5, XANH), (.858, .498, .6, CAM), (.092, .503, .5, XANH)],
                               vet=[(.60, .402, .30, .44, 2.2, CAM), (.37, .518, .585, .47, 1.8, XANH), (.59, .535, .40, .575, 1.4, CAM), (.84, .50, .68, .555, 1.2, CAM)], no=[(.47, .50, 1.0, CAM)]),
    ("shooter", "doc"): dict(chop=[(.602, .420, .9, CAM), (.238, .405, .9, XANH), (.79, .475, .4, CAM)], vet=[(.55, .425, .36, .45, 2, CAM), (.30, .30, .95, .255, 1.5, XANH)], no=[(.5, .47, .8, CAM)]),
    ("nem-con", "ngang"): dict(chop=[(.683, .385, .9, XANH), (.322, .512, .55, CAM), (.14, .47, .6, HONG), (.50, .40, 1.5, VANG)],
                               vet=[(.665, .33, .515, .395, 9, XANH), (.335, .47, .485, .402, 8, HONG), (.16, .10, .47, .31, 6, VANG), (.90, .07, .56, .29, 6, NGOC)], no=[(.50, .42, .55, HONG)]),
    ("nem-con", "doc"): dict(chop=[(.583, .412, .7, XANH), (.14, .455, .5, HONG), (.46, .17, 1.0, VANG)], vet=[(.60, .30, .475, .185, 8, XANH), (.12, .08, .43, .16, 7, HONG), (.95, .06, .52, .165, 6, NGOC)], no=[(.46, .2, .4, HONG)]),
    ("race", "ngang"): dict(chop=[(.362, .395, .7, VANG), (.727, .28, .8, XANH), (.148, .49, .7, NGOC)], vet=[(.44, .62, .362, .392, 5, VANG), (.06, .93, .15, .48, 2, NGOC), (.87, .95, .73, .26, 2, XANH)], no=[]),
    ("race", "doc"): dict(chop=[], vet=[], no=[]),
}


def doc(k, co, lop, wh): return np.asarray(Image.open(VAO / f"{k}-{co}-{lop}.png").convert("RGB").resize(wh, Image.LANCZOS), np.float32) / 255
def mo(a, r):  # làm nhòe số thực: ba lượt trung bình trượt gần bằng nhòe Gauss, nhanh như nhau với mọi bán kính
    o = a.astype(np.float32); k = max(1, int(round(r * 1.05)))
    if r < .4: return o
    for truc in (0, 1):
        for _ in range(3):
            c = np.cumsum(np.concatenate([np.repeat(o.take([0], truc), k + 1, truc), o, np.repeat(o.take([-1], truc), k, truc)], truc), truc, dtype=np.float64); m = o.shape[truc]
            o = ((c.take(range(2 * k + 1, 2 * k + 1 + m), truc) - c.take(range(0, m), truc)) / (2 * k + 1)).astype(np.float32)
    return o
def man(a, b): return 1 - (1 - a) * (1 - np.clip(b, 0, 1))  # chồng ánh sáng kiểu "screen"


def may(rng, w, h, to, dai=1.0, lop=6):  # mây khói: cộng nhiều lớp nhiễu từ to tới nhỏ
    s, k, tong = np.zeros((h, w), np.float32), 1.0, 0
    for i in range(lop):
        n = max(2, int(to * 2 ** i)); a = rng.random((max(2, int(n * h / w * dai)), n), np.float32)
        s += k * np.asarray(Image.fromarray(a).resize((w, h), Image.BICUBIC)); tong += k; k *= .52
    s /= tong; return np.clip((s - .36) / .30, 0, 1)


def chop(o, X, Y, w, h, x, y, s, mau):  # đốm sáng có tia chữ thập, lõi trắng
    dx, dy = (X - x * w) / h, (Y - y * h) / h; r = np.hypot(dx, dy) / s; c = np.array(mau, np.float32)
    tia = np.exp(-np.abs(dy) / (.0022 * s)) * np.exp(-np.abs(dx) / (.055 * s)) + np.exp(-np.abs(dx) / (.0020 * s)) * np.exp(-np.abs(dy) / (.035 * s))
    o = man(o, (np.exp(-(r / .10) ** 1.3) * .62 + tia * .8)[..., None] * c); return man(o, np.exp(-(r / .016) ** 2)[..., None] * (c * .3 + .7))


def vet(o, X, Y, w, h, x0, y0, x1, y1, d, mau):  # vệt đạn, vệt phép: đầu sáng đuôi tan
    ax, ay, bx, by = x0 * w, y0 * h, x1 * w, y1 * h; L2 = (bx - ax) ** 2 + (by - ay) ** 2; t = np.clip(((X - ax) * (bx - ax) + (Y - ay) * (by - ay)) / L2, 0, 1)
    e = np.hypot(X - ax - t * (bx - ax), Y - ay - t * (by - ay)) * 1080 / h / (d * (.25 + .75 * t)); c = np.array(mau, np.float32)
    o = man(o, (np.exp(-e / 3.2) * t ** 1.4 * .75)[..., None] * c); return man(o, (np.exp(-e ** 2) * t ** .7)[..., None] * (c * .35 + .65))


def no(o, rng, X, Y, w, h, x, y, s, mau):  # cầu lửa cuộn khói, nằm sau lưng nhân vật
    dx, dy = (X - x * w) / h / s, (Y - y * h) / h / s; r = np.hypot(dx, dy * (1.1 + .5 * (dy > 0))); n = may(rng, w, h, 9, 1.0); c = np.array(mau, np.float32)
    lua = np.clip(1.25 - r / (.16 + .17 * n), 0, 1); khoi = np.clip(1.2 - r / (.24 + .22 * may(rng, w, h, 6)), 0, 1)
    o = o * (1 - khoi[..., None] * .55) + khoi[..., None] * .10 * c
    return man(o, lua[..., None] ** 1.2 * (c * np.array([1, .8, .6])) + (lua ** 3)[..., None] * np.array([1, .85, .5]))


def ghep(k, co):
    K, wh = KIEU[k], CO[co]; w, h = wh; rng = np.random.default_rng(K["hat"] + w)
    nen, den, trang = (doc(k, co, q, wh) for q in ("nen", "den", "trang"))
    a = np.clip(1 - (trang - den).mean(-1), 0, 1); ng = np.where(a[..., None] > .02, den / np.maximum(a[..., None], .02), 0).clip(0, 1)
    Y, X = np.mgrid[0:h, 0:w].astype(np.float32); cx, cy = w * .5, h * (.47 if co == "ngang" else .44); u, v = (X - cx) / h, (Y - cy) / h
    mau = lambda c: np.array(K[c], np.float32)

    # trời: phần xanh, sáng, nằm trên đường chân trời của ảnh gốc
    xanh = np.clip((nen[..., 2] - nen[..., 0] * .93) * 9, 0, 1) * np.clip((nen.mean(-1) - .50) * 6, 0, 1); mt = mo(xanh * np.clip((cy + h * .05 - Y) / (h * .05), 0, 1), 1.5)
    t = np.clip(Y / cy, 0, 1)[..., None] ** 1.7; troi = mau("cao") * (1 - t) + mau("chan") * t
    m1 = may(rng, w, h, 3, 2.6); troi = troi * (.62 + .6 * m1[..., None]) + mau("chan") * (m1 * t[..., 0] * .35)[..., None]
    # phố: tối đi, ngả màu hoàng hôn, xa thì chìm trong bụi sáng
    xam = nen.mean(-1, keepdims=True); pho = (nen * .62 + xam * .38) ** 1.35 * K["phoi"] * (np.array([1.10, .86, .78]) * .55 + mau("cao") * 1.6)
    n = mo(pho, h / 420); n = n * (1 - mt[..., None]) + troi * mt[..., None]
    quang = np.exp(-(u ** 2 / .30 + v ** 2 / .055)); n = man(n, quang[..., None] * mau("sang") * .92)
    n = man(n, np.exp(-(u ** 2 + (v * 1.15) ** 2) / .010)[..., None] * np.array([1, .95, .85]))
    # tia sáng tỏa từ chân trời: kéo nhòe phần sáng ra xa tâm
    L = np.clip(n.mean(-1) - .55, 0, 1) * (.55 + .9 * may(rng, w, h, 9)); im = Image.fromarray(L.astype(np.float32)); tia = np.zeros((h, w), np.float32)
    for i in range(26):
        z = 1 + i * .045; tia += np.asarray(im.transform(wh, Image.AFFINE, (1 / z, 0, cx - cx / z, 0, 1 / z, cy - cy / z), Image.BILINEAR), np.float32) * (1 - i / 26)
    n = man(n, (tia / 9)[..., None] * mau("sang"))
    khoi = may(rng, w, h, 4, 1.4) * np.clip(1.15 - np.abs(v) * 2.3, 0, 1); n = man(n, (khoi * K["khoi"] * .55)[..., None] * (mau("sang") * .55 + .12))

    LO = LUA[k, co]
    for q in LO['no']: n = no(n, rng, X, Y, w, h, *q)
    if k == 'race':  # vệt tốc độ tỏa từ cuối đường
        g = np.arctan2(v, u); so = 720; tia2 = rng.random(so, np.float32)[((g + np.pi) / (2 * np.pi) * so).astype(int) % so]; rr = np.hypot(u, v)
        n = man(n, (np.clip(tia2 - .80, 0, 1) * 3.2 * np.clip((rr - .30) * 2.2, 0, 1))[..., None] * (mau('sang') * .5 + .2))

    # bóng dưới chân: soi người xuống mặt đường
    bong = mo(a, h / 90); dv = int(h * .018); n *= 1 - .45 * np.clip(np.roll(bong, dv, 0) - a, 0, 1)[..., None] * (Y > h * .6)[..., None]
    # nhân vật: đậm khối, hai bên hai màu, mép hắt sáng từ quầng phía sau
    xam = ng.mean(-1, keepdims=True); c = np.clip((xam + (ng - xam) * 1.10) * 1.12, 0, 1) ** 1.22
    ben = np.clip(.5 + u * 1.2, 0, 1)[..., None]; vien = mau("trai") * (1 - ben) + mau("phai") * ben
    c *= (.80 + .28 * np.clip(1 - np.abs(v) * 1.2, 0, 1))[..., None]; c = (c * .90 + c * vien * .22) * K.get('nguoi', 1)
    d = max(2, h // 300); ra = np.sign(cx - X)  # phía có nguồn sáng của từng điểm
    lech = np.where(ra > 0, np.roll(a, -d * 2, 1), np.roll(a, d * 2, 1)); tren = np.roll(a, d, 0)
    mep = np.clip(a - lech, 0, 1) * 1.0 + np.clip(a - tren, 0, 1) * .8; mep = (mo(mep, h / 900) * 1.25 + mo(mep, h / 130) * 1.1) * a
    toa = mo(a, h / 40); n = man(n, (np.clip(toa - a, 0, 1) * .26)[..., None] * vien)
    o = n * (1 - a[..., None]) + c * a[..., None]; o = man(o, mep[..., None] * (vien * .75 + mau("sang") * .35))

    for q in LO['vet']: o = vet(o, X, Y, w, h, *q)
    for q in LO['chop']: o = chop(o, X, Y, w, h, *q)

    # khói sà dưới chân và lướt trước mặt
    k2 = may(rng, w, h, 3, 2.2) * np.clip((Y / h - .74) / .26, 0, 1) ** 1.2; o = o * (1 - k2[..., None] * .30 * K["khoi"]) + (k2 * .34 * K["khoi"])[..., None] * (mau("sang") * .7 + mau("trai") * .2)
    # tàn lửa: xa nhỏ nhòe ít, gần to nhòe nhiều, kéo vệt theo gió
    for so, r0, r1, nh, s in ((int(240 * K["lua"]), .8, 1.9, .8, 1.5), (int(60 * K["lua"]), 1.8, 3.6, 1.6, 1.5), (int(12 * K["lua"]), 7, 16, 7, .55)):
        q = np.zeros((h, w), np.float32)
        for _ in range(so):
            x, y, r, g = rng.integers(0, w), int(h * rng.beta(1.6, 1.1)), rng.uniform(r0, r1) * h / 1080, rng.uniform(-.9, -.2); dai = r * rng.uniform(1, 4) if r0 < 5 else r
            x0, x1, y0, y1 = max(0, int(x - dai - r)), min(w, int(x + dai + r + 1)), max(0, int(y - dai - r)), min(h, int(y + dai + r + 1))
            if x1 <= x0 or y1 <= y0: continue
            yy, xx = np.mgrid[y0:y1, x0:x1]; p = (xx - x) * np.cos(g) + (yy - y) * np.sin(g); e = -(xx - x) * np.sin(g) + (yy - y) * np.cos(g)
            q[y0:y1, x0:x1] = np.maximum(q[y0:y1, x0:x1], ((p / dai) ** 2 + (e / r) ** 2 < 1) * rng.uniform(.4, 1))
        q = mo(q, nh * h / 1080); o = man(o, (q * s)[..., None] * np.array([1, .66, .28])); o = man(o, (mo(q, h / 110) * 1.2)[..., None] * np.array([1, .42, .12]))

    # lóe ngang ống kính, tối góc, bóng ngả lạnh, hạt phim
    loe = np.exp(-(v / .004) ** 2) * np.exp(-np.abs(u) * 1.9) * .55 + np.exp(-(v / .02) ** 2) * np.exp(-np.abs(u) * 1.3) * .16; o = man(o, loe[..., None] * np.array([.75, .85, 1]))
    o = man(o, mo(np.clip(o - .72, 0, 1), h / 45) * .8)
    o *= (1 - .50 * np.clip((np.hypot(u / (w / h), v * 1.05) - .28) / .45, 0, 1) ** 1.5)[..., None]
    o = o * (1 - .05) + np.array([.010, .022, .042]); o = np.clip(o, 0, 1); o = o * o * (3 - 2 * o) * .42 + o * .58
    o += rng.normal(0, .010, (h, w, 1)).astype(np.float32)
    return Image.fromarray((np.clip(o, 0, 1) * 255 + .5).astype(np.uint8))


def lam(viec):
    k, co = viec; i = ghep(k, co); f = RA / f"{k}{'' if co == 'ngang' else '-tall'}.webp"; i.save(f, quality=84, method=6)
    if co == "ngang": i.resize((640, 360), Image.LANCZOS).save(RA / f"{k}-small.webp", quality=80, method=6)
    return f"{f.name} {f.stat().st_size // 1024} KB"


if __name__ == "__main__":
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(3) as p:
        for d in p.map(lam, [(k, co) for k in KIEU for co in CO if (VAO / f"{k}-{co}-nen.png").exists()]): print(d)
