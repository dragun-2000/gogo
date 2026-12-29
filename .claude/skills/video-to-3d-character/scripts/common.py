import os, sys, json, subprocess
from pathlib import Path
import cv2, numpy as np

HOME = Path(os.environ.get("V3D_HOME", Path.home() / "video-to-3d"))
MODELS, TOOLS = HOME / "models", HOME / "tools"
os.environ.setdefault("U2NET_HOME", str(MODELS / "u2net"))
sys.stdout.reconfigure(encoding="utf-8")

# MediaPipe pose indices
NOSE, LEAR, REAR = 0, 7, 8
LSH, RSH, LEL, REL, LWR, RWR = 11, 12, 13, 14, 15, 16
LHIP, RHIP, LKN, RKN, LAN, RAN, LHE, RHE, LTO, RTO = 23, 24, 25, 26, 27, 28, 29, 30, 31, 32
SEGS = [(LSH, LEL), (LEL, LWR), (RSH, REL), (REL, RWR), (LHIP, LKN), (LKN, LAN), (RHIP, RKN), (RKN, RAN)]


def tool(name):
    name = name if os.name == "nt" else name.removesuffix(".exe")
    p = next((x for x in TOOLS.rglob(name) if x.is_file()), None)
    if not p:
        sys.exit(f"{name} not installed: run setup.py")
    return str(p)


def to_blender(w):
    """MediaPipe camera axes (x right, y down, z away) -> Blender (x right, y away, z up)."""
    w = np.asarray(w, float)
    return np.stack([w[..., 0], w[..., 2], -w[..., 1]], -1)


def torso(P):
    """Body frame from joints: columns = body-left, body-back, up."""
    up = (P[LSH] + P[RSH]) / 2 - (P[LHIP] + P[RHIP]) / 2
    up = up / np.linalg.norm(up)
    left = (P[LSH] - P[RSH]) + (P[LHIP] - P[RHIP])
    left = left - up * (left @ up)
    left = left / np.linalg.norm(left)
    return np.stack([left, np.cross(up, left), up], 1)


def yaw_deg(P):
    """0 = faces the camera, 90 = its left side toward image-away, +-180 = back view."""
    l = torso(P)[:, 0]
    return float(np.degrees(np.arctan2(l[1], l[0])))


def landmarker(video=False, n=1):
    from mediapipe.tasks import python as mp
    from mediapipe.tasks.python import vision
    # buffer, not path: MediaPipe's C++ loader mishandles some Windows paths
    base = mp.BaseOptions(model_asset_buffer=(MODELS / "pose_landmarker_heavy.task").read_bytes())
    return vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(
        base_options=base, num_poses=n,
        running_mode=vision.RunningMode.VIDEO if video else vision.RunningMode.IMAGE))


def mp_image(bgr):
    import mediapipe as mp
    return mp.Image(image_format=mp.ImageFormat.SRGB,
                    data=np.ascontiguousarray(cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)))


def unpack(res):
    """-> (world 33x3 in Blender axes, 2D 33x2 normalised, visibility 33) or None"""
    if not res.pose_landmarks:
        return None
    w = to_blender([[p.x, p.y, p.z] for p in res.pose_world_landmarks[0]])
    q = np.array([[p.x, p.y] for p in res.pose_landmarks[0]])
    v = np.array([p.visibility or 0.0 for p in res.pose_landmarks[0]])
    return w, q, v


def isolate(bgr, al=None):
    """Character alone on grey, enlarged. Stylised characters are often missed in the full frame.
    -> (image, function mapping its normalised coords back to the frame) or None"""
    al = matte(bgr) if al is None else al
    x, y, w, h = cv2.boundingRect((al > 127).astype(np.uint8))
    if h < 40:
        return None
    H, W = bgr.shape[:2]; s = max(w, h) * 1.3; x0, y0 = x + w / 2 - s / 2, y + h / 2 - s / 2; k = 768 / s
    M = np.array([[k, 0, -x0 * k], [0, k, -y0 * k]]); A = al[..., None] / 255.0
    g = cv2.warpAffine((bgr * A + 127 * (1 - A)).astype(np.uint8), M, (768, 768), borderValue=(127,) * 3)
    return g, lambda q: (q * s + [x0, y0]) / [W, H]


def find_pose(lm, bgr, al=None):
    """Still-image pose; falls back to the isolated character."""
    r = unpack(lm.detect(mp_image(bgr)))
    if r is None and (c := isolate(bgr, al)):
        r = unpack(lm.detect(mp_image(c[0])))
        r = r and (r[0], c[1](r[1]), r[2])
    return r


def sharpness(bgr):
    return float(cv2.Laplacian(cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY), cv2.CV_64F).var())


_sess = None
def matte(bgr):
    """alpha 0..255 of the foreground character"""
    global _sess
    import rembg
    _sess = _sess or rembg.new_session("isnet-general-use")
    return np.array(rembg.remove(cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB), session=_sess, only_mask=True))


def open_video(path):
    cap = cv2.VideoCapture(str(path))
    if not cap.isOpened():
        sys.exit(f"cannot open video {path}")
    return cap, cap.get(cv2.CAP_PROP_FPS) or 30.0, int(cap.get(cv2.CAP_PROP_FRAME_COUNT))


def read_range(path, start=0.0, end=None, step=1):
    """Sequential decode (seeking is inexact in many codecs). Yields (frame_index, bgr)."""
    cap, fps, _ = open_video(path)
    a, b = int(start * fps), (int(end * fps) if end else 1 << 60)
    i = 0
    while i < b and cap.grab():
        if i >= a and (i - a) % step == 0:
            ok, f = cap.retrieve()
            if ok:
                yield i, f
        i += 1
    cap.release()


def imwrite(path, img):  # cv2.imwrite fails silently on non-ASCII Windows paths
    ok, buf = cv2.imencode(Path(path).suffix, img)
    Path(path).write_bytes(buf.tobytes())


def imread(path, flag=cv2.IMREAD_COLOR):
    return cv2.imdecode(np.fromfile(str(path), np.uint8), flag)


def raster(px, tri, val, size):
    """z-buffered triangle raster; val = per-vertex depth. Returns depth, face id, barycentrics."""
    size = (size, size) if np.isscalar(size) else tuple(size)  # (height, width)
    return _raster()(np.asarray(px, np.float64), np.asarray(tri, np.int64), np.asarray(val, np.float64), *size)


_jit = None
def _raster():
    global _jit
    if _jit: return _jit
    import numba
    @numba.njit
    def go(px, tri, val, H, W):
        zb = np.full((H, W), np.inf); fid = np.full((H, W), -1); bc = np.zeros((H, W, 3), np.float32)
        for k in range(len(tri)):
            i, j, l = tri[k]
            ax, ay = px[i]; bx, by = px[j]; cx, cy = px[l]
            d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
            if abs(d) < 1e-12: continue
            x0 = max(int(np.floor(min(ax, bx, cx))), 0); x1 = min(int(np.ceil(max(ax, bx, cx))) + 1, W)
            y0 = max(int(np.floor(min(ay, by, cy))), 0); y1 = min(int(np.ceil(max(ay, by, cy))) + 1, H)
            for y in range(y0, y1):
                for x in range(x0, x1):
                    gx, gy = x + .5, y + .5
                    u = ((gx - ax) * (cy - ay) - (cx - ax) * (gy - ay)) / d
                    v = ((bx - ax) * (gy - ay) - (gx - ax) * (by - ay)) / d
                    if u < -1e-4 or v < -1e-4 or u + v > 1.0001: continue
                    z = val[i] * (1 - u - v) + val[j] * u + val[l] * v
                    if z < zb[y, x]:
                        zb[y, x] = z; fid[y, x] = k
                        bc[y, x, 0] = 1 - u - v; bc[y, x, 1] = u; bc[y, x, 2] = v
        return zb, fid, bc
    _jit = go
    return go


def sample(im, xy):
    """bilinear lookup, any number of points (cv2.remap limits row counts)"""
    im = im.astype(np.float32); im = im[..., None] if im.ndim == 2 else im
    p = np.asarray(xy) - .5; h, w = im.shape[:2]
    x = np.clip(p[:, 0], 0, w - 1.001); y = np.clip(p[:, 1], 0, h - 1.001)
    a, b = x.astype(int), y.astype(int); u, v = (x - a)[:, None], (y - b)[:, None]
    return ((im[b, a] * (1 - u) + im[b, a + 1] * u) * (1 - v) + (im[b + 1, a] * (1 - u) + im[b + 1, a + 1] * u) * v).astype(np.float32)


def pad_texture(tex, filled, r=12):
    """extend colours past UV islands so seams do not show"""
    from scipy.ndimage import distance_transform_edt
    d, (iy, ix) = distance_transform_edt(~filled, return_indices=True)
    return np.where((d < r)[..., None], tex[iy, ix], tex)


def ply_points(path):
    """xyz of a binary PLY whose vertices carry variable-length lists (OpenMVS view lists)"""
    import struct
    b = Path(path).read_bytes(); e = b.index(b"end_header\n") + 11
    ty = dict(char="b", uchar="B", short="h", ushort="H", int="i", uint="I", float="f", double="d",
              int8="b", uint8="B", int16="h", uint16="H", int32="i", uint32="I", float32="f", float64="d")
    n, props, cur = 0, [], None
    for l in b[:e].decode().split("\n"):
        w = l.split()
        if w[:1] == ["element"]:
            cur = w[1]; n = int(w[2]) if cur == "vertex" else n
        elif w[:1] == ["property"] and cur == "vertex":
            props.append(w)
    k = next((i for i, w in enumerate(props) if w[1] == "list"), len(props))
    head = struct.Struct("<" + "".join(ty[w[1]] for w in props[:k])); lists = props[k:]
    if any(w[1] != "list" for w in lists):
        raise ValueError("unsupported PLY layout")
    xi = [[w[-1] for w in props[:k]].index(c) for c in "xyz"]; out = np.empty((n, 3)); o = e
    for i in range(n):
        r = head.unpack_from(b, o); o += head.size; out[i] = [r[j] for j in xi]
        for w in lists:
            m = struct.unpack_from("<" + ty[w[2]], b, o)[0]; o += struct.calcsize(ty[w[2]]) + m * struct.calcsize(ty[w[3]])
    return out
