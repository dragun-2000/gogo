"""Real human motion -> the same motion.json the video step writes.
   python mocap.py list                       clips known by name
   python mocap.py get NAME[,NAME..] OUTDIR   fetch from the CMU motion capture database and convert
   python mocap.py convert FILE.bvh OUT.json [--start S --end S]   any BVH with CMU/Mixamo-like joint names
CMU data: free for any use; credit mocap.cs.cmu.edu (funded by NSF EIA-0196217)."""
import json, re, subprocess, sys
import numpy as np
from pathlib import Path
from common import HOME
from scipy.spatial.transform import Rotation as Rot
URL = "https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/{:03d}/{}.bvh"
CLIPS = dict(walk=("02_01", 0.1, None), run=("09_01", 0.1, None), jump=("16_01", 0.1, None), idle=("40_10", 0.1, 6.1),
             dance=("05_02", 0.1, 9), punch=("02_05", 0.1, 9), wave=("13_26", 0.5, 9), sit=("13_01", 0.1, 9))


def convert(src, dst, start=0.0, end=None, fps=30):
    txt = Path(src).read_text(errors="ignore"); head, tail = txt.split("MOTION")
    J, stack, cur = [], [], None
    for l in head.splitlines():
        w = l.split()
        if not w: continue
        if w[0] in ("ROOT", "JOINT"):
            cur = dict(name=w[1].split(":")[-1], parent=stack[-1] if stack else -1, ch=[]); J.append(cur)
        elif w[0] == "End": cur = dict(name=J[-1]["name"] + "_end", parent=stack[-1], ch=[]); J.append(cur)
        elif w[0] == "OFFSET": cur["off"] = np.array(list(map(float, w[1:4])))
        elif w[0] == "CHANNELS": cur["ch"] = w[2:]
        elif w[0] == "{": stack.append(len(J) - 1)
        elif w[0] == "}": stack.pop()
    ft = float(re.search(r"Frame Time:\s*(\S+)", tail)[1])
    D = np.array([list(map(float, l.split())) for l in tail.split("Frame Time:")[1].splitlines()[1:] if l.strip()])
    # frame 0 of CMU files is a T-pose, not motion: start defaults skip it
    t = np.arange(start, min(end or 1e9, (len(D) - 1) * ft), 1 / fps); D = D[np.clip(np.round(t / ft).astype(int), 0, len(D) - 1)]
    pos, rot, c = {}, {}, 0
    for i, j in enumerate(J):
        off = np.tile(j["off"], (len(D), 1)); R = Rot.identity(len(D)); k = len(j["ch"]); v = D[:, c:c + k]; c += k
        axes = "".join(x[0] for x in j["ch"] if "rotation" in x)
        if axes: R = Rot.from_euler(axes.upper(), v[:, [n for n, x in enumerate(j["ch"]) if "rotation" in x]], degrees=True)
        for n, x in enumerate(j["ch"]):
            if "position" in x and j["parent"] < 0: off[:, "XYZ".index(x[0])] = v[:, n]
        p = j["parent"]
        rot[i] = R if p < 0 else rot[p] * R; pos[i] = off if p < 0 else pos[p] + rot[p].apply(off)
    ix = {j["name"]: i for i, j in reversed(list(enumerate(J)))}
    def P(*names):
        for n in names:
            if n in ix: return pos[ix[n]]
        sys.exit(f"joint {names[0]} not in this BVH")
    out = np.zeros((len(D), 33, 3))
    for s, o in (("Left", 0), ("Right", 1)):
        hand, tip = P(s + "Hand"), P(s + "HandIndex1", s + "HandMiddle1", s + "Hand_end")
        for k, v in {11: P(s + "Arm"), 13: P(s + "ForeArm"), 15: hand, 17: tip, 19: tip, 21: tip, 23: P(s + "UpLeg"), 25: P(s + "Leg"),
                     27: P(s + "Foot"), 29: P(s + "Foot"), 31: P(s + "ToeBase", s + "Toe_end")}.items(): out[:, k + o] = v
    h = ix["Head"]; size = np.linalg.norm(pos[ix["LeftArm"]] - pos[ix["RightArm"]], axis=1).mean() * .22
    top = P("Head_end", "HeadTop_End"); ear = (pos[h] + top) / 2
    for k, d in {0: (0, 0, 1.2), 7: (1, 0, 0), 8: (-1, 0, 0)}.items(): out[:, k] = ear + rot[h].apply(np.array(d) * size)
    for k in (*range(1, 7), 9, 10): out[:, k] = out[:, 0]
    out = np.stack([out[..., 0], -out[..., 2], out[..., 1]], -1)
    root = (out[:, 23] + out[:, 24]) / 2
    json.dump(dict(source="mocap", fps=fps, frames=list(range(len(D))), joints=np.round(out - root[:, None], 4).tolist(),
                   root=np.round(root, 4).tolist()), open(dst, "w"))
    print(f"{Path(dst).name}: {len(D)} frames ({len(D) / fps:.1f}s)")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["get"] and len(a) == 3:
        out = Path(a[2]); out.mkdir(parents=True, exist_ok=True); cache = HOME / "mocap"; cache.mkdir(exist_ok=True)
        for n in a[1].split(","):
            if n not in CLIPS and not re.fullmatch(r"\d\d+_\d\d", n): sys.exit(f"unknown clip {n}; known: {', '.join(CLIPS)} or a CMU id such as 02_01")
            cid, s, e = CLIPS.get(n, (n, .1, None)); f = cache / f"{cid}.bvh"
            if not f.exists():
                subprocess.run([r"C:\Windows\System32\curl.exe" if os.name == "nt" else "curl", "-fsSL", "-o", str(f) + ".part", URL.format(int(cid.split("_")[0]), cid)], check=True)
                Path(str(f) + ".part").replace(f)
            convert(f, out / f"{n}.json", s, e)
    elif a[:1] == ["convert"] and len(a) >= 3:
        opt = lambda k, d: float(a[a.index(k) + 1]) if k in a else d
        convert(a[1], a[2], opt("--start", .1), opt("--end", None))
    elif a[:1] == ["list"]:
        print("\n".join(f"{k:8} CMU {v[0]}" for k, v in CLIPS.items()))
    else:
        sys.exit(__doc__)
