"""Track the shoes by colour and put the ankles there: under a skirt the pose model only guesses the legs.
   python feet.py VIDEO MOTION.json FRONT.png OUT.json     (FRONT = the picture the character was built from, from this video)
Writes OUT.json plus OUT.jpg: check that the circles sit on the shoes. Use when the ankles in motion/overlay.mp4 miss the feet."""
import argparse
from common import *
from scipy.ndimage import median_filter, gaussian_filter1d
a = argparse.ArgumentParser()
for n in ("video", "motion", "front", "out"): a.add_argument(n)
a = a.parse_args()
mo = json.load(open(a.motion)); im = np.array(mo["image"]); W, H = mo["size"]; fps = mo["fps"]
f0 = imread(a.front); f0 = f0[..., :3]; al = matte(f0) > 127
lab = lambda x: cv2.cvtColor(x, cv2.COLOR_BGR2LAB).astype(np.float32)
ys, xs = np.nonzero(al); top, bot = np.percentile(ys, (0.2, 99.5)); h = bot - top
shoe = al.copy(); shoe[:int(bot - .07 * h)] = False
# shoe colours = hues of the lowest strip that floor, shadow and clothes do not have (brightness ignored: shadows fool it)
L0 = lab(f0); B = 40; lo_, hi_ = 98, 158
def bins(q): return [np.clip(((q[..., c] - lo_) / (hi_ - lo_) * B).astype(int), 0, B - 1) for c in (1, 2)]
def hist(m):
    h_ = np.zeros((B, B), np.float32); b_ = bins(L0[m]); np.add.at(h_, (b_[0], b_[1]), 1); h_ = cv2.GaussianBlur(h_, (0, 0), 1.0); return h_ / max(h_.sum(), 1) + 1e-4
lit = L0[..., 0] > 45
band = np.zeros_like(al); band[int(bot - .25 * h):] = True; floor = band & ~cv2.dilate(al.astype(np.uint8), np.ones((9, 9))).astype(bool)
sk = al.copy(); sk[:int(bot - .3 * h)] = False; sk[int(bot - .13 * h):] = False
rest_ = np.maximum(hist(floor), hist(sk & lit)); score = np.log(hist(shoe & lit) / rest_)
b0 = bins(L0); core = shoe & lit & (score[b0[0], b0[1]] > .7)            # second pass: without the shadow and skin in that strip
if core.sum() > 50: score = np.log(hist(core) / rest_)
# the histogram names the shoe hue; a graded distance towards it (0 = clothes, 1 = shoe) then tolerates changing light
if core.sum() < 50: core = shoe & lit
c1, c0 = np.median(L0[core], 0)[1:], np.median(L0[sk & lit], 0)[1:]; ax = c1 - c0; gap = np.linalg.norm(ax)
cf = np.median(L0[floor], 0)[1:]
print("hue gap shoe/clothes %.1f" % gap)
if gap < 4: sys.exit("shoes not distinguishable by colour: keep the original motion file")
sh = (im[:, 11] + im[:, 12]) / 2 * [W, H]; want = {k: i for i, k in enumerate(mo["frames"])}
out = np.full((len(im), 2, 2), np.nan); tiles = []; r = .055 * h; prev = None
for i, f in read_range(a.video, mo["frames"][0] / fps):
    if i > mo["frames"][-1]: break
    if i not in want: continue
    k = want[i]; q = lab(f[:H, :W]); t_ = (q[..., 1:] - c0) @ ax / gap ** 2; side_ = np.abs((q[..., 1:] - c0) @ np.array([-ax[1], ax[0]])) / gap ** 2
    m = np.where((q[..., 0] > 45) & (side_ < 1), np.clip((t_ - .45) * 3, -1.5, 1.5), -1.5).astype(np.float32)
    # a shoe is shoe-coloured, solid, and has floor right underneath (cloth of a similar hue has more cloth there)
    d0 = np.linalg.norm(q[..., 1:] - c0, axis=-1); d1 = np.linalg.norm(q[..., 1:] - c1, axis=-1); df = np.linalg.norm(q[..., 1:] - cf, axis=-1)
    body = ((np.minimum(d0, d1) < df) & (q[..., 0] > 45)).astype(np.float32); bw, bh = int(1.3 * r), int(.8 * r)
    solid = cv2.boxFilter(body, -1, (bw, bh), borderType=cv2.BORDER_CONSTANT); under = np.roll(solid, -int(1.0 * r), 0); under[-int(1.0 * r):] = 0
    m = cv2.boxFilter(np.clip(m, -1, 1), -1, (bw, bh), borderType=cv2.BORDER_CONSTANT) * 1.5 + 2 * solid - 2 * under + 1.5 * np.clip((np.arange(H)[:, None] - sh[k, 1]) / (bot - (sh[0, 1])), 0, 1.05).astype(np.float32)   # feet are low
    m[:int(sh[k, 1] + .19 * h)] = -9; m[:, :max(0, int(sh[k, 0] - .4 * h))] = -9; m[:, int(sh[k, 0] + .4 * h):] = -9
    pk = []
    for _ in range(2):
        _, v, _, (x, y) = cv2.minMaxLoc(m)
        if v < 1.6: break
        z = m[int(y + .6 * r):, max(0, int(x - 1.2 * r)):int(x + 1.2 * r)]       # hem corner right above a shoe: take the shoe
        if z.size:
            _, v2, _, (x2, y2) = cv2.minMaxLoc(z)
            if v2 > max(1.3, v - 1.1): x, y = x2 + max(0, int(x - 1.2 * r)), y2 + int(y + .6 * r)
        pk.append((x, y)); m[:, max(0, int(x - .95 * r)):int(x + .95 * r)] = -9      # the other foot is beside this one, never above it
    if len(pk) == 2: out[k] = sorted(pk, key=lambda p: -p[0])       # own left foot = right side of the image when facing us
    if k % 24 == 0 and len(tiles) < 15:
        t = f.copy(); [cv2.circle(t, p, int(r), (0, 255, 0), 3) for p in pk]; tiles.append(cv2.resize(t, (300, int(300 * H / W))))
while len(tiles) % 5: tiles.append(np.zeros_like(tiles[0]))
imwrite(Path(a.out).with_suffix(".jpg"), np.vstack([np.hstack(tiles[j:j + 5]) for j in range(0, len(tiles), 5)]))
ok = np.isfinite(out[:, 0, 0]); print(f"both shoes found in {ok.mean():.0%} of frames")
if ok.mean() < .5: sys.exit("shoes not distinguishable by colour: keep the original motion file")
for s in range(2):
    for c in range(2):
        v = np.interp(np.arange(len(out)), np.flatnonzero(ok), out[ok, s, c]); v = gaussian_filter1d(median_filter(v, 7, mode="nearest"), 2)
        im[:, 27 + s, c] = v / (W, H)[c]
im[:, 27:29, 1] -= .035 * h / H                                      # ankle sits above the middle of the shoe
mo["image"] = im.round(5).tolist(); mo["feet"] = "tracked"; json.dump(mo, open(a.out, "w"))
