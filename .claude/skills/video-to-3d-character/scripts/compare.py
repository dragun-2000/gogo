"""Measure the result against the video and make a side-by-side.
   python compare.py VIDEO MOTION.json RENDERDIR OUTDIR     (RENDERDIR = <anim>/render/<clip>)
Both characters are cropped to their own silhouette box, so position/zoom do not matter:
the score covers shape, pose and appearance from the video's viewpoint only."""
import argparse
from common import *
from skimage.metrics import structural_similarity
a = argparse.ArgumentParser()
for n in ("video", "motion", "anim", "out"): a.add_argument(n)
a = a.parse_args()
out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
mo = json.load(open(a.motion)); fps = mo["fps"]
ren = {int(p.stem): p for p in Path(a.anim).glob("*.png")}
if not ren: sys.exit("no renders found: run animate first")
want = {mo["frames"][k]: k for k in ren if k < len(mo["frames"])}
S = 384; rows = []; tmp = out / "pairs"; tmp.mkdir(exist_ok=True)
for old in tmp.glob("*.png"): old.unlink()

def crop(bgr, al):
    x, y, w, h = cv2.boundingRect((al > 127).astype(np.uint8))
    if h < 8: return None
    s = (S - 24) / h; M = np.array([[s, 0, S / 2 - (x + w / 2) * s], [0, s, S / 2 - (y + h / 2) * s]])
    A = cv2.warpAffine(al, M, (S, S)); C = cv2.warpAffine(bgr, M, (S, S), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    k = A[..., None] / 255.; return (C * k + 200 * (1 - k)).astype(np.uint8), A > 127

n = 0
for i, f in read_range(a.video, mo["frames"][0] / fps):
    if i > max(want): break
    if i not in want: continue
    r = imread(ren[want[i]], cv2.IMREAD_UNCHANGED)
    L, R = crop(f, matte(f)), crop(r[..., :3], r[..., 3])
    if L is None or R is None: continue
    iou = (L[1] & R[1]).sum() / (L[1] | R[1]).sum()
    ssim = structural_similarity(L[0], R[0], channel_axis=2)
    rows.append((i, float(iou), float(ssim)))
    im = np.hstack([L[0], R[0]])
    cv2.putText(im, "video", (8, 20), 0, .55, (0, 0, 0), 1, cv2.LINE_AA)
    cv2.putText(im, f"3D  shape {iou:.0%}", (S + 8, 20), 0, .55, (0, 0, 0), 1, cv2.LINE_AA)
    imwrite(tmp / f"{n:05d}.png", im); n += 1
if not rows: sys.exit("nothing comparable")
step = sorted(ren)[1] - sorted(ren)[0] if len(ren) > 1 else 1
subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", str(fps / step), "-i", str(tmp / "%05d.png"),
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", str(out / "compare.mp4")], check=True)
q = np.array([x[1:] for x in rows])
rep = dict(frames=len(rows), silhouette_iou_mean=round(q[:, 0].mean(), 3), silhouette_iou_worst=round(q[:, 0].min(), 3),
           ssim_mean=round(q[:, 1].mean(), 3), worst_frame=rows[int(q[:, 0].argmin())][0],
           note="video viewpoint only; hidden sides are not measured")
json.dump({**rep, "per_frame": rows}, open(out / "similarity.json", "w"), indent=1)
print(json.dumps(rep, indent=1))
