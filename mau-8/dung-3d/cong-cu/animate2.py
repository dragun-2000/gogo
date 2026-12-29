"""Rig a character on the shared skeleton and put motion clips on it. Runs INSIDE Blender (use run.py animate).
   animate.py -- MODEL.glb JOINTS.json OUTDIR [NAME=]CLIP.json [...] [--render N] [--no-ground] [--in-place]
Every character ends up with the same bone names, axes and A-pose rest, so one set of clips fits all looks.
Outputs character.blend/.glb/.fbx (one action per clip), <clip>.bvh, render/<clip>/*.png (every Nth frame)
--no-ground keeps the video's own height (jumps filmed on video); --in-place removes travel (game engines)
--sway gives long hair (needs labels.npz) and a skirt (--stylized) their own bone chains; their swing is simulated and baked into every clip
--plant=walk,run for those mocap clips: the foot that carries weight is pinned to the floor and the knee bends to reach it
--stylized for chibi/skirted characters: legs from the feet (knees and hips are hidden), head turn from the face position"""
import bpy, bmesh, sys, json, os
import numpy as np
from mathutils import Matrix, Vector
from mathutils.kdtree import KDTree

args = sys.argv[sys.argv.index("--") + 1:]
rstep = int(args.pop(args.index("--render") + 1)) if "--render" in args else 0
flags = {x for x in args if x.startswith("--")}; args = [x for x in args if not x.startswith("--")]
if len(args) < 4: sys.exit(__doc__)
model, jf, out = map(os.path.abspath, args[:3])
clips = [(x.split("=", 1) if "=" in os.path.basename(x) or x.count("=") else [os.path.splitext(os.path.basename(x))[0], x]) for x in args[3:]]
clips = [(n, os.path.abspath(f)) for n, f in clips]
os.makedirs(out, exist_ok=True)
J = np.array(json.load(open(jf))["joints"])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=model)
meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
bpy.ops.object.select_all(action="DESELECT")
for o in meshes:
    o.select_set(True)
mesh = bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1:
    bpy.ops.object.join()
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
mesh.name = "Character"
if "--stylized" in sys.argv:                       # the file stores seam vertices twice; one skin is needed to cut and close it cleanly
    bm = bmesh.new(); bm.from_mesh(mesh.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bm.to_mesh(mesh.data); bm.free()
lf = os.path.join(os.path.dirname(model), "labels.npz"); hairv = None
if os.path.exists(lf):                             # optional: which vertices are loose hair (xyz, hair 0/1)
    q = lab_ = np.load(lf); kd_ = KDTree(len(q["xyz"])); [kd_.insert(c, i) for i, c in enumerate(q["xyz"])]; kd_.balance()
    li = np.array([kd_.find(v.co)[1] for v in mesh.data.vertices]); hairv = q["hair"][li] > 0


def pts(P):
    mid = lambda a, b: (P[a] + P[b]) / 2
    hip, sh, ear = mid(23, 24), mid(11, 12), mid(7, 8)
    d = dict(Lear=P[7], Rear=P[8], hip=hip, spine=hip + (sh - hip) * .45, sh=sh, ear=ear, nose=P[0])
    for s, o in (("L", 0), ("R", 1)):
        d.update({s + "sh": P[11 + o], s + "el": P[13 + o], s + "wr": P[15 + o], s + "ha": mid(17 + o, 19 + o),
                  s + "hip": P[23 + o], s + "kn": P[25 + o], s + "an": P[27 + o], s + "to": P[31 + o]})
    return d


J_pic = J.copy()
if "--stylized" in flags:      # hips/knees are hidden and depths are guesses on such bodies: use the mesh and proportions
    V_ = np.array([v.co for v in mesh.data.vertices]); lo = V_[:, 2].min()
    sh_ = (J[11] + J[12]) / 2; w_ = (J[11] - J[12]) * [.3, 0, 0]
    for a in (0, 1):
        q = V_[(np.abs(V_[:, 0] - J[27 + a][0]) < .09) & (V_[:, 2] < lo + .16)]        # the shoe itself
        if len(q) > 20:
            y0, y1 = np.percentile(q[:, 1], (3, 97)); J[27 + a] = [np.median(q[:, 0]), y0 + (y1 - y0) * .65, lo + .13]; J[31 + a] = [J[27 + a][0], y0 + .02, lo + .04]
    an_ = (J[27] + J[28]) / 2; hip_ = sh_ + (an_ - sh_) * (.40 if hairv is not None and 'skirt' in lab_ else .52); hip_[0] = sh_[0]; hip_[1] = sh_[1]; J[23], J[24] = hip_ + w_, hip_ - w_
    for a in (0, 1): J[25 + a] = (J[23 + a] + J[27 + a]) / 2 + [0, -.01, 0]
    e_ = (J[7] + J[8]) / 2; e_[1] = sh_[1]; w_ = abs(J[7][0] - J[8][0]) / 2             # the picture is the neutral head: upright, level
    J[7], J[8], J[0] = e_ + [w_, 0, 0], e_ - [w_, 0, 0], e_ + [0, -max(.12, 1.2 * w_), 0]
    print("STYLIZED ankles", np.round(J[27:29], 2).tolist(), "shoulder", np.round(sh_, 2).tolist())
R0 = pts(J)
top = np.array([R0["ear"][0], R0["ear"][1], max(v.co.z for v in mesh.data.vertices)])
R0["top"] = top if top[2] > R0["ear"][2] + .02 else R0["ear"] + [0, 0, .12]
BONES = [("Hips", None, "hip", "spine"), ("Spine", "Hips", "spine", "sh"), ("Neck", "Spine", "sh", "ear"), ("Head", "Neck", "ear", "top")]
for s, n in (("L", "Left"), ("R", "Right")):
    BONES += [(n + "Shoulder", "Spine", "sh", s + "sh"), (n + "Arm", n + "Shoulder", s + "sh", s + "el"),
              (n + "ForeArm", n + "Arm", s + "el", s + "wr"), (n + "Hand", n + "ForeArm", s + "wr", s + "ha"),
              (n + "UpLeg", "Hips", s + "hip", s + "kn"), (n + "Leg", n + "UpLeg", s + "kn", s + "an"), (n + "Foot", n + "Leg", s + "an", s + "to")]
arm = bpy.data.objects.new("Armature", bpy.data.armatures.new("Armature"))
sc.collection.objects.link(arm); bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode="EDIT")
for n, p, h, t in BONES:
    b = arm.data.edit_bones.new(n); b.head, b.tail = R0[h], R0[t]
    if b.length < .02:
        b.tail = b.head + Vector((0, 0, -.05))
    if p:
        b.parent = arm.data.edit_bones[p]
bpy.ops.object.mode_set(mode="OBJECT")

# --- skin: bone heat needs a clean closed surface, so solve it on a voxel proxy and copy the weights
z_ = np.load(os.path.join(os.path.dirname(model), "kin.npz")); pd_ = bpy.data.meshes.new("kin"); pd_.from_pydata(z_["V"].tolist(), [], z_["F"].tolist()); pd_.update()   # khối kín, chưa rút lưới
proxy = bpy.data.objects.new("kin", pd_); sc.collection.objects.link(proxy)
md = proxy.modifiers.new("v", "REMESH"); md.mode = "VOXEL"; md.voxel_size = .015
def only(*o):
    bpy.ops.object.select_all(action="DESELECT")
    for x in o: x.select_set(True)
    bpy.context.view_layer.objects.active = o[-1]
only(proxy); bpy.ops.object.modifier_apply(modifier="v")
bm_=bmesh.new();bm_.from_mesh(proxy.data);left_=set(bm_.verts);comps=[]                  # chỉ giữ khối lớn nhất: mảnh rời (lông mũ, lọn tóc) làm hỏng phép tính
while left_:
    st=[left_.pop()];cp=[st[0]]
    while st:
        for e_ in st.pop().link_edges:
            for w_ in e_.verts:
                if w_ in left_:left_.discard(w_);st.append(w_);cp.append(w_)
    comps.append(cp)
comps.sort(key=len);print("PROXY mảnh",[len(c) for c in comps][-6:])
bmesh.ops.delete(bm_,geom=[v for c in comps[:-1] for v in c],context="VERTS");bm_.to_mesh(proxy.data);bm_.free()
only(proxy, arm); bpy.ops.object.parent_set(type="ARMATURE_AUTO")
names = [b[0] for b in BONES]; ix = {n: i for i, n in enumerate(names)}
co = np.array([v.co for v in mesh.data.vertices])
PW = np.zeros((len(proxy.data.vertices), len(names)))
gi = {g.index: ix[g.name] for g in proxy.vertex_groups if g.name in ix}
for v in proxy.data.vertices:
    for g in v.groups:
        if g.group in gi: PW[v.index, gi[g.group]] = g.weight
good = np.flatnonzero(PW.sum(1) > .05)
method = "bone heat"
if len(good) > .6 * len(PW):
    kd = KDTree(len(good))
    for i in good: kd.insert(proxy.data.vertices[i].co, int(i))
    kd.balance()
    WT = np.zeros((len(co), len(names)))
    for i, c in enumerate(co):
        for _, j, d in kd.find_n(c, 4): WT[i] += PW[j] / (d + 1e-4)
else:
    method = "distance fallback"
    WT = np.zeros((len(co), len(names)))
    for i, (n, p, h, t) in enumerate(BONES):
        a, b = R0[h], R0[t]; ab = b - a
        u = np.clip((co - a) @ ab / (ab @ ab + 1e-9), 0, 1)[:, None]
        WT[:, i] = 1 / (np.linalg.norm(co - a - u * ab, axis=1) + .01) ** 4
WT[WT < np.sort(WT, 1)[:, [-4]]] = 0
WT /= WT.sum(1, keepdims=True)
if "--stylized" in flags:
    def seg(a, b): ab = b - a; u = np.clip((co - a) @ ab / (ab @ ab + 1e-9), 0, 1)[:, None]; return np.linalg.norm(co - a - u * ab, axis=1)
    for s, n in (("L", "Left"), ("R", "Right")):             # long hair beside an upper arm is not arm
        d = seg(R0[s + "sh"], R0[s + "el"]); k_ = ix[n + "Arm"]; r_ = np.median(d[WT[:, k_] > .7]) if (WT[:, k_] > .7).any() else .08
        g = np.clip((2.6 * r_ - d) / (.8 * r_), 0, 1); WT[:, ix["Spine"]] += WT[:, k_] * (1 - g); WT[:, k_] *= g
    ed = np.array([e.vertices[:] for e in mesh.data.edges]); key = {}                  # soft armpits and collar: spread the bend over more skin
    rep = np.array([key.setdefault(tuple(c), i) for i, c in enumerate(np.round(co, 5))]); ed = rep[ed]; deg = np.zeros(len(co)); np.add.at(deg, ed.ravel(), 1)
    for _ in range(14):
        ac = np.zeros_like(WT); np.add.at(ac, ed[:, 0], WT[ed[:, 1]]); np.add.at(ac, ed[:, 1], WT[ed[:, 0]]); ok_ = deg > 0
        WT[ok_] = .4 * WT[ok_] + .6 * ac[ok_] / deg[ok_, None]; WT = WT[rep]
    # skirt: cloth hangs from the hips and is only nudged by the legs; shins and shoes follow the legs
    x0, x1 = sorted((R0["Lan"][0], R0["Ran"][0])); mid_ = (np.abs(co[:, 0] - (x0 + x1) / 2) < .12 * (x1 - x0)) & (co[:, 2] < R0["hip"][2]) & (np.abs(co[:, 1] - R0["hip"][1]) < .2)
    if mid_.sum() > 20:
        hem = np.percentile(co[mid_, 2], 2); leg_ = [ix[n + k] for n in ("Left", "Right") for k in ("UpLeg", "Leg", "Foot")]
        c_ = np.clip((co[:, 2] - hem) / .04, 0, 1) * .65; mv = WT[:, leg_] * c_[:, None]; WT[:, leg_] -= mv; WT[:, ix["Hips"]] += mv.sum(1); print("HEM", round(float(hem), 2))
SKL = hairv is not None and "skirt" in lab_           # labels may name a separate hollow skirt and the legs inside it
if SKL:
    skv, lgv, lf_ = lab_["skirt"][li] > 0, lab_["leg"][li] > 0, lab_["left"][li].astype(bool); hem = co[skv, 2].min(); print("SKIRT label, hem", round(float(hem), 2)); sm_ = lambda v, w: np.clip(v / w * .5 + .5, 0, 1)
    WT[skv] = 0; WT[skv, ix["Hips"]] = 1; WT[lgv] = 0
    for s, n, k_ in (("L", "Left", lf_ & lgv), ("R", "Right", ~lf_ & lgv)):
        kn, sf = sm_(R0[s + "kn"][2] - co[:, 2], .10), sm_(R0[s + "an"][2] - co[:, 2], .05); up = sm_(co[:, 2] - R0[s + "hip"][2] - .02, .08)
        for b_, v_ in (("UpLeg", (1 - kn) * (1 - up)), ("Leg", kn * (1 - sf)), ("Foot", kn * sf)): WT[k_, ix[n + b_]] = v_[k_]
        WT[k_, ix["Hips"]] += ((1 - kn) * up)[k_]
if hairv is not None:                              # loose hair follows head and back, never the arms
    h_ = np.clip((co[hairv, 2] - R0["sh"][2]) / max(R0["ear"][2] - R0["sh"][2], .05), 0, 1); WT[hairv] = 0; WT[hairv, ix["Head"]] = h_; WT[hairv, ix["Spine"]] = 1 - h_
# A hand resting on the hip/hair is one fused surface in the scan. Decide per vertex which side it is on
# and cut the faces in between; otherwise the skin stretches like a web as soon as the arm moves.
arm_ix = [i for i, n in enumerate(names) if n.endswith(("ForeArm", "Hand"))]
far_ix = [i for i, n in enumerate(names) if n in ("Hips", "Spine", "Neck", "Head") or n.endswith(("UpLeg", "Leg", "Foot"))]
wa, wf = WT[:, arm_ix].sum(1), WT[:, far_ix].sum(1)
near = np.full(len(co), np.inf)                 # hair/cloth beside a hand is not hand: limit by arm thickness
for s in "LR":
    for a, b in ((R0[s + "el"], R0[s + "wr"]), (R0[s + "wr"], R0[s + "wr"] + 2 * (R0[s + "ha"] - R0[s + "wr"]))):
        ab = b - a; u = np.clip((co - a) @ ab / (ab @ ab + 1e-9), 0, 1)[:, None]
        near = np.minimum(near, np.linalg.norm(co - a - u * ab, axis=1))
arm_side = (wa > wf) & (near < 2.5 * np.median(near[wa > .8]) if (wa > .8).any() else True)
stray = ~arm_side & (wa > wf)                   # hand those over to the nearest other body part...
nbr = [[] for _ in co]
for e in mesh.data.edges:
    i, j = e.vertices; nbr[i].append(j); nbr[j].append(i)
# (UV seams split vertices: treat coincident ones as connected)
same = {}
for i, c in enumerate(np.round(co, 5)): same.setdefault(tuple(c), []).append(i)
for g in same.values():
    for i in g[1:]: nbr[i].append(g[0]); nbr[g[0]].append(i)
todo = set(np.flatnonzero(stray).tolist())
while todo:                                     # ...but only patches that touch the body; the rest are fingers
    st = [todo.pop()]; patch = [st[0]]; touches = False
    while st:
        for j in nbr[st.pop()]:
            if j in todo: todo.remove(j); st.append(j); patch.append(j)
            elif not stray[j] and wf[j] > .5: touches = True
    if not touches: arm_side[patch] = True; stray[patch] = False
if stray.any():
    kd2 = KDTree(int((~arm_side & (wf > .8)).sum()))
    for i in np.flatnonzero(~arm_side & (wf > .8)): kd2.insert(co[i], int(i))
    kd2.balance(); src = WT.copy()
    for i in np.flatnonzero(stray): WT[i] = src[kd2.find(co[i])[1]]
PART = hairv is not None and "arm" in lab_          # labels may also say what is arm (0..1) and head (0..1): then nothing is guessed
if PART:
    am, hw, lft = lab_["arm"][li], lab_["head"][li], lab_["left"][li].astype(bool); arm_side = (am > .5) & ~hairv; keepW = WT.copy()
    allarm = [i for i, n in enumerate(names) if n.endswith(("Arm", "Hand", "Shoulder"))]; B_ = WT.copy(); B_[:, allarm + [ix["Head"], ix["Neck"]]] = 0
    t = B_.sum(1); B_[t < .05, ix["Spine"]] = 1; B_ /= B_.sum(1, keepdims=True); C_ = np.zeros_like(WT)
    for s, n, k_ in (("L", "Left", lft), ("R", "Right", ~lft)):
        a, b, c = R0[s + "sh"], R0[s + "el"], R0[s + "wr"]; f_ = (co - b) @ (b - a) / np.linalg.norm(b - a) * .5 + (co - b) @ (c - b) / np.linalg.norm(c - b) * .5
        g_ = (co - c) @ (c - b) / np.linalg.norm(c - b); sm = lambda v, w: np.clip(v / w * .5 + .5, 0, 1); fo, ha = sm(f_, .05), sm(g_, .03)
        C_[k_, ix[n + "Arm"]] = (1 - fo)[k_]; C_[k_, ix[n + "ForeArm"]] = (fo * (1 - ha))[k_]; C_[k_, ix[n + "Hand"]] = (fo * ha)[k_]
    WT = (1 - hw)[:, None] * ((1 - am)[:, None] * B_ + am[:, None] * C_); WT[:, ix["Head"]] += hw; WT[hairv] = keepW[hairv]
    if 'sleeve' in lab_:
        for n in ('Left', 'Right'): q_ = lab_['sleeve'][li] > 0; WT[q_, ix[n + 'ForeArm']] += WT[q_, ix[n + 'Hand']]; WT[q_, ix[n + 'Hand']] = 0
else:
  WT[np.ix_(arm_side, far_ix)] = 0; WT[np.ix_(~arm_side, arm_ix)] = 0
WT /= WT.sum(1, keepdims=True)
bm = bmesh.new(); bm.from_mesh(mesh.data); bm.verts.ensure_lookup_table()
side = np.where(arm_side & (wa > .5), 1, np.where(WT[:, far_ix].sum(1) > .5, 2, 0))
cut = [fc for fc in bm.faces if {1, 2} <= {int(side[v.index]) for v in fc.verts}]
if PART: cut = [fc for fc in bm.faces if any(am[v.index] > .6 and not hairv[v.index] for v in fc.verts) and any(hw[v.index] > .5 for v in fc.verts)]
armw = WT[:, [i for i, n in enumerate(names) if n.endswith("Arm") or n.endswith("Hand")]].sum(1)
if hairv is not None:
    cut = list(set(cut) | {fc for fc in bm.faces if any(hairv[v.index] for v in fc.verts) and any(armw[v.index] > .15 and not hairv[v.index] for v in fc.verts)})
bmesh.ops.delete(bm, geom=cut, context="FACES_ONLY")
if "--stylized" in flags:                          # close the cuts, each cap in the colour of its rim
    seen, isl = set(), []                          # crumbs left by the cuts would float beside the character
    for v0 in bm.verts:
        if v0 in seen: continue
        st = [v0]; seen.add(v0); grp = [v0]
        while st:
            for e in st.pop().link_edges:
                for v in e.verts:
                    if v not in seen and e.link_faces: seen.add(v); st.append(v); grp.append(v)
        isl.append(grp)
    crumbs = [f for g in isl if len(g) < 200 for f in {f for v in g for f in v.link_faces}]
    bmesh.ops.delete(bm, geom=crumbs, context="FACES_ONLY"); print("ISLANDS", sorted(map(len, isl))[::-1][:6], "crumb faces removed", len(crumbs))
    uvl = bm.loops.layers.uv.active; new_ = bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=400)["faces"]
    new_ = bmesh.ops.triangulate(bm, faces=new_)["faces"]; ns = set(new_)
    for fc in new_:
        u = next((l[uvl].uv.copy() for v in fc.verts for l in v.link_loops if l.face not in ns), None)
        if u is not None:
            for l in fc.loops: l[uvl].uv = u
    print("CAPS", len(new_))
    # an inner sleeve: a rounded tube inside each upper arm and shoulder, so a gap at the armpit shows cloth, not the inside of the body
    tex_ = next((n.image for m in mesh.data.materials for n in m.node_tree.nodes if n.type == "TEX_IMAGE"), None)
    if tex_ and not (hairv is not None and 'sleeve' in lab_):
        tw, th = tex_.size; px_ = np.empty(tw * th * 4, np.float32); tex_.pixels.foreach_get(px_); px_ = px_.reshape(th, tw, 4)[..., :3]; add = []
        vu = np.zeros((len(co), 2)); bm.verts.ensure_lookup_table()
        for v in bm.verts:
            if v.link_loops: vu[v.index] = v.link_loops[0][uvl].uv
        vc = px_[np.clip((vu[:, 1] * th).astype(int), 0, th - 1), np.clip((vu[:, 0] * tw).astype(int), 0, tw - 1)]
        for s, n in (("L", "Left"), ("R", "Right")):
            a, b = R0[s + "sh"], R0[s + "el"]; ab = b - a; u = (co - a) @ ab / (ab @ ab); k_ = (WT[:, ix[n + "Arm"]] > .5) & (u > .3) & (u < 1.1)
            if hairv is not None: k_ &= ~hairv
            if k_.sum() < 30: continue
            off = co[k_] - a - u[k_, None] * ab; mid_o = (np.percentile(off, 10, 0) + np.percentile(off, 90, 0)) / 2; r_ = np.percentile(np.linalg.norm(off - mid_o, axis=1), 45) * .82
            med = np.median(vc[k_], 0); good_ = np.flatnonzero(k_ & (np.linalg.norm(vc - med, axis=1) < .10)); kd3 = KDTree(len(good_)); [kd3.insert(co[i], int(i)) for i in good_]; kd3.balance()
            ax = ab / np.linalg.norm(ab); e1 = np.cross(ax, [0, 1, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1); Ln = np.linalg.norm(ab); rings = []
            for t_, rr in [(-.95, .3), (-.7, .72), (-.35, .94)] + [(None, x) for x in np.linspace(0, .6, 7)]:
                h_ = t_ * r_ if t_ is not None else rr * Ln; q_ = r_ * (rr if t_ is not None else 1.0); c0_ = a + mid_o + ax * h_; row = []
                wA = float(np.clip((h_ + r_) / (1.6 * r_), 0, 1))
                for g in np.linspace(0, 2 * np.pi, 16, endpoint=False):
                    row.append(bm.verts.new(c0_ + (e1 * np.cos(g) + e2 * np.sin(g)) * q_)); w_ = np.zeros(len(names)); w_[ix[n + "Arm"]] = wA; w_[ix["Spine"]] = 1 - wA; add.append(w_)
                rings.append(row)
            fs = [(x[i], x[(i + 1) % 16], y[(i + 1) % 16], y[i]) for x, y in zip(rings, rings[1:]) for i in range(16)] + [tuple(rings[0][::-1]), tuple(rings[-1])]
            for q_ in fs:
                fc = bm.faces.new(q_); j_ = kd3.find(fc.calc_center_median())[1]; fc.smooth = True
                for l in fc.loops: l[uvl].uv = vu[j_]
            print("SLEEVE", n, "radius", round(float(r_), 3), "colour", med.round(2))
        if add: WT = np.r_[WT, np.array(add)]
bm.to_mesh(mesh.data); bm.free()
print("CUT", len(cut), "fused faces")
bpy.data.objects.remove(proxy)
for i, n in enumerate(names):
    g = mesh.vertex_groups.new(name=n)
    for v in np.flatnonzero(WT[:, i] > .01): g.add([int(v)], float(WT[v, i]), "REPLACE")
if "--sway" in flags:                              # remember what is loose: how much each vertex may swing (0 at the root, 1 at the tip)
    z_ = np.array([v.co.z for v in mesh.data.vertices]); nh = len(co); loose = {}
    if hairv is not None:
        zt = (R0["sh"][2] + R0["ear"][2]) / 2; loose["_hair"] = np.where(hairv, np.clip((zt - z_[:nh]) / .07, 0, 1), 0)
    if "--stylized" in flags and mid_.sum() > 20:
        armish = WT[:nh, [i for i, n in enumerate(names) if n.endswith(("Arm", "Hand", "Shoulder"))]].sum(1); up_ = .17 if SKL else 0; t = np.clip((R0["hip"][2] + up_ - z_[:nh]) / (R0["hip"][2] + up_ - hem - .01), 0, 1)      # a labelled skirt swings from the waist
        if SKL: armish = np.where(skv, 0, 1)
        loose["_skirt"] = t * t * (3 - 2 * t) * (z_[:nh] > hem - .012) * (armish < .05) * ~(hairv if hairv is not None else np.zeros(nh, bool))
    for k, v in loose.items():
        g = mesh.vertex_groups.new(name=k); [g.add([int(i)], float(v[i]), "REPLACE") for i in np.flatnonzero(v > .002)]
mesh.parent = arm
mesh.modifiers.new("Armature", "ARMATURE").object = arm
print("SKIN", method)


def frame(left, up):
    up = up / np.linalg.norm(up); left = left - up * (left @ up); left = left / np.linalg.norm(left)
    return Matrix(np.stack([left, np.cross(up, left), up], 1).tolist())
def pelvis(P):
    if "--stylized" not in flags: return frame(P["Lhip"] - P["Rhip"], P["sh"] - P["hip"])
    if SKL: u_ = P["sh"] - P["hip"]; u_ = u_ / np.linalg.norm(u_); return frame(P["Lhip"] - P["Rhip"], u_ * .3 + np.array([0, 0, .7]))      # a long skirt hangs from level hips; the lean is in the spine
    l = P["Lhip"] - P["Rhip"]; l = l / np.linalg.norm(l); u = P["sh"] - P["hip"]; return frame(l, u - l * (u @ l))    # level pelvis, the spine leans
def frames(P): return pelvis(P), frame(P["Lsh"] - P["Rsh"], P["sh"] - P["hip"])
def headf(P):
    f = P["nose"] - P["ear"]; l = P["Lear"] - P["Rear"]; return frame(l, np.cross(f, l))
def elev(v): return np.arctan2(v[2], np.hypot(v[0], v[1]))


RS = {k: np.array(v, float) for k, v in R0.items()}; RP = {k: np.array(v, float) for k, v in pts(J_pic).items()}


def solve(R, P, foot_fix=0.0):
    """world rotation of every bone that takes pose R to pose P"""
    (h0, c0), (h1, c1) = frames(R), frames(P)
    G = {"Hips": h1 @ h0.inverted(), "Spine": c1 @ c0.inverted()}; G["Neck"] = G["Spine"]; G["Head"] = headf(P) @ headf(R).inverted()
    for n, p, h, t in BONES[4:]:
        if n.endswith("Shoulder"): G[n] = G["Spine"]; continue
        b = Vector(P[t] - P[h])
        if n.endswith("Foot") and foot_fix:
            ax = Vector((-b.y, b.x, 0)); b = Matrix.Rotation(-foot_fix, 3, ax) @ b if ax.length > 1e-6 else b
        G[n] = (G[p] @ Vector(R[t] - R[h])).rotation_difference(b).to_matrix() @ G[p]
    return G


OWNER = [("spine", "hip", "Hips"), ("sh", "spine", "Spine"), ("ear", "sh", "Neck"), ("top", "ear", "Head"), ("nose", "ear", "Head"),
         ("Lear", "ear", "Head"), ("Rear", "ear", "Head")]
for s, n in (("L", "Left"), ("R", "Right")):
    OWNER += [(s + "sh", "sh", "Spine"), (s + "hip", "hip", "Hips")] + [(s + b, s + a, n + k) for a, b, k in
              (("sh", "el", "Arm"), ("el", "wr", "ForeArm"), ("wr", "ha", "Hand"), ("hip", "kn", "UpLeg"), ("kn", "an", "Leg"), ("an", "to", "Foot"))]
def fk(R, G, hip=None):
    P = {"hip": R["hip"] if hip is None else hip}
    for t, h, b in OWNER: P[t] = P[h] + np.array(G[b] @ Vector(R[t] - R[h]))
    return P


# --- shared rest pose: A-pose facing -Y. Same directions for everybody = clips are interchangeable
CP = {"hip": np.zeros(3), "sh": np.array([0, 0, 1.0]), "ear": np.array([0, 0, 1.3])}
CP.update(nose=CP["ear"] + [0, -.1, 0], Lear=CP["ear"] + [.07, 0, 0], Rear=CP["ear"] + [-.07, 0, 0])
for s, x in (("L", 1), ("R", -1)):
    a = np.array([x * .72, 0, -.69]); e = elev(R0[s + "to"] - R0[s + "an"])
    q = {"sh": CP["sh"] + [x * .2, 0, 0], "hip": np.array([x * .1, 0, 0])}
    q["el"] = q["sh"] + a; q["wr"] = q["el"] + a; q["ha"] = q["wr"] + a; q["kn"] = q["hip"] + [0, 0, -1]; q["an"] = q["kn"] + [0, 0, -1]
    q["to"] = q["an"] + [0, -np.cos(e), np.sin(e)]; CP.update({s + k: v for k, v in q.items()})
rest = {n: arm.data.bones[n].matrix_local.to_3x3() for n in names}
def pose(G, hip_off, f=None):
    for n, p, *_ in BONES:
        L = (G[p].inverted() @ G[n]) if p else G[n]; q = (rest[n].inverted() @ L @ rest[n]).to_quaternion(); pb = arm.pose.bones[n]
        pb.rotation_mode = "QUATERNION"
        if n in prev and prev[n].dot(q) < 0: q.negate()
        prev[n] = q; pb.rotation_quaternion = q
        if f is not None: pb.keyframe_insert("rotation_quaternion", frame=f)
    pb = arm.pose.bones["Hips"]; pb.location = rest["Hips"].inverted() @ Vector(hip_off)
    if f is not None: pb.keyframe_insert("location", frame=f)
prev = {}
G0 = solve(R0, CP); RL = {k: np.array(v, float) for k, v in R0.items()}
if "--stylized" in flags:      # one leg stepped aside in the picture measures longer: even them out while going to the A-pose
    ll = {s: np.linalg.norm(R0[s + "kn"] - R0[s + "hip"]) + np.linalg.norm(R0[s + "an"] - R0[s + "kn"]) for s in "LR"}; m_ = (ll["L"] + ll["R"]) / 2
    for s, n in (("L", "Left"), ("R", "Right")):
        q = m_ / ll[s]; RL[s + "kn"] = R0[s + "hip"] + (R0[s + "kn"] - R0[s + "hip"]) * q; RL[s + "an"] = RL[s + "kn"] + (R0[s + "an"] - R0[s + "kn"]) * q
        RL[s + "to"] = RL[s + "an"] + R0[s + "to"] - R0[s + "an"]
        arm.data.bones[n + "Leg"].inherit_scale = arm.data.bones[n + "Foot"].inherit_scale = "NONE"
        for b_ in ("UpLeg", "Leg"): arm.pose.bones[n + b_].scale = (1, q, 1)
RC = fk(RL, G0); low = min(RC[s + k][2] for s in "LR" for k in ("an", "to"))
low0 = min(RL[s + k][2] for s in "LR" for k in ("an", "to")); shift = np.array([-RC["hip"][0], -RC["hip"][1], low0 - low])
pose(G0, shift); RC = {k: v + shift for k, v in RC.items()}; bpy.context.view_layer.update()
old = np.array([v.co for v in mesh.data.vertices])
only(mesh); bpy.ops.object.modifier_apply(modifier="Armature")
# Skin bridging parts that moved apart shows up as long threads: drop those faces
new = np.array([v.co for v in mesh.data.vertices]); bad = []
bm = bmesh.new(); bm.from_mesh(mesh.data)
for fc in bm.faces:
    i = [v.index for v in fc.verts]; j = i[1:] + i[:1]
    a_, b_ = np.linalg.norm(old[i] - old[j], axis=1).max(), np.linalg.norm(new[i] - new[j], axis=1).max()
    if b_ > 4 * a_ and b_ > .03: bad.append(fc)
bmesh.ops.delete(bm, geom=bad, context="FACES"); bm.to_mesh(mesh.data); bm.free(); print("CUT", len(bad), "stretched faces")
only(arm); bpy.ops.object.mode_set(mode="POSE"); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode="EDIT")
# identical axes on every character, whatever its build: this is what makes clips interchangeable
for b in arm.data.edit_bones:
    x = 1 if b.name.startswith("Left") else -1
    d = ((x, 0, 0) if b.name.endswith("Shoulder") else (x * .72, 0, -.69) if b.name.endswith(("Arm", "Hand")) else
         (0, -.9, -.43) if b.name.endswith("Foot") else (0, 0, -1) if b.name.endswith("Leg") else (0, 0, 1))
    b.tail = b.head + Vector(d).normalized() * b.length; b.align_roll(Vector((0, 0, 1)) if b.name.endswith("Foot") else Vector((0, -1, 0)))
bpy.ops.object.mode_set(mode="OBJECT"); mesh.modifiers.new("Armature", "ARMATURE").object = arm
CH = []                                             # swinging chains: dict(kind, parent, names, X rest points, w old skin weights of each point)
if "--sway" in flags:
    vs = mesh.data.vertices; X_ = np.array([v.co for v in vs]); gn = {g.index: g.name for g in mesh.vertex_groups}; W0 = np.zeros((len(vs), len(names))); amt = {"_hair": np.zeros(len(vs)), "_skirt": np.zeros(len(vs))}
    for v in vs:
        for g in v.groups:
            n = gn[g.group]
            if n in ix: W0[v.index, ix[n]] = g.weight
            elif n in amt: amt[n][v.index] = g.weight
    W0 /= np.maximum(W0.sum(1, keepdims=True), 1e-9); new_w = {}
    def add_chain(kind, parent, pre, pts_, own, near_):
        nm = [f"{pre}{i + 1}" for i in range(len(pts_) - 1)]; w_ = []
        for q in pts_:
            d = np.linalg.norm(X_[near_] - q, axis=1); j = near_[np.argsort(d)[:40]]; w_.append(W0[j].mean(0))
        CH.append(dict(kind=kind, parent=parent, names=nm, X=np.array(pts_), w=np.array(w_), own=own))
    a = amt["_hair"]; i = np.flatnonzero(a > .02)
    if len(i) > 200:
        zt, zb = X_[i, 2].max(), np.percentile(X_[i, 2], 1); x0, x1 = np.percentile(X_[i, 0], (12, 88)); xs = np.linspace(x0, x1, 3); lv = np.linspace(zt, zb, 5)
        for k, x in enumerate(xs):
            line = []
            for z in lv:
                q = i[(np.abs(X_[i, 2] - z) < .035) & (np.abs(X_[i, 0] - x) < .06)]; q = q if len(q) > 5 else i[np.argsort(np.abs(X_[i, 2] - z) + .5 * np.abs(X_[i, 0] - x))[:30]]
                line.append([x, (X_[q, 1].min() + X_[q, 1].max()) / 2, z])
            line = np.array(line); line[1:-1] = .5 * line[1:-1] + .25 * (line[:-2] + line[2:]); line[:, 0] = x
            add_chain("hair", "Head", "Hair" + "RML"[k], line, None, i)
        u = np.clip((X_[i, 0] - xs[0]) / (xs[1] - xs[0]), 0, 2); s_ = np.clip((zt - X_[i, 2]) / (zt - zb) * 4 - .5, 0, 3); new_w["hair"] = (i, a[i], u, s_)
    a = amt["_skirt"]; i = np.flatnonzero(a > .01)
    if len(i) > 200:
        zt, zb = RC["hip"][2] + (.17 if SKL else 0), np.percentile(X_[i, 2], 1); lowq = i[X_[i, 2] < zb + .05]; c_ = (np.percentile(X_[lowq, :2], 3, 0) + np.percentile(X_[lowq, :2], 97, 0)) / 2; NS = 12
        ang = lambda q: np.arctan2(q[:, 1] - c_[1], q[:, 0] - c_[0]) % (2 * np.pi); an_ = ang(X_[i])
        for k in range(NS):
            t_ = k * 2 * np.pi / NS; dv = np.array([np.cos(t_), np.sin(t_)]); line = []
            for z in np.linspace(zt - .02, zb, 7 if SKL else 3):
                q = i[(np.abs(X_[i, 2] - z) < .03) & (np.abs((an_ - t_ + np.pi) % (2 * np.pi) - np.pi) < .32)]; r = np.median((X_[q, :2] - c_) @ dv) if len(q) > 3 else (np.linalg.norm(line[-1][:2] - c_) if line else .08); line.append(np.r_[c_ + dv * r, z])
            add_chain("skirt", "Hips", f"Skirt{k + 1}_", line, None, i)
        new_w["skirt"] = (i, np.clip(a[i] * 8, 0, 1) if SKL else .50 * a[i], an_ / (2 * np.pi / NS), np.clip((zt - .02 - X_[i, 2]) / (zt - .02 - zb) * (6 if SKL else 2) - .5, 0, 5 if SKL else 1))
    for n in ("_hair", "_skirt"):
        if n in mesh.vertex_groups: mesh.vertex_groups.remove(mesh.vertex_groups[n])
    only(arm); bpy.ops.object.mode_set(mode="EDIT")
    for c in CH:
        p_ = arm.data.edit_bones[c["parent"]]
        for i, n in enumerate(c["names"]):
            b = arm.data.edit_bones.new(n); b.head, b.tail = c["X"][i], c["X"][i + 1]; b.parent = p_; b.use_connect = i > 0; b.align_roll(Vector((0, -1, 0))); p_ = b
    bpy.ops.object.mode_set(mode="OBJECT")
    for kind, (i, a, u, s_) in new_w.items():       # old weights fade out towards the tip, the two nearest chains and bones share the rest
        cs = [c for c in CH if c["kind"] == kind]; nb_ = len(cs[0]["names"]); acc = np.zeros((len(i), len(cs), nb_)); r_ = np.arange(len(i))
        u0 = np.floor(u).astype(int); fu = u - u0; s0 = np.minimum(np.floor(s_).astype(int), nb_ - 1); fs_ = s_ - s0; fu = fu * fu * (3 - 2 * fu)
        for du, wu in ((0, 1 - fu), (1, fu)):
            cu = (u0 + du) % len(cs) if kind == "skirt" else np.minimum(u0 + du, len(cs) - 1)
            for ds, ws in ((0, 1 - fs_), (1, fs_)): np.add.at(acc, (r_, cu, np.minimum(s0 + ds, nb_ - 1)), wu * ws * a)
        for n in names:
            g = mesh.vertex_groups.get(n)
            for q, j in enumerate(i):
                w_ = W0[j, ix[n]]
                if w_ > 0: g.add([int(j)], float(w_ * (1 - a[q])), "REPLACE")
        for ci, c in enumerate(cs):
            for bi, n in enumerate(c["names"]):
                g = mesh.vertex_groups.new(name=n); [g.add([int(i[q])], float(acc[q, ci, bi]), "REPLACE") for q in np.flatnonzero(acc[:, ci, bi] > .004)]
    bpy.context.view_layer.objects.active = mesh
    for v in mesh.data.vertices:                    # game engines keep four bones per vertex
        gs = sorted(((g.weight, g.group) for g in v.groups), reverse=True)
        if len(gs) > 4:
            for _, k in gs[4:]: mesh.vertex_groups[k].remove([v.index])
    only(mesh); bpy.ops.object.vertex_group_normalize_all(lock_active=False)
    print("SWAY chains", [(c["names"][0], np.round(c["X"][[0, -1]], 2).tolist()) for c in CH])
rest = {n: arm.data.bones[n].matrix_local.to_3x3() for n in names + [n for c in CH for n in c["names"]]}
json.dump(dict(bones=[b[0] for b in BONES], rest={k: np.round(v, 4).tolist() for k, v in RC.items()}), open(os.path.join(out, "skeleton.json"), "w"))
LEG = np.linalg.norm(RC["Lkn"] - RC["Lhip"]) + np.linalg.norm(RC["Lan"] - RC["Lkn"])


def fit_proportions(mo, W, fps):
    """The pose model assumes average human proportions. Rebuild each bone direction from the 2D joints and THIS
    character's bone lengths: across/up from the image, depth from what length is left, its sign from the pose model."""
    px = np.array(mo["image"]) * mo["size"]; px = np.stack([px[..., 0], -px[..., 1]], -1)
    chain = [("hip", "sh"), ("hip", "Lhip"), ("hip", "Rhip"), ("sh", "Lsh"), ("sh", "Rsh"), ("sh", "ear"), ("ear", "nose"), ("ear", "Lear"), ("ear", "Rear")]
    for s in "LR":
        chain += [(s + a, s + b) for a, b in (("sh", "el"), ("el", "wr"), ("wr", "ha"), ("hip", "kn"), ("kn", "an"), ("an", "to"))]
    I = [pts(np.c_[q[:, 0], np.zeros(33), q[:, 1]]) for q in px]; M3 = [pts(w) for w in W]
    L = {c: np.linalg.norm(RC[c[1]] - RC[c[0]]) for c in chain}
    big = [c for c in chain if c[0][1:] in ("hip", "kn", "sh", "el") and len(c[0]) > 2] + [("hip", "sh")]
    sc_ = np.array([np.percentile([np.linalg.norm(i[c[1]] - i[c[0]]) / L[c] for c in big], 85) for i in I])
    n = max(1, int(fps)); sc_ = np.array([np.median(sc_[max(0, k - n):k + n + 1]) for k in range(len(sc_))])
    core = {"sh", "Lhip", "Rhip", "Lsh", "Rsh", "ear", "nose", "Lear", "Rear"}; res = []
    for i, w, s in zip(I, M3, sc_):
        P = {"hip": np.zeros(3)}
        for c in chain:
            d = (i[c[1]] - i[c[0]]) / s / L[c]; m = w[c[1]] - w[c[0]]; m = m / (np.linalg.norm(m) + 1e-9)
            r2 = min(1.0, d @ d); zt = np.sign(m[1]) * np.sqrt(1 - r2)
            z = m[1] if c[1] in core else .5 * (zt + m[1])
            v = np.array([d[0], z, d[2]]); P[c[1]] = P[c[0]] + v / (np.linalg.norm(v) + 1e-9) * L[c]
        P["spine"] = P["sh"] * .45; P["Lear"], P["Rear"] = P["Lear"], P["Rear"]; res.append(P)
    if "--stylized" in flags:
        foot = lambda q: (q["Lan"] + q["Ran"]) / 2
        span = np.linalg.norm(RS["sh"] - foot(RS)); s = np.percentile([np.linalg.norm(i["sh"] - foot(i)) for i in I], 80) / span
        L1, L2 = (np.linalg.norm(RC["Lkn"] - RC["Lhip"]), np.linalg.norm(RC["Lan"] - RC["Lkn"]))
        tilt = lambda q: np.arctan2((q["sh"] - q["hip"])[0], (q["sh"] - q["hip"])[2]); tilt0 = tilt(RP)
        hv = {j: RS[j] - RS["ear"] for j in ("nose", "Lear", "Rear")}; r = np.linalg.norm(RS["Lear"] - RS["Rear"]) / 2 * 1.4
        def look(q, u):                            # where the face sits on the round head -> turn, nod, tilt
            e = q["Lear"] - q["Rear"]; c_ = (q["nose"] - q["ear"]) / u / r
            return np.array([np.arcsin(np.clip(c_[0], -.9, .9)), np.arcsin(np.clip(c_[2], -.8, .8)), np.arctan2(-e[2], e[0])])
        l0 = look({k_: v * [1, 0, 1] for k_, v in RP.items()}, 1.0)
        for i, P in zip(I, res):
            up = i["sh"] - foot(i); up = up / (np.linalg.norm(up) + 1e-9); T = np.linalg.norm(RS["sh"] - RS["hip"])
            old = {j: P[j] - P["sh"] for j in P if j not in ("hip", "Lhip", "Rhip")}
            ln_ = np.clip(tilt(i) - tilt0, -.5, .5); up = np.array([np.sin(ln_), 0, np.cos(ln_)]); P["sh"] = up * T; P.update({j: P["sh"] + v for j, v in old.items()}); P["spine"] = P["sh"] * .45
            side = (P["Lsh"] - P["Rsh"]) * [1, 1, .2]; side = side / np.linalg.norm(side); hw = np.linalg.norm(RS["Lhip"] - RS["Rhip"]) / 2
            for sd, sg in (("L", 1), ("R", -1)):
                P[sd + "hip"] = side * hw * sg; an = P["sh"] + (i[sd + "an"] - i["sh"]) / s; an[1] = P[sd + "hip"][1]
                v = an - P[sd + "hip"]; d = np.clip(np.linalg.norm(v), .35 * (L1 + L2), .995 * (L1 + L2)); v = v / (np.linalg.norm(v) + 1e-9)
                a_ = (L1 ** 2 - L2 ** 2 + d ** 2) / (2 * d); hgt = np.sqrt(max(0, L1 ** 2 - a_ ** 2))
                pole = np.array([.5 * sg, -1, 0]); pole = pole - v * (pole @ v); pole = pole / np.linalg.norm(pole)
                P[sd + "kn"] = P[sd + "hip"] + v * a_ + pole * hgt; P[sd + "an"] = P[sd + "hip"] + v * d
                P[sd + "to"] = P[sd + "an"] + (RS[sd + "to"] - RS[sd + "an"])
            t, n_, tl = np.clip(look(i, s) - l0, -1.1, 1.1)
            H = Matrix.Rotation(tl, 3, "Y") @ Matrix.Rotation(-n_ * .7, 3, "X") @ Matrix.Rotation(t, 3, "Z")
            P["ear"] = P["sh"] + np.array(H.to_quaternion().slerp(Matrix.Identity(3).to_quaternion(), .7) @ Vector(up * np.linalg.norm(RS["ear"] - RS["sh"])))
            for j, v in hv.items(): P[j] = P["ear"] + np.array(H @ Vector(v))
    k = np.array([1, 4, 6, 4, 1]) / 16.0
    for key in res[0]:
        a = np.pad(np.array([p[key] for p in res]), ((2, 2), (0, 0)), "edge")
        for j, p in enumerate(res): p[key] = (a[j:j + 5] * k[:, None]).sum(0)
    return res



def gauss(X, s):
    X = np.asarray(X, float); r = max(1, int(3 * s)); k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
    Y = np.pad(X.reshape(len(X), -1), ((r, r), (0, 0)), "edge"); return np.stack([np.convolve(c, k, "valid") for c in Y.T], 1).reshape(X.shape)


HEADJ = {b[0]: b[2] for b in BONES}; LEGR = min(.16 * LEG, .118) if SKL else .16 * LEG      # leg thickness inside the skirt
def sway(G, hip, fps):
    """hair and skirt as weighted strings: pulled to where the body carries them, slowed by air, hanging down, kept outside the body"""
    n = len(G); sub = 6; dt = 1 / fps / sub; Rm = np.array([[np.array(g[b]) for b in names] for g in G]); Ps = [fk(RC, g, h) for g, h in zip(G, hip)]
    T_ = np.array([[P[HEADJ[b]] - Rm[f, k] @ RC[HEADJ[b]] for k, b in enumerate(names)] for f, P in enumerate(Ps)]); out_, stat = [], {}
    for c in CH:
        X, m = c["X"], len(c["X"]); hair = c["kind"] == "hair"; pa = ix[c["parent"]]; body = ix["Spine" if hair else "Hips"]
        goal = np.einsum("jk,fkab,jb->fja", c["w"], Rm, X) + np.einsum("jk,fka->fja", c["w"], T_); goal[:, 0] = Rm[:, pa] @ X[0] + T_[:, pa]
        fw = Rm[:, body] @ np.array([0, -1.0, 0]); yaw = np.unwrap(np.arctan2(fw[:, 0], -fw[:, 1])); cy_, sy_ = np.cos(yaw), np.sin(yaw); d0 = X - X[0]     # hangs straight down whatever the lean
        hang = goal[:, :1] + np.stack([cy_[:, None] * d0[:, 0] - sy_[:, None] * d0[:, 1], sy_[:, None] * d0[:, 0] + cy_[:, None] * d0[:, 1], np.repeat(d0[None, :, 2], n, 0)], -1)
        goal[:, 1:] = (goal * (.55 if hair else 1) + hang * (.45 if hair else 0))[:, 1:]; goal = gauss(goal, .6)
        L = np.linalg.norm(np.diff(X, axis=0), axis=1); fr = np.linspace(0, 1, m); hz = (2.0 - 1.05 * fr) if hair else (2.6 - .7 * fr); k_ = (2 * np.pi * hz) ** 2; dmp = 2 * (.30 if hair else .34) * np.sqrt(k_); airc = 2.3 if hair else 1.4; lim = (fr * L.sum() * (.50 if hair else .45))[:, None] + 1e-6
        p, v = goal[0].copy(), np.zeros((m, 3)); rec = []
        for f in range(-int(fps), n):                # one second to settle first
            g0, g1 = goal[max(f - 1, 0)], goal[max(f, 0)]; gv = (g1 - g0) * fps; Rb, Tb = Rm[max(f, 0), body], T_[max(f, 0), body]
            for q in range(sub):
                g_ = g0 + (g1 - g0) * (q + 1) / sub; acc = k_[:, None] * (g_ - p) - dmp[:, None] * (v - gv) - airc * v; v = v + acc * dt; o_ = p.copy(); p = p + v * dt; p[0] = g_[0]
                o2 = p - g_; r_ = np.linalg.norm(o2, axis=1, keepdims=True) / lim; p = g_ + o2 * np.tanh(r_) / np.maximum(r_, 1e-6)      # soft limit: swings, never balls up
                lc = (p - Tb) @ Rb                   # in the body's own frame: not through the back, not into the legs
                if hair: lc[1:, 1] = np.maximum(lc[1:, 1], X[1:, 1] - .006)
                else:
                    ax_ = RC["hip"][:2]; r = lc[1:, :2] - ax_; r0 = np.linalg.norm(X[1:, :2] - ax_, axis=1); rn = np.linalg.norm(r, axis=1); lc[1:, :2] = ax_ + r * (np.maximum(rn, .85 * r0) / np.maximum(rn, 1e-6))[:, None]
                p[1:] = (lc @ Rb.T + Tb)[1:]
                if not hair:                         # thigh and shin push the cloth away
                    Pf, Pg = Ps[max(f - 1, 0)], Ps[max(f, 0)]; w1 = (q + 1) / sub; mid_h = Pf["hip"] * (1 - w1) + Pg["hip"] * w1
                    for a_, b_ in (("Lhip", "Lkn"), ("Lkn", "Lan"), ("Rhip", "Rkn"), ("Rkn", "Ran")) + ((("Lan", "Lto"), ("Ran", "Rto")) if SKL else ()):
                        A_, B2 = Pf[a_] * (1 - w1) + Pg[a_] * w1, Pf[b_] * (1 - w1) + Pg[b_] * w1; ab = B2 - A_; t = np.clip((p - A_) @ ab / (ab @ ab), 0, 1); c0 = A_ + t[:, None] * ab
                        out_d = (g_ - mid_h) * [1, 1, 0]; out_d /= np.maximum(np.linalg.norm(out_d, axis=1, keepdims=True), 1e-6); LR_ = LEGR * (1.5 if a_[1:] == 'an' else (.55 + .30 * t if SKL and a_[1:] == 'hip' else 1)); dep = LR_ - ((p - c0) * out_d).sum(1); side_ = np.linalg.norm((p - c0) - ((p - c0) * out_d).sum(1)[:, None] * out_d, axis=1)
                        push = np.clip(dep, 0, .6 if SKL else .25) * np.clip((2.0 if SKL else 1.6) - side_ / LR_, 0, 1); push[0] = 0; p = p + out_d * push[:, None]
                    if SKL:                          # cloth under tension runs straight from waist to knee to hem, it does not fold inwards between them
                        ou = (g_ - mid_h) * [1, 1, 0]; ou /= np.maximum(np.linalg.norm(ou, axis=1, keepdims=True), 1e-6); sr = ((p - mid_h) * ou).sum(1); al = np.r_[0, np.cumsum(L)]; hu = sr.copy()
                        for i_ in range(m - 2):
                            for l_ in range(i_ + 2, m): t_ = (al[i_ + 1:l_] - al[i_]) / (al[l_] - al[i_]); hu[i_ + 1:l_] = np.maximum(hu[i_ + 1:l_], sr[i_] * (1 - t_) + sr[l_] * t_)
                        p = p + ou * ((hu - sr) * .9)[:, None]
                for j in range(1, m): e = p[j] - p[j - 1]; p[j] = p[j - 1] + e * L[j - 1] / max(np.linalg.norm(e), 1e-9)
                v = (p - o_) / dt
            if f >= 0: rec.append(p.copy())
        rec = np.array(rec); out_.append(rec); stat.setdefault(c["kind"], []).append(np.linalg.norm(rec[:, -1] - goal[:, -1], axis=1))
    print("  sway tip offset (height units)", {k: (round(float(np.mean(v)), 3), round(float(np.max(v)), 3)) for k, v in stat.items()}); return out_
def pose_sway(G, rec, f):
    for c, r in zip(CH, rec):
        par = G[c["parent"]]; pn = c["parent"]; Gp = par
        for i, n in enumerate(c["names"]):
            d = Vector(c["X"][i + 1] - c["X"][i]); g = (Gp @ d).rotation_difference(Vector(r[f][i + 1] - r[f][i])).to_matrix() @ Gp; L_ = Gp.inverted() @ g
            q = (rest[n].inverted() @ L_ @ rest[n]).to_quaternion(); pb = arm.pose.bones[n]; pb.rotation_mode = "QUATERNION"
            if n in prev and prev[n].dot(q) < 0: q.negate()
            prev[n] = q; pb.rotation_quaternion = q; pb.keyframe_insert("rotation_quaternion", frame=f); Gp = g


PLANT = next((x.split("=", 1)[1].split(",") for x in flags if x.startswith("--plant=")), [])
SOLE = {}
if PLANT:                                            # heel and toe of the shoe itself, seen from the ankle
    gi_ = {g.name: g.index for g in mesh.vertex_groups}
    for sd, nm in (("L", "Left"), ("R", "Right")):
        q = np.array([v.co for v in mesh.data.vertices if any(g.group == gi_[nm + "Foot"] and g.weight > .6 for g in v.groups)]); an_r = RC[sd + "an"]
        if len(q) < 20: SOLE[sd] = np.array([[0, 0, 0], RC[sd + "to"] - an_r]); continue
        zf = np.percentile(q[:, 2], 2); b_ = q[q[:, 2] < zf + .25 * (np.percentile(q[:, 2], 95) - zf)]; xm = np.median(b_[:, 0]); SOLE[sd] = np.array([[xm, np.percentile(b_[:, 1], 88), zf], [xm, np.percentile(b_[:, 1], 14), zf]]) - an_r
        print("SOLE", sd, SOLE[sd].round(3).tolist(), "floor", round(float(zf), 3), "joint floor", round(float(min(RC[sd + "an"][2], RC[sd + "to"][2])), 3))
def spans(c):
    d = np.diff(np.r_[0, c.astype(int), 0]); return list(zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1)))
def plant(name, G, hip, src, root, ft, k, leg, fps):
    """feet go where the actor's feet went (scaled to these legs); the point carrying weight, heel or toe, stands still; legs follow by bending the knee"""
    FLOOR = min(RC[s_ + "an"][2] + SOLE[s_][:, 2].min() for s_ in "LR"); n = len(G); xy = root[:, :2] * k; hip = np.c_[xy - xy[0], hip[:, 2]]; tgt = np.zeros((n, 2, 3)); act = np.full((n, 2), -1); L1 = np.linalg.norm(RC["Lkn"] - RC["Lhip"]); L2 = np.linalg.norm(RC["Lan"] - RC["Lkn"])
    P = [fk(RC, g, h) for g, h in zip(G, hip)]; rx = root * [k, k, k]; ss = lambda t: t * t * (3 - 2 * t)
    for i, sd in enumerate("LR"):
        an, to = ft[:, 2 * i], ft[:, 2 * i + 1]; Rf = np.array([np.array(g[("Left" if sd == "L" else "Right") + "Foot"]) for g in G]); vh, v = Rf @ SOLE[sd][0], Rf @ SOLE[sd][1]; off = np.array([(p[sd + "hip"] - p["hip"]) - k * (q[sd + "hip"] - q["hip"]) for p, q in zip(P, src)])
        A = an * k + off; A[:, :2] -= xy[0]; sp = [np.linalg.norm(np.gradient(q, axis=0), axis=1) * fps / leg for q in (an, to)]; hh = [(q[:, 2] - np.percentile(q[:, 2], 3)) / leg for q in (an, to)]
        w = np.stack([np.exp(-(a / .6) ** 2) * (b < .11) for a, b in zip(sp, hh)], 1); con = w.max(1) > .25                       # speed in leg lengths per second
        for a, b in spans(~con):
            if a > 0 and b < n and b - a <= 2: con[a:b] = True
        for a, b in spans(con):
            if b - a <= 2 and a > 0 and b < n: con[a:b] = False
        fl = FLOOR; low = A[:, 2] + np.minimum(vh[:, 2], v[:, 2]) - fl; e = np.zeros((n, 3)); ws = w / np.maximum(w.sum(1, keepdims=True), 1e-6)
        sg_ = spans(con)
        for a, b in sg_:
            for f in range(a + 1, b):                # move of the weight-bearing point since the last frame is taken back
                u = .5 * (ws[f] + ws[f - 1]); u = u / max(u.sum(), 1e-6); d = u[0] * (A[f] + vh[f] - A[f - 1] - vh[f - 1]) + u[1] * (A[f] + v[f] - A[f - 1] - v[f - 1]); e[f, :2] = e[f - 1, :2] - d[:2]
            e[a:b, :2] -= e[a:b, :2].mean(0); e[a:b, 2] = -low[a:b]; act[a:b, i] = np.argmax(ws[a:b], 1)
        cf = np.flatnonzero(con)
        for a, b in spans(~con):
            e0 = e[a - 1] if a > 0 else e[b] if b < n else np.zeros(3); e1 = e[b] if b < n else e0; t = ss((np.arange(a, b) - a + 1) / (b - a + 1))[:, None]; e[a:b] = e0 * (1 - t) + e1 * t
        A = A + e; low = A[:, 2] + np.minimum(vh[:, 2], v[:, 2]) - fl; A[:, 2] += np.maximum(-low, 0); tgt[:, i] = A
    off_ = np.array([[p[s_ + "hip"] - p["hip"] for s_ in "LR"] for p in P]); reach = (L1 + L2) * .985; dz = np.zeros(n)          # hips sink just enough for the standing leg to reach
    for i in (0, 1):
        q = tgt[:, i] - off_[:, i]; hd = np.linalg.norm((q - hip)[:, :2], axis=1); top_ = q[:, 2] + np.sqrt(np.maximum(reach ** 2 - hd ** 2, 0)); on = act[:, i] >= 0; dz[on] = np.minimum(dz[on], (top_ - hip[:, 2])[on])
    r_ = 3; m_ = np.array([dz[max(0, f - r_):f + r_ + 1].min() for f in range(n)]); hip[:, 2] += gauss(m_, 1.5); far = 0
    for f in range(n):
        for i, (sd, nm) in enumerate((("L", "Left"), ("R", "Right"))):
            H = hip[f] + off_[f, i]; d = tgt[f, i] - H; dl = np.linalg.norm(d); far = max(far, dl / (L1 + L2)); dl2 = np.clip(dl, .3 * (L1 + L2), .998 * (L1 + L2)); d = d / dl
            kn0 = P[f][sd + "kn"] - P[f][sd + "hip"]; an0 = P[f][sd + "an"] - P[f][sd + "hip"]; fw = np.array(G[f]["Hips"] @ Vector((0, -1, 0))); po = kn0 - an0 * (kn0 @ an0) / (an0 @ an0) + fw * .15 * L1; po -= d * (po @ d); po /= np.linalg.norm(po)
            a_ = (L1 ** 2 - L2 ** 2 + dl2 ** 2) / (2 * dl2); K = d * a_ + po * np.sqrt(max(L1 ** 2 - a_ ** 2, 0)); An = d * dl2
            U, Lw = nm + "UpLeg", nm + "Leg"; g = G[f]; g[U] = Vector(kn0).rotation_difference(Vector(K)).to_matrix() @ g[U]; cur = g[Lw] @ Vector(RC[sd + "an"] - RC[sd + "kn"]); g[Lw] = cur.rotation_difference(Vector(An - K)).to_matrix() @ g[Lw]
    Q = [fk(RC, g, h) for g, h in zip(G, hip)]; sl = []
    for i, sd in enumerate("LR"):
        a = np.array([[q[sd + "an"] + np.array(g[("Left" if sd == "L" else "Right") + "Foot"]) @ o_ for o_ in SOLE[sd]] for q, g in zip(Q, G)])
        for f in range(1, n):
            if act[f, i] >= 0 and act[f - 1, i] >= 0: sl.append(min(np.linalg.norm((a[f, j] - a[f - 1, j])[:2]) for j in (0, 1)) * fps)
    print(f"  PLANT {name}: weight-bearing slide {np.mean(sl):.3f} m/s, worst {np.max(sl):.3f}, contacts {[(sd, spans(act[:, i] >= 0)) for i, sd in enumerate('LR')]}, hips lowered {-dz.min():.3f}, longest reach {far:.2f}"); return G, hip, act


def clip(name, path, fps):
    mo = json.load(open(path)); W, root = np.array(mo["joints"], float), np.array(mo["root"], float); real = mo.get("source") == "mocap"
    if abs(mo["fps"] - fps) > .01:                 # one timeline for all clips
        t = np.arange(0, (len(W) - 1) / mo["fps"], 1 / fps) * mo["fps"]; i = t.astype(int); u = (t - i)[:, None]; i2 = np.minimum(i + 1, len(W) - 1)
        W = W[i] * (1 - u[..., None]) + W[i2] * u[..., None]; root = root[i] * (1 - u) + root[i2] * u
        if "image" in mo:
            q = np.array(mo["image"]); mo["image"] = (q[i] * (1 - u[..., None]) + q[i2] * u[..., None]).tolist()
    if real:                                       # start facing the front, and drop the constant nod of the mocap head markers
        a_ = (W[:int(fps), 11] - W[:int(fps), 12]).mean(0); c_, s_ = a_[:2] / np.linalg.norm(a_[:2]); Q = np.array([[c_, -s_, 0], [s_, c_, 0], [0, 0, 1]]); W = W @ Q; root = root @ Q
        e_ = (W[:, 7] + W[:, 8]) / 2; f_ = W[:, 0] - e_; hz = np.linalg.norm(f_[:, :2], axis=1); W[:, 0, 2] -= np.median(f_[:, 2] / hz) * hz
    src = [pts(w) for w in W]; n = len(W)
    leg = np.median([np.linalg.norm(p["Lkn"] - p["Lhip"]) + np.linalg.norm(p["Lan"] - p["Lkn"]) for p in src]); k = LEG / leg
    if real and "--stylized" in flags:             # a big head on a short neck: a human neck's lean and nod would push the chin into the collar
        nk = np.linalg.norm(RC["ear"] - RC["sh"]); lv = [np.linalg.norm(p["ear"] - p["sh"]) for p in src]
        for p, ln in zip(src, lv):
            T_ = np.array(frames(p)[1]) @ np.array(frames(RC)[1]).T; d_ = p["ear"] - p["sh"]; u_ = T_ @ (RC["ear"] - RC["sh"]) / nk
            H_ = Matrix((np.array(headf(p)) @ np.array(headf(RC)).T).tolist()).to_quaternion(); H_ = np.array(Matrix(T_.tolist()).to_quaternion().slerp(H_, .55).to_matrix())
            p["ear"] = p["sh"] + u_ * ln * .85 + d_ * .15
            for j in ("nose", "Lear", "Rear"): p[j] = p["ear"] + H_ @ (RC[j] - RC["ear"])
    P = src if real else fit_proportions(mo, W, fps)
    ft = np.array([[p[s + j] for s in "LR" for j in ("an", "to")] for p in src]) + (root[:, None] if real else 0)   # n,4,3
    h = ft[..., 2]; floor = np.percentile(h.min(1), 5)
    slope = {s: np.median([elev(p[s + "to"] - p[s + "an"]) for p, hh in zip(src, h) if hh.min() < floor + .04 * leg]) for s in "LR"}
    fix = np.mean([elev(RC[s + "to"] - RC[s + "an"]) - slope[s] for s in "LR"]) if real or "--stylized" not in flags else 0  # shoes sit flat whatever the ankle height
    G = [solve(RC, p, fix) for p in P]
    F = np.array([[q[s + j] for s in "LR" for j in ("an", "to")] for q in (fk(RC, g, np.zeros(3)) for g in G)])       # feet relative to hips
    # Weight-bearing foot stays planted: hips move because the foot pushes, as in a real step
    rel = F[..., 2] - F[..., 2].min(1, keepdims=True); w = np.exp(-(rel / (.03 * LEG)) ** 2)
    if real:
        sp = np.linalg.norm(np.gradient(ft, axis=0), axis=-1) * fps / leg; w = w * np.exp(-(sp / .5) ** 2) + 1e-9
    w /= w.sum(1, keepdims=True); vel = -(w[..., None] * np.gradient(F, axis=0)).sum(1)
    sv = np.gradient(root, axis=0) * k
    air = np.clip((h.min(1) - floor) / (.06 * leg) - .5, 0, 1) if real else np.zeros(n)
    vel = gauss(vel * (1 - air[:, None]) + sv * air[:, None], 1.0); xy = np.cumsum(vel[:, :2], 0); xy -= xy[0]
    rl = min(RC[s + j][2] for s in "LR" for j in ("an", "to")); need = rl - F[..., 2].min(1)        # hip height that puts the lower foot on the floor
    if real:
        z = (root[:, 2] - floor) * k + rl; ground = air < .05
        corr = np.interp(np.arange(n), np.flatnonzero(ground), (need - z)[ground]) if ground.any() else 0; z = z + gauss(corr, 1.5)
    else:
        z = gauss(need, 1.0) if "--no-ground" not in flags else need[0] + (root[:, 2] - root[0, 2]) * k
    if "--in-place" in flags: xy -= gauss(xy, fps / 2)
    hip = np.c_[xy, z]
    if real and name in PLANT:
        G, hip, _ = plant(name, G, hip, src, root, ft, k, leg, fps); F = np.array([[q[s + j] for s in "LR" for j in ("an", "to")] for q in (fk(RC, g, np.zeros(3)) for g in G)])
    def slide(X):
        A = F + X[:, None]; st = (A[..., 2] < rl + .03 * LEG); d = np.linalg.norm(np.gradient(A, axis=0)[..., :2], axis=-1) * fps
        return d[st].mean() if st.any() else 0
    act = bpy.data.actions.new(name); arm.animation_data_create(); arm.animation_data.action = act; prev.clear()
    rec = sway(G, hip, fps) if CH else None
    for f in range(n):
        pose(G[f], hip[f] - RC["hip"], f)
        if CH: pose_sway(G[f], rec, f)
    acc = np.linalg.norm(np.diff(F, 3, axis=0), axis=-1).mean() * fps ** 3
    print(f"CLIP {name}: {n} frames, foot slide {slide(hip):.2f} m/s (raw {slide(np.c_[(root * k)[:, :2], z]):.2f}), foot jerk {acc:.0f}")
    return act, n


fps = json.load(open(clips[0][1]))["fps"]; sc.render.fps = max(1, round(fps)); sc.render.fps_base = sc.render.fps / fps
acts = [(n, *clip(n, f, fps)) for n, f in clips]
p = lambda n: os.path.join(out, n)
def use(act):
    arm.animation_data.action = act; arm.animation_data.action_slot = act.slots[0]
for n, act, k in acts:
    use(act); only(arm); bpy.ops.export_anim.bvh(filepath=p(n + ".bvh"), frame_start=0, frame_end=k - 1)
arm.animation_data.action = None
for n, act, k in acts:
    t = arm.animation_data.nla_tracks.new(); t.name = n; st = t.strips.new(n, 0, act); st.name = n
for pb in arm.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
sc.frame_start, sc.frame_end = 0, max(a[2] for a in acts) - 1
only(mesh, arm)
bpy.ops.export_scene.gltf(filepath=p("character.glb"), use_selection=True, export_animations=True, export_animation_mode="NLA_TRACKS")
bpy.ops.export_scene.fbx(filepath=p("character.fbx"), use_selection=True, add_leaf_bones=False, bake_anim=True, bake_anim_use_nla_strips=True,
                         bake_anim_use_all_actions=False, path_mode="COPY", embed_textures=True)
for t in arm.animation_data.nla_tracks: t.mute = True
use(acts[0][1]); sc.frame_end = acts[0][2] - 1
bpy.ops.wm.save_as_mainfile(filepath=p("character.blend"))
if rstep:
    for m in mesh.data.materials:
        nt = m.node_tree; tx = next((n for n in nt.nodes if n.type == "TEX_IMAGE"), None)
        o = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
        if tx:
            e = nt.nodes.new("ShaderNodeEmission"); nt.links.new(tx.outputs["Color"], e.inputs["Color"]); nt.links.new(e.outputs[0], o.inputs["Surface"])
    cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam")); sc.collection.objects.link(cam); sc.camera = cam
    cam.rotation_euler = (np.pi / 2, 0, 0); cam.data.lens_unit = "FOV"; cam.data.angle = 0.6
    sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 8; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 0
    sc.render.film_transparent = True; sc.view_settings.view_transform = "Standard"
    sc.render.resolution_x = sc.render.resolution_y = 640
    zs = [v.co.z for v in mesh.data.vertices]; zc = (max(zs) + min(zs)) / 2 - arm.data.bones["Hips"].head_local.z; dist = max(3.9, 1.35 * (max(zs) - min(zs)) / .6)
    for n, act, k in acts:
        use(act)
        rd = p(f"render/{n}"); os.makedirs(rd, exist_ok=True)
        for x in os.listdir(rd):                    # frames of an earlier run would mix in
            if x[:-4].isdigit() and x.endswith(".png"): os.remove(os.path.join(rd, x))
        for f in range(0, k, rstep):
            sc.frame_set(f); h = arm.pose.bones["Hips"].head; cam.location = (h.x, h.y - dist, h.z + zc)
            sc.render.filepath = p(f"render/{n}/{f:05d}.png"); bpy.ops.render.render(write_still=True)
print("DONE", len(acts), "clips")
