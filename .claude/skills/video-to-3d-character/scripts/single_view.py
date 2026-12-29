"""Picture(s) or one video frame -> textured mesh + joints (TripoSR on CPU, real pixels projected on).
   python single_view.py FRONT.png OUTDIR [--back B.png] [--left L.png] [--right R.png] [--faces 60000] [--tex 2048]
   python single_view.py VIDEO.mp4 OUTDIR --time SECONDS
--left = picture taken from the CHARACTER's left side. All pictures must show the same pose; transparent PNGs keep
their own cut-out. Outputs model.glb, joints.json, reference.png, projection_check.png, score.json"""
import argparse, types, time
from common import *
a = argparse.ArgumentParser()
a.add_argument("video"); a.add_argument("out"); a.add_argument("--time", type=float)
for v_ in ("back", "left", "right"): a.add_argument("--" + v_)
a.add_argument("--faces", type=int, default=60000); a.add_argument("--tex", type=int, default=2048)
a.add_argument("--loose", action="store_true", help="extra pictures show another pose (frames of a turning video): use them for colour only")
a.add_argument("--keep", action="store_true", help="also save work.npz (position, colour, confidence per texel) for retouching")
a.add_argument("--res", type=int, default=256)
a = a.parse_args()
out = Path(a.out); out.mkdir(parents=True, exist_ok=True)

import truststore; truststore.inject_into_ssl()
import torch, trimesh, xatlas
from PIL import Image
from skimage.measure import marching_cubes
from skimage.metrics import structural_similarity
# TripoSR imports torchmcubes, which needs a C++/CUDA build; same contract via scikit-image
shim = types.ModuleType("torchmcubes")
def _mc(vol, th):
    v, f, _, _ = marching_cubes(vol.numpy(), th)
    return torch.from_numpy(v[:, ::-1].copy()), torch.from_numpy(f.astype(np.int64))
shim.marching_cubes = _mc
sys.modules["torchmcubes"] = shim
sys.path.insert(0, str(next(TOOLS.glob("TripoSR-*"))))
from tsr.system import TSR

PIC = {".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tif", ".tiff"}


def load(bgr):
    """isolate the character and centre it like TripoSR's training pictures"""
    if bgr is None:
        sys.exit("cannot read the picture")
    if bgr.dtype == np.uint16: bgr = (bgr // 257).astype(np.uint8)
    if bgr.ndim == 2: bgr = cv2.cvtColor(bgr, cv2.COLOR_GRAY2BGR)
    own = bgr.shape[2] == 4 and (bgr[..., 3] < 10).mean() > .05
    alpha, bgr = bgr[..., 3] if own else None, bgr[..., :3].copy()
    alpha = matte(bgr) if alpha is None else alpha
    n, lab, st, _ = cv2.connectedComponentsWithStats((alpha > 127).astype(np.uint8))
    if n < 2:
        sys.exit("no foreground character found")
    alpha = np.where(lab == 1 + st[1:, 4].argmax(), alpha, 0).astype(np.uint8)
    x, y, w, h = cv2.boundingRect((alpha > 127).astype(np.uint8)); side = max(w, h) / 0.85
    x0, y0 = x + w / 2 - side / 2, y + h / 2 - side / 2
    M = np.array([[N / side, 0, -x0 * N / side], [0, N / side, -y0 * N / side]])
    fl = cv2.INTER_AREA if side > N else cv2.INTER_CUBIC
    rgb = cv2.warpAffine(cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB), M, (N, N), flags=fl, borderMode=cv2.BORDER_REPLICATE)
    return bgr, alpha, M, rgb, cv2.warpAffine(alpha, M, (N, N), flags=cv2.INTER_LINEAR)


is_pic = Path(a.video).suffix.lower() in PIC
if not is_pic and a.time is None: sys.exit("a video needs --time")
src = imread(a.video, cv2.IMREAD_UNCHANGED) if is_pic else next(f for _, f in read_range(a.video, a.time))
if src is None: sys.exit("cannot read the picture")
N = int(np.clip(max(src.shape[:2]), 1024, 2048))   # keep the detail of large pictures
frame, alpha, M, rgb, al = load(src)
H, W = frame.shape[:2]
A = al[..., None] / 255.0
Image.fromarray(np.dstack([rgb, al])).save(out / "reference.png")
extra = {k: load(imread(getattr(a, k), cv2.IMREAD_UNCHANGED)) for k in ("back", "left", "right") if getattr(a, k)}
TURN = dict(front=0, back=180, left=90, right=-90)
def turned(P, view):
    t = np.radians(TURN[view]); c_, s_ = np.cos(t), np.sin(t)
    return np.stack([P[:, 0] * c_ + P[:, 1] * s_, -P[:, 0] * s_ + P[:, 1] * c_, P[:, 2]], 1)

t0 = time.time()
model = TSR.from_pretrained(str(MODELS / "triposr"), "config.yaml", "model.ckpt")
model.renderer.set_chunk_size(16384)
img = Image.fromarray((rgb * A + 127.5 * (1 - A)).astype(np.uint8)).resize((512, 512), Image.LANCZOS)
with torch.no_grad():
    codes = model([img], device="cpu")
    m = model.extract_mesh(codes, False, resolution=a.res)[0]
m = max(m.split(only_watertight=False), key=lambda c: len(c.faces))
if m.volume < 0:
    m.invert()
trimesh.smoothing.filter_taubin(m, iterations=8)
if len(m.faces) > a.faces:
    m = m.simplify_quadric_decimation(face_count=a.faces)
print(f"mesh {len(m.vertices)} v / {len(m.faces)} f, {time.time() - t0:.0f}s", flush=True)

# TripoSR input camera: at +X, distance 1.9, fovy 40, up Z
D, F = 1.9, 0.5 / np.tan(np.radians(20))
def project(P):
    z = D - P[:, 0]
    return np.stack([0.5 + F * P[:, 1] / z, 0.5 - F * P[:, 2] / z], 1) * N, z

# A side picture shows the true depth profile: stretch each height slice of the guess to match it
side_v = "left" if "left" in extra else "right" if "right" in extra else None
if side_v and not a.loose:
    sil = extra[side_v][4] > 127; rows_ = np.flatnonzero(sil.any(1)); V = np.array(m.vertices)
    lo_, hi_ = V[:, 2].min(), V[:, 2].max(); unit = (hi_ - lo_) / (rows_[-1] - rows_[0])
    nb = 80; zc = (V[:, 2] - lo_) / (hi_ - lo_) * (nb - 1); T_ = np.full((nb, 4), np.nan)
    sgn = -1 if side_v == "left" else 1            # front of the body points to picture-left in the left view
    for b_ in range(nb):
        q = V[np.abs(zc - b_) < 1, 0]; row = np.flatnonzero(sil[int(rows_[-1] - b_ / (nb - 1) * (rows_[-1] - rows_[0]))])
        if len(q) > 3 and len(row):
            e = np.sort(sgn * (np.array([row[0], row[-1]]) - N / 2) * unit); T_[b_] = [q.min(), q.max(), *e]
    ok_ = ~np.isnan(T_[:, 0]); T_ = np.stack([np.interp(np.arange(nb), np.flatnonzero(ok_), T_[ok_, c_]) for c_ in range(4)], 1)
    from scipy.ndimage import gaussian_filter1d
    T_[:, 2:] -= np.median(T_[:, 2:].mean(1) - T_[:, :2].mean(1)); T_ = gaussian_filter1d(T_, 1.5, axis=0)
    k_ = [np.interp(zc, np.arange(nb), T_[:, c_]) for c_ in range(4)]
    V[:, 0] = k_[2] + (V[:, 0] - k_[0]) / np.maximum(k_[1] - k_[0], 1e-3) * (k_[3] - k_[2]); m.vertices = V
V = np.array(m.vertices); Fc = np.array(m.faces)
px, z = project(V)
zb, fid, _ = raster(px, Fc, z, N)
mask, ref = fid >= 0, al > 127
iou0 = (mask & ref).sum() / (mask | ref).sum()
# Correct residual framing error: match silhouette boxes, so pixels land on the right surface
def box(m_): r = cv2.boundingRect(m_.astype(np.uint8)); return np.array(r[:2]), np.array(r[2:])
(pm, sm), (pr, sr) = box(mask), box(ref)
g = sr / sm; off = pr - pm * g
to_ref = lambda p: p * g + off
# The guess is a few pixels off (arms, hair). Slide it in the picture plane until its own render lines up with the picture
with torch.no_grad():
    vc = model.renderer.query_triplane(model.decoder, torch.from_numpy(V).float(), codes[0])["color"].numpy()
n_ = 512; q_ = n_ / N; flow = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def gray(c, m_):  # silhouette dominates, inner detail assists
    return np.clip(cv2.GaussianBlur((m_ * (120 + .5 * c.mean(2))).astype(np.float32), (0, 0), 1.2), 0, 255).astype(np.uint8)
goal = gray(cv2.resize(rgb, (n_, n_), interpolation=cv2.INTER_AREA).astype(np.float32), cv2.resize(al, (n_, n_), interpolation=cv2.INTER_AREA) / 255.0)
deg = np.bincount(Fc.ravel(), minlength=len(V))[:, None]
for it in range(6):
    pq = to_ref(project(V)[0]) * q_; _, f_, b_ = raster(pq, Fc, project(V)[1], n_); h_ = f_ >= 0
    im_ = np.zeros((n_, n_, 3), np.float32); im_[h_] = (vc[Fc[f_[h_]]] * b_[h_][..., None]).sum(1) * 255
    fl = flow.calc(gray(im_, h_.astype(np.float32)), goal, None)
    wm = cv2.GaussianBlur(h_.astype(np.float32), (0, 0), 4)[..., None] + 1e-3
    fl = cv2.GaussianBlur(fl * h_[..., None], (0, 0), 4) / wm
    mv = sample(fl, pq) / q_ / g / N * (D - V[:, :1]) / F
    for _ in range(3):                             # keep neighbours together
        t_ = np.zeros_like(mv)
        for e0, e1 in ((0, 1), (1, 2), (2, 0)): np.add.at(t_, Fc[:, e0], mv[Fc[:, e1]])
        mv = t_ / np.maximum(deg, 1)
    V[:, 1] += mv[:, 0]; V[:, 2] -= mv[:, 1]
m.vertices = V; V = np.array(m.vertices); px, z = project(V)
zb2, fid2, _ = raster(to_ref(px), Fc, z, N)
iou = ((fid2 >= 0) & ref).sum() / ((fid2 >= 0) | ref).sum()

vmap, tri, uv = xatlas.parametrize(V.astype(np.float32), Fc.astype(np.uint32))
S = a.tex
_, tf, tb = raster(uv * S, tri.astype(int), np.zeros(len(uv)), S)
tx = tf >= 0
c = tri[tf[tx]].astype(int)
pos = (V[vmap][c] * tb[tx][..., None]).sum(1)
nrm = (np.array(m.vertex_normals)[vmap][c] * tb[tx][..., None]).sum(1)
nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-9
with torch.no_grad():
    col = torch.cat([model.renderer.query_triplane(model.decoder, b, codes[0])["color"]
                     for b in torch.from_numpy(pos).float().split(200000)]).numpy().astype(np.float32)
num, den, best = 0, 0, np.zeros((len(pos), 1))
for vw, (_, _, _, rgb_, al_) in {"front": (0, 0, 0, rgb, al), **extra}.items():
    Vt, Pt, Nt = turned(V, vw), turned(pos, vw), turned(nrm, vw); pv, zv = project(Vt)
    (pm_, sm_), (pr_, sr_) = box(raster(pv, Fc, zv, N)[1] >= 0), box(al_ > 127); g_ = sr_ / sm_; o_ = pr_ - pm_ * g_
    other = vw != "front" and (a.loose or not .87 < g_[0] / g_[1] < 1.15)
    if other:   # arms held differently in this picture: match height and head only
        def head_x(m_): y_ = np.flatnonzero(m_.any(1)); t_ = m_[y_[0]:y_[0] + int(np.ptp(y_) * .3)]; return np.median(np.nonzero(t_)[1])
        g_ = np.array([g_[1], g_[1]]); mm = raster(pv, Fc, zv, N)[1] >= 0
        o_ = np.array([head_x(al_ > 127) - head_x(mm) * g_[0], pr_[1] - pm_[1] * g_[1]])
        print(vw, "picture has another pose: aligned by head and height", flush=True)
    zb_, _, _ = raster(pv * g_ + o_, Fc, zv, N); p, d = project(Pt); p = p * g_ + o_ if vw != "front" else to_ref(p)
    view = np.array([D, 0, 0]) - Pt; view /= np.linalg.norm(view, axis=1, keepdims=True); facing = (Nt * view).sum(1)
    pi = np.clip(p.astype(int), 0, N - 1)
    near = cv2.erode(np.where(np.isfinite(zb_), zb_, 9).astype(np.float32), np.ones((3, 3)))
    vis = d < near[pi[:, 1], pi[:, 0]] + 0.02
    inner = cv2.GaussianBlur(cv2.erode((al_ > 200).astype(np.float32), np.ones((5, 5))), (0, 0), 3)
    if a.loose:                                    # a picture edge never falls exactly on the mesh edge: keep off depth steps, or gun paint lands on the coat
        zf = np.where(np.isfinite(zb_), zb_, 9).astype(np.float32); step = (cv2.dilate(zf, np.ones((3, 3))) - cv2.erode(zf, np.ones((3, 3))) > .05) & (zf < 9)
        far = zf > cv2.erode(zf, np.ones((9, 9))) + .04                            # only the surface behind the step is suspect
        safe = cv2.GaussianBlur(1 - (cv2.dilate(step.astype(np.uint8), np.ones((9, 9))) & far).astype(np.float32), (0, 0), 1.5)
    lim = .1 if vw in ("front", "back") else .5      # side pictures see arms end-on, over the torso
    w_ = np.clip((facing - lim) / 0.25, 0, 1)[:, None] * vis[:, None] * np.clip(sample(inner, p) * 2 - .3, 0, 1)
    if a.loose: w_ = w_ * np.clip(sample(safe, p) * 2 - 1, 0, 1)
    if other:                                      # arms are elsewhere in that picture: only colour the trunk, head and hair
        hb = V[V[:, 2] > V[:, 2].min() + .7 * np.ptp(V[:, 2])][:, 1]; mid_, half_ = np.median(hb), np.percentile(np.abs(hb - np.median(hb)), 98) * 1.05
        w_ = w_ * np.clip((half_ - np.abs(pos[:, 1:2] - mid_)) / (.1 * half_) + 1, 0, 1)
    # backlight glows along outlines: prefer the inside of each picture
    deep = cv2.distanceTransform((al_ > 127).astype(np.uint8), cv2.DIST_L2, 3) / N
    w_ = w_ * (1 if vw == "front" else np.clip(sample(deep, p) / .02, 0, 1)); core_ = np.clip(sample(deep, p) / .03, 0, 1) * (w_ > .6)
    core = core_ if vw == "front" else np.maximum(core, core_)
    if vw == "front": w_front = np.clip((facing - .05) / .1, 0, 1)[:, None] * vis[:, None]; p_front = p; front_ok = (w_ > .6)[:, 0] & (core_[:, 0] > .9)
    elif other: w_ = w_ * (1 - w_front)            # another pose must never paint over what the front picture shows
    b_ = w_ * np.maximum(facing, 0)[:, None] ** 4 * (4 if vw == "front" else 1)   # the face picture wins ties
    num = num + sample(rgb_, p) / 255 * b_; den = den + b_; best = np.maximum(best, w_)
wt = best
# Slivers no picture shows squarely: borrow the nearest real colour; only large unseen areas keep the AI's guess
from scipy.spatial import cKDTree
sure = (wt[:, 0] > .6) & (core[:, 0] > .9)
if sure.sum() < 500: sure = wt[:, 0] > .6
if sure.any():
    real = (num / np.maximum(den, 1e-9))[sure]; pick = np.random.default_rng(0).permutation(sure.sum())[:60000]    # many spread neighbours = smooth fill, no patches
    dd, ii = cKDTree(np.c_[pos, nrm * .06][sure][pick]).query(np.c_[pos, nrm * .06][~sure], k=24, workers=-1)
    q_w = 1 / (dd + .01) ** 2; q_w /= q_w.sum(1, keepdims=True); fill = (real[pick][ii] * q_w[..., None]).sum(1).astype(np.float32); dd = dd[:, 0]
    hb = V[V[:, 2] > V[:, 2].min() + .7 * np.ptp(V[:, 2])][:, 1]; out_ = np.abs(pos[:, 1] - np.median(hb)) > np.percentile(np.abs(hb - np.median(hb)), 98) * .8
    lim = out_[~sure] & (pos[~sure][:, 2] > V[:, 2].min() + .25 * np.ptp(V[:, 2]))
    if a.loose and lim.any() and (front_ok & out_).sum() > 500:      # hidden side of sleeves/hands: take it from their visible side, not from the hair behind
        so = np.flatnonzero(front_ok & out_); so = so[np.random.default_rng(0).permutation(len(so))[:40000]]; sc3 = np.array([.35, 1, 1])
        d3, i3 = cKDTree(pos[so] * sc3).query(pos[~sure][lim] * sc3, k=24, workers=-1); w3 = 1 / (d3 + .01) ** 2; w3 /= w3.sum(1, keepdims=True)
        fill[lim] = ((num / np.maximum(den, 1e-9))[so][i3] * w3[..., None]).sum(1); dd[lim] = d3[:, 0]
    near_ = np.clip(1.6 - dd / .05, 0, 1)[:, None] if not extra else np.clip(2 - dd / .3, 0, 1)[:, None]
    col[~sure] = fill * near_ + col[~sure] * (1 - near_)
if a.keep: keep = dict(tx=tx, pos=pos, nrm=nrm, col=num / np.maximum(den, 1e-9) * wt + col * (1 - wt), conf=(wt * core)[:, 0], pf=p_front / N, front=front_ok)
tex = np.zeros((S, S, 3), np.float32)
tex[tx] = num / np.maximum(den, 1e-9) * wt + col * (1 - wt)
tex = (pad_texture(tex, tx).clip(0, 1) * 255).astype(np.uint8)

# Score in the reference view: this is the best case; sides the camera never saw have no truth to compare
_, rf, rb = raster(to_ref(project(V[vmap])[0]), tri.astype(int), z[vmap], N)
hit = rf >= 0
ruv = (uv[tri[rf[hit]].astype(int)] * rb[hit][..., None]).sum(1) * S
ren = np.full((N, N, 3), 127, np.uint8)
ren[hit] = sample(tex, ruv)
truth = (rgb * A + 127 * (1 - A)).astype(np.uint8)
b = np.s_[pr[1]:pr[1] + sr[1], pr[0]:pr[0] + sr[0]]
ssim = structural_similarity(truth[b], ren[b], channel_axis=2)
Image.fromarray(np.hstack([truth, ren])).save(out / "projection_check.png")
json.dump(dict(view="front picture only", pictures=1 + len(extra), silhouette_iou_raw=round(float(iou0), 3), silhouette_iou=round(float(iou), 3),
               ssim=round(float(ssim), 3), texture_from_pictures=round(float((wt > .5).mean()), 3)),
          open(out / "score.json", "w"), indent=1)

# Joints: 2D from the frame, depth from the pose model anchored to the middle of the mesh
r = find_pose(landmarker(), frame, alpha)
toB = lambda P: np.stack([P[:, 1], -P[:, 0], P[:, 2]], 1)  # -> x right, y away from camera, z up
VB = toB(V); J, k = None, 1.7 / np.ptp(VB[:, 2])
if r:
    Pw, q, vis_ = r
    qn = (np.c_[q * [W, H], np.ones(33)] @ M.T - off) / g / N
    limb = lambda A_, e: np.linalg.norm(A_[e[0]] - A_[e[1]])
    yz = lambda depth: np.stack([(qn[:, 0] - .5) * depth / F, -(qn[:, 1] - .5) * depth / F], 1)
    J2 = yz(np.full(33, D)); L = [LSH, RSH, LHIP, RHIP, LAN, RAN, LKN, RKN]
    X, Y = Pw[L][:, [0, 2]], J2[L]; X, Y = X - X.mean(0), Y - Y.mean(0)
    s = (X * Y).sum() / (X * X).sum()          # metres -> mesh units
    ray = trimesh.ray.ray_triangle.RayMeshIntersector(m)
    mids = []
    for j in (LSH, RSH, LHIP, RHIP, LKN, RKN):
        o = np.array([[D, 0, 0]]); dr = np.array([[-D, *J2[j]]]); hits = ray.intersects_location(o, dr)[0]
        if len(hits):
            mids.append(-(hits[:, 0].min() + hits[:, 0].max()) / 2 - Pw[j, 1] * s)
    dep = Pw[:, 1] * s + (np.median(mids) if mids else 0)
    # Bones run through the middle of the body: trust the mesh over the pose model's depth guess, which tilts torsos
    def middle(j):
        o = np.array([[D, 0, 0]]); h = ray.intersects_location(o, np.array([[-D, *J2[j]]]))[0]
        return (-(h[:, 0].min() + h[:, 0].max()) / 2, np.ptp(h[:, 0])) if len(h) > 1 else (None, 0)
    thick = .16 * np.ptp(V[:, 2])
    for j in (LSH, RSH, LHIP, RHIP, LKN, RKN, LAN, RAN, LEL, REL, LWR, RWR):
        c_, t_ = middle(j)
        if c_ is not None and (t_ < thick or j in (LSH, RSH, LHIP, RHIP)):
            if j in (LAN, RAN): dep[[j + 2, j + 4]] += c_ - dep[j]
            if j in (LWR, RWR): dep[[j + 2, j + 4, j + 6]] += c_ - dep[j]
            dep[j] = c_
    for p_ in ((LSH, RSH), (LHIP, RHIP)):          # keep the body's turn from the pose model only when it is a real turn
        if abs(Pw[p_[0], 1] - Pw[p_[1], 1]) < .12: dep[list(p_)] = dep[list(p_)].mean()
    head = middle(NOSE)[0]
    if head is not None: dep[:11] += head - (dep[LEAR] + dep[REAR]) / 2
    J = np.c_[yz(D + dep)[:, 0], dep, yz(D + dep)[:, 1]]
    k = 1 / s
foot = VB[:, 2].min()
canon = lambda P: (P - [0, 0, foot]) * k
if J is not None:
    json.dump(dict(joints=canon(J).tolist(), visibility=vis_.tolist(), time=a.time), open(out / "joints.json", "w"))
G = canon(VB[vmap]); G = np.stack([G[:, 0], G[:, 2], -G[:, 1]], 1)  # glTF is Y-up
if a.keep: keep["pos"] = canon(toB(pos)); keep["nrm"] = toB(nrm); np.savez(out / "work.npz", **keep)
mat = trimesh.visual.material.PBRMaterial(baseColorTexture=Image.fromarray(tex), metallicFactor=0.0, roughnessFactor=0.9)
trimesh.Trimesh(G, tri.astype(int), process=False, visual=trimesh.visual.TextureVisuals(uv=np.c_[uv[:, 0], 1 - uv[:, 1]], material=mat)).export(out / "model.glb")
print((out / "score.json").read_text(), f"\n{time.time() - t0:.0f}s total", "" if r else "\nNo pose in this frame: joints.json not written, cannot rig")
