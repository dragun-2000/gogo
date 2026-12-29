"""Character that holds still while seen from all sides -> measured mesh with real texture.
   python multi_view.py VIDEO OUTDIR [--start S --end S] [--frames 80] [--background auto|moving|static] [--quality 1]
background: moving = the camera walks around; static = turntable (character spins, camera fixed).
quality: 0 full resolution (slow), 1 half, 2 quarter. Outputs model.glb, joints.json, score.json, views_check.png"""
import argparse, shutil, time, warnings
warnings.filterwarnings("ignore", "All-NaN")
from common import *
a = argparse.ArgumentParser()
a.add_argument("video"); a.add_argument("out")
a.add_argument("--start", type=float, default=0); a.add_argument("--end", type=float)
a.add_argument("--frames", type=int, default=80); a.add_argument("--faces", type=int, default=100000)
a.add_argument("--background", default="auto", choices=["auto", "moving", "static"]); a.add_argument("--quality", type=int, default=1)
a.add_argument("--grid", type=int, default=256); a.add_argument("--tex", type=int, default=2048)
a.add_argument("--resume", action="store_true", help="reuse the solved cameras and stereo in OUTDIR/work")
a = a.parse_args()
import pycolmap, trimesh
from skimage.metrics import structural_similarity
out = Path(a.out).resolve(); wk = out / "work"
if wk.exists() and not a.resume: shutil.rmtree(wk)
if not a.resume: [(wk / d).mkdir(parents=True) for d in ("images", "sfm_masks", "matte", "sparse")]
t0 = time.time(); say = lambda *s: print(f"[{time.time() - t0:5.0f}s]", *s, flush=True)

def solve():
    # sharpest frame of each time slice: motion blur is what ruins photogrammetry
    cap, fps, n = open_video(a.video); cap.release()
    span = int(((min(a.end, n / fps) if a.end else n / fps) - a.start) * fps); per = max(1, span // a.frames)
    best = {}
    for i, f in read_range(a.video, a.start, a.end):
        b = (i - int(a.start * fps)) // per; s = sharpness(f)
        if b not in best or s > best[b][0]: best[b] = (s, f)
    mats = []; frames = [best[b][1] for b in sorted(best)]
    for k, f in enumerate(frames):
        al = matte(f); mats.append(al)
        imwrite(wk / "images" / f"{k:04d}.png", f); imwrite(wk / "matte" / f"{k:04d}.png", al)
    say(len(frames), "frames + mattes")
    bg = a.background
    if bg == "auto":
        d = []
        for k in range(0, len(frames) - 5, 5):
            m = (cv2.dilate(mats[k], np.ones((25, 25))) < 20) & (cv2.dilate(mats[k + 5], np.ones((25, 25))) < 20)
            d.append(np.abs(frames[k].astype(int) - frames[k + 5]).mean(2)[m].mean())
        bg = "static" if np.median(d) < 4 else "moving"
    say("background:", bg)
    ro = pycolmap.ImageReaderOptions()
    if bg == "static":  # a still background would convince the solver that the camera never moved
        for k, al in enumerate(mats):
            imwrite(wk / "sfm_masks" / f"{k:04d}.png.png", cv2.dilate((al > 127).astype(np.uint8) * 255, np.ones((5, 5))))
        ro.mask_path = str(wk / "sfm_masks")
    db = wk / "db.db"
    pycolmap.extract_features(db, wk / "images", camera_mode=pycolmap.CameraMode.SINGLE, reader_options=ro, device=pycolmap.Device.cpu)
    pycolmap.match_exhaustive(db, device=pycolmap.Device.cpu)
    recs = pycolmap.incremental_mapping(db, wk / "images", wk / "sparse")
    if not recs: sys.exit("camera solve failed: not enough texture/overlap, or the character moved")
    bi = max(recs, key=lambda k: recs[k].num_reg_images()); rec = recs[bi]
    say(f"cameras solved for {rec.num_reg_images()}/{len(frames)} frames, reprojection error {rec.compute_mean_reprojection_error():.2f}px")
    if rec.num_reg_images() < 12: sys.exit("too few views solved for a reliable model")
    pycolmap.undistort_images(wk / "dense", wk / "sparse" / str(bi), wk / "images")
if not a.resume: solve()
und = pycolmap.Reconstruction(wk / "dense" / "sparse")
cams = {}
for im in und.images.values():
    c = und.cameras[im.camera_id]; T = im.cam_from_world; T = T() if callable(T) else T
    f = imread(wk / "dense" / "images" / im.name)
    al = matte(f); cams[im.name] = (c.calibration_matrix() @ T.matrix(), f, al, T)
(wk / "dmask").mkdir(exist_ok=True)
for nme, (_, _, al, _) in cams.items():
    imwrite(wk / "dmask" / (Path(nme).stem + ".mask.png"), (al > 127).astype(np.uint8))

def mvs(exe, *args):
    r = subprocess.run([tool(exe), "-w", str(wk / "dense"), *map(str, args)], capture_output=True, text=True, cwd=wk / "dense")
    if r.returncode:
        sys.exit(f"{exe} failed\n{(r.stdout + r.stderr)[-1500:]}")
    say(exe)
if not a.resume: mvs("InterfaceCOLMAP.exe", "-i", wk / "dense", "-o", "s.mvs", "--image-folder", str(wk / "dense" / "images") + os.sep)
if not a.resume: mvs("DensifyPointCloud.exe", "-i", "s.mvs", "-o", "d.mvs", "-m", wk / "dmask", "--ignore-mask-label", 0, "--resolution-level", a.quality, "--crop-to-roi", 0)
pts = ply_points(wk / "dense" / "d.ply")

# Shape = silhouettes of every view (robust on plain clothing, where stereo is noisy) refined by stereo points
names = sorted(cams); lo, hi = np.percentile(pts, .5, 0), np.percentile(pts, 99.5, 0); pad = (hi - lo).max() * .08
lo, hi = lo - pad, hi + pad; vs = (hi - lo).max() / a.grid; dim = np.ceil((hi - lo) / vs).astype(int)
grid = np.stack(np.meshgrid(*[np.arange(d) for d in dim], indexing="ij"), -1).reshape(-1, 3) * vs + lo
occ = np.zeros((len(names), len(grid)), np.uint8)
for i, nme in enumerate(names):
    P, f, al, _ = cams[nme]; bl = cv2.GaussianBlur(al, (0, 0), 1.0)
    X = grid.astype(np.float32) @ P[:, :3].T.astype(np.float32) + P[:, 3].astype(np.float32); u = X[:, :2] / X[:, 2:]
    inn = (u[:, 0] >= 0) & (u[:, 1] >= 0) & (u[:, 0] < f.shape[1]) & (u[:, 1] < f.shape[0]) & (X[:, 2] > 0)
    occ[i] = 255                                   # outside the picture = no evidence, do not carve
    q = u[inn].astype(int); occ[i, inn] = bl[q[:, 1], q[:, 0]]
kth = max(1, int(.06 * len(names)))                # tolerate a few bad mattes
vol = np.partition(occ, kth, axis=0)[kth].reshape(dim).astype(np.float32); del occ, grid
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
v, fc, _, _ = marching_cubes(np.pad(gaussian_filter(vol, .8), 1), 127)
m = trimesh.Trimesh((v - 1) * vs + lo, fc)
m = max(m.split(only_watertight=False), key=lambda c: c.area)
if m.volume < 0: m.invert()
trimesh.smoothing.filter_taubin(m, iterations=10)
if len(m.faces) > a.faces: m = m.simplify_quadric_decimation(face_count=a.faces)
tree = cKDTree(pts); V0, N0 = np.array(m.vertices), np.array(m.vertex_normals)
dist, nb = tree.query(V0, k=12, distance_upper_bound=8 * vs)
ok_ = np.isfinite(dist); dlt = np.where(ok_[..., None], pts[np.where(ok_, nb, 0)] - V0[:, None], 0)
al_n = (dlt * N0[:, None]).sum(-1); lat = np.linalg.norm(dlt - al_n[..., None] * N0[:, None], axis=-1)
ok_ &= lat < 3 * vs; cnt = ok_.sum(1)
off = np.where(cnt >= 4, np.nanmedian(np.where(ok_, al_n, np.nan), 1), 0) if ok_.any() else np.zeros(len(V0))
off = np.clip(np.nan_to_num(off), -8 * vs, vs)     # stereo may dent the hull, hardly ever inflate it
L = trimesh.smoothing.laplacian_calculation(m)
for _ in range(12): off = .5 * off + .5 * (L @ off)
m.vertices = V0 + N0 * off[:, None]; trimesh.smoothing.filter_taubin(m, iterations=4)
say(f"mesh {len(m.faces)} faces")

# Texture = the video's own pixels, from the views that see each spot most squarely
import xatlas
V, F_ = np.array(m.vertices), np.array(m.faces)
vmap, tri_, uv_ = xatlas.parametrize(V.astype(np.float32), F_.astype(np.uint32)); tri_ = tri_.astype(int); SZ = a.tex
_, tf, tb = raster(uv_ * SZ, tri_, np.zeros(len(uv_)), SZ); tx = tf >= 0; cc = tri_[tf[tx]]
pos = (V[vmap][cc] * tb[tx][..., None]).sum(1); nr = (np.array(m.vertex_normals)[vmap][cc] * tb[tx][..., None]).sum(1)
acc = np.zeros((len(pos), 3), np.float32); ws = np.zeros((len(pos), 1), np.float32)
seen = np.zeros(len(pos), bool)
for nme in names:
    P, f, al, T = cams[nme]; X = V @ P[:, :3].T + P[:, 3]
    zb, _, _ = raster(X[:, :2] / X[:, 2:], F_, X[:, 2], f.shape[:2])
    near = cv2.erode(np.where(np.isfinite(zb), zb, 1e9).astype(np.float32), np.ones((3, 3)))
    Y = pos @ P[:, :3].T + P[:, 3]; u = Y[:, :2] / Y[:, 2:]
    q = np.clip(u.astype(int), 0, [f.shape[1] - 1, f.shape[0] - 1]); C = -T.rotation.matrix().T @ T.translation
    d = C - pos; d /= np.linalg.norm(d, axis=1, keepdims=True); fa = np.clip((nr * d).sum(1), 0, 1)
    inner = cv2.GaussianBlur(cv2.erode((al > 200).astype(np.float32), np.ones((5, 5))), (0, 0), 1.5)
    w_ = (fa ** 10 * (fa > .15) * (Y[:, 2] < near[q[:, 1], q[:, 0]] + 3 * vs))[:, None].astype(np.float32) * sample(inner, u)
    acc += sample(f[..., ::-1], u) * w_; ws += w_; seen |= w_[:, 0] > 1e-6
ok_ = seen
if (~ok_).any():                                   # never seen by any view: nearest seen colour
    _, ii = cKDTree(pos[ok_]).query(pos[~ok_]); acc[~ok_] = (acc[ok_] / ws[ok_])[ii]; ws[~ok_] = 1
img = np.zeros((SZ, SZ, 3), np.float32); img[tx] = acc / ws
from PIL import Image
img = Image.fromarray(pad_texture(img, tx).clip(0, 255).astype(np.uint8)); covered = float(ok_.mean())
mat = trimesh.visual.material.PBRMaterial(baseColorTexture=img, metallicFactor=0.0, roughnessFactor=.9)
m = trimesh.Trimesh(V[vmap], tri_, process=False, visual=trimesh.visual.TextureVisuals(uv=np.c_[uv_[:, 0], 1 - uv_[:, 1]], material=mat))
say(f"texture: {covered:.0%} of the surface covered by video pixels")

# joints: triangulate the 2D pose over all solved cameras
lm = landmarker(); obs = []
for P, f, al, T in cams.values():
    r = find_pose(lm, f, al)
    if r: obs.append((P, r[1] * [f.shape[1], f.shape[0]], r[2], r[0]))
def tri(j):
    o = [(P, q[j], v[j]) for P, q, v, _ in obs if v[j] > .5]
    if len(o) < 4: return None
    keep = np.ones(len(o), bool)
    for _ in range(6):  # drop views where left/right was confused
        A = np.concatenate([np.stack([q[0] * P[2] - P[0], q[1] * P[2] - P[1]]) * v for (P, q, v), k in zip(o, keep) if k])
        X = np.linalg.svd(A)[2][-1]; X = X / X[3]
        e = np.array([np.linalg.norm((P @ X)[:2] / (P @ X)[2] - q) for P, q, _ in o])
        k2 = e <= max(8, 1.5 * np.median(e))
        if (k2 == keep).all(): break
        keep = k2
    return X[:3]
J = [tri(j) for j in range(33)] if len(obs) >= 4 else [None] * 33
need = [NOSE, LEAR, REAR, *range(LSH, RWR + 1), *range(LHIP, RAN + 1), LTO, RTO]
rigged = all(J[j] is not None for j in need)
Vw = np.array(m.vertices)
if rigged:
    fb = {17: LWR, 18: RWR, 19: LWR, 20: RWR, LHE: LAN, RHE: RAN}
    J = np.array([J[j] if J[j] is not None else J[fb.get(j, NOSE)] for j in range(33)])
    up = (J[LSH] + J[RSH]) / 2 - (J[LAN] + J[RAN]) / 2; up /= np.linalg.norm(up)
    left = J[LSH] - J[RSH] + J[LHIP] - J[RHIP]; left -= up * (left @ up); left /= np.linalg.norm(left)
    R = np.stack([left, np.cross(up, left), up])   # canonical: faces -Y, Z up
else:  # no human pose: use the cameras' average up
    up = -np.mean([T.matrix()[1, :3] for *_, T in cams.values()], 0); up /= np.linalg.norm(up)
    x = np.cross(up, [0.3, 0.5, 0.8]); x /= np.linalg.norm(x); R = np.stack([x, np.cross(up, x), up])
VB = Vw @ R.T; lo, hi = VB.min(0), VB.max(0); k = 1.7 / (hi[2] - lo[2]); org = np.array([(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]])
if rigged:
    Jc = (J @ R.T - org) * k
    json.dump(dict(joints=Jc.tolist()), open(out / "joints.json", "w"))
g = m.copy(); q = (VB - org) * k; g.vertices = np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1)
g.export(out / "model.glb")
say("model.glb", len(g.faces), "faces; joints", "ok" if rigged else "NOT found (cannot rig)")

# score: re-render from solved cameras and compare with the video frames
tex = np.array(img)
uv = np.array(m.visual.uv); Fc = np.array(m.faces); th, tw = tex.shape[:2]; res, strip = [], []
for nme in sorted(cams)[::max(1, len(cams) // 8)][:8]:
    P, f, al, _ = cams[nme]; s = 480 / f.shape[0]; h, w = 480, round(f.shape[1] * s)
    f, al = cv2.resize(f, (w, h), interpolation=cv2.INTER_AREA), cv2.resize(al, (w, h))
    X = np.c_[Vw, np.ones(len(Vw))] @ P.T; _, fid, bc = raster(X[:, :2] / X[:, 2:] * s, Fc, X[:, 2], (h, w))
    hit = fid >= 0; t = (uv[Fc[fid[hit]]] * bc[hit][..., None]).sum(1)
    ren = np.full((h, w, 3), 200, np.uint8)
    ren[hit] = sample(tex, np.c_[t[:, 0] * tw, (1 - t[:, 1]) * th])[:, ::-1]
    A = al[..., None] / 255; tr = (f * A + 200 * (1 - A)).astype(np.uint8); ref = al > 127
    x, y, ww, hh = cv2.boundingRect((ref | hit).astype(np.uint8)); b = np.s_[y:y + hh, x:x + ww]; both = ref & hit
    res.append(((ref & hit).sum() / (ref | hit).sum(), structural_similarity(tr[b], ren[b], channel_axis=2),
                10 * np.log10(255 ** 2 / ((tr[both].astype(float) - ren[both]) ** 2).mean())))
    strip.append(np.vstack([tr, ren]))
imwrite(out / "views_check.png", np.hstack(strip)); r = np.mean(res, 0)
sc = dict(views_solved=len(cams), views_used=len(list((wk / "images").glob("*.png"))), silhouette_iou=round(r[0], 3), ssim=round(r[1], 3), psnr_db=round(r[2], 1), texture_from_video=round(covered, 3))
json.dump(sc, open(out / "score.json", "w"), indent=1); say(json.dumps(sc))
