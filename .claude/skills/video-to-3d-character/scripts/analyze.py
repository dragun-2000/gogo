"""Look at the video before choosing a method.
   python analyze.py VIDEO OUTDIR [--start S --end S]
Writes report.json and contact.jpg (labelled samples; look at it)."""
import argparse
from common import *

a = argparse.ArgumentParser()
a.add_argument("video"); a.add_argument("out")
a.add_argument("--start", type=float, default=0); a.add_argument("--end", type=float)
a.add_argument("--samples", type=int, default=48)
a = a.parse_args()
out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
cap, fps, n = open_video(a.video); cap.release()
span = (min(a.end, n / fps) if a.end else n / fps) - a.start
step = max(1, int(span * fps / a.samples))
lm = landmarker()
rows, thumbs, limbs = [], [], []
for i, f in read_range(a.video, a.start, a.end, step):
    h, w = f.shape[:2]
    r = find_pose(lm, f)
    row = dict(frame=i, t=round(i / fps, 3), sharp=round(sharpness(f), 1), pose=r is not None)
    if r:
        P, q, v = r
        T = torso(P)
        limbs.append(np.concatenate([(lambda d: T.T @ d / np.linalg.norm(d))(P[e] - P[s]) for s, e in SEGS]))
        inside = ((q > 0.01) & (q < 0.99)).all(1)
        row.update(yaw=round(yaw_deg(P)), full_body=bool(inside[[NOSE, LAN, RAN]].all()),
                   visible=round(float(v[LSH:].mean()), 2),
                   clear=round(float(min(np.linalg.norm(P[h_][[0, 2]] - P[b][[0, 2]]) for h_ in (LWR, RWR, 19, 20)
                                         for b in (NOSE, LEAR, REAR, LHIP, RHIP, LSH, RSH))), 2),
                   height_px=int((q[:, 1].max() - q[:, 1].min()) * h))
    rows.append(row)
    t = cv2.resize(f, (int(w * 220 / h), 220))
    cv2.putText(t, f"{row['t']}s yaw {row.get('yaw', '-')}", (4, 16), 0, 0.45, (0, 0, 255), 1, cv2.LINE_AA)
    thumbs.append(t)
cols = max(1, 1600 // thumbs[0].shape[1])
thumbs += [np.zeros_like(thumbs[0])] * (-len(thumbs) % cols)
imwrite(out / "contact.jpg", np.vstack([np.hstack(thumbs[k:k + cols]) for k in range(0, len(thumbs), cols)]))

P = [r for r in rows if r["pose"]]
bins = sorted({int((r["yaw"] % 360) // 45) * 45 for r in P})
# mean angular spread of the limbs relative to the torso: low = character holds a pose
spread = float(np.degrees(np.std(np.array(limbs), 0).mean())) if len(limbs) > 2 else None
rate = len(P) / len(rows)
rep = dict(video=str(a.video), fps=fps, duration_s=round(n / fps, 2), size=[w, h],
           pose_detected=round(rate, 2), yaw_bins_seen=bins, view_coverage=f"{len(bins)}/8",
           limb_spread_deg=spread and round(spread, 1),
           full_body_ratio=round(sum(r["full_body"] for r in P) / max(1, len(P)), 2),
           char_height_px=int(np.median([r["height_px"] for r in P])) if P else None, samples=rows)
if rate < .5:
    rep["suggest"] = "no reliable human pose: non-humanoid, too small, or cropped. multi may still give a mesh if it is static; motion will not work."
elif len(bins) >= 6:
    rep["suggest"] = "seen all around: open contact.jpg. If the character HOLDS its pose use multi; if it moves use single"
else:
    rep["suggest"] = "single (few angles): unseen sides will be invented"
good = [r for r in P if r["full_body"] and abs(r["yaw"]) < 35]
if good:
    rep["best_front"] = max(good, key=lambda r: r["visible"] * r["height_px"] * np.log1p(r["sharp"]) * min(r["clear"], .35))["t"]
    rep["best_front_hand_clearance_m"] = max(r["clear"] for r in good if r["t"] == rep["best_front"])
(out / "report.json").write_text(json.dumps(rep, indent=1), encoding="utf-8")
print(json.dumps({k: v for k, v in rep.items() if k != "samples"}, indent=1))
