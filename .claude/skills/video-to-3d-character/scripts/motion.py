"""Video -> per-frame 3D joints (motion.json) plus overlay.mp4 to check tracking.
   python motion.py VIDEO OUTDIR [--start S --end S] [--smooth 0.2] [--lock-root]"""
import argparse
from common import *
from scipy.signal import savgol_filter

a = argparse.ArgumentParser()
a.add_argument("video"); a.add_argument("out")
a.add_argument("--start", type=float, default=0); a.add_argument("--end", type=float)
a.add_argument("--smooth", type=float, default=0.2, help="window in seconds; lower keeps snappier motion, more jitter")
a.add_argument("--no-refine", action="store_true")
a.add_argument("--lock-root", action="store_true", help="in-place motion, e.g. when the camera moves")
a = a.parse_args()
out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
_, fps, _ = open_video(a.video)
NONE = (np.full((33, 3), np.nan), np.full((33, 2), np.nan), np.zeros(33))
def track(iso):
    lm = landmarker(video=True); R = []
    for i, f in read_range(a.video, a.start, a.end):
        c = isolate(f) if iso else (f, lambda q: q)
        r = c and unpack(lm.detect_for_video(mp_image(c[0]), int(i * 1000 / fps)))
        R.append((i, (r[0], c[1](r[1]), r[2]) if r else None))
    return R
rate = lambda R: sum(r is not None for _, r in R) / max(1, len(R))
R = track(False)
if rate(R) < .9:  # slower (matting every frame) but finds stylised characters / busy backgrounds
    print(f"pose in {rate(R):.0%} of frames; retrying with the character isolated", flush=True)
    R = max(R, track(True), key=rate)
if not R: sys.exit("no frames in this range")
idx = [i for i, _ in R]; ok = [r is not None for _, r in R]
W, Q, V = zip(*[r or NONE for _, r in R])
vw = None
for (i, r), (_, f) in zip(R, read_range(a.video, a.start, a.end)):
    h, w = f.shape[:2]
    vw = vw or cv2.VideoWriter(str(out / "overlay.mp4"), cv2.VideoWriter_fourcc(*"mp4v"), fps, (w, h))
    if r:
        p = (r[1] * [w, h]).astype(int)
        for s, e in SEGS + [(LSH, RSH), (LHIP, RHIP), (LSH, LHIP), (RSH, RHIP)]:
            cv2.line(f, tuple(map(int, p[s])), tuple(map(int, p[e])), (0, 255, 0), 2, cv2.LINE_AA)
    vw.write(f)
vw.release()
ok = np.array(ok)
if ok.sum() < 5:
    sys.exit("no usable human pose in this range")
W, Q, V = map(np.array, (W, Q, V))
t = np.arange(len(ok))


def clean(X):
    s = X.shape; X = X.reshape(len(X), -1).copy()
    for c in range(X.shape[1]):
        X[:, c] = np.interp(t, t[ok], X[ok, c])
    k = max(5, int(a.smooth * fps) | 1)
    return (savgol_filter(X, k, 2, axis=0) if k <= len(X) else X).reshape(s)


W, Q = clean(W), clean(Q)
# Root path: fit the metric skeleton to the pixels (weak perspective), depth from its scale.
px = Q * [w, h]; body = [LSH, RSH, LHIP, RHIP, LKN, RKN, LAN, RAN]
scale = []
for P, q in zip(W[:, body], px[:, body]):
    x = np.stack([P[:, 0], -P[:, 2]], 1); x = x - x.mean(0); y = q - q.mean(0)
    scale.append((x * y).sum() / (x * x).sum())
scale = np.array(scale); k = max(5, int(fps) | 1)
if k <= len(scale):
    scale = savgol_filter(scale, k, 1)
hip = (px[:, LHIP] + px[:, RHIP]) / 2
root = np.stack([(hip[:, 0] - w / 2) / scale, 1.2 * max(w, h) / scale, -(hip[:, 1] - h / 2) / scale], 1)
root -= root[0]
if a.lock_root:
    root[:] = 0
# 2D landmarks are more accurate than the 3D guess: take left/right and up/down from the image, depth from 3D
if not a.no_refine:
    d = px - hip[:, None]
    W[..., 0] = d[..., 0] / scale[:, None]; W[..., 2] = -d[..., 1] / scale[:, None]
json.dump(dict(fps=fps, frames=idx, size=[w, h], start=a.start, detected=float(ok.mean()),
               joints=np.round(W, 5).tolist(), root=np.round(root, 5).tolist(),
               image=np.round(Q, 5).tolist(), visibility=np.round(V, 3).tolist()),
          open(out / "motion.json", "w"))
print(f"{len(ok)} frames, pose found in {ok.mean():.0%}, low-visibility joints: "
      f"{[j for j in range(11, 33) if V[ok][:, j].mean() < .5]}")
